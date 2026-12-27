import { h, clear, term } from '../lib/ui.js';
import * as store from '../lib/store.js';
import { fretboard } from '../lib/fretboard.js';
import { midiAt, noteName, prettyNote, NATURALS, pc } from '../lib/theory.js';
import { mastery, masteryLevel, weakestNotes } from '../lib/fretmemory.js';

export const STRING_NAMES = { 1: 'high e', 2: 'B', 3: 'G', 4: 'D', 5: 'A', 6: 'low E' };

/**
 * Your fretboard map: every note on frets 0–12, coloured by how well you know it from the
 * fretboard games. Sharps and flats only appear once you have been asked them.
 */
export function fretMap() {
  const markers = [];
  for (let s = 1; s <= 6; s++) {
    for (let f = 0; f <= 12; f++) {
      const p = midiAt(s, f) % 12;
      const name = noteName(p);
      const lvl = masteryLevel(mastery(s, p));
      if (name.includes('#') && lvl === 'new') continue;
      markers.push({ s, f, label: prettyNote(name), cls: 'mm-' + lvl });
    }
  }
  let known = 0;
  for (let s = 1; s <= 6; s++) for (const n of NATURALS) if (masteryLevel(mastery(s, pc(n))) === 'known') known++;
  const weak = weakestNotes(3);
  return h('details.card.tight.fret-map', { open: true },
    h('summary', h('b', '🗺 Your fretboard map'), h('span.muted', ` · ${known} of 42 natural notes known`)),
    fretboard({ from: 0, to: 12, markers, lefty: store.settings().lefty, fit: true, compact: true, gap: 22, fretW: 40 }),
    h('div.legend',
      h('span.lg', h('i.lg-dot.mm-known'), ' know it'),
      h('span.lg', h('i.lg-dot.mm-shaky'), ' slow or shaky'),
      h('span.lg', h('i.lg-dot.mm-weak'), ' keep missing it'),
      h('span.lg', h('i.lg-dot.mm-new'), ' not asked yet'),
    ),
    h('p.muted', { style: { fontSize: '0.82rem', margin: '6px 0 0' } },
      weak.length
        ? `The game asks the red and amber notes more often. Weakest right now: ${weak.map((w) => `${prettyNote(noteName(w.pc))} on the ${STRING_NAMES[w.s]} string`).join(', ')}.`
        : 'The game remembers every answer and asks the notes you miss or answer slowly more often. A note turns green after a few quick right answers in a row.'),
  );
}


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
    el.append(...[
      h('div.game-head', h('span', { style: { fontSize: '2rem' } }, cfg.icon), h('div', h('h2', { style: { margin: 0 } }, cfg.title), h('div.muted', { style: { fontSize: '0.88rem' } }, cfg.desc))),
      g ? h('p.muted', `Best: ${g.best}${cfg.maxScore ? ' / ' + cfg.maxScore : ''} · Played ${g.plays}×`) : null,
      cfg.learn ? h('p.tab-help', '📖 New to this? ', ...cfg.learn.flatMap(([id, label], i) => (i ? [' · ', term(id, label)] : [term(id, label)]))) : null,
      opts,
      h('button.btn.primary.lg.block', { type: 'button', onclick: play, style: { marginTop: '10px' } }, '▶ Start'),
    ].filter(Boolean)); // append() would print a null as the word "null"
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
