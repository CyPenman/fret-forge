import { h, seg, stepper, toast, keepAwake, fmtTime, term } from '../lib/ui.js';
import * as store from '../lib/store.js';
import { Sequencer, click, setClickVolume } from '../lib/audio.js';

export function render(root) {
  let bpm = 100;
  let sig = 4;
  let sub = 1;
  let accent = true;
  let trainer = false;
  let inc = 4;
  let every = 4;
  let target = 160;
  let focus = 'pick';
  let seq = null;
  let started = null;
  let barCount = 0;

  root.appendChild(h('h1', { style: { marginTop: '8px' } }, 'Speed Trainer'));
  const bpmEl = h('div.bpm-big', String(bpm));
  const beatsEl = h('div.beats');
  const info = h('div.muted', { style: { textAlign: 'center', minHeight: '1.4em' } });
  const drawBeats = () => {
    beatsEl.innerHTML = '';
    for (let i = 0; i < sig; i++) beatsEl.appendChild(h('span' + (i === 0 && accent ? '.acc' : '')));
  };
  drawBeats();
  const setBpm = (v) => {
    bpm = Math.max(30, Math.min(300, v));
    bpmEl.textContent = String(bpm);
    st.set(bpm);
  };
  const st = stepper(bpm, { min: 30, max: 300, onChange: (v) => setBpm(v) });

  // tap tempo
  let taps = [];
  const tapBtn = h('button.btn', {
    type: 'button',
    onclick: () => {
      const t = performance.now();
      taps = taps.filter((x) => t - x < 2500);
      taps.push(t);
      if (taps.length >= 2) {
        const gaps = taps.slice(1).map((x, i) => x - taps[i]);
        setBpm(Math.round(60000 / (gaps.reduce((a, b) => a + b, 0) / gaps.length)));
      }
    },
  }, '👆 Tap');

  const playBtn = h('button.btn.primary.lg.block', { type: 'button', onclick: () => (seq ? stop() : start()) }, '▶ Start');

  function start() {
    barCount = 0;
    started = Date.now();
    const steps = sig * sub;
    seq = new Sequencer({
      steps,
      stepDur: () => 60 / bpm / sub,
      onStep: (i, time) => {
        const beat = Math.floor(i / sub);
        const onBeat = i % sub === 0;
        const isAcc = accent && i === 0;
        const secondary = sig === 6 && i === 3 * sub;
        click(time, isAcc, !onBeat && !secondary);
      },
      onVisual: (i) => {
        if (i % sub) return;
        const beat = i / sub;
        beatsEl.querySelectorAll('span').forEach((s, k) => s.classList.toggle('on', k === beat));
      },
      onLoop: () => {
        barCount++;
        if (trainer && barCount % every === 0 && bpm < target) {
          setBpm(Math.min(target, bpm + inc));
          info.textContent = bpm >= target ? `🎯 Target ${target} reached!` : `Up to ${bpm} BPM`;
        }
      },
    });
    seq.start();
    playBtn.textContent = '■ Stop';
    if (store.settings().keepAwake) keepAwake(true);
  }
  function stop() {
    if (seq) seq.stop();
    seq = null;
    playBtn.textContent = '▶ Start';
    beatsEl.querySelectorAll('span').forEach((s) => s.classList.remove('on'));
    keepAwake(false);
    if (started) {
      const min = (Date.now() - started) / 60000;
      if (min >= 0.5) {
        store.logPractice(Math.round(min * 10) / 10, focus);
        toast(`Logged ${fmtTime(min * 60)} of practice`);
      }
    }
    started = null;
  }
  const restart = () => {
    if (seq) {
      stop();
      start();
    }
  };

  const vol = h('input', {
    type: 'range', min: '0.1', max: '1', step: '0.05', value: String(store.settings().clickVolume),
    oninput: () => {
      setClickVolume(+vol.value);
      store.setSetting('clickVolume', +vol.value);
    },
  });

  root.appendChild(h('div.card', bpmEl, h('div.stat-label', { style: { textAlign: 'center' } }, term('bpm', 'BPM'), ' · beats per minute'), beatsEl, info, st, h('div.row', { style: { justifyContent: 'center', marginTop: '10px' } }, tapBtn), h('div', { style: { marginTop: '12px' } }, playBtn)));

  const trainerBox = h('div' + (trainer ? '' : '.hidden'));
  const num = (val, min, max, on) => {
    const i = h('input', { type: 'number', min: String(min), max: String(max), value: String(val), style: { width: '80px' }, onchange: () => on(+i.value) });
    return i;
  };
  trainerBox.append(
    h('div.grid3',
      h('label.field', h('span', '+ BPM'), num(inc, 1, 20, (v) => (inc = v))),
      h('label.field', h('span', 'every N bars'), num(every, 1, 32, (v) => (every = v))),
      h('label.field', h('span', 'stop at'), num(target, 40, 300, (v) => (target = v))),
    ),
  );

  root.appendChild(
    h('div.card',
      h('label.field', h('span', 'Time signature'), seg([[4, '4/4'], [3, '3/4'], [2, '2/4'], [6, '6/8']], sig, (v) => { sig = v; drawBeats(); restart(); })),
      h('label.field', h('span', term('subdivision', 'Subdivision'), ' — clicks per beat'), seg([[1, '♩'], [2, '♫ 8ths'], [3, 'Triplets'], [4, '16ths']], sub, (v) => { sub = v; restart(); })),
      h('div.switch', h('span', 'Accent beat 1'), h('input', { type: 'checkbox', checked: accent, onchange: (e) => { accent = e.target.checked; drawBeats(); } })),
      h('div.switch', h('span', h('b', '📈 Speed trainer'), h('br'), h('small.muted', 'Automatically raise the tempo as you play')), h('input', { type: 'checkbox', checked: trainer, onchange: (e) => { trainer = e.target.checked; trainerBox.classList.toggle('hidden', !trainer); } })),
      trainerBox,
      h('label.field', { style: { marginTop: '10px' } }, h('span', 'Click volume'), vol),
      h('label.field', h('span', 'Practising (for your hand-balance stats)'), seg([['pick', '✊ Picking'], ['fret', '🖐 Fretting'], ['both', '🤘 Both']], focus, (v) => (focus = v), 'full')),
    ),
  );
  root.appendChild(h('p.muted', { style: { fontSize: '0.85rem' } }, 'Speed rule: only raise the tempo when you can play something cleanly three times in a row. Practising sloppy at speed just trains sloppiness.'));
  return () => stop();
}
