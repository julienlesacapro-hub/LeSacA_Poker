import { CHAPITRES, LECONS } from '../donnees/lecons.js';
import { LEXIQUE } from '../donnees/lexique.js';
import { S, garder, activite } from '../etat.js';
import { question, pl } from '../commun.js';
import { riche, scene } from '../cartes.js';
import { lire } from '../noyau.js';
import { generer } from '../exercices.js';

export const prochaine = () => LECONS.find(l => !S.lecons[l.id]);
const nbEx = l => l.e.filter(x => x.q || x.ex).length;
export function apprendre(v) {
  const n = LECONS.filter(l => S.lecons[l.id]).length, p = prochaine();
  v.innerHTML = `<header class="tete"><h1>Leçons</h1><p>${n} sur ${LECONS.length} terminées. Suis l’ordre proposé, ou va directement au sujet qui t’intéresse.</p>
    <div class="jauge"><i style="width:${n / LECONS.length * 100}%"></i></div></header>
    ${CHAPITRES.map(c => `<section><h2>${c.nom}</h2><p class="sous">${c.niv}</p><ul class="liste">${c.lecons.map(l => `<li><a href="#lecon-${l.id}" class="${p?.id === l.id ? 'suite' : ''}"><span>${l.nom}</span><em>${S.lecons[l.id] ? 'Terminée' : p?.id === l.id ? 'À suivre' : pl(nbEx(l), 'exercice')}</em></a></li>`).join('')}</ul></section>`).join('')}
    <section><h2>Lexique</h2><p class="sous">${LEXIQUE.length} termes, avec leur équivalent anglais</p><input id="cherche" type="search" placeholder="Chercher un terme" aria-label="Chercher un terme"><dl id="lex"></dl></section>`;
  const lex = v.querySelector('#lex'), plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const montrer = q => { lex.innerHTML = LEXIQUE.filter(x => plat(x[0] + ' ' + x[1]).includes(plat(q))).map(([t, d, l]) => `<div><dt>${t}</dt><dd>${d}${l ? ` <a href="#lecon-${l}">Voir la leçon</a>` : ''}</dd></div>`).join('') || '<p>Aucun terme trouvé.</p>'; };
  v.querySelector('#cherche').oninput = e => montrer(e.target.value); montrer('');
}

export function lecon(v, id) {
  const l = LECONS.find(x => x.id === id); if (!l) { location.hash = 'apprendre'; return; }
  let i = 0;
  v.innerHTML = `<a class="retour" href="#apprendre">Toutes les leçons</a><h1>${l.nom}</h1><div class="pas" aria-hidden="true">${l.e.map(() => '<i></i>').join('')}</div>
    <div class="plateau"><div class="zone"></div><div class="cote"><div class="texte"></div><div class="info" aria-live="polite"></div><div class="actions"></div></div></div>`;
  const [zone, texte, info, act] = ['.zone', '.texte', '.info', '.actions'].map(s => v.querySelector(s));
  const boutons = ok => { act.innerHTML = `${i ? '<button data-a="av">Précédent</button>' : ''}<button class="fort" data-a="ap" ${ok ? '' : 'hidden'}>${i + 1 < l.e.length ? 'Continuer' : 'Terminer la leçon'}</button>`; };
  function etape() {
    const x = l.e[i], e = x.ex ? generer(x.ex, x.g) : x; info.innerHTML = '';
    v.querySelectorAll('.pas i').forEach((d, j) => { d.className = j < i ? 'fait' : j === i ? 'ici' : ''; });
    texte.innerHTML = e.t ? `<p>${riche(e.t)}</p>` : `<p class="consigne">${riche(e.q)}</p>`; boutons(!e.q);
    if (e.q) question(zone, info, e, () => { const b = act.querySelector('[data-a=ap]'); b.hidden = false; b.focus({ preventScroll: true }); }); else zone.innerHTML = scene(e, { x: e.x ? lire(e.x) : [] });
    v.querySelector('.plateau').style.gridTemplateColumns = zone.innerHTML ? '' : 'minmax(0,1fr)'; zone.hidden = !zone.innerHTML;
  }
  act.onclick = ev => {
    const a = ev.target.closest('button')?.dataset.a;
    if (a === 'av') { i--; etape(); }
    if (a === 'ap') {
      if (++i < l.e.length) return etape();
      if (!S.lecons[l.id]) activite(5); S.lecons[l.id] = { t: Date.now() }; garder(); const s = LECONS[LECONS.indexOf(l) + 1];
      v.innerHTML = `<div class="fini"><h1>Leçon terminée</h1><p>${l.nom}</p><div class="actions">${s ? `<a class="btn fort" href="#lecon-${s.id}">Suivante : ${s.nom}</a>` : '<a class="btn fort" href="#jouer">Jouer une partie</a>'}<a class="btn" href="#apprendre">Toutes les leçons</a></div></div>`;
    }
  };
  etape();
}
