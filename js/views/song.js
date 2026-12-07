import { h, clear, seg, toast, modal, confirmDialog, stepper, keepAwake, fmtTime, select, progressBar } from '../lib/ui.js';
import * as store from '../lib/store.js';
import { idbGet, idbDel } from '../lib/db.js';
import { parseTextTab } from '../lib/texttab.js';
import { Sequencer, click } from '../lib/audio.js';

const STATUS_LABELS = ['New', 'Learning', 'Solid', 'Nailed'];

function statusDots(sec, onChange) {
  const wrap = h('span.status-dots');
  const draw = () => {
    wrap.innerHTML = '';
    STATUS_LABELS.forEach((l, i) =>
      wrap.appendChild(h('button' + ((sec.status || 0) === i ? '.on' : ''), { type: 'button', title: l, 'aria-label': `${sec.name}: ${l}`, onclick: () => { sec.status = i; draw(); onChange(); } }, ['○', '◐', '◕', '✓'][i])),
    );
  };
  draw();
  wrap.redraw = draw;
  return wrap;
}

export async function render(root, { params }) {
  const song = store.getSong(params[0]);
  if (!song) {
    root.appendChild(h('div.empty', h('span.e', '🤷'), 'Song not found.'), h('a.btn', { href: '#/tabs' }, 'Back to tabs'));
    return;
  }
  const cleanups = [];
  const saveSong = () => {
    store.upsertSong(song);
    progressWrap.replaceChildren(progressBar(store.songProgress(song)));
    dotsAll.forEach((d) => d.redraw && d.redraw());
  };
  const dotsAll = [];

  root.appendChild(h('a.muted', { href: '#/tabs', style: { textDecoration: 'none' } }, '‹ Tabs'));
  root.appendChild(h('div.row.between', { style: { marginTop: '8px' } }, h('div.grow', h('h1', { style: { margin: 0 } }, song.title), h('div.muted', song.artist || '')), h('button.btn.sm', { type: 'button', onclick: () => editSong(song) }, '✎ Edit')));
  const progressWrap = h('div', { style: { margin: '10px 0' } }, progressBar(store.songProgress(song)));
  root.appendChild(progressWrap);
  root.appendChild(h('div', { style: { marginBottom: '10px' } }, seg([['wish', 'Wishlist'], ['learning', 'Learning'], ['done', 'Can play']], song.status || 'learning', (v) => { song.status = v; saveSong(); if (v === 'done') toast('🏆 Another one in the setlist!'); }, 'full')));

  // ---- practice timer + metronome
  let tStart = null;
  let tInt = null;
  const tEl = h('b', '0:00');
  const tBtn = h('button.btn.primary', { type: 'button', onclick: () => (tStart ? stopTimer() : startTimer()) }, '▶ Practise');
  function startTimer() {
    tStart = Date.now();
    tBtn.textContent = '■ Stop';
    tInt = setInterval(() => (tEl.textContent = fmtTime((Date.now() - tStart) / 1000)), 500);
    if (store.settings().keepAwake) keepAwake(true);
  }
  function stopTimer() {
    clearInterval(tInt);
    const min = (Date.now() - tStart) / 60000;
    tStart = null;
    tBtn.textContent = '▶ Practise';
    keepAwake(false);
    if (min >= 0.5) {
      const m = Math.round(min * 10) / 10;
      store.logPractice(m, 'both');
      song.minutes = (song.minutes || 0) + m;
      song.lastPracticed = Date.now();
      saveSong();
      toast(`Logged ${fmtTime(min * 60)} on ${song.title}`);
    }
  }
  cleanups.push(() => tStart && stopTimer());

  let metBpm = song.bpm || 100;
  let met = null;
  const metBtn = h('button.btn', { type: 'button', onclick: () => (met ? stopMet() : startMet()) }, '🥁 Click');
  const metStep = stepper(metBpm, { min: 30, max: 300, onChange: (v) => (metBpm = v) });
  function startMet() {
    met = new Sequencer({ steps: 4, stepDur: () => 60 / metBpm, onStep: (i, t) => click(t, i === 0) });
    met.start();
    metBtn.classList.add('on');
  }
  function stopMet() {
    if (met) met.stop();
    met = null;
    metBtn.classList.remove('on');
  }
  cleanups.push(stopMet);
  const metLabel = h('div.stat-label');
  const syncBpm = () => {
    metLabel.textContent = song.bpm ? `Metronome · original ${song.bpm} BPM` : 'Metronome';
    if (song.bpm && !met && metBpm === 100 && song.bpm !== 100) {
      metBpm = song.bpm;
      metStep.set(metBpm);
    }
  };
  syncBpm();

  root.appendChild(
    h('div.card.tight',
      h('div.row.between', h('div', h('div.stat-label', 'Practice timer'), tEl), tBtn),
      h('div', { style: { borderTop: '1px solid var(--line)', margin: '10px 0', paddingTop: '10px' } }, h('div.row.between', metLabel, metBtn), metStep),
    ),
  );

  // ---- sections tracker
  const secCard = h('div.card');
  const drawSections = () => {
    clear(secCard);
    secCard.appendChild(h('div.row.between', h('h3', { style: { margin: 0 } }, 'Sections'), h('small.muted', '○ new · ◐ learning · ◕ solid · ✓ nailed')));
    if (!song.sections.length) secCard.appendChild(h('p.muted', 'No sections yet — tap Edit to add some.'));
    for (const sec of song.sections) {
      const d = statusDots(sec, saveSong);
      dotsAll.push(d);
      secCard.appendChild(h('div.row.between', { style: { padding: '6px 0', borderBottom: '1px dashed var(--line)' } }, h('span', sec.name), d));
    }
  };
  drawSections();
  root.appendChild(secCard);

  // ---- content
  const content = h('div');
  root.appendChild(content);
  if (song.kind === 'text') await renderText(content, song, saveSong, dotsAll, cleanups);
  else if (song.kind === 'gp') await renderGp(content, song, () => { saveSong(); drawSections(); syncBpm(); }, cleanups);
  else renderLink(content, song);

  function editSong(sg) {
    const t = h('input', { type: 'text', value: sg.title });
    const a = h('input', { type: 'text', value: sg.artist || '' });
    const u = h('input', { type: 'url', value: sg.url || '' });
    const b = h('input', { type: 'number', value: sg.bpm || '' });
    const secs = h('textarea', { style: { minHeight: '120px', whiteSpace: 'pre-wrap' } });
    secs.value = sg.sections.map((s) => s.name).join('\n');
    const m = modal(
      h('div',
        h('label.field', h('span', 'Title'), t),
        h('label.field', h('span', 'Artist'), a),
        h('label.field', h('span', 'Link (optional)'), u),
        h('label.field', h('span', 'Original tempo (BPM)'), b),
        h('label.field', h('span', 'Sections (one per line)'), secs),
        h('div.row.between',
          h('button.btn.danger', {
            type: 'button',
            onclick: async () => {
              m.close();
              if (await confirmDialog(`Delete "${sg.title}" and its tab from this phone?`, 'Delete')) {
                await idbDel('tab:' + sg.id);
                await idbDel('file:' + sg.id);
                store.deleteSong(sg.id);
                location.hash = '#/tabs';
              }
            },
          }, 'Delete'),
          h('button.btn.primary', {
            type: 'button',
            onclick: () => {
              sg.title = t.value.trim() || sg.title;
              sg.artist = a.value.trim();
              sg.url = u.value.trim();
              sg.bpm = +b.value || null;
              const names = secs.value.split('\n').map((x) => x.trim()).filter(Boolean);
              sg.sections = names.map((n) => sg.sections.find((s) => s.name === n) || { name: n, status: 0 });
              store.upsertSong(sg);
              m.close();
              location.reload();
            },
          }, 'Save'),
        ),
      ),
      { title: 'Edit song' },
    );
  }

  return () => cleanups.forEach((fn) => fn());
}

