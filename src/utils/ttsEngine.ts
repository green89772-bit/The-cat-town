/**
 * High-speed Gemini TTS (Aoede voice) client manager with:
 * - Instant playback from in-memory Blob URL cache
 * - Background Prefetch queue for current & upcoming questions
 * - Automatic cancellation of previous audio on question switch (zero overlap!)
 * - Graceful Web Speech API fallback if network/API is unavailable
 */

export type TTSStylePreset = "teacher" | "chant" | "girl" | "boy";

const STYLE_PROMPTS: Record<TTSStylePreset, string> = {
  teacher:
    "Warm, cheerful, crystal-clear American English elementary school teacher speaking clearly and warmly for young kids.",
  chant:
    "Upbeat, rhythmic, joyful American English children's classroom chant with lively melody and clear pronunciation.",
  girl:
    "Friendly, bright young American girl speaking naturally and happily to her friend in a sunny park.",
  boy:
    "Cheerful, friendly young American boy speaking naturally and clearly to his friend in a sunny park.",
};

const QUOTA_STORAGE_KEY = "cat_rescue_tts_quota_until";

class TTSEngine {
  private urlCache = new Map<string, string>();
  private inflight = new Map<string, Promise<string | null>>();
  private activeAudio: HTMLAudioElement | null = null;
  private activeRequestId = 0;
  private muted = false;
  private quotaPausedUntil = 0;
  private healthChecked = false;
  private prefetchRunId = 0;
  private speakingListeners = new Set<(speaking: boolean, text: string | null) => void>();

  constructor() {
    if (typeof window !== "undefined") {
      // On pure static hosts like GitHub Pages (*.github.io), no Express backend exists.
      // Immediately use browser American English speech with zero 404/405 API requests.
      const host = window.location.hostname.toLowerCase();
      if (host.endsWith("github.io") || window.location.protocol === "file:") {
        this.quotaPausedUntil = Date.now() + 24 * 60 * 60 * 1000;
        this.healthChecked = true;
        return;
      }

      try {
        const stored = Number(window.sessionStorage.getItem(QUOTA_STORAGE_KEY) || "0");
        if (Number.isFinite(stored) && stored > Date.now()) {
          this.quotaPausedUntil = stored;
        }
      } catch {
        // Ignore sessionStorage restrictions
      }
    }
  }

  private pauseGeminiUntil(msFromNow: number) {
    const until = Date.now() + Math.max(60_000, msFromNow);
    this.quotaPausedUntil = Math.max(this.quotaPausedUntil, until);
    try {
      window.sessionStorage.setItem(QUOTA_STORAGE_KEY, String(this.quotaPausedUntil));
    } catch {
      // Ignore sessionStorage restrictions
    }
  }

