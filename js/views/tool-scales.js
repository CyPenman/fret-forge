import { h, select, seg, md, mdEl, term } from '../lib/ui.js';
import * as store from '../lib/store.js';
import { KEYS, SCALES, notesInWindow, scalePcs, INTERVAL_SHORT, INTERVAL_NAMES, noteName, useFlats, pc, positionRange, prettyNote, spellNote, isPentatonic, skeletonOf, chordTones, getTopFret } from '../lib/theory.js';
import { makeDrill, DRILLS, DRILL_ORDER, positionCount, shapeNotes, neighbourMove } from '../lib/drills.js';
import { improvSteps } from '../content/improv.js';
import { fretboard } from '../lib/fretboard.js';
import { pluck, getCtx } from '../lib/audio.js';
import { SCALE_GUIDE, SCALE_ORDER } from '../content/scaleguide.js';
import { INTERVAL_TERM } from '../content/glossary.js';
import { playSeq, exerciseCard } from './components.js';

const STEP_NAME = { 1: 'H', 2: 'W', 3: 'W+H', 4: '2W' };
const STEP_LONG = { 1: 'half step (1 fret)', 2: 'whole step (2 frets)', 3: '1½ steps (3 frets)', 4: '2 whole steps (4 frets)' };

/** Interval label for a distance in frets, honouring a scale's spelling (e.g. Lydian's ♯4). */
function ivLabel(scaleId, semis) {
  const g = SCALE_GUIDE[scaleId];
  return (g && g.labels && g.labels[semis]) || INTERVAL_SHORT[semis];
}
function ivName(scaleId, semis) {
  if (semis === 0) return 'Root';
  if (ivLabel(scaleId, semis) === '♯4') return 'Augmented 4th (same fret as ♭5)';
  return INTERVAL_NAMES[semis];
}
const degreeNum = (label) => label.replace(/[♭♯]/g, '');

/** What this scale adds, removes or changes compared with its parent scale. */
export function compareScales(scaleId) {
  const g = SCALE_GUIDE[scaleId];
  if (!g || !g.parent) return { added: [], removed: [], changed: [], signature: [] };
  const mine = SCALES[scaleId].steps;
  const theirs = SCALES[g.parent].steps;
  let added = mine.filter((s) => !theirs.includes(s));
  let removed = theirs.filter((s) => !mine.includes(s));
  const changed = [];
  for (const a of [...added]) {
    const r = removed.find((x) => degreeNum(ivLabel(g.parent, x)) === degreeNum(ivLabel(scaleId, a)));
    if (r != null) {
      changed.push({ from: r, to: a });
      added = added.filter((x) => x !== a);
      removed = removed.filter((x) => x !== r);
    }
  }
  return { added, removed, changed, signature: [...added, ...changed.map((c) => c.to)] };
}

