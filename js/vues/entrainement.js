import { S, garder, activite, programmer, dues, jour } from '../etat.js';
import { question, noter, lien, dateFr, pl } from '../commun.js';
import { TYPES, generer, nouvelleGraine } from '../exercices.js';
import { grille } from '../cartes.js';
import { PLACES, OUVRIR } from '../donnees/eventails.js';
import { part, pc } from '../noyau.js';

export function menu(v) {
  const n = dues().length;
  v.innerHTML = `<header class="tete"><h1>S’entraîner</h1><p>Des séances courtes et régulières valent mieux qu’une longue. Commence par les révisions du jour.</p></header><ul class="liste grande">
    ${lien('revisions', 'Révisions du jour', 'Tes exercices ratés reviennent à intervalles croissants.', n ? n + ' à revoir' : 'À jour')}
    ${lien('exercices', 'Exercices mélangés', 'Tous les thèmes, en insistant sur ceux que tu réussis le moins.')}
    ${Object.entries(TYPES).map(([k, t]) => lien('ex-' + k, t.nom, t.d, S.ex[k] ? `${S.ex[k].ok} sur ${S.ex[k].n}` : '')).join('')}
    ${lien('reperes', 'Repères de mains de départ', 'Les mains à ouvrir selon ta place à table.')}</ul>`;
}
const cadre = (titre, retour = 'entrainement') => `<a class="retour" href="#${retour}">Retour</a><h1 class="petit">${titre}</h1><div class="plateau"><div class="zone"></div><div class="cote"><div class="texte"></div><div class="info" aria-live="polite"></div><div class="actions"></div></div></div>`;
const parts = v => ['.zone', '.texte', '.info', '.actions'].map(s => v.querySelector(s));
/** Tire un thème : plus le taux de réussite est bas, plus il a de chances de sortir. */
function choisir() { const l = Object.keys(TYPES).map(k => { const x = S.ex[k] || { ok: 0, n: 0 }; return [k, 1.15 - (x.ok + 1) / (x.n + 2)]; }); let r = Math.random() * l.reduce((a, x) => a + x[1], 0); return (l.find(x => (r -= x[1]) < 0) || l[0])[0]; }
const poser = ([zone, , info], e, fin) => { question(zone, info, e, fin); zone.hidden = !zone.innerHTML; };

export function seance(v, type) {
  if (type && !TYPES[type]) { location.hash = 'entrainement'; return; }
  const suite = [0, 0]; v.innerHTML = cadre(type ? TYPES[type].nom : 'Exercices mélangés'); const P = parts(v), [zone, texte, , act] = P;
  function nouveau() {
    const e = generer(type || choisir(), nouvelleGraine());
    texte.innerHTML = `<p class="consigne">${e.q}</p><p class="sous">${type ? '' : TYPES[e.type].nom + '. '}${suite[1] ? `Séance : ${pl(suite[0], 'réussi')} sur ${suite[1]}.` : ''}</p>`; act.innerHTML = '<button data-a="suiv">Passer</button>';
    poser(P, e, ok => { suite[1]++; if (ok) suite[0]++; noter(e, ok); zone.hidden = !zone.innerHTML; P[2].insertAdjacentHTML('beforeend', ok ? '' : '<p class="note">Cet exercice reviendra dans tes révisions.</p>'); act.innerHTML = '<button class="fort" data-a="suiv">Exercice suivant</button>'; act.firstChild.focus({ preventScroll: true }); });
  }
  act.onclick = e => { if (e.target.closest('button')) nouveau(); }; nouveau();
}
export function revisions(v) {
  v.innerHTML = cadre('Révisions'); const P = parts(v), [, texte, info, act] = P;
  function suivant() {
    const l = dues().filter(([, r]) => TYPES[r.type]);
    if (!l.length) { const pro = Object.values(S.rev).filter(r => !r.fini).map(r => r.due).sort()[0]; v.innerHTML = `<div class="fini"><h1>Rien à revoir aujourd’hui</h1><p>${pro ? `Prochaine révision le ${dateFr(pro + 'T12:00')}.` : 'Les exercices ratés arriveront ici.'}</p><div class="actions"><a class="btn fort" href="#exercices">Faire des exercices</a><a class="btn" href="#jouer">Jouer une partie</a></div></div>`; return; }
    const [id, r] = l[0], e = generer(r.type, r.g); texte.innerHTML = `<p class="consigne">${e.q}</p><p class="sous">${TYPES[r.type].nom}. Encore ${l.length} à revoir.</p>`; act.innerHTML = '';
    poser(P, e, ok => {
      programmer(r, ok); if (ok && r.b >= 5) r.fini = 1; if (!ok) r.due = jour(1); S.rev[id] = r; activite(2); garder();
      info.insertAdjacentHTML('beforeend', `<p class="note">${r.fini ? 'Acquis : cet exercice ne reviendra plus.' : `Prochaine révision le ${dateFr(r.due + 'T12:00')}.`}</p>`); act.innerHTML = '<button class="fort">Continuer</button>'; act.firstChild.focus({ preventScroll: true });
    });
  }
  act.onclick = e => { if (e.target.closest('button')) suivant(); }; suivant();
}
export function reperes(v) {
  let cle = 'utg';
  v.innerHTML = `<a class="retour" href="#entrainement">Retour</a><header class="tete"><h1>Mains de départ</h1><p>Mains à relancer quand personne n’a encore joué, avec 100 grosses blindes. Ce sont des repères simplifiés : élargis contre des joueurs qui se couchent trop, resserre contre ceux qui relancent souvent.</p></header>
    <div class="segments">${PLACES.map(([k, n], i) => `<label><input type="radio" name="p" value="${k}" ${i ? '' : 'checked'}><span>${n}</span></label>`).join('')}</div><div id="g"></div><p class="actions"><a class="btn fort" href="#ex-preflop">M’entraîner</a></p>`;
  const d = () => { const p = PLACES.find(x => x[0] === cle); v.querySelector('#g').innerHTML = `<p><b>${pc(part(OUVRIR[cle]))} des mains</b> : ${p[2]}.</p>${grille(cle)}`; };
  v.onchange = e => { cle = e.target.value; d(); }; d();
}
