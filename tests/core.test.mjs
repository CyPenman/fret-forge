// Run with: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

// minimal browser stubs so the modules load in Node
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };

const theory = await import('../js/lib/theory.js');
const tabLib = await import('../js/lib/tab.js');
const { parseTab, pickDirections } = tabLib;
const store = await import('../js/lib/store.js');
const fm = await import('../js/lib/fretmemory.js');
const { yin } = await import('../js/lib/pitch.js');
const { parseTextTab, guessMeta } = await import('../js/lib/texttab.js');
const { buildSession, SESSION_LENGTHS } = await import('../js/lib/session.js');
const { EXERCISES } = await import('../js/content/exercises.js');
const { LESSONS } = await import('../js/content/lessons.js');

test('fretboard maths in standard tuning', () => {
  assert.equal(theory.midiAt(6, 0), 40); // low E
  assert.equal(theory.midiAt(1, 0), 64); // high e
  assert.equal(theory.midiAt(5, 12), 57); // A an octave up
  assert.equal(theory.noteName(theory.midiAt(6, 5)), 'A');
  assert.ok(Math.abs(theory.midiToFreq(69) - 440) < 1e-9);
});

test('A minor pentatonic box 1 sits at the 5th fret', () => {
  const notes = theory.scalePosition('A', 'minorPent', 0, 2, undefined, 0);
  assert.equal(notes.length, 12);
  const [lo, hi] = theory.positionRange(notes);
  assert.equal(lo, 5);
  assert.equal(hi, 8);
  assert.deepEqual(notes.filter((n) => n.s === 6).map((n) => n.f), [5, 8]);
});

test('tab parser handles chords, ties, rests and modifiers', () => {
  const p = parseTab('6:0m 6:0m _ - 6:0+5:2+4:2 4:2h4 3:7b2 2:5~', 8);
  assert.equal(p.steps.length, 8);
  assert.equal(p.steps[0].mods.pm, true);
  assert.equal(p.steps[1].len, 2); // tied over the next step
  assert.equal(p.steps[3].rest, true);
  assert.equal(p.steps[4].notes.length, 3); // power chord
  assert.equal(p.steps[5].mods.h, true);
  assert.equal(p.steps[6].mods.bend, 2);
  assert.equal(p.steps[7].mods.vib, true);
  assert.throws(() => parseTab('6:0 6:0', 8), /expected 8/);
});

test('alternate picking follows constant motion', () => {
  const p = parseTab('6:0 6:0 6:0 6:0 6:0 6:0 6:0 6:0', 8);
  const d = pickDirections(p, 'alt');
  assert.deepEqual(d.slice(0, 4), ['D', 'U', 'D', 'U']);
});

test('every built-in exercise parses to whole bars', () => {
  for (const ex of EXERCISES) {
    const p = parseTab(ex.tab, ex.grid || 8, ex.beats || 4);
    assert.ok(p.steps.length > 0, ex.id);
    assert.equal(p.steps.length % p.stepsPerBar, 0, `${ex.id} has a partial bar`);
  }
});

test('lessons only reference exercises that exist', () => {
  const ids = new Set(EXERCISES.map((e) => e.id));
  let n = 0;
  for (const l of LESSONS) for (const b of l.blocks || []) if (b.t === 'ex') { n++; assert.ok(ids.has(b.id), `${l.id} → ${b.id}`); }
  assert.ok(n > 40);
});

test('YIN detects the open A string', () => {
  const sr = 44100;
  const buf = new Float32Array(2048);
  for (let i = 0; i < buf.length; i++) buf[i] = 0.6 * Math.sin((2 * Math.PI * 110 * i) / sr) + 0.3 * Math.sin((2 * Math.PI * 220 * i) / sr);
  const { freq } = yin(buf, sr);
  assert.ok(Math.abs(freq - 110) < 1, `got ${freq}`);
});

