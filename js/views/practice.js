import { h, handChip } from '../lib/ui.js';
import * as store from '../lib/store.js';
import { EXERCISES, CAT_LABEL } from '../content/exercises.js';
import { availableExercises, GAMES } from '../lib/session.js';

export function render(root) {
  root.appendChild(h('h1', 'Practice'));
  root.appendChild(h('a.btn.primary.lg.block', { href: '#/session' }, '▶ Guided session'));

  root.appendChild(h('div.section-title', 'Tools'));
  const tools = [
    ['#/tool/tuner', '🎚', 'Tuner', 'Mic tuner + reference tones'],
    ['#/tool/metronome', '⏱', 'Speed Trainer', 'Metronome with auto tempo ramp'],
    ['#/tool/jam', '🥁', 'Jam Room', 'Backing loops in any key'],
    ['#/tool/scales', '🗺', 'Scale Explorer', 'Every scale broken down, across the neck'],
    ['#/theory', '📖', 'Theory Guide', 'Every term explained, with sounds'],
  ];
  root.appendChild(h('div.tool-grid', tools.map(([href, ico, t, d]) => h('a.tool', { href }, h('span.ico', ico), h('b', t), h('small.muted', d)))));

  root.appendChild(h('div.section-title', 'Games · fretboard & ears'));
  for (const g of GAMES) {
    const rec = store.state.games[g.id];
    root.appendChild(h('a.list-item', { href: `#/game/${g.id}` }, h('span.ico', g.icon), h('div.grow', h('b', g.title), h('div.meta', g.desc)), rec ? h('span.chip', `Best ${rec.best}`) : null, h('span.go', '›')));
  }

  const avail = new Set(availableExercises().map((e) => e.id));
  const all = store.settings().unlockAll;
  root.appendChild(h('div.section-title', 'Exercise library'));
  root.appendChild(h('p.muted', { style: { fontSize: '0.85rem' } }, 'Exercises unlock as you reach them on the learning path.'));
  for (const cat of Object.keys(CAT_LABEL)) {
    const list = EXERCISES.filter((e) => e.cat === cat);
    root.appendChild(h('h3', { style: { margin: '14px 2px 8px' } }, CAT_LABEL[cat]));
    for (const e of list) {
      const open = all || avail.has(e.id);
      const r = store.exRec(e.id);
      root.appendChild(
        h(open ? 'a.list-item' : 'div.list-item.locked', open ? { href: `#/exercise/${e.id}` } : {},
          h('span.ico', open ? '🎼' : '🔒'),
          h('div.grow', h('b', e.title), h('div.meta', e.style || `Target ${e.bpm[1]} BPM`)),
          r.bestBpm ? h('span.chip.ok', `${r.bestBpm} BPM`) : handChip(e.hand),
        ),
      );
    }
  }
}
