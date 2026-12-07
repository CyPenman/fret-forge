import { h, clear, term } from '../lib/ui.js';
import * as store from '../lib/store.js';

/**
 * Game frame: intro (with options) -> play -> results.
 * cfg: { id, icon, title, desc, options(box) , play(box, done) -> cleanup, xp(score), maxScore, embedded }
 */
export function shell(el, cfg) {
  let cleanup = null;
  let startedAt = 0;
  function intro() {
    clear(el);
    const g = store.state.games[cfg.id];
    const opts = h('div');
    if (cfg.options) cfg.options(opts);
    el.append(
      h('div.game-head', h('span', { style: { fontSize: '2rem' } }, cfg.icon), h('div', h('h2', { style: { margin: 0 } }, cfg.title), h('div.muted', { style: { fontSize: '0.88rem' } }, cfg.desc))),
      g ? h('p.muted', `Best: ${g.best}${cfg.maxScore ? ' / ' + cfg.maxScore : ''} · Played ${g.plays}×`) : null,
      cfg.learn ? h('p.tab-help', '📖 New to this? ', ...cfg.learn.flatMap(([id, label], i) => (i ? [' · ', term(id, label)] : [term(id, label)]))) : null,
      opts,
      h('button.btn.primary.lg.block', { type: 'button', onclick: play, style: { marginTop: '10px' } }, '▶ Start'),
    );
  }
  function play() {
    clear(el);
    startedAt = Date.now();
    cleanup = cfg.play(el, done);
  }
  function done(score, extra = '') {
    if (cleanup) cleanup();
    cleanup = null;
    const min = (Date.now() - startedAt) / 60000;
    if (min > 0.2) store.logPractice(Math.round(min * 10) / 10, cfg.hand || 'theory', { xp: false });
    const xp = Math.round(cfg.xp ? cfg.xp(score) : score);
    const { best } = store.recordGame(cfg.id, score, xp);
    clear(el);
    el.append(
      h('div', { style: { textAlign: 'center' } },
        h('div.stat-label', cfg.title),
        h('div.score-big', `${score}${cfg.maxScore ? ' / ' + cfg.maxScore : ''}`),
        best ? h('p', '🏆 New personal best!') : h('p.muted', `Best: ${store.state.games[cfg.id].best}`),
        extra ? h('p.muted', extra) : null,
        xp ? h('p', `+${xp} XP`) : null,
        h('div.row', { style: { justifyContent: 'center' } }, h('button.btn.primary', { type: 'button', onclick: play }, 'Play again'), cfg.embedded ? null : h('button.btn', { type: 'button', onclick: intro }, 'Options')),
      ),
    );
  }
  intro();
  return {
    destroy() {
      if (cleanup) cleanup();
    },
  };
}

export function countdown(seconds, onTick, onEnd) {
  const end = Date.now() + seconds * 1000;
  const t = setInterval(() => {
    const rem = Math.max(0, (end - Date.now()) / 1000);
    onTick(rem);
    if (rem <= 0) {
      clearInterval(t);
      onEnd();
    }
  }, 200);
  onTick(seconds);
  return () => clearInterval(t);
}

export const rnd = (n) => Math.floor(Math.random() * n);
export const pickOne = (arr) => arr[rnd(arr.length)];
export function shuffle(a) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
