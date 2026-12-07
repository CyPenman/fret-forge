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

/**
 * opts: { from, to, markers:[{s,f,label,cls}], lefty, onTap(s,f), fretW, compact }
 * Returns a wrapper div with .update(markers) and .flash(s,f,cls).
 */
export function fretboard(opts = {}) {
  const from = opts.from ?? 0;
  const to = opts.to ?? 12;
  const lefty = !!opts.lefty;
  const gap = opts.gap || (opts.compact ? 18 : 22);
  const top = 14;
  const openW = from === 0 ? 30 : 12;
  const nFrets = to - Math.max(from, 1) + 1;
  let fretW = opts.fretW || (to - from > 12 ? 40 : 46);
  if (opts.fit && typeof document !== 'undefined') {
    // size frets to the phone's width so the board isn't shrunk (keeps strings tall enough to tap)
    const avail = Math.min(document.documentElement.clientWidth || 390, 680) - 2 * 14 - 2 * 16 - 4;
    fretW = Math.max(22, Math.min(fretW, (avail - openW - 8) / nFrets));
  }
  const W = openW + nFrets * fretW + 8;
  const H = top + gap * 5 + 28;
  const X = (x) => (lefty ? W - x : x);
  const firstFret = Math.max(from, 1);
  // centre x of a fret cell
  const fx = (f) => (f === 0 ? openW / 2 : openW + (f - firstFret) * fretW + fretW / 2);
  const sy = (str) => top + (str - 1) * gap;

  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'fb-svg', width: W, height: H, role: 'img' });
  svg.appendChild(s('rect', { x: Math.min(X(openW), X(W - 8)), y: top - 6, width: W - openW - 8, height: gap * 5 + 12, class: 'fb-wood', rx: 3 }));
  // inlays
  for (let f = firstFret; f <= to; f++) {
    const cx = X(fx(f));
    if (INLAYS.includes(f)) svg.appendChild(s('circle', { cx, cy: top + gap * 2.5, r: 5, class: 'fb-inlay' }));
    if (DOUBLE.includes(f)) {
      svg.appendChild(s('circle', { cx, cy: top + gap * 1.5, r: 5, class: 'fb-inlay' }));
      svg.appendChild(s('circle', { cx, cy: top + gap * 3.5, r: 5, class: 'fb-inlay' }));
    }
  }
  // frets
  for (let f = firstFret - 1; f <= to; f++) {
    const x = X(openW + (f - firstFret + 1) * fretW);
    const isNut = f === 0;
    svg.appendChild(s('line', { x1: x, x2: x, y1: top - 6, y2: top + gap * 5 + 6, class: isNut ? 'fb-nut' : 'fb-fret' }));
  }
  // strings
  for (let k = 1; k <= 6; k++) {
    svg.appendChild(s('line', { x1: X(2), x2: X(W - 8), y1: sy(k), y2: sy(k), class: 'fb-string', 'stroke-width': 0.6 + k * 0.28 }));
  }
  // fret numbers
  for (let f = firstFret; f <= to; f++) {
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
      for (let f = from; f <= to; f++) {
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
    if (m.f < from || m.f > to) return;
    const g = s('g', { class: 'fb-m ' + (m.cls || 'note') });
    const cx = X(fx(m.f));
    const cy = sy(m.s);
    g.appendChild(s('circle', { cx, cy, r: opts.compact ? 8 : 9.5 }));
    if (m.label != null) g.appendChild(s('text', { x: cx, y: cy + 3.8 }, m.label));
    layer.appendChild(g);
    return g;
  }

  const wrap = document.createElement('div');
  wrap.className = 'fb-wrap' + (opts.fit ? ' fit' : '');
  wrap.appendChild(svg);
  wrap.update = (markers) => {
    while (layer.firstChild) layer.removeChild(layer.firstChild);
    (markers || []).forEach(drawMarker);
  };
  wrap.flash = (m, ms = 700) => {
    const g = drawMarker(m);
    if (g) setTimeout(() => g.remove(), ms);
  };
  wrap.update(opts.markers);
  return wrap;
}
