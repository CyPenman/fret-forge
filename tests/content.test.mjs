// Checks the music-theory facts the teaching content states, using the app's own fretboard maths.
// Run with: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };

const T = await import('../js/lib/theory.js');
const { parseTab, pickDirections } = await import('../js/lib/tab.js');
const { EX_BY_ID } = await import('../js/content/exercises.js');
const { LESSONS, LESSON_BY_ID } = await import('../js/content/lessons.js');
const { TERMS, TERM_BY_ID } = await import('../js/content/glossary.js');

const IV = { R: 0, '♭2': 1, 2: 2, '♭3': 3, 3: 4, 4: 5, '♭5': 6, '♯4': 6, 5: 7, '♭6': 8, 6: 9, '♭7': 10, 7: 11 };
const pcOfName = (n) => T.pc(n.replace('♯', '#').replace('♭', 'b'));
const at = (s, f) => T.midiAt(s, f) % 12;
const blocks = () => [...LESSONS.map((l) => [l.id, l.blocks]), ...TERMS.map((t) => [t.id, t.body || []])];
const strip = (s) => s.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/\*\*/g, '');

test('every hand-written diagram dot is labelled with the note or interval really at that fret', () => {
  let n = 0;
  for (const [id, bs] of blocks()) {
    for (const b of bs.filter((x) => x.t === 'shape')) {
      const rs = b.notes.filter((x) => x[2] === 'R');
      const rootPc = rs.length ? at(rs[0][0], rs[0][1]) : null;
      for (const [s, f, label, cls] of b.notes) {
        n++;
        const where = `${id}: string ${s} fret ${f} "${label}"`;
        if (/^[A-G]/.test(label)) assert.equal(pcOfName(label), at(s, f), where);
        else {
          assert.ok(label in IV && rootPc != null, where);
          assert.equal((at(s, f) - rootPc + 12) % 12, IV[label], where);
        }
        // red means root everywhere in the app (see the root lesson), so only R dots may be red
        assert.equal(cls === 'root', label === 'R', `${where} is ${cls === 'root' ? 'red but not a root' : 'a root but not red'}`);
      }
    }
  }
  assert.ok(n > 140);
});

test('every lesson quiz has one valid answer and distinct options', () => {
  let n = 0;
  for (const l of LESSONS) {
    for (const b of l.blocks.filter((x) => x.t === 'quiz')) {
      n++;
      assert.ok(Number.isInteger(b.answer) && b.answer >= 0 && b.answer < b.options.length, `${l.id}: ${b.q}`);
      assert.equal(new Set(b.options).size, b.options.length, `${l.id}: ${b.q}`);
      assert.ok(b.explain, `${l.id}: ${b.q} has an explanation`);
    }
  }
  assert.equal(n, 19);
  // no option may be another name for the right answer (E♯ is F)
  const q = LESSON_BY_ID['l3-1'].blocks.find((b) => b.t === 'quiz');
  const right = pcOfName(q.options[q.answer]);
  q.options.forEach((o, i) => i === q.answer || o.split(' / ').forEach((name) => assert.notEqual(pcOfName(name.trim()), right, o)));
});

test('box captions in the lessons give the frets the diagram actually draws', () => {
  let n = 0;
  for (const [id, bs] of blocks()) {
    for (const b of bs.filter((x) => x.t === 'scale' && x.caption)) {
      const m = b.caption.match(/Box (\d) \(frets (\d+)–(\d+)\)/);
      if (!m) continue;
      n++;
      const notes = T.scalePosition(b.key, b.scale, b.deg, b.nps, undefined, b.minFret || 0);
      assert.deepEqual(T.positionRange(notes), [+m[2], +m[3]], `${id}: ${b.caption}`);
      assert.equal(+m[1], b.deg + 1, id);
      // the lesson diagram is the same shape the Scale Explorer shows for that box
      assert.deepEqual(notes.map((x) => [x.s, x.f]), T.boxPosition(b.key, b.scale, b.deg).map((x) => [x.s, x.f]), id);
    }
  }
  assert.equal(n, 4);
  // "In A the five boxes climb the neck in order: Box 1 at frets 5–8, Box 2 at 7–10, …"
  const text = LESSON_BY_ID['l4-5'].blocks.map((b) => b.text || '').join(' ');
  const claimed = [...text.matchAll(/Box (\d) at (?:frets )?(\d+)–(\d+)/g)].map((m) => [+m[1], +m[2], +m[3]]);
  assert.equal(claimed.length, 7);
  for (const [box, lo, hi] of claimed) {
    const [a, b] = T.positionRange(T.boxPosition('A', 'minorPent', box - 1));
    assert.ok((a === lo && b === hi) || (a - 12 === lo && b - 12 === hi), `Box ${box} at ${lo}–${hi}`);
  }
});

