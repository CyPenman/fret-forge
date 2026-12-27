// App state persisted in localStorage: settings, XP, streaks, practice log, records, songs.
import { BADGES } from '../content/badges.js';

const KEY = 'fretforge.v1';
const listeners = new Set();

export const DEFAULT_SETTINGS = {
  name: '',
  lefty: false,
  tuning: 'std',
  frets: 22,
  tone: 'drive',
  gamification: true,
  unlockAll: false,
  sessionMinutes: 20,
  micSensitivity: 0.008,
  noteNames: 'sharps',
  clickVolume: 0.6,
  keepAwake: true,
  onboarded: false,
};

function fresh() {
  return {
    version: 1,
    createdAt: Date.now(),
    settings: { ...DEFAULT_SETTINGS },
    xp: 0,
    streak: { current: 0, best: 0, lastDay: null, freezes: 0 },
    days: {},
    lessons: {},
    exercises: {},
    games: {},
    fretNotes: {}, // per "string:note" answers in the fretboard games (see fretmemory.js)
    badges: {},
    songs: [],
    sessions: [],
    challenges: [],
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const st = JSON.parse(raw);
    const base = fresh();
    return { ...base, ...st, settings: { ...base.settings, ...(st.settings || {}) }, streak: { ...base.streak, ...(st.streak || {}) } };
  } catch (e) {
    console.warn('State load failed', e);
    return fresh();
  }
}

export let state = load();

export function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((fn) => fn({ type: 'change' }));
}

export function replaceState(st) {
  state = { ...fresh(), ...st };
  save();
}

export function resetState() {
  state = fresh();
  save();
}

