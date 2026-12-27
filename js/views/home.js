import { h, progressBar, HAND_ICON } from '../lib/ui.js';
import * as store from '../lib/store.js';
import { buildSession, SESSION_LENGTHS, nextLessons, dailyChallenge, reshuffleSession } from '../lib/session.js';
import { UNITS } from '../content/lessons.js';
import { active } from '../lib/active.js';
import { loadPack } from '../content/riffs.js';

function greeting() {
  const hr = new Date().getHours();
  const part = hr < 5 ? 'Late night riffs' : hr < 12 ? 'Morning' : hr < 18 ? 'Afternoon' : 'Evening';
  const n = store.settings().name;
  return n ? `${part}, ${n}` : part;
}

export async function render(root) {
  await loadPack(); // so the plan below can include a part from your riff pack
  const st = store.streakInfo();
  const s = store.settings();
  let mins = s.sessionMinutes || 20;

  root.appendChild(h('h1', greeting()));
  let msg;
  if (st.doneToday) msg = `🔥 ${st.current}-day streak — today\'s done. Legend.`;
  else if (st.atRisk) msg = `🔥 Practise today to keep your ${st.current}-day streak alive${st.frozen ? ' (a streak freeze will cover the gap)' : ''}.`;
  else if (st.lost && st.best) msg = `New streak starts today. Your best is ${st.best} days — go beat it.`;
  else msg = 'Pick up the guitar — even 10 minutes counts.';
  root.appendChild(h('p.muted', msg));

  // --- session card
  const preview = h('div.block-list');
  const startBtn = h('a.btn.primary.lg.block', { href: '#/session' }, active.session ? '▶ Resume session' : '▶ Start session');
  const durRow = h('div.dur-picker');
  const drawPreview = () => {
    preview.innerHTML = '';
    const blocks = buildSession(mins);
    for (const b of blocks) {
      preview.appendChild(h('div.bl', h('span', b.kind === 'game' ? '🧠' : b.kind === 'song' ? '📝' : b.riff ? '🎵' : HAND_ICON[b.hand] || '🎸'), h('span', h('b', b.label), ' · ', h('span.muted', b.title)), h('span.m', `${b.minutes}m`)));
    }
    durRow.querySelectorAll('button').forEach((x) => x.classList.toggle('on', +x.dataset.m === mins));
  };
  SESSION_LENGTHS.forEach((m) =>
    durRow.appendChild(
      h('button', {
        type: 'button',
        'data-m': m,
        onclick: () => {
          mins = m;
          store.setSetting('sessionMinutes', m);
          drawPreview();
        },
      }, String(m), h('small', 'min')),
    ),
  );
  root.appendChild(
    h('div.card.hero',
      h('h2', active.session ? 'Session in progress' : "Today's session"),
      active.session ? h('p.muted', 'Pick up where you left off.') : h('div', h('p.muted', { style: { marginBottom: '4px' } }, 'How long have you got? It is built to balance both hands, and changes every day.'), durRow, preview,
        h('div.row.end', { style: { margin: '-2px 0 8px' } }, h('button.btn.ghost.sm', { type: 'button', onclick: () => { reshuffleSession(); drawPreview(); } }, '🔀 Shuffle'))),
      startBtn,
    ),
  );
  if (!active.session) drawPreview();

  // --- daily challenge
  const ch = dailyChallenge();
  if (ch) {
    root.appendChild(
      h('a.list-item', { href: `#/exercise/${ch.exId}` },
        h('span.ico', ch.done ? '✅' : '🎯'),
        h('div.grow', h('b', 'Daily challenge'), h('div.meta', ch.done ? `Done! ${ch.ex.title} at ${ch.target} BPM` : `Play "${ch.ex.title}" cleanly at ${ch.target} BPM · +40 XP`)),
        h('span.go', '›'),
      ),
    );
  }

  // --- continue learning
  // one playing lesson + one theory lesson, so the theory unit is never buried
  const open = nextLessons();
  const picks = [open.find((l) => l.unit !== 'u0'), open.find((l) => l.unit === 'u0')].filter(Boolean);
  if (picks.length) root.appendChild(h('div.section-title', 'Continue learning'));
  for (const next of picks) {
    const unit = UNITS.find((u) => u.id === next.unit);
    root.appendChild(h('a.list-item', { href: `#/lesson/${next.id}` }, h('span.ico', unit.icon), h('div.grow', h('b', next.title), h('div.meta', `${unit.title} · ${next.summary}`)), h('span.go', '›')));
  }

  // --- hand balance
  const bal = store.handBalance(7);
  const pickPct = Math.round(bal.pickFrac * 100);
  root.appendChild(h('div.section-title', 'Hand balance · last 7 days'));
  root.appendChild(
    h('div.card.tight',
      bal.total
        ? h('div', h('div.balance', h('div.p', { style: { width: pickPct + '%' } }), h('div.f', { style: { width: 100 - pickPct + '%' } })),
          h('div.row.between', { style: { marginTop: '6px', fontSize: '0.85rem' } }, h('span', { style: { color: 'var(--pick)' } }, `✊ Picking ${Math.round(bal.pick)}m`), h('span', { style: { color: 'var(--fret)' } }, `🖐 Fretting ${Math.round(bal.fret)}m`)),
          Math.abs(pickPct - 50) > 10 ? h('p.muted', { style: { margin: '6px 0 0', fontSize: '0.85rem' } }, `Your sessions will lean towards the ${pickPct < 50 ? 'picking' : 'fretting'} hand until it evens out.`) : null)
        : h('p.muted', { style: { margin: 0 } }, 'Practise to see how evenly you train your picking and fretting hands.'),
    ),
  );

  // --- tools
  root.appendChild(h('div.section-title', 'Quick tools'));
  const tools = [
    ['#/tool/tuner', '🎚', 'Tuner', 'Standard, E♭, Drop D, Drop C…'],
    ['#/tool/metronome', '⏱', 'Speed Trainer', 'Metronome that ramps up'],
    ['#/tool/jam', '🥁', 'Jam Room', 'Drum & bass loops to solo over'],
    ['#/tool/scales', '🗺', 'Scale Explorer', 'Any scale, any key, whole neck'],
  ];
  root.appendChild(h('div.tool-grid', tools.map(([href, ico, t, d]) => h('a.tool', { href }, h('span.ico', ico), h('b', t), h('small.muted', d)))));

  // --- songs
  const songs = store.state.songs.filter((x) => x.status !== 'done').slice(0, 3);
  if (songs.length) {
    root.appendChild(h('div.section-title', 'Songs you are learning'));
    for (const sg of songs) {
      root.appendChild(h('a.list-item', { href: `#/song/${sg.id}` }, h('span.ico', '📝'), h('div.grow', h('b', sg.title), h('div.meta', sg.artist || ''), progressBar(store.songProgress(sg), 'thin')), h('span.go', '›')));
    }
  }
}
