import { h, progressBar, fmtMinutes, sparkline } from '../lib/ui.js';
import * as store from '../lib/store.js';
import { BADGES } from '../content/badges.js';
import { EX_BY_ID } from '../content/exercises.js';
import { LESSONS } from '../content/lessons.js';

export function render(root) {
  const lv = store.levelInfo();
  const st = store.streakInfo();
  root.appendChild(h('div.row.between', h('h1', { style: { margin: 0 } }, 'Progress'), h('a.btn.sm', { href: '#/settings' }, '⚙ Settings')));

  root.appendChild(
    h('div.card.hero', { style: { marginTop: '10px' } },
      h('div.row.between', h('div', h('div.stat-label', 'Level ' + lv.level), h('div.level-title', { style: { fontSize: '1.5rem' } }, lv.title)), h('div.big-stat', '⭐' + lv.level)),
      h('div', { style: { margin: '10px 0 4px' } }, progressBar(lv.frac)),
      h('small.muted', `${lv.into} / ${lv.need} XP to level ${lv.level + 1} · ${store.state.xp} XP total`),
    ),
  );

  const lessonsDone = LESSONS.filter((l) => store.lessonDone(l.id)).length;
  root.appendChild(
    h('div.grid2',
      h('div.stat-box', h('div.big-stat', '🔥 ' + st.current), h('div.stat-label', `Streak · best ${st.best}`)),
      h('div.stat-box', h('div.big-stat', '🧊 ' + st.freezes), h('div.stat-label', 'Streak freezes')),
      h('div.stat-box', h('div.big-stat', fmtMinutes(store.totalMinutes())), h('div.stat-label', 'Total practice')),
      h('div.stat-box', h('div.big-stat', `${lessonsDone}/${LESSONS.length}`), h('div.stat-label', 'Lessons')),
    ),
  );
  root.appendChild(h('p.muted', { style: { fontSize: '0.82rem', marginTop: '8px' } }, 'Streak freezes: earn one every 7 days in a row (max 2). Each covers a missed day automatically.'));

  // heatmap: last 16 weeks
  root.appendChild(h('div.section-title', 'Practice calendar'));
  const heat = h('div.heat');
  const t = store.today();
  const dow = (new Date(t + 'T12:00:00').getDay() + 6) % 7;
  const start = store.addDays(t, -(15 * 7 + dow));
  for (let k = 0; k < 16 * 7; k++) {
    const key = store.addDays(start, k);
    const future = k > 15 * 7 + dow;
    const d = store.state.days[key];
    const m = d ? d.min : 0;
    const lvl = future || m === 0 ? '' : m < 10 ? '.l1' : m < 20 ? '.l2' : m < 40 ? '.l3' : '.l4';
    heat.appendChild(h('div' + lvl, { title: `${key}: ${Math.round(m)} min`, style: future ? { visibility: 'hidden' } : null }));
  }
  root.appendChild(h('div.card.tight', heat, h('small.muted', 'Each square is a day (Mon–Sun columns). Brighter = longer practice.')));

  // hand balance
  root.appendChild(h('div.section-title', 'Hand balance'));
  const balRow = (label, n) => {
    const b = store.handBalance(n);
    const p = Math.round(b.pickFrac * 100);
    return h('div', { style: { marginBottom: '10px' } },
      h('div.row.between', h('small', label), h('small.muted', b.total ? `✊ ${Math.round(b.pick)}m · 🖐 ${Math.round(b.fret)}m` : 'no data')),
      h('div.balance', h('div.p', { style: { width: (b.total ? p : 50) + '%' } }), h('div.f', { style: { width: (b.total ? 100 - p : 50) + '%' } })),
    );
  };
  root.appendChild(h('div.card.tight', balRow('Last 7 days', 7), balRow('Last 30 days', 30), h('small.muted', 'Blue = picking hand · amber = fretting hand. "Both hands" time counts half to each.')));

  // tempo records
  const recs = Object.entries(store.state.exercises)
    .filter(([id, r]) => r.bestBpm && EX_BY_ID[id])
    .sort((a, b) => b[1].lastAt - a[1].lastAt);
  root.appendChild(h('div.section-title', 'Tempo records'));
  if (!recs.length) root.appendChild(h('p.muted', 'Log a clean tempo on any exercise ("✓ Played it clean") to start tracking your speed.'));
  for (const [id, r] of recs) {
    const ex = EX_BY_ID[id];
    root.appendChild(
      h('a.list-item', { href: `#/exercise/${id}` },
        h('div.grow', h('b', ex.title), h('div.meta', `Goal ${ex.bpm[1]} BPM`), progressBar(Math.min(1, r.bestBpm / ex.bpm[1]), 'thin')),
        sparkline(r.history.map((x) => x.bpm), 70, 24),
        h('span.chip.ok', `${r.bestBpm}`),
      ),
    );
  }

  // badges
  const earned = BADGES.filter((b) => store.state.badges[b.id]).length;
  root.appendChild(h('div.section-title', `Badges · ${earned}/${BADGES.length}`));
  root.appendChild(h('div.badge-grid', BADGES.map((b) => h('div.badge' + (store.state.badges[b.id] ? '' : '.locked'), h('span.e', b.icon), h('b', b.name), h('span.muted', b.desc)))));
}