test('pasted text tabs are split into sections', () => {
  const raw = `Tuning: Drop D\nTempo: 140 bpm\n[Intro]\ne|-----------|\nB|-----------|\nG|-----------|\nD|-0-0-3-0---|\nA|-0-0-3-0---|\nD|-0-0-3-0---|\n\n[Verse]\nSome lyric line\ne|-----------|\nB|-----------|\nG|-----------|\nD|-5-5-5-----|\nA|-5-5-5-----|\nD|-5-5-5-----|`;
  const t = parseTextTab(raw);
  const tabbed = t.sections.filter((s) => s.blocks.some((b) => b.type === 'tab'));
  assert.deepEqual(tabbed.map((s) => s.name), ['Intro', 'Verse']);
  assert.equal(t.sections[0].blocks[0].type, 'text'); // header info kept above the first section
  const m = guessMeta(raw);
  assert.equal(m.bpm, 140);
});

test('sessions fill the chosen length', () => {
  for (const min of SESSION_LENGTHS) {
    const s = buildSession(min);
    const total = s.reduce((a, b) => a + b.minutes, 0);
    assert.equal(total, min, `${min} min session totals ${total}`);
    assert.ok(s.every((b) => b.title), 'every block has a title');
  }
});

test('every [[term]] link points at a real glossary entry', async () => {
  const { TERMS, TERM_BY_ID, termsIn, INTERVAL_TERM } = await import('../js/content/glossary.js');
  const { SCALE_GUIDE } = await import('../js/content/scaleguide.js');
  const all = JSON.stringify([LESSONS, TERMS, SCALE_GUIDE]);
  const missing = [...new Set(termsIn(all))].filter((id) => !TERM_BY_ID[id]);
  assert.deepEqual(missing, []);
  for (const t of TERMS) for (const id of t.see || []) assert.ok(TERM_BY_ID[id], `${t.id} → see ${id}`);
  assert.equal(new Set(TERMS.map((t) => t.id)).size, TERMS.length, 'duplicate glossary ids');
  INTERVAL_TERM.forEach((id) => assert.ok(TERM_BY_ID[id], id));
});

test('every scale has a guide, and comparisons find the signature notes', async () => {
  const { SCALE_GUIDE, SCALE_ORDER } = await import('../js/content/scaleguide.js');
  const { SCALES } = theory;
  assert.deepEqual([...SCALE_ORDER].sort(), Object.keys(SCALES).sort());
  for (const id of SCALE_ORDER) {
    const g = SCALE_GUIDE[id];
    for (const k of ['icon', 'key', 'nick', 'what', 'sound', 'where', 'use', 'lick']) assert.ok(g[k], `${id}.${k}`);
    if (g.parent) assert.ok(SCALES[g.parent], `${id} parent`);
  }
});

test('scale comparisons and note spelling', async () => {
  const { compareScales } = await import('../js/views/tool-scales.js');
  const c = (id) => compareScales(id);
  assert.deepEqual(c('blues').added, [6]);
  assert.deepEqual(c('minorPent').removed, [2, 8]);
  assert.deepEqual(c('minor').added, [2, 8]);
  assert.deepEqual(c('harmonicMinor').changed, [{ from: 10, to: 11 }]);
  assert.deepEqual(c('phrygian').changed, [{ from: 2, to: 1 }]);
  assert.deepEqual(c('dorian').changed, [{ from: 8, to: 9 }]);
  assert.deepEqual(c('phrygianDominant').changed, [{ from: 3, to: 4 }]);
  assert.deepEqual(c('lydian').changed, [{ from: 5, to: 6 }]);
  assert.deepEqual(c('mixolydian').changed, [{ from: 11, to: 10 }]);
  assert.deepEqual(c('locrian').changed, [{ from: 7, to: 6 }]);
  const { spellNote } = theory;
  assert.equal(spellNote('A', 6, 5, true), 'E♭');
  assert.equal(spellNote('E', 1, 2, true), 'F');
  assert.equal(spellNote('C', 6, 4, false), 'F♯');
});

// ---------- scale shapes, drills and daily variety ----------
const drills = await import('../js/lib/drills.js');
const daily = await import('../js/content/daily.js');
const { seeded } = await import('../js/lib/session.js');
const frets = (notes, s) => notes.filter((n) => n.s === s).map((n) => n.f);

