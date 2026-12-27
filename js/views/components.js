// Shared view components: exercise player card, diagrams and lesson blocks.
import { h, clear, md, mdEl, stepper, handChip, toast, sparkline, term, select } from '../lib/ui.js';
import { renderTab, TabPlayer } from '../lib/tab.js';
import { fretboard } from '../lib/fretboard.js';
import { scalePosition, boxPosition, notesInWindow, scalePcs, INTERVAL_SHORT, noteName, useFlats, positionRange, SCALES, midiAt, prettyNote } from '../lib/theory.js';
import { pluck, strum, getCtx } from '../lib/audio.js';
import { EX_BY_ID, CAT_LABEL } from '../content/exercises.js';
import * as store from '../lib/store.js';
import { suggestedBpm, dailyChallenge } from '../lib/session.js';

/** The speed trainer adds a few BPM every this many bars played. */
const RAMP_BARS = 4;

/**
 * Interactive exercise card: tab (tap a note to hear it), player with metronome, tempo ramp,
 * looping chosen bars, and tempo logging. opts.partName names the whole thing ("exercise", "part").
 * Returns { el, destroy }.
 */
export function exerciseCard(exOrId, opts = {}) {
  const ex = typeof exOrId === 'string' ? EX_BY_ID[exOrId] : exOrId;
  if (!ex) return { el: h('div.card', 'Unknown exercise'), destroy() {} };
  const rec = store.exRec(ex.id);
  let bpm = opts.bpm || suggestedBpm(ex);
  const tabBox = h('div');
  const countEl = h('span.countin');
  const bestEl = h('span.muted');
  let view = null;
  let ramp = false;
  let rampStep = 2;
  let rampBars = 0;
  let range = null; // { from, to }: loop just these bars (0-based)
  let practiceStart = null;
  let previewTimer = null;

  const player = new TabPlayer(ex, {
    onStep: (i) => view && view.highlight(i),
    onCount: (n) => (countEl.textContent = n ? String(n) : ''),
    onLoop: () => {
      // The speed trainer goes up every 4 bars played, so a 1-bar loop doesn't race ahead.
      if (!ramp) return;
      rampBars += player.barsPerLoop();
      if (rampBars >= RAMP_BARS && bpm < ex.bpm[1] + 40) {
        rampBars %= RAMP_BARS;
        bpm += rampStep;
        player.setBpm(bpm);
        bpmStep.set(bpm);
      }
    },
    onEnd: () => setPlaying(false),
  });
  player.bpm = bpm;
  const nBars = player.parsed.barStarts.length;

  const playBtn = h('button.btn.primary.icon-btn', { type: 'button', 'aria-label': 'Play', onclick: () => toggle() }, '▶');
  const bpmStep = stepper(bpm, {
    min: 30,
    max: 280,
    onChange: (v) => {
      bpm = v;
      player.setBpm(v);
    },
  });

  const toggles = {};
  const tog = (key, label, initial) => {
    player.opts[key] = initial;
    const b = h('button.btn.sm' + (initial ? '.on' : ''), {
      type: 'button',
      onclick: () => {
        player.opts[key] = !player.opts[key];
        b.classList.toggle('on', player.opts[key]);
      },
    }, label);
    toggles[key] = b;
    return b;
  };
  const rampBtn = h('button.btn.sm', {
    type: 'button',
    onclick: () => {
      ramp = !ramp;
      rampBars = 0;
      rampBtn.classList.toggle('on', ramp);
      toast(ramp ? `Speed trainer on: +${rampStep} BPM every ${player.barsPerLoop() >= RAMP_BARS ? 'loop' : RAMP_BARS + ' bars'}` : 'Speed trainer off');
    },
  }, '📈 Speed up');

  // ✂ Bars: loop just the bars you are stuck on, then put the part back together.
  const barOpts = Array.from({ length: nBars }, (_, i) => [i, String(i + 1)]);
  const barsRow = h('div.bars-row.hidden');
  const drawBarsRow = () => {
    clear(barsRow);
    if (!range) return;
    barsRow.append(
      h('span', 'Loop bar'),
      select(barOpts, range.from, (v) => setRange({ from: +v, to: Math.max(+v, range.to) })),
      h('span', 'to'),
      select(barOpts, range.to, (v) => setRange({ from: Math.min(range.from, +v), to: +v })),
      h('span.muted', `Get these bars clean, then switch ✂ Bars off to play the whole ${opts.partName || 'exercise'}. Tempo records are for the whole thing.`),
    );
  };
  function setRange(r) {
    range = r;
    player.setRange(range);
    view && view.setRange(range);
    rampBars = 0;
    barsBtn.classList.toggle('on', !!range);
    barsRow.classList.toggle('hidden', !range);
    logBtn.disabled = !!range && !(range.from === 0 && range.to === nBars - 1);
    drawBarsRow();
    if (player.playing) player.play();
  }
  const barsBtn = nBars > 1 ? h('button.btn.sm', { type: 'button', onclick: () => setRange(range ? null : { from: 0, to: 0 }) }, '✂ Bars') : null;

  function setPlaying(p) {
    playBtn.textContent = p ? '■' : '▶';
    playBtn.setAttribute('aria-label', p ? 'Stop' : 'Play');
    if (!p) {
      view && view.highlight(-1);
      countEl.textContent = '';
      flushPractice();
    }
  }
  function flushPractice() {
    if (practiceStart && !opts.inSession) {
      const min = (Date.now() - practiceStart) / 60000;
      if (min >= 0.5) store.logPractice(Math.round(min * 10) / 10, ex.hand === 'both' ? 'both' : ex.hand);
    }
    practiceStart = null;
  }
  function toggle() {
    if (player.playing) {
      player.stop();
      setPlaying(false);
    } else {
      clearTimeout(previewTimer);
      view && view.highlight(-1);
      player.play();
      setPlaying(true);
      store.touchExercise(ex.id);
      if (!practiceStart) practiceStart = Date.now();
    }
  }

  const logBtn = h('button.btn.amber.sm', {
    type: 'button',
    onclick: () => {
      const { record, prev } = store.logTempo(ex.id, bpm);
      updateBest();
      if (record) toast(prev ? `🔥 New record: ${bpm} BPM (was ${prev})` : `Logged ${bpm} BPM — your first record!`);
      else toast(`Logged ${bpm} BPM (best ${store.exRec(ex.id).bestBpm})`);
      const ch = dailyChallenge();
      if (ch && !ch.done && ch.exId === ex.id && bpm >= ch.target) {
        if (store.completeChallenge(ch.key)) toast('🎯 Daily challenge complete! +40 XP');
      }
      opts.onLog && opts.onLog(bpm);
    },
  }, '✓ Played it clean');

  function updateBest() {
    const r = store.exRec(ex.id);
    clear(bestEl);
    bestEl.append(r.bestBpm ? `Best clean: ${r.bestBpm} BPM` : `Goal: ${ex.bpm[1]} BPM`);
    if (r.history && r.history.length > 1) bestEl.append(' ', sparkline(r.history.map((x) => x.bpm), 70, 18));
  }
  updateBest();

  const tips = ex.tips && ex.tips.length ? h('details', h('summary.muted', 'Tips'), h('ul', ex.tips.map((t) => h('li', { html: md(t) })))) : null;

  const el = h(
    'div.card.ex-card',
    h('div.row.between',
      h('div.grow', opts.titleLink ? h('a', { href: `#/exercise/${ex.id}`, style: { color: 'inherit', textDecoration: 'none' } }, h('h3', ex.title)) : h('h3', ex.title), ex.style ? h('div.muted', { style: { fontSize: '0.82rem', marginTop: '-4px' } }, ex.style) : null),
      handChip(ex.hand),
    ),
    tabBox,
    h('div.player-bar', playBtn, countEl, h('div.grow', bpmStep)),
    h('div.row', { style: { marginTop: '8px' } }, tog('click', '🥁 Click', true), tog('guitar', '🎸 Guitar', true), ex.harmony ? tog('harmony', '🎶 Harmony', true) : null, tog('loop', '🔁 Loop', true), rampBtn, barsBtn),
    barsRow,
    h('div.row.between', { style: { marginTop: '10px' } }, bestEl, logBtn),
    tips,
    h('div.tab-help', '❔ ', term('tab', 'How to read this tab'), ' · ', term('pick-strokes', '⊓ = down, V = up'), ' · ', term('counting', '1 + 2 + = the count'), ' · tap a note to hear it'),
  );

  // Tap a note in the tab to hear it (while stopped, so it doesn't clash with playback).
  const onTap = (i) => {
    if (player.playing) return;
    const k = player.preview(i);
    if (k < 0 || !view) return;
    view.highlight(k);
    clearTimeout(previewTimer);
    previewTimer = setTimeout(() => !player.playing && view && view.highlight(-1), 700);
  };

  let lastW = 0;
  const draw = () => {
    const w = tabBox.clientWidth;
    if (!w || Math.abs(w - lastW) < 24) return;
    lastW = w;
    view = renderTab(tabBox, ex, { width: w, onTap });
    view.setRange(range);
  };
  const ro = new ResizeObserver(draw);
  ro.observe(tabBox);
  requestAnimationFrame(draw);

  return {
    el,
    destroy() {
      player.stop();
      ro.disconnect();
      clearTimeout(previewTimer);
      flushPractice();
    },
    stop() {
      player.stop();
      setPlaying(false);
    },
    get bpm() {
      return bpm;
    },
  };
}

