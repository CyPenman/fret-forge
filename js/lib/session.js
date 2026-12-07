// Progression rules (what's unlocked) and the daily session builder.
import { UNITS, LESSONS, lessonsInUnit, lessonExercises } from '../content/lessons.js';
import { EXERCISES, EX_BY_ID } from '../content/exercises.js';
import { state, lessonDone, handBalance, today, exRec } from './store.js';

export function seeded(seedStr) {
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function unitUnlocked(unit) {
  if (state.settings.unlockAll || !unit.requires) return true;
  const req = lessonsInUnit(unit.requires);
  return req.filter((l) => lessonDone(l.id)).length >= Math.min(2, req.length);
}

export function unitProgress(unit) {
  const ls = lessonsInUnit(unit.id);
  return ls.filter((l) => lessonDone(l.id)).length / ls.length;
}

export function lessonUnlocked(lesson) {
  const unit = UNITS.find((u) => u.id === lesson.unit);
  if (!unitUnlocked(unit)) return false;
  if (state.settings.unlockAll) return true;
  const ls = lessonsInUnit(unit.id);
  const i = ls.indexOf(lesson);
  return i === 0 || lessonDone(ls[i - 1].id);
}

/** Unlocked lessons that aren't finished yet, in path order. */
export function nextLessons() {
  return LESSONS.filter((l) => !lessonDone(l.id) && lessonUnlocked(l));
}

/** Exercises you can practise: warm-ups, anything from an unlocked lesson, plus a sneak
 *  peek at the next lesson in each open unit (so sessions have variety from day one). */
export function availableExercises() {
  const ids = new Set(EXERCISES.filter((e) => e.cat === 'warmup' && e.level === 1).map((e) => e.id));
  for (const u of UNITS) {
    if (!unitUnlocked(u)) continue;
    let peek = 0;
    for (const l of lessonsInUnit(u.id)) {
      const open = lessonUnlocked(l) || lessonDone(l.id);
      if (open || peek < 1) lessonExercises(l).forEach((id) => ids.add(id));
      if (!open) peek++;
    }
  }
  return EXERCISES.filter((e) => ids.has(e.id));
}

export function exerciseUnlocked(id) {
  return state.settings.unlockAll || availableExercises().some((e) => e.id === id);
}

function currentLessonExercises() {
  const s = new Set();
  nextLessons()
    .slice(0, 3)
    .forEach((l) => lessonExercises(l).forEach((id) => s.add(id)));
  return s;
}

export const SESSION_LENGTHS = [10, 15, 20, 30, 45, 60];

const TEMPLATES = {
  10: [['warmup', 2], ['pick', 3], ['fret', 3], ['game', 2]],
  15: [['warmup', 2], ['pick', 3], ['fret', 3], ['riff', 5], ['game', 2]],
  20: [['warmup', 3], ['pick', 4], ['fret', 4], ['riff', 6], ['game', 3]],
  30: [['warmup', 3], ['pick', 6], ['fret', 6], ['riff', 7], ['lead', 5], ['game', 3]],
  45: [['warmup', 5], ['pick', 8], ['fret', 8], ['riff', 10], ['lead', 9], ['game', 5]],
  60: [['warmup', 5], ['pick', 10], ['fret', 10], ['riff', 12], ['lead', 10], ['song', 8], ['game', 5]],
};

export const GAMES = [
  { id: 'note-finder', icon: '🧭', title: 'Note Finder', desc: 'Find the note on the fretboard, against the clock.', hand: 'theory' },
  { id: 'name-note', icon: '🔤', title: 'Name That Note', desc: 'A dot appears — name the note.', hand: 'theory' },
  { id: 'interval-ear', icon: '👂', title: 'Interval Ear', desc: 'Hear two notes, name the interval.', hand: 'theory' },
  { id: 'chord-ear', icon: '🎧', title: 'Chord Ear', desc: 'Power chord, major or minor? Trust your ears.', hand: 'theory' },
  { id: 'theory-quiz', icon: '🧠', title: 'Theory Quiz', desc: 'Quick-fire questions on scales, chords and keys.', hand: 'theory' },
  { id: 'play-note', icon: '🎤', title: 'Play It Back', desc: 'See a note name, play it on your guitar. The mic listens.', hand: 'fret' },
];

const SLOT_LABEL = { warmup: 'Warm-up', pick: 'Picking hand', fret: 'Fretting hand', riff: 'Riffs & rhythm', lead: 'Lead & scales', song: 'Your songs', game: 'Fretboard & ears' };

function candidates(slot, avail) {
  switch (slot) {
    case 'warmup':
      return avail.filter((e) => e.cat === 'warmup');
    case 'pick':
      return avail.filter((e) => e.hand === 'pick' && e.cat !== 'warmup');
    case 'fret':
      return avail.filter((e) => (e.hand === 'fret' || e.cat === 'fretting') && e.cat !== 'warmup');
    case 'riff':
      return avail.filter((e) => e.cat === 'riff');
    case 'lead':
      return avail.filter((e) => e.cat === 'lead');
    case 'pickAny':
      return avail.filter((e) => e.hand === 'pick');
    case 'fretAny':
      return avail.filter((e) => e.hand === 'fret');
    default:
      return [];
  }
}

const FALLBACK = { pick: ['pickAny', 'warmup'], fret: ['fretAny', 'warmup'], riff: ['pick', 'fret', 'warmup'], lead: ['fret', 'riff', 'warmup'] };
const CAT_SLOT_LABEL = { warmup: 'Warm-up', picking: 'Picking hand', fretting: 'Fretting hand', riff: 'Riffs & rhythm', lead: 'Lead & scales' };

export function buildSession(minutes, seedExtra = '') {
  const rand = seeded(today() + ':' + minutes + seedExtra);
  const tmpl = (TEMPLATES[minutes] || TEMPLATES[20]).map(([s, m]) => [s, m]);
  // hand balance nudge: move a minute towards the neglected hand
  const bal = handBalance(7);
  if (bal.total > 20) {
    const pi = tmpl.findIndex((x) => x[0] === 'pick');
    const fi = tmpl.findIndex((x) => x[0] === 'fret');
    if (pi >= 0 && fi >= 0) {
      const shift = Math.max(1, Math.round(minutes / 15));
      if (bal.pickFrac < 0.42 && tmpl[fi][1] > shift + 1) {
        tmpl[pi][1] += shift;
        tmpl[fi][1] -= shift;
      } else if (bal.pickFrac > 0.58 && tmpl[pi][1] > shift + 1) {
        tmpl[fi][1] += shift;
        tmpl[pi][1] -= shift;
      }
    }
  }
  const avail = availableExercises();
  const fresh = currentLessonExercises();
  const used = new Set();
  const learningSongs = state.songs.filter((s) => s.status !== 'done');
  const dayNum = Math.floor(Date.now() / 86400000);
  const blocks = [];

  for (const [slot0, mins] of tmpl) {
    let slot = slot0;
    if (slot === 'riff' && learningSongs.length && dayNum % 2 === 1 && minutes >= 15) slot = 'song';
    if (slot === 'song') {
      if (learningSongs.length) {
        const song = [...learningSongs].sort((a, b) => (a.lastPracticed || 0) - (b.lastPracticed || 0))[0];
        blocks.push({ kind: 'song', slot, label: SLOT_LABEL.song, minutes: mins, songId: song.id, hand: 'both', title: song.title });
        continue;
      }
      slot = 'riff';
    }
    if (slot === 'game') {
      const g = [...GAMES]
        .filter((x) => x.id !== 'play-note')
        .map((x) => ({ x, r: ((state.games[x.id] && state.games[x.id].plays) || 0) + rand() * 1.5 }))
        .sort((a, b) => a.r - b.r)[0].x;
      blocks.push({ kind: 'game', slot, label: SLOT_LABEL.game, minutes: mins, gameId: g.id, hand: 'theory', title: g.title });
      continue;
    }
    let pool = candidates(slot, avail).filter((e) => !used.has(e.id));
    let fellBack = false;
    for (const fb of FALLBACK[slot] || []) {
      if (pool.length) break;
      fellBack = true;
      pool = candidates(fb, avail).filter((e) => !used.has(e.id));
    }
    if (!pool.length) {
      fellBack = true;
      pool = avail.filter((e) => !used.has(e.id));
    }
    if (!pool.length) {
      // early on there are only a few unlocked exercises: allow a repeat rather than shortening the session
      const last = blocks[blocks.length - 1];
      pool = avail.filter((e) => !last || last.exId !== e.id);
    }
    if (!pool.length) {
      if (blocks.length) blocks[blocks.length - 1].minutes += mins;
      continue;
    }
    const scored = pool.map((e) => {
      const r = exRec(e.id);
      const days = r.lastAt ? Math.min(14, (Date.now() - r.lastAt) / 86400000) : 10;
      return { e, score: days + (fresh.has(e.id) ? 6 : 0) + rand() * 4 };
    });
    scored.sort((a, b) => b.score - a.score);
    const ex = scored[0].e;
    used.add(ex.id);
    const hand = slot === 'pick' ? 'pick' : slot === 'fret' ? 'fret' : ex.hand;
    const label = fellBack && slot !== 'pick' && slot !== 'fret' ? CAT_SLOT_LABEL[ex.cat] : SLOT_LABEL[slot];
    blocks.push({ kind: 'exercise', slot, label, minutes: mins, exId: ex.id, hand, title: ex.title });
  }
  return blocks;
}

export function suggestedBpm(ex) {
  const r = exRec(ex.id);
  if (r.bestBpm) return Math.max(ex.bpm[0], r.bestBpm - 5);
  return ex.bpm[0];
}

export function dailyChallenge() {
  const t = today();
  const rand = seeded('challenge:' + t);
  const pool = availableExercises().filter((e) => e.cat !== 'warmup');
  if (!pool.length) return null;
  const ex = pool[Math.floor(rand() * pool.length)];
  const r = exRec(ex.id);
  const target = r.bestBpm ? Math.min(ex.bpm[1] + 20, r.bestBpm + 5) : ex.bpm[0] + 10;
  return { key: t, exId: ex.id, ex, target, done: (state.challenges || []).includes(t) };
}

export { EX_BY_ID };
