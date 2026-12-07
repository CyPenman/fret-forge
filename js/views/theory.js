// Theory Guide: an A–Z of every term in plain English, plus the pop-up used by [[term]] links everywhere.
import { h, clear, modal, term } from '../lib/ui.js';
import { GROUPS, TERMS, TERM_BY_ID } from '../content/glossary.js';
import { SCALE_GUIDE, SCALE_ORDER } from '../content/scaleguide.js';
import { SCALES } from '../lib/theory.js';
import { renderBlocks } from './components.js';

let current = null;

function termBody(t) {
  const box = h('div.term-body');
  box.appendChild(h('p.lead', t.short));
  const cleanup = renderBlocks(box, t.body || []);
  const related = (t.see || []).filter((id) => TERM_BY_ID[id] && id !== t.id);
  if (related.length) box.appendChild(h('div.related', h('span.muted', 'Related: '), ...related.map((id) => term(id, TERM_BY_ID[id].term))));
  return { box, cleanup };
}

/** Pop-up explanation for a glossary term. Only one is open at a time. */
export function openTerm(id) {
  const t = TERM_BY_ID[id];
  if (current) current.close();
  if (!t) return;
  const { box, cleanup } = termBody(t);
  const more = h('a.btn.sm', { href: `#/theory/${t.id}` }, '📖 Open in the Theory Guide');
  const m = modal(h('div', box, h('div.row.between', { style: { marginTop: '12px' } }, more, h('button.btn.primary.sm', { type: 'button', onclick: () => m.close() }, 'Got it'))), {
    title: t.term,
    wide: true,
    onClose: () => {
      cleanup();
      if (current === m) current = null;
    },
  });
  m.box.parentElement.classList.add('term-modal');
  more.addEventListener('click', () => m.close());
  m.box.addEventListener('click', (e) => {
    if (e.target.closest('a[href^="#"]')) m.close();
  });
  current = m;
}

export function closeTerm() {
  if (current) current.close();
}

function termPage(root, t) {
  const group = GROUPS.find((g) => g.id === t.group);
  const inGroup = TERMS.filter((x) => x.group === t.group);
  const i = inGroup.indexOf(t);
  root.appendChild(h('a.muted', { href: '#/theory', style: { textDecoration: 'none' } }, `‹ Theory Guide · ${group ? group.title : ''}`));
  root.appendChild(h('h1', { style: { marginTop: '8px' } }, t.term));
  const { box, cleanup } = termBody(t);
  root.appendChild(h('div.card', box));
  const prev = inGroup[i - 1];
  const next = inGroup[i + 1];
  root.appendChild(
    h('div.row.between', { style: { marginTop: '6px' } },
      prev ? h('a.btn.sm', { href: `#/theory/${prev.id}` }, `‹ ${prev.term}`) : h('span'),
      next ? h('a.btn.sm', { href: `#/theory/${next.id}` }, `${next.term} ›`) : h('a.btn.sm', { href: '#/theory' }, 'All terms'),
    ),
  );
  return cleanup;
}

function scaleList() {
  const card = h('div.card', h('h2', { style: { marginTop: 0 } }, '🗺 Every scale, broken down'), h('p.muted', { style: { fontSize: '0.88rem' } }, 'What each scale is, how it\'s built note by note, how it sounds, and where you\'ll hear it — with the fretboard and sound.'));
  for (const id of SCALE_ORDER) {
    const g = SCALE_GUIDE[id];
    card.appendChild(h('a.list-item', { href: `#/tool/scales?scale=${id}&key=${g.key}` }, h('span.ico', g.icon), h('div.grow', h('b', SCALES[id].name), h('div.meta', g.nick)), h('span.go', '›')));
  }
  return card;
}

export function render(root, { params }) {
  if (params && params[0]) {
    const t = TERM_BY_ID[params[0]];
    if (t) return termPage(root, t);
  }
  root.appendChild(h('h1', 'Theory Guide'));
  root.appendChild(h('p.muted', 'Every word in Fret Forge explained in plain English, with examples you can see on the fretboard and hear. Anywhere in the app, tap a word with a dotted underline — like ', term('root'), ' — to see its explanation.'));

  const search = h('input', { type: 'search', placeholder: 'Search: root, ♭3, octave, palm mute…', 'aria-label': 'Search the Theory Guide' });
  const results = h('div');
  root.appendChild(h('div.card.tight', search, results));

  const start = h('div.card.hero',
    h('h2', { style: { marginTop: 0 } }, '⭐ New to theory? Start here'),
    h('p', { style: { fontSize: '0.92rem' } }, 'The ', h('b', 'Theory from Zero'), ' unit walks through these ideas in order, with sounds and short quizzes. Or read the six key words below.'),
    h('a.btn.primary.block', { href: '#/lesson/l0-1' }, '▶ Start Theory from Zero'),
  );
  root.appendChild(start);

  const groupsBox = h('div');
  for (const g of GROUPS) {
    const card = h('div.card', h('h2', { style: { marginTop: 0 } }, `${g.icon} ${g.title}`), h('p.muted', { style: { fontSize: '0.85rem', marginTop: '-4px' } }, g.desc));
    for (const t of TERMS.filter((x) => x.group === g.id)) {
      card.appendChild(h('a.list-item', { href: `#/theory/${t.id}` }, h('div.grow', h('b', t.term), h('div.meta', t.short)), h('span.go', '›')));
    }
    groupsBox.appendChild(card);
    if (g.id === 'intervals') groupsBox.appendChild(scaleList());
  }
  root.appendChild(groupsBox);

  const norm = (s) => s.toLowerCase().replace(/#/g, '♯').replace(/\bb(\d)/g, '♭$1');
  search.addEventListener('input', () => {
    const q = norm(search.value.trim());
    clear(results);
    groupsBox.style.display = q ? 'none' : '';
    start.style.display = q ? 'none' : '';
    if (!q) return;
    const hits = TERMS.filter((t) => norm([t.term, ...(t.aka || []), t.short].join(' ')).includes(q));
    const scaleHits = SCALE_ORDER.filter((id) => norm(SCALES[id].name + ' ' + SCALE_GUIDE[id].nick).includes(q));
    if (!hits.length && !scaleHits.length) results.appendChild(h('p.muted', 'Nothing found — try a simpler word.'));
    for (const t of hits) results.appendChild(h('a.list-item', { href: `#/theory/${t.id}` }, h('div.grow', h('b', t.term), h('div.meta', t.short)), h('span.go', '›')));
    for (const id of scaleHits) results.appendChild(h('a.list-item', { href: `#/tool/scales?scale=${id}&key=${SCALE_GUIDE[id].key}` }, h('span.ico', SCALE_GUIDE[id].icon), h('div.grow', h('b', SCALES[id].name), h('div.meta', SCALE_GUIDE[id].nick)), h('span.go', '›')));
  });
}
