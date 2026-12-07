// Holds the running practice session so it survives navigation (e.g. opening a tab mid-session).
const listeners = new Set();
export const active = { session: null };

export function setActiveSession(s) {
  active.session = s;
  listeners.forEach((fn) => fn(s));
}

export function onActive(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Seconds elapsed in the current block. */
export function blockElapsed(s = active.session) {
  if (!s) return 0;
  return s.elapsed + (s.running ? (Date.now() - s.runStart) / 1000 : 0);
}

export function blockRemaining(s = active.session) {
  if (!s) return 0;
  const b = s.blocks[s.idx];
  return b ? b.minutes * 60 - blockElapsed(s) : 0;
}
