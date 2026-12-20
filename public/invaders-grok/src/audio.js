/**
 * Web Audio API synthesizer — no external audio files.
 */
class AudioManager {
  constructor() {
    this.ctx = null;
    this.unlocked = false;
    this.marchStep = 0;
    this.ufoNodes = null; // { osc, lfo, lfoGain, gain }
  }

  _ensure() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return this.ctx;
  }

  unlock() {
    const ctx = this._ensure();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    this.unlocked = true;
  }

  /** Square blip 800→200 Hz, 150 ms */
  playShoot() {
    if (!this.unlocked) return;
    const ctx = this._ensure();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.15);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  /** White noise bandpass burst, 350 ms */
  playAlienDeath() {
    if (!this.unlocked) return;
    this._noiseBurst({ filterType: 'bandpass', freq: 600, duration: 0.35, volume: 0.3 });
  }

  /** White noise lowpass, 900 ms */
  playPlayerDeath() {
    if (!this.unlocked) return;
    this._noiseBurst({ filterType: 'lowpass', freq: 600, duration: 0.9, volume: 0.4 });
  }

  _noiseBurst({ filterType, freq, duration, volume }) {
    const ctx = this._ensure();
    const now = ctx.currentTime;
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freq;
    filter.Q.value = 1.5;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.01);
  }

  /**
   * Four-note march sequence. Call once per beat.
   * Notes: 320, 260, 220, 190 Hz (doubled from arcade for laptop speakers).
   */
  playMarch() {
    if (!this.unlocked) return;
    const notes = [320, 260, 220, 190];
    const freq = notes[this.marchStep % 4];
    this.marchStep++;

    const ctx = this._ensure();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  /** Continuous LFO-modulated sawtooth while UFO is alive */
  startUfo() {
    if (!this.unlocked) return;
    this.stopUfo();
    const ctx = this._ensure();
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.value = 400;

    lfo.type = 'sine';
    lfo.frequency.value = 8;
    lfoGain.gain.value = 120; // ±120 Hz
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    lfo.start();
    this.ufoNodes = { osc, lfo, lfoGain, gain };
  }

  stopUfo() {
    if (!this.ufoNodes) return;
    try {
      this.ufoNodes.osc.stop();
      this.ufoNodes.lfo.stop();
    } catch (_) { /* already stopped */ }
    this.ufoNodes = null;
  }

  /** Square 700→80 Hz, 500 ms */
  playUfoDeath() {
    if (!this.unlocked) return;
    this.stopUfo();
    const ctx = this._ensure();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(700, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.5);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.51);
  }
}

export const audio = new AudioManager();
