// Synthesized sound for Lantern Row: every chime, buzz and plucked note is
// made with WebAudio oscillators at play time. No audio files, no network.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.step = 0;
  }

  // Browsers only allow audio after a gesture; call this from any input.
  wake() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.9;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, { dur = 0.18, type = 'sine', gain = 0.16, at = 0, slide = 0 } = {}) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(env).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  click() { this.tone(660, { dur: 0.07, type: 'triangle', gain: 0.08 }); }

  found(combo = 0) {
    const base = 523.25 * Math.pow(2, Math.min(combo, 6) / 12);
    this.tone(base, { dur: 0.22, type: 'sine', gain: 0.18 });
    this.tone(base * 1.5, { dur: 0.26, type: 'sine', gain: 0.14, at: 0.07 });
    this.tone(base * 2, { dur: 0.34, type: 'triangle', gain: 0.10, at: 0.14 });
  }

  wrong() {
    this.tone(150, { dur: 0.22, type: 'sawtooth', gain: 0.07, slide: -60 });
    this.tone(112, { dur: 0.26, type: 'square', gain: 0.045, at: 0.02, slide: -30 });
  }

  hint() {
    [880, 1174.66, 1567.98].forEach((f, i) =>
      this.tone(f, { dur: 0.3, type: 'sine', gain: 0.09, at: i * 0.09 }));
  }

  fanfare(big = false) {
    const notes = big
      ? [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5]
      : [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      this.tone(f, { dur: 0.42, type: 'triangle', gain: 0.15, at: i * 0.13 });
      this.tone(f / 2, { dur: 0.42, type: 'sine', gain: 0.07, at: i * 0.13 });
    });
  }

  // A slow pentatonic pluck loop, quiet enough to hunt by.
  startMusic() {
    this.wake();
    if (!this.ctx || this.musicTimer) return;
    const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];
    const pattern = [0, 2, 4, 3, 5, 4, 2, 1, 0, 2, 4, 6, 5, 4, 3, 2];
    const tick = () => {
      if (!this.muted) {
        const note = scale[pattern[this.step % pattern.length]];
        this.tone(note, { dur: 1.15, type: 'sine', gain: 0.035 });
        if (this.step % 4 === 0) this.tone(note / 2, { dur: 1.6, type: 'triangle', gain: 0.028 });
      }
      this.step++;
    };
    tick();
    this.musicTimer = setInterval(tick, 640);
  }

  stopMusic() {
    if (this.musicTimer) clearInterval(this.musicTimer);
    this.musicTimer = null;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
}
