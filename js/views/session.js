import { h, clear, fmtTime, fmtMinutes, handChip, celebrate, toast, keepAwake, progressBar, confirmDialog, mdEl, md } from '../lib/ui.js';
import * as store from '../lib/store.js';
import { buildSession, sameShape } from '../lib/session.js';
import { loadPack, cachedPack } from '../content/riffs.js';
import { improvSteps } from '../content/improv.js';
import { neighbourMove } from '../lib/drills.js';
import { chordTones, INTERVAL_SHORT, SCALES, prettyNote, TUNINGS } from '../lib/theory.js';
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

export async function render(root) {
  if (!active.session) {
    await loadPack(); // so today's plan can include a Song Riffs part, as the Home preview showed
    if (!active.session) setActiveSession(newSession());
  }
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
      content.appendChild(h('p.muted', { style: { fontSize: '0.85rem' } }, 'Start slow. When it is clean three times in a row, nudge the tempo up and log it. Use 📈 Speed up to let the app raise the tempo as you go, and ✂ Bars to loop a bar you keep fumbling.'));
      if (b.riff) content.appendChild(riffCard(b));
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

/** Song Riffs block: tuning, how to play the part, and the way to its song page (core move, band tips). */
function riffCard(b) {
  const pack = cachedPack();
  const song = pack && pack.songs.find((x) => x.id === b.riff.songId);
  const sec = song && song.sections.find((x) => x.id === b.riff.partId);
  const mine = store.settings().tuning || 'std';
  const t = b.riff.tuning;
  let tuning = null;
  if (t !== mine) {
    tuning = sameShape(t, mine)
      ? `🎚 Recorded in ${TUNINGS[t].name}. It uses the same frets in your ${TUNINGS[mine].name}, so no need to retune (the player sounds in ${TUNINGS[t].name}).`
      : `🎚 This part is in ${TUNINGS[t].name}: retune before you start (the 🎚 Tuner has it).`;
  }
  return h('div.card',
    h('div.stat-label', '🤘 From your riff pack'),
    tuning ? h('div.tip', tuning) : null,
    sec && sec.steps && sec.steps.length ? h('details', h('summary', h('b', '🖐 How to play it')), h('ol.improv-steps', sec.steps.map((x) => h('li', { html: md(x) })))) : null,
    sec && sec.core ? mdEl('p.muted', sec.core.title ? `Struggling? Drill its core move, **${sec.core.title}**, on the song page first.` : 'Struggling? Drill its core move on its own on the song page first.') : null,
    h('a.btn.primary.block', { href: `#/tool/riffs?song=${encodeURIComponent(b.riff.songId)}&part=${encodeURIComponent(b.riff.partId)}` }, '🤘 Open the song page'),
    h('p.muted', { style: { fontSize: '0.8rem', marginTop: '8px' } }, 'The session timer keeps running — tap the orange bar to come back.'),
  );
}
