import { h, seg } from '../lib/ui.js';
import * as store from '../lib/store.js';
import { fretboard } from '../lib/fretboard.js';
import { midiAt, noteName, NATURALS, pc, prettyNote, stringLabel } from '../lib/theory.js';
import { pluck } from '../lib/audio.js';
import { recordNote, noteWeight, weightedPick } from '../lib/fretmemory.js';
import { shell, countdown, fretMap, STRING_NAMES } from './common.js';

/** Finding a note within this long counts as knowing it; slower counts as still working it out. */
const FAST_MS = 4000;

export function mount(el, opts = {}) {
  let strings = opts.strings || (opts.query && opts.query.strings) || 'all';
  let sharps = false;
  return shell(el, {
    id: 'note-finder',
    icon: '🧭',
    title: 'Note Finder',
    learn: [['musical-alphabet', 'the 12 note names'], ['string-names', 'string names'], ['octave', 'octave shapes']],
    desc: 'Find the note on the given string (frets 0–12). 60 seconds. It asks the notes you miss more often.',
    embedded: opts.embedded,
    xp: (s) => Math.min(60, s * 2),
    options(box) {
      box.append(
        h('label.field', h('span', 'Strings'), seg([['65', 'E & A only'], ['all', 'All six']], strings, (v) => (strings = v), 'full')),
        h('label.field', h('span', 'Notes'), seg([[false, 'Naturals'], [true, 'Include ♯/♭']], sharps, (v) => (sharps = v), 'full')),
        fretMap(),
      );
    },
    play(box, done) {
      let score = 0;
      let streak = 0;
      let target = null;
      let last = null;
      const timerEl = h('b');
      const scoreEl = h('b');
      const prompt = h('div.game-prompt');
      const fb = h('div');
      const fbEl = fretboard({ from: 0, to: 12, lefty: store.settings().lefty, onTap: tap, markers: [], fit: true, gap: 30, fretW: 40 });
      fb.appendChild(fbEl);
      const feedback = h('div.feedback');
      box.append(h('div.row.between', h('span', '⏱ ', timerEl), h('span', 'Score ', scoreEl)), prompt, fb, feedback);

      function next() {
        // weak, slow and never-asked notes come up most often (see lib/fretmemory.js)
        const strs = strings === '65' ? [6, 5] : [1, 2, 3, 4, 5, 6];
        const pcs = sharps ? [...Array(12).keys()] : NATURALS.map(pc);
        const cands = strs.flatMap((s) => pcs.map((p) => ({ s, p }))).filter((c) => !(last && c.s === last.s && c.p === last.pc));
        const c = weightedPick(cands, (x) => noteWeight(x.s, x.p));
        const name = NATURALS.includes(noteName(c.p)) ? noteName(c.p) : noteName(c.p, Math.random() < 0.5);
        target = { s: c.s, name, pc: c.p, at: Date.now(), missed: false };
        prompt.innerHTML = '';
        prompt.append('Find ', h('span.n', prettyNote(name)), h('br'), h('small.muted', `on the ${STRING_NAMES[c.s]} string`));
        fbEl.update([{ s: c.s, f: 0, label: stringLabel(c.s), cls: 'ghost' }]);
      }
      function tap(s, f) {
        if (!target) return;
        const m = midiAt(s, f);
        const ok = s === target.s && m % 12 === target.pc;
        if (ok) {
          recordNote(target.s, target.pc, !target.missed, Date.now() - target.at <= FAST_MS);
          score++;
          streak++;
          scoreEl.textContent = String(score);
          feedback.textContent = streak >= 5 ? `🔥 ${streak} in a row!` : '✓';
          feedback.className = 'feedback good';
          pluck(m, { dur: 0.5, clean: true, vel: 0.6 });
          fbEl.flash({ s, f, label: prettyNote(noteName(m, target.name.includes('b'))), cls: 'hit' }, 500);
          last = target;
          target = null; // ignore taps until the next note is up
          setTimeout(next, 250);
        } else {
          streak = 0;
          target.missed = true;
          feedback.textContent = s !== target.s ? `Wrong string — that's the ${STRING_NAMES[s]} string` : `That's ${prettyNote(noteName(m, target.name.includes('b')))}`;
          feedback.className = 'feedback bad';
          fbEl.flash({ s, f, label: '✗', cls: 'miss' }, 500);
        }
      }
      scoreEl.textContent = '0';
      next();
      const stop = countdown(60, (r) => (timerEl.textContent = `${Math.ceil(r)}s`), () => done(score));
      return stop;
    },
  });
}
