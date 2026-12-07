// Audio engine: plucked-string synth (Karplus-Strong), drive tone, metronome clicks,
// synthesized drums and bass, and a lookahead step scheduler.
import { midiToFreq } from './theory.js';

let ctx = null;
let master, guitarClean, guitarDrive, clickBus, drumBus, bassBus;
let tone = 'drive';
let clickVol = 0.6;
const cache = new Map();
let noiseBuf = null;

export function getCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC({ latencyHint: 'interactive' });
    master = ctx.createGain();
    master.gain.value = 0.9;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.ratio.value = 4;
    master.connect(comp).connect(ctx.destination);

    guitarClean = ctx.createGain();
    guitarClean.gain.value = 0.9;
    guitarClean.connect(master);

    // Drive chain: highpass -> pre gain -> shaper -> cab lowpass -> mid bump -> out
    guitarDrive = ctx.createGain();
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 90;
    const pre = ctx.createGain();
    pre.gain.value = 6;
    const shaper = ctx.createWaveShaper();
    shaper.curve = makeDriveCurve(28);
    shaper.oversample = '4x';
    const cab = ctx.createBiquadFilter();
    cab.type = 'lowpass';
    cab.frequency.value = 3800;
    cab.Q.value = 0.8;
    const mid = ctx.createBiquadFilter();
    mid.type = 'peaking';
    mid.frequency.value = 900;
    mid.gain.value = 3;
    const out = ctx.createGain();
    out.gain.value = 0.22;
    guitarDrive.connect(hp).connect(pre).connect(shaper).connect(cab).connect(mid).connect(out).connect(master);

    clickBus = ctx.createGain();
    clickBus.gain.value = clickVol;
    clickBus.connect(master);
    drumBus = ctx.createGain();
    drumBus.gain.value = 0.8;
    drumBus.connect(master);
    bassBus = ctx.createGain();
    bassBus.gain.value = 0.5;
    bassBus.connect(master);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export const now = () => getCtx().currentTime;

export function setTone(t) {
  tone = t;
}
export function setClickVolume(v) {
  clickVol = v;
  if (clickBus) clickBus.gain.value = v;
}
export function setDrumVolume(v) {
  getCtx();
  drumBus.gain.value = v;
}
export function setBassVolume(v) {
  getCtx();
  bassBus.gain.value = v;
}

function makeDriveCurve(k) {
  const n = 2048;
  const c = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    c[i] = Math.tanh(k * x) / Math.tanh(k);
  }
  return c;
}

// Karplus-Strong plucked string. Returns {buffer, rate} where rate corrects the
// integer delay-line length so pitch is accurate.
function ksBuffer(freq, muted) {
  const key = `${Math.round(freq * 100)}-${muted ? 1 : 0}`;
  if (cache.has(key)) return cache.get(key);
  const c = getCtx();
  const sr = c.sampleRate;
  const N = Math.max(2, Math.floor(sr / freq - 0.5));
  const actual = sr / (N + 0.5);
  const t60 = muted ? 0.18 : Math.max(1.2, 4.2 - freq / 220);
  const dur = muted ? 0.35 : Math.min(4, t60 + 0.3);
  const len = Math.floor(sr * dur);
  const buffer = c.createBuffer(1, len, sr);
  const y = buffer.getChannelData(0);
  const decay = Math.pow(0.001, 1 / (actual * t60));
  const bright = muted ? 0.25 : 0.65;
  let prev = 0;
  for (let i = 0; i < N; i++) {
    const r = Math.random() * 2 - 1;
    prev += bright * (r - prev);
    y[i] = prev * 0.8;
  }
  for (let i = N; i < len; i++) {
    const a = y[i - N];
    const b = i - N - 1 >= 0 ? y[i - N - 1] : a;
    y[i] = decay * 0.5 * (a + b);
  }
  // remove DC & fade tail
  let mean = 0;
  for (let i = 0; i < len; i++) mean += y[i];
  mean /= len;
  const fade = Math.floor(sr * 0.02);
  for (let i = 0; i < len; i++) {
    y[i] -= mean;
    if (i > len - fade) y[i] *= (len - i) / fade;
  }
  const res = { buffer, rate: freq / actual };
  cache.set(key, res);
  return res;
}

/**
 * Play a plucked note.
 * opts: { when, dur (seconds, null = let ring), vel, muted, bend (semitones), bendAt (seconds after start),
 *         vibrato, slideFrom (midi), clean (force clean tone) }
 */
