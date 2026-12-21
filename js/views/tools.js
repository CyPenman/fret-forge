import { h } from '../lib/ui.js';

const TOOLS = {
  tuner: () => import('./tool-tuner.js'),
  metronome: () => import('./tool-metronome.js'),
  jam: () => import('./tool-jam.js'),
  scales: () => import('./tool-scales.js'),
  riffs: () => import('./tool-riffs.js'),
  legato: () => import('./tool-riffs.js'),
};

export async function render(root, ctx) {
  const id = ctx.params[0];
  if (!TOOLS[id]) {
    root.appendChild(h('div.empty', h('span.e', '🤷'), 'Tool not found.'));
    return;
  }
  root.appendChild(h('a.muted', { href: '#/practice', style: { textDecoration: 'none' } }, '‹ Practice'));
  const mod = await TOOLS[id]();
  return mod.render(root, ctx);
}
