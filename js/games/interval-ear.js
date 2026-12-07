import { h, seg, term } from '../lib/ui.js';
import { INTERVAL_TERM } from '../content/glossary.js';
import { INTERVAL_NAMES } from '../lib/theory.js';
import { pluck, getCtx } from '../lib/audio.js';
import { shell, pickOne, rnd } from './common.js';

const LEVELS = {
  easy: [5, 7, 12, 4],
  medium: [3, 4, 5, 7, 12, 2, 1],
  hard: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
};

export function mount(el, opts = {}) {
  let level = 'easy';
  let mode = 'up';
  return shell(el, {
    id: 'interval-ear',
    icon: '👂',
    title: 'Interval Ear',
    learn: [['interval', 'what\'s an interval?'], ['half-step', 'half step'], ['octave', 'octave']],
    desc: 'Hear two notes — name the distance between them. 10 rounds.',
    embedded: opts.embedded,
    maxScore: 10,
    xp: (s) => s * 3,
    options(box) {
      box.append(
        h('label.field', h('span', 'Difficulty'), seg([['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'All 12']], level, (v) => (level = v), 'full')),
        h('label.field', h('span', 'Played'), seg([['up', 'Rising'], ['down', 'Falling'], ['together', 'Together']], mode, (v) => (mode = v), 'full')),
        h('p.muted', { style: { fontSize: '0.85rem' } }, 'Tip: 4th = "Here Comes the Bride" start; 5th = power chord; octave = same note, higher; tritone = alarm-bell tension.'),
      );
    },
    play(box, done) {
      let round = 0;
      let score = 0;
      let cur = null;
      let alive = true;
      const set = LEVELS[level];
      const head = h('div.row.between');
      const feedback = h('div.feedback');
      const answers = h('div.answers.two');
      const replay = h('button.btn.block', { type: 'button', onclick: () => sound() }, '🔊 Play again');
      box.append(head, h('div.game-prompt', 'What interval is this?'), replay, h('div', { style: { height: '10px' } }), answers, feedback);
      set.slice().sort((a, b) => a - b).forEach((i) => answers.appendChild(h('button.btn', { type: 'button', 'data-i': i, onclick: (e) => answer(i, e.currentTarget) }, INTERVAL_NAMES[i])));

      function sound() {
        const t = getCtx().currentTime + 0.05;
        const lo = cur.root;
        const hi = cur.root + cur.iv;
        if (mode === 'together') {
          pluck(lo, { when: t, dur: 1.6, clean: true, vel: 0.7 });
          pluck(hi, { when: t, dur: 1.6, clean: true, vel: 0.7 });
        } else {
          const [a, b] = mode === 'up' ? [lo, hi] : [hi, lo];
          pluck(a, { when: t, dur: 0.75, clean: true, vel: 0.8 });
          pluck(b, { when: t + 0.8, dur: 1, clean: true, vel: 0.8 });
        }
      }
      function next() {
        if (!alive) return;
        if (round >= 10) return done(score);
        round++;
        head.innerHTML = '';
        head.append(h('span', `Round ${round}/10`), h('span', `Score ${score}`));
        cur = { iv: pickOne(set), root: 45 + rnd(14) };
        answers.querySelectorAll('button').forEach((b) => (b.className = 'btn'));
        feedback.textContent = '';
        cur.answered = false;
        sound();
      }
      function answer(i, btn) {
        if (cur.answered) return;
        cur.answered = true;
        const right = answers.querySelector(`[data-i="${cur.iv}"]`);
        right.classList.add('right');
        if (i === cur.iv) {
          score++;
          feedback.textContent = '✓ Nice ears';
          feedback.className = 'feedback good';
        } else {
          btn.classList.add('wrong');
          feedback.replaceChildren('It was a ', term(INTERVAL_TERM[cur.iv] || 'interval', INTERVAL_NAMES[cur.iv]));
          feedback.className = 'feedback bad';
          setTimeout(sound, 200);
        }
        setTimeout(next, i === cur.iv ? 900 : 2200);
      }
      next();
      return () => {
        alive = false;
      };
    },
  });
}

