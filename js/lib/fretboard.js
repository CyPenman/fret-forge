// SVG fretboard diagram (horizontal, high e on top). Supports left-handed mirroring,
// note markers with labels, and tap-to-select cells.

const NS = 'http://www.w3.org/2000/svg';
const INLAYS = [3, 5, 7, 9, 15, 17, 19, 21];
const DOUBLE = [12, 24];

function s(tag, attrs = {}, text) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  if (text != null) el.textContent = text;
  return el;
}

/** Width a diagram can use inside a card on this screen (phones are ~290px). */
function availWidth() {
  if (typeof document === 'undefined') return 640;
  const cw = document.documentElement.clientWidth || 390;
  return Math.max(240, Math.min(cw, 720) - 70);
}

/** Split [from, to] into ranges that each fit the screen at a comfortable fret width. */
export function splitFrets(from, to, avail, minW = 28) {
  const segs = [];
  let a = from;
  while (a <= to) {
    const openW = a === 0 ? 30 : 12;
    const maxN = Math.max(3, Math.floor((avail - openW - 8) / minW));
    const first = Math.max(a, 1);
    let b = Math.min(to, first + maxN - 1);
    // avoid a tiny last row: share the frets out evenly instead
    const rest = to - b;
    if (rest > 0 && rest < 3) b = Math.min(to, b - Math.ceil((3 - rest) / 2));
    segs.push([a, b]);
    a = b + 1;
  }
  return segs;
}

/**
 * opts: { from, to, markers:[{s,f,label,cls}], lefty, onTap(s,f), fretW, compact, fit, width }
 * The board is sized to the screen. If the fret range is too long to fit at a tappable size it is
 * stacked into rows (e.g. frets 0–9 above 10–17) instead of making the page scroll sideways.
 * `fit: true` keeps one row and scales it down instead (used by the games).
 * Returns a wrapper div with .update(markers) and .flash(s,f,cls).
 */
export function fretboard(opts = {}) {
  const from = opts.from ?? 0;
  const to = opts.to ?? 12;
  const lefty = !!opts.lefty;
  const gap = opts.gap || (opts.compact ? 18 : 22);
  const top = 14;
  const avail = opts.width || availWidth();
  const want = opts.fretW || (to - from > 12 ? 40 : 46);
  const segs = opts.fit ? [[from, to]] : splitFrets(from, to, avail, opts.minFretW || 28);

  const wrap = document.createElement('div');
  wrap.className = 'fb-wrap' + (opts.fit ? ' fit' : '') + (segs.length > 1 ? ' multi' : '');
  const boards = segs.map(([a, b]) => buildBoard(a, b));
  boards.forEach((bd) => wrap.appendChild(bd.svg));

  function buildBoard(bFrom, bTo) {
    const openW = bFrom === 0 ? 30 : 12;
    const firstFret = Math.max(bFrom, 1);
    const nFrets = bTo - firstFret + 1;
    let fretW = Math.max(22, Math.min(want, (avail - openW - 8) / nFrets));
    if (opts.fit) fretW = Math.max(22, Math.min(want, (avail - openW - 8) / nFrets));
    const W = openW + nFrets * fretW + 8;
    const H = top + gap * 5 + 28;
    const X = (x) => (lefty ? W - x : x);
    // centre x of a fret cell
    const fx = (f) => (f === 0 ? openW / 2 : openW + (f - firstFret) * fretW + fretW / 2);
    const sy = (str) => top + (str - 1) * gap;

    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'fb-svg', width: W, height: H, role: 'img' });
    svg.appendChild(s('rect', { x: Math.min(X(openW), X(W - 8)), y: top - 6, width: W - openW - 8, height: gap * 5 + 12, class: 'fb-wood', rx: 3 }));
    for (let f = firstFret; f <= bTo; f++) {
      const cx = X(fx(f));
      if (INLAYS.includes(f)) svg.appendChild(s('circle', { cx, cy: top + gap * 2.5, r: 5, class: 'fb-inlay' }));
      if (DOUBLE.includes(f)) {
        svg.appendChild(s('circle', { cx, cy: top + gap * 1.5, r: 5, class: 'fb-inlay' }));
        svg.appendChild(s('circle', { cx, cy: top + gap * 3.5, r: 5, class: 'fb-inlay' }));
      }
    }
    for (let f = firstFret - 1; f <= bTo; f++) {
      const x = X(openW + (f - firstFret + 1) * fretW);
      svg.appendChild(s('line', { x1: x, x2: x, y1: top - 6, y2: top + gap * 5 + 6, class: f === 0 ? 'fb-nut' : 'fb-fret' }));
    }
    for (let k = 1; k <= 6; k++) {
      svg.appendChild(s('line', { x1: X(2), x2: X(W - 8), y1: sy(k), y2: sy(k), class: 'fb-string', 'stroke-width': 0.6 + k * 0.28 }));
    }
    for (let f = firstFret; f <= bTo; f++) {
      if (f === firstFret || INLAYS.includes(f) || DOUBLE.includes(f) || f === 1) {
        svg.appendChild(s('text', { x: X(fx(f)), y: H - 6, class: 'fb-num' }, String(f)));
      }
    }
    const layer = s('g');
    svg.appendChild(layer);
    const tapLayer = s('g');
    svg.appendChild(tapLayer);
    if (opts.onTap) {
      for (let str = 1; str <= 6; str++) {
        for (let f = bFrom; f <= bTo; f++) {
          const cx = X(fx(f));
          const w = f === 0 ? openW : fretW;
          const r = s('rect', { x: cx - w / 2, y: sy(str) - gap / 2, width: w, height: gap, class: 'fb-tap' });
          r.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            opts.onTap(str, f);
          });
          tapLayer.appendChild(r);
        }
      }
    }
    function drawMarker(m) {
      const g = s('g', { class: 'fb-m ' + (m.cls || 'note') });
      const cx = X(fx(m.f));
      const cy = sy(m.s);
      g.appendChild(s('circle', { cx, cy, r: opts.compact ? 8 : 9.5 }));
      if (m.label != null) g.appendChild(s('text', { x: cx, y: cy + 3.8 }, m.label));
      layer.appendChild(g);
      return g;
    }
    return { svg, layer, from: bFrom, to: bTo, drawMarker };
  }

  function drawMarker(m) {
    const bd = boards.find((b) => m.f >= b.from && m.f <= b.to);
    return bd ? bd.drawMarker(m) : null;
  }

  wrap.update = (markers) => {
    boards.forEach((bd) => {
      while (bd.layer.firstChild) bd.layer.removeChild(bd.layer.firstChild);
    });
    (markers || []).forEach(drawMarker);
  };
  wrap.flash = (m, ms = 700) => {
    const g = drawMarker(m);
    if (g) setTimeout(() => g.remove(), ms);
  };
  wrap.update(opts.markers);
  return wrap;
}
