/**
 * Zero-API Real WAV Musical Song Generator & Native <audio> Player!
 *
 * Why a real WAV Blob played through HTML <audio> instead of live AudioContext?
 * - Works reliably on iPhone/iPad (even when hardware Silent switch is ON!), Android,
 *   Safari, Chrome, classroom whiteboards, and embedded iframes.
 * - Never suffers from AudioContext suspension or setInterval audio jitter.
 * - Plays a joyful, full Nintendo-style classroom song (Marimba + Glockenspiel +
 *   Ukulele Chords + Bouncy Bass + Soft Kick/Clap) perfectly synced with Part B lyrics!
 */

import { ttsEngine } from "./ttsEngine";

export interface SongLine {
  index: number;
  role: "Q" | "A";
  text: string;
  startSec: number;
}

export const FULL_SONG_LINES: SongLine[] = [
  { index: 0, role: "Q", text: "What does your father do?", startSec: 1.6 },
  { index: 1, role: "A", text: "He's a pilot!", startSec: 4.0 },
  { index: 2, role: "Q", text: "What does your mother do?", startSec: 6.2 },
  { index: 3, role: "A", text: "She's an office worker!", startSec: 8.6 },
  { index: 4, role: "Q", text: "What does your brother do?", startSec: 11.0 },
  { index: 5, role: "A", text: "He's an office worker!", startSec: 13.4 },
  { index: 6, role: "Q", text: "What does an astronomer do?", startSec: 15.8 },
  { index: 7, role: "A", text: "I'm not sure!", startSec: 18.4 },
];

const SAMPLE_RATE = 22050;
const SONG_DURATION_SEC = 21.4;
const STEP_SEC = 0.275; // ~109 BPM eighth-note groove

// Sunny C-major classroom chord progression: C -> G -> Am -> F
const CHORDS: number[][] = [
  [261.63, 329.63, 392.0, 523.25], // C
  [196.0, 246.94, 293.66, 392.0], // G
  [220.0, 261.63, 329.63, 440.0], // Am
  [174.61, 220.0, 261.63, 349.23], // F
];

// Bright catchy 32-step children's marimba + glockenspiel tune
const MELODY_STEPS: Array<number | null> = [
  523.25, 659.25, 783.99, 659.25, 880.0, null, 783.99, 659.25,
  587.33, 659.25, 783.99, 587.33, 783.99, null, 659.25, 587.33,
  659.25, 783.99, 880.0, 783.99, 1046.5, null, 880.0, 783.99,
  698.46, 659.25, 587.33, 659.25, 523.25, null, 783.99, null,
];

function addMarimbaNote(
  mix: Float32Array,
  startSec: number,
  freq: number,
  durationSec: number,
  gain: number
) {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const count = Math.floor(durationSec * SAMPLE_RATE);
  const twoPi = Math.PI * 2;
  for (let i = 0; i < count; i++) {
    const idx = startIdx + i;
    if (idx >= mix.length) break;
    const t = i / SAMPLE_RATE;
    const attack = t < 0.008 ? t / 0.008 : 1;
    const env = attack * Math.exp(-t * 9.5);
    const sparkleEnv = attack * Math.exp(-t * 22);
    // Warm wooden fundamental + bright xylophone harmonic
    const sample =
      Math.sin(twoPi * freq * t) * 0.72 +
      Math.sin(twoPi * freq * 2 * t) * 0.22 * sparkleEnv +
      Math.sin(twoPi * freq * 3.98 * t) * 0.14 * sparkleEnv;
    mix[idx] += sample * env * gain;
  }
}

function addUkuleleChord(
  mix: Float32Array,
  startSec: number,
  freqs: number[],
  gain: number
) {
  const twoPi = Math.PI * 2;
  freqs.forEach((freq, noteIdx) => {
    const startIdx = Math.floor((startSec + noteIdx * 0.012) * SAMPLE_RATE);
    const count = Math.floor(0.36 * SAMPLE_RATE);
    for (let i = 0; i < count; i++) {
      const idx = startIdx + i;
      if (idx >= mix.length) break;
      const t = i / SAMPLE_RATE;
      const attack = t < 0.01 ? t / 0.01 : 1;
      const env = attack * Math.exp(-t * 7.5);
      // Plucky warm triangle-like blend
      const sample =
        Math.sin(twoPi * freq * t) * 0.75 +
        Math.sin(twoPi * freq * 2 * t) * 0.2 +
        Math.sin(twoPi * freq * 3 * t) * 0.05;
      mix[idx] += sample * env * gain;
    }
  });
}

