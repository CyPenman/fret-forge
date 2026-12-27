// Which notes on the neck you know. Every answer in the fretboard games (Note Finder, Name That Note)
// is remembered for that string and note, so the games ask the notes you miss, answer slowly or
// haven't seen for a while more often, instead of drilling the ones you already know.
import { state, save } from './store.js';

/** A brand-new note starts here, so it takes a few quick right answers in a row to count as known. */
const START = 0.3;
/** How much the latest answer counts: recent answers matter most. */
const RECENT = 0.4;
/** Known: three quick right answers in a row get here (0.3 → 0.58 → 0.75 → 0.85). Slow answers level off at 0.6. */
const KNOWN = 0.8;

const key = (s, pc) => `${s}:${((pc % 12) + 12) % 12}`;
const rec = (s, pc) => (state.fretNotes || {})[key(s, pc)] || null;

/** How well you know a note on a string, from 0 (keep missing it) to 1 (right and fast every time); null if never asked. */
export function mastery(s, pc) {
  const r = rec(s, pc);
  return r ? r.score : null;
}

/** 'new' (never asked) | 'weak' | 'shaky' | 'known'. */
export function masteryLevel(m) {
  if (m == null) return 'new';
  return m >= KNOWN ? 'known' : m >= 0.5 ? 'shaky' : 'weak';
}

/**
 * Remember one answer. fast = answered within the game's time for "you just know it".
 * A slow right answer counts as only partly known: the goal is instant recall, not working it out.
 */
export function recordNote(s, pc, correct, fast = true) {
  const all = state.fretNotes || (state.fretNotes = {});
  const k = key(s, pc);
  const r = all[k] || (all[k] = { n: 0, ok: 0, score: START });
  const v = correct ? (fast ? 1 : 0.6) : 0;
  r.score = Math.round((r.score * (1 - RECENT) + v * RECENT) * 1000) / 1000;
  r.n++;
  if (correct) r.ok++;
  r.at = Date.now();
  save();
}

/**
 * How often to ask a note, relative to the others. New and weak notes come up most; known notes
 * still come up now and then, and more often again once they haven't been asked for a couple of weeks.
 */
export function noteWeight(s, pc, now = Date.now()) {
  const r = rec(s, pc);
  if (!r) return 2;
  const stale = Math.min(0.75, (now - (r.at || now)) / (20 * 86400000));
  return 0.25 + 2.5 * (1 - r.score) + stale;
}

/** Pick one item at random, in proportion to weightOf(item). */
export function weightedPick(items, weightOf, rand = Math.random) {
  const w = items.map(weightOf);
  let t = rand() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < items.length; i++) {
    t -= w[i];
    if (t < 0) return items[i];
  }
  return items[items.length - 1];
}

/** The notes you know least (that you have been asked), weakest first: [{ s, pc, score }]. */
export function weakestNotes(n = 3) {
  return Object.entries(state.fretNotes || {})
    .map(([k, r]) => {
      const [s, pc] = k.split(':').map(Number);
      return { s, pc, score: r.score };
    })
    .filter((x) => x.score < KNOWN)
    .sort((a, b) => a.score - b.score)
    .slice(0, n);
}