test('A natural minor box 1 is the pentatonic box plus the 2 and ♭6', () => {
  const n = theory.boxPosition('A', 'minor', 0);
  assert.deepEqual([6, 5, 4, 3, 2, 1].map((s) => frets(n, s)), [[5, 7, 8], [5, 7, 8], [5, 7], [4, 5, 7], [5, 6, 8], [5, 7, 8]]);
  const added = n.filter((x) => !x.skel).map((x) => x.interval);
  assert.ok(added.every((i) => i === 2 || i === 8));
});

test('A blues box 1 puts the ♭5 on the A and G strings', () => {
  const n = theory.boxPosition('A', 'blues', 0);
  assert.deepEqual(frets(n, 5), [5, 6, 7]);
  assert.deepEqual(frets(n, 3), [5, 7, 8]);
  assert.equal(n.filter((x) => x.interval === 6).length, 2);
});

test('box shapes only contain notes of the scale', () => {
  for (const scale of Object.keys(theory.SCALES)) {
    for (let b = 0; b < 5; b++) {
      const pcs = theory.scalePcs('E', scale);
      for (const x of theory.boxPosition('E', scale, b)) assert.ok(pcs.includes(x.midi % 12), `${scale} box ${b + 1}`);
    }
  }
});

test('every scale drill in every key and position is valid tab', () => {
  for (const key of theory.KEYS) {
    for (const scale of Object.keys(theory.SCALES)) {
      for (const sys of ['box', '3nps']) {
        for (let pos = 0; pos < drills.positionCount(scale, sys); pos++) {
          for (const type of drills.DRILL_ORDER) {
            const ex = drills.makeDrill({ key, scale, sys, pos, type });
            const p = parseTab(ex.tab, ex.grid);
            const fs = p.steps.filter((s) => s.notes).flatMap((s) => s.notes.map((n) => n.f));
            assert.ok(fs.length >= 4 && Math.min(...fs) >= 0 && Math.max(...fs) <= theory.getTopFret(), ex.id);
          }
        }
      }
    }
  }
});

test('generated warm-ups parse and vary', () => {
  for (const perm of daily.PERMS) for (const v of ['straight', 'climb', 'skip']) parseTab(daily.permutationWarmup(perm, 7, v).tab, 8);
  const titles = new Set();
  for (let d = 0; d < 10; d++) titles.add(daily.scaleWorkout(seeded('t' + d), { u4: true, u5: true, u7: true }).title);
  assert.ok(titles.size >= 7);
});

// ---------- scale positions: order up the neck, published shapes, completeness ----------
// References: guitar.com "Essential Blues Guitar Lessons Pt 14" (A minor pentatonic box 4 starts at the
// 12th fret, box 5 runs to the 17th where box 1 repeats); guitarscale.org shape diagrams for A minor
// pentatonic, blues, natural minor, major and harmonic minor; Guitar World "Get to know a staple of
// gypsy jazz: the A harmonic minor scale" (5th- and 7th-position fingerings).
const strings = (notes) => [6, 5, 4, 3, 2, 1].map((s) => frets(notes, s));
const withFrets = (n, fn) => {
  const was = theory.getTopFret();
  theory.setTopFret(n);
  try {
    fn();
  } finally {
    theory.setTopFret(was);
  }
};

test('A minor pentatonic boxes climb the neck in order: 5, 7, 9, 12, 14', () => {
  const want = [
    [[5, 8], [5, 7], [5, 7], [5, 7], [5, 8], [5, 8]],
    [[8, 10], [7, 10], [7, 10], [7, 9], [8, 10], [8, 10]],
    [[10, 12], [10, 12], [10, 12], [9, 12], [10, 13], [10, 12]],
    [[12, 15], [12, 15], [12, 14], [12, 14], [13, 15], [12, 15]],
    [[15, 17], [15, 17], [14, 17], [14, 17], [15, 17], [15, 17]],
  ];
  for (let b = 0; b < 5; b++) assert.deepEqual(strings(theory.boxPosition('A', 'minorPent', b)), want[b], `box ${b + 1}`);
});

