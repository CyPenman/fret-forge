import { h, seg } from '../lib/ui.js';
import { pluck, getCtx } from '../lib/audio.js';
import { shell, pickOne, rnd } from './common.js';

// chord voicings as semitone offsets from a root on the low strings
const TYPES = {
  power: { name: 'Power chord', notes: [0, 7, 12] },
  major: { name: 'Major', notes: [0, 7, 12, 16, 19] },
  minor: { name: 'Minor', notes: [0, 7, 12, 15, 19] },
  sus4: { name: 'Sus4', notes: [0, 7, 12, 17, 19] },
  dim: { name: 'Diminished', notes: [0, 6, 12, 15, 18] },
};
const LEVELS = { easy: ['power', 'major', 'minor'], hard: ['power', 'major', 'minor', 'sus4', 'dim'] };

export function mount(el, opts = {}) {
  let level = 'easy';
  return shell(el, {
    id: 'chord-ear',
    icon: '🎧',
    title: 'Chord Ear',
    learn: [['power-chord', 'power chord'], ['major', 'major'], ['minor', 'minor'], ['chord', 'what\'s a chord?']],
    desc: 'Is it a power chord, major or minor? 10 rounds.',
    embedded: opts.embedded,
    maxScore: 10,
    xp: (s) => s * 3,
    options(box) {
      box.append(
        h('label.field', h('span', 'Chord types'), seg([['easy', 'Power / Major / Minor'], ['hard', '+ Sus4 & Dim']], level, (v) => (level = v), 'full')),
        h('p.muted', { style: { fontSize: '0.85rem' } }, 'Listen for the 3rd: bright = major, dark = minor, neither = power chord.'),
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
      const answers = h('div.answers' + (set.length > 3 ? '.two' : ''));
      const replay = h('button.btn.block', { type: 'button', onclick: () => sound() }, '🔊 Play again');
      box.append(head, h('div.game-prompt', 'What kind of chord?'), replay, h('div', { style: { height: '10px' } }), answers, feedback);
      set.forEach((k) => answers.appendChild(h('button.btn', { type: 'button', 'data-k': k, onclick: (e) => answer(k, e.currentTarget) }, TYPES[k].name)));

      function sound() {
        const t = getCtx().currentTime + 0.05;
        TYPES[cur.k].notes.forEach((o, i) => pluck(cur.root + o, { when: t + i * 0.03, dur: 2, clean: true, vel: 0.55 }));
      }
      function next() {
        if (!alive) return;
        if (round >= 10) return done(score);
        round++;
        head.innerHTML = '';
        head.append(h('span', `Round ${round}/10`), h('span', `Score ${score}`));
        cur = { k: pickOne(set), root: 40 + rnd(10), answered: false };
        answers.querySelectorAll('button').forEach((b) => (b.className = 'btn'));
        feedback.textContent = '';
        sound();
      }
      function answer(k, btn) {
        if (cur.answered) return;
        cur.answered = true;
        answers.querySelector(`[data-k="${cur.k}"]`).classList.add('right');
        if (k === cur.k) {
          score++;
          feedback.textContent = '✓';
          feedback.className = 'feedback good';
        } else {
          btn.classList.add('wrong');
          feedback.textContent = `It was ${TYPES[cur.k].name.toLowerCase()}`;
          feedback.className = 'feedback bad';
          setTimeout(sound, 200);
        }
        setTimeout(next, k === cur.k ? 900 : 2400);
      }
      next();
      return () => {
        alive = false;
      };
    },
  });
}
