// Legato Riffs: hammer-on and pull-off riffs from real metal songs, each with the
// core move broken out, the riff itself, and a source credit. A standalone section,
// like the Scale Explorer: list of riffs, then one riff at a time.
//
// The riffs come from a riff pack file the player loads on their phone (see content/riffs.js);
// this screen only shows what is stored on the device.
import { h, seg, mdEl, md, term, toast, confirmDialog } from '../lib/ui.js';
import * as store from '../lib/store.js';
import { TUNINGS } from '../lib/theory.js';
import { exerciseCard } from './components.js';
import { LEVELS, LEGATO_RULES, riffExercise, coreExercise, loadPack, savePack, removePack } from '../content/riffs.js';

export async function render(root, { query }) {
  const box = h('div');
  root.appendChild(box);
  let cleanup = null;
  const draw = async () => {
    if (cleanup) cleanup();
    cleanup = null;
    const pack = await loadPack();
    box.innerHTML = '';
    const riff = pack && pack.riffs.find((r) => r.id === query.riff);
    if (riff) cleanup = renderRiff(box, root, riff, pack.riffs);
    else renderList(box, query, pack, draw);
  };
  await draw();
  return () => cleanup && cleanup();
}

function renderList(root, query, pack, redraw) {
  let level = LEVELS[query.level] ? +query.level : 0;
  root.appendChild(h('h1', { style: { marginTop: '8px' } }, 'Legato Riffs'));
  root.appendChild(h('p.muted', { html: md('Famous metal riffs built on [[hammer-on|hammer-ons]] and [[pull-off|pull-offs]], so your fretting hand learns [[legato]] from the songs it comes from. Each one is a short excerpt: the core move first, then the riff.') }));
  if (!pack) {
    root.appendChild(
      h('div.card.sg-section',
        h('div.stat-label', '📦 Load your riff pack'),
        mdEl('p', 'The riffs are excerpts of real songs, so they are not built into the app. They come in a **riff pack** file (`fret-forge-riff-pack.json`) that you load once on this phone. Like your tabs, it stays on this device only and is saved in **Settings → Back up**.'),
        packButton('📂 Load riff pack', 'primary', redraw),
      ),
    );
    root.appendChild(rulesCard(false));
    return;
  }
  root.appendChild(rulesCard(true));
  const RIFFS = pack.riffs;

  const list = h('div');
  const draw = () => {
    list.innerHTML = '';
    const shown = RIFFS.filter((r) => !level || r.level === level);
    for (const r of shown) {
      const rec = store.exRec(riffExercise(r).id);
      list.appendChild(
        h('a.list-item', { href: `#/tool/legato?riff=${r.id}` },
          h('span.ico', r.icon || '🎸'),
          h('div.grow',
            h('b', r.song),
            h('div.meta', `${r.artist} · ${r.part}`),
            h('div.meta', `${LEVELS[r.level].icon} ${r.moves.join(' · ')}${r.tuning !== 'std' ? ' · ' + TUNINGS[r.tuning].name.replace(/ \(.*\)/, '') : ''}`),
          ),
          rec.bestBpm ? h('span.chip.ok', `${rec.bestBpm} BPM`) : null,
          h('span.go', '›'),
        ),
      );
    }
  };
  root.appendChild(
    h('div.row.between', { style: { margin: '16px 2px 8px' } },
      h('span.section-title', { style: { margin: 0 } }, `${RIFFS.length} riffs`),
      seg([[0, 'All'], ...Object.entries(LEVELS).map(([k, v]) => [+k, v.title])], level, (v) => { level = v; draw(); }),
    ),
  );
  root.appendChild(list);
  draw();

  root.appendChild(
    h('div.card.tight', { style: { marginTop: '14px', fontSize: '0.85rem' } },
      h('div.stat-label', '📦 Riff pack'),
      h('p', { style: { margin: '4px 0 8px' } }, `${pack.name}: ${RIFFS.length} riffs${pack.loadedAt ? `, loaded ${pack.loadedAt}` : ''}. Stored on this device only, and included in Settings → Back up.`),
      h('div.row', { style: { gap: '6px' } },
        packButton('Replace', 'sm', redraw),
        h('button.btn.sm.ghost', {
          type: 'button',
          onclick: async () => {
            if (!(await confirmDialog('Remove the riff pack from this device? Your tempo records stay, and you can load the pack again later.', 'Remove'))) return;
            await removePack();
            toast('Riff pack removed');
            redraw();
          },
        }, 'Remove'),
      ),
    ),
  );
}

/** A button that opens a riff pack file, checks it, and stores it on this device. */
function packButton(label, cls, redraw) {
  const input = h('input', { type: 'file', accept: '.json,application/json', style: { display: 'none' } });
  input.addEventListener('change', async () => {
    const file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    try {
      const n = await savePack(await file.text());
      toast(`🤘 Loaded ${n} riffs`);
      redraw();
    } catch (e) {
      toast(`Couldn't load that file: ${e.message}`);
    }
  });
  return h('span', input, h('button.btn.' + cls, { type: 'button', onclick: () => input.click() }, label));
}