test('neighbouring pentatonic boxes share an edge: top of box N = bottom of box N+1 on every string', () => {
  for (const scale of ['minorPent', 'majorPent']) {
    for (const key of theory.KEYS) {
      for (let b = 0; b < 4; b++) {
        const a = theory.boxPosition(key, scale, b);
        const c = theory.boxPosition(key, scale, b + 1);
        const shift = c.some((x) => x.lowered) && !a.some((x) => x.lowered) ? 12 : 0;
        for (let s = 1; s <= 6; s++) assert.equal(Math.max(...frets(a, s)), Math.min(...frets(c, s)) + shift, `${key} ${scale} box ${b + 1}→${b + 2}, string ${s}`);
      }
      // box 5's top edge is box 1's bottom edge an octave up
      const five = theory.boxPosition(key, scale, 4);
      const one = theory.boxPosition(key, scale, 0);
      const up = five.some((x) => x.lowered) ? 0 : 12;
      for (let s = 1; s <= 6; s++) assert.equal(Math.max(...frets(five, s)), Math.min(...frets(one, s)) + up, `${key} ${scale} box 5→1, string ${s}`);
    }
  }
});

test('positions go up the neck in order in every key; only ones past the top fret drop an octave', () => {
  for (const top of [21, 22, 24]) {
    withFrets(top, () => {
      for (const key of theory.KEYS) {
        for (const scale of Object.keys(theory.SCALES)) {
          const systems = [['box', 5, (p) => theory.boxPosition(key, scale, p)]];
          if (!theory.isPentatonic(scale) && scale !== 'blues') systems.push(['3nps', theory.SCALES[scale].steps.length, (p) => theory.npsPosition(key, scale, p)]);
          for (const [sys, n, at] of systems) {
            const lo = [];
            for (let p = 0; p < n; p++) {
              const notes = at(p);
              const [a, b] = theory.positionRange(notes);
              assert.ok(a >= 0 && b <= top, `${key} ${scale} ${sys} ${p + 1} on the neck (${a}–${b}, ${top} frets)`);
              const lowered = notes.some((x) => x.lowered);
              if (lowered) assert.ok(theory.positionRange(notes)[1] + 12 > top, `${key} ${scale} ${sys} ${p + 1} lowered only when needed`);
              lo.push(lowered ? a + 12 : a);
            }
            for (let p = 1; p < n; p++) assert.ok(lo[p] > lo[p - 1], `${key} ${scale} ${sys}: ${p + 1} is above ${p}`);
          }
        }
      }
    });
  }
  withFrets(24, () => {
    for (const key of theory.KEYS) for (const scale of Object.keys(theory.SCALES)) for (let b = 0; b < 5; b++) assert.ok(!theory.boxPosition(key, scale, b).some((x) => x.lowered), `${key} ${scale} box ${b + 1} fits a 24-fret neck`);
  });
});

test('every position has each scale note exactly once, in string order, with no big stretches', () => {
  for (const key of theory.KEYS) {
    for (const scale of Object.keys(theory.SCALES)) {
      const pcs = theory.scalePcs(key, scale);
      const shapes = [0, 1, 2, 3, 4].map((b) => ['box', theory.boxPosition(key, scale, b)]);
      if (!theory.isPentatonic(scale) && scale !== 'blues') theory.SCALES[scale].steps.forEach((_, p) => shapes.push(['3nps', theory.npsPosition(key, scale, p)]));
      for (const [sys, notes] of shapes) {
        const id = `${key} ${scale} ${sys} ${notes[0].midi}`;
        const midis = notes.map((x) => x.midi);
        assert.equal(new Set(midis).size, midis.length, `${id}: no pitch twice`);
        for (let m = Math.min(...midis); m <= Math.max(...midis); m++) if (pcs.includes(m % 12)) assert.ok(midis.includes(m), `${id}: no scale note skipped`);
        for (const x of notes) assert.ok(pcs.includes(x.midi % 12), `${id}: only scale notes`);
        for (let s = 6; s >= 2; s--) {
          const a = frets(notes, s).length && Math.max(...notes.filter((x) => x.s === s).map((x) => x.midi));
          const b = Math.min(...notes.filter((x) => x.s === s - 1).map((x) => x.midi));
          assert.ok(a < b, `${id}: string ${s} stays below string ${s - 1}`);
        }
        const [lo, hi] = theory.positionRange(notes);
        assert.ok(hi - lo <= (sys === 'box' ? 4 : 6), `${id}: spans ${lo}–${hi}`);
        for (let s = 1; s <= 6; s++) assert.ok(frets(notes, s).length <= (sys === 'box' ? 4 : 3), `${id}: string ${s}`);
      }
    }
  }
});

