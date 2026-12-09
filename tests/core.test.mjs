// Run with: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

// minimal browser stubs so the modules load in Node
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };

const theory = await import('../js/lib/theory.js');
const { parseTab, pickDirections } = await import('../js/lib/tab.js');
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
            assert.ok(fs.length >= 4 && Math.min(...fs) >= 0 && Math.max(...fs) <= 20, ex.id);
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
