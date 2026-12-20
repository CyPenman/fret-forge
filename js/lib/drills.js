// Scale drills: turn any scale shape into practice patterns that build improvising skills,
// not just "play every dot from bottom to top". Each drill is a normal exercise object, so it
// plays in the exercise card (animated tab, click, tempo ramp, tempo log).
//
// Spec: { key, scale, sys: 'box' | '3nps' | 'neck', pos, type }
import { SCALES, boxPosition, npsPosition, positionRange, getTopFret, chordTones, isPentatonic, prettyNote, openMidi, INTERVAL_SHORT, pc } from './theory.js';

export const DRILLS = {
  rootToRoot: {
    title: 'Root to root',
    icon: '🎯',
    grid: 8,
    why: 'Start and finish on the root, not on the lowest dot. Your ear learns where "home" is, which is where phrases end.',
  },
  threes: {
    title: 'Groups of 3',
    icon: '3️⃣',
    grid: 12,
    why: 'Play 3 notes, step back, play the next 3 (1-2-3, 2-3-4…). Sequences teach the spaces between notes, so you stop running the scale like a ladder.',
  },
  fours: {
    title: 'Groups of 4',
    icon: '4️⃣',
    grid: 16,
    why: 'Same idea in fours (1-2-3-4, 2-3-4-5…). This is the run you hear in countless metal solos.',
  },
  thirds: {
    title: 'Thirds (skip a note)',
    icon: '↗️',
    grid: 8,
    why: 'Skip every other note (1-3, 2-4, 3-5…). Melodies leap; this breaks the step-by-step habit and sounds instantly more musical.',
  },
  chordTones: {
    title: 'Chord tones only',
    icon: '🧱',
    grid: 8,
    why: 'Play only the root, 3rd and 5th (the arpeggio hiding inside the shape). These are the "safe" notes to land on; every other note is a passing note.',
  },
  land: {
    title: 'Approach & land',
    icon: '🛬',
    grid: 8,
    why: 'Two scale notes lead into a chord tone, which you hold. This is the basic move of a solo: move through the scale, then land somewhere strong.',
  },
  oneString: {
    title: 'Along one string',
    icon: '➡️',
    grid: 8,
    why: 'The scale up one string, root to root. It shows how the boxes join up and how to slide between positions.',
  },
};
export const DRILL_ORDER = ['rootToRoot', 'threes', 'thirds', 'chordTones', 'land', 'fours', 'oneString'];

/** Pentatonics and the blues scale only come as boxes; 7-note scales also have 3-notes-per-string shapes. */
const usesBoxes = (scale, sys) => sys !== '3nps' || isPentatonic(scale) || scale === 'blues';

/** The notes of a shape, placed in order up the neck from position 1 (see theory.boxPosition). */
export function shapeNotes(key, scale, sys, pos) {
  return usesBoxes(scale, sys) ? boxPosition(key, scale, pos) : npsPosition(key, scale, pos);
}

/** "box 3" or "position 3". */
export const positionName = (scale, sys, pos) => `${usesBoxes(scale, sys) ? 'box' : 'position'} ${pos + 1}`;

/**
 * How to move from a position into its neighbour along a string, as markdown. The next position sits
 * just above this one (after the last comes the first again, 12 frets up); if that runs past the
 * guitar's top fret, the previous position, just below, is used instead.
 */
export function neighbourMove(key, scale, sys, pos) {
  const n = positionCount(scale, sys);
  const name = (p) => `**${positionName(scale, sys, p)}**`;
  const lo = positionRange(shapeNotes(key, scale, sys, pos))[0];
  const next = (pos + 1) % n;
  const [nlo, nhi] = positionRange(shapeNotes(key, scale, sys, next));
  const up = nlo < lo ? 12 : 0;
  if (nhi + up <= getTopFret()) return `**slide up** along one string into ${name(next)}${up ? ' (12 frets above where it is drawn)' : ''}`;
  const prev = (pos - 1 + n) % n;
  const down = positionRange(shapeNotes(key, scale, sys, prev))[0] > lo ? 12 : 0;
  return `**slide down** along one string into ${name(prev)}${down ? ' (12 frets below where it is drawn)' : ''}`;
}

const tok = (n, mod = '') => `${n.s}:${n.f}${mod}`;
function barsOf(toks, n) {
  const t = [...toks];
  while (t.length % n) t.push('_');
  const out = [];
  for (let i = 0; i < t.length; i += n) out.push(t.slice(i, i + n).join(' '));
  return out.join(' | ');
}
const upAndDown = (arr) => [...arr, ...[...arr].reverse().slice(1)];