test('blues and natural minor boxes match the published shapes (guitarscale.org)', () => {
  const blues = [
    [[5, 8], [5, 6, 7], [5, 7], [5, 7, 8], [5, 8], [5, 8]],
    [[8, 10, 11], [7, 10], [7, 10], [7, 8, 9], [8, 10], [8, 10, 11]], // ♭5 on the low E 11th fret, not the A string 6th
    [[10, 11, 12], [10, 12], [10, 12, 13], [9, 12], [10, 13], [10, 11, 12]],
    [[12, 15], [12, 15], [12, 13, 14], [12, 14], [13, 15, 16], [12, 15]],
    [[15, 17], [15, 17, 18], [14, 17], [14, 17], [15, 16, 17], [15, 17]], // ♭5 on the A string 18th fret, not the D string 13th
  ];
  const minor = [
    [[5, 7, 8], [5, 7, 8], [5, 7], [4, 5, 7], [5, 6, 8], [5, 7, 8]],
    [[7, 8, 10], [7, 8, 10], [7, 9, 10], [7, 9, 10], [8, 10], [7, 8, 10]],
    [[10, 12, 13], [10, 12], [9, 10, 12], [9, 10, 12], [10, 12, 13], [10, 12, 13]],
    [[12, 13, 15], [12, 14, 15], [12, 14, 15], [12, 14], [12, 13, 15], [12, 13, 15]],
    [[15, 17], [14, 15, 17], [14, 15, 17], [14, 16, 17], [15, 17, 18], [15, 17]], // ♭6 on the B string, not the high e
  ];
  for (let b = 0; b < 5; b++) {
    assert.deepEqual(strings(theory.boxPosition('A', 'blues', b)), blues[b], `blues box ${b + 1}`);
    assert.deepEqual(strings(theory.boxPosition('A', 'minor', b)), minor[b], `minor box ${b + 1}`);
  }
});

test('A harmonic minor uses the 5th- and 7th-position fingerings from Guitar World', () => {
  const one = theory.boxPosition('A', 'harmonicMinor', 0);
  assert.deepEqual(frets(one, 1).slice(0, 2), [4, 5]); // G♯ on the high e, 4th fret, index finger shifts up to A
  assert.deepEqual(frets(one, 3), [4, 5, 7]);
  const two = theory.boxPosition('A', 'harmonicMinor', 1);
  assert.deepEqual(frets(two, 4), [6, 7, 9, 10]); // four notes on the D string, starting with G♯ at the 6th fret
  const four = theory.boxPosition('A', 'harmonicMinor', 3);
  assert.ok(!frets(four, 1).includes(16), 'the high G♯ at the 16th fret is outside the 12th-position shape');
});

test('the improv step slides into a neighbouring box that is actually on the neck', () => {
  assert.match(drills.neighbourMove('A', 'minorPent', 'box', 0), /slide up.*box 2/);
  assert.match(drills.neighbourMove('A', 'minorPent', 'box', 4), /slide up.*box 1.*12 frets above/);
  withFrets(22, () => assert.match(drills.neighbourMove('Eb', 'minorPent', 'box', 3), /slide down.*box 3/)); // box 5 would pass fret 22
  withFrets(24, () => assert.match(drills.neighbourMove('Eb', 'minorPent', 'box', 3), /slide up.*box 5/));
});

