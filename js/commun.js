// Petits composants partagés : exercice à l'écran, badges, dates.
import { QUALITE } from './coach.js';
import { scene, main, riche, grille } from './cartes.js';
import { famille, lire } from './noyau.js';
import { S, garder, activite, programmer } from './etat.js';
export const attendre = ms => new Promise(ok => setTimeout(ok, ms));
export const badge = q => `<b class="q ${QUALITE[q][1]}">${QUALITE[q][0]}</b>`;
export const pl = (n, s, p = s + 's') => `${n} ${Math.abs(n) > 1 ? p : s}`;
export const dateFr = d => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
export const lien = (href, t, d, e = '') => `<li><a href="#${href}"><span>${t}<small>${d}</small></span><em>${e}</em></a></li>`;
export const signes = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);

/** Affiche une question (leçon ou exercice généré) et appelle fin(juste). */
export function question(zone, info, e, fin) {
  zone.innerHTML = scene(e, { sel: !!e.sel }); let clos = false;
  const conclure = (ok, txt) => {
    clos = true; const x = e.x ? lire(e.x) : e.sel ? lire(e.sel) : [];
    zone.innerHTML = scene(e, { x }) + (e.liste?.length ? `<div class="scene outs"><div class="liste-outs">${main(e.liste)}<span>${e.liste.length} outs</span></div></div>` : '') + (e.grille && e.m ? grille(e.grille, famille(...lire(e.m))) : '');
    info.insertAdjacentHTML('beforeend', `<div class="com ${ok ? 'bon' : 'moyen'}"><p>${ok ? '<b>Exact.</b> ' : '<b>Pas tout à fait.</b> '}${riche(txt)}</p></div>`); fin(ok);
  };
  if (e.sel) {
    const but = lire(e.sel); info.innerHTML = '<p class="sous" id="cpt">0 carte sur 5</p>';
    zone.onclick = ev => {
      const b = ev.target.closest('button.carte'); if (!b || clos) return; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
      const l = [...zone.querySelectorAll('[aria-pressed=true]')].map(y => +y.dataset.c); info.querySelector('#cpt').textContent = `${l.length} carte${l.length > 1 ? 's' : ''} sur 5`;
      if (l.length === 5) { zone.onclick = null; info.innerHTML = ''; conclure(but.every(c => l.includes(c)), e.e); }
    };
    return;
  }
  zone.onclick = null;
  info.innerHTML = `<div class="choix">${(e.choixCartes || e.choix).map((c, i) => `<button data-c="${i}">${e.choixCartes ? main(c) : riche(c)}</button>`).join('')}</div>`;
  info.firstChild.onclick = ev => {
    const b = ev.target.closest('button'); if (!b || clos) return; const ok = +b.dataset.c === e.r;
    info.querySelectorAll('.choix button').forEach((d, i) => { d.disabled = true; if (i === e.r) d.classList.add('juste'); }); if (!ok) b.classList.add('faux');
    conclure(ok, e.e);
  };
}
/** Enregistre le résultat d'un exercice généré ; un échec le programme en révision. */
export function noter(e, ok) {
  const x = S.ex[e.type] || { ok: 0, n: 0 }; S.ex[e.type] = { ok: x.ok + (ok ? 1 : 0), n: x.n + 1, t: Date.now() };
  if (!ok) S.rev[e.type + ':' + e.g] = programmer({ type: e.type, g: e.g }, false);
  activite(2); garder();
}