function addBassNote(
  mix: Float32Array,
  startSec: number,
  freq: number,
  gain: number
) {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const count = Math.floor(0.32 * SAMPLE_RATE);
  const twoPi = Math.PI * 2;
  for (let i = 0; i < count; i++) {
    const idx = startIdx + i;
    if (idx >= mix.length) break;
    const t = i / SAMPLE_RATE;
    const attack = t < 0.012 ? t / 0.012 : 1;
    const env = attack * Math.exp(-t * 8.0);
    const sample =
      Math.sin(twoPi * freq * t) * 0.8 +
      Math.sin(twoPi * freq * 2 * t) * 0.2;
    mix[idx] += sample * env * gain;
  }
}

function addSoftKick(mix: Float32Array, startSec: number, gain: number) {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const count = Math.floor(0.14 * SAMPLE_RATE);
  const twoPi = Math.PI * 2;
  let phase = 0;
  for (let i = 0; i < count; i++) {
    const idx = startIdx + i;
    if (idx >= mix.length) break;
    const t = i / SAMPLE_RATE;
    const freq = 135 * Math.exp(-t * 22) + 48;
    phase += (twoPi * freq) / SAMPLE_RATE;
    const env = Math.exp(-t * 20);
    mix[idx] += Math.sin(phase) * env * gain;
  }
}

function addSoftClap(mix: Float32Array, startSec: number, gain: number) {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const count = Math.floor(0.08 * SAMPLE_RATE);
  // Deterministic soft filtered noise burst so it sounds crisp and pleasant
  let seed = 1337;
  let prev = 0;
  for (let i = 0; i < count; i++) {
    const idx = startIdx + i;
    if (idx >= mix.length) break;
    const t = i / SAMPLE_RATE;
    seed = (seed * 16807) % 2147483647;
    const white = (seed / 2147483647) * 2 - 1;
    const band = white - prev * 0.6;
    prev = white;
    const env = Math.exp(-t * 42);
    mix[idx] += band * env * gain;
  }
}

function encodeWavBlob(samples: Float32Array, sampleRate: number): Blob {
  const numSamples = samples.length;
  const dataSize = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // Byte rate
  view.setUint16(32, 2, true); // Block align
  view.setUint16(34, 16, true); // 16-bit
  writeStr(36, "data");
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    // Gentle warm soft-clipping limiter so track is loud, rich, and crystal clear
    const limited = Math.tanh(samples[i] * 1.15);
    const int16 = Math.max(-32768, Math.min(32767, Math.round(limited * 30000)));
    view.setInt16(offset, int16, true);
    offset += 2;
  }

  return new Blob([buffer], { type: "audio/wav" });
}

function synthesizeFullSongWavUrl(): string {
  const totalSamples = Math.floor(SONG_DURATION_SEC * SAMPLE_RATE);
  const mix = new Float32Array(totalSamples);

  // Upbeat sparkly intro hook (0.0s - 1.4s)
  addMarimbaNote(mix, 0.02, 523.25, 0.25, 0.42);
  addMarimbaNote(mix, 0.22, 659.25, 0.25, 0.42);
  addMarimbaNote(mix, 0.42, 783.99, 0.25, 0.44);
  addMarimbaNote(mix, 0.62, 1046.5, 0.42, 0.48);
  addUkuleleChord(mix, 0.62, CHORDS[0], 0.14);
  addSoftClap(mix, 0.9, 0.24);
  addSoftClap(mix, 1.18, 0.24);

  // Main joyful groove from 1.4s to 20.2s
  const grooveStart = 1.4;
  const totalSteps = Math.floor((20.2 - grooveStart) / STEP_SEC);

  for (let step = 0; step < totalSteps; step++) {
    const t = grooveStart + step * STEP_SEC;
    const stepInLoop = step % 32;
    const chord = CHORDS[Math.floor(stepInLoop / 8) % CHORDS.length];

    // Ukulele strums on beats 1, 2-and, 3, 4
    if (stepInLoop % 4 === 0 || stepInLoop % 8 === 6) {
      addUkuleleChord(mix, t, chord, 0.12);
    }

    // Bouncy bass & soft kick on beats 1 & 3
    if (stepInLoop % 4 === 0) {
      addBassNote(mix, t, chord[0] / 2, 0.34);
      addSoftKick(mix, t, 0.36);
    }

    // Playful hand-clap on beats 2 & 4
    if (stepInLoop % 4 === 2) {
      addSoftClap(mix, t, 0.22);
    }

    // Bright catchy marimba & glockenspiel melody
    const note = MELODY_STEPS[stepInLoop];
    if (note) {
      addMarimbaNote(mix, t, note, 0.28, 0.34);
    }
  }

  // Big joyful Nintendo-style ending arpeggio (20.2s - 21.3s)
  addMarimbaNote(mix, 20.25, 523.25, 0.24, 0.4);
  addMarimbaNote(mix, 20.38, 659.25, 0.24, 0.4);
  addMarimbaNote(mix, 20.51, 783.99, 0.24, 0.42);
  addMarimbaNote(mix, 20.66, 1046.5, 0.65, 0.48);
  addUkuleleChord(mix, 20.66, CHORDS[0], 0.16);
  addBassNote(mix, 20.66, 130.81, 0.36);

  const wavBlob = encodeWavBlob(mix, SAMPLE_RATE);
  return URL.createObjectURL(wavBlob);
}

