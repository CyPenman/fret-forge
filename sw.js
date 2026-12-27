// Service worker: makes Fret Forge work offline. App files are precached; the large
// Guitar Pro viewer (vendor/alphatab) is cached the first time you open a Guitar Pro file.
const VERSION = '5d1064db48';
const CACHE = 'fretforge-' + VERSION;
const RUNTIME = 'fretforge-runtime';

// ASSETS-START
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './js/app.js',
  './js/content/badges.js',
  './js/content/daily.js',
  './js/content/exercises.js',
  './js/content/glossary.js',
  './js/content/improv.js',
  './js/content/lessons.js',
  './js/content/riffs.js',
  './js/content/scaleguide.js',
  './js/games/chord-ear.js',
  './js/games/common.js',
  './js/games/index.js',
  './js/games/interval-ear.js',
  './js/games/name-note.js',
  './js/games/note-finder.js',
  './js/games/play-note.js',
  './js/games/theory-quiz.js',
  './js/lib/active.js',
  './js/lib/audio.js',
  './js/lib/backup.js',
  './js/lib/db.js',
  './js/lib/drills.js',
  './js/lib/fretboard.js',
  './js/lib/fretmemory.js',
  './js/lib/pitch.js',
  './js/lib/session.js',
  './js/lib/store.js',
  './js/lib/tab.js',
  './js/lib/texttab.js',
  './js/lib/theory.js',
  './js/lib/ui.js',
  './js/views/components.js',
  './js/views/exercise.js',
  './js/views/game.js',
  './js/views/home.js',
  './js/views/learn.js',
  './js/views/lesson.js',
  './js/views/onboarding.js',
  './js/views/practice.js',
  './js/views/progress.js',
  './js/views/session.js',
  './js/views/settings.js',
  './js/views/song.js',
  './js/views/tabadd.js',
  './js/views/tabs.js',
  './js/views/theory.js',
  './js/views/tool-jam.js',
  './js/views/tool-metronome.js',
  './js/views/tool-riffs.js',
  './js/views/tool-scales.js',
  './js/views/tool-tuner.js',
  './js/views/tools.js',
  './fonts/oswald-latin-500-normal.woff2',
  './fonts/oswald-latin-700-normal.woff2',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
];
// ASSETS-END

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== RUNTIME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // App navigation (including share-target launches with a query string): serve the shell.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('./', copy));
          return res;
        })
        .catch(() => caches.match('./', { ignoreSearch: true })),
    );
    return;
  }
  if (url.pathname.includes('/vendor/')) {
    // big, rarely-changing files: cache first
    e.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(RUNTIME).then((c) => c.put(req, copy));
            }
            return res;
          }),
      ),
    );
    return;
  }
  // app files: cache first (versioned cache), falling back to network
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req)));
});