test('the player can loop just some bars, and held notes stop at the end of the loop', () => {
  const { TabPlayer } = tabLib;
  // 4 bars of 8ths; bar 3 ends on a note held into bar 4
  const ex = { id: 't', grid: 8, bpm: [80, 120], tab: '6:0 - - - - - - - | 5:0 - - - - - - - | 4:0 - - - - - - 3:0 | _ _ _ _ _ _ _ _' };
  const p = new TabPlayer(ex);
  assert.deepEqual(p.span(), [0, 32]);
  assert.equal(p.barsPerLoop(), 4);
  p.setRange({ from: 1, to: 2 });
  assert.deepEqual(p.span(), [8, 24], 'bars 2-3 are steps 8 to 23');
  assert.equal(p.barsPerLoop(), 2);
  p.setRange({ from: 3, to: 3 });
  assert.deepEqual(p.span(), [24, 32]);
  p.setRange(null);
  assert.deepEqual(p.span(), [0, 32]);
  // the held 3:0 rings for 9 steps, but looping bars 2-3 cuts it to the 1 step left in bar 3
  const held = p.parsed.steps[23];
  assert.equal(tabLib.heldSteps(held, 23, 32), 9);
  assert.equal(tabLib.heldSteps(held, 23, 24), 1);
});

test('fretboard games remember each note and ask the weak ones more often', () => {
  store.state.fretNotes = {};
  const E6 = 4; // E
  const G3 = 7; // G
  assert.equal(fm.mastery(6, E6), null);
  assert.equal(fm.masteryLevel(fm.mastery(6, E6)), 'new');
  assert.equal(fm.noteWeight(6, E6), 2);
  // three quick right answers in a row make a note "known"; one is not enough
  fm.recordNote(6, E6, true, true);
  assert.equal(fm.masteryLevel(fm.mastery(6, E6)), 'shaky');
  fm.recordNote(6, E6, true, true);
  fm.recordNote(6, E6, true, true);
  assert.equal(fm.masteryLevel(fm.mastery(6, E6)), 'known');
  // a miss knocks it back down
  fm.recordNote(6, E6, false);
  assert.notEqual(fm.masteryLevel(fm.mastery(6, E6)), 'known');
  // slow right answers never count as known: the goal is instant recall
  for (let i = 0; i < 10; i++) fm.recordNote(3, G3, true, false);
  assert.equal(fm.masteryLevel(fm.mastery(3, G3)), 'shaky');
  // weights: missed > new > known, and known notes still come up now and then
  fm.recordNote(2, 0, false);
  for (let i = 0; i < 6; i++) fm.recordNote(1, 5, true, true);
  const weak = fm.noteWeight(2, 0);
  const fresh = fm.noteWeight(4, 9);
  const known = fm.noteWeight(1, 5);
  assert.ok(weak > fresh && fresh > known && known > 0, `${weak} > ${fresh} > ${known} > 0`);
  // a note not asked for weeks comes back up
  assert.ok(fm.noteWeight(1, 5, Date.now() + 30 * 86400000) > known + 0.5);
  // the same note on another string is a separate thing to learn
  assert.equal(fm.mastery(5, E6), null);
  // weakestNotes lists the weakest first and leaves out known notes
  const w = fm.weakestNotes(5);
  assert.deepEqual(w[0], { s: 2, pc: 0, score: fm.mastery(2, 0) });
  assert.ok(!w.some((x) => x.s === 1 && x.pc === 5));
  // weightedPick follows the weights
  const items = ['a', 'b', 'c'];
  const wt = { a: 1, b: 2, c: 1 };
  assert.equal(fm.weightedPick(items, (x) => wt[x], () => 0.1), 'a');
  assert.equal(fm.weightedPick(items, (x) => wt[x], () => 0.5), 'b');
  assert.equal(fm.weightedPick(items, (x) => wt[x], () => 0.99), 'c');
  store.state.fretNotes = {};
});

