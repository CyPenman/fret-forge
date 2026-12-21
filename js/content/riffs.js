// Legato Riffs: the screen, rules and checks live here, but the riffs themselves do not.
// They are short excerpts of real songs, so they come in a "riff pack" file that the player
// loads on their phone. Like imported tabs, the pack is stored only on that device (IndexedDB)
// and goes into Settings -> Back up. Nothing from a pack is ever part of this repository.
//
// Riff pack file (JSON):
//   { "type": "fret-forge-riff-pack", "version": 1, "name": "...", "riffs": [riff, ...] }
// Each riff:
//   id, song, artist, year, part   what it is and where it comes from
//   level 1-3, moves [..]          difficulty and the legato moves it trains (shown in the list)
//   icon                           optional emoji
//   tuning                         a key of TUNINGS (the player and string labels follow it)
//   grid, beats, tab, picking      the riff in the tab format of js/lib/tab.js
//                                  (grid 8 / 12 / 16 / 24 steps per 4/4 bar; beats per tab bar)
//   harmony                        optional second guitar part, same length as tab
//   bpm [start, record]            a slow start tempo and the tempo of the recording
//   core { title, text, tab, grid?, beats?, bpm? }   the one legato move the riff is built on
//   about, steps [..], tips [..]   what makes it legato, and how to play it
//   source { name, url, note }     where the tab was taken from (https link)
import { parseTab } from '../lib/tab.js';
import { TUNINGS } from '../lib/theory.js';
import { idbGet, idbSet, idbDel } from '../lib/db.js';

export const PACK_TYPE = 'fret-forge-riff-pack';
const PACK_KEY = 'riffpack';
/** An excerpt, not a song: no riff may be longer than four 4/4 bars. */
export const MAX_BARS = 4;

export const LEVELS = {
  1: { title: 'Starter', icon: '🟢' },
  2: { title: 'Getting there', icon: '🟠' },
  3: { title: 'Shred', icon: '🔴' },
};

export const LEGATO_RULES = [
  '**Hammer from the fingertip, close to the fret.** Drop the finger like a little hammer: the note should be as loud as a picked one. If it is weak, hammer nearer the fret wire, not harder.',
  '**Pull off downwards, not up.** Flick the string slightly towards the floor as the finger leaves, so it plucks the lower note. Lifting straight up just stops the string.',
  '**Keep the lower finger planted.** For a pull-off, the note you are going to must already be fretted before you pull. That is what makes a pull-off to a fretted note work.',
  '**Mute what you are not playing.** Picking-hand palm on the low strings, the side of the fretting index finger across the high ones. Legato with gain is noisy until this is automatic.',
  '**Even beats fast.** Every note the same volume and length, picked or not. Start slowly with the click; record yourself and listen for notes that disappear.',
];

/** The full riff as a playable exercise (tab player, click, speed trainer, tempo log). */
export function riffExercise(r) {
  return {
    id: 'riff-' + r.id,
    title: r.song,
    style: `${r.artist} · ${r.part}`,
    cat: 'riff',
    hand: r.hand || 'fret',
    level: r.level,
    grid: r.grid,
    beats: r.beats || 4,
    bpm: r.bpm,
    tab: r.tab,
    harmony: r.harmony,
    picking: r.picking || 'alt',
    tuning: r.tuning,
    tips: r.tips || [],
  };
}

/** The one move the riff is built on, looped, so it can be drilled on its own first. */
export function coreExercise(r) {
  return {
    id: 'riff-' + r.id + '-core',
    title: r.core.title || 'The core move',
    style: `From ${r.song}`,
    cat: 'fretting',
    hand: 'fret',
    level: r.level,
    grid: r.core.grid || r.grid,
    beats: r.core.beats || r.beats || 4,
    bpm: r.core.bpm || [Math.max(40, r.bpm[0] - 10), r.bpm[1]],
    tab: r.core.tab,
    picking: r.picking || 'alt',
    tuning: r.tuning,
    tips: [],
  };
}

const str = (v) => typeof v === 'string' && v.trim().length > 0;
const strList = (v) => Array.isArray(v) && v.length > 0 && v.every(str);

