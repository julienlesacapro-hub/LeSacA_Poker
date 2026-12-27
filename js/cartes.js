// Rendu : cartes, textes enrichis, décor des leçons, grille des mains de départ et table de jeu.
import { rang, couleur, RANGS, nomCarte, signe, lire, echap, nomFamille, GRILLE } from './noyau.js';
import { OUVRIR, PLACES } from './donnees/eventails.js';
import { pot } from './table.js';

export const carte = (c, { x, cls = '', bouton } = {}) => {
  const k = `carte k${couleur(c)} ${x ? 'x' : ''} ${cls}`, d = `<b>${signe(RANGS[rang(c)])}</b><svg aria-hidden="true"><use href="#c${couleur(c)}"/></svg>`;
  return bouton ? `<button type="button" class="${k}" data-c="${c}" aria-pressed="false" aria-label="${nomCarte(c)}">${d}</button>` : `<span class="${k}" role="img" aria-label="${nomCarte(c)}">${d}</span>`;
};
export const dos = '<span class="carte dos" aria-hidden="true"></span>', vide = '<span class="carte vide" aria-hidden="true"></span>';
export const main = (l, x = []) => `<span class="main ${x.length ? 'terne' : ''}">${l.map(c => carte(c, { x: x.includes(c) })).join('')}</span>`;
/** Échappe puis enrichit : **gras**, [As Kd] en cartes, {AKs} en toutes lettres. */
export const riche = s => echap(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\[((?:[2-9TJQKA][shdc] ?)+)\]/g, (_, l) => `<span class="mini">${lire(l).map(c => carte(c)).join('')}</span>`).replace(/\{([2-9TJQKA]{2}[so]?)\}/g, (_, f) => `<span class="san">${nomFamille(f)}</span>`);

export function grille(cle, ici) {
  const s = OUVRIR[cle];
  return `<div class="grille" role="img" aria-label="Grille des 169 mains de départ : ${s.size} familles à ouvrir">${GRILLE.map(f => `<i class="${s.has(f) ? 'o' : ''} ${f === ici ? 'ici' : ''}">${f}</i>`).join('')}</div><p class="note">En vert foncé : les mains à ouvrir (${PLACES.find(p => p[0] === cle)[1]}). s = assorties, o = dépareillées, T = 10.</p>`;
}
const schema = () => {
  const n = ['Bouton', 'Petite blinde', 'Grosse blinde', 'UTG', 'Hijack', 'Cutoff'];
  return `<svg viewBox="0 0 340 210" role="img" aria-label="Sens des aiguilles d’une montre : ${n.join(', ')}"><ellipse cx="170" cy="105" rx="92" ry="52" fill="#0b3a2b" stroke="#c98545" stroke-width="7"/><path d="M128 105a42 24 0 0 1 80-9m-10-5 11 5 2-13" fill="none" stroke="#ffc93c" stroke-width="3"/>
  ${n.map((t, i) => { const a = (90 + i * 60) * Math.PI / 180, x = 170 + 118 * Math.cos(a), y = 105 + 78 * Math.sin(a); return `<g><rect x="${x - 47}" y="${y - 13}" width="94" height="26" rx="6" fill="${i ? '#12231c' : '#ffc93c'}"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="${i ? '#fff' : '#241a00'}">${t}</text></g>`; }).join('')}</svg>`;
};
/** Décor d'une étape : tableau, main adverse, ta main. `sel` rend les cartes cliquables. */
export function scene(e, { x = [], sel = false } = {}) {
  const [m, v, b] = [e.m, e.v, e.b].map(l => lire(l || '')), g = l => (sel ? `<span class="main">${l.map(c => carte(c, { bouton: 1 })).join('')}</span>` : main(l, x));
  if (!m.length && !v.length && !b.length) return e.places ? `<div class="scene">${schema()}</div>` : e.grille ? grille(e.grille) : '';
  return `<div class="scene ${b.length && (m.length || v.length) ? '' : 'creuse'}">${b.length ? `<div>${g(b)}<span>Tableau</span></div>` : ''}<div class="duo">${m.length ? `<div>${g(m)}<span>Ta main</span></div>` : ''}${v.length ? `<div>${g(v)}<span>L’adversaire</span></div>` : ''}</div></div>`;
}

// Angles des sièges (90 = bas) dans le sens du jeu ; les côtés évitent les cartes communes.
const ANGLES = { 2: [90, 270], 3: [90, 218, 322], 4: [90, 208, 270, 332], 5: [90, 150, 222, 318, 30], 6: [90, 150, 212, 270, 328, 30] };
/** Dessine la table. o : { moi, vus (sièges dévoilés), x (cartes en avant), etat, avant (nombre de cartes déjà posées), fin } */
export function dessinerTable(el, t, o = {}) {
  const n = t.joueurs.length, A = ANGLES[n], moi = o.moi ?? 0, x = o.x || [], avant = o.avant ?? 9;
  el.innerHTML = `<div class="feutre"></div>${t.joueurs.map((j, i) => {
    const a = A[(i - moi + n) % n] * Math.PI / 180, cx = 50 + 38 * Math.cos(a), h = i === moi, cy = 48 + (h ? 37 : 40) * Math.sin(a), vu = h || o.vus?.includes(i), gagne = t.fini && t.gagnants.includes(i);
    const dit = !j.actif ? '' : t.fini && gagne ? 'Gagne ' + t.pots.filter(p => !p.rendu && p.g.includes(i)).reduce((s, p) => s + Math.floor(p.m / p.g.length), 0) : t.fini && !j.couche ? '' : j.dernier;
    return `<div class="siege ${h ? 'moi' : ''} ${vu ? 'vu' : ''} ${!h && Math.sin(a) > .2 ? 'bas' : ''} ${t.tour === i ? 'tour' : ''} ${j.couche ? 'couche' : ''} ${j.actif ? '' : 'absent'} ${gagne ? 'gagne' : ''} ${x.length && vu ? 'terne' : ''}" style="left:${cx}%;top:${cy}%"><div class="jeu">${j.actif && j.main.length ? (vu ? j.main.map(c => carte(c, { x: x.includes(c) })).join('') : dos + dos) : ''}</div><div class="plaque"><b>${echap(j.nom)}</b><span>${j.actif || j.jetons ? j.jetons : 'Éliminé'}</span>${i === t.bouton ? '<i class="don" title="Bouton" style="font-style:normal">D</i>' : ''}</div>${dit ? `<div class="dit">${dit}</div>` : ''}</div>
    ${j.mise && !t.fini ? `<div class="mise" style="left:${50 + (h ? 25 : 38 * .52 * Math.cos(a))}%;top:${h ? 70 : 48 + (Math.abs(Math.cos(a)) < .1 ? 21 : 27 * Math.sin(a))}%"><svg aria-hidden="true"><use href="#jeton"/></svg>${j.mise}</div>` : ''}`;
  }).join('')}<div class="centre"><span class="pot">Pot ${pot(t)}</span><span class="main ${x.length ? 'terne' : ''}">${[0, 1, 2, 3, 4].map(i => (i < t.board.length ? carte(t.board[i], { x: x.includes(t.board[i]), cls: i >= avant ? 'neuve' : '' }) : vide)).join('')}</span><span class="etat">${o.etat || ''}</span></div>`;
}
