import { h, handChip } from '../lib/ui.js';
import * as store from '../lib/store.js';
import { EXERCISES, CAT_LABEL } from '../content/exercises.js';
import { availableExercises, GAMES, unlockedUnits, seeded } from '../lib/session.js';
import { scaleWorkout } from '../content/daily.js';
import { DRILLS } from '../lib/drills.js';
import { today } from '../lib/store.js';

export function render(root) {
  root.appendChild(h('h1', 'Practice'));
  root.appendChild(h('a.btn.primary.lg.block', { href: '#/session' }, '▶ Guided session'));

  // A different scale, key, box and pattern every day, opened in the Scale Explorer.
  const swEx = scaleWorkout(seeded('scales:' + today()), unlockedUnits());
  const sw = swEx.drill;
  root.appendChild(
    h('a.list-item', { href: `#/tool/scales?key=${encodeURIComponent(sw.key)}&scale=${sw.scale}&pos=${sw.pos}&drill=${sw.type}`, style: { marginTop: '10px' } },
      h('span.ico', '🎲'),
      h('div.grow', h('b', "Today's scale workout"), h('div.meta', `${DRILLS[sw.type].title} in ${swEx.style.replace(/^\S+ /, '')}, then improvise with it`)),
      h('span.go', '›'),
    ),
  );

  root.appendChild(h('div.section-title', 'Tools'));
  const tools = [
    ['#/tool/tuner', '🎚', 'Tuner', 'Mic tuner + reference tones'],
    ['#/tool/metronome', '⏱', 'Speed Trainer', 'Metronome with auto tempo ramp'],
    ['#/tool/jam', '🥁', 'Jam Room', 'Backing loops in any key'],
    ['#/tool/scales', '🗺', 'Scale Explorer', 'Every scale broken down, across the neck'],
    ['#/tool/riffs', '🤘', 'Song Riffs', 'Riffs, licks & solos from your bands, part by part'],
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
