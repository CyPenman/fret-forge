// Small IndexedDB key/value wrapper for tab text and Guitar Pro files (kept only on this device).
const DB = 'fretforge';
const STORE = 'files';
let dbp = null;

function open() {
  if (dbp) return dbp;
  dbp = new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return dbp;
}

async function tx(mode, fn) {
  const db = await open();
  return new Promise((res, rej) => {
    const t = db.transaction(STORE, mode);
    const st = t.objectStore(STORE);
    const req = fn(st);
    t.oncomplete = () => res(req && req.result);
    t.onerror = () => rej(t.error);
  });
}

export const idbGet = (k) => tx('readonly', (st) => st.get(k));
export const idbSet = (k, v) => tx('readwrite', (st) => st.put(v, k));
export const idbDel = (k) => tx('readwrite', (st) => st.delete(k));
export async function idbAll() {
  const db = await open();
  return new Promise((res, rej) => {
    const out = {};
    const t = db.transaction(STORE, 'readonly');
    const req = t.objectStore(STORE).openCursor();
    req.onsuccess = () => {
      const c = req.result;
      if (c) {
        out[c.key] = c.value;
        c.continue();
      }
    };
    t.oncomplete = () => res(out);
    t.onerror = () => rej(t.error);
  });
}
export const idbClear = () => tx('readwrite', (st) => st.clear());
