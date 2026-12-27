// Compact tab format for built-in exercises, an SVG tab renderer and a synced player.
//
// Format: bars separated by "|", steps separated by spaces. Each step is one grid slot.
//   -            rest
//   _            hold previous note(s) one more step
//   6:0          string 6, fret 0      (strings: 1 = high e ... 6 = low E)
//   6:0+5:2      chord (several notes at once)
//   6:x          dead/muted note
// Suffix modifiers on a step: m = palm mute, h = hammer-on, p = pull-off, s = slide into,
//   ~ = vibrato, > = accent, b / b2 = full-step bend, b1 = half-step bend.
// grid: 8 = eighth notes, 12 = eighth-note triplets, 16 = sixteenth notes (4/4 time).

import { midiAt, TUNINGS, stringLabel } from './theory.js';
import { pluck, click, getCtx, Sequencer } from './audio.js';

const TOKEN = /^((?:[1-6]:(?:\d{1,2}|x))(?:\+[1-6]:(?:\d{1,2}|x))*)([a-z~>0-9]*)$/i;

export function parseTab(spec, grid = 8, beats = 4) {
  const stepsPerBar = (grid / 4) * beats;
  const bars = spec
    .split('|')
    .map((b) => b.trim())
    .filter(Boolean);
  const steps = [];
  const barStarts = [];
  bars.forEach((bar, bi) => {
    const toks = bar.split(/\s+/).filter(Boolean);
    if (toks.length !== stepsPerBar) {
      throw new Error(`Bar ${bi + 1} has ${toks.length} steps, expected ${stepsPerBar}: "${bar}"`);
    }
    barStarts.push(steps.length);
    for (const t of toks) steps.push(parseToken(t));
  });
  // compute held length (in steps) of each note step
  for (let i = 0; i < steps.length; i++) {
    if (!steps[i].notes) continue;
    let len = 1;
    while (i + len < steps.length && steps[i + len].tie) len++;
    steps[i].len = len;
  }
  return { steps, barStarts, stepsPerBar, grid, beats };
}

function parseToken(t) {
  if (t === '-') return { rest: true };
  if (t === '_') return { tie: true };
  const m = TOKEN.exec(t);
  if (!m) throw new Error(`Bad tab token "${t}"`);
  const notes = m[1].split('+').map((n) => {
    const [s, f] = n.split(':');
    return f === 'x' ? { s: +s, f: 0, dead: true } : { s: +s, f: +f };
  });
  const mods = {};
  const ms = m[2] || '';
  for (let i = 0; i < ms.length; i++) {
    const ch = ms[i];
    if (ch === 'b') {
      const nx = ms[i + 1];
      if (nx === '1' || nx === '2') {
        mods.bend = +nx;
        i++;
      } else mods.bend = 2;
    } else if (ch === 'm') mods.pm = true;
    else if (ch === 'h') mods.h = true;
    else if (ch === 'p') mods.p = true;
    else if (ch === 's') mods.slide = true;
    else if (ch === '~') mods.vib = true;
    else if (ch === '>') mods.acc = true;
  }
  return { notes, mods };
}

// Picking direction per step for 'alt' (constant motion), 'down', or explicit pattern string.
export function pickDirections(parsed, picking) {
  const out = new Array(parsed.steps.length).fill('');
  if (!picking || picking === 'none') return out;
  let pi = 0;
  parsed.steps.forEach((st, i) => {
    if (!st.notes || st.mods.h || st.mods.p) return;
    if (picking === 'down') out[i] = 'D';
    else if (picking === 'alt') out[i] = i % 2 === 0 ? 'D' : 'U';
    else if (typeof picking === 'string') {
      const pat = picking.replace(/\s+/g, '');
      out[i] = pat[pi % pat.length] === 'U' ? 'U' : 'D';
      pi++;
    }
  });
  return out;
}

const SVGNS = 'http://www.w3.org/2000/svg';
function s(tag, attrs = {}, text) {
  const el = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  if (text != null) el.textContent = text;
  return el;
}

/**
 * Render an exercise as SVG tab rows into container.
 * Returns { highlight(stepIndex|-1), parsed }.
 */
