// Microphone pitch detection using the YIN algorithm.
import { getCtx } from './audio.js';
import { freqToMidi } from './theory.js';

/** YIN pitch detector. Returns {freq, prob} or null. Pure function (testable in Node). */
export function yin(buf, sampleRate, { threshold = 0.15, minFreq = 60, maxFreq = 1400 } = {}) {
  const maxTau = Math.min(Math.floor(sampleRate / minFreq), Math.floor(buf.length / 2));
  const minTau = Math.max(2, Math.floor(sampleRate / maxFreq));
  const W = buf.length - maxTau;
  if (W < 64) return null;
  const d = new Float32Array(maxTau + 1);
  for (let tau = minTau; tau <= maxTau; tau++) {
    let sum = 0;
    for (let i = 0; i < W; i++) {
      const diff = buf[i] - buf[i + tau];
      sum += diff * diff;
    }
    d[tau] = sum;
  }
  // cumulative mean normalized difference
  const cmnd = new Float32Array(maxTau + 1);
  cmnd[minTau - 1] = 1;
  let running = 0;
  // include lags below minTau in the running sum to keep normalisation sane
  for (let tau = 1; tau < minTau; tau++) {
    let sum = 0;
    for (let i = 0; i < W; i++) {
      const diff = buf[i] - buf[i + tau];
      sum += diff * diff;
    }
    running += sum;
  }
  let tauEst = -1;
  for (let tau = minTau; tau <= maxTau; tau++) {
    running += d[tau];
    cmnd[tau] = running === 0 ? 1 : (d[tau] * tau) / running;
  }
  for (let tau = minTau; tau <= maxTau; tau++) {
    if (cmnd[tau] < threshold) {
      while (tau + 1 <= maxTau && cmnd[tau + 1] < cmnd[tau]) tau++;
      tauEst = tau;
      break;
    }
  }
  if (tauEst < 0) {
    // fall back to global minimum if it's reasonably clear
    let best = minTau;
    for (let tau = minTau; tau <= maxTau; tau++) if (cmnd[tau] < cmnd[best]) best = tau;
    if (cmnd[best] > 0.35) return null;
    tauEst = best;
  }
  // parabolic interpolation
  let betterTau = tauEst;
  if (tauEst > minTau && tauEst < maxTau) {
    const s0 = cmnd[tauEst - 1];
    const s1 = cmnd[tauEst];
    const s2 = cmnd[tauEst + 1];
    const denom = 2 * (2 * s1 - s2 - s0);
    if (denom !== 0) betterTau = tauEst + (s2 - s0) / denom;
  }
  return { freq: sampleRate / betterTau, prob: 1 - cmnd[tauEst] };
}

export function rms(buf) {
  let s = 0;
  for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
  return Math.sqrt(s / buf.length);
}

/**
 * Listens to the microphone and reports pitch.
 * onPitch({freq, midi, cents, note, level}) is called ~20x per second while sound is detected;
 * onLevel(level) is called every frame.
 */
export class PitchListener {
  constructor({ onPitch, onLevel, sensitivity = 0.008, minFreq = 60, maxFreq = 1400 } = {}) {
    Object.assign(this, { onPitch, onLevel, sensitivity, minFreq, maxFreq });
    this.history = [];
  }
  async start() {
    const c = getCtx();
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    this.source = c.createMediaStreamSource(this.stream);
    this.analyser = c.createAnalyser();
    this.analyser.fftSize = 4096;
    this.source.connect(this.analyser);
    this.buf = new Float32Array(this.analyser.fftSize);
    this.running = true;
    let last = 0;
    const loop = (t) => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(loop);
      if (t - last < 45) return;
      last = t;
      this.analyser.getFloatTimeDomainData(this.buf);
      const level = rms(this.buf);
      this.onLevel && this.onLevel(level);
      if (level < this.sensitivity) {
        this.history = [];
        return;
      }
      // decimate by 2 to keep CPU use low on phones
      const ds = this.ds || (this.ds = new Float32Array(this.buf.length >> 1));
      for (let i = 0; i < ds.length; i++) ds[i] = (this.buf[2 * i] + this.buf[2 * i + 1]) * 0.5;
      const r = yin(ds, c.sampleRate / 2, { minFreq: this.minFreq, maxFreq: this.maxFreq });
      if (!r || r.prob < 0.8) return;
      this.history.push(r.freq);
      if (this.history.length > 5) this.history.shift();
      const sorted = [...this.history].sort((a, b) => a - b);
      const freq = sorted[Math.floor(sorted.length / 2)];
      const midiF = freqToMidi(freq);
      const midi = Math.round(midiF);
      this.onPitch && this.onPitch({ freq, midi, cents: (midiF - midi) * 100, level, raw: r.freq });
    };
    this.raf = requestAnimationFrame(loop);
  }
  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    try {
      this.source && this.source.disconnect();
    } catch (e) {
      /* ignore */
    }
    this.stream && this.stream.getTracks().forEach((t) => t.stop());
  }
}

export function micSupported() {
  return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
}
