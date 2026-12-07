import { h, toast, term } from '../lib/ui.js';
import * as store from '../lib/store.js';
import { LESSON_BY_ID, UNITS, lessonsInUnit, LESSONS } from '../content/lessons.js';
import { lessonUnlocked } from '../lib/session.js';
import { renderBlocks } from './components.js';
import { TERM_BY_ID, termsIn } from '../content/glossary.js';

export function render(root, { params }) {
  const lesson = LESSON_BY_ID[params[0]];
  if (!lesson) {
    root.appendChild(h('div.empty', h('span.e', '🤷'), 'Lesson not found.'));
    return;
  }
  const unit = UNITS.find((u) => u.id === lesson.unit);
  const ls = lessonsInUnit(unit.id);
  const idx = ls.indexOf(lesson);
  root.appendChild(h('a.muted', { href: '#/learn', style: { textDecoration: 'none' } }, `‹ ${unit.icon} ${unit.title} · Lesson ${idx + 1} of ${ls.length}`));
  root.appendChild(h('h1', { style: { marginTop: '8px' } }, lesson.title));
  root.appendChild(h('p.muted', lesson.summary));
  if (!lessonUnlocked(lesson)) {
    root.appendChild(h('div.tip', '🔒 This lesson is still locked — you can read it, but finish the earlier lessons first for the best path. (Or enable "Unlock everything" in Settings.)'));
  }
  const body = h('div.lesson-body');
  root.appendChild(body);
  const cleanup = renderBlocks(body, lesson.blocks);

  // every glossary word used in this lesson, in one place
  const text = lesson.blocks.map((b) => [b.text, b.q, b.explain, b.caption, ...(b.items || []), ...(b.options || []), ...(b.head || []), ...(b.rows || []).flat()].filter(Boolean).join(' ')).join(' ');
  const words = [...new Set(termsIn(text))].filter((id) => TERM_BY_ID[id]);
  if (words.length) {
    root.appendChild(
      h('div.card.tight', { style: { marginTop: '14px' } },
        h('div.stat-label', '📖 Words in this lesson — tap to revise'),
        h('div.words', { style: { marginTop: '6px' } }, ...words.map((id) => term(id, TERM_BY_ID[id].term))),
      ),
    );
  }

  const doneBtn = h('button.btn.primary.lg.block', { type: 'button' });
  const refresh = () => {
    const d = store.lessonDone(lesson.id);
    doneBtn.textContent = d ? '✔ Completed' : 'Mark lesson complete (+50 XP)';
    doneBtn.disabled = d;
  };
  doneBtn.onclick = () => {
    if (store.completeLesson(lesson.id)) toast('Lesson complete! 🤘');
    refresh();
    nextLink.classList.remove('hidden');
  };
  refresh();
  const gi = LESSONS.indexOf(lesson);
  const nxt = LESSONS[gi + 1];
  const nextLink = h('a.btn.block' + (store.lessonDone(lesson.id) ? '' : '.hidden'), { href: nxt ? `#/lesson/${nxt.id}` : '#/learn', style: { marginTop: '8px' } }, nxt ? `Next: ${nxt.title} ›` : 'Back to the path');
  root.appendChild(h('div', { style: { marginTop: '16px' } }, h('p.muted', { style: { fontSize: '0.85rem' } }, 'Done when you can play the exercises slowly and cleanly — speed comes later in your daily sessions.'), doneBtn, nextLink));
  return cleanup;
}
