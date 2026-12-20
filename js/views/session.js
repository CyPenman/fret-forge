import { h, clear, fmtTime, fmtMinutes, handChip, celebrate, toast, keepAwake, progressBar, confirmDialog, mdEl } from '../lib/ui.js';
import * as store from '../lib/store.js';
import { buildSession } from '../lib/session.js';
import { improvSteps } from '../content/improv.js';
import { neighbourMove } from '../lib/drills.js';
import { chordTones, INTERVAL_SHORT, SCALES, prettyNote } from '../lib/theory.js';
import { active, setActiveSession, blockElapsed, blockRemaining } from '../lib/active.js';
import { exerciseCard } from './components.js';
import { mountGame } from '../games/index.js';
import { chime } from '../lib/audio.js';

function newSession() {
  const minutes = store.settings().sessionMinutes || 20;
  return {
    blocks: buildSession(minutes),
    idx: 0,
    elapsed: 0,
    running: true,
    runStart: Date.now(),
    startedAt: Date.now(),
    xpStart: store.state.xp,
    log: [],
    chimed: false,
    minutes,
  };
}

export function render(root) {
  if (!active.session) setActiveSession(newSession());
  const s = active.session;
  if (store.settings().keepAwake) keepAwake(true);
  let current = null;
  let tick = null;

  function logBlock() {
    const b = s.blocks[s.idx];
    const secs = blockElapsed(s);
    const min = Math.round((secs / 60) * 10) / 10;
    if (min >= 0.2) store.logPractice(min, b.hand === 'theory' ? 'theory' : b.hand);
    // count the block as practised even if the tab was never played, so tomorrow's plan rotates
    if (b.exId && min >= 0.5) store.touchExercise(b.exId);
    s.log.push({ slot: b.slot, title: b.title, hand: b.hand, minutes: min, exId: b.exId, gameId: b.gameId });
    if (b.songId) {
      const song = store.getSong(b.songId);
      if (song) {
        song.lastPracticed = Date.now();
        song.minutes = (song.minutes || 0) + min;
        store.upsertSong(song);
      }
    }
  }

  function next() {
    if (current) current.destroy();
    logBlock();
    s.idx++;
    s.elapsed = 0;
    s.runStart = Date.now();
    s.running = true;
    s.chimed = false;
    setActiveSession(s);
    if (s.idx >= s.blocks.length) finish();
    else draw();
  }

  function finish() {
    clearInterval(tick);
    const total = s.log.reduce((a, x) => a + x.minutes, 0);
    store.recordSession({ minutes: Math.round(total * 10) / 10, blocks: s.log.length, planned: s.minutes });
    if (total >= s.minutes * 0.8) store.addXp(30, 'session complete');
    const xp = store.state.xp - s.xpStart;
    const st = store.streakInfo();
    setActiveSession(null);
    keepAwake(false);
    clear(root);
    const per = { pick: 0, fret: 0, both: 0, theory: 0 };
    s.log.forEach((x) => (per[x.hand] = (per[x.hand] || 0) + x.minutes));
    root.appendChild(
      h('div.card.hero', { style: { textAlign: 'center' } },
        h('div.big-emoji', '🤘'),
        h('h1', 'Session complete'),
        h('div.grid3', { style: { margin: '14px 0' } },
          h('div.stat-box', h('div.big-stat', fmtMinutes(total)), h('div.stat-label', 'Practised')),
          h('div.stat-box', h('div.big-stat', '+' + xp), h('div.stat-label', 'XP')),
          h('div.stat-box', h('div.big-stat', '🔥' + st.current), h('div.stat-label', 'Streak')),
        ),
        h('p.muted', `✊ Picking ${per.pick.toFixed(1)}m · 🖐 Fretting ${per.fret.toFixed(1)}m · 🤘 Both ${per.both.toFixed(1)}m · 🧠 ${per.theory.toFixed(1)}m`),
        h('div.row', { style: { justifyContent: 'center' } }, h('a.btn.primary', { href: '#/' }, 'Home'), h('a.btn', { href: '#/me' }, 'See progress')),
      ),
    );
  }

  function draw() {
    clear(root);
    const b = s.blocks[s.idx];
    if (!b) return finish();
    const dots = h('div.steps-dots', s.blocks.map((x, i) => h('span' + (i < s.idx ? '.done' : i === s.idx ? '.cur' : ''))));
    const timerEl = h('div.timer');
    const pauseBtn = h('button.btn', {
      type: 'button',
      onclick: () => {
        if (s.running) {
          s.elapsed = blockElapsed(s);
          s.running = false;
        } else {
          s.running = true;
          s.runStart = Date.now();
        }
        upd();
        setActiveSession(s);
      },
    });
    const isLast = s.idx === s.blocks.length - 1;
    const nextBtn = h('button.btn.primary', { type: 'button', onclick: next }, isLast ? 'Finish ✓' : 'Next ›');
    function upd() {
      const rem = blockRemaining(s);
      timerEl.textContent = rem >= 0 ? fmtTime(rem) : '+' + fmtTime(-rem);
      timerEl.classList.toggle('over', rem < 0);
      pauseBtn.textContent = s.running ? '⏸ Pause' : '▶ Resume';
      if (rem <= 0 && !s.chimed) {
        s.chimed = true;
        chime();
        toast(isLast ? 'Time! Finish when you are ready.' : 'Time! Move on when you are ready.');
      }
    }
    root.appendChild(h('div.row.between', h('div.muted', `Block ${s.idx + 1} of ${s.blocks.length}`), h('button.btn.ghost.sm', {
      type: 'button',
      onclick: async () => {
        if (await confirmDialog('End the session now? Time so far is saved.', 'End session')) {
          if (current) current.destroy();
          logBlock();
          s.idx = s.blocks.length;
          finish();
        }
      },
    }, 'End session')));
    root.appendChild(dots);
    root.appendChild(
      h('div.card', { style: { marginTop: '10px' } },
        h('div.row.between', h('div', h('div.stat-label', b.label), h('h2', { style: { margin: '2px 0 4px' } }, b.title), handChip(b.hand === 'theory' ? 'both' : b.hand)), h('div', { style: { textAlign: 'right' } }, timerEl, h('small.muted', `${b.minutes} min`))),
        h('div.row', { style: { marginTop: '10px' } }, pauseBtn, h('div.grow'), nextBtn),
      ),
    );
    const content = h('div');
    root.appendChild(content);
    if (b.kind === 'exercise') {
      current = exerciseCard(b.ex || b.exId, { inSession: true, titleLink: false });
      content.appendChild(current.el);
      content.appendChild(h('p.muted', { style: { fontSize: '0.85rem' } }, 'Start slow. When it is clean three times in a row, nudge the tempo up and log it. Use 📈 Speed up to let the app raise the tempo every loop.'));
      const d = b.ex && b.ex.drill;
      if (d && b.improv) {
        // one improvising rule per day, using the same key and box as the drill
        const steps = improvSteps(d.scale, { chordTones: chordTones(d.scale).map((x) => INTERVAL_SHORT[x]).join(', '), position: `box ${d.pos + 1}`, move: neighbourMove(d.key, d.scale, d.sys || 'box', d.pos) });
        const st = steps[Math.floor(Date.now() / 86400000) % steps.length];
        content.appendChild(
          h('div.card',
            h('div.stat-label', '🎤 Then improvise (last couple of minutes)'),
            h('h3', { style: { margin: '2px 0 6px' } }, `${st.title} · ${prettyNote(d.key)} ${SCALES[d.scale].name}`),
            mdEl('p', st.text),
            h('div.row',
              h('a.btn.sm.primary', { href: `#/tool/jam?key=${encodeURIComponent(d.key)}` }, '🥁 Jam Room'),
              h('a.btn.sm', { href: `#/tool/scales?key=${encodeURIComponent(d.key)}&scale=${d.scale}&pos=${d.pos}` }, '🗺 See the shape'),
            ),
            h('p.muted', { style: { fontSize: '0.8rem', marginTop: '8px' } }, 'The session timer keeps running while you jam — tap the orange bar to come back.'),
          ),
        );
      }
    } else if (b.kind === 'game') {
      const box = h('div.card');
      content.appendChild(box);
      current = mountGame(box, b.gameId, { embedded: true });
    } else if (b.kind === 'song') {
      const song = store.getSong(b.songId);
      const nextSec = song && song.sections.find((x) => (x.status || 0) < 3);
      content.appendChild(
        h('div.card',
          h('h3', song ? song.title : 'Song'),
          song ? h('p.muted', song.artist || '') : null,
          song ? progressBar(store.songProgress(song)) : null,
          nextSec ? h('p', { style: { marginTop: '10px' } }, 'Focus on: ', h('b', nextSec.name)) : h('p', { style: { marginTop: '10px' } }, 'Play it through from start to finish.'),
          h('a.btn.primary.block', { href: `#/song/${b.songId}` }, 'Open the tab'),
          h('p.muted', { style: { fontSize: '0.82rem', marginTop: '8px' } }, 'The session timer keeps running — tap the orange bar to come back.'),
        ),
      );
      current = { destroy() {} };
    }
    upd();
    clearInterval(tick);
    tick = setInterval(upd, 500);
  }

  draw();
  return () => {
    clearInterval(tick);
    if (current) current.destroy();
    keepAwake(false);
  };
}
