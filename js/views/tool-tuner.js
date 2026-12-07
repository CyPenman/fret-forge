import { h, select, toast, term } from '../lib/ui.js';
import * as store from '../lib/store.js';
import { TUNINGS, midiName, noteName, openMidi, freqToMidi, midiToFreq, prettyNote } from '../lib/theory.js';
import { PitchListener, micSupported } from '../lib/pitch.js';
import { pluck } from '../lib/audio.js';

export function render(root) {
  let tuningId = store.settings().tuning || 'std';
  let listener = null;
  root.appendChild(h('h1', { style: { marginTop: '8px' } }, 'Tuner'));

  const noteEl = h('div.tuner-note', '–');
  const centsEl = h('div.tuner-cents', 'Tap “Start listening” or a string to hear its note');
  const needle = h('div.needle');
  const gauge = h('div.gauge', needle);
  const levelBar = h('div');
  const meter = h('div.level-meter', levelBar);
  const strBox = h('div.string-btns');
  const startBtn = h('button.btn.primary.block', { type: 'button', onclick: () => (listener ? stop() : start()) }, '🎤 Start listening');

  function drawStrings() {
    strBox.innerHTML = '';
    for (let s = 6; s >= 1; s--) {
      const m = openMidi(s, TUNINGS[tuningId].midi);
      strBox.appendChild(
        h('button.btn', { type: 'button', 'data-s': s, onclick: () => pluck(m, { dur: 2.6, clean: true, vel: 0.9 }) }, h('b', prettyNote(noteName(m, true))), h('small.muted', `${s}`)),
      );
    }
  }
  drawStrings();

  const sens = store.settings().micSensitivity;
  const sensInput = h('input', {
    type: 'range', min: '0.001', max: '0.03', step: '0.001', value: String(sens),
    oninput: () => {
      const v = +sensInput.value;
      store.setSetting('micSensitivity', v);
      if (listener) listener.sensitivity = v;
    },
  });

  root.appendChild(
    h('div.card',
      h('label.field', h('span', 'Tuning'), select(Object.entries(TUNINGS).map(([k, v]) => [k, v.name]), tuningId, (v) => {
        tuningId = v;
        store.setSetting('tuning', v);
        drawStrings();
      })),
      noteEl, centsEl, gauge, meter,
      h('p.tab-help', '📖 ', term('cents', 'What do the ¢ numbers mean?'), ' · ', term('string-names', 'String names'), ' · ', term('tuning', 'Tunings')),
      h('div', { style: { marginTop: '12px' } }, startBtn),
    ),
  );
  root.appendChild(h('div.card', h('h3', 'Reference tones'), h('p.muted', { style: { fontSize: '0.85rem' } }, 'Tap a string to hear its target pitch and tune by ear — handy for a quiet unplugged electric.'), strBox));
  root.appendChild(
    h('div.card',
      h('h3', 'Mic sensitivity'),
      h('p.muted', { style: { fontSize: '0.85rem' } }, 'Unplugged electric? Slide left to make it more sensitive, hold the phone close to the guitar body, and pick each string firmly in a quiet room.'),
      h('div.row.nowrap', h('small', 'More sensitive'), sensInput, h('small', 'Less')),
    ),
  );

  async function start() {
    if (!micSupported()) {
      toast('Microphone not available in this browser');
      return;
    }
    listener = new PitchListener({
      sensitivity: store.settings().micSensitivity,
      minFreq: 55,
      onLevel: (l) => (levelBar.style.width = Math.min(100, l * 2500) + '%'),
      onPitch: ({ freq }) => show(freq),
    });
    try {
      await listener.start();
      startBtn.textContent = '■ Stop listening';
      centsEl.textContent = 'Play a single open string…';
    } catch (e) {
      listener = null;
      toast('Microphone permission was blocked');
      centsEl.textContent = 'Microphone blocked — use the reference tones below, or allow mic access in Chrome site settings.';
    }
  }
  function stop() {
    if (listener) listener.stop();
    listener = null;
    startBtn.textContent = '🎤 Start listening';
  }
  function show(freq) {
    const midiF = freqToMidi(freq);
    // nearest string in the chosen tuning
    const tuning = TUNINGS[tuningId].midi;
    let best = null;
    for (let s = 1; s <= 6; s++) {
      const m = openMidi(s, tuning);
      const d = midiF - m;
      if (!best || Math.abs(d) < Math.abs(best.d)) best = { s, m, d };
    }
    let target = best;
    if (Math.abs(best.d) > 2.5) target = { m: Math.round(midiF), d: midiF - Math.round(midiF), s: null };
    const cents = Math.max(-50, Math.min(50, target.d * 100));
    noteEl.innerHTML = '';
    noteEl.append(prettyNote(noteName(target.m, true)), h('sub', String(Math.floor(target.m / 12) - 1)));
    const c = Math.round(target.d * 100);
    const inTune = Math.abs(c) <= 5;
    centsEl.textContent = target.s
      ? `String ${target.s} · ${inTune ? 'In tune ✓' : c < 0 ? `${-c}¢ flat — tighten` : `${c}¢ sharp — loosen`} · ${freq.toFixed(1)} Hz (target ${midiToFreq(target.m).toFixed(1)})`
      : `${prettyNote(midiName(target.m, true))} · ${c > 0 ? '+' : ''}${c}¢`;
    needle.style.left = 50 + cents + '%';
    gauge.classList.toggle('intune', inTune);
    strBox.querySelectorAll('button').forEach((b) => b.classList.toggle('near', +b.dataset.s === target.s && inTune));
  }

  return () => stop();
}