export function render(root, { query }) {
  let key = query.key && KEYS.includes(query.key) ? query.key : 'A';
  let scaleId = SCALES[query.scale] ? query.scale : 'minorPent';
  if (!query.key && SCALE_GUIDE[scaleId]) key = SCALE_GUIDE[scaleId].key;
  let sys = query.sys === '3nps' ? '3nps' : 'box';
  let pos = query.pos != null ? Math.max(-1, Math.min(6, +query.pos || 0)) : 0;
  let labels = 'interval';
  let show = 'all';
  let drillType = DRILLS[query.drill] ? query.drill : 'rootToRoot';
  let drillCard = null;
  root.appendChild(h('h1', { style: { marginTop: '8px' } }, 'Scale Explorer'));
  root.appendChild(h('p.muted', { html: md('A [[scale]] is a menu of notes built up from a [[root]] (the home note). Pick a key and a scale to see it on the neck, hear it, and read exactly how it\'s built.') }));

  const fbBox = h('div');
  const posSeg = h('div');
  const sysSeg = h('div');
  const practice = h('div');
  const about = h('div');

  const sevenNote = () => !isPentatonic(scaleId) && scaleId !== 'blues';
  const useBox = () => !sevenNote() || sys === 'box';
  function positionsCount() {
    return positionCount(scaleId, useBox() ? 'box' : '3nps');
  }
  const shapeSys = () => (useBox() ? 'box' : '3nps');
  const shapeAt = (p) => shapeNotes(key, scaleId, shapeSys(), p);
  /** The whole-neck view runs to fret 17 (one full cycle in most keys) or to the highest position. */
  function neckTo() {
    let hi = 17;
    for (let p = 0; p < positionsCount(); p++) hi = Math.max(hi, positionRange(shapeAt(p))[1]);
    return Math.min(hi, getTopFret());
  }
  function currentNotes() {
    if (pos < 0) {
      const to = neckTo();
      return { notes: notesInWindow(scalePcs(key, scaleId), key, 0, to), from: 0, to };
    }
    const notes = shapeAt(pos);
    const [a, b] = positionRange(notes);
    return { notes, from: Math.max(0, a - 1), to: Math.min(b + 1, getTopFret()) };
  }
  const posName = (p = pos) => (useBox() ? `box ${p + 1}` : `position ${p + 1}`);
  const name = () => `${prettyNote(key)} ${SCALES[scaleId].name}`;

  function draw() {
    const flats = useFlats(key, scaleId);
    const sig = new Set(compareScales(scaleId).signature);
    const { notes, from, to } = currentNotes();
    const ct = new Set(chordTones(scaleId));
    const boxAdds = pos >= 0 && useBox() && sevenNoteOrBlues();
    const clsOf = (n) => {
      if (n.interval === 0) return 'root';
      if (show === 'chord' && !ct.has(n.interval)) return 'ghost';
      if (sig.has(n.interval)) return 'blue';
      if (boxAdds && n.skel === false) return 'added';
      return 'note';
    };
    fbBox.innerHTML = '';
    fbBox.appendChild(
      fretboard({
        from,
        to,
        lefty: store.settings().lefty,
        markers: notes.map((n) => ({ s: n.s, f: n.f, label: labels === 'note' ? (n.interval === 0 ? prettyNote(key) : spellNote(key, n.interval, +degreeNum(ivLabel(scaleId, n.interval)), flats)) : ivLabel(scaleId, n.interval), cls: clsOf(n) })),
        onTap: (s, f) => {
          const n = notes.find((x) => x.s === s && x.f === f);
          if (n) pluck(n.midi, { dur: 1, clean: true });
        },
      }),
    );
    fbBox.appendChild(
      h('div.legend',
        h('span.lg', h('i.lg-dot.root'), term('root', 'root'), ` = ${prettyNote(noteName(pc(key), flats))} (home)`),
        labels === 'note' ? h('span.lg', h('i.lg-dot'), ' letters = ', term('note', 'note names')) : h('span.lg', h('i.lg-dot'), ' numbers = ', term('interval', 'intervals'), ' from the root'),
        sig.size ? h('span.lg', h('i.lg-dot.sig'), ' signature note' + (sig.size > 1 ? 's' : '')) : null,
        boxAdds && notes.some((n) => n.skel === false && !sig.has(n.interval) && n.interval !== 0) ? h('span.lg', h('i.lg-dot.added'), ` added to the ${SCALES[skeletonOf(scaleId)].name.toLowerCase()} box`) : null,
        show === 'chord' ? h('span.lg', h('i.lg-dot.ghost'), ' passing notes (not chord tones)') : null,
        h('span.lg.muted', 'tap a dot to hear it'),
      ),
    );
    sysSeg.innerHTML = '';
    if (sevenNote()) {
      sysSeg.append(
        h('div.row.between', { style: { marginTop: '8px' } }, h('span.stat-label', 'Shapes'),
          seg([['box', 'Boxes (5)'], ['3nps', '3 per string (7)']], sys, (v) => { sys = v; pos = Math.min(pos, positionCount(scaleId, v) - 1); draw(); })),
      );
    }
    posSeg.innerHTML = '';
    const n = positionsCount();
    const opts = [[-1, 'Neck']];
    for (let i = 0; i < n; i++) opts.push([i, i === 0 ? (useBox() ? 'Box 1' : 'Pos 1') : String(i + 1)]);
    const skelName = SCALES[skeletonOf(scaleId)].name.toLowerCase();
    let cap;
    if (pos < 0) cap = `Every ${name()} note from the nut to fret ${neckTo()}. Tap a number to split it into hand-sized [[position|positions]] — that is how you actually play it.`;
    else {
      const [a, b] = positionRange(notes);
      const P = useBox() ? 'Box' : 'Position';
      const p = P.toLowerCase();
      if (!useBox()) cap = `Position ${pos + 1} (frets ${a}–${b}): the scale from its ${ordinal(pos + 1)} note on the low E string, [[three-nps|three notes per string]]. Great for fast runs; for improvising, the **Boxes** usually feel easier.`;
      else if (!sevenNoteOrBlues()) cap = `Box ${pos + 1} of 5 (frets ${a}–${b}). The boxes go up the neck in order and link up: the higher note on each string of one box is the lower note of the next.`;
      else cap = `Box ${pos + 1} (frets ${a}–${b}): the ${skelName} [[box]] you may already know, **plus** the extra notes of ${SCALES[scaleId].name}. Learn the box first, then add the extra notes.`;
      const lowered = notes.some((x) => x.lowered);
      if (pos === positionsCount() - 1 && !lowered) {
        const again = shapeAt(0).find((x) => x.s === 6 && x.interval === 0).f + 12;
        cap += again <= getTopFret() ? ` After ${p} ${pos + 1}, ${p} 1 starts again an octave up, with its root at fret ${again} on the low E string.` : ` After ${p} ${pos + 1}, ${p} 1 would start again 12 frets higher, past the top of the neck in this key.`;
      }
      if (lowered) cap += ` **In ${prettyNote(key)} this ${p} would run past fret ${getTopFret()}** (the last fret set in Settings), so it is shown 12 frets lower, just below ${p} 1. Same shape, same notes, one octave down.`;
      else if (pos === 0 && notes.some((x) => x.s === 6 && x.interval === 0 && x.f >= 12)) cap += ` In ${prettyNote(key)}, ${p} 1 can't fit at the nut (part of the shape sits one fret below the root), so it starts with the root at the 12th fret.`;
    }
    posSeg.append(
      h('div.row.between', h('span.stat-label', 'Position'), seg(opts, pos, (v) => { pos = v; draw(); })),
      h('div.caption', { style: { textAlign: 'left' }, html: md(cap) }),
    );
    drawPractice();
    drawAbout();
  }

  function sevenNoteOrBlues() {
    return !isPentatonic(scaleId);
  }

  function drawPractice() {
    if (drillCard) drillCard.destroy();
    drillCard = null;
    practice.innerHTML = '';
    const p = Math.max(0, pos);
    const spec = { key, scale: scaleId, sys: useBox() ? 'box' : '3nps', pos: p, type: drillType };
    const ex = makeDrill(spec);
    const ctLabels = chordTones(scaleId).map((s) => ivLabel(scaleId, s)).join(', ');

    practice.appendChild(
      h('div.card.sg-section',
        h('div.stat-label', '🎯 Practise this shape'),
        h('h2', { style: { margin: '2px 0 4px' } }, 'From dots to music'),
        mdEl('p', `Running a shape from the lowest dot to the highest only teaches your fingers where the dots are. These patterns teach your **ears** and break the up-and-down habit, so the notes come out as phrases when you improvise. ${pos < 0 ? 'Pick a position above; until then the drills use ' + posName(0) + '.' : `They use **${posName(p)}** — change the position above and they follow.`}`),
        seg(DRILL_ORDER.map((t) => [t, `${DRILLS[t].icon} ${DRILLS[t].title}`]), drillType, (v) => { drillType = v; drawPractice(); }, 'drills'),
      ),
    );
    drillCard = exerciseCard(ex, { titleLink: false });
    practice.appendChild(drillCard.el);

    const steps = improvSteps(scaleId, { chordTones: ctLabels, position: posName(p), move: neighbourMove(key, scaleId, shapeSys(), p) });
    const g = SCALE_GUIDE[scaleId];
    practice.appendChild(
      h('div.card.sg-section',
        h('div.stat-label', '🎤 Improvise with it'),
        h('h2', { style: { margin: '2px 0 4px' } }, '15-minute improv workout'),
        mdEl('p', `Put on a backing loop, stay in **${posName(p)}**, and work down the list. Each step gives you one rule to follow, so you are making choices instead of just running the scale.`),
        h('div.play-row',
          h('button.btn.sm.play-btn', { type: 'button', onclick: playDrone }, '▶ Root drone'),
          g && g.jam ? h('a.btn.sm.primary', { href: `#/tool/jam?key=${encodeURIComponent(key)}&prog=${g.jam.prog}&style=${g.jam.style}` }, '🥁 Open the Jam Room') : null,
        ),
        h('ol.improv-steps', steps.map((st) => h('li', h('div.row.between', h('b', st.title), h('span.chip', st.time)), mdEl('p', st.text)))),
        h('button.btn.sm', { type: 'button', onclick: () => { show = 'chord'; draw(); fbBox.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }, '🧱 Show the chord tones on the neck'),
      ),
    );
  }

  function playDrone() {
    const r = rootMidi();
    const g = SCALE_GUIDE[scaleId];
    const drone = (g && g.drone ? g.drone : [0, 7, 12]).map((s) => r - 12 + s);
    playSeq({ seq: [drone, drone, drone, drone], gap: 2, durs: [2, 2, 2, 2] });
  }

  function drawAbout() {
    const g = SCALE_GUIDE[scaleId];
    const sc = SCALES[scaleId];
    const flats = useFlats(key, scaleId);
    const r = pc(key);
    const nm = (semis, sid = scaleId) => (semis % 12 === 0 ? prettyNote(key) : spellNote(key, semis, +degreeNum(ivLabel(sid, semis)), flats));
    const cmp = compareScales(scaleId);
    const sig = new Set(cmp.signature);
    about.innerHTML = '';
    if (!g) return;

    // ---- overview
    about.appendChild(
      h('div.card.sg-section',
        h('div.stat-label', `${g.icon} About this scale`),
        h('h2', { style: { margin: '2px 0 4px' } }, name()),
        h('p.muted', { style: { marginTop: 0 } }, g.nick),
        mdEl('p', g.what),
        mdEl('p', `**How it sounds:** ${g.sound}`),
        h('div.play-row',
          h('button.btn.sm.play-btn', { type: 'button', onclick: playScale }, '▶ Play the scale'),
          h('button.btn.sm.play-btn', { type: 'button', onclick: playLick }, '▶ Hear its sound over a drone'),
          g.jam ? h('a.btn.sm', { href: `#/tool/jam?key=${encodeURIComponent(key)}&prog=${g.jam.prog}&style=${g.jam.style}` }, '🥁 Jam with it') : null,
        ),
      ),
    );

    // ---- how it's built
    const steps = [...sc.steps, 12];
    const pattern = h('div.step-pattern');
    steps.forEach((s, i) => {
      if (i > 0) pattern.appendChild(h('span.st', STEP_NAME[s - steps[i - 1]] || `${s - steps[i - 1]}`));
      pattern.appendChild(h('span.nt' + (s % 12 === 0 ? '.root' : sig.has(s) ? '.sig' : ''), nm(s)));
    });
    const rows = sc.steps.map((s, i) => {
      const lab = ivLabel(scaleId, s);
      return [
        h('td', h('b', nm(s))),
        h('td.iv', term(INTERVAL_TERM[s], lab)),
        h('td', String(s)),
        h('td', ivName(scaleId, s)),
        h('td.muted', i === 0 ? 'start here' : STEP_LONG[s - sc.steps[i - 1]] || `${s - sc.steps[i - 1]} frets`),
      ];
    });
    const rf6 = (r - 4 + 12) % 12;
    const useA = rf6 > 7;
    const str = useA ? 5 : 6;
    const rf = useA ? (r - 9 + 12) % 12 : rf6;
    const oneString = fretboard({
      from: rf === 0 ? 0 : rf - 1,
      to: rf + 12,
      lefty: store.settings().lefty,
      compact: true,
      markers: [...sc.steps, 12].map((s) => ({ s: str, f: rf + s, label: s === 12 ? 'R' : ivLabel(scaleId, s), cls: s % 12 === 0 ? 'root' : sig.has(s) ? 'blue' : 'note' })),
      onTap: (s, f) => {
        if (s === str && f >= rf && [...sc.steps, 12].includes(f - rf)) pluck(40 + (str === 5 ? 5 : 0) + f, { dur: 1, clean: true });
      },
    });
    about.appendChild(
      h('div.card.sg-section',
        h('h3', { style: { marginTop: 0 } }, '🔧 How it\'s built'),
        mdEl('p', `Start on the root, **${nm(0)}**, and count up the frets. The [[formula]] is **${sc.steps.map((s) => ivLabel(scaleId, s)).join(' ')}** — tap any label to hear that [[interval]].`),
        h('div.table-wrap', h('table.tt.formula-table', h('thead', h('tr', ['Note', 'Label', 'Frets', 'Interval', 'Step'].map((c) => h('th', c)))), h('tbody', rows.map((r2) => h('tr', r2))))),
        mdEl('p', 'The **step pattern** — the gaps between neighbouring notes, where W = [[whole-step|whole step]] (2 frets) and H = [[half-step|half step]] (1 fret):'),
        pattern,
        mdEl('p', `**Laid out along one string** (the ${useA ? 'A' : 'low E'} string, from fret ${rf}). This is the clearest way to *see* the gaps:`),
        oneString,
        h('div.caption', `${nm(0)} at fret ${rf} up to ${nm(0)} an octave higher at fret ${rf + 12}.`),
      ),
    );

    // ---- compared with its parent
    if (g.parent) {
      const parts = [];
      cmp.changed.forEach((c) => parts.push(`the **${ivLabel(g.parent, c.from)}** becomes a **${ivLabel(scaleId, c.to)}** — ${nm(c.from, g.parent)} moves ${c.to > c.from ? 'up' : 'down'} one fret to ${nm(c.to)}`));
      if (cmp.added.length) parts.push(`it **adds** ${cmp.added.map((a) => `the **${ivLabel(scaleId, a)}** (${nm(a)})`).join(' and ')}`);
      if (cmp.removed.length) parts.push(`it **leaves out** ${cmp.removed.map((x) => `the **${ivLabel(g.parent, x)}** (${nm(x, g.parent)})`).join(' and ')}`);
      about.appendChild(
        h('div.card.sg-section',
          h('h3', { style: { marginTop: 0 } }, `🔍 Compared with ${SCALES[g.parent].name}`),
          mdEl('p', g.parentText),
          h('div.sg-diff', { html: md(`**Same as ${prettyNote(key)} ${SCALES[g.parent].name}, except** ${parts.join('; ')}.`) }),
          h('a.btn.sm', { href: `#/tool/scales?key=${encodeURIComponent(key)}&scale=${g.parent}` }, `See ${prettyNote(key)} ${SCALES[g.parent].name} ›`),
        ),
      );
    }

    // ---- where & how
    about.appendChild(
      h('div.card.sg-section',
        h('h3', { style: { marginTop: 0 } }, '🎸 Where you\'ll hear it'),
        h('ul', g.where.map((w) => h('li', { html: md(w) }))),
        h('h3', '💡 How to use it'),
        h('ul', g.use.map((w) => h('li', { html: md(w) }))),
      ),
    );

    // ---- other scales
    about.appendChild(
      h('div.card.sg-section',
        h('h3', { style: { marginTop: 0 } }, 'Other scales'),
        ...SCALE_ORDER.filter((id) => id !== scaleId).map((id) => h('a.list-item', { href: `#/tool/scales?key=${encodeURIComponent(key)}&scale=${id}` }, h('span.ico', SCALE_GUIDE[id].icon), h('div.grow', h('b', SCALES[id].name), h('div.meta', SCALE_GUIDE[id].nick)), h('span.go', '›'))),
      ),
    );
  }

  function rootMidi() {
    return 40 + ((pc(key) - 4 + 12) % 12) + 12;
  }

  function playScale() {
    const r = rootMidi() - 12 < 43 ? rootMidi() : rootMidi() - 12;
    const up = [...SCALES[scaleId].steps, 12].map((s) => r + s);
    const full = [...up, ...up.slice(0, -1).reverse()];
    const t0 = getCtx().currentTime + 0.05;
    full.forEach((m, i) => pluck(m, { when: t0 + i * 0.24, dur: i === full.length - 1 ? 1.2 : 0.3, clean: true, vel: 0.75 }));
  }

  function playLick() {
    const g = SCALE_GUIDE[scaleId];
    const r = rootMidi();
    const drone = (g.drone || [0, 7, 12]).map((s) => r - 12 + s);
    playSeq({ seq: [drone, ...g.lick.map((s) => r + s)], gap: 0.3, durs: [1.2, ...g.lick.map(() => 0.3)] });
  }

  root.appendChild(
    h('div.card',
      h('div.grid2',
        h('label.field', h('span', 'Key (root note)'), select(KEYS.map((k) => [k, prettyNote(k)]), key, (v) => { key = v; draw(); })),
        h('label.field', h('span', 'Scale'), select(SCALE_ORDER.map((k) => [k, SCALES[k].name]), scaleId, (v) => { scaleId = v; pos = Math.min(Math.max(pos, 0), positionCount(v, sys) - 1); draw(); })),
      ),
      h('div.row.between', h('span.stat-label', 'Dots show'), seg([['interval', 'Intervals'], ['note', 'Note names']], labels, (v) => { labels = v; draw(); })),
      h('div.row.between', { style: { marginTop: '8px' } }, h('span.stat-label', 'Highlight'), seg([['all', 'All notes'], ['chord', 'Chord tones']], show, (v) => { show = v; draw(); })),
      sysSeg,
      h('div', { style: { marginTop: '8px' } }, posSeg),
    ),
  );
  root.appendChild(h('div.card.tight', fbBox));
  root.appendChild(practice);
  root.appendChild(about);
  draw();
  return () => {
    if (drillCard) drillCard.destroy();
  };
}

function ordinal(n) {
  return n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');
}