test('stated root strings and landmark frets are right', () => {
  const rootsOn = (notes) => [...new Set(notes.filter((x) => x.interval === 0).map((x) => x.s))].sort();
  assert.deepEqual(rootsOn(T.boxPosition('A', 'minorPent', 0)), [1, 4, 6]); // "low E, D and high e"
  assert.deepEqual(rootsOn(T.boxPosition('A', 'minorPent', 2)), [2, 5]); // box 3: "A and B strings"
  assert.ok(EX_BY_ID['pent-box3'].tips.some((t) => t.includes('A and B strings')));
  // "Low E string: G at 3, A at 5, B at 7, C at 8, D at 10, E at 12." / "A string: C at 3, …"
  const items = LESSON_BY_ID['l3-2'].blocks.find((b) => b.t === 'list').items;
  for (const [line, s] of [[items[0], 6], [items[1], 5]]) {
    const pairs = [...line.matchAll(/([A-G]) at (\d+)/g)];
    assert.ok(pairs.length >= 5, line);
    for (const [, note, f] of pairs) assert.equal(at(s, +f), T.pc(note), `${line}: ${note} at ${f}`);
  }
  // building A minor pentatonic along the low E string: "**♭3** = 3 frets up → C, fret 8."
  for (const item of LESSON_BY_ID['l0-4'].blocks.find((b) => b.t === 'list').items) {
    const m = strip(item).match(/= (?:(\d+) frets up → )?([A-G]), fret (\d+)/);
    if (!m) continue;
    assert.equal(at(6, +m[3]), T.pc(m[2]), item);
    if (m[1]) assert.equal(+m[3], 5 + +m[1], item);
  }
});

test('interval tables match the fret counts', () => {
  const tables = [LESSONS.find((l) => l.id === 'l0-3').blocks.find((b) => b.t === 'table'), TERM_BY_ID.interval.body.find((b) => b.t === 'table')];
  for (const t of tables) {
    for (const [frets, label, name] of t.rows) {
      assert.equal(T.INTERVAL_NAMES[+frets].replace('Unison', 'Root'), name, name);
      assert.equal(T.INTERVAL_SHORT[+frets], strip(label), name);
    }
  }
  // scale formula table: formula, frets and the app's scale definitions agree
  const ids = { 'Minor pentatonic': 'minorPent', 'Natural minor': 'minor', 'Harmonic minor': 'harmonicMinor', Major: 'major' };
  for (const [name, formula, frets] of TERM_BY_ID.formula.body.find((b) => b.t === 'table').rows) {
    const steps = frets.split(' ').map(Number);
    assert.deepEqual(steps, T.SCALES[ids[name]].steps, name);
    assert.deepEqual(formula.split(' ').map((x) => IV[x]), steps, name);
  }
});

test('Roman numeral tables name the right chords', () => {
  const name = (c) => T.prettyNote(c.root) + (c.type === 'm' ? 'm' : '') + (c.type === 'dim' ? '°' : '');
  const expect = (key) => T.minorKeyChords(key).map(name);
  const l06 = LESSON_BY_ID['l0-6'].blocks.find((b) => b.t === 'table');
  assert.deepEqual(l06.rows.map((r) => strip(r[1]).replace(' (diminished)', '')), expect('A'));
  assert.deepEqual(l06.rows.map((r) => r[2]), expect('E'));
  const g = TERM_BY_ID['roman-numerals'].body.find((b) => b.t === 'table');
  assert.deepEqual(g.rows.map((r) => r[2]), expect('A'));
  assert.deepEqual(g.rows.map((r) => r[3]), expect('E'));
  // "In A minor: Am, B°, C, Dm, Em, F, G."
  assert.match(LESSON_BY_ID['l7-2'].blocks[0].text, new RegExp(`In A minor: ${expect('A').join(', ')}\\.`));
});

