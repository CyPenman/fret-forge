import { h, select, stepper, keepAwake, toast, seg, term, md } from '../lib/ui.js';
import { scaleLegend } from './components.js';
import * as store from '../lib/store.js';
import { KEYS, PROGRESSIONS, SCALES, pc, noteName, useFlats, boxPosition, notesInWindow, scalePcs, INTERVAL_SHORT, positionRange, prettyNote } from '../lib/theory.js';
import { Sequencer, drums, bass, pluck } from '../lib/audio.js';
import { fretboard } from '../lib/fretboard.js';

// Drum patterns: per-step instrument strings. K kick, S snare, H closed hat, O open hat.
const STYLES = {
  rock: { name: 'Rock', steps: 16, bpm: 110, K: [0, 8, 10], S: [4, 12], H: [0, 2, 4, 6, 8, 10, 12, 14], bass: [0, 4, 8, 10, 12] },
  metal: { name: 'Metal (double kick)', steps: 16, bpm: 120, K: [...Array(16).keys()], S: [4, 12], H: [0, 4, 8, 12], bass: [0, 2, 4, 6, 8, 10, 12, 14] },
  gallop: { name: 'Gallop', steps: 16, bpm: 140, K: [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15], S: [4, 12], H: [0, 4, 8, 12], bass: [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15] },
  punk: { name: 'Punk', steps: 16, bpm: 170, K: [0, 4, 8, 12], S: [2, 6, 10, 14], H: [0, 2, 4, 6, 8, 10, 12, 14], bass: [0, 2, 4, 6, 8, 10, 12, 14] },
  halftime: { name: 'Half-time breakdown', steps: 16, bpm: 100, K: [0, 3, 6, 10, 11], S: [8], H: [0, 4, 8, 12], bass: [0, 3, 6, 10, 11] },
  shuffle: { name: 'Blues shuffle', steps: 12, bpm: 95, K: [0, 6], S: [3, 9], H: [0, 2, 3, 5, 6, 8, 9, 11], bass: [0, 2, 3, 5, 6, 8, 9, 11] },
  ballad: { name: 'Power ballad', steps: 16, bpm: 72, K: [0, 6, 8], S: [4, 12], H: [0, 2, 4, 6, 8, 10, 12, 14], bass: [0, 8] },
};

/** Advice above the solo scale: whether the minor key's notes fit every chord of the progression. */
export function soloHelpText(prog) {
  const minor = SCALES.minor.steps;
  const outside = PROGRESSIONS[prog].chords.some(([off]) => !minor.includes(off));
  if (!outside) return 'These [[scale]] notes fit every chord in the loop. Start and end phrases on the red [[root]] dots.';
  return 'These [[scale]] notes come from the minor key and fit the home chord. The **♭II** chord is not in natural minor: it is built one fret above the root, on the ♭2 of [[mode|Phrygian]]. Over it, natural minor\'s **2** (one fret above that chord\'s root) clashes; the pentatonic leaves that note out. Start and end phrases on the red [[root]] dots.';
}

