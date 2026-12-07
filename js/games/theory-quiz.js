import { h } from '../lib/ui.js';
import { NATURALS, SHARPS, noteName, pc, midiAt, INTERVAL_NAMES, chordNotes, relativeMajor, relativeMinor, scalePcs, prettyNote, useFlats, SCALES, INTERVAL_SHORT } from '../lib/theory.js';
import { shell, pickOne, shuffle, rnd } from './common.js';

const STR = { 1: 'high e', 2: 'B', 3: 'G', 4: 'D', 5: 'A', 6: 'low E' };
const MINOR_KEYS = ['A', 'E', 'B', 'D', 'G', 'C', 'F#'];
const MAJOR_KEYS = ['C', 'G', 'D', 'A', 'E', 'F', 'Bb'];

const ord = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');

function opts(correct, pool, n = 4) {
  const others = shuffle([...new Set(pool.filter((x) => x !== correct))]).slice(0, n - 1);
  const all = shuffle([correct, ...others]);
  return { options: all, answer: all.indexOf(correct) };
}

const STATIC = [
  { q: 'Which note is added to the minor pentatonic to make the blues scale?', a: 'The ♭5', pool: ['The ♭5', 'The 2nd', 'The major 7th', 'The ♭6'] },
  { q: 'Which mode is natural minor with a ♭2?', a: 'Phrygian', pool: ['Phrygian', 'Dorian', 'Lydian', 'Mixolydian'] },
  { q: 'Which mode is natural minor with a raised (major) 6th?', a: 'Dorian', pool: ['Dorian', 'Phrygian', 'Locrian', 'Aeolian'] },
  { q: 'Harmonic minor raises which note of the natural minor scale?', a: 'The 7th', pool: ['The 7th', 'The 3rd', 'The 6th', 'The 2nd'] },
  { q: 'A power chord contains which notes of the scale?', a: 'Root and 5th', pool: ['Root and 5th', 'Root and 3rd', 'Root, 3rd and 5th', '3rd and 7th'] },
  { q: 'What makes a chord minor rather than major?', a: 'A minor (♭) 3rd', pool: ['A minor (♭) 3rd', 'A ♭5', 'A ♭7', 'No 5th'] },
  { q: 'How many notes are in a pentatonic scale?', a: '5', pool: ['5', '6', '7', '8'] },
  { q: 'Which pair of strings is tuned a major 3rd apart (not a 4th)?', a: 'G and B', pool: ['G and B', 'A and D', 'D and G', 'B and high e'] },
  { q: 'Which interval is often called "the devil in music"?', a: 'Tritone (♭5)', pool: ['Tritone (♭5)', 'Perfect 5th', 'Minor 2nd', 'Octave'] },
  { q: 'The chords in a minor key run i – ii° – ♭III – iv – v – ? – ?', a: '♭VI – ♭VII', pool: ['♭VI – ♭VII', 'VI – vii°', 'IV – V', 'vi – vii'] },
  { q: 'Phrygian dominant differs from Phrygian by having a…', a: 'Major 3rd', pool: ['Major 3rd', 'Major 7th', 'Major 2nd', 'Perfect 4th'] },
  { q: 'At which fret do the note names repeat an octave higher?', a: '12th', pool: ['12th', '7th', '5th', '24th'] },
];

