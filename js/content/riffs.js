// Song Riffs: the screen, rules and checks live here, but the songs themselves do not.
// They are excerpts of real songs, so they come in a "riff pack" file that the player loads
// on their phone. Like imported tabs, the pack is stored only on that device (IndexedDB) and
// goes into Settings -> Back up. Nothing from a pack is ever part of this repository.
//
// Riff pack file (JSON):
//   { "type": "fret-forge-riff-pack", "version": 2, "name": "...", "bands": [band], "songs": [song] }
//
// band (optional profile for a band the player follows):
//   id, name, about                  who they are and what their guitar style is
//   style [..]                       short points about the style
//   scales [{ key, scale, why }]     scales to open in the Scale Explorer (SCALES ids)
//   tone, tips [..]                  amp/tone advice and practice advice
//
// song:
//   id, title, artist, year          what it is; band = a band id from "bands" (optional)
//   tuning                           a key of TUNINGS (the player and string labels follow it)
//   bpm                              tempo of the recording
//   about                            what the song teaches
//   source { name, url, note }       where the tab came from (https link) and any caveat
//   sections [section]               the song split into parts, in song order
//
// section:
//   id, name                         e.g. "intro", "Intro riff" / "Verse" / "Chorus" / "Solo"
//   level 1-3, techniques [..]       difficulty and TECHNIQUES ids (used for filtering)
//   grid, beats, tab, picking        the part in the tab format of js/lib/tab.js
//                                    (grid 8 / 12 / 16 / 24 steps per 4/4 bar; beats per tab bar)
//   harmony                          optional second guitar part, same length as tab
//   bpm [start, goal]                optional; defaults to half the record tempo -> the record
//   text, steps [..], tips [..]      what it is, how to play it
//   core { title, text, tab, grid?, beats?, bpm? }   optional: the one move it is built on
import { parseTab } from '../lib/tab.js';
import { TUNINGS, SCALES, KEYS } from '../lib/theory.js';
import { idbGet, idbSet, idbDel } from '../lib/db.js';

export const PACK_TYPE = 'fret-forge-riff-pack';
export const PACK_VERSION = 2;
const PACK_KEY = 'riffpack';
/** A section of a song (a verse, a chorus, a solo), not a whole song. */
export const MAX_BARS = 32;

export const LEVELS = {
  1: { title: 'Starter', icon: '🟢' },
  2: { title: 'Getting there', icon: '🟠' },
  3: { title: 'Shred', icon: '🔴' },
};

export const TECHNIQUES = {
  legato: 'Hammer-ons & pull-offs',
  'open-string': 'Open-string licks',
  'palm-muting': 'Palm muting',
  downpicking: 'Downpicking',
  gallops: 'Gallops',
  tremolo: 'Tremolo picking',
  'pedal-point': 'Pedal point',
  'power-chords': 'Power chords',
  chords: 'Chords & strumming',
  arpeggios: 'Arpeggios',
  'single-note': 'Single-note riffs',
  bends: 'Bends & vibrato',
  slides: 'Slides',
  harmony: 'Twin-guitar harmony',
  'string-skipping': 'String skipping',
  'double-stops': 'Double stops',
  tapping: 'Tapping',
  harmonics: 'Harmonics',
};

export const LEGATO_RULES = [
  '**Hammer from the fingertip, close to the fret.** Drop the finger like a little hammer: the note should be as loud as a picked one. If it is weak, hammer nearer the fret wire, not harder.',
  '**Pull off downwards, not up.** Flick the string slightly towards the floor as the finger leaves, so it plucks the lower note. Lifting straight up just stops the string.',
  '**Keep the lower finger planted.** For a pull-off, the note you are going to must already be fretted before you pull. That is what makes a pull-off to a fretted note work.',
  '**Mute what you are not playing.** Picking-hand palm on the low strings, the side of the fretting index finger across the high ones. Legato with gain is noisy until this is automatic.',
  '**Even beats fast.** Every note the same volume and length, picked or not. Start slowly with the click; record yourself and listen for notes that disappear.',
];

