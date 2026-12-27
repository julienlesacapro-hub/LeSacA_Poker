import { accueil, progres, reglages } from './vues/accueil.js';
import { apprendre, lecon } from './vues/apprendre.js';
import { preparer, partie } from './vues/jouer.js';
import { menu, seance, revisions, reperes } from './vues/entrainement.js';
import { analyses, revoir, calculateur } from './vues/analyse.js';
import { licences } from './vues/licences.js';
import { connecter, surMaj } from './etat.js';

const NAV = [['accueil', 'Accueil', 'c0'], ['apprendre', 'Leçons', 'c1'], ['jouer', 'Jouer', 'jeton'], ['entrainement', 'S’entraîner', 'c2'], ['analyse', 'Analyser', 'c3']];
const VUES = { accueil: [accueil, 0], progres: [progres, 0], licences: [licences, 0], apprendre: [apprendre, 1], jouer: [preparer, 2], partie: [partie, 2], entrainement: [menu, 3], exercices: [v => seance(v, ''), 3], revisions: [revisions, 3], reperes: [reperes, 3], analyse: [analyses, 4], calculateur: [calculateur, 4] };
const PREF = [['lecon-', lecon, 1], ['ex-', seance, 3], ['main-', revoir, 4]];
const nav = document.querySelector('nav'), main = document.querySelector('main');
nav.innerHTML = NAV.map(([h, t, p]) => `<a href="#${h}"><svg aria-hidden="true"><use href="#${p}"/></svg><span>${t}</span></a>`).join('');
let nettoyer = null, courant = '';
function aller() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'accueil'; nettoyer?.(); nettoyer = null; courant = h; reglages();
  const p = PREF.find(x => h.startsWith(x[0])), [vue, n] = p ? [v => p[1](v, h.slice(p[0].length)), p[2]] : VUES[h] || VUES.accueil;
  const v = document.createElement('div'); v.className = 'vue'; main.replaceChildren(v);
  [...nav.children].forEach((a, i) => { if (i === n) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  scrollTo(0, 0); nettoyer = vue(v) || null; main.focus({ preventScroll: true });
}
addEventListener('hashchange', aller);
// Une synchronisation ne redessine que les écrans de synthèse, jamais un exercice ou une main en cours.
surMaj(() => { if (['progres', 'apprendre', 'entrainement'].includes(courant)) aller(); });
aller();
connecter();
// Mode hors ligne (indisponible dans claude.ai, dont le cadre interdit les service workers).
try { if (!window.claude && location.protocol.startsWith('http')) navigator.serviceWorker?.register('sw.js').catch(() => {}); } catch { /* cadre restreint */ }