export function pluck(midi, opts = {}) {
  const c = getCtx();
  const when = opts.when ?? c.currentTime;
  const freq = midiToFreq(midi);
  const { buffer, rate } = ksBuffer(freq, !!opts.muted);
  const src = c.createBufferSource();
  src.buffer = buffer;
  src.playbackRate.value = rate;
  const g = c.createGain();
  const vel = opts.vel ?? 0.8;
  g.gain.setValueAtTime(vel, when);
  if (opts.slideFrom != null) {
    const from = rate * Math.pow(2, (opts.slideFrom - midi) / 12);
    src.playbackRate.setValueAtTime(from, when);
    src.playbackRate.linearRampToValueAtTime(rate, when + Math.min(0.12, (opts.dur || 0.2) * 0.6));
  }
  if (opts.bend) {
    const t0 = when + (opts.bendAt ?? Math.min(0.06, (opts.dur || 0.3) * 0.2));
    src.playbackRate.setValueAtTime(rate, t0);
    src.playbackRate.linearRampToValueAtTime(rate * Math.pow(2, opts.bend / 12), t0 + Math.min(0.18, (opts.dur || 0.4) * 0.4));
  }
  if (opts.vibrato) {
    const lfo = c.createOscillator();
    lfo.frequency.value = 5.5;
    const depth = c.createGain();
    depth.gain.setValueAtTime(0, when);
    depth.gain.linearRampToValueAtTime(35, when + 0.15);
    lfo.connect(depth).connect(src.detune);
    lfo.start(when);
    lfo.stop(when + (opts.dur || 2) + 0.1);
  }
  let stopAt = null;
  if (opts.dur != null) {
    const end = when + opts.dur;
    g.gain.setValueAtTime(vel, Math.max(when, end - 0.02));
    g.gain.linearRampToValueAtTime(0.0001, end + 0.04);
    stopAt = end + 0.06;
  }
  const bus = opts.clean || tone === 'clean' ? guitarClean : guitarDrive;
  src.connect(g).connect(bus);
  src.start(when);
  if (stopAt != null) src.stop(stopAt);
  return src;
}

export function strum(midis, opts = {}) {
  const spread = opts.spread ?? 0.012;
  midis.forEach((m, i) => pluck(m, { ...opts, when: (opts.when ?? now()) + i * spread, vel: (opts.vel ?? 0.7) * 0.85 }));
}

export function click(when, accent = false, sub = false) {
  const c = getCtx();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'square';
  o.frequency.value = accent ? 1760 : sub ? 880 : 1175;
  const peak = accent ? 0.5 : sub ? 0.15 : 0.32;
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(peak, when + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, when + 0.045);
  o.connect(g).connect(clickBus);
  o.start(when);
  o.stop(when + 0.06);
}

export function chime() {
  const c = getCtx();
  const t = c.currentTime;
  [72, 76, 79, 84].forEach((m, i) => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'triangle';
    o.frequency.value = midiToFreq(m);
    g.gain.setValueAtTime(0.0001, t + i * 0.09);
    g.gain.exponentialRampToValueAtTime(0.25, t + i * 0.09 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.09 + 0.6);
    o.connect(g).connect(master);
    o.start(t + i * 0.09);
    o.stop(t + i * 0.09 + 0.7);
  });
}