function patternTokens(type, notes, key, scale) {
  const sorted = [...notes].sort((a, b) => a.midi - b.midi);
  const roots = sorted.map((n, i) => (n.interval === 0 ? i : -1)).filter((i) => i >= 0);
  const ct = new Set(chordTones(scale));
  switch (type) {
    case 'rootToRoot': {
      const a = roots[0] ?? 0;
      const b = roots[roots.length - 1] ?? sorted.length - 1;
      const seg = sorted.slice(a, Math.max(b, a + 4) + 1);
      return upAndDown(seg).map((n) => tok(n));
    }
    case 'threes':
    case 'fours': {
      const g = type === 'threes' ? 3 : 4;
      const up = [];
      for (let i = 0; i + g <= sorted.length; i++) for (let k = 0; k < g; k++) up.push(sorted[i + k]);
      const rev = [...sorted].reverse();
      const down = [];
      for (let i = 1; i + g <= rev.length; i++) for (let k = 0; k < g; k++) down.push(rev[i + k]);
      return [...up, ...down].map((n) => tok(n));
    }
    case 'thirds': {
      const up = [];
      for (let i = 0; i + 2 < sorted.length; i++) up.push(sorted[i], sorted[i + 2]);
      const rev = [...sorted].reverse();
      const down = [];
      for (let i = 1; i + 2 < rev.length; i++) down.push(rev[i], rev[i + 2]);
      return [...up, ...down].map((n) => tok(n));
    }
    case 'chordTones': {
      const tones = sorted.filter((n) => ct.has(n.interval));
      return upAndDown(tones).map((n) => tok(n));
    }
    case 'land': {
      const out = [];
      const idx = sorted.map((n, i) => (ct.has(n.interval) && i >= 2 ? i : -1)).filter((i) => i >= 0);
      for (const i of idx) out.push(tok(sorted[i - 2]), tok(sorted[i - 1]), tok(sorted[i], '~'), '_');
      for (const i of [...idx].reverse().slice(1)) {
        if (i + 2 < sorted.length) out.push(tok(sorted[i + 2]), tok(sorted[i + 1]), tok(sorted[i], '~'), '_');
      }
      return out;
    }
    case 'oneString': {
      // G string by default, or the B string if that keeps it lower on the neck
      const r = pc(key);
      let best = null;
      for (const s of [3, 4, 2]) {
        let f = (((r - openMidi(s)) % 12) + 12) % 12;
        if (f + 12 > 19) f -= 12;
        if (f < 0) continue;
        if (!best || f < best.f) best = { s, f };
      }
      const steps = [...SCALES[scale].steps, 12];
      const up = steps.map((st) => ({ s: best.s, f: best.f + st }));
      return upAndDown(up).map((n) => tok(n));
    }
    default:
      return sorted.map((n) => tok(n));
  }
}

function sysLabel(scale, sys, pos) {
  return usesBoxes(scale, sys) ? `box ${pos + 1}` : `3-notes-per-string position ${pos + 1}`;
}

/** Build a playable exercise for a drill spec. */
export function makeDrill(spec) {
  const { key, scale, type } = spec;
  const sys = spec.sys || 'box';
  const pos = spec.pos || 0;
  const d = DRILLS[type];
  const notes = shapeNotes(key, scale, sys, pos);
  const grid = d.grid;
  const tab = barsOf(patternTokens(type, notes, key, scale), grid);
  const scName = `${prettyNote(key)} ${SCALES[scale].name}`;
  const where = type === 'oneString' ? 'one string' : sysLabel(scale, sys, pos);
  const ct = chordTones(scale).map((s) => INTERVAL_SHORT[s]).join(', ');
  const tips = [d.why];
  if (type === 'chordTones' || type === 'land') tips.push(`The chord tones here are ${ct}. Over the jam track, aim to land on one of them when the chord changes.`);
  if (type === 'threes' || type === 'fours' || type === 'thirds') tips.push('Once it is under your fingers, improvise with it: play two or three notes of the pattern, then stop and leave a gap.');
  tips.push('Say or think the interval of each red dot (R) as you pass it, so you always know where home is.');
  return {
    id: `drill-${key}-${scale}-${sys}-${pos}-${type}`,
    title: `${d.title}: ${scName}`,
    style: `${d.icon} ${scName} · ${where}`,
    cat: 'lead',
    hand: 'both',
    level: 2,
    grid,
    bpm: grid === 16 ? [50, 130] : grid === 12 ? [50, 140] : [60, 160],
    picking: 'alt',
    tab,
    tips,
    drill: { key, scale, sys, pos, type },
  };
}

/** How many positions a scale has in a shape system. */
export function positionCount(scale, sys) {
  return usesBoxes(scale, sys) ? 5 : SCALES[scale].steps.length;
}

