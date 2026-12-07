import { h, progressBar, seg } from '../lib/ui.js';
import * as store from '../lib/store.js';

const KIND_ICON = { text: '📄', gp: '🎼', link: '🔗' };
const STATUS = { wish: 'Wishlist', learning: 'Learning', done: 'Can play' };

export function render(root) {
  root.appendChild(h('div.row.between', h('h1', { style: { margin: 0 } }, 'Your tabs'), h('a.btn.primary', { href: '#/tabs/add' }, '+ Add')));
  root.appendChild(h('p.muted', { style: { marginTop: '6px' } }, 'Bring in tabs from Ultimate Guitar, Songsterr, Guitar Pro files and more. They are stored only on this phone — never uploaded.'));
  const songs = store.state.songs;
  if (!songs.length) {
    root.appendChild(
      h('div.card.empty',
        h('span.e', '🎸'),
        h('p', 'No songs yet.'),
        h('p.muted', { style: { fontSize: '0.9rem' } }, 'Paste a text tab, open a Guitar Pro file, or save a Songsterr link. Then track each section from "new" to "nailed".'),
        h('a.btn.primary', { href: '#/tabs/add' }, 'Add your first song'),
      ),
    );
    return;
  }
  let filter = 'learning';
  const list = h('div');
  const draw = () => {
    list.innerHTML = '';
    const shown = songs.filter((s) => filter === 'all' || (s.status || 'learning') === filter);
    if (!shown.length) list.appendChild(h('p.muted.empty', 'Nothing here yet.'));
    for (const sg of shown) {
      const p = store.songProgress(sg);
      list.appendChild(
        h('a.list-item', { href: `#/song/${sg.id}` },
          h('span.ico', KIND_ICON[sg.kind] || '🎵'),
          h('div.grow', h('b', sg.title || 'Untitled'), h('div.meta', [sg.artist, sg.sections.length ? `${sg.sections.length} sections · ${Math.round(p * 100)}%` : null, sg.minutes ? `${Math.round(sg.minutes)} min practised` : null].filter(Boolean).join(' · ')), sg.sections.length ? progressBar(p, 'thin') : null),
          h('span.go', '›'),
        ),
      );
    }
  };
  root.appendChild(h('div', { style: { margin: '10px 0' } }, seg([['learning', 'Learning'], ['wish', 'Wishlist'], ['done', 'Can play'], ['all', 'All']], filter, (v) => { filter = v; draw(); }, 'full')));
  root.appendChild(list);
  draw();
}

export { STATUS };