function renderRiff(root, page, r, RIFFS) {
  const idx = RIFFS.indexOf(r);
  const prev = RIFFS[idx - 1];
  const next = RIFFS[idx + 1];
  const cards = [];
  const tuning = TUNINGS[r.tuning];

  // The tool shell's "‹ Practice" link becomes "‹ Legato Riffs" on a riff page.
  const back = page.querySelector('a.muted');
  if (back) Object.assign(back, { href: '#/tool/legato', textContent: '‹ Legato Riffs' });
  root.appendChild(h('div.stat-label', { style: { marginTop: '10px' } }, `${r.artist} · ${r.year}`));
  root.appendChild(h('h1', { style: { margin: '2px 0 4px' } }, r.song));
  root.appendChild(h('p.muted', { style: { marginTop: 0 } }, r.part));
  root.appendChild(
    h('div.row', { style: { gap: '6px', marginBottom: '10px' } },
      h('span.chip.hand-fret', `${LEVELS[r.level].icon} ${LEVELS[r.level].title}`),
      h('span.chip', `🎚 ${tuning.name}`),
      h('span.chip', `⏱ ≈${r.bpm[1]} BPM on the record`),
    ),
  );

  root.appendChild(
    h('div.card.sg-section',
      h('div.stat-label', '🌊 What makes it legato'),
      mdEl('p', r.about),
      r.tuning !== 'std' ? h('div.tip', { html: md(tuningTip(r.tuning)) }) : null,
    ),
  );

  if (r.core) {
    root.appendChild(h('div.section-title', 'Step 1 · The core move'));
    root.appendChild(mdEl('p.muted', r.core.text));
    const c = exerciseCard(coreExercise(r), { titleLink: false });
    cards.push(c);
    root.appendChild(c.el);
  }

  root.appendChild(h('div.section-title', r.core ? 'Step 2 · The riff' : 'The riff'));
  const full = exerciseCard(riffExercise(r), { titleLink: false });
  cards.push(full);
  root.appendChild(full.el);

  root.appendChild(
    h('div.card.sg-section',
      h('h3', { style: { marginTop: 0 } }, '🖐 How to play it'),
      h('ol.improv-steps', r.steps.map((s) => h('li', { html: md(s) }))),
      h('p.muted', { style: { fontSize: '0.85rem', marginBottom: 0 } }, `Work up from ${r.bpm[0]} BPM with 📈 Speed up. The record is about ${r.bpm[1]} BPM; tap ✓ Played it clean when a tempo feels easy, so your best is tracked.`),
    ),
  );

  root.appendChild(rulesCard(true));

  root.appendChild(
    h('div.card.tight', { style: { fontSize: '0.85rem' } },
      h('div.stat-label', 'Source'),
      h('p', { style: { margin: '4px 0 0' } },
        'Excerpt transcribed from ',
        h('a', { href: r.source.url, target: '_blank', rel: 'noopener' }, r.source.name),
        r.source.note ? `. ${r.source.note}` : '.',
      ),
      h('p.muted', { style: { margin: '6px 0 0' } }, `"${r.song}" is by ${r.artist}. This is a few bars of it, kept for personal practice.`),
    ),
  );

  root.appendChild(
    h('div.grid2', { style: { marginTop: '12px' } },
      prev ? h('a.btn', { href: `#/tool/legato?riff=${prev.id}` }, `‹ ${prev.song}`) : h('span'),
      next ? h('a.btn', { href: `#/tool/legato?riff=${next.id}` }, `${next.song} ›`) : h('a.btn', { href: '#/tool/legato' }, 'All riffs ›'),
    ),
  );

  return () => cards.forEach((c) => c.destroy());
}

function rulesCard(collapsed) {
  const body = [
    h('ol.improv-steps', LEGATO_RULES.map((t) => h('li', { html: md(t) }))),
    h('p.muted', { style: { fontSize: '0.85rem', margin: 0 } }, 'New to it? The ', h('a', { href: '#/exercise/legato-box1' }, 'Box 1 Legato'), ' and ', h('a', { href: '#/exercise/legato-rolls' }, 'Legato Rolls'), ' exercises build the basic moves.'),
  ];
  if (collapsed) return h('details.card.sg-section', h('summary', h('b', '✋ The five legato rules')), ...body);
  return h('div.card.sg-section', h('div.stat-label', '✋ The five legato rules'), ...body, h('div.tab-help', '❔ ', term('hammer-on', 'h = hammer-on'), ' · ', term('pull-off', 'p = pull-off'), ' · ', term('legato', 'what legato means')));
}

function tuningTip(t) {
  const name = TUNINGS[t].name;
  if (t.startsWith('drop')) return `**Tuning: ${name}** (${TUNINGS[t].midi.map((m) => stringName(m)).join(' ')}, low to high). The riff uses the dropped low string, so tune down to play it as written. The player below sounds in ${name}.`;
  const semis = TUNINGS.std.midi[5] - TUNINGS[t].midi[5];
  return `**Tuning: ${name}.** Tune down to play along with the record, or play it in standard: the frets are the same, it just sounds ${semis === 1 ? 'a half step' : semis + ' half steps'} higher. The player below sounds in ${name}.`;
}

function stringName(midi) {
  return ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'][midi % 12];
}