// ---------- Diagrams ----------
function labelFor(n, spec) {
  if (spec.label === 'note') return prettyNote(noteName(n.midi, useFlats(spec.key, spec.scale)));
  return INTERVAL_SHORT[n.interval];
}

export function scaleDiagram(spec) {
  let notes;
  let from;
  let to;
  if (spec.from != null && spec.to != null && spec.deg == null) {
    notes = notesInWindow(scalePcs(spec.key, spec.scale), spec.key, spec.from, spec.to);
    from = spec.from;
    to = spec.to;
  } else {
    // spec.box: a box from the Scale Explorer (blues and 7-note scales = pentatonic box + extra notes)
    notes = spec.box != null ? boxPosition(spec.key, spec.scale, spec.box, undefined, spec.minFret || 0) : scalePosition(spec.key, spec.scale, spec.deg || 0, spec.nps, undefined, spec.minFret || 0);
    const [a, b] = positionRange(notes);
    from = Math.max(0, a - 1);
    to = Math.max(b + 1, from + 5);
    if (from === 1) from = 0;
  }
  const special = new Set(spec.highlight || (spec.scale === 'blues' ? [6] : []));
  const markers = notes.map((n) => ({ s: n.s, f: n.f, label: labelFor(n, spec), cls: n.interval === 0 ? 'root' : special.has(n.interval) ? 'blue' : 'note', midi: n.midi }));
  const fb = fretboard({
    from,
    to,
    markers,
    lefty: store.settings().lefty,
    onTap: (s, f) => {
      const m = markers.find((x) => x.s === s && x.f === f);
      if (m) pluck(m.midi, { dur: 1.2, clean: true });
    },
  });
  return h('div', fb, spec.caption ? h('div.caption', spec.caption) : null, spec.legend === false ? null : scaleLegend(spec.label, special.size ? spec.highlightLabel || (spec.scale === 'blues' ? ['blue-note', 'blue note'] : null) : null));
}

