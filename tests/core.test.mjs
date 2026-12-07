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
  for (const l of LESSONS) for (const b of l.blocks || []) if (b.type === 'ex') assert.ok(ids.has(b.id), `${l.id} → ${b.id}`);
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
