/**
 * Pure Web Audio API ambient soundscape for the Victoria Harbour hero.
 *
 * Generates gentle low-pass filtered harbour waves modulated by slow LFOs
 * paired with soft, breathing D-major-9 harmonic tones. Starts silent until
 * explicitly toggled by the reader, fades smoothly to avoid clicks, and
 * releases its AudioContext cleanly on unmount.
 */
export class HarbourAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private active = false;
  private suspendTimer: number | null = null;

  private ensureGraph(): AudioContext {
    if (this.ctx && this.master) return this.ctx;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.connect(ctx.destination);

    // 8-second pink-weighted noise loop shaped like gentle harbour swell.
    const length = ctx.sampleRate * 8;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.02) * 1.65;
    }

    const waves = ctx.createBufferSource();
    waves.buffer = buffer;
    waves.loop = true;

    const waveFilter = ctx.createBiquadFilter();
    waveFilter.type = 'lowpass';
    waveFilter.frequency.value = 540;
    waveFilter.Q.value = 0.7;

    const waveGain = ctx.createGain();
    waveGain.gain.value = 0.65;

    waves.connect(waveFilter).connect(waveGain).connect(master);
    waves.start();

    const addLfo = (param: AudioParam, hz: number, depth: number) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = hz;
      g.gain.value = depth;
      osc.connect(g).connect(param);
      osc.start();
    };

    // Dual-rate swell modulation for natural irregular waves.
    addLfo(waveFilter.frequency, 0.095, 290);
    addLfo(waveFilter.frequency, 0.21, 95);
    addLfo(waveGain.gain, 0.08, 0.18);

    // Subtle warm harmonic breeze (D3, A3, C#4, E4, A4, B4) softly breathing.
    const harmonics = [146.83, 220, 277.18, 329.63, 440, 493.88];
    harmonics.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.value = 0.024;
      addLfo(gain.gain, 0.042 + i * 0.017, 0.022);
      osc.connect(gain).connect(master);
      osc.start();
    });

    this.ctx = ctx;
    this.master = master;
    return ctx;
  }

  /** Play a delicate, low-volume water drop ping when clicking water while sound is on. */
  public pingWater(normalizedX: number): void {
    if (!this.active || !this.ctx || !this.master || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const notes = [293.66, 329.63, 369.99, 440, 493.88, 587.33];
    const freq = notes[Math.max(0, Math.min(notes.length - 1, Math.floor(normalizedX * notes.length)))];

    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.018, now + 0.35);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.055, now + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);

    osc.connect(env).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.95);
  }

  public async setEnabled(on: boolean): Promise<boolean> {
    if (this.suspendTimer !== null) {
      window.clearTimeout(this.suspendTimer);
      this.suspendTimer = null;
    }

    if (on) {
      const ctx = this.ensureGraph();
      if (ctx.state === 'suspended') await ctx.resume();
      const now = ctx.currentTime;
      this.master!.gain.cancelScheduledValues(now);
      this.master!.gain.setValueAtTime(Math.max(0.0001, this.master!.gain.value), now);
      this.master!.gain.linearRampToValueAtTime(0.11, now + 1.4);
      this.active = true;
      return true;
    }

    this.active = false;
    if (this.ctx && this.master) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
      this.master.gain.linearRampToValueAtTime(0.0001, now + 0.4);
      this.suspendTimer = window.setTimeout(() => {
        void this.ctx?.suspend();
      }, 450);
    }
    return false;
  }

  public dispose(): void {
    if (this.suspendTimer !== null) {
      window.clearTimeout(this.suspendTimer);
      this.suspendTimer = null;
    }
    this.active = false;
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.master = null;
    }
  }
}