function generate() {
  const kind = rnd(7);
  if (kind === 0) {
    const s = 1 + rnd(6);
    const f = rnd(13);
    const m = midiAt(s, f);
    const name = noteName(m);
    return { q: `What note is the **${f === 0 ? 'open' : `${ord(f)}-fret`}** ${STR[s]} string?`, ...opts(prettyNote(name), SHARPS.map(prettyNote)) };
  }
  if (kind === 1) {
    const root = pickOne(NATURALS);
    const type = pickOne(['', 'm', '5']);
    const label = type === '' ? 'major' : type === 'm' ? 'minor' : 'power chord (5)';
    const correct = chordNotes(root, type).map(prettyNote).join(' – ');
    const alt = [chordNotes(root, type === '' ? 'm' : '').map(prettyNote).join(' – '), chordNotes(root, 'sus4').map(prettyNote).join(' – '), chordNotes(root, 'dim').map(prettyNote).join(' – '), chordNotes(root, '').map(prettyNote).join(' – ')];
    return { q: `Which notes make **${root} ${label}**?`, ...opts(correct, alt) };
  }
  if (kind === 2) {
    if (Math.random() < 0.5) {
      const k = pickOne(MINOR_KEYS);
      return { q: `What is the relative major of **${prettyNote(k)} minor**?`, ...opts(prettyNote(relativeMajor(k)) + ' major', MAJOR_KEYS.map((x) => prettyNote(x) + ' major')) };
    }
    const k = pickOne(MAJOR_KEYS);
    return { q: `What is the relative minor of **${prettyNote(k)} major**?`, ...opts(prettyNote(relativeMinor(k)) + ' minor', MINOR_KEYS.map((x) => prettyNote(x) + ' minor')) };
  }
  if (kind === 3) {
    const i = 1 + rnd(12);
    return { q: `How many frets (half steps) is a **${INTERVAL_NAMES[i].toLowerCase()}**?`, ...opts(String(i), Array.from({ length: 12 }, (_, k) => String(k + 1))) };
  }
  if (kind === 4) {
    const i = 1 + rnd(12);
    return { q: `Which interval is **${i} fret${i > 1 ? 's' : ''}**?`, ...opts(INTERVAL_NAMES[i], INTERVAL_NAMES.slice(1)) };
  }
  if (kind === 5) {
    const key = pickOne(['A', 'E', 'D', 'G', 'B', 'C']);
    const scale = pickOne(['minorPent', 'minor']);
    const steps = SCALES[scale].steps;
    const idx = 1 + rnd(steps.length - 1);
    const flats = useFlats(key, scale);
    const correct = prettyNote(noteName(pc(key) + steps[idx], flats));
    return { q: `In **${key} ${SCALES[scale].name.toLowerCase()}**, which note is the **${INTERVAL_SHORT[steps[idx]]}**?`, ...opts(correct, SHARPS.map((n, i) => prettyNote(noteName(i, flats)))) };
  }
  const st = pickOne(STATIC);
  return { q: st.q, ...opts(st.a, st.pool) };
}

export function mount(el, opts2 = {}) {
  return shell(el, {
    id: 'theory-quiz',
    icon: '🧠',
    title: 'Theory Quiz',
    learn: [['root', 'root'], ['interval', 'intervals'], ['key', 'keys'], ['roman-numerals', 'chord numbers']],
    desc: 'Ten quick questions on the fretboard, chords, keys and scales.',
    embedded: opts2.embedded,
    maxScore: 10,
    xp: (s) => s * 3,
    play(box, done) {
      let round = 0;
      let score = 0;
      let alive = true;
      const head = h('div.row.between');
      const qEl = h('div.game-prompt', { style: { fontSize: '1.15rem' } });
      const answers = h('div');
      const feedback = h('div.feedback');
      box.append(head, qEl, answers, feedback);
      const seen = new Set();
      function next() {
        if (!alive) return;
        if (round >= 10) return done(score);
        round++;
        head.innerHTML = '';
        head.append(h('span', `Question ${round}/10`), h('span', `Score ${score}`));
        let q;
        let tries = 0;
        do {
          q = generate();
          tries++;
        } while (seen.has(q.q) && tries < 20);
        seen.add(q.q);
        qEl.innerHTML = q.q.replace(/\*\*(.+?)\*\*/g, '<span style="color:var(--accent-2)">$1</span>');
        answers.innerHTML = '';
        feedback.textContent = '';
        let answered = false;
        q.options.forEach((o, i) =>
          answers.appendChild(
            h('button.btn.quiz-opt', {
              type: 'button',
              onclick: (e) => {
                if (answered) return;
                answered = true;
                answers.children[q.answer].classList.add('right');
                if (i === q.answer) {
                  score++;
                  feedback.textContent = '✓';
                  feedback.className = 'feedback good';
                } else {
                  e.currentTarget.classList.add('wrong');
                  feedback.textContent = 'Not quite';
                  feedback.className = 'feedback bad';
                }
                setTimeout(next, i === q.answer ? 800 : 1800);
              },
            }, o),
          ),
        );
      }
      next();
      return () => {
        alive = false;
      };
    },
  });
}

export { generate };