export function on(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emit(ev) {
  listeners.forEach((fn) => fn(ev));
}

export const settings = () => state.settings;
export function setSetting(k, v) {
  state.settings[k] = v;
  save();
}

// ---------- dates ----------
export function dayKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}
export const today = () => dayKey();
export function daysBetween(a, b) {
  const pa = new Date(a + 'T12:00:00');
  const pb = new Date(b + 'T12:00:00');
  return Math.round((pb - pa) / 86400000);
}
export function addDays(key, n) {
  const d = new Date(key + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

// ---------- levels ----------
const TITLES = [
  'Garage Rat', 'Bedroom Shredder', 'Basement Jammer', 'Open Mic Survivor', 'Riff Apprentice', 'Pub Rocker',
  'Mosh Pit Regular', 'Riff Machine', 'Opening Act', 'Road Warrior', 'Fretboard Navigator', 'Solo Slinger',
  'Headliner', 'Twin Lead Titan', 'Shred Sergeant', 'Arena Hero', 'Stadium Destroyer', 'Riff Lord',
  'Fretboard Warlord', 'Metal God',
];
export const xpAt = (L) => 50 * L * (L - 1);
export function levelInfo(xp = state.xp) {
  let L = 1;
  while (xpAt(L + 1) <= xp) L++;
  const into = xp - xpAt(L);
  const need = xpAt(L + 1) - xpAt(L);
  return { level: L, title: TITLES[Math.min(L, TITLES.length) - 1], into, need, frac: into / need };
}

export function addXp(n, reason = '') {
  if (!n) return;
  const before = levelInfo().level;
  state.xp += Math.round(n);
  const d = dayRec();
  d.xp = (d.xp || 0) + Math.round(n);
  save();
  emit({ type: 'xp', n: Math.round(n), reason });
  const after = levelInfo().level;
  if (after > before) emit({ type: 'level', level: after, title: levelInfo().title });
  checkBadges();
}

// ---------- practice log ----------
function dayRec(k = today()) {
  if (!state.days[k]) state.days[k] = { min: 0, pick: 0, fret: 0, both: 0, theory: 0, xp: 0 };
  return state.days[k];
}

/** Log practice minutes. hand: 'pick' | 'fret' | 'both' | 'theory'. Awards 10 XP per minute. */
export function logPractice(minutes, hand = 'both', { xp = true } = {}) {
  if (minutes <= 0) return;
  const d = dayRec();
  const r1 = (x) => Math.round(x * 10) / 10;
  d.min = r1(d.min + minutes);
  d[hand] = r1((d[hand] || 0) + minutes);
  touchStreak();
  save();
  if (xp) addXp(minutes * 10, 'practice');
  else checkBadges();
}

function touchStreak() {
  const t = today();
  const s = state.streak;
  if (s.lastDay === t) return;
  if (!s.lastDay) s.current = 1;
  else {
    const gap = daysBetween(s.lastDay, t);
    if (gap === 1) s.current += 1;
    else if (gap > 1 && gap - 1 <= s.freezes) {
      s.freezes -= gap - 1;
      s.current += 1;
      emit({ type: 'freeze', used: gap - 1 });
    } else s.current = 1;
  }
  s.lastDay = t;
  if (s.current > s.best) s.best = s.current;
  if (s.current > 0 && s.current % 7 === 0 && s.freezes < 2) {
    s.freezes += 1;
    emit({ type: 'freeze-earned' });
  }
}

export function streakInfo() {
  const s = state.streak;
  const t = today();
  if (!s.lastDay) return { current: 0, best: s.best, freezes: s.freezes, doneToday: false, atRisk: false };
  const gap = daysBetween(s.lastDay, t);
  if (gap === 0) return { current: s.current, best: s.best, freezes: s.freezes, doneToday: true, atRisk: false };
  if (gap === 1) return { current: s.current, best: s.best, freezes: s.freezes, doneToday: false, atRisk: true };
  if (gap - 1 <= s.freezes) return { current: s.current, best: s.best, freezes: s.freezes, doneToday: false, atRisk: true, frozen: gap - 1 };
  return { current: 0, best: s.best, freezes: s.freezes, doneToday: false, atRisk: false, lost: true };
}

export function handTotals(nDays = 7) {
  const out = { pick: 0, fret: 0, both: 0, theory: 0, min: 0 };
  const t = today();
  for (let i = 0; i < nDays; i++) {
    const d = state.days[addDays(t, -i)];
    if (!d) continue;
    for (const k of Object.keys(out)) out[k] += d[k] || 0;
  }
  return out;
}

/** Hand balance: "both" minutes count half to each hand. */
export function handBalance(nDays = 7) {
  const t = handTotals(nDays);
  const pick = t.pick + t.both / 2;
  const fret = t.fret + t.both / 2;
  const total = pick + fret;
  return { pick, fret, total, pickFrac: total ? pick / total : 0.5 };
}

export function totalMinutes() {
  return Object.values(state.days).reduce((a, d) => a + (d.min || 0), 0);
}

// ---------- exercises ----------
export function exRec(id) {
  return state.exercises[id] || { bestBpm: 0, count: 0, history: [] };
}

/** Log a clean tempo for an exercise. Returns {record, prev}. */
export function logTempo(id, bpm) {
  const r = state.exercises[id] || (state.exercises[id] = { bestBpm: 0, count: 0, history: [] });
  const prev = r.bestBpm;
  r.count++;
  r.lastAt = Date.now();
  r.history.push({ d: today(), bpm });
  if (r.history.length > 60) r.history.shift();
  const record = bpm > prev;
  if (record) r.bestBpm = bpm;
  save();
  if (record) addXp(prev ? 25 : 15, 'tempo record');
  else checkBadges();
  return { record, prev };
}

export function touchExercise(id) {
  const r = state.exercises[id] || (state.exercises[id] = { bestBpm: 0, count: 0, history: [] });
  r.lastAt = Date.now();
  r.count++;
  save();
}

// ---------- lessons ----------
export function completeLesson(id) {
  if (state.lessons[id] && state.lessons[id].done) return false;
  state.lessons[id] = { done: true, at: Date.now() };
  save();
  addXp(50, 'lesson complete');
  return true;
}
export const lessonDone = (id) => !!(state.lessons[id] && state.lessons[id].done);

// ---------- games ----------
export function recordGame(id, score, xp) {
  const g = state.games[id] || (state.games[id] = { best: 0, plays: 0, last: 0 });
  const best = score > g.best;
  g.plays++;
  g.last = score;
  if (best) g.best = score;
  save();
  if (xp) addXp(xp, 'game');
  else checkBadges();
  return { best };
}

// ---------- sessions ----------
export function recordSession(summary) {
  state.sessions.push({ at: Date.now(), ...summary });
  if (state.sessions.length > 200) state.sessions.shift();
  save();
  checkBadges();
}

export function completeChallenge(key, xp = 40) {
  state.challenges = state.challenges || [];
  if (state.challenges.includes(key)) return false;
  state.challenges.push(key);
  save();
  addXp(xp, 'daily challenge');
  return true;
}

// ---------- badges ----------
export function checkBadges() {
  const extra = { level: levelInfo().level, week: handTotalsBalanced() };
  let changed = false;
  for (const b of BADGES) {
    if (state.badges[b.id]) continue;
    try {
      if (b.check(state, extra)) {
        state.badges[b.id] = Date.now();
        changed = true;
        emit({ type: 'badge', badge: b });
      }
    } catch (e) {
      /* ignore */
    }
  }
  if (changed) save();
}

function handTotalsBalanced() {
  const b = handBalance(7);
  return { pick: b.pick, fret: b.fret };
}

// ---------- songs ----------
export function getSong(id) {
  return state.songs.find((s) => s.id === id);
}
export function upsertSong(song) {
  const i = state.songs.findIndex((s) => s.id === song.id);
  if (i >= 0) state.songs[i] = song;
  else state.songs.unshift(song);
  save();
  checkBadges();
}
export function deleteSong(id) {
  state.songs = state.songs.filter((s) => s.id !== id);
  save();
}
export function songProgress(song) {
  if (!song.sections || !song.sections.length) return 0;
  return song.sections.reduce((a, s) => a + (s.status || 0), 0) / (song.sections.length * 3);
}