/** Problems with one riff, as readable sentences (an empty list means it is fine). */
export function checkRiff(r) {
  const out = [];
  if (!r || typeof r !== 'object') return ['a riff is not an object'];
  const name = str(r.id) ? r.id : 'a riff';
  const bad = (msg) => out.push(`${name}: ${msg}`);
  if (!str(r.id) || !/^[a-z0-9-]+$/.test(r.id)) bad('id must be lower-case letters, digits and dashes');
  for (const k of ['song', 'artist', 'part', 'about']) if (!str(r[k])) bad(`missing ${k}`);
  if (!Number.isInteger(r.year)) bad('missing year');
  if (!LEVELS[r.level]) bad('level must be 1, 2 or 3');
  if (!strList(r.moves)) bad('moves must list at least one move');
  if (!strList(r.steps)) bad('steps must list at least one step');
  if (r.tips != null && !(Array.isArray(r.tips) && r.tips.every(str))) bad('tips must be a list of text');
  if (!TUNINGS[r.tuning]) bad(`unknown tuning "${r.tuning}"`);
  if (!Array.isArray(r.bpm) || r.bpm.length !== 2 || !(r.bpm[0] >= 30 && r.bpm[0] < r.bpm[1] && r.bpm[1] <= 300)) bad('bpm must be [start, record] between 30 and 300');
  if (!r.source || !str(r.source.name) || !/^https:\/\/[^\s"'<>]+$/.test(r.source.url || '')) bad('source needs a name and an https link');
  if (!r.core || !str(r.core.text) || !str(r.core.tab)) bad('core needs text and a tab');
  if (out.length) return out;
  for (const ex of [riffExercise(r), coreExercise(r)]) out.push(...checkTab(ex, name));
  return out;
}

/** The tab parses into whole bars, is short, and every hammer-on / pull-off can be played. */
function checkTab(ex, name) {
  const out = [];
  const label = ex.id.endsWith('-core') ? `${name} (core move)` : name;
  if (![8, 12, 16, 24].includes(ex.grid)) return [`${label}: grid must be 8, 12, 16 or 24`];
  if (!(Number.isInteger(ex.beats) && ex.beats >= 1 && ex.beats <= 8)) return [`${label}: beats must be 1-8`];
  const parts = [];
  try {
    parts.push(parseTab(ex.tab, ex.grid, ex.beats));
    if (ex.harmony != null) parts.push(parseTab(ex.harmony, ex.grid, ex.beats));
  } catch (e) {
    return [`${label}: ${e.message}`];
  }
  const [p, hp] = parts;
  if (p.steps.length > MAX_BARS * 4 * (ex.grid / 4)) out.push(`${label}: longer than ${MAX_BARS} bars`);
  if (hp && hp.steps.length !== p.steps.length) out.push(`${label}: the harmony is not as long as the riff`);
  for (const part of parts) {
    part.steps.forEach((st, i) => {
      if (!st.notes || !(st.mods.h || st.mods.p)) return;
      let k = i - 1;
      while (k >= 0 && !part.steps[k].notes) k--;
      for (const n of st.notes) {
        const from = k >= 0 && part.steps[k].notes.find((m) => m.s === n.s);
        if (!from) out.push(`${label}, step ${i + 1}: a hammer-on or pull-off needs a note before it on the same string`);
        else if (st.mods.h && !(n.f > from.f)) out.push(`${label}, step ${i + 1}: a hammer-on must go up the string`);
        else if (st.mods.p && !(n.f < from.f)) out.push(`${label}, step ${i + 1}: a pull-off must go down the string`);
      }
    });
  }
  return out;
}

/** Check a whole pack. Returns { pack, riffs, problems }. */
export function checkPack(data) {
  if (!data || data.type !== PACK_TYPE) return { problems: ['This is not a Fret Forge riff pack.'] };
  if (data.version !== 1) return { problems: [`Riff pack version ${data.version} is not supported by this version of the app.`] };
  if (!Array.isArray(data.riffs) || !data.riffs.length) return { problems: ['The riff pack has no riffs in it.'] };
  const problems = data.riffs.flatMap(checkRiff);
  const ids = data.riffs.map((r) => r && r.id);
  ids.forEach((id, i) => ids.indexOf(id) !== i && problems.push(`${id}: the id is used twice`));
  return { pack: data, riffs: data.riffs, problems };
}

/** The pack stored on this device, or null. */
export async function loadPack() {
  let raw;
  try {
    raw = await idbGet(PACK_KEY);
  } catch (e) {
    return null;
  }
  if (!raw) return null;
  try {
    const saved = JSON.parse(raw);
    const res = checkPack(saved.pack);
    if (res.problems.length) return null;
    return { name: saved.pack.name || 'Riff pack', loadedAt: saved.loadedAt, riffs: res.riffs };
  } catch (e) {
    return null;
  }
}

/** Check a riff pack file's text and store it on this device. Throws with a readable message. */
export async function savePack(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    throw new Error('That file is not a riff pack (it is not valid JSON).');
  }
  const res = checkPack(data);
  if (res.problems.length) {
    const more = res.problems.length > 3 ? ` (and ${res.problems.length - 3} more)` : '';
    throw new Error(res.problems.slice(0, 3).join('; ') + more);
  }
  await idbSet(PACK_KEY, JSON.stringify({ loadedAt: new Date().toISOString().slice(0, 10), pack: data }));
  return res.riffs.length;
}

export const removePack = () => idbDel(PACK_KEY);
