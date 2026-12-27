import { h, seg, toast } from '../lib/ui.js';
import * as store from '../lib/store.js';
import { NATURALS, pc, prettyNote, noteName } from '../lib/theory.js';
import { PitchListener, micSupported } from '../lib/pitch.js';
import { shell, countdown, pickOne } from './common.js';

const STR = { 1: 'high e', 2: 'B', 3: 'G', 4: 'D', 5: 'A', 6: 'low E' };

export function mount(el, opts = {}) {
  let withString = true;
  return shell(el, {
    id: 'play-note',
    icon: '🎤',
    title: 'Play It Back',
    learn: [['musical-alphabet', 'note names'], ['octave', 'octave']],
    desc: 'A note appears — play it on your guitar. The mic checks it. 60 seconds.',
    embedded: opts.embedded,
    hand: 'fret',
    xp: (s) => Math.min(60, s * 3),
    options(box) {
      box.append(
        h('label.field', h('span', 'Prompt'), seg([[true, 'Note + string'], [false, 'Note only']], withString, (v) => (withString = v), 'full')),
        h('p.muted', { style: { fontSize: '0.85rem' } }, 'Unplugged electric? Hold the phone near the guitar body, pick firmly and use a quiet room. If the mic struggles, tap "I played it" — it is your practice, be honest!'),
      );
    },
    play(box, done) {
      let score = 0;
      let target = null;
      let hold = 0;
      let listener = null;
      const timerEl = h('b');
      const scoreEl = h('b', '0');
      const prompt = h('div.game-prompt');
      const heard = h('div.muted', { style: { textAlign: 'center', minHeight: '1.4em' } }, 'Listening…');
      const feedback = h('div.feedback');
      const meter = h('div');
      box.append(
        h('div.row.between', h('span', '⏱ ', timerEl), h('span', 'Score ', scoreEl)),
        prompt,
        h('div.level-meter', meter),
        heard,
        feedback,
        h('div.row', { style: { justifyContent: 'center', marginTop: '10px' } }, h('button.btn', { type: 'button', onclick: () => hit(true) }, '✓ I played it'), h('button.btn.ghost', { type: 'button', onclick: next }, 'Skip')),
      );
      function next() {
        let n;
        do n = pickOne(NATURALS);
        while (target && n === target.name);
        const s = 1 + Math.floor(Math.random() * 6);
        target = { name: n, pc: pc(n), s };
        hold = 0;
        prompt.innerHTML = '';
        prompt.append('Play ', h('span.n', prettyNote(n)), ...(withString ? [h('div', h('small.muted', `on the ${STR[s]} string`))] : []));
      }
      function hit(self) {
        score++;
        scoreEl.textContent = String(score);
        feedback.textContent = self ? '✓ (self-checked)' : '✓ Heard it!';
        feedback.className = 'feedback good';
        next();
      }
      next();
      if (micSupported()) {
        listener = new PitchListener({
          sensitivity: store.settings().micSensitivity,
          onLevel: (l) => (meter.style.width = Math.min(100, l * 2500) + '%'),
          onPitch: ({ midi }) => {
            heard.textContent = `Heard ${prettyNote(noteName(midi))}`;
            if (midi % 12 === target.pc) {
              hold++;
              if (hold >= 2) hit(false);
            } else hold = 0;
          },
        });
        listener.start().catch(() => {
          heard.textContent = 'Mic unavailable — use "I played it".';
          toast('Microphone permission blocked');
        });
      } else heard.textContent = 'Mic unavailable — use "I played it".';
      const stop = countdown(60, (r) => (timerEl.textContent = `${Math.ceil(r)}s`), () => done(score));
      return () => {
        stop();
        if (listener) listener.stop();
      };
    },
  });
}
