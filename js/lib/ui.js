// Tiny DOM helpers and shared UI widgets.

export function h(tag, attrs, ...children) {
  const [name, ...classes] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (classes.length) el.className = classes.join(' ');
  if (attrs && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) {
    children.unshift(attrs);
    attrs = null;
  }
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className += (el.className ? ' ' : '') + v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'html') el.innerHTML = v;
      else if (k in el && typeof v !== 'string') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children) {
    if (c == null || c === false) continue;
    if (Array.isArray(c)) append(el, c);
    else el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

export function clear(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
  return el;
}

// Minimal inline markdown: **bold**, *italic*, `code`, [link](#/route)
export function md(text) {
  const esc = String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return esc
    .replace(/\[\[([a-z0-9-]+)(?:\|(.+?))?\]\]/g, (_, id, label) => `<button type="button" class="term" data-term="${id}">${label || id.replace(/-/g, ' ')}</button>`)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/\[(.+?)\]\((#[^)]+)\)/g, '<a href="$2">$1</a>');
}

/** A tappable glossary word: opens the Theory Guide explanation (see app.js). */
export function term(id, label) {
  return h('button.term', { type: 'button', 'data-term': id }, label || id.replace(/-/g, ' '));
}

export function mdEl(tag, text) {
  return h(tag, { html: md(text) });
}

let toastTimer;
export function toast(msg, kind = '') {
  let t = document.getElementById('toast');
  if (!t) {
    t = h('div');
    t.id = 'toast';
    document.body.appendChild(t);
  }
  t.className = 'toast show ' + kind;
  t.innerHTML = md(msg);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.className = 'toast ' + kind), 2600);
}

export function modal(content, { title, onClose, wide } = {}) {
  const close = () => {
    wrap.remove();
    onClose && onClose();
  };
  const box = h('div.modal' + (wide ? '.wide' : ''), title ? h('h2', title) : null, content);
  const wrap = h('div.modal-wrap', { onclick: (e) => e.target === wrap && close() }, box);
  document.body.appendChild(wrap);
  return { close, box };
}

export function confirmDialog(msg, okLabel = 'OK') {
  // Answer before closing: closing runs onClose, which answers "no" (the first answer wins).
  return new Promise((res) => {
    const m = modal(
      h('div', h('p', msg), h('div.row.end', h('button.btn.ghost', { onclick: () => (m.close(), res(false)) }, 'Cancel'), h('button.btn.primary', { onclick: () => (res(true), m.close()) }, okLabel))),
      { onClose: () => res(false) },
    );
  });
}

// Celebrations are queued so several badges unlocking at once show one after another.
const celebrations = [];
let celebrating = false;
export function celebrate(title, lines = []) {
  celebrations.push({ title, lines });
  if (!celebrating) nextCelebration();
}
function nextCelebration() {
  const c = celebrations.shift();
  if (!c) {
    celebrating = false;
    return;
  }
  celebrating = true;
  const m = modal(
    h('div.celebrate', h('div.big-emoji', '🤘'), h('h2', c.title), ...c.lines.map((l) => mdEl('p', l)), h('button.btn.primary.block', { onclick: () => m.close() }, celebrations.length ? `Rock on (${celebrations.length} more)` : 'Rock on')),
    { onClose: () => setTimeout(nextCelebration, 150) },
  );
}

export function seg(options, value, onChange, cls = '') {
  const wrap = h('div.seg' + (cls ? '.' + cls : ''));
  const render = () => {
    clear(wrap);
    for (const o of options) {
      const [v, label] = Array.isArray(o) ? o : [o, o];
      wrap.appendChild(
        h('button' + (v === value ? '.on' : ''), {
          type: 'button',
          onclick: () => {
            value = v;
            render();
            onChange(v);
          },
        }, label),
      );
    }
  };
  render();
  wrap.set = (v) => {
    value = v;
    render();
  };
  return wrap;
}

export function select(options, value, onChange) {
  const s = h('select', { onchange: () => onChange(s.value) });
  for (const o of options) {
    const [v, label] = Array.isArray(o) ? o : [o, o];
    const opt = h('option', { value: v }, label);
    if (String(v) === String(value)) opt.selected = true;
    s.appendChild(opt);
  }
  return s;
}

export function stepper(value, { min = 30, max = 300, step = 1, big = 5, onChange, label = 'BPM' }) {
  const num = h('span.stepper-val', String(value));
  const set = (v) => {
    value = Math.max(min, Math.min(max, v));
    num.textContent = String(value);
    onChange && onChange(value);
  };
  const el = h(
    'div.stepper',
    h('button.btn.sm', { type: 'button', onclick: () => set(value - big), 'aria-label': `minus ${big}` }, `−${big}`),
    h('button.btn.sm', { type: 'button', onclick: () => set(value - step), 'aria-label': `minus ${step}` }, '−'),
    h('div.stepper-mid', num, h('small', label)),
    h('button.btn.sm', { type: 'button', onclick: () => set(value + step), 'aria-label': `plus ${step}` }, '+'),
    h('button.btn.sm', { type: 'button', onclick: () => set(value + big), 'aria-label': `plus ${big}` }, `+${big}`),
  );
  el.set = (v) => {
    value = v;
    num.textContent = String(v);
  };
  el.get = () => value;
  return el;
}

export function progressBar(frac, cls = '') {
  return h('div.pbar' + (cls ? '.' + cls : ''), h('div', { style: { width: `${Math.round(Math.max(0, Math.min(1, frac)) * 100)}%` } }));
}

export function fmtTime(sec) {
  sec = Math.max(0, Math.round(sec));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function fmtMinutes(min) {
  if (min < 60) return `${Math.round(min)} min`;
  const hh = Math.floor(min / 60);
  const mm = Math.round(min % 60);
  return mm ? `${hh}h ${mm}m` : `${hh}h`;
}

// Keep screen on while practising (where supported).
let wakeLock = null;
export async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator && !wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => (wakeLock = null));
    } else if (!on && wakeLock) {
      await wakeLock.release();
      wakeLock = null;
    }
  } catch (e) {
    /* not supported or denied */
  }
}

export const HAND_LABEL = { pick: 'Picking hand', fret: 'Fretting hand', both: 'Both hands' };
export const HAND_ICON = { pick: '✊', fret: '🖐', both: '🤘' };

export function handChip(hand) {
  return h('span.chip.hand-' + hand, HAND_ICON[hand] + ' ' + HAND_LABEL[hand]);
}

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function sparkline(values, w = 120, hgt = 28) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${w} ${hgt}`);
  svg.setAttribute('class', 'spark');
  if (values.length < 2) return svg;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * (w - 4) + 2},${hgt - 3 - ((v - min) / span) * (hgt - 6)}`).join(' ');
  const pl = document.createElementNS(ns, 'polyline');
  pl.setAttribute('points', pts);
  svg.appendChild(pl);
  return svg;
}
