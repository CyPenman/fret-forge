import { h, seg } from '../lib/ui.js';
import * as store from '../lib/store.js';
import { fretboard } from '../lib/fretboard.js';
import { midiAt, noteName, NATURALS, SHARPS, FLATS, prettyNote } from '../lib/theory.js';
import { pluck } from '../lib/audio.js';
import { recordNote, noteWeight, weightedPick } from '../lib/fretmemory.js';
import { shell, countdown, fretMap } from './common.js';

/** Naming a note within this long counts as knowing it; slower counts as still working it out. */
const FAST_MS = 3000;

export function mount(el, opts = {}) {
  let sharps = false;
  let range = 12;
  return shell(el, {
    id: 'name-note',
    icon: '🔤',
    title: 'Name That Note',
    learn: [['musical-alphabet', 'the 12 note names'], ['sharp', 'sharps'], ['flat', 'flats']],
    desc: 'A dot appears on the neck — tap its name. 60 seconds. It asks the notes you miss more often.',
    embedded: opts.embedded,
    xp: (s) => Math.min(60, s * 2),
    options(box) {
      box.append(
        h('label.field', h('span', 'Frets'), seg([[5, '0–5'], [12, '0–12']], range, (v) => (range = v), 'full')),
        h('label.field', h('span', 'Notes'), seg([[false, 'Naturals'], [true, 'Include ♯/♭']], sharps, (v) => (sharps = v), 'full')),
        fretMap(),
      );
    },
    play(box, done) {
      let score = 0;
      let cur = null;
      const timerEl = h('b');
      const scoreEl = h('b', '0');
      const fbEl = fretboard({ from: 0, to: range, lefty: store.settings().lefty, markers: [], fit: true, gap: 28, fretW: range > 6 ? 40 : 56 });
      const feedback = h('div.feedback');
      const answers = h('div.answers' + (sharps ? '.four' : '.four'));
      const labels = sharps ? SHARPS.map((n, i) => [i, n === FLATS[i] ? n : `${prettyNote(n)}/${prettyNote(FLATS[i])}`]) : NATURALS.map((n) => [SHARPS.indexOf(n), n]);
      labels.forEach(([p, l]) => answers.appendChild(h('button.btn', { type: 'button', 'data-p': p, onclick: (e) => answer(p, e.currentTarget) }, l)));
      box.append(h('div.row.between', h('span', '⏱ ', timerEl), h('span', 'Score ', scoreEl)), h('div.game-prompt', 'What note is this?'), fbEl, feedback, answers);

      let last = null;
      let alive = true;
      function next() {
        // weak, slow and never-asked notes come up most often (see lib/fretmemory.js)
        const cands = [];
        for (let s = 1; s <= 6; s++) {
          for (let f = 0; f <= range; f++) {
            const p = midiAt(s, f) % 12;
            if (!sharps && SHARPS[p].includes('#')) continue;
            if (last && last.s === s && last.f === f) continue;
            cands.push({ s, f, pc: p });
          }
        }
        cur = weightedPick(cands, (c) => noteWeight(c.s, c.pc));
        cur.at = Date.now();
        fbEl.update([{ s: cur.s, f: cur.f, label: '?', cls: 'target' }]);
      }
      function answer(p, btn) {
        if (!cur) return;
        const c = cur;
        const right = p === c.pc;
        recordNote(c.s, c.pc, right, Date.now() - c.at <= FAST_MS);
        last = c;
        if (right) {
          score++;
          scoreEl.textContent = String(score);
          feedback.textContent = '✓';
          feedback.className = 'feedback good';
          pluck(midiAt(c.s, c.f), { dur: 0.5, clean: true, vel: 0.6 });
          btn.classList.add('right');
          setTimeout(() => btn.classList.remove('right'), 250);
          next();
        } else {
          // show (and play) the right answer on the dot before moving on, so the miss teaches something
          cur = null;
          const name = prettyNote(noteName(c.pc));
          feedback.textContent = `No — it's ${name}`;
          feedback.className = 'feedback bad';
          btn.classList.add('wrong');
          const rightBtn = answers.querySelector(`[data-p="${c.pc}"]`);
          if (rightBtn) rightBtn.classList.add('right');
          fbEl.update([{ s: c.s, f: c.f, label: name, cls: 'miss' }]);
          pluck(midiAt(c.s, c.f), { dur: 0.7, clean: true, vel: 0.6 });
          setTimeout(() => {
            btn.classList.remove('wrong');
            if (rightBtn) rightBtn.classList.remove('right');
            if (alive) next();
          }, 1100);
        }
      }
      next();
      const stop = countdown(60, (r) => (timerEl.textContent = `${Math.ceil(r)}s`), () => done(score));
      return () => {
        alive = false;
        stop();
      };
    },
  });
}