class ChantSongPlayer {
  private wavUrl: string | null = null;
  private audio: HTMLAudioElement | null = null;
  private syncTimer: number | null = null;
  private playing = false;
  private muted = false;
  private withVoice = true;
  private lastSpokenLine = -1;
  private listeners = new Set<(playing: boolean, lineIndex: number, withVoice: boolean) => void>();

  public setMuted(mute: boolean) {
    this.muted = mute;
    if (mute) this.stop();
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  public isWithVoice(): boolean {
    return this.withVoice;
  }

  public setWithVoice(enabled: boolean) {
    this.withVoice = enabled;
    if (this.audio) {
      this.audio.volume = enabled ? 0.34 : 0.85;
    }
    if (!enabled) {
      ttsEngine.stop();
    }
    this.notify(this.playing, this.lastSpokenLine);
  }

  public subscribe(fn: (playing: boolean, lineIndex: number, withVoice: boolean) => void) {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private notify(playing: boolean, lineIndex: number) {
    this.listeners.forEach((fn) => fn(playing, lineIndex, this.withVoice));
  }

  private ensureWavUrl(): string {
    if (!this.wavUrl) {
      this.wavUrl = synthesizeFullSongWavUrl();
    }
    return this.wavUrl;
  }

  /** Plays the synthesized WAV song synchronously via HTML <audio> + synced karaoke lines */
  public play() {
    if (this.muted || typeof window === "undefined") return;
    this.stop();
    if (this.withVoice) {
      ttsEngine.prime();
    }

    const url = this.ensureWavUrl();
    const audio = new Audio(url);
    audio.volume = this.withVoice ? 0.34 : 0.85;
    this.audio = audio;
    this.playing = true;
    this.lastSpokenLine = -1;
    this.notify(true, -1);

    audio.onended = () => {
      if (this.audio === audio) {
        this.stop();
      }
    };
    audio.onerror = () => {
      if (this.audio === audio) {
        this.stop();
      }
    };

    // Start native HTML <audio> synchronously inside user click gesture!
    void audio.play().catch((err) => {
      console.warn("[ChantSongPlayer] Audio play blocked:", err);
      this.stop();
    });

    // Lock karaoke lyrics & call-and-response vocal chant directly to audio.currentTime
    this.syncTimer = window.setInterval(() => {
      if (!this.playing || !this.audio) return;
      const nowSec = this.audio.currentTime;

      let activeIdx = -1;
      for (let i = 0; i < FULL_SONG_LINES.length; i++) {
        if (nowSec >= FULL_SONG_LINES[i].startSec) {
          activeIdx = i;
        }
      }

      if (activeIdx !== this.lastSpokenLine && activeIdx >= 0) {
        this.lastSpokenLine = activeIdx;
        this.notify(true, activeIdx);
        if (this.withVoice) {
          const line = FULL_SONG_LINES[activeIdx];
          ttsEngine.speakImmediateVoice(line.text, line.role === "Q" ? "girl" : "boy");
        }
      }
    }, 90);
  }

  /** Stops the WAV song and vocal chant immediately */
  public stop() {
    const wasPlaying = this.playing;
    this.playing = false;
    this.lastSpokenLine = -1;

    if (this.syncTimer !== null) {
      window.clearInterval(this.syncTimer);
      this.syncTimer = null;
    }

    if (this.audio) {
      try {
        this.audio.pause();
        this.audio.currentTime = 0;
      } catch {
        // Ignore media reset errors
      }
      this.audio = null;
    }

    if (wasPlaying) {
      ttsEngine.stop();
      this.notify(false, -1);
    }
  }
}

export const chantSongPlayer = new ChantSongPlayer();
