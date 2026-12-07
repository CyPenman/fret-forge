import { h } from '../lib/ui.js';
import { mountGame } from '../games/index.js';

export function render(root, { params, query }) {
  root.appendChild(h('a.muted', { href: '#/practice', style: { textDecoration: 'none' } }, '‹ Practice'));
  const box = h('div.card', { style: { marginTop: '8px' } });
  root.appendChild(box);
  const g = mountGame(box, params[0], { query, strings: query.strings });
  return () => g.destroy();
}