test('chord-name table spells every chord correctly', () => {
  const types = { A: '', Am: 'm', A5: '5', 'A°': 'dim' };
  for (const [sym, , notes] of TERM_BY_ID['chord-names'].body.find((b) => b.t === 'table').rows) {
    if (sym in types) assert.equal(notes, T.chordNotes('A', types[sym]).join(' '), sym);
  }
  assert.deepEqual(T.chordNotes('F', 'm'), ['F', 'A♭', 'C']);
  assert.deepEqual(T.chordNotes('C', 'dim'), ['C', 'E♭', 'G♭']);
  // a chord's 3rd and 5th are always the 3rd and 5th letter up from the root (no F G♯ C)
  const L = 'CDEFGAB';
  for (const root of T.NATURALS) {
    for (const type of ['', 'm', 'sus4', '5']) {
      const notes = T.chordNotes(root, type);
      T.CHORD_TYPES[type].degrees.forEach((d, i) => assert.equal(notes[i][0], L[(L.indexOf(root) + d - 1) % 7], `${root}${type}`));
      notes.forEach((x, i) => assert.equal(pcOfName(x), (T.pc(root) + T.CHORD_TYPES[type].steps[i]) % 12, `${root}${type}`));
    }
  }
});

test('Theory Quiz questions have exactly one right answer', async () => {
  const { generate } = await import('../js/games/theory-quiz.js');
  for (let i = 0; i < 2000; i++) {
    const q = generate();
    assert.equal(new Set(q.options).size, q.options.length, q.q);
    assert.ok(q.answer >= 0 && q.answer < q.options.length, q.q);
    const pcs = q.options.filter((o) => /^[A-G][♯♭]?$/.test(o)).map(pcOfName);
    assert.equal(new Set(pcs).size, pcs.length, `${q.q}: two options are the same note`);
  }
});

test('exercises use the notes their tips say', () => {
  const notes = (id, part = 'tab') => parseTab(EX_BY_ID[id][part], EX_BY_ID[id].grid || 8).steps.filter((s) => s.notes).flatMap((s) => s.notes);
  const outside = (id, key, scale) => [...new Set(notes(id).map((n) => at(n.s, n.f)).filter((p) => !T.scalePcs(key, scale).includes(p)))];
  assert.deepEqual(outside('fuzz-boogie', 'E', 'minorPent'), []);
  assert.deepEqual(outside('first-flight', 'A', 'minorPent'), []);
  assert.ok(notes('first-flight').every((n) => n.f >= 5 && n.f <= 8), 'first-flight stays in box 1');
  assert.deepEqual(outside('blues-crawl', 'A', 'blues'), []);
  assert.deepEqual(outside('dorian-groove', 'E', 'dorian'), []);
  assert.ok(notes('dorian-groove').some((n) => at(n.s, n.f) === T.pc('C#')), 'dorian-groove uses the 6 (C♯)');
  assert.deepEqual(outside('desert-lick', 'E', 'phrygianDominant'), []);
  assert.deepEqual(outside('neoclassical-lick', 'A', 'harmonicMinor'), []);
  assert.deepEqual(outside('phrygian-grinder', 'E', 'phrygian'), [T.pc('Bb')]); // the "♭5" spice, nothing else
  // twin leads: the harmony is always a diatonic 3rd (two scale notes) above the melody in E minor
  const em = T.scalePcs('E', 'minor');
  const deg = (m) => em.indexOf(m % 12) + 7 * Math.floor((m - 4) / 12);
  const mel = notes('twin-lead-a').map((n) => T.midiAt(n.s, n.f));
  const har = notes('twin-lead-a', 'harmony').map((n) => T.midiAt(n.s, n.f));
  assert.equal(mel.length, har.length);
  mel.forEach((m, i) => {
    assert.equal(deg(har[i]) - deg(m), 2, `note ${i + 1}`);
    assert.ok([3, 4].includes(har[i] - m), `note ${i + 1}`);
  });
  assert.deepEqual(notes('twin-lead-b').map((n) => T.midiAt(n.s, n.f)), har);
  // arpeggio exercises spell Am – F – G – E, one chord per bar
  for (const id of ['mini-sweep', 'skip-rope']) {
    const p = parseTab(EX_BY_ID[id].tab, EX_BY_ID[id].grid);
    const chords = [['A', 'm'], ['F', ''], ['G', ''], ['E', '']];
    p.barStarts.forEach((b, i) => {
      const end = p.barStarts[i + 1] ?? p.steps.length;
      const tones = T.chordNotes(...chords[i]).map(pcOfName);
      for (const st of p.steps.slice(b, end)) for (const n of st.notes || []) assert.ok(tones.includes(at(n.s, n.f)), `${id} bar ${i + 1}`);
    });
  }
  // "Spot the moving note: G♯ → G in E, C♯ → C in A."
  const t = parseTab(EX_BY_ID['triad-flavours'].tab, 8).steps.filter((s) => s.notes).map((s) => s.notes.map((n) => at(n.s, n.f)));
  assert.ok(t[1].includes(T.pc('G#')) && t[2].includes(T.pc('G')) && !t[2].includes(T.pc('G#')));
  assert.ok(t[4].includes(T.pc('C#')) && t[5].includes(T.pc('C')) && !t[5].includes(T.pc('C#')));
});

