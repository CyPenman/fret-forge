import { h, progressBar } from '../lib/ui.js';
import * as store from '../lib/store.js';
import { UNITS, lessonsInUnit } from '../content/lessons.js';
import { unitUnlocked, lessonUnlocked, unitProgress } from '../lib/session.js';

export function render(root) {
  root.appendChild(h('h1', 'Learning path'));
  root.appendChild(h('p.muted', 'Eight units that rebuild your riffing and explain the theory behind it from zero. Units unlock as you go (or turn on "Unlock everything" in Settings).'));
  const done = Object.values(store.state.lessons).filter((l) => l.done).length;
  const total = UNITS.reduce((a, u) => a + lessonsInUnit(u.id).length, 0);
  root.appendChild(h('a.list-item.card-link', { href: '#/theory' }, h('span.ico', '📖'), h('div.grow', h('b', 'Theory Guide'), h('div.meta', 'Every term explained in plain English — root, intervals, scales, keys, rhythm — with sounds and diagrams.')), h('span.go', '›')));
  root.appendChild(h('div.card.tight', h('div.row.between', h('b', `${done} / ${total} lessons`), h('span.muted', `${Math.round((done / total) * 100)}%`)), progressBar(done / total)));

  for (const u of UNITS) {
    const unlocked = unitUnlocked(u);
    const prog = unitProgress(u);
    const lessons = lessonsInUnit(u.id);
    const req = u.requires && UNITS.find((x) => x.id === u.requires);
    const card = h('div.card' + (unlocked ? '' : '.locked'), { style: unlocked ? null : { opacity: 0.6 } },
      h('div.row.nowrap', h('span', { style: { fontSize: '1.8rem' } }, u.icon), h('div.grow', h('h2', { style: { margin: 0 } }, u.title), h('div.muted', { style: { fontSize: '0.85rem' } }, u.desc))),
      h('div', { style: { margin: '10px 0 6px' } }, progressBar(prog, 'thin')),
    );
    if (!unlocked) card.appendChild(h('p.muted', { style: { margin: '6px 0 0', fontSize: '0.85rem' } }, `🔒 Complete 2 lessons in "${req.title}" to unlock.`));
    else {
      for (const l of lessons) {
        const isDone = store.lessonDone(l.id);
        const open = lessonUnlocked(l);
        card.appendChild(
          h(open ? 'a.list-item' + (isDone ? '.done' : '') : 'div.list-item.locked', open ? { href: `#/lesson/${l.id}` } : {},
            h('span.ico', isDone ? '✔' : open ? '▶' : '🔒'),
            h('div.grow', h('b', l.title), h('div.meta', l.summary)),
            open ? h('span.go', '›') : null,
          ),
        );
      }
    }
    root.appendChild(card);
  }
}