test('the daily session brings in Song Riffs parts: started ones first, then the next part, no retuning', async () => {
  const riffs = await import('../js/content/riffs.js');
  const session = await import('../js/lib/session.js');
  const bar = (t) => Array(16).fill(t).join(' ');
  const sec = (id, level) => ({ id, name: id, level, techniques: ['palm-muting'], grid: 16, tab: bar('6:0m'), text: 'A made-up part.' });
  const song = (id, tuning, secs) => ({ id, title: id, artist: 'Fret Forge', year: 2026, tuning, bpm: 120, about: 'A test.', source: { name: 'nowhere', url: 'https://example.com/tab' }, sections: secs });
  riffs.setCachedPack({ type: 'fret-forge-riff-pack', version: 2, name: 'Test', bands: [], songs: [
    song('drop', 'dropD', [sec('intro', 1)]),
    song('one', 'std', [sec('intro', 1), sec('verse', 1), sec('solo', 3)]),
    song('two', 'eb', [sec('intro', 2)]),
  ] });
  const id = (s, p) => `song-${s}-${p}`;
  const day = 86400000;
  const saved = { tuning: store.state.settings.tuning, songs: store.state.songs, now: Date.now };
  try {
    store.state.settings.tuning = 'std';
    store.state.exercises = {};
    const parts = session.riffParts(riffs.cachedPack());
    const pick = () => session.pickRiffPart(parts, () => 0.5).ex.id;
    assert.ok(session.sameShape('eb', 'std') && session.sameShape('dropD', 'dropC') && !session.sameShape('dropD', 'std'));
    // nothing practised yet: the start of an easy song, not the one that needs Drop D
    assert.equal(pick(), id('one', 'intro'));
    // after the intro, the next new part is the next part of that song
    store.state.exercises[id('one', 'intro')] = { bestBpm: 0, count: 1, history: [], lastAt: Date.now() };
    assert.equal(pick(), id('one', 'verse'));
    // parts you have started come back, longest-waiting first
    store.state.exercises[id('one', 'intro')].lastAt = Date.now() - 3 * day;
    store.state.exercises[id('one', 'verse')] = { bestBpm: 0, count: 1, history: [], lastAt: Date.now() };
    assert.equal(pick(), id('one', 'intro'));
    // ...unless they are already at the goal tempo (the record's)
    store.state.exercises[id('one', 'intro')].bestBpm = 120;
    assert.equal(pick(), id('one', 'verse'));
    // play in Drop D, and the Drop D song comes first
    store.state.settings.tuning = 'dropD';
    assert.equal(pick(), id('drop', 'intro'));
    store.state.settings.tuning = 'std';

    // In the plan: song time every other day (the Riffs slot), every day in the 60-minute slot.
    store.state.exercises = {};
    store.state.songs = [{ id: 'tab1', title: 'My Tab', status: 'learning', sections: [], lastPracticed: 0 }];
    const odd = 20001 * day + 3600000;
    Date.now = () => odd;
    const twenty = session.buildSession(20, '');
    assert.equal(twenty.reduce((a, b) => a + b.minutes, 0), 20);
    const riffBlock = twenty.find((b) => b.riff);
    assert.ok(riffBlock, 'a Song Riffs part on a song day');
    assert.equal(riffBlock.label, 'Song Riffs');
    assert.equal(riffBlock.exId, id('one', 'intro'));
    // 60 minutes has two song slots: one goes to the riff pack, the other to your own tab
    const sixty = session.buildSession(60, '');
    assert.equal(sixty.filter((b) => b.riff).length, 1);
    assert.equal(sixty.filter((b) => b.kind === 'song').length, 1);
    assert.equal(sixty.reduce((a, b) => a + b.minutes, 0), 60);
    // the other days the Riffs slot stays an exercise
    Date.now = () => odd + day;
    assert.ok(!session.buildSession(20, '').some((b) => b.riff || b.kind === 'song'));
  } finally {
    Date.now = saved.now;
    store.state.settings.tuning = saved.tuning;
    store.state.songs = saved.songs;
    store.state.exercises = {};
    riffs.setCachedPack(null);
  }
});