/** Key for scale diagrams: what the red dot and the labels mean, with tappable explanations. */
export function scaleLegend(label = 'interval', blue = null) {
  return h('div.legend',
    h('span.lg', h('i.lg-dot.root'), term('root', 'root'), ' (home note)'),
    label === 'note' ? h('span.lg', h('i.lg-dot'), ' letters = ', term('note', 'note names')) : h('span.lg', h('i.lg-dot'), ' numbers = ', term('interval', 'intervals'), ' from the root'),
    blue ? h('span.lg', h('i.lg-dot.blue'), ' ', term(blue[0], blue[1])) : null,
    h('span.lg.muted', 'tap a dot to hear it'),
  );
}

/** Buttons that play short note sequences: numbers are MIDI notes, arrays are chords, objects add bend/vibrato/slide. */
export function playRow(items) {
  return h('div.play-row', items.map((it) => h('button.btn.sm.play-btn', { type: 'button', onclick: () => playSeq(it) }, it.label)));
}

export function playSeq(it) {
  let t = getCtx().currentTime + 0.06;
  const gap = it.gap ?? 0.5;
  const clean = !it.drive;
  it.seq.forEach((x, i) => {
    const d = it.durs ? it.durs[i] : gap;
    const last = i === it.seq.length - 1;
    if (Array.isArray(x)) {
      strum(x, { when: t, dur: last ? 2 : Math.max(0.6, d * 1.2), clean, vel: 0.8, muted: it.muted });
      t += Math.max(d, 0.6);
    } else if (x && typeof x === 'object') {
      pluck(x.m, { when: t, dur: 1.8, clean, vel: 0.85, bend: x.bend, bendAt: x.bend ? 0.3 : undefined, vibrato: x.vibrato, slideFrom: x.slideFrom });
      t += Math.max(d, 1);
    } else {
      pluck(x, { when: t, dur: last ? 1.4 : Math.max(0.3, d * 1.3), clean, vel: 0.8, muted: it.muted });
      t += d;
    }
  });
}

