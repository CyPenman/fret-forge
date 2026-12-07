import { h, select, seg } from '../lib/ui.js';
import * as store from '../lib/store.js';
import { KEYS, SCALES, scalePosition, notesInWindow, scalePcs, INTERVAL_SHORT, noteName, useFlats, pc, positionRange, prettyNote } from '../lib/theory.js';
import { fretboard } from '../lib/fretboard.js';
import { pluck, getCtx } from '../lib/audio.js';

const USES = {
  minorPent: 'The backbone of rock & metal soloing and blues-based riffs.',
  blues: 'Minor pentatonic + the ♭5 “blue note” for grit and attitude.',
  majorPent: 'Bright, country-rock and southern-rock flavour; same shapes as the relative minor.',
  minor: 'The core melodic-metal scale. Dark, epic, singable.',
  major: 'The reference scale everything else is compared to.',
  harmonicMinor: 'Neoclassical drama — the raised 7th gives an exotic leading tone.',
  phrygian: 'Heavy, menacing riffs built around the ♭2.',
  dorian: 'Groovy minor with a brighter 6th — classic hard rock.',
  phrygianDominant: 'Exotic “desert” sound: ♭2 plus a major 3rd.',
  mixolydian: 'Major with a ♭7 — swaggering classic rock.',
  lydian: 'Dreamy and floating, thanks to the ♯4.',
  locrian: 'Unstable and dissonant — the ♭5 root triad. Rare but evil.',
};

export function render(root, { query }) {
  let key = query.key || 'A';
  let scaleId = SCALES[query.scale] ? query.scale : 'minorPent';
  let pos = -1;
  let labels = 'interval';
  root.appendChild(h('h1', { style: { marginTop: '8px' } }, 'Scale Explorer'));

  const info = h('div');
  const fbBox = h('div');
  const posSeg = h('div');

  function positionsCount() {
    const sc = SCALES[scaleId];
    return sc.nps ? sc.steps.length : 0;
  }
  function currentNotes() {
    if (pos < 0 || !SCALES[scaleId].nps) return { notes: notesInWindow(scalePcs(key, scaleId), key, 0, 17), from: 0, to: 17 };
    const notes = scalePosition(key, scaleId, pos, SCALES[scaleId].nps, undefined, 0);
    const [a, b] = positionRange(notes);
    return { notes, from: Math.max(0, a - 1), to: b + 1 };
  }
  function draw() {
    const flats = useFlats(key, scaleId);
    const { notes, from, to } = currentNotes();
    fbBox.innerHTML = '';
    fbBox.appendChild(
      fretboard({
        from,
        to,
        lefty: store.settings().lefty,
        markers: notes.map((n) => ({ s: n.s, f: n.f, label: labels === 'note' ? prettyNote(noteName(n.midi, flats)) : INTERVAL_SHORT[n.interval], cls: n.interval === 0 ? 'root' : scaleId === 'blues' && n.interval === 6 ? 'blue' : 'note' })),
        onTap: (s, f) => {
          const n = notes.find((x) => x.s === s && x.f === f);
          if (n) pluck(n.midi, { dur: 1, clean: true });
        },
      }),
    );
    const sc = SCALES[scaleId];
    info.innerHTML = '';
    info.append(
      h('div.row', sc.steps.map((st) => h('span.chip' + (st === 0 ? '.ok' : ''), `${prettyNote(noteName(pc(key) + st, flats))} · ${INTERVAL_SHORT[st]}`))),
      h('p.muted', { style: { marginTop: '8px', fontSize: '0.9rem' } }, USES[scaleId] || ''),
    );
    posSeg.innerHTML = '';
    const n = positionsCount();
    if (n) {
      const opts = [[-1, 'Whole neck']];
      for (let i = 0; i < n; i++) opts.push([i, i === 0 ? 'Pos 1' : String(i + 1)]);
      posSeg.appendChild(seg(opts, pos, (v) => { pos = v; draw(); }));
    }
  }

  function playScale() {
    const { notes } = currentNotes();
    let seq = notes;
    if (pos < 0) {
      // one octave from the lowest root on the low E / A string
      const sorted = [...notes].sort((a, b) => a.midi - b.midi);
      const r = sorted.find((n) => n.interval === 0);
      const used = new Set();
      seq = sorted.filter((n) => n.midi >= r.midi && n.midi <= r.midi + 12 && !used.has(n.midi) && used.add(n.midi));
    }
    const asc = [...seq].sort((a, b) => a.midi - b.midi);
    const uniq = asc.filter((n, i) => i === 0 || n.midi !== asc[i - 1].midi);
    const full = [...uniq, ...uniq.slice(0, -1).reverse()];
    const t0 = getCtx().currentTime + 0.05;
    full.forEach((n, i) => pluck(n.midi, { when: t0 + i * 0.22, dur: 0.24, clean: true, vel: 0.7 }));
  }

  root.appendChild(
    h('div.card',
      h('div.grid2',
        h('label.field', h('span', 'Key'), select(KEYS.map((k) => [k, prettyNote(k)]), key, (v) => { key = v; draw(); })),
        h('label.field', h('span', 'Scale'), select(Object.entries(SCALES).map(([k, v]) => [k, v.name]), scaleId, (v) => { scaleId = v; pos = -1; draw(); })),
      ),
      h('div.row.between', seg([['interval', 'Intervals'], ['note', 'Notes']], labels, (v) => { labels = v; draw(); }), h('button.btn.sm', { type: 'button', onclick: playScale }, '🔊 Play')),
      h('div', { style: { marginTop: '8px' } }, posSeg),
    ),
  );
  root.appendChild(h('div.card.tight', fbBox, h('div.caption', 'Tap any dot to hear it. Red = root.')));
  root.appendChild(h('div.card', info));
  draw();
}