async function renderText(content, song, saveSong, dotsAll, cleanups) {
  const text = await idbGet('tab:' + song.id);
  if (!text) {
    content.appendChild(h('div.card', h('p.muted', 'Tab text not found on this device.')));
    return;
  }
  const parsed = parseTextTab(text);
  let size = +(localStorage.getItem('ff.ttsize') || 12);
  const body = h('div.tt-scroll', { style: { '--tt-size': size + 'px' } });
  body.style.setProperty('--tt-size', size + 'px');
  for (const sec of parsed.sections) {
    const tracked = song.sections.find((s) => s.name === sec.name);
    const head = h('h3', sec.name);
    if (tracked) {
      const d = statusDots(tracked, saveSong);
      dotsAll.push(d);
      head.appendChild(d);
    }
    const secEl = h('div.tt-section', head);
    for (const b of sec.blocks) secEl.appendChild(h('div.tt-block' + (b.type === 'text' ? '.text' : ''), b.lines.join('\n')));
    body.appendChild(secEl);
  }
  content.appendChild(h('div.card', { style: { padding: '10px' } }, body));
  content.appendChild(h('p.muted', { style: { fontSize: '0.82rem' } }, 'Tip: turn your phone sideways for wide tabs.'));

  // floating controls: auto-scroll & font size
  let speed = +(localStorage.getItem('ff.ttspeed') || 20);
  let scrolling = false;
  let raf = null;
  let last = 0;
  let acc = 0;
  const playBtn = h('button.btn.primary.sm', { type: 'button', onclick: () => (scrolling ? stopScroll() : startScroll()) }, '▶ Scroll');
  const spd = h('input', { type: 'range', min: '4', max: '90', value: String(speed), oninput: () => { speed = +spd.value; localStorage.setItem('ff.ttspeed', speed); } });
  const setSize = (d) => {
    size = Math.max(8, Math.min(22, size + d));
    body.style.setProperty('--tt-size', size + 'px');
    localStorage.setItem('ff.ttsize', size);
  };
  function startScroll() {
    scrolling = true;
    playBtn.textContent = '⏸';
    last = performance.now();
    keepAwake(true);
    const step = (t) => {
      if (!scrolling) return;
      acc += ((t - last) / 1000) * speed;
      last = t;
      if (acc >= 1) {
        window.scrollBy(0, Math.floor(acc));
        acc -= Math.floor(acc);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  function stopScroll() {
    scrolling = false;
    cancelAnimationFrame(raf);
    playBtn.textContent = '▶ Scroll';
    keepAwake(false);
  }
  cleanups.push(stopScroll);
  content.appendChild(h('div.float-ctrl', h('div.row.nowrap', playBtn, h('span.muted', '🐢'), spd, h('span.muted', '🐇'), h('button.btn.sm', { type: 'button', onclick: () => setSize(-1) }, 'A−'), h('button.btn.sm', { type: 'button', onclick: () => setSize(1) }, 'A+'))));
}

function renderLink(content, song) {
  content.appendChild(
    h('div.card',
      h('p', 'This song lives on another site. Open it there to play along, then come back and update your sections.'),
      song.url ? h('a.btn.primary.block', { href: song.url, target: '_blank', rel: 'noopener' }, `Open ${/songsterr/i.test(song.url) ? 'in Songsterr' : 'link'} ↗`) : h('p.muted', 'No link saved — tap Edit to add one.'),
    ),
  );
}

let alphaTabLoading = null;
function loadAlphaTab() {
  if (window.alphaTab) return Promise.resolve();
  if (!alphaTabLoading) {
    alphaTabLoading = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'vendor/alphatab/alphaTab.min.js';
      s.onload = res;
      s.onerror = () => rej(new Error('Could not load the Guitar Pro viewer'));
      document.head.appendChild(s);
    });
  }
  return alphaTabLoading;
}

async function renderGp(content, song, onSections, cleanups) {
  const status = h('p.muted', 'Loading Guitar Pro viewer…');
  content.appendChild(status);
  const buf = await idbGet('file:' + song.id);
  if (!buf) {
    status.textContent = 'File not found on this device.';
    return;
  }
  try {
    await loadAlphaTab();
  } catch (e) {
    status.textContent = e.message;
    return;
  }
  const at = window.alphaTab;
  const base = new URL('vendor/alphatab/', document.baseURI).href;
  const host = h('div.gp-host');
  const inner = h('div');
  host.appendChild(inner);

  const playBtn = h('button.btn.primary.icon-btn', { type: 'button', disabled: true }, '▶');
  const stopBtn = h('button.btn.sm', { type: 'button' }, '■');
  const posEl = h('span.muted', { style: { fontVariantNumeric: 'tabular-nums' } }, '0:00');
  const trackSel = h('div');
  const sectionSel = h('div');
  let speed = 1;
  let looping = false;
  let metro = false;
  let countIn = true;
  let profile = 'Tab';

  const api = new at.AlphaTabApi(inner, {
    core: { fontDirectory: base + 'font/', scriptFile: base + 'alphaTab.min.js', useWorkers: true },
    display: { staveProfile: profile, layoutMode: 'Page', scale: 0.85 },
    player: { playerMode: 'EnabledSynthesizer', soundFont: base + 'soundfont/sonivox.sf2', scrollElement: host, enableCursor: true, enableUserInteraction: true },
  });
  cleanups.push(() => {
    try {
      api.destroy();
    } catch (e) {
      /* ignore */
    }
    keepAwake(false);
  });

  playBtn.onclick = () => api.playPause();
  stopBtn.onclick = () => api.stop();
  api.countInVolume = 1;
  api.metronomeVolume = 0;
  api.soundFontLoad.on((e) => (status.textContent = `Loading sounds… ${Math.round((e.loaded / e.total) * 100)}%`));
  api.playerReady.on(() => {
    status.textContent = 'Ready — tap ▶ to play. Tap the tab to move the cursor.';
    playBtn.disabled = false;
  });
  api.playerStateChanged.on((e) => {
    const playing = e.state === 1;
    playBtn.textContent = playing ? '⏸' : '▶';
    keepAwake(playing);
  });
  api.playerPositionChanged.on((e) => (posEl.textContent = `${fmtTime(e.currentTime / 1000)} / ${fmtTime(e.endTime / 1000)}`));
  api.error.on((e) => (status.textContent = 'Could not read this file: ' + (e && e.message ? e.message : e)));

  api.scoreLoaded.on((score) => {
    // tracks
    trackSel.innerHTML = '';
    const opts = score.tracks.map((t, i) => [i, t.name || `Track ${i + 1}`]);
    const guitarIdx = Math.max(0, score.tracks.findIndex((t) => /guit|gtr|lead|rhythm/i.test(t.name)));
    trackSel.appendChild(h('label.field', h('span', 'Track'), select(opts, guitarIdx, (v) => api.renderTracks([score.tracks[+v]]))));
    if (guitarIdx > 0) api.renderTracks([score.tracks[guitarIdx]]);
    // sections
    const secs = [];
    score.masterBars.forEach((mb, i) => {
      if (mb.section) secs.push({ name: mb.section.text || mb.section.marker || `Section ${secs.length + 1}`, start: mb.start, bar: i });
    });
    secs.forEach((s, i) => (s.end = i + 1 < secs.length ? secs[i + 1].start : null));
    sectionSel.innerHTML = '';
    if (secs.length) {
      sectionSel.appendChild(
        h('label.field', h('span', 'Loop a section'), select([[-1, 'Whole song'], ...secs.map((s, i) => [i, s.name])], -1, (v) => {
          const s = secs[+v];
          if (!s) {
            api.playbackRange = null;
            return;
          }
          const lastBar = score.masterBars[score.masterBars.length - 1];
          api.playbackRange = { startTick: s.start, endTick: s.end ?? lastBar.start + lastBar.calculateDuration() };
          api.isLooping = true;
          looping = true;
          loopBtn.classList.add('on');
          api.tickPosition = s.start;
        })),
      );
    }
    if (!song.sections.length) {
      const names = [...new Set(secs.map((s) => s.name))];
      song.sections = (names.length ? names : ['Whole song']).map((n) => ({ name: n, status: 0 }));
      onSections();
    }
    if (!song.bpm && score.tempo) {
      song.bpm = Math.round(score.tempo);
      onSections();
    }
    if ((!song.title || song.title === 'Untitled') && score.title) {
      song.title = score.title;
      song.artist = song.artist || score.artist;
      onSections();
    }
  });

  const loopBtn = h('button.btn.sm', { type: 'button', onclick: () => { looping = !looping; api.isLooping = looping; loopBtn.classList.toggle('on', looping); } }, '🔁 Loop');
  const metroBtn = h('button.btn.sm', { type: 'button', onclick: () => { metro = !metro; api.metronomeVolume = metro ? 1 : 0; metroBtn.classList.toggle('on', metro); } }, '🥁 Click');
  const countBtn = h('button.btn.sm.on', { type: 'button', onclick: () => { countIn = !countIn; api.countInVolume = countIn ? 1 : 0; countBtn.classList.toggle('on', countIn); } }, 'Count-in');

  content.append(
    status,
    h('div.card',
      h('div.row', { style: { marginBottom: '8px' } }, h('span.stat-label', 'Speed'), seg([[0.5, '50%'], [0.75, '75%'], [0.9, '90%'], [1, '100%']], speed, (v) => { speed = v; api.playbackSpeed = v; })),
      h('div.row', { style: { marginBottom: '8px' } }, loopBtn, metroBtn, countBtn, seg([['Tab', 'Tab'], ['ScoreTab', 'Tab + notes']], profile, (v) => { profile = v; api.settings.display.staveProfile = at.StaveProfile[v]; api.updateSettings(); api.render(); })),
      trackSel,
      sectionSel,
    ),
    host,
    h('div.float-ctrl', h('div.row.nowrap', playBtn, stopBtn, posEl)),
  );
  api.load(buf);
}
