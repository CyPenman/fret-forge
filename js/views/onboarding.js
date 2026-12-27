import { h, seg, select } from '../lib/ui.js';
import * as store from '../lib/store.js';
import { TUNINGS } from '../lib/theory.js';

export function render(root) {
  const s = store.settings();
  const name = h('input', { type: 'text', placeholder: 'What should we call you? (optional)', value: s.name || '' });
  let mins = s.sessionMinutes || 20;
  root.appendChild(
    h('div.onboard',
      h('div.logo-big', '⚒🎸'),
      h('h1', 'Welcome to Fret Forge'),
      h('p.muted', 'Your rock & metal practice partner for getting back into guitar.'),
    ),
  );
  root.appendChild(
    h('div.card',
      h('h3', 'How it works'),
      h('ul', { style: { paddingLeft: '1.2em', margin: 0 } },
        h('li', h('b', 'Daily sessions'), ' — pick how long you have; it builds a balanced routine for your picking hand and fretting hand.'),
        h('li', h('b', 'Learning path'), ' — 8 units: theory from zero, plus riffs and power chords through to pentatonic solos, harmonic minor, sweep picking and modes.'),
        h('li', h('b', 'Original riffs'), ' in the styles you love: thrash gallops, metalcore chugs, stoner fuzz, punk drive, twin leads.'),
        h('li', h('b', 'Your tabs'), ' — paste Ultimate Guitar tabs, open Guitar Pro files or save Songsterr links. Track every section.'),
        h('li', h('b', 'Games'), ' for the fretboard and your ears, plus streaks, XP and badges.'),
      ),
    ),
  );
  root.appendChild(
    h('div.card',
      h('label.field', h('span', 'Name'), name),
      h('label.field', h('span', 'Usual session length'), seg([[10, '10m'], [15, '15m'], [20, '20m'], [30, '30m'], [45, '45m'], [60, '60m']], mins, (v) => (mins = v), 'full')),
      h('label.field', h('span', 'Tuning you use most'), select(Object.entries(TUNINGS).map(([k, v]) => [k, v.name]), s.tuning, (v) => store.setSetting('tuning', v))),
      h('label.field', h('span', 'Frets on your guitar'), seg([[21, '21'], [22, '22'], [24, '24']], s.frets || 22, (v) => store.setSetting('frets', v), 'full')),
      h('p.muted', { style: { fontSize: '0.85rem' } }, 'Tip: in Chrome, tap ⋮ → "Add to Home screen" (or "Install app") so Fret Forge opens full-screen and works offline.'),
      h('button.btn.primary.lg.block', {
        type: 'button',
        onclick: () => {
          store.setSetting('name', name.value.trim());
          store.setSetting('sessionMinutes', mins);
          store.setSetting('onboarded', true);
          location.hash = '#/';
          if (location.hash === '#/') window.dispatchEvent(new HashChangeEvent('hashchange'));
        },
      }, "Let's play 🤘"),
    ),
  );
}
