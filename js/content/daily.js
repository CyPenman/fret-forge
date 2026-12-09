// Exercises generated fresh for each day, so the daily session doesn't repeat the same few drills:
//   - finger-permutation warm-ups (any order of fingers 1-2-3-4, anywhere on the neck)
//   - scale warm-ups and scale workouts (a different key, scale, box and pattern each day)
import { makeDrill, positionCount } from '../lib/drills.js';
import { SCALES, prettyNote } from '../lib/theory.js';

// Finger orders, from easiest to hardest. Each is an order of fingers 1-4 (fret offsets 0-3).
export const PERMS = ['1234', '4321', '1324', '1243', '2143', '1342', '1423', '2134', '3142', '2413', '4231', '1432', '2341', '3124'];

function chunk(toks, n) {
  const t = [...toks];
  while (t.length % n) t.push('_');
  const out = [];
  for (let i = 0; i < t.length; i += n) out.push(t.slice(i, i + n).join(' '));
  return out.join(' | ');
}

/** Chromatic finger-permutation warm-up, up the strings and back down. */
export function permutationWarmup(perm, fret, variant = 'straight') {
  const order = [...perm].map((c) => +c - 1);
  const t = [];
  if (variant === 'skip') {
    // string skipping: 6,4,5,3,4,2,3,1 then back
    const up = [6, 4, 5, 3, 4, 2, 3, 1];
    for (const s of up) for (const o of order) t.push(`${s}:${fret + o}`);
    for (const s of [...up].reverse()) for (const o of [...order].reverse()) t.push(`${s}:${fret + o}`);
  } else if (variant === 'climb') {
    // diagonal: move up one fret on every string
    for (let s = 6, k = 0; s >= 1; s--, k++) for (const o of order) t.push(`${s}:${fret + k + o}`);
    for (let s = 1, k = 5; s <= 6; s++, k--) for (const o of [...order].reverse()) t.push(`${s}:${fret + k + o}`);
  } else {
    for (let s = 6; s >= 1; s--) for (const o of order) t.push(`${s}:${fret + o}`);
    for (let s = 1; s <= 6; s++) for (const o of [...order].reverse()) t.push(`${s}:${fret + o}`);
  }
  const vName = { straight: '', skip: ' · string skipping', climb: ' · diagonal climb' }[variant];
  const fingers = perm.split('').join('-');
  return {
    id: `warm-${variant}-${perm}`,
    title: `Finger Workout ${fingers}${vName}`,
    style: `Starts at fret ${fret}${variant === 'climb' ? ', moving up a fret on each string' : ''}`,
    cat: 'warmup',
    hand: 'fret',
    level: 1,
    grid: 8,
    bpm: [60, 140],
    picking: 'alt',
    tab: chunk(t, 8),
    tips: [
      `Fingers in the order ${fingers}: finger 1 on fret ${fret}, finger 4 on fret ${fret + 3}, one finger per fret.`,
      'Unusual finger orders train independence. Go slowly enough that every note is clean.',
      'Strict alternate picking, and keep fingers you are not using hovering close to the strings.',
      variant === 'skip' ? 'Skipping strings trains the picking hand too: mute the string you jump over.' : 'If it is easy, start it again two frets lower, where the frets are wider.',
    ],
  };
}

/** Scales the player has reached on the learning path. */
export function scalePool(unlocked) {
  const pool = ['minorPent'];
  if (unlocked.u4) pool.push('minorPent', 'blues', 'majorPent');
  if (unlocked.u5) pool.push('minor', 'minor', 'harmonicMinor', 'phrygian');
  if (unlocked.u7) pool.push('dorian', 'mixolydian', 'major', 'phrygianDominant', 'lydian');
  return pool;
}

const ROCK_KEYS = ['E', 'A', 'D', 'G', 'C', 'B', 'F#', 'F'];
const pick = (rand, arr) => arr[Math.floor(rand() * arr.length)];

/** A scale drill for today: random key, scale, box and pattern from what the player has unlocked. */
export function scaleWorkout(rand, unlocked, { warmup = false } = {}) {
  const scale = pick(rand, scalePool(unlocked));
  const key = pick(rand, ROCK_KEYS);
  const maxPos = unlocked.u4 ? positionCount(scale, 'box') : 1;
  const pos = Math.floor(rand() * maxPos);
  const types = warmup ? ['rootToRoot', 'thirds', 'chordTones'] : ['threes', 'thirds', 'land', 'fours', 'chordTones', 'rootToRoot', 'oneString'];
  const type = pick(rand, types);
  const ex = makeDrill({ key, scale, sys: 'box', pos, type });
  return {
    ...ex,
    cat: warmup ? 'warmup' : 'lead',
    title: warmup ? `Scale Warm-up: ${prettyNote(key)} ${SCALES[scale].name}` : ex.title,
  };
}
