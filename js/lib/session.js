// Progression rules (what's unlocked) and the daily session builder.
import { UNITS, LESSONS, lessonsInUnit, lessonExercises } from '../content/lessons.js';
import { EXERCISES, EX_BY_ID } from '../content/exercises.js';
import { state, lessonDone, handBalance, today, exRec, setSetting } from './store.js';
import { permutationWarmup, scaleWorkout, PERMS } from '../content/daily.js';
import { cachedPack, sectionExercise } from '../content/riffs.js';
import { TUNINGS } from './theory.js';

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
  15: [['warmup', 2], ['pick', 3], ['fret', 2], ['riff', 3], ['lead', 3], ['game', 2]],
  20: [['warmup', 3], ['pick', 4], ['fret', 3], ['riff', 5], ['lead', 3], ['game', 2]],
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

const SLOT_LABEL = { warmup: 'Warm-up', pick: 'Picking hand', fret: 'Fretting hand', riff: 'Riffs & rhythm', lead: 'Lead & scales', song: 'Your songs', game: 'Fretboard & ears', songRiff: 'Song Riffs' };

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

/** Re-roll today's session ("Shuffle" on the home screen). */
export function sessionSeedExtra() {
  const sh = state.settings.shuffle;
  return sh && sh.day === today() ? ':' + sh.n : '';
}
export function reshuffleSession() {
  const sh = state.settings.shuffle;
  setSetting('shuffle', { day: today(), n: sh && sh.day === today() ? sh.n + 1 : 1 });
}

export function unlockedUnits() {
  return Object.fromEntries(UNITS.map((u) => [u.id, unitUnlocked(u)]));
}

/** Same gaps between the strings, so a part uses the same frets in either tuning (it just sounds in another key). */
export function sameShape(a, b) {
  const A = TUNINGS[a].midi;
  const B = TUNINGS[b].midi;
  return A.every((m, i) => m - A[0] === B[i] - B[0]);
}

/** Every part in a riff pack, as { song, sec, idx, ex } in pack order. */
export function riffParts(pack) {
  return pack ? pack.songs.flatMap((song) => song.sections.map((sec, idx) => ({ song, sec, idx, ex: sectionExercise(song, sec) }))) : [];
}

/**
 * Today's Song Riffs part. Parts you have started but not yet got up to the goal tempo come back first,
 * longest-waiting first. A new part is the next part of a song you are learning, or the start of an easy
 * song. Parts at the goal tempo come back now and then to keep them. Parts you would have to retune for
 * (Drop D when you play in standard) wait until there is nothing else.
 */
export function pickRiffPart(parts, rand, used = new Set()) {
  const tuning = state.settings.tuning || 'std';
  const now = Date.now();
  let best = null;
  for (const p of parts) {
    if (used.has(p.ex.id)) continue;
    const r = exRec(p.ex.id);
    const days = r.lastAt ? Math.min(14, (now - r.lastAt) / 86400000) : 0;
    let score;
    if (r.bestBpm >= p.ex.bpm[1]) score = days / 2; // at the goal: review now and then
    else if (r.lastAt) score = 5 + days; // learning it
    else {
      const prev = p.idx > 0 && parts.find((q) => q.song === p.song && q.idx === p.idx - 1);
      const next = prev && exRec(prev.ex.id).lastAt;
      score = 4 - 1.5 * (p.sec.level - 1) + (next ? 4 : p.idx === 0 ? 1 : 0);
    }
    if (!sameShape(p.song.tuning, tuning)) score -= 8;
    score += rand() * 2;
    if (!best || score > best.score) best = { ...p, score };
  }
  return best;
}

/** Today's warm-up: rotates between a classic warm-up, a finger-permutation workout and a scale warm-up. */
function generatedWarmup(kind, rand, unlocked) {
  if (kind === 1) {
    const perms = unlocked.u2 || unlocked.u3 ? PERMS : PERMS.slice(0, 6);
    const variants = unlocked.u2 ? ['straight', 'climb', 'skip'] : ['straight', 'climb'];
    const variant = variants[Math.floor(rand() * variants.length)];
    const fret = 1 + Math.floor(rand() * (variant === 'climb' ? 7 : 10));
    return permutationWarmup(perms[Math.floor(rand() * perms.length)], fret, variant);
  }
  return scaleWorkout(rand, unlocked, { warmup: true });
}

export function buildSession(minutes, seedExtra = sessionSeedExtra()) {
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
  const parts = riffParts(cachedPack());
  const dayNum = Math.floor(Date.now() / 86400000);
  const unlocked = unlockedUnits();
  const shuffled = !!seedExtra;
  const blocks = [];

  // Song time: a part from your riff pack (Song Riffs) or one of your own tabs. With both, it goes to
  // whichever you practised longer ago; a second song slot on the same day goes to the other one.
  const usedSongs = new Set();
  let lastSource = null;
  const songBlock = (slot, mins) => {
    const tab = learningSongs.filter((x) => !usedSongs.has(x.id)).sort((a, b) => (a.lastPracticed || 0) - (b.lastPracticed || 0))[0];
    const part = parts.length ? pickRiffPart(parts, rand, used) : null;
    if (!tab && !part) return null;
    let useTab = !part;
    if (tab && part) {
      const tabAt = Math.max(0, ...learningSongs.map((x) => x.lastPracticed || 0));
      const riffAt = Math.max(0, ...parts.map((x) => exRec(x.ex.id).lastAt || 0));
      useTab = lastSource ? lastSource === 'riff' : tabAt < riffAt;
    }
    lastSource = useTab ? 'tab' : 'riff';
    if (useTab) {
      usedSongs.add(tab.id);
      return { kind: 'song', slot, label: SLOT_LABEL.song, minutes: mins, songId: tab.id, hand: 'both', title: tab.title };
    }
    used.add(part.ex.id);
    const { song, sec, ex } = part;
    return { kind: 'exercise', slot, label: SLOT_LABEL.songRiff, minutes: mins, ex, exId: ex.id, hand: ex.hand, title: `${song.title} · ${sec.name}`, riff: { songId: song.id, partId: sec.id, tuning: song.tuning } };
  };

  for (const [slot0, mins] of tmpl) {
    let slot = slot0;
    if (slot === 'riff' && (learningSongs.length || parts.length) && dayNum % 2 === 1 && minutes >= 15) slot = 'song';
    if (slot === 'song') {
      const b = songBlock(slot, mins);
      if (b) {
        blocks.push(b);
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
    // Generated exercises keep the routine fresh: the warm-up rotates daily between three kinds,
    // and every other day the lead slot is a scale workout in a new key, box and pattern.
    if (slot === 'warmup') {
      const kind = shuffled ? Math.floor(rand() * 3) : dayNum % 3;
      if (kind > 0) {
        const ex = generatedWarmup(kind, rand, unlocked);
        blocks.push({ kind: 'exercise', slot, label: kind === 1 ? 'Warm-up · fingers' : 'Warm-up · scales', minutes: mins, ex, exId: ex.id, hand: ex.hand, title: ex.title });
        continue;
      }
    }
    if (slot === 'lead' && (shuffled ? rand() < 0.5 : dayNum % 2 === 0 || !candidates('lead', avail).length)) {
      const ex = scaleWorkout(rand, unlocked);
      blocks.push({ kind: 'exercise', slot, label: 'Scales & improvising', minutes: mins, ex, exId: ex.id, hand: 'both', title: ex.title, improv: true });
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
      return { e, score: days + (fresh.has(e.id) ? 4 : 0) + rand() * 4 };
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
