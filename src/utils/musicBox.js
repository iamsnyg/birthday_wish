import { MELODIES } from "@/constants/birthdayConfig";

// Web Audio API Gentle Music Box Synthesizer with Master Fade-In & Ducking
export class MusicBoxEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isPlaying = false;
    this.isDucked = false;
    this.timer = null;
    this.noteIndex = 0;
    this.melodyKey = "classic";
    this.onBeat = null;
    this.ambientNode = null;
    this.ambientGain = null;
    this.ambientMode = "none";
  }

  setOnBeat(cb) {
    this.onBeat = cb;
  }

  setMelody(key) {
    if (MELODIES[key]) {
      this.melodyKey = key;
      this.noteIndex = 0;
    }
  }

  initContext() {
    if (!this.ctx && typeof window !== "undefined") {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(1, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  setDucked(ducked) {
    this.isDucked = ducked;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const target = ducked ? 0.18 : 1.0;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(target, now + 0.35);
  }

  playNote(freq, duration) {
    if (!this.ctx || !this.isPlaying || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.018, now);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.9);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration * 1.4);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration * 1.5);
    overtone.stop(now + duration * 1.5);
  }

  playSparkleChime() {
    try {
      this.initContext();
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        setTimeout(() => {
          if (!this.ctx || !this.masterGain) return;
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(n, now);
          gain.gain.setValueAtTime(0.06, now);
          gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.45);
          osc.connect(gain);
          gain.connect(this.masterGain);
          osc.start(now);
          osc.stop(now + 0.5);
        }, idx * 75);
      });
    } catch {}
  }

  playSliceSound() {
    try {
      this.initContext();
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;

      const bufferSize = Math.floor(this.ctx.sampleRate * 0.55);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.16));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1250, now);
      filter.frequency.exponentialRampToValueAtTime(380, now + 0.5);
      filter.Q.setValueAtTime(2.2, now);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.09, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.masterGain);
      noise.start(now);

      [587.33, 739.99, 880.0, 1174.66].forEach((freq, idx) => {
        setTimeout(() => {
          if (!this.ctx || !this.masterGain) return;
          const t = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, t);
          g.gain.setValueAtTime(0.065, t);
          g.gain.exponentialRampToValueAtTime(0.0005, t + 0.55);
          osc.connect(g);
          g.connect(this.masterGain);
          osc.start(t);
          osc.stop(t + 0.6);
        }, 750 + idx * 80);
      });
    } catch {}
  }

  playPopSound() {
    try {
      this.initContext();
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.09);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.12);
    } catch {}
  }

  playPaperRustle() {
    try {
      this.initContext();
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const len = Math.floor(this.ctx.sampleRate * 0.28);
      const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.09));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.setValueAtTime(1600, now);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      noise.start(now);
    } catch {}
  }

  start() {
    try {
      this.initContext();
      if (this.isPlaying) return;
      this.isPlaying = true;
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.setValueAtTime(0.05, now);
        this.masterGain.gain.linearRampToValueAtTime(this.isDucked ? 0.18 : 1.0, now + 1.1);
      }
      this.scheduleNext();
    } catch {}
  }

  scheduleNext() {
    if (!this.isPlaying) return;
    const melody = MELODIES[this.melodyKey].notes;
    const note = melody[this.noteIndex % melody.length];
    this.playNote(note.f, note.d);
    this.onBeat?.(this.noteIndex);
    this.noteIndex++;
    this.timer = setTimeout(() => this.scheduleNext(), note.d * 780);
  }

  stop() {
    this.isPlaying = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.start();
    }
    return this.isPlaying;
  }

  setAmbientMode(mode) {
    try {
      if (this.ambientNode) {
        this.ambientNode.stop();
        this.ambientNode.disconnect();
        this.ambientNode = null;
      }
      if (this.ambientGain) {
        this.ambientGain.disconnect();
        this.ambientGain = null;
      }
      this.ambientMode = mode;
      if (mode === "none") return;

      this.initContext();
      if (!this.ctx) return;

      const bufferSize = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        if (mode === "rain") {
          lastOut = (lastOut + 0.04 * white) / 1.04;
          data[i] = lastOut * 2.4;
        } else {
          // Cozy fireplace crackle + warm rumble
          lastOut = (lastOut + 0.02 * white) / 1.02;
          const crackle = Math.random() > 0.997 ? (Math.random() * 2 - 1) * 0.65 : 0;
          data[i] = lastOut * 1.8 + crackle;
        }
      }

      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(mode === "rain" ? 1100 : 750, this.ctx.currentTime);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(mode === "rain" ? 0.09 : 0.11, this.ctx.currentTime);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();

      this.ambientNode = src;
      this.ambientGain = gain;
    } catch {}
  }
}
