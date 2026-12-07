import { h } from '../lib/ui.js';
import * as store from '../lib/store.js';
import { EX_BY_ID, CAT_LABEL } from '../content/exercises.js';
import { LESSONS, lessonExercises } from '../content/lessons.js';
import { exerciseCard, scaleDiagram } from './components.js';
import { exerciseUnlocked } from '../lib/session.js';

export function render(root, { params }) {
  const ex = EX_BY_ID[params[0]];
  if (!ex) {
    root.appendChild(h('div.empty', h('span.e', '🤷'), 'Exercise not found.'));
    return;
  }
  root.appendChild(h('a.muted', { href: '#/practice', style: { textDecoration: 'none' } }, '‹ Practice'));
  root.appendChild(h('div.stat-label', { style: { marginTop: '8px' } }, CAT_LABEL[ex.cat]));
  if (!exerciseUnlocked(ex.id)) root.appendChild(h('div.tip', '🔒 This one is from a lesson you have not reached yet — have a go anyway!'));
  const card = exerciseCard(ex);
  root.appendChild(card.el);
  if (ex.scale) root.appendChild(h('div.card.tight', scaleDiagram({ ...ex.scale, label: 'interval', caption: 'Tap a note to hear it' })));
  const lesson = LESSONS.find((l) => lessonExercises(l).includes(ex.id));
  if (lesson) root.appendChild(h('a.list-item', { href: `#/lesson/${lesson.id}` }, h('span.ico', '📖'), h('div.grow', h('b', 'From the lesson'), h('div.meta', lesson.title)), h('span.go', '›')));
  const r = store.exRec(ex.id);
  if (r.history && r.history.length) {
    const hist = h('div.card.tight', h('h3', 'Tempo history'));
    [...r.history].reverse().slice(0, 10).forEach((x) => hist.appendChild(h('div.row.between', h('span.muted', x.d), h('b', `${x.bpm} BPM`))));
    root.appendChild(hist);
  }
  return () => card.destroy();
}