const sectionBpm = (song, sec) => sec.bpm || [Math.max(40, Math.round(song.bpm * 0.5)), song.bpm];

/** One section of a song as a playable exercise (tab player, click, speed trainer, tempo log). */
export function sectionExercise(song, sec) {
  return {
    id: `song-${song.id}-${sec.id}`,
    title: sec.name,
    style: `${song.artist} · ${song.title}`,
    cat: 'riff',
    hand: sec.hand || (sec.techniques.includes('legato') ? 'fret' : 'both'),
    level: sec.level,
    grid: sec.grid,
    beats: sec.beats || 4,
    bpm: sectionBpm(song, sec),
    tab: sec.tab,
    harmony: sec.harmony,
    picking: sec.picking || 'alt',
    tuning: song.tuning,
    tips: sec.tips || [],
  };
}

/** The one move a section is built on, looped, so it can be drilled on its own first. */
export function coreExercise(song, sec) {
  const b = sectionBpm(song, sec);
  return {
    id: `song-${song.id}-${sec.id}-core`,
    title: sec.core.title || 'The core move',
    style: `From ${song.title} · ${sec.name}`,
    cat: 'fretting',
    hand: sec.techniques.includes('legato') ? 'fret' : 'both',
    level: sec.level,
    grid: sec.core.grid || sec.grid,
    beats: sec.core.beats || sec.beats || 4,
    bpm: sec.core.bpm || [Math.max(40, b[0] - 10), b[1]],
    tab: sec.core.tab,
    picking: sec.picking || 'alt',
    tuning: song.tuning,
    tips: [],
  };
}

