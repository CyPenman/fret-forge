// Song Riffs: riffs, licks, solos and whole song sections from the bands the player likes,
// split into parts (intro, verse, chorus, solo...). Each part has an optional core move,
// the part itself in the exercise player, and playing notes. Band profiles add the style,
// scales, tunings and tone. A standalone section, like the Scale Explorer.
//
// The songs come from a riff pack file the player loads on their phone (see content/riffs.js);
// this screen only shows what is stored on the device.
import { h, seg, select, mdEl, md, term, toast, confirmDialog } from '../lib/ui.js';
import * as store from '../lib/store.js';
import { TUNINGS, SCALES, prettyNote } from '../lib/theory.js';
import { exerciseCard } from './components.js';
import { LEVELS, TECHNIQUES, LEGATO_RULES, sectionExercise, coreExercise, loadPack, savePack, removePack } from '../content/riffs.js';

export async function render(root, { query }) {
  const box = h('div');
  root.appendChild(box);
  let cleanup = null;
  const draw = async () => {
    if (cleanup) cleanup();
    cleanup = null;
    const pack = await loadPack();
    box.innerHTML = '';
    const song = pack && pack.songs.find((s) => s.id === query.song);
    if (song) cleanup = renderSong(box, root, pack, song, query.part);
    else renderList(box, query, pack, draw);
  };
  await draw();
  return () => cleanup && cleanup();
}

const bandOf = (pack, song) => (song.band && pack.bands.find((b) => b.id === song.band)) || null;
const bandKey = (song) => song.band || 'artist:' + song.artist;
const songTechniques = (song) => [...new Set(song.sections.flatMap((s) => s.techniques))];
const tuningShort = (t) => TUNINGS[t].name.replace(/ \(.*\)/, '');

