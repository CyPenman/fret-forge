// Music theory helpers: notes, intervals, scales, tunings and fretboard maths.
// Strings are numbered like tab: 1 = high e ... 6 = low E.

export const SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const FLATS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
export const NATURALS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

// Keys that are conventionally written with flats.
const FLAT_KEYS = new Set(['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'D minor', 'G minor', 'C minor', 'F minor', 'Bb minor', 'Eb minor']);

export const KEYS = ['E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B', 'C', 'C#', 'D', 'Eb'];

export function pc(name) {
  const n = name.replace('♯', '#').replace('♭', 'b');
  let i = SHARPS.indexOf(n);
  if (i < 0) i = FLATS.indexOf(n);
  if (i < 0) throw new Error('Unknown note ' + name);
  return i;
}

export function noteName(p, preferFlat = false) {
  const i = ((p % 12) + 12) % 12;
  return (preferFlat ? FLATS : SHARPS)[i];
}

export function prettyNote(n) {
  return n.replace('#', '♯').replace(/([A-G])b/, '$1♭');
}

export function midiName(m, preferFlat = false) {
  return noteName(m, preferFlat) + (Math.floor(m / 12) - 1);
}

/**
 * Spell a scale note the way theory books do: the 3rd of A is a C-something, the ♭5 of A is E♭ (not D♯).
 * Falls back to the plain name when the "correct" spelling would be confusing (B♯, F♭, double sharps…).
 */
export function spellNote(root, semis, degree, preferFlat = false) {
  const LET = 'CDEFGAB';
  const NAT = [0, 2, 4, 5, 7, 9, 11];
  const r = root.replace('♯', '#').replace('♭', 'b');
  const target = (((pc(r) + semis) % 12) + 12) % 12;
  const li = (LET.indexOf(r[0]) + degree - 1) % 7;
  const diff = ((target - NAT[li] + 18) % 12) - 6;
  const name = LET[li] + (diff === 1 ? '#' : diff === -1 ? 'b' : '');
  if (Math.abs(diff) > 1 || ['B#', 'Cb', 'E#', 'Fb'].includes(name)) return prettyNote(noteName(target, preferFlat));
  return prettyNote(name);
}

export const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);
export const freqToMidi = (f) => 69 + 12 * Math.log2(f / 440);

export const INTERVAL_NAMES = [
  'Unison', 'Minor 2nd', 'Major 2nd', 'Minor 3rd', 'Major 3rd', 'Perfect 4th',
  'Tritone', 'Perfect 5th', 'Minor 6th', 'Major 6th', 'Minor 7th', 'Major 7th', 'Octave',
];
export const INTERVAL_SHORT = ['R', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7', 'R'];

export const SCALES = {
  minorPent: { name: 'Minor Pentatonic', steps: [0, 3, 5, 7, 10], nps: 2 },
  blues: { name: 'Blues', steps: [0, 3, 5, 6, 7, 10], nps: 0 },
  majorPent: { name: 'Major Pentatonic', steps: [0, 2, 4, 7, 9], nps: 2 },
  minor: { name: 'Natural Minor (Aeolian)', steps: [0, 2, 3, 5, 7, 8, 10], nps: 3 },
  major: { name: 'Major (Ionian)', steps: [0, 2, 4, 5, 7, 9, 11], nps: 3 },
  harmonicMinor: { name: 'Harmonic Minor', steps: [0, 2, 3, 5, 7, 8, 11], nps: 3 },
  phrygian: { name: 'Phrygian', steps: [0, 1, 3, 5, 7, 8, 10], nps: 3 },
  dorian: { name: 'Dorian', steps: [0, 2, 3, 5, 7, 9, 10], nps: 3 },
  phrygianDominant: { name: 'Phrygian Dominant', steps: [0, 1, 4, 5, 7, 8, 10], nps: 3 },
  mixolydian: { name: 'Mixolydian', steps: [0, 2, 4, 5, 7, 9, 10], nps: 3 },
  lydian: { name: 'Lydian', steps: [0, 2, 4, 6, 7, 9, 11], nps: 3 },
  locrian: { name: 'Locrian', steps: [0, 1, 3, 5, 6, 8, 10], nps: 3 },
};

export const TUNINGS = {
  std: { name: 'E Standard', midi: [40, 45, 50, 55, 59, 64] },
  eb: { name: 'E♭ Standard (half step down)', midi: [39, 44, 49, 54, 58, 63] },
  dropD: { name: 'Drop D', midi: [38, 45, 50, 55, 59, 64] },
  d: { name: 'D Standard', midi: [38, 43, 48, 53, 57, 62] },
  dropCs: { name: 'Drop C♯', midi: [37, 44, 49, 54, 58, 63] },
  dropC: { name: 'Drop C', midi: [36, 43, 48, 53, 57, 62] },
};

// Open string MIDI for tab string number s (1..6).
export function openMidi(s, tuning = TUNINGS.std.midi) {
  return tuning[6 - s];
}

export function midiAt(s, fret, tuning = TUNINGS.std.midi) {
  return openMidi(s, tuning) + fret;
}

export function stringLabel(s, tuning = TUNINGS.std.midi) {
  const n = noteName(openMidi(s, tuning), true);
  return s === 1 ? n.toLowerCase() : n;
}

export function scalePcs(root, scaleId) {
  const r = typeof root === 'number' ? root : pc(root);
  return SCALES[scaleId].steps.map((st) => (r + st) % 12);
}

export function useFlats(root, scaleId) {
  const minorish = ['minor', 'minorPent', 'blues', 'harmonicMinor', 'phrygian', 'dorian', 'locrian', 'phrygianDominant'].includes(scaleId);
  return FLAT_KEYS.has(minorish ? `${root} minor` : root) || root.includes('b');
}

// Every fretboard position (string, fret) for a set of pitch classes within a fret window.
export function notesInWindow(pcs, root, fromFret = 0, toFret = 15, tuning = TUNINGS.std.midi) {
  const r = typeof root === 'number' ? root : pc(root);
  const out = [];
  for (let s = 6; s >= 1; s--) {
    for (let f = fromFret; f <= toFret; f++) {
      const p = midiAt(s, f, tuning) % 12;
      if (pcs.includes(p)) out.push({ s, f, interval: (p - r + 12) % 12, midi: midiAt(s, f, tuning) });
    }
  }
  return out;
}

// A playable "position" of a scale: N notes per string, starting from scale degree `deg`
// on the low E string. 2 nps gives the classic pentatonic boxes, 3 nps gives 3-notes-per-string shapes.
export function scalePosition(root, scaleId, deg = 0, nps = null, tuning = TUNINGS.std.midi, minFret = 0) {
  const sc = SCALES[scaleId];
  const per = nps || sc.nps || 2;
  const r = typeof root === 'number' ? root : pc(root);
  const steps = sc.steps;
  const len = steps.length;
  const open6 = tuning[0];
  // first note: degree `deg` on string 6 at lowest fret >= minFret
  let firstPc = (r + steps[deg % len]) % 12;
  let fret = (firstPc - open6 % 12 + 24) % 12;
  while (fret < minFret) fret += 12;
  let pitch = open6 + fret;
  let d = deg % len;
  const notes = [];
  for (let s = 6; s >= 1; s--) {
    const open = openMidi(s, tuning);
    for (let k = 0; k < per; k++) {
      const f = pitch - open;
      notes.push({ s, f, interval: (pitch - r + 1200) % 12, midi: pitch });
      // advance to next scale degree
      const curStep = steps[d];
      d = (d + 1) % len;
      const nextStep = steps[d] + (d === 0 ? 12 : 0);
      pitch += nextStep - curStep;
    }
  }
  // Rare edge case: if any fret is negative shift everything up an octave.
  if (notes.some((n) => n.f < 0)) return scalePosition(root, scaleId, deg, nps, tuning, minFret + 12);
  return notes;
}

export function positionRange(notes) {
  const fs = notes.map((n) => n.f);
  return [Math.min(...fs), Math.max(...fs)];
}

// Triads / chord qualities. `degrees` is each note's number (1 = root, 3 = a 3rd…), used to spell it.
export const CHORD_TYPES = {
  '5': { name: 'Power chord', steps: [0, 7], degrees: [1, 5] },
  '': { name: 'Major', steps: [0, 4, 7], degrees: [1, 3, 5] },
  m: { name: 'Minor', steps: [0, 3, 7], degrees: [1, 3, 5] },
  dim: { name: 'Diminished', steps: [0, 3, 6], degrees: [1, 3, 5] },
  aug: { name: 'Augmented', steps: [0, 4, 8], degrees: [1, 3, 5] },
  sus2: { name: 'Sus2', steps: [0, 2, 7], degrees: [1, 2, 5] },
  sus4: { name: 'Sus4', steps: [0, 5, 7], degrees: [1, 4, 5] },
};

/**
 * The notes of a chord, spelled the way theory books do: the 3rd of F is an A-something, so F minor is
 * F A♭ C (not F G♯ C). See spellNote for the rare spellings it avoids (C♭, E♯, double flats…).
 */
export function chordNotes(root, type, preferFlat = false) {
  const { steps, degrees } = CHORD_TYPES[type];
  return steps.map((s, i) => (s === 0 ? prettyNote(root) : spellNote(root, s, degrees[i], preferFlat)));
}

// Diatonic triads of a natural minor key, as [degreeLabel, rootName, type]
export function minorKeyChords(root) {
  const r = pc(root);
  const flats = useFlats(root, 'minor');
  const degs = SCALES.minor.steps;
  const qual = ['m', 'dim', '', 'm', 'm', '', ''];
  const roman = ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'];
  return degs.map((st, i) => ({ roman: roman[i], root: noteName(r + st, flats), type: qual[i] }));
}

export function relativeMajor(minorRoot) {
  return noteName(pc(minorRoot) + 3, useFlats(minorRoot, 'minor'));
}
export function relativeMinor(majorRoot) {
  return noteName(pc(majorRoot) + 9, useFlats(majorRoot, 'major'));
}

// Find nearest fret for a pitch class on a string at or above minFret.
export function fretOf(pcNum, s, tuning = TUNINGS.std.midi, minFret = 0) {
  let f = (pcNum - (openMidi(s, tuning) % 12) + 24) % 12;
  while (f < minFret) f += 12;
  return f;
}

// Common metal/rock progressions in a minor key, as scale-degree semitone offsets + quality.
export const PROGRESSIONS = {
  'i-VI-VII': { name: 'i – ♭VI – ♭VII (epic metal)', chords: [[0, '5'], [8, '5'], [10, '5'], [10, '5']] },
  'i-VII-VI-VII': { name: 'i – ♭VII – ♭VI – ♭VII (rock anthem)', chords: [[0, '5'], [10, '5'], [8, '5'], [10, '5']] },
  'i-iv-v': { name: 'i – iv – v (minor blues-rock)', chords: [[0, '5'], [5, '5'], [7, '5'], [0, '5']] },
  'i-bII': { name: 'i – ♭II (Phrygian menace)', chords: [[0, '5'], [0, '5'], [1, '5'], [0, '5']] },
  'i-VI-III-VII': { name: 'i – ♭VI – ♭III – ♭VII (melodic punk/metalcore)', chords: [[0, '5'], [8, '5'], [3, '5'], [10, '5']] },
  drone: { name: 'Root drone (one chord)', chords: [[0, '5']] },
};

// ---------- Box ("CAGED-style") positions ----------
// Rock players usually learn 7-note scales and the blues scale *on top of* the pentatonic box they
// already know: A natural minor = A minor pentatonic box + the 2 and ♭6; A blues = the box + the ♭5.

/** The pentatonic that sits inside a scale: major pentatonic for major-3rd scales, else minor. */
export function skeletonOf(scaleId) {
  const st = SCALES[scaleId].steps;
  return st.includes(4) && !st.includes(3) ? 'majorPent' : 'minorPent';
}

export const isPentatonic = (scaleId) => scaleId === 'minorPent' || scaleId === 'majorPent';

// ---------- Where the positions sit on the neck ----------
// The positions of a scale are numbered from the one whose lowest note is the root on the low E string
// (box 1), and each next position starts on the next scale note, so they climb the neck in order:
// in A minor pentatonic, box 1 = frets 5–8, box 2 = 7–10, box 3 = 9–13, box 4 = 12–15, box 5 = 14–17,
// then box 1 repeats 12 frets up at the 17th fret. Neighbouring boxes share notes: the higher note on
// each string of box N is the lower note on that string of box N+1.

/** Frets on the player's guitar (21, 22 or 24; set from Settings). Shapes are never drawn above it. */
let topFret = 22;
export function setTopFret(n) {
  topFret = [21, 22, 24].includes(+n) ? +n : 22;
}
export const getTopFret = () => topFret;

/**
 * Place position `pos` of a shape family on the neck. `build(minFret)` returns the shape whose first
 * note on the low E string is the lowest one at or above `minFret`; `home` is the fret of the root on
 * the low E string in position 1. Every later position goes above position 1, in order. A position
 * that would run past the guitar's top fret is shown 12 frets lower instead (the same shape an octave
 * down, which sits just below position 1), as players do in keys that sit high on the neck. Its notes
 * are flagged `lowered`.
 */
function placeOnNeck(build, pos, home) {
  const up = build(home);
  if (pos === 0 || positionRange(up)[1] <= topFret) return up;
  const down = build(home - 12);
  if (positionRange(down)[0] < 0 || positionRange(down)[1] >= positionRange(up)[0]) return up;
  return down.map((n) => ({ ...n, lowered: true }));
}

/**
 * Three-notes-per-string position `pos` (0–6) of a 7-note scale. Position 1 starts on the root on the
 * low E string; each next one starts on the next scale note, so they climb the neck in order.
 */
export function npsPosition(root, scaleId, pos = 0, tuning = TUNINGS.std.midi, minFret = 0) {
  const r = typeof root === 'number' ? root : pc(root);
  const home = scalePosition(r, scaleId, 0, 3, tuning, minFret)[0].f;
  return placeOnNeck((m) => scalePosition(r, scaleId, pos, 3, tuning, m), pos, home);
}

/**
 * Box `box` (0–4) of any scale, built around the pentatonic box of the same number and placed in
 * order up the neck from box 1 (see placeOnNeck). Pentatonic notes keep their box fingering; each
 * extra note goes on one of the two strings it can sit between (see addExtras). Each note is flagged
 * `skel` (part of the pentatonic box) or not (an added note).
 */
export function boxPosition(root, scaleId, box = 0, tuning = TUNINGS.std.midi, minFret = 0) {
  const r = typeof root === 'number' ? root : pc(root);
  const skelId = isPentatonic(scaleId) ? scaleId : skeletonOf(scaleId);
  const build = (m) => {
    const skel = scalePosition(r, skelId, box, 2, tuning, m);
    return skelId === scaleId ? skel.map((n) => ({ ...n, skel: true })) : addExtras(r, scaleId, skel, tuning);
  };
  // box 1 of the pentatonic decides where the family starts, so every scale's boxes line up with it
  const home = scalePosition(r, skelId, 0, 2, tuning, minFret)[0].f;
  return placeOnNeck(build, box, home);
}

/**
 * Add the notes a scale has beyond its pentatonic box. An extra note that falls between the two box
 * notes on a string goes on that string. One that falls between two strings could go at the top of the
 * lower string or the bottom of the higher one. The choice is made for the whole box at once (see
 * `cost`), which reproduces the published charts: guitarscale.org's pentatonic, blues and natural minor
 * shapes note for note, and Guitar World's A harmonic minor fingerings. Notes below the box on the low E
 * string are kept when they are inside the box's frets; a note at most one fret above the box on the
 * high e is optional, kept when the rules below prefer it (usually to match the low E string).
 */
function addExtras(r, scaleId, skel, tuning) {
  const [lo, hi] = positionRange(skel);
  const pcs = scalePcs(r, scaleId);
  const first = {};
  const last = {};
  for (const n of skel) {
    if (first[n.s] == null) first[n.s] = n.midi;
    last[n.s] = n.midi;
  }
  const skelMidi = new Map(skel.map((n) => [n.midi, n]));
  const mk = (s, p) => ({ s, f: p - openMidi(s, tuning), interval: (((p - r) % 12) + 12) % 12, midi: p, skel: false });
  const fixed = [];
  const edge = []; // extra notes just above the box on the high e: kept only if the box is better with them
  const gaps = {}; // string → extra pitches between its top box note and the next string's bottom one
  for (let p = first[6] - 4; p <= last[1] + 4; p++) {
    const pcp = ((p % 12) + 12) % 12;
    if (!pcs.includes(pcp)) continue; // e.g. harmonic minor has no ♭7: that box note only marks the string boundary
    if (skelMidi.has(p)) {
      fixed.push({ ...skelMidi.get(p), skel: true });
      continue;
    }
    if (p < first[6]) {
      const n = mk(6, p);
      if (n.f >= lo) fixed.push(n);
      continue;
    }
    if (p > last[1]) {
      const n = mk(1, p);
      if (n.f <= hi + 1) edge.push(n);
      continue;
    }
    const s = [6, 5, 4, 3, 2, 1].find((x) => p >= first[x] && (x === 1 || p < first[x - 1]));
    if (s === 1 || p < last[s]) fixed.push(mk(s, p));
    else (gaps[s] = gaps[s] || []).push(p);
  }
  // every way to split each gap: its lowest k notes stay on the lower string, the rest move up a string
  let options = [[]];
  for (const [sStr, ps] of Object.entries(gaps)) {
    const s = +sStr;
    const next = [];
    for (const opt of options) {
      for (let k = 0; k <= ps.length; k++) {
        const placed = ps.map((p, i) => mk(i < k ? s : s - 1, p));
        if (placed.every((n) => n.f >= 0)) next.push([...opt, ...placed]);
      }
    }
    options = next;
  }
  // the notes above the box on the high e are optional, lowest first
  options = options.flatMap((opt) => edge.map((_, k) => [...opt, ...edge.slice(0, k)]).concat([[...opt, ...edge]]));
  const cost = (notes) => {
    const fs = notes.map((n) => n.f);
    const per = [1, 2, 3, 4, 5, 6].map((s) => notes.filter((n) => n.s === s).map((n) => n.f));
    const spans = per.map((x) => (x.length ? Math.max(...x) - Math.min(...x) : 0));
    const e6 = new Set(per[5]);
    const e1 = new Set(per[0]);
    const mismatch = [...e6].filter((f) => !e1.has(f)).length + [...e1].filter((f) => !e6.has(f)).length;
    const C = {
      span: Math.max(...fs) - Math.min(...fs), // 1. the smallest hand stretch for the whole box
      str: Math.max(...spans), // 2. no single string stretched wider than it needs to be
      low: Math.min(...fs), // 3. stretch back with the index finger rather than up with the pinky
      mismatch, // 4. the low E and high e strings hold the same notes, as in every standard box
      count: -notes.length, // 5. keep the optional top notes when nothing else is lost
      crowd: Math.max(...per.map((x) => x.length)), // 6. fewer notes crammed on one string
      sum: spans.reduce((a, b) => a + b, 0), // 7. the most compact strings overall
    };
    return [C.span, C.str, C.low, C.mismatch, C.count, C.crowd, C.sum];
  };
  const better = (a, b) => {
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i];
    return false;
  };
  let best = null;
  let bestCost = null;
  for (const opt of options) {
    const notes = [...fixed, ...opt];
    const c = cost(notes);
    if (!best || better(c, bestCost)) {
      best = notes;
      bestCost = c;
    }
  }
  return best.sort((a, b) => b.s - a.s || a.midi - b.midi);
}

/** Chord tones (root, 3rd, 5th) of a scale's home chord, as semitones above the root. */
export function chordTones(scaleId) {
  const st = SCALES[scaleId].steps;
  const third = st.includes(3) ? 3 : 4;
  const fifth = st.includes(7) ? 7 : st.includes(6) ? 6 : 8;
  return [0, third, fifth];
}