  private async ensureHealthChecked() {
    if (this.healthChecked || Date.now() < this.quotaPausedUntil) return;
    this.healthChecked = true;
    try {
      const res = await fetch("/api/health");
      if (!res.ok) {
        // Static host without backend server (404/405): use browser voice cleanly
        this.pauseGeminiUntil(24 * 60 * 60 * 1000);
        return;
      }
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        this.pauseGeminiUntil(24 * 60 * 60 * 1000);
        return;
      }
      const data = (await res.json()) as {
        ok?: boolean;
        ttsConfigured?: boolean;
        ttsQuotaAvailable?: boolean;
        retryAfterSec?: number;
      };
      if (!data.ok || data.ttsConfigured === false) {
        this.pauseGeminiUntil(60 * 60 * 1000);
      } else if (data.ttsQuotaAvailable === false && data.retryAfterSec) {
        this.pauseGeminiUntil(data.retryAfterSec * 1000);
      }
    } catch {
      // Network/static host error: pause backend TTS so browser voice takes over smoothly
      this.pauseGeminiUntil(60 * 60 * 1000);
    }
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    if (mute) this.stop();
  }

  public subscribe(listener: (speaking: boolean, text: string | null) => void) {
    this.speakingListeners.add(listener);
    return () => {
      this.speakingListeners.delete(listener);
    };
  }

  private notify(speaking: boolean, text: string | null) {
    this.speakingListeners.forEach((fn) => fn(speaking, text));
  }

  private getKey(text: string, preset: TTSStylePreset): string {
    return `${preset}::${text.trim()}`;
  }

  /** Unlocks browser speechSynthesis synchronously on a user click gesture (needed for Safari/iOS) */
  public prime() {
    if (this.muted || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.cancel();
      const unlock = new SpeechSynthesisUtterance(" ");
      unlock.volume = 0;
      unlock.rate = 2;
      window.speechSynthesis.speak(unlock);
    } catch {
      // Ignore browser voice unlock errors
    }
  }

  /** Immediately interrupts any active Gemini audio or fallback browser speech */
  public stop() {
    this.activeRequestId += 1;
    if (this.activeAudio) {
      try {
        this.activeAudio.pause();
        this.activeAudio.currentTime = 0;
      } catch {
        // Ignore media reset errors
      }
      this.activeAudio = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore synthesis cancel errors
      }
    }
    this.notify(false, null);
  }

  private async fetchAudioUrl(text: string, preset: TTSStylePreset): Promise<string | null> {
    const cleanText = text.trim();
    if (!cleanText) return null;

    const key = this.getKey(cleanText, preset);
    const cached = this.urlCache.get(key);
    if (cached) return cached;

    await this.ensureHealthChecked();
    if (Date.now() < this.quotaPausedUntil) {
      return null;
    }

    const existingPromise = this.inflight.get(key);
    if (existingPromise) return existingPromise;

    const promise = (async () => {
      try {
        const response = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: cleanText,
            style: STYLE_PROMPTS[preset],
          }),
        });

        if (response.status === 429) {
          let retrySec = 1800;
          try {
            const payload = (await response.json()) as { retryAfterSec?: number };
            if (payload.retryAfterSec && payload.retryAfterSec > 0) {
              retrySec = payload.retryAfterSec;
            }
          } catch {
            // Use default 30-min cooldown
          }
          this.pauseGeminiUntil(retrySec * 1000);
          return null;
        }

        if (response.status === 404 || response.status === 405) {
          // Pure static hosting without backend /api/tts endpoint
          this.pauseGeminiUntil(24 * 60 * 60 * 1000);
          return null;
        }

        if (!response.ok) {
          return null;
        }

        const contentType = response.headers.get("content-type") || "";
        if (!contentType.includes("audio/")) {
          this.pauseGeminiUntil(24 * 60 * 60 * 1000);
          return null;
        }

        const blob = await response.blob();
        if (blob.size < 100) {
          return null;
        }

        const objectUrl = URL.createObjectURL(blob);
        this.urlCache.set(key, objectUrl);
        return objectUrl;
      } catch {
        return null;
      } finally {
        this.inflight.delete(key);
      }
    })();

    this.inflight.set(key, promise);
    return promise;
  }

  /** Serially prefetches upcoming audio clips (stops immediately if quota is reached) */
  public prefetch(items: Array<{ text: string; preset?: TTSStylePreset }>) {
    if (Date.now() < this.quotaPausedUntil) return;
    const runId = ++this.prefetchRunId;

    void (async () => {
      await this.ensureHealthChecked();
      for (const { text, preset = "teacher" } of items) {
        if (runId !== this.prefetchRunId || Date.now() < this.quotaPausedUntil) {
          return;
        }
        const key = this.getKey(text, preset);
        if (this.urlCache.has(key)) continue;
        const url = await this.fetchAudioUrl(text, preset);
        if (!url || Date.now() < this.quotaPausedUntil) {
          return;
        }
      }
    })();
  }

  private pickBestEnglishVoice(preset: TTSStylePreset): SpeechSynthesisVoice | null {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    const usVoices = voices.filter((v) => v.lang.toLowerCase().startsWith("en-us"));
    const pool = usVoices.length > 0 ? usVoices : voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
    if (!pool.length) return null;

    const preferredNames =
      preset === "boy"
        ? ["Google US English", "Alex", "Daniel", "Aaron", "Samantha"]
        : ["Google US English", "Samantha", "Ava", "Aria", "Jenny", "Zira"];

    for (const name of preferredNames) {
      const found = pool.find((v) => v.name.toLowerCase().includes(name.toLowerCase()));
      if (found) return found;
    }
    return pool[0];
  }

  /** Speaks text immediately (from cache when prefetched) and cancels any prior speech */
  public async speak(text: string, preset: TTSStylePreset = "teacher"): Promise<void> {
    if (this.muted) return;
    const cleanText = text.trim();
    if (!cleanText) return;

    this.stop();
    const myRequestId = this.activeRequestId;
    this.notify(true, cleanText);

    const audioUrl = await this.fetchAudioUrl(cleanText, preset);

    // If user switched questions or clicked another audio while loading, abort cleanly!
    if (myRequestId !== this.activeRequestId) {
      return;
    }

    if (audioUrl) {
      await new Promise<void>((resolve) => {
        const audio = new Audio(audioUrl);
        this.activeAudio = audio;

        const finish = () => {
          if (this.activeAudio === audio) {
            this.activeAudio = null;
          }
          if (myRequestId === this.activeRequestId) {
            this.notify(false, null);
          }
          resolve();
        };

        audio.onended = finish;
        audio.onerror = finish;

        audio.play().catch(() => {
          finish();
        });
      });
      return;
    }

    // Fallback: Web Speech API (Natural American English voice)
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      await new Promise<void>((resolve) => {
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.lang = "en-US";
        const voice = this.pickBestEnglishVoice(preset);
        if (voice) utterance.voice = voice;
        utterance.rate = preset === "chant" ? 0.96 : 0.9;
        utterance.pitch = preset === "girl" ? 1.14 : preset === "boy" ? 0.98 : 1.04;

        const finish = () => {
          if (myRequestId === this.activeRequestId) {
            this.notify(false, null);
          }
          resolve();
        };

        utterance.onend = finish;
        utterance.onerror = finish;
        window.speechSynthesis.speak(utterance);
      });
    } else {
      if (myRequestId === this.activeRequestId) {
        this.notify(false, null);
      }
    }
  }

  /**
   * Synchronous zero-latency speech for beat-locked musical chants:
   * Uses cached Gemini WAV if ready, otherwise speaks immediately via browser voice
   * without an async network round-trip that could break Safari/iOS user-gesture audio.
   */
  public speakImmediateVoice(text: string, preset: TTSStylePreset = "chant") {
    if (this.muted) return;
    const cleanText = text.trim();
    if (!cleanText) return;

    this.stop();
    const key = this.getKey(cleanText, preset);
    const cachedUrl = this.urlCache.get(key);
    if (cachedUrl) {
      const audio = new Audio(cachedUrl);
      audio.volume = 1.0;
      this.activeAudio = audio;
      audio.onended = () => {
        if (this.activeAudio === audio) this.activeAudio = null;
      };
      void audio.play().catch(() => {});
      return;
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.lang = "en-US";
        const voice = this.pickBestEnglishVoice(preset);
        if (voice) utterance.voice = voice;
        utterance.volume = 1.0;
        utterance.rate = 1.0;
        utterance.pitch = preset === "girl" ? 1.16 : preset === "boy" ? 0.96 : 1.08;
        window.speechSynthesis.speak(utterance);
      } catch {
        // Ignore synthesis playback errors
      }
    }
  }
}

export const ttsEngine = new TTSEngine();