test('economy picking only repeats a stroke when it crosses to the next string', () => {
  const ex = EX_BY_ID['economy-run'];
  const p = parseTab(ex.tab, ex.grid);
  const d = pickDirections(p, ex.picking);
  const seq = p.steps.map((s, i) => s.notes && { s: s.notes[0].s, d: d[i] }).filter(Boolean);
  for (let i = 1; i < seq.length; i++) {
    const [a, b] = [seq[i - 1], seq[i]];
    if (a.s === b.s) assert.notEqual(a.d, b.d, `note ${i + 1}: same string, so the stroke must change`);
    else if (a.d === b.d) assert.equal(b.s, a.d === 'D' ? a.s - 1 : a.s + 1, `note ${i + 1}: a repeated ${a.d} must sweep onto the next string in that direction`);
  }
  // five sweeps on the way up; on the way down the top string turns round (e to B is a reversal), then four sweeps
  assert.equal(seq.filter((x, i) => i && x.d === seq[i - 1].d).length, 9);
});

test('outside/inside picking exercise matches the Guitar World definition', () => {
  // Guitar World ("Strategic string crossing"): a downstroke on the A string then an upstroke on the D
  // string is outside picking; on the way down, a downstroke on the high E then an upstroke on the B is inside.
  const ex = EX_BY_ID['outside-inside'];
  const p = parseTab(ex.tab, ex.grid);
  const d = pickDirections(p, ex.picking);
  const bar = (k) => p.steps.slice(p.barStarts[k], p.barStarts[k] + 2).map((s, i) => [s.notes[0].s, d[p.barStarts[k] + i]]);
  assert.deepEqual(bar(0), [[2, 'D'], [1, 'U']]); // down on the lower string, up on the higher: outside
  assert.deepEqual(bar(2), [[1, 'D'], [2, 'U']]); // down on the higher string, up on the lower: inside
});

test('the Jam Room only says the scale fits every chord when it does', async () => {
  const { soloHelpText } = await import('../js/views/tool-jam.js');
  for (const [id, p] of Object.entries(T.PROGRESSIONS)) {
    const fits = p.chords.every(([off, type]) => T.CHORD_TYPES[type].steps.every((s) => T.SCALES.minor.steps.includes((off + s) % 12)));
    assert.equal(soloHelpText(id).includes('fit every chord'), fits, id);
  }
});