export function renderTab(container, ex, opts = {}) {
  const parsed = ex.parsed || (ex.parsed = parseTab(ex.tab, ex.grid || 8, ex.beats || 4));
  const tuning = TUNINGS[ex.tuning || 'std'].midi;
  const width = Math.max(220, opts.width || container.clientWidth || 340);
  const grid = parsed.grid;
  const padL = 18;
  const barPad = 8;
  let stepW = grid >= 16 ? 19 : grid >= 12 ? 22 : 28;
  const minStep = grid >= 16 ? 14 : grid >= 12 ? 16 : 18;
  const fitsOne = (sw) => Math.floor((width - padL - 2) / ((grid / 4) * (parsed.beats || 4) * sw + barPad * 2));
  if (fitsOne(stepW) < 2 && parsed.barStarts.length > 1 && fitsOne(minStep) >= 2) {
    stepW = Math.floor(((width - padL - 2) / 2 - barPad * 2) / ((grid / 4) * (parsed.beats || 4)));
  }
  // Never let a single bar be wider than the screen (16th-note bars used to overflow on phones).
  const maxStep = Math.floor((width - padL - 2 - barPad * 2) / ((grid / 4) * (parsed.beats || 4)));
  if (stepW > maxStep) stepW = Math.max(10, maxStep);
  // Only one bar fits on a row anyway: use the spare width so two-digit frets don't touch.
  else if (fitsOne(stepW) <= 1) stepW = Math.max(stepW, Math.min(28, maxStep));
  const top = 34;
  const gap = 14;
  const staffH = gap * 5;
  const rowH = top + staffH + 26;
  const picks = pickDirections(parsed, ex.picking);
  const barW = parsed.stepsPerBar * stepW + barPad * 2;
  const barsPerRow = Math.max(1, Math.floor((width - padL - 2) / barW));
  const nBars = parsed.barStarts.length;
  const rows = [];
  for (let b = 0; b < nBars; b += barsPerRow) rows.push(parsed.barStarts.slice(b, b + barsPerRow).map((_, k) => b + k));

  container.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'tab-wrap';
  container.appendChild(wrap);
  const stepPos = []; // stepIndex -> {svg, x}
  const barPos = []; // barIndex -> {svg, x}
  const svgs = [];

  rows.forEach((barIdxs) => {
    const rowW = padL + barIdxs.length * barW + 2;
    const svg = s('svg', { viewBox: `0 0 ${rowW} ${rowH}`, width: rowW, height: rowH, class: 'tab-svg' + (opts.onTap ? ' tappable' : '') });
    if (opts.onTap) {
      // Tap a note to hear it: map the tap to the nearest step on this row.
      const first = parsed.barStarts[barIdxs[0]];
      const last = barIdxs[barIdxs.length - 1] + 1 < nBars ? parsed.barStarts[barIdxs[barIdxs.length - 1] + 1] : parsed.steps.length;
      svg.addEventListener('click', (e) => {
        const r = svg.getBoundingClientRect();
        if (!r.width) return;
        const x = ((e.clientX - r.left) / r.width) * rowW;
        let best = -1;
        for (let i = first; i < last; i++) {
          const d = Math.abs(stepPos[i].x + stepW / 2 - x);
          if (d <= stepW && (best < 0 || d < Math.abs(stepPos[best].x + stepW / 2 - x))) best = i;
        }
        if (best >= 0) opts.onTap(best);
      });
    }
    const hl = s('rect', { x: -100, y: top - 8, width: stepW, height: staffH + 16, rx: 4, class: 'tab-hl' });
    svg.appendChild(hl);
    svg._hl = hl;
    // strings
    for (let k = 0; k < 6; k++) {
      const y = top + k * gap;
      svg.appendChild(s('line', { x1: padL, x2: rowW - 2, y1: y, y2: y, class: 'tab-line' }));
      svg.appendChild(s('text', { x: 2, y: y + 4, class: 'tab-strlabel' }, stringLabel(k + 1, tuning)));
    }
    svg.appendChild(s('line', { x1: padL, x2: padL, y1: top, y2: top + staffH, class: 'tab-bar' }));
    let pmRun = null;
    const flushPm = () => {
      if (!pmRun) return;
      const { x1, x2 } = pmRun;
      svg.appendChild(s('text', { x: x1 - 6, y: 11, class: 'tab-ann' }, 'P.M.'));
      if (x2 - x1 > 22) svg.appendChild(s('line', { x1: x1 + 18, x2: x2 + 6, y1: 8, y2: 8, class: 'tab-pmline' }));
      pmRun = null;
    };
    barIdxs.forEach((bi, k) => {
      const bx = padL + k * barW;
      barPos[bi] = { svg, x: bx };
      const start = parsed.barStarts[bi];
      for (let j = 0; j < parsed.stepsPerBar; j++) {
        const i = start + j;
        const st = parsed.steps[i];
        const x = bx + barPad + j * stepW + stepW / 2;
        stepPos[i] = { svg, x: x - stepW / 2 };
        // beat counts
        const perBeat = grid / 4;
        if (j % perBeat === 0) svg.appendChild(s('text', { x, y: top + staffH + 18, class: 'tab-count' }, String(j / perBeat + 1)));
        else if (perBeat % 2 === 0 && j % (perBeat / 2) === 0) svg.appendChild(s('text', { x, y: top + staffH + 18, class: 'tab-count sub' }, '+'));
        if (st.notes) {
          if (st.mods.pm) {
            if (!pmRun) pmRun = { x1: x, x2: x };
            else pmRun.x2 = x;
          } else flushPm();
          if (picks[i]) svg.appendChild(s('text', { x, y: 27, class: 'tab-pick' }, picks[i] === 'D' ? '⊓' : 'V'));
          if (st.mods.acc) svg.appendChild(s('text', { x: x + 7, y: 27, class: 'tab-ann' }, '>'));
          for (const n of st.notes) {
            const y = top + (n.s - 1) * gap;
            const label = n.dead ? 'x' : String(n.f);
            const w = label.length > 1 ? 15 : 9;
            svg.appendChild(s('rect', { x: x - w / 2 - 1, y: y - 7, width: w + 2, height: 14, class: 'tab-bg' }));
            svg.appendChild(s('text', { x, y: y + 4.5, class: 'tab-num' + (st.mods.pm ? ' pm' : '') }, label));
            if (st.mods.bend) {
              svg.appendChild(s('path', { d: `M${x + 6} ${y - 2} q 8 0 8 -10`, class: 'tab-bend' }));
              svg.appendChild(s('text', { x: x + 15, y: y - 13, class: 'tab-ann sm' }, st.mods.bend === 1 ? '½' : 'full'));
            }
            if (st.mods.vib) svg.appendChild(s('text', { x: x + 12, y: y + 4, class: 'tab-ann' }, '~'));
            if ((st.mods.h || st.mods.p || st.mods.slide) && i > 0) {
              const prev = stepPos[i - 1] && findPrevNote(parsed, i);
              if (prev != null) {
                const px = stepPos[prev] && stepPos[prev].svg === svg ? stepPos[prev].x + stepW / 2 : x - stepW;
                const label2 = st.mods.h ? 'h' : st.mods.p ? 'p' : '/';
                if (st.mods.slide) {
                  const prevNote = parsed.steps[prev].notes[0];
                  const up = n.f >= prevNote.f;
                  svg.appendChild(s('line', { x1: px + 5, x2: x - 5, y1: y + (up ? 4 : -4), y2: y + (up ? -4 : 4), class: 'tab-slide' }));
                } else {
                  svg.appendChild(s('path', { d: `M${px + 3} ${y - 8} Q ${(px + x) / 2} ${y - 16} ${x - 3} ${y - 8}`, class: 'tab-arc' }));
                  svg.appendChild(s('text', { x: (px + x) / 2, y: y - 15, class: 'tab-ann sm' }, label2));
                }
              }
            }
          }
        } else if (st.rest) {
          flushPm();
        }
      }
      // bar line
      const ex2 = bx + barW;
      svg.appendChild(s('line', { x1: ex2, x2: ex2, y1: top, y2: top + staffH, class: 'tab-bar' }));
    });
    flushPm();
    wrap.appendChild(svg);
    svgs.push(svg);
  });

  let lastSvg = null;
  let dims = [];
  return {
    parsed,
    /** Grey out every bar outside from..to (0-based, inclusive); null shows them all. */
    setRange(range) {
      dims.forEach((d) => d.remove());
      dims = [];
      if (!range) return;
      barPos.forEach((p, bi) => {
        if (bi >= range.from && bi <= range.to) return;
        const d = s('rect', { x: p.x + 1, y: 0, width: barW - 1, height: rowH, class: 'tab-dim' });
        p.svg.appendChild(d);
        dims.push(d);
      });
    },
    highlight(i) {
      if (lastSvg) lastSvg._hl.setAttribute('x', -100);
      if (i < 0 || !stepPos[i]) return;
      const p = stepPos[i];
      p.svg._hl.setAttribute('x', p.x);
      lastSvg = p.svg;
      if (opts.autoScroll !== false && p.svg !== wrap._lastRow) {
        wrap._lastRow = p.svg;
        const r = p.svg.getBoundingClientRect();
        if (r.top < 60 || r.bottom > window.innerHeight - 120) p.svg.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    },
  };
}

function findPrevNote(parsed, i) {
  for (let k = i - 1; k >= 0; k--) if (parsed.steps[k].notes) return k;
  return null;
}

/** How many steps a note at step i rings for when playback stops at step `end` (a looped bar doesn't ring into the next loop). */
export const heldSteps = (st, i, end) => Math.max(1, Math.min(st.len || 1, end - i));

/** Plays a parsed exercise with metronome, count-in, optional harmony part and tempo ramp. */
export class TabPlayer {
  constructor(ex, { onStep, onLoop, onEnd, onCount } = {}) {
    this.ex = ex;
    this.parsed = ex.parsed || (ex.parsed = parseTab(ex.tab, ex.grid || 8, ex.beats || 4));
    this.harmony = ex.harmony ? parseTab(ex.harmony, ex.grid || 8, ex.beats || 4) : null;
    this.tuning = TUNINGS[ex.tuning || 'std'].midi;
    Object.assign(this, { onStep, onLoop, onEnd, onCount });
    this.bpm = ex.bpm ? ex.bpm[0] : 80;
    this.opts = { guitar: true, click: true, harmony: true, loop: true, countIn: true };
    this.range = null;
    this._countTimers = [];
  }
  get playing() {
    return !!(this.seq && this.seq.running);
  }
  stepDur() {
    return 60 / this.bpm / (this.parsed.grid / 4);
  }
  /** Play only bars from..to (0-based, inclusive), e.g. to loop the hard bar; null = every bar. */
  setRange(range) {
    this.range = range;
  }
  /** [first step, end step) of what plays. */
  span() {
    const { barStarts, steps } = this.parsed;
    if (!this.range) return [0, steps.length];
    const end = this.range.to + 1 < barStarts.length ? barStarts[this.range.to + 1] : steps.length;
    return [barStarts[this.range.from], end];
  }
  /** How many bars one time through is. */
  barsPerLoop() {
    return this.range ? this.range.to - this.range.from + 1 : this.parsed.barStarts.length;
  }
  /** Sound one step now (tap a note to hear it). A held step plays the note it holds. Returns the step played, or -1. */
  preview(i) {
    let k = i;
    while (k > 0 && this.parsed.steps[k].tie) k--;
    const st = this.parsed.steps[k];
    if (!st || !st.notes) return -1;
    this.sound(this.parsed, k, getCtx().currentTime + 0.02, Math.max(0.6, this.stepDur() * (st.len || 1)), 0.85, false, k + 1);
    return k;
  }
  play(opts = {}) {
    Object.assign(this.opts, opts);
    this.stop();
    const c = getCtx();
    const beat = 60 / this.bpm;
    const perBeat = this.parsed.grid / 4;
    const [from, to] = this.span();
    let delay = 0.1;
    if (this.opts.countIn) {
      const t0 = c.currentTime + 0.1;
      for (let b = 0; b < 4; b++) {
        click(t0 + b * beat, b === 0);
        this._countTimers = this._countTimers || [];
        this._countTimers.push(setTimeout(() => this.onCount && this.onCount(4 - b), (0.1 + b * beat) * 1000));
      }
      delay = 0.1 + 4 * beat;
    }
    this.seq = new Sequencer({
      steps: to - from,
      loop: this.opts.loop,
      stepDur: () => this.stepDur(),
      onStep: (k, time, dur) => {
        const i = from + k;
        if (this.opts.click && i % perBeat === 0) click(time, i % this.parsed.stepsPerBar === 0);
        if (this.opts.guitar) this.sound(this.parsed, i, time, dur, 0.78, false, to);
        if (this.harmony && this.opts.harmony) this.sound(this.harmony, i, time, dur, 0.5, false, to);
      },
      onVisual: (k) => {
        if (k < 0) {
          this.onEnd && this.onEnd();
          return;
        }
        if (k === 0 && this.onCount) this.onCount(0);
        this.onStep && this.onStep(from + k);
      },
      onLoop: (n) => this.onLoop && this.onLoop(n),
    });
    this.seq.start(delay);
  }
  /** Sound step i. A held note stops at step `end`, so a looped bar doesn't ring into the next loop. */
  sound(parsed, i, time, dur, vel, clean, end = parsed.steps.length) {
    const st = parsed.steps[i];
    if (!st.notes) return;
    const len = heldSteps(st, i, end) * dur;
    for (const n of st.notes) {
      const midi = midiAt(n.s, n.f, this.tuning);
      let slideFrom = null;
      if (st.mods.slide) {
        const p = findPrevNote(parsed, i);
        if (p != null) {
          const pn = parsed.steps[p].notes.find((x) => x.s === n.s) || parsed.steps[p].notes[0];
          slideFrom = midiAt(pn.s, pn.f, this.tuning);
        }
      }
      pluck(midi, {
        when: time,
        dur: len * 0.97,
        vel: (st.mods.acc ? 1 : st.mods.h || st.mods.p ? 0.65 : 0.85) * vel * (st.notes.length > 1 ? 0.8 : 1),
        muted: st.mods.pm || n.dead,
        bend: st.mods.bend || 0,
        bendAt: Math.min(0.08, len * 0.25),
        vibrato: st.mods.vib,
        slideFrom,
        clean,
      });
    }
  }
  setBpm(b) {
    this.bpm = b;
  }
  stop() {
    (this._countTimers || []).forEach(clearTimeout);
    this._countTimers = [];
    if (this.seq) this.seq.stop();
    this.seq = null;
  }
}
