import { h, seg, toast, uid } from '../lib/ui.js';
import * as store from '../lib/store.js';
import { idbSet } from '../lib/db.js';
import { parseTextTab, guessMeta } from '../lib/texttab.js';

const DEFAULT_SECTIONS = 'Intro, Verse, Chorus, Bridge, Solo, Outro';

function splitName(fileName) {
  const base = fileName.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').trim();
  const m = /^(.+?)\s+-\s+(.+)$/.exec(base);
  return m ? { artist: m[1].trim(), title: m[2].trim() } : { title: base, artist: '' };
}

export function render(root) {
  let mode = 'text';
  let shared = null;
  try {
    shared = JSON.parse(sessionStorage.getItem('ff.share') || 'null');
    sessionStorage.removeItem('ff.share');
  } catch (e) {
    /* ignore */
  }
  if (shared && shared.url && !shared.text) mode = 'link';

  root.appendChild(h('a.muted', { href: '#/tabs', style: { textDecoration: 'none' } }, '‹ Tabs'));
  root.appendChild(h('h1', { style: { marginTop: '8px' } }, 'Add a song'));
  const body = h('div');
  root.appendChild(h('div', { style: { margin: '6px 0 12px' } }, seg([['text', '📄 Paste text'], ['gp', '🎼 Guitar Pro'], ['link', '🔗 Link']], mode, (v) => { mode = v; draw(); }, 'full')));
  root.appendChild(body);

  const title = h('input', { type: 'text', placeholder: 'Song title' });
  const artist = h('input', { type: 'text', placeholder: 'Artist' });
  const status = { v: 'learning' };
  const meta = () =>
    h('div',
      h('div.grid2', h('label.field', h('span', 'Title'), title), h('label.field', h('span', 'Artist'), artist)),
      h('label.field', h('span', 'Status'), seg([['learning', 'Learning'], ['wish', 'Wishlist'], ['done', 'Can play']], status.v, (v) => (status.v = v), 'full')),
    );

  function save(song) {
    store.upsertSong(song);
    toast('Saved to your tabs');
    location.hash = `#/song/${song.id}`;
  }
  const base = (kind) => ({ id: uid(), kind, title: title.value.trim() || 'Untitled', artist: artist.value.trim(), status: status.v, sections: [], createdAt: Date.now(), minutes: 0 });

  function draw() {
    body.innerHTML = '';
    if (mode === 'text') {
      const ta = h('textarea', { placeholder: 'Paste the tab here…\n\n[Intro]\ne|-----------------|\nB|-----------------|\n…', spellcheck: false });
      if (shared && shared.text) ta.value = shared.text;
      const info = h('p.muted', { style: { fontSize: '0.85rem' } });
      const analyse = () => {
        if (!ta.value.trim()) return (info.textContent = '');
        const p = parseTextTab(ta.value);
        const m = guessMeta(ta.value);
        if (m.title && !title.value) title.value = m.title;
        if (m.artist && !artist.value) artist.value = m.artist;
        const tabs = p.sections.reduce((a, s) => a + s.blocks.filter((b) => b.type === 'tab').length, 0);
        info.textContent = `Found ${p.sections.length} section${p.sections.length === 1 ? '' : 's'} and ${tabs} tab staff block${tabs === 1 ? '' : 's'}${m.bpm ? ` · ${m.bpm} BPM` : ''}${m.tuning ? ` · tuning: ${m.tuning}` : ''}.`;
      };
      ta.addEventListener('input', analyse);
      body.append(
        h('div.card',
          h('p.muted', { style: { fontSize: '0.88rem' } }, 'On Ultimate Guitar (or any tab site) select the tab text, copy, and paste it here. Section labels like [Verse] or [Chorus] become your practice checklist.'),
          ta, info, meta(),
          h('button.btn.primary.block', {
            type: 'button',
            onclick: async () => {
              if (!ta.value.trim()) return toast('Paste a tab first');
              const p = parseTextTab(ta.value);
              const m = guessMeta(ta.value);
              const song = base('text');
              const withTab = p.sections.filter((s) => s.blocks.some((b) => b.type === 'tab'));
              song.sections = (withTab.length ? withTab : p.sections).map((s) => ({ name: s.name, status: 0 }));
              if (!song.sections.length) song.sections = [{ name: 'Whole song', status: 0 }];
              song.bpm = m.bpm || null;
              song.tuning = m.tuning || '';
              if (shared && shared.url) song.url = shared.url;
              await idbSet('tab:' + song.id, ta.value);
              save(song);
            },
          }, 'Save tab'),
        ),
      );
      if (shared && shared.text) analyse();
    } else if (mode === 'gp') {
      let file = null;
      const finfo = h('p.muted');
      const input = h('input', {
        type: 'file',
        accept: '.gp,.gp3,.gp4,.gp5,.gpx,.gp7,.musicxml,.mxl,.xml,.cap,application/octet-stream',
        onchange: () => {
          file = input.files[0];
          if (!file) return;
          finfo.textContent = `${file.name} · ${(file.size / 1024).toFixed(0)} KB`;
          const n = splitName(file.name);
          if (!title.value) title.value = n.title;
          if (!artist.value) artist.value = n.artist;
        },
      });
      body.append(
        h('div.card',
          h('p.muted', { style: { fontSize: '0.88rem' } }, 'Download a Guitar Pro file (.gp, .gp5, .gpx…) or MusicXML to your phone, then pick it here. Fret Forge shows the tab, plays it back, slows it down and loops sections.'),
          h('button.btn.block', { type: 'button', style: { marginBottom: '8px' }, onclick: () => input.click() }, '📂 Choose file'),
          input,
          finfo,
          meta(),
          h('button.btn.primary.block', {
            type: 'button',
            onclick: async () => {
              if (!file) return toast('Choose a file first');
              const buf = await file.arrayBuffer();
              const song = base('gp');
              song.fileName = file.name;
              song.sections = [];
              await idbSet('file:' + song.id, buf);
              save(song);
            },
          }, 'Save'),
        ),
      );
      input.style.display = 'none';
    } else {
      const url = h('input', { type: 'url', placeholder: 'https://www.songsterr.com/a/wsa/…' });
      if (shared && shared.url) url.value = shared.url;
      if (shared && shared.title && !title.value) title.value = shared.title.replace(/\s*(tab|tabs|chords|guitar pro).*$/i, '').trim();
      const secs = h('input', { type: 'text', value: DEFAULT_SECTIONS });
      body.append(
        h('div.card',
          h('p.muted', { style: { fontSize: '0.88rem' } }, 'Songsterr and some sites do not allow downloads — save the link here, play along there, and track your progress section by section in Fret Forge.'),
          h('label.field', h('span', 'Link'), url),
          meta(),
          h('label.field', h('span', 'Sections to track (comma separated)'), secs),
          h('button.btn.primary.block', {
            type: 'button',
            onclick: () => {
              if (!url.value.trim()) return toast('Add the link');
              const song = base('link');
              song.url = url.value.trim();
              song.sections = secs.value.split(',').map((s) => s.trim()).filter(Boolean).map((name) => ({ name, status: 0 }));
              save(song);
            },
          }, 'Save link'),
        ),
      );
    }
  }
  if (shared && shared.title) title.value = shared.title;
  draw();
}
