// Fichier généré par outils/hors-ligne.mjs : ne pas modifier à la main.
const VERSION = 'poker-565a53714daa';
const FICHIERS = [
 "./",
 "css/style.css",
 "icones/icone-180.png",
 "icones/icone-192.png",
 "icones/icone-32.png",
 "icones/icone-512.png",
 "icones/logo-160.png",
 "icones/masque-512.png",
 "index.html",
 "js/app.js",
 "js/cartes.js",
 "js/coach.js",
 "js/commun.js",
 "js/donnees/eventails.js",
 "js/donnees/forces.js",
 "js/donnees/lecons.js",
 "js/donnees/lexique.js",
 "js/etat.js",
 "js/exercices.js",
 "js/lecture.js",
 "js/noyau.js",
 "js/robots.js",
 "js/table.js",
 "js/vues/accueil.js",
 "js/vues/analyse.js",
 "js/vues/apprendre.js",
 "js/vues/entrainement.js",
 "js/vues/jouer.js",
 "js/vues/licences.js",
 "manifest.webmanifest",
 "vendor/polices/LICENCE-OFL-Sans.txt",
 "vendor/polices/LICENCE-OFL.txt",
 "vendor/polices/alegreya-latin-700-normal.woff2",
 "vendor/polices/alegreya-sans-latin-400-normal.woff2",
 "vendor/polices/alegreya-sans-latin-700-normal.woff2"
];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('poker-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