export function shapeDiagram(spec) {
  const markers = spec.notes.map(([s, f, label, cls]) => ({ s, f, label, cls: cls || 'note' }));
  const fb = fretboard({
    from: spec.from,
    to: spec.to,
    markers,
    lefty: store.settings().lefty,
    onTap: (s, f) => {
      if (markers.some((m) => m.s === s && m.f === f)) pluck(midiAt(s, f), { dur: 1.2, clean: true });
    },
  });
  return h('div', fb, spec.caption ? h('div.caption', spec.caption) : null);
}

export function quizBlock(b) {
  const out = h('div.card.tight', h('h3', '❓ Quick check'), mdEl('p', b.q));
  const exp = h('p.muted.hidden', { html: md(b.explain || '') });
  let answered = false;
  b.options.forEach((o, i) => {
    const btn = h('button.btn.quiz-opt', {
      type: 'button',
      onclick: () => {
        if (answered) return;
        answered = true;
        btn.classList.add(i === b.answer ? 'right' : 'wrong');
        out.querySelectorAll('.quiz-opt')[b.answer].classList.add('right');
        exp.classList.remove('hidden');
        if (i === b.answer) store.addXp(5, 'quiz');
      },
    }, o);
    out.appendChild(btn);
  });
  out.appendChild(exp);
  return out;
}

/** Render lesson blocks. Returns cleanup function. */
export function renderBlocks(container, blocks) {
  const cards = [];
  for (const b of blocks) {
    switch (b.t) {
      case 'p':
        container.appendChild(mdEl('p', b.text));
        break;
      case 'tip':
        container.appendChild(h('div.tip', { html: '💡 ' + md(b.text) }));
        break;
      case 'list':
        container.appendChild(h('ul', b.items.map((i) => h('li', { html: md(i) }))));
        break;
      case 'scale':
      case 'window':
        container.appendChild(h('div.card.tight', scaleDiagram(b)));
        break;
      case 'shape':
        container.appendChild(h('div.card.tight', shapeDiagram(b)));
        break;
      case 'ex': {
        const c = exerciseCard(b.id, { titleLink: true });
        cards.push(c);
        container.appendChild(c.el);
        break;
      }
      case 'link':
        container.appendChild(h('a.list-item', { href: b.to }, h('span.ico', b.icon || '➡️'), h('b', b.label), h('span.go', '›')));
        break;
      case 'quiz':
        container.appendChild(quizBlock(b));
        break;
      case 'play':
        container.appendChild(playRow(b.items));
        break;
      case 'table':
        container.appendChild(
          h('div.table-wrap',
            h('table.tt',
              h('thead', h('tr', b.head.map((c) => h('th', { html: md(c) })))),
              h('tbody', b.rows.map((r) => h('tr', r.map((c) => h('td', { html: md(c) }))))),
            ),
          ),
        );
        break;
      default:
        break;
    }
  }
  return () => cards.forEach((c) => c.destroy());
}

export function catLabel(c) {
  return CAT_LABEL[c] || c;
}

export function scaleName(id) {
  return SCALES[id] ? SCALES[id].name : id;
}