export function render(root, { query }) {
  let key = query.key || 'E';
  let style = query.style || 'rock';
  let prog = query.prog || 'i-VI-VII';
  let bpm = STYLES[style].bpm;
  let bassOn = true;
  let gtrOn = true;
  let scaleId = 'minorPent';
  let box = 0;
  let seq = null;
  let started = null;

  root.appendChild(h('h1', { style: { marginTop: '8px' } }, 'Jam Room'));
  root.appendChild(h('p.muted', 'Pick a key and a groove, then improvise with the scale shown below. Perfect for practising solos and riffs in time.'));

  const chordRow = h('div.row', { style: { justifyContent: 'center', margin: '8px 0' } });
  const bigChord = h('div.bpm-big', { style: { fontSize: '3rem' } }, '–');
  const fbBox = h('div');
  const playBtn = h('button.btn.primary.lg.block', { type: 'button', onclick: () => (seq ? stop() : start()) }, '▶ Start jam');
  const bpmStep = stepper(bpm, { min: 50, max: 240, onChange: (v) => (bpm = v) });

  const chordsFor = () => {
    const r = pc(key);
    const flats = useFlats(key, 'minor');
    return PROGRESSIONS[prog].chords.map(([off]) => ({ root: (r + off) % 12, name: prettyNote(noteName(r + off, flats)) + '5' }));
  };
  function drawChords(active = -1) {
    chordRow.innerHTML = '';
    chordsFor().forEach((c, i) => chordRow.appendChild(h('span.chip' + (i === active ? '.ok' : ''), { style: { fontSize: '0.95rem', padding: '4px 12px' } }, c.name)));
    if (active < 0) bigChord.textContent = `${prettyNote(noteName(pc(key), useFlats(key, 'minor')))} minor`;
  }
  // The scales offered here are the minor key's own notes. Every loop but i – ♭II stays inside them;
  // the ♭II chord comes from Phrygian, so the help text says which note to watch.
  const soloHelp = h('p.tab-help', { style: { marginTop: '-4px' } });
  function drawSoloHelp() {
    soloHelp.innerHTML = md(soloHelpText(prog));
  }
  function drawScale() {
    fbBox.innerHTML = '';
    const flats = useFlats(key, scaleId);
    let notes;
    let from;
    let to;
    if (box < 0) {
      notes = notesInWindow(scalePcs(key, scaleId), key, 0, 15);
      from = 0;
      to = 15;
    } else {
      // the same boxes as the Scale Explorer, in order up the neck from box 1
      notes = boxPosition(key, scaleId, box);
      const [a, b] = positionRange(notes);
      from = Math.max(0, a - 1);
      to = b + 1;
    }
    fbBox.appendChild(
      fretboard({
        from,
        to,
        lefty: store.settings().lefty,
        markers: notes.map((n) => ({ s: n.s, f: n.f, label: INTERVAL_SHORT[n.interval], cls: n.interval === 0 ? 'root' : 'note', midi: n.midi })),
        onTap: (s, f) => {
          const n = notes.find((x) => x.s === s && x.f === f);
          if (n) pluck(n.midi, { dur: 1, clean: true });
        },
      }),
    );
    fbBox.appendChild(h('div.caption', `${prettyNote(noteName(pc(key), flats))} ${scaleId === 'minorPent' ? 'minor pentatonic' : 'natural minor'} — the notes that fit this key`));
    fbBox.appendChild(scaleLegend('interval'));
  }

  function start() {
    const S = STYLES[style];
    const chords = chordsFor();
    let bar = 0;
    started = Date.now();
    const triplet = S.steps === 12;
    seq = new Sequencer({
      steps: S.steps,
      stepDur: () => 60 / bpm / (triplet ? 3 : 4),
      onStep: (i, t, dur) => {
        const c = chords[bar % chords.length];
        if (i === 0 && bar % chords.length === 0) drums.crash(t, 0.6);
        if (S.K.includes(i)) drums.kick(t, 0.9);
        if (S.S.includes(i)) drums.snare(t, 0.9);
        if (S.H.includes(i)) drums.hat(t, false, i % (triplet ? 3 : 4) === 0 ? 0.9 : 0.6);
        const bassMidi = 28 + ((c.root - 4 + 12) % 12);
        if (bassOn && S.bass.includes(i)) {
          const nextIdx = S.bass.find((x) => x > i);
          const len = ((nextIdx ?? S.steps) - i) * dur;
          bass(bassMidi, t, Math.min(len * 0.92, 0.6));
        }
        if (gtrOn && i === 0) {
          const g = 40 + ((c.root - 4 + 12) % 12);
          [g, g + 7, g + 12].forEach((m, k) => pluck(m, { when: t + k * 0.008, dur: dur * S.steps * 0.95, vel: 0.35, muted: false }));
        }
      },
      onVisual: (i) => {
        if (i === 0) {
          const idx = bar % chords.length;
          drawChords(idx);
          bigChord.textContent = chords[idx].name;
        }
      },
      onLoop: () => {
        bar++;
      },
    });
    seq.start();
    playBtn.textContent = '■ Stop';
    if (store.settings().keepAwake) keepAwake(true);
  }
  function stop() {
    if (seq) seq.stop();
    seq = null;
    playBtn.textContent = '▶ Start jam';
    drawChords();
    keepAwake(false);
    if (started) {
      const min = (Date.now() - started) / 60000;
      if (min >= 0.5) {
        store.logPractice(Math.round(min * 10) / 10, 'both');
        toast(`Logged ${Math.round(min)} min of jamming`);
      }
    }
    started = null;
  }
  const restart = () => {
    if (seq) {
      stop();
      start();
    }
  };

  root.appendChild(h('div.card', bigChord, chordRow, h('div', { style: { margin: '10px 0' } }, bpmStep), playBtn));
  root.appendChild(
    h('div.card',
      h('div.grid2',
        h('label.field', h('span', term('key', 'Key'), ' (minor)'), select(KEYS.map((k) => [k, prettyNote(k)]), key, (v) => { key = v; drawChords(); drawScale(); restart(); })),
        h('label.field', h('span', 'Groove'), select(Object.entries(STYLES).map(([k, v]) => [k, v.name]), style, (v) => { style = v; bpm = STYLES[v].bpm; bpmStep.set(bpm); restart(); })),
      ),
      h('label.field', h('span', term('progression', 'Progression')), select(Object.entries(PROGRESSIONS).map(([k, v]) => [k, v.name]), prog, (v) => { prog = v; drawChords(); drawSoloHelp(); restart(); })),
      h('p.tab-help', { html: md('The i, ♭VI, ♭VII are [[roman-numerals|chord numbers]]: **i** is the home chord (the root); the others are named after the note they are built on, counted up from the root (♭ = one fret lower than in the major scale). The chord names above show what they are in your key.') }),
      h('div.switch', h('span', 'Bass'), h('input', { type: 'checkbox', checked: bassOn, onchange: (e) => (bassOn = e.target.checked) })),
      h('div.switch', h('span', 'Rhythm guitar chords'), h('input', { type: 'checkbox', checked: gtrOn, onchange: (e) => (gtrOn = e.target.checked) })),
    ),
  );
  root.appendChild(
    h('div.card',
      h('h3', 'Solo with this'),
      soloHelp,
      h('div.row', { style: { marginBottom: '8px' } },
        seg([['minorPent', 'Pentatonic'], ['minor', 'Natural minor']], scaleId, (v) => { scaleId = v; drawScale(); }),
      ),
      h('div.row', { style: { marginBottom: '8px' } }, seg([[-1, 'Whole neck'], [0, 'Box 1'], [1, '2'], [2, '3'], [3, '4'], [4, '5']], box, (v) => { box = v; drawScale(); })),
      fbBox,
    ),
  );
  drawChords();
  drawSoloHelp();
  drawScale();
  return () => stop();
}