// ---------------------------------------------------------------- list
function renderList(root, query, pack, redraw) {
  root.appendChild(h('h1', { style: { marginTop: '8px' } }, 'Song Riffs'));
  root.appendChild(h('p.muted', 'Riffs, licks, solos and whole song sections from the bands you like, split into parts so you can learn a song one section at a time.'));

  if (!pack) {
    root.appendChild(
      h('div.card.sg-section',
        h('div.stat-label', '📦 Load your riff pack'),
        mdEl('p', 'The songs are excerpts of real songs, so they are not built into the app. They come in a **riff pack** file (`fret-forge-riff-pack.json`) that you load once on this phone. Like your tabs, it stays on this device only and is saved in **Settings → Back up**.'),
        packButton('📂 Load riff pack', 'primary', redraw),
      ),
    );
    return;
  }

  let band = query.band || '';
  let tech = TECHNIQUES[query.tech] ? query.tech : '';
  let level = LEVELS[query.level] ? +query.level : 0;

  // every band or artist in the pack, profiles first
  const groups = [];
  for (const s of pack.songs) if (!groups.some((g) => g.key === bandKey(s))) groups.push({ key: bandKey(s), name: bandOf(pack, s) ? bandOf(pack, s).name : s.artist, profile: !!bandOf(pack, s) });
  groups.sort((a, b) => b.profile - a.profile);
  if (band && !groups.some((g) => g.key === band)) band = '';
  const techsInPack = Object.keys(TECHNIQUES).filter((t) => pack.songs.some((s) => songTechniques(s).includes(t)));
  if (tech && !techsInPack.includes(tech)) tech = '';

  const profileBox = h('div');
  const list = h('div');
  const countEl = h('span.section-title', { style: { margin: 0 } });
  const draw = () => {
    history.replaceState(null, '', `#/tool/riffs?${new URLSearchParams({ ...(band && { band }), ...(tech && { tech }), ...(level && { level }) })}`);
    profileBox.innerHTML = '';
    const prof = band && pack.bands.find((b) => b.id === band);
    if (prof) profileBox.appendChild(bandCard(prof, pack));
    if (tech === 'legato' || tech === 'open-string') profileBox.appendChild(rulesCard());
    list.innerHTML = '';
    let n = 0;
    for (const g of groups) {
      if (band && g.key !== band) continue;
      const songs = pack.songs.filter((s) => bandKey(s) === g.key);
      const items = [];
      for (const s of songs) {
        const secs = s.sections.filter((x) => (!tech || x.techniques.includes(tech)) && (!level || x.level === level));
        if (!secs.length) continue;
        n++;
        const best = secs.map((x) => store.exRec(sectionExercise(s, x).id).bestBpm).filter(Boolean).length;
        const lv = [...new Set(secs.map((x) => x.level))].sort().map((l) => LEVELS[l].icon).join('');
        const href = `#/tool/riffs?song=${s.id}` + (secs.length < s.sections.length ? `&part=${secs[0].id}` : '');
        items.push(
          h('a.list-item', { href },
            h('span.ico', s.icon || '🎸'),
            h('div.grow',
              h('b', s.title),
              h('div.meta', `${s.artist} · ${s.year}${s.tuning !== 'std' ? ' · ' + tuningShort(s.tuning) : ''}`),
              h('div.meta', `${lv} ${secs.map((x) => x.name).join(' · ')}`),
            ),
            best ? h('span.chip.ok', `✓ ${best}/${secs.length}`) : null,
            h('span.go', '›'),
          ),
        );
      }
      if (!items.length) continue;
      if (!band) list.appendChild(h('h3', { style: { margin: '16px 2px 8px' } }, g.name));
      list.append(...items);
    }
    countEl.textContent = `${n} song${n === 1 ? '' : 's'}`;
    if (!n) list.appendChild(h('div.empty', h('span.e', '🤷'), 'Nothing matches those filters.'));
  };

  root.appendChild(
    h('div.card',
      h('div.grid2',
        h('label.field', h('span', 'Band'), select([['', 'All bands'], ...groups.map((g) => [g.key, g.name])], band, (v) => { band = v; draw(); })),
        h('label.field', h('span', 'Technique'), select([['', 'Any technique'], ...techsInPack.map((t) => [t, TECHNIQUES[t]])], tech, (v) => { tech = v; draw(); })),
      ),
      h('div.row.between', h('span.stat-label', 'Level'), seg([[0, 'All'], ...Object.entries(LEVELS).map(([k, v]) => [+k, v.title])], level, (v) => { level = v; draw(); })),
    ),
  );
  root.appendChild(profileBox);
  root.appendChild(h('div.row.between', { style: { margin: '14px 2px 0' } }, countEl, h('span.muted', { style: { fontSize: '0.8rem' } }, '✓ = parts with a logged tempo')));
  root.appendChild(list);
  draw();

  const sections = pack.songs.reduce((a, s) => a + s.sections.length, 0);
  root.appendChild(
    h('div.card.tight', { style: { marginTop: '14px', fontSize: '0.85rem' } },
      h('div.stat-label', '📦 Riff pack'),
      h('p', { style: { margin: '4px 0 8px' } }, `${pack.name}: ${pack.songs.length} songs, ${sections} parts${pack.loadedAt ? `, loaded ${pack.loadedAt}` : ''}. Stored on this device only, and included in Settings → Back up.`),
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

/** Band profile: style, the tunings and techniques in the pack, scales, tone and tips. */
function bandCard(b, pack) {
  const songs = pack.songs.filter((s) => s.band === b.id);
  const tunings = [...new Set(songs.map((s) => s.tuning))].map((t) => `${TUNINGS[t].name} (${songs.filter((s) => s.tuning === t).map((s) => s.title).join(', ')})`);
  const techs = Object.keys(TECHNIQUES).filter((t) => songs.some((s) => songTechniques(s).includes(t)));
  const easiest = songs.flatMap((s) => s.sections.map((x) => ({ s, x }))).sort((a, c) => a.x.level - c.x.level).slice(0, 3);
  return h('details.card.sg-section', { open: true },
    h('summary', h('b', `🤘 ${b.name}`)),
    mdEl('p', b.about),
    b.style && b.style.length ? h('ul', b.style.map((t) => h('li', { html: md(t) }))) : null,
    h('h3', 'Tunings in your pack'),
    h('ul', tunings.map((t) => h('li', t))),
    h('h3', 'Techniques to work on'),
    h('div.row', { style: { gap: '6px' } }, techs.map((t) => h('a.chip', { href: `#/tool/riffs?band=${b.id}&tech=${t}` }, TECHNIQUES[t]))),
    b.scales && b.scales.length
      ? [h('h3', 'Scales to know'), ...b.scales.map((s) => h('a.list-item', { href: `#/tool/scales?key=${encodeURIComponent(s.key)}&scale=${s.scale}` }, h('span.ico', '🗺'), h('div.grow', h('b', `${prettyNote(s.key)} ${SCALES[s.scale].name}`), h('div.meta', { html: md(s.why) })), h('span.go', '›')))]
      : null,
    b.tone ? [h('h3', '🔊 Tone'), mdEl('p', b.tone)] : null,
    b.tips && b.tips.length ? [h('h3', '💡 Practice tips'), h('ul', b.tips.map((t) => h('li', { html: md(t) })))] : null,
    easiest.length ? [h('h3', 'Start here'), ...easiest.map(({ s, x }) => h('a.list-item', { href: `#/tool/riffs?song=${s.id}&part=${x.id}` }, h('span.ico', LEVELS[x.level].icon), h('div.grow', h('b', `${s.title} · ${x.name}`), h('div.meta', x.techniques.map((t) => TECHNIQUES[t]).join(' · '))), h('span.go', '›')))] : null,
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
      toast(`🤘 Loaded ${n.songs} songs (${n.sections} parts)`);
      redraw();
    } catch (e) {
      toast(`Couldn't load that file: ${e.message}`);
    }
  });
  return h('span', input, h('button.btn.' + cls, { type: 'button', onclick: () => input.click() }, label));
}

// ---------------------------------------------------------------- one song
function renderSong(root, page, pack, song, partId) {
  const idx = pack.songs.indexOf(song);
  const prevSong = pack.songs[idx - 1];
  const nextSong = pack.songs[idx + 1];
  const tuning = TUNINGS[song.tuning];
  const band = bandOf(pack, song);
  let cards = [];

  // The tool shell's "‹ Practice" link becomes "‹ Song Riffs" on a song page.
  const back = page.querySelector('a.muted');
  if (back) Object.assign(back, { href: '#/tool/riffs' + (song.band ? `?band=${song.band}` : ''), textContent: '‹ Song Riffs' });

  root.appendChild(h('div.stat-label', { style: { marginTop: '10px' } }, `${song.artist} · ${song.year}`));
  root.appendChild(h('h1', { style: { margin: '2px 0 6px' } }, song.title));
  root.appendChild(
    h('div.row', { style: { gap: '6px', marginBottom: '10px' } },
      h('span.chip', `🎚 ${tuning.name}`),
      h('span.chip', `⏱ ≈${song.bpm} BPM on the record`),
      h('span.chip', `${song.sections.length} part${song.sections.length === 1 ? '' : 's'}`),
      band ? h('a.chip', { href: `#/tool/riffs?band=${band.id}` }, `🤘 ${band.name}`) : null,
    ),
  );
  root.appendChild(
    h('div.card.sg-section',
      mdEl('p', song.about),
      song.tuning !== 'std' ? h('div.tip', { html: md(tuningTip(song.tuning)) }) : null,
    ),
  );

  let sec = song.sections.find((s) => s.id === partId) || song.sections[0];
  const partSeg = h('div');
  const body = h('div');
  root.appendChild(h('div.section-title', 'Parts of the song'));
  root.appendChild(partSeg);
  root.appendChild(body);

  const destroy = () => {
    cards.forEach((c) => c.destroy());
    cards = [];
  };
  const show = (s, scroll) => {
    sec = s;
    destroy();
    history.replaceState(null, '', `#/tool/riffs?song=${song.id}&part=${s.id}`);
    partSeg.innerHTML = '';
    partSeg.appendChild(seg(song.sections.map((x) => [x.id, x.name]), s.id, (v) => show(song.sections.find((x) => x.id === v), false), 'full'));
    body.innerHTML = '';
    drawSection(body, song, s, cards);
    const i = song.sections.indexOf(s);
    const nx = song.sections[i + 1];
    body.appendChild(
      h('div.grid2', { style: { marginTop: '12px' } },
        i > 0 ? h('button.btn', { type: 'button', onclick: () => show(song.sections[i - 1], true) }, `‹ ${song.sections[i - 1].name}`) : h('span'),
        nx ? h('button.btn', { type: 'button', onclick: () => show(nx, true) }, `${nx.name} ›`) : h('span'),
      ),
    );
    if (scroll) partSeg.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  show(sec, false);

  root.appendChild(
    h('div.card.tight', { style: { fontSize: '0.85rem', marginTop: '14px' } },
      h('div.stat-label', 'Source'),
      h('p', { style: { margin: '4px 0 0' } },
        'Transcribed from ',
        h('a', { href: song.source.url, target: '_blank', rel: 'noopener' }, song.source.name),
        song.source.note ? `. ${song.source.note}` : '.',
      ),
      h('p.muted', { style: { margin: '6px 0 0' } }, `"${song.title}" is by ${song.artist}. These parts are kept for personal practice.`),
    ),
  );
  root.appendChild(
    h('div.grid2', { style: { marginTop: '12px' } },
      prevSong ? h('a.btn', { href: `#/tool/riffs?song=${prevSong.id}` }, `‹ ${prevSong.title}`) : h('span'),
      nextSong ? h('a.btn', { href: `#/tool/riffs?song=${nextSong.id}` }, `${nextSong.title} ›`) : h('a.btn', { href: '#/tool/riffs' }, 'All songs ›'),
    ),
  );
  return destroy;
}

function drawSection(body, song, sec, cards) {
  const b = sectionExercise(song, sec).bpm;
  body.appendChild(
    h('div.card.sg-section',
      h('div.row.between', h('h2', { style: { margin: 0 } }, sec.name), h('span.chip.hand-fret', `${LEVELS[sec.level].icon} ${LEVELS[sec.level].title}`)),
      h('div.row', { style: { gap: '6px', margin: '8px 0' } }, sec.techniques.map((t) => h('a.chip', { href: `#/tool/riffs?tech=${t}` }, TECHNIQUES[t]))),
      mdEl('p', sec.text),
    ),
  );
  if (sec.core) {
    body.appendChild(h('div.section-title', 'Step 1 · The core move'));
    body.appendChild(mdEl('p.muted', sec.core.text));
    const c = exerciseCard(coreExercise(song, sec), { titleLink: false, partName: 'move' });
    cards.push(c);
    body.appendChild(c.el);
    body.appendChild(h('div.section-title', 'Step 2 · The whole part'));
  }
  const full = exerciseCard(sectionExercise(song, sec), { titleLink: false, partName: 'part' });
  cards.push(full);
  body.appendChild(full.el);
  body.appendChild(
    h('div.card.sg-section',
      sec.steps && sec.steps.length ? [h('h3', { style: { marginTop: 0 } }, '🖐 How to play it'), h('ol.improv-steps', sec.steps.map((s) => h('li', { html: md(s) })))] : null,
      h('p.muted', { style: { fontSize: '0.85rem', marginBottom: 0 } }, `Work up from ${b[0]} BPM with 📈 Speed up. The goal is ${b[1]} BPM; tap ✓ Played it clean when a tempo feels easy, so your best is tracked.`),
    ),
  );
  if (sec.techniques.includes('legato') || sec.techniques.includes('open-string')) body.appendChild(rulesCard(true));
}

function rulesCard(collapsed) {
  const body = [
    h('ol.improv-steps', LEGATO_RULES.map((t) => h('li', { html: md(t) }))),
    h('p.muted', { style: { fontSize: '0.85rem', margin: 0 } }, 'New to it? The ', h('a', { href: '#/exercise/legato-box1' }, 'Box 1 Legato'), ' and ', h('a', { href: '#/exercise/legato-rolls' }, 'Legato Rolls'), ' exercises build the basic moves. ', term('hammer-on', 'h = hammer-on'), ' · ', term('pull-off', 'p = pull-off')),
  ];
  return h('details.card.sg-section', collapsed ? {} : { open: true }, h('summary', h('b', '✋ The five legato rules')), ...body);
}

function tuningTip(t) {
  const name = TUNINGS[t].name;
  if (t.startsWith('drop')) return `**Tuning: ${name}** (${TUNINGS[t].midi.map((m) => stringName(m, t)).join(' ')}, low to high). The song uses the dropped low string, so tune down to play it as written. The player sounds in ${name}.`;
  const semis = TUNINGS.std.midi[5] - TUNINGS[t].midi[5];
  return `**Tuning: ${name}** (${TUNINGS[t].midi.map((m) => stringName(m, t)).join(' ')}). Tune down to play along with the record, or play it in standard: the frets are the same, it just sounds ${semis === 1 ? 'a half step' : semis + ' half steps'} higher. The player sounds in ${name}.`;
}

function stringName(midi, t) {
  const sharps = TUNINGS[t].name.includes('♯');
  return (sharps ? ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'] : ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'])[midi % 12];
}
