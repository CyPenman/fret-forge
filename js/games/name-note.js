import { h, seg } from '../lib/ui.js';
import * as store from '../lib/store.js';
import { fretboard } from '../lib/fretboard.js';
import { midiAt, noteName, NATURALS, SHARPS, FLATS, prettyNote } from '../lib/theory.js';
import { pluck } from '../lib/audio.js';
import { shell, countdown, rnd } from './common.js';

export function mount(el, opts = {}) {
  let sharps = false;
  let range = 12;
  return shell(el, {
    id: 'name-note',
    icon: '🔤',
    title: 'Name That Note',
    learn: [['musical-alphabet', 'the 12 note names'], ['sharp', 'sharps'], ['flat', 'flats']],
    desc: 'A dot appears on the neck — tap its name. 60 seconds.',
    embedded: opts.embedded,
    xp: (s) => Math.min(60, s * 2),
    options(box) {
      box.append(
        h('label.field', h('span', 'Frets'), seg([[5, '0–5'], [12, '0–12']], range, (v) => (range = v), 'full')),
        h('label.field', h('span', 'Notes'), seg([[false, 'Naturals'], [true, 'Include ♯/♭']], sharps, (v) => (sharps = v), 'full')),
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
      labels.forEach(([p, l]) => answers.appendChild(h('button.btn', { type: 'button', onclick: (e) => answer(p, e.currentTarget) }, l)));
      box.append(h('div.row.between', h('span', '⏱ ', timerEl), h('span', 'Score ', scoreEl)), h('div.game-prompt', 'What note is this?'), fbEl, feedback, answers);

      function next() {
        let s;
        let f;
        do {
          s = 1 + rnd(6);
          f = rnd(range + 1);
        } while ((!sharps && SHARPS[midiAt(s, f) % 12].includes('#')) || (cur && cur.s === s && cur.f === f));
        cur = { s, f, pc: midiAt(s, f) % 12 };
        fbEl.update([{ s, f, label: '?', cls: 'target' }]);
      }
      function answer(p, btn) {
        if (!cur) return;
        if (p === cur.pc) {
          score++;
          scoreEl.textContent = String(score);
          feedback.textContent = '✓';
          feedback.className = 'feedback good';
          pluck(midiAt(cur.s, cur.f), { dur: 0.5, clean: true, vel: 0.6 });
          btn.classList.add('right');
          setTimeout(() => btn.classList.remove('right'), 250);
          next();
        } else {
          feedback.textContent = `No — it's ${prettyNote(noteName(cur.pc))}`;
          feedback.className = 'feedback bad';
          btn.classList.add('wrong');
          setTimeout(() => btn.classList.remove('wrong'), 350);
          next();
        }
      }
      next();
      return countdown(60, (r) => (timerEl.textContent = `${Math.ceil(r)}s`), () => done(score));
    },
  });
}
