// App shell: router, header stats, bottom nav, global celebrations.
import { h, clear, toast, celebrate, fmtTime } from './lib/ui.js';
import * as store from './lib/store.js';
import { installUnlock, setTone, setClickVolume } from './lib/audio.js';
import { active, onActive, blockRemaining } from './lib/active.js';
import { setTopFret } from './lib/theory.js';

const view = document.getElementById('view');
const nav = document.getElementById('nav');
const minibar = document.getElementById('minibar');
const headerStats = document.getElementById('header-stats');

const ROUTES = [
  [/^$/, 'home', 'home'],
  [/^learn$/, 'learn', 'learn'],
  [/^lesson\/([\w-]+)$/, 'lesson', 'learn'],
  [/^session$/, 'session', 'home'],
  [/^practice$/, 'practice', 'practice'],
  [/^exercise\/([\w-]+)$/, 'exercise', 'practice'],
  [/^tool\/(\w+)$/, 'tool', 'practice'],
  [/^game\/([\w-]+)$/, 'game', 'practice'],
  [/^tabs$/, 'tabs', 'tabs'],
  [/^tabs\/add$/, 'tabadd', 'tabs'],
  [/^song\/([\w-]+)$/, 'song', 'tabs'],
  [/^theory$/, 'theory', 'learn'],
  [/^theory\/([\w-]+)$/, 'theory', 'learn'],
  [/^me$/, 'progress', 'me'],
  [/^settings$/, 'settings', 'me'],
];

const LOADERS = {
  home: () => import('./views/home.js'),
  learn: () => import('./views/learn.js'),
  lesson: () => import('./views/lesson.js'),
  session: () => import('./views/session.js'),
  practice: () => import('./views/practice.js'),
  exercise: () => import('./views/exercise.js'),
  tool: () => import('./views/tools.js'),
  game: () => import('./views/game.js'),
  tabs: () => import('./views/tabs.js'),
  tabadd: () => import('./views/tabadd.js'),
  song: () => import('./views/song.js'),
  progress: () => import('./views/progress.js'),
  theory: () => import('./views/theory.js'),
  settings: () => import('./views/settings.js'),
  onboarding: () => import('./views/onboarding.js'),
};

let cleanup = null;
let renderToken = 0;

function parseHash() {
  const raw = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
  const [path, qs] = raw.split('?');
  const query = Object.fromEntries(new URLSearchParams(qs || ''));
  return { path: path.replace(/\/$/, ''), query };
}

async function route() {
  const token = ++renderToken;
  if (cleanup) {
    try {
      cleanup();
    } catch (e) {
      console.error(e);
    }
    cleanup = null;
  }
  document.querySelectorAll('.term-modal').forEach((m) => m.remove());
  const { path, query } = parseHash();
  let name = 'home';
  let tab = 'home';
  let params = [];
  if (!store.settings().onboarded && path !== 'settings') {
    name = 'onboarding';
    tab = '';
  } else {
    const hit = ROUTES.find(([re]) => re.test(path));
    if (hit) {
      name = hit[1];
      tab = hit[2];
      params = path.match(hit[0]).slice(1);
    }
  }
  nav.querySelectorAll('a').forEach((a) => a.classList.toggle('on', a.dataset.tab === tab));
  document.body.dataset.view = name;
  try {
    const mod = await LOADERS[name]();
    if (token !== renderToken) return;
    clear(view);
    window.scrollTo(0, 0);
    const res = await mod.render(view, { params, query });
    if (token !== renderToken) {
      if (typeof res === 'function') res();
      return;
    }
    cleanup = typeof res === 'function' ? res : null;
  } catch (e) {
    console.error(e);
    clear(view);
    view.appendChild(h('div.card', h('h2', 'Something went wrong'), h('p.muted', String(e && e.message ? e.message : e)), h('a.btn', { href: '#/' }, 'Go home')));
  }
  updateMinibar();
}

function renderHeader() {
  clear(headerStats);
  const st = store.streakInfo();
  const lv = store.levelInfo();
  if (!store.settings().gamification) return;
  headerStats.appendChild(h('a.pill.fire' + (st.doneToday ? '' : '.dim'), { href: '#/me', title: 'Practice streak' }, '🔥 ', String(st.current)));
  headerStats.appendChild(h('a.pill', { href: '#/me', title: lv.title }, '⭐ ', String(lv.level)));
}

function updateMinibar() {
  const s = active.session;
  const onSession = document.body.dataset.view === 'session';
  document.body.classList.toggle('has-minibar', !!s && !onSession);
  if (!s || onSession) {
    minibar.classList.add('hidden');
    return;
  }
  const b = s.blocks[s.idx];
  if (!b) {
    minibar.classList.add('hidden');
    return;
  }
  minibar.classList.remove('hidden');
  const rem = blockRemaining(s);
  clear(minibar);
  minibar.append(h('span', s.running ? '⏱' : '⏸'), h('span', `Session · ${b.title}`), h('span.t', rem >= 0 ? fmtTime(rem) : '+' + fmtTime(-rem)));
}

store.on((ev) => {
  if (ev.type === 'change') renderHeader();
  const g = store.settings().gamification;
  if (!g) return;
  if (ev.type === 'xp') toast(`+${ev.n} XP`, 'xp');
  if (ev.type === 'level') celebrate(`Level ${ev.level}!`, [`You are now a **${ev.title}**.`, 'Keep the streak alive and the riffs flowing.']);
  if (ev.type === 'badge') setTimeout(() => celebrate(`${ev.badge.icon} ${ev.badge.name}`, [`Badge unlocked: ${ev.badge.desc}.`]), 400);
  if (ev.type === 'freeze') toast(`🧊 Streak freeze used — your streak survived!`);
  if (ev.type === 'freeze-earned') toast('🧊 You earned a streak freeze (protects one missed day)');
});

onActive(updateMinibar);
setInterval(updateMinibar, 1000);

function applySettings() {
  const s = store.settings();
  setTone(s.tone);
  setTopFret(s.frets);
  try {
    setClickVolume(s.clickVolume);
  } catch (e) {
    /* audio not yet allowed */
  }
}

// Web Share Target: Android "Share → Fret Forge" opens ./?title=..&text=..&url=..
(function handleShare() {
  const q = new URLSearchParams(location.search);
  if (q.has('text') || q.has('url') || q.has('title')) {
    let text = q.get('text') || '';
    let url = q.get('url') || '';
    if (!url) {
      const m = /(https?:\/\/\S+)/.exec(text);
      if (m && text.trim() === m[1]) {
        url = m[1];
        text = '';
      }
    }
    sessionStorage.setItem('ff.share', JSON.stringify({ title: q.get('title') || '', text, url }));
    history.replaceState(null, '', location.pathname + '#/tabs/add');
  }
})();

window.addEventListener('hashchange', route);

// Any [[term]] link anywhere in the app opens its plain-English explanation.
document.addEventListener('click', (e) => {
  const t = e.target.closest && e.target.closest('.term[data-term]');
  if (!t) return;
  e.preventDefault();
  e.stopPropagation();
  import('./views/theory.js').then((m) => m.openTerm(t.dataset.term));
});
installUnlock();
applySettings();
store.on((ev) => {
  if (ev.type !== 'change') return;
  setTone(store.settings().tone);
  setTopFret(store.settings().frets);
});
renderHeader();
route();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController) toast('Fret Forge was updated — close and reopen the app to get the new version.');
  });
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch((e) => console.warn('SW failed', e)));
}
