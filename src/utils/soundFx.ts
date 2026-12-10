/**
 * Warm, rounded wooden Marimba & Harp Web Audio synthesizer.
 * Zero harsh square/sawtooth electronic buzzes — designed for joyful classroom & kid play.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(mute: boolean) {
    this.muted = mute;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public getSharedContext(): AudioContext | null {
    return this.getContext();
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /** Plays a single warm wooden marimba bar strike */
  private playMarimbaNote(freq: number, startTime: number, duration = 0.24, volume = 0.22) {
    const ctx = this.getContext();
    if (!ctx) return;

    // Fundamental warm wooden tone
    const osc1 = ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, startTime);

    // Soft marimba 4th harmonic wooden knock (quick decay)
    const osc2 = ctx.createOscillator();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(freq * 4, startTime);

    const gain1 = ctx.createGain();
    gain1.gain.setValueAtTime(0.001, startTime);
    gain1.gain.linearRampToValueAtTime(volume, startTime + 0.008);
    gain1.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    const gain2 = ctx.createGain();
    gain2.gain.setValueAtTime(0.001, startTime);
    gain2.gain.linearRampToValueAtTime(volume * 0.22, startTime + 0.004);
    gain2.gain.exponentialRampToValueAtTime(0.0008, startTime + 0.055);

    osc1.connect(gain1);
    osc2.connect(gain2);
    gain1.connect(ctx.destination);
    gain2.connect(ctx.destination);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.03);
    osc2.stop(startTime + 0.07);
  }

  /** Plays a shimmering plucked harp string */
  private playHarpPluck(freq: number, startTime: number, duration = 0.75, volume = 0.14) {
    const ctx = this.getContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, startTime);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2400, startTime);
    filter.frequency.exponentialRampToValueAtTime(700, startTime + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
  }

  /** Crisp marimba tap for tiles & buttons */
  public playTap(pitchIndex = 0) {
    const ctx = this.getContext();
    if (!ctx) return;
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0]; // C5 D5 E5 G5 A5
    const freq = pentatonic[Math.abs(pitchIndex) % pentatonic.length];
    this.playMarimbaNote(freq, ctx.currentTime, 0.16, 0.17);
  }

  /** Soft marimba pop when placing a word or letter block */
  public playPlace(stepIndex = 0) {
    const ctx = this.getContext();
    if (!ctx) return;
    const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];
    const freq = scale[Math.min(stepIndex, scale.length - 1)];
    this.playMarimbaNote(freq, ctx.currentTime, 0.18, 0.2);
  }

  /** Gentle encouraging wooden double-note for wrong try */
  public playWrong() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playMarimbaNote(349.23, now, 0.18, 0.17); // F4
    this.playMarimbaNote(293.66, now + 0.12, 0.24, 0.16); // D4
  }

  /** Joyful marimba & harp sparkle when answering right & breaking the crystal cage */
  public playCageBreak() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Bright crystalline harp sweep (C major 9)
    const harpNotes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
    harpNotes.forEach((freq, i) => {
      this.playHarpPluck(freq, now + i * 0.055, 0.8, 0.13);
    });

    // Cheerful marimba celebration cadence
    this.playMarimbaNote(523.25, now, 0.2, 0.2);
    this.playMarimbaNote(659.25, now + 0.09, 0.2, 0.2);
    this.playMarimbaNote(783.99, now + 0.18, 0.22, 0.22);
    this.playMarimbaNote(1046.5, now + 0.29, 0.4, 0.25);
  }

  /** Gentle musical meow/purr chirp when petting a cat in Cat Town */
  public playCatPurr() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.11);
    osc.frequency.exponentialRampToValueAtTime(720, now + 0.24);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.26);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);

    // Subtle soft harp chime underneath
    this.playHarpPluck(1046.5, now + 0.05, 0.45, 0.08);
  }

  /** Golden coin chime when buying toys or earning coins */
  public playCoin() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playMarimbaNote(987.77, now, 0.14, 0.18); // B5
    this.playHarpPluck(1318.51, now + 0.07, 0.5, 0.15); // E6
  }

  /** Grand Zone Clear / Golden Cat King Victory Fanfare */
  public playVictory() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const melody = [
      { f: 523.25, t: 0.0, d: 0.18 },
      { f: 659.25, t: 0.13, d: 0.18 },
      { f: 783.99, t: 0.26, d: 0.18 },
      { f: 1046.5, t: 0.4, d: 0.32 },
      { f: 880.0, t: 0.62, d: 0.18 },
      { f: 1046.5, t: 0.78, d: 0.65 },
    ];
    melody.forEach((n) => {
      this.playMarimbaNote(n.f, now + n.t, n.d, 0.22);
      this.playHarpPluck(n.f * 2, now + n.t + 0.02, 0.75, 0.09);
    });
  }
}

export const soundFx = new SoundEngine();
