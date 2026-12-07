import { h } from '../lib/ui.js';
import * as noteFinder from './note-finder.js';
import * as nameNote from './name-note.js';
import * as intervalEar from './interval-ear.js';
import * as chordEar from './chord-ear.js';
import * as theoryQuiz from './theory-quiz.js';
import * as playNote from './play-note.js';

const GAMES = {
  'note-finder': noteFinder,
  'name-note': nameNote,
  'interval-ear': intervalEar,
  'chord-ear': chordEar,
  'theory-quiz': theoryQuiz,
  'play-note': playNote,
};

export function mountGame(el, id, opts = {}) {
  const g = GAMES[id];
  if (!g) {
    el.appendChild(h('p', 'Unknown game'));
    return { destroy() {} };
  }
  return g.mount(el, opts);
}