// An original, made-up song in the riff pack format (real riff packs stay on the phone, not in the repo).
const bar16 = (t) => Array(16).fill(t).join(' ');
const testSection = () => ({
  id: 'verse', name: 'Verse riff', level: 1, techniques: ['legato'], grid: 16,
  tab: '6:0 6:2h 6:3h 6:2p ' + Array(12).fill('6:0').join(' '),
  text: 'A test.', steps: ['Play it.'],
  core: { text: 'Hammer from the open string.', tab: Array(8).fill('6:0 6:2h').join(' ') },
});
const testSong = () => ({
  id: 'test-song', title: 'Test Song', artist: 'Fret Forge', band: 'test-band', year: 2026, tuning: 'std', bpm: 120,
  about: 'A test.', source: { name: 'nowhere', url: 'https://example.com/tab' }, sections: [testSection()],
});
const testBand = () => ({ id: 'test-band', name: 'Test Band', about: 'A test.', scales: [{ key: 'E', scale: 'minor', why: 'test' }] });
const testPack = (...songs) => ({ type: 'fret-forge-riff-pack', version: 2, name: 'Test', bands: [testBand()], songs: songs.length ? songs : [testSong()] });

test('riff packs: a good pack passes and every kind of mistake is caught', async () => {
  const { checkPack, checkSong, MAX_BARS } = await import('../js/content/riffs.js');
  assert.deepEqual(checkPack(testPack()).problems, []);
  const bands = new Set(['test-band']);
  const broken = (change) => checkSong({ ...testSong(), sections: [Object.assign(testSection(), change)] }, bands).join(' ');
  assert.match(broken({ tab: '6:2 6:0h ' + Array(14).fill('-').join(' ') }), /hammer-on must go up/);
  assert.match(broken({ tab: '6:0 6:2p ' + Array(14).fill('-').join(' ') }), /pull-off must go down/);
  assert.match(broken({ tab: '6:0 5:2h ' + Array(14).fill('-').join(' ') }), /same string/);
  assert.equal(broken({ tab: Array(MAX_BARS).fill(bar16('6:0')).join(' | ') }), '', 'a whole song section fits');
  assert.match(broken({ tab: Array(MAX_BARS + 1).fill(bar16('6:0')).join(' | ') }), /longer than 32 bars/);
  assert.match(broken({ tab: '6:0 6:0' }), /expected 16/);
  assert.match(broken({ harmony: [bar16('5:0'), bar16('5:0')].join(' | ') }), /harmony is not as long/);
  assert.match(broken({ techniques: ['yodelling'] }), /techniques must come from/);
  assert.match(checkSong({ ...testSong(), sections: [testSection(), testSection()] }, bands).join(' '), /section id is used twice/);
  assert.match(checkSong({ ...testSong(), tuning: 'banjo' }, bands).join(' '), /unknown tuning/);
  assert.match(checkSong({ ...testSong(), source: { name: 'x', url: 'javascript:alert(1)' } }, bands).join(' '), /https link/);
  assert.match(checkSong({ ...testSong(), band: 'nobody' }, bands).join(' '), /not in the pack/);
  assert.match(checkSong({ ...testSong(), id: 'Bad Id!' }, bands).join(' '), /id must be/);
  assert.match(checkPack(testPack(testSong(), testSong())).problems.join(' '), /used twice/);
  assert.match(checkPack({ ...testPack(), bands: [{ ...testBand(), scales: [{ key: 'H', scale: 'minor', why: 'x' }] }] }).problems.join(' '), /scale/);
  assert.match(checkPack({ ...testPack(), version: 1 }).problems.join(' '), /format 1/);
  assert.match(checkPack({ songs: [] }).problems.join(' '), /not a Fret Forge riff pack/);
});

// Check a real riff pack too:  FF_RIFF_PACK=/path/to/fret-forge-riff-pack.json node --test tests/*.test.mjs
test('the riff pack named by FF_RIFF_PACK passes every check', { skip: !process.env.FF_RIFF_PACK && 'set FF_RIFF_PACK to check a pack' }, async () => {
  const { readFileSync } = await import('node:fs');
  const { checkPack } = await import('../js/content/riffs.js');
  const res = checkPack(JSON.parse(readFileSync(process.env.FF_RIFF_PACK, 'utf8')));
  assert.deepEqual(res.problems, []);
  assert.ok(res.songs.length > 0);
});
