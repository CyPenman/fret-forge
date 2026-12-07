// Export / import everything (progress + your tabs) as one JSON file.
import { state, replaceState } from './store.js';
import { idbAll, idbSet, idbClear } from './db.js';

function bufToB64(buf) {
  const bytes = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
function b64ToBuf(b64) {
  const s = atob(b64);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out.buffer;
}

export async function exportBackup() {
  const files = await idbAll();
  const enc = {};
  for (const [k, v] of Object.entries(files)) enc[k] = v instanceof ArrayBuffer ? { b64: bufToB64(v) } : { text: v };
  const blob = new Blob([JSON.stringify({ app: 'fret-forge', v: 1, exportedAt: new Date().toISOString(), state, files: enc })], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `fret-forge-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 1000);
}

export async function importBackup(file) {
  const data = JSON.parse(await file.text());
  if (data.app !== 'fret-forge' || !data.state) throw new Error('Not a Fret Forge backup file');
  await idbClear();
  for (const [k, v] of Object.entries(data.files || {})) await idbSet(k, v.b64 != null ? b64ToBuf(v.b64) : v.text);
  replaceState(data.state);
}
