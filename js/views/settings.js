import { h, select, toast, confirmDialog, seg } from '../lib/ui.js';
import * as store from '../lib/store.js';
import { TUNINGS } from '../lib/theory.js';
import { exportBackup, importBackup } from '../lib/backup.js';
import { idbClear } from '../lib/db.js';
import { setTone, pluck } from '../lib/audio.js';

export function render(root) {
  const s = store.settings();
  root.appendChild(h('a.muted', { href: '#/me', style: { textDecoration: 'none' } }, '‹ Progress'));
  root.appendChild(h('h1', { style: { marginTop: '8px' } }, 'Settings'));

  const sw = (label, hint, key, after) =>
    h('div.switch', h('span', h('b', label), hint ? h('br') : null, hint ? h('small.muted', hint) : null), h('input', { type: 'checkbox', checked: !!s[key], onchange: (e) => { store.setSetting(key, e.target.checked); after && after(e.target.checked); } }));

  const name = h('input', { type: 'text', value: s.name || '', placeholder: 'Optional', onchange: () => store.setSetting('name', name.value.trim()) });
  root.appendChild(
    h('div.card',
      h('label.field', h('span', 'Your name'), name),
      h('label.field', h('span', 'Default tuning (tuner)'), select(Object.entries(TUNINGS).map(([k, v]) => [k, v.name]), s.tuning, (v) => store.setSetting('tuning', v))),
      h('label.field', h('span', 'Frets on your guitar'), seg([[21, '21'], [22, '22'], [24, '24']], s.frets || 22, (v) => store.setSetting('frets', v), 'full'), h('small.muted', 'Scale shapes climb the neck in order up to this fret. A shape that would go higher is shown 12 frets lower.')),
      h('label.field', h('span', 'Guitar sound for examples'), seg([['drive', '🔥 Overdrive'], ['clean', '✨ Clean']], s.tone, (v) => { store.setSetting('tone', v); setTone(v); pluck(40, { dur: 0.8 }); pluck(47, { dur: 0.8 }); pluck(52, { dur: 0.8 }); }, 'full')),
    ),
  );
  root.appendChild(
    h('div.card',
      sw('Left-handed', 'Mirror fretboard diagrams', 'lefty'),
      sw('Streaks, XP & badges', 'Turn off for a calmer, no-games experience', 'gamification'),
      sw('Unlock everything', 'Skip the learning-path order', 'unlockAll'),
      sw('Keep screen awake', 'While practising, scrolling tabs or using the metronome', 'keepAwake'),
    ),
  );

  const fileIn = h('input', { type: 'file', accept: 'application/json,.json', style: { display: 'none' } });
  fileIn.onchange = async () => {
    const f = fileIn.files[0];
    if (!f) return;
    if (!(await confirmDialog('Restore this backup? It replaces everything currently on this phone.', 'Restore'))) return;
    try {
      await importBackup(f);
      toast('Backup restored');
      setTimeout(() => location.reload(), 600);
    } catch (e) {
      toast('Restore failed: ' + e.message);
    }
  };
  root.appendChild(
    h('div.card',
      h('h3', 'Your data'),
      h('p.muted', { style: { fontSize: '0.88rem' } }, 'Everything — progress, streaks and your imported tabs — is stored only in this browser on this phone. Back it up now and then (e.g. to Google Drive), especially before clearing Chrome data.'),
      h('div.row', h('button.btn', { type: 'button', onclick: () => exportBackup().then(() => toast('Backup downloaded')) }, '⬇ Back up'), h('button.btn', { type: 'button', onclick: () => fileIn.click() }, '⬆ Restore'), fileIn),
      h('div', { style: { marginTop: '12px' } },
        h('button.btn.danger', {
          type: 'button',
          onclick: async () => {
            if (await confirmDialog('Erase ALL progress and tabs on this phone? This cannot be undone.', 'Erase everything')) {
              await idbClear();
              store.resetState();
              location.hash = '#/';
              location.reload();
            }
          },
        }, 'Reset everything'),
      ),
    ),
  );
  root.appendChild(
    h('div.card',
      h('h3', 'About'),
      h('p.muted', { style: { fontSize: '0.88rem' } }, 'Fret Forge — a rock & metal guitar practice app. All built-in riffs and exercises are original. Songs you add stay private on your device.'),
      h('p.muted', { style: { fontSize: '0.82rem' } }, 'Guitar Pro playback uses alphaTab (MPL-2.0) with the Sonivox soundfont; fonts: Oswald & Bravura (SIL OFL). See the vendor folder for licences.'),
    ),
  );
}