const str = (v) => typeof v === 'string' && v.trim().length > 0;
const strList = (v, min = 1) => Array.isArray(v) && v.length >= min && v.every(str);
const ID = /^[a-z0-9-]+$/;
const HTTPS = /^https:\/\/[^\s"'<>]+$/;

/** Problems with one band profile. */
function checkBand(b) {
  if (!b || typeof b !== 'object') return ['a band is not an object'];
  const out = [];
  const name = str(b.id) ? `band ${b.id}` : 'a band';
  if (!str(b.id) || !ID.test(b.id)) out.push(`${name}: id must be lower-case letters, digits and dashes`);
  if (!str(b.name) || !str(b.about)) out.push(`${name}: needs a name and about`);
  if (b.style != null && !strList(b.style, 0)) out.push(`${name}: style must be a list of text`);
  if (b.tips != null && !strList(b.tips, 0)) out.push(`${name}: tips must be a list of text`);
  if (b.tone != null && !str(b.tone)) out.push(`${name}: tone must be text`);
  for (const s of b.scales || []) if (!s || !KEYS.includes(s.key) || !SCALES[s.scale] || !str(s.why)) out.push(`${name}: each scale needs a key, a scale id and why`);
  return out;
}

/** Problems with one song, as readable sentences (an empty list means it is fine). */
export function checkSong(song, bandIds = new Set()) {
  if (!song || typeof song !== 'object') return ['a song is not an object'];
  const out = [];
  const name = str(song.id) ? song.id : 'a song';
  const bad = (msg) => out.push(`${name}: ${msg}`);
  if (!str(song.id) || !ID.test(song.id)) bad('id must be lower-case letters, digits and dashes');
  for (const k of ['title', 'artist', 'about']) if (!str(song[k])) bad(`missing ${k}`);
  if (!Number.isInteger(song.year)) bad('missing year');
  if (song.band != null && !bandIds.has(song.band)) bad(`band "${song.band}" is not in the pack's bands`);
  if (!TUNINGS[song.tuning]) bad(`unknown tuning "${song.tuning}"`);
  if (!(song.bpm >= 30 && song.bpm <= 300)) bad('bpm must be the record tempo, 30-300');
  if (!song.source || !str(song.source.name) || !HTTPS.test(song.source.url || '')) bad('source needs a name and an https link');
  if (!Array.isArray(song.sections) || !song.sections.length) bad('needs at least one section');
  if (out.length) return out;
  const ids = new Set();
  for (const sec of song.sections) {
    if (!sec || typeof sec !== 'object') {
      bad('a section is not an object');
      continue;
    }
    const sn = `${name} / ${str(sec.id) ? sec.id : 'a section'}`;
    const sbad = (msg) => out.push(`${sn}: ${msg}`);
    if (!str(sec.id) || !ID.test(sec.id)) sbad('id must be lower-case letters, digits and dashes');
    else if (ids.has(sec.id)) sbad('the section id is used twice');
    ids.add(sec.id);
    if (!str(sec.name) || !str(sec.text)) sbad('needs a name and text');
    if (!LEVELS[sec.level]) sbad('level must be 1, 2 or 3');
    if (!strList(sec.techniques) || !sec.techniques.every((t) => TECHNIQUES[t])) sbad(`techniques must come from: ${Object.keys(TECHNIQUES).join(', ')}`);
    if (sec.steps != null && !strList(sec.steps, 0)) sbad('steps must be a list of text');
    if (sec.tips != null && !strList(sec.tips, 0)) sbad('tips must be a list of text');
    if (sec.bpm != null && !(Array.isArray(sec.bpm) && sec.bpm.length === 2 && sec.bpm[0] >= 30 && sec.bpm[0] < sec.bpm[1] && sec.bpm[1] <= 300)) sbad('bpm must be [start, goal] between 30 and 300');
    if (sec.core != null && (!str(sec.core.text) || !str(sec.core.tab))) sbad('core needs text and a tab');
    if (out.length) continue;
    out.push(...checkTab(sectionExercise(song, sec), sn));
    if (sec.core) out.push(...checkTab(coreExercise(song, sec), `${sn} (core move)`));
  }
  return out;
}

/** The tab parses into whole bars, is not too long, and every hammer-on / pull-off can be played. */
function checkTab(ex, label) {
  const out = [];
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
  if (hp && hp.steps.length !== p.steps.length) out.push(`${label}: the harmony is not as long as the part`);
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

/** Check a whole pack. Returns { pack, bands, songs, problems }. */
export function checkPack(data) {
  if (!data || data.type !== PACK_TYPE) return { problems: ['This is not a Fret Forge riff pack.'] };
  if (data.version !== PACK_VERSION) return { problems: [`This riff pack is format ${data.version}; this version of the app reads format ${PACK_VERSION}.`] };
  if (!Array.isArray(data.songs) || !data.songs.length) return { problems: ['The riff pack has no songs in it.'] };
  const bands = Array.isArray(data.bands) ? data.bands : [];
  const problems = bands.flatMap(checkBand);
  const bandIds = new Set(bands.map((b) => b && b.id));
  if (bandIds.size !== bands.length) problems.push('A band id is used twice.');
  problems.push(...data.songs.flatMap((s) => checkSong(s, bandIds)));
  const ids = data.songs.map((s) => s && s.id);
  ids.forEach((id, i) => ids.indexOf(id) !== i && problems.push(`${id}: the song id is used twice`));
  return { pack: data, bands, songs: data.songs, problems };
}

// The pack, kept in memory once read, so the daily session (built synchronously) can use it.
// undefined = not read from the device yet; null = no pack.
let cache;

/** The pack if it has already been read this visit, else null. loadPack() reads it. */
export const cachedPack = () => cache || null;

/** Use this pack without the device storage (for tests); null = no pack. */
export function setCachedPack(data) {
  if (data === null) {
    cache = null;
    return;
  }
  const res = checkPack(data);
  if (res.problems.length) throw new Error(res.problems[0]);
  cache = { name: data.name || 'Riff pack', bands: res.bands, songs: res.songs };
}

/** The pack stored on this device, or null. */
export async function loadPack() {
  if (cache === undefined) cache = await readPack();
  return cache;
}

async function readPack() {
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
    return { name: saved.pack.name || 'Riff pack', loadedAt: saved.loadedAt, bands: res.bands, songs: res.songs };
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
  cache = undefined; // read it back next time
  return { songs: res.songs.length, sections: res.songs.reduce((a, s) => a + s.sections.length, 0) };
}

export async function removePack() {
  await idbDel(PACK_KEY);
  cache = null;
}