function noise() {
  if (noiseBuf) return noiseBuf;
  const c = getCtx();
  noiseBuf = c.createBuffer(1, c.sampleRate * 1.5, c.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noiseBuf;
}

export const drums = {
  kick(when, vel = 1) {
    const c = getCtx();
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.setValueAtTime(160, when);
    o.frequency.exponentialRampToValueAtTime(42, when + 0.11);
    g.gain.setValueAtTime(vel, when);
    g.gain.exponentialRampToValueAtTime(0.001, when + 0.32);
    o.connect(g).connect(drumBus);
    o.start(when);
    o.stop(when + 0.35);
    // beater click
    const n = c.createBufferSource();
    n.buffer = noise();
    const f = c.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 2500;
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.25 * vel, when);
    ng.gain.exponentialRampToValueAtTime(0.001, when + 0.015);
    n.connect(f).connect(ng).connect(drumBus);
    n.start(when);
    n.stop(when + 0.03);
  },
  snare(when, vel = 1) {
    const c = getCtx();
    const n = c.createBufferSource();
    n.buffer = noise();
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 2200;
    f.Q.value = 0.6;
    const g = c.createGain();
    g.gain.setValueAtTime(0.7 * vel, when);
    g.gain.exponentialRampToValueAtTime(0.001, when + 0.2);
    n.connect(f).connect(g).connect(drumBus);
    n.start(when);
    n.stop(when + 0.22);
    const o = c.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(220, when);
    o.frequency.exponentialRampToValueAtTime(150, when + 0.08);
    const og = c.createGain();
    og.gain.setValueAtTime(0.5 * vel, when);
    og.gain.exponentialRampToValueAtTime(0.001, when + 0.1);
    o.connect(og).connect(drumBus);
    o.start(when);
    o.stop(when + 0.12);
  },
  hat(when, open = false, vel = 1) {
    const c = getCtx();
    const n = c.createBufferSource();
    n.buffer = noise();
    const f = c.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 7500;
    const g = c.createGain();
    const len = open ? 0.28 : 0.045;
    g.gain.setValueAtTime(0.28 * vel, when);
    g.gain.exponentialRampToValueAtTime(0.001, when + len);
    n.connect(f).connect(g).connect(drumBus);
    n.start(when);
    n.stop(when + len + 0.02);
  },
  crash(when, vel = 1) {
    const c = getCtx();
    const n = c.createBufferSource();
    n.buffer = noise();
    const f = c.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 4000;
    const g = c.createGain();
    g.gain.setValueAtTime(0.3 * vel, when);
    g.gain.exponentialRampToValueAtTime(0.001, when + 1.3);
    n.connect(f).connect(g).connect(drumBus);
    n.start(when);
    n.stop(when + 1.35);
  },
};

export function bass(midi, when, dur, vel = 0.8) {
  const c = getCtx();
  const o = c.createOscillator();
  o.type = 'sawtooth';
  o.frequency.value = midiToFreq(midi);
  const sub = c.createOscillator();
  sub.type = 'sine';
  sub.frequency.value = midiToFreq(midi);
  const f = c.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.setValueAtTime(900, when);
  f.frequency.exponentialRampToValueAtTime(300, when + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(0.35 * vel, when + 0.01);
  g.gain.setValueAtTime(0.3 * vel, when + Math.max(0.02, dur - 0.03));
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  const sg = c.createGain();
  sg.gain.value = 0.6;
  o.connect(f);
  sub.connect(sg).connect(f);
  f.connect(g).connect(bassBus);
  o.start(when);
  sub.start(when);
  o.stop(when + dur + 0.02);
  sub.stop(when + dur + 0.02);
}

/**
 * Lookahead step scheduler. Calls onStep(i, time) slightly ahead of time for audio,
 * and onVisual(i, info) on the animation frame when the step actually sounds.
 * stepDur() is read every step so tempo can change while running.
 */
export class Sequencer {
  constructor({ steps, stepDur, onStep, onVisual, onLoop, loop = true }) {
    Object.assign(this, { steps, stepDur, onStep, onVisual, onLoop, loop });
    this.running = false;
    this.queue = [];
  }
  start(delay = 0.08) {
    const c = getCtx();
    this.stop();
    this.running = true;
    this.ended = false;
    this.i = 0;
    this.loops = 0;
    this.next = c.currentTime + delay;
    this.timer = setInterval(() => this.tick(), 25);
    const frame = () => {
      if (!this.running) return;
      const t = c.currentTime;
      while (this.queue.length && this.queue[0].time <= t) {
        const q = this.queue.shift();
        if (q.end) {
          this.stop();
          this.onVisual && this.onVisual(-1, q);
          return;
        }
        this.onVisual && this.onVisual(q.i, q);
      }
      this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
    this.tick();
  }
  tick() {
    const c = getCtx();
    const ahead = document.hidden ? 1.2 : 0.12;
    while (this.running && !this.ended && this.next < c.currentTime + ahead) {
      if (this.i >= this.steps) {
        this.loops++;
        if (!this.loop) {
          this.ended = true;
          this.queue.push({ i: -1, time: this.next, end: true });
          return;
        }
        this.i = 0;
        this.onLoop && this.onLoop(this.loops);
      }
      const dur = this.stepDur(this.i);
      this.onStep && this.onStep(this.i, this.next, dur);
      this.queue.push({ i: this.i, time: this.next, dur });
      this.next += dur;
      this.i++;
    }
  }
  stop() {
    this.running = false;
    clearInterval(this.timer);
    cancelAnimationFrame(this.raf);
    this.queue = [];
  }
}

// Unlock audio on first user gesture (mobile browsers require it).
export function installUnlock() {
  const h = () => {
    getCtx();
    window.removeEventListener('pointerdown', h);
    window.removeEventListener('keydown', h);
  };
  window.addEventListener('pointerdown', h);
  window.addEventListener('keydown', h);
}
