// Service worker של "ספר המתכונים של יוסי"
// מטרה יחידה: לאפשר התקנה למסך הבית ופתיחה גם בלי רשת.
// הנתונים עצמם (הגיליון) תמיד נשלפים ישירות מהרשת ולעולם לא נשמרים כאן,
// כדי שלא יוצגו מתכונים ישנים מהמטמון.

const CACHE_NAME = 'recipes-shell-v1';
const APP_SHELL = [
  './',
  './index.html',
  './logo.png',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(names.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;

  // רק GET; ורק קבצי האתר עצמו (אותו מקור). קריאות ל-Apps Script (script.google.com /
  // googleusercontent.com) לא נוגעים בהן בכלל — הן הולכות ישר לרשת כרגיל, בלי קאש.
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req))
  );
});
