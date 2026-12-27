// Adversaires. Un robot ne lit que ses cartes, le tableau et les actions : jamais le jeu des autres.
import { famille, equite, outsTirage, graine } from './noyau.js';
import { FORCES } from './donnees/forces.js';
import { OUVRIR, DEFENDRE, SURRELANCE } from './donnees/eventails.js';
import { options, position, enPosition } from './table.js';
import { lireJoueur } from './lecture.js';

// large : part des mains jouées sans relance ; agr : envie de miser ses bonnes mains ; bluff : fréquence des bluffs ;
// bruit : erreur d'estimation ; colle : mains payées alors que le prix est mauvais ; lit : tient compte des actions adverses ; plan : suit les repères préflop.
export const NIVEAUX = [
  { nom: 'Découverte', note: 'Ils jouent presque toutes les mains et paient beaucoup, sans presque jamais relancer. Idéal pour apprendre les règles.', large: .75, agr: .2, bluff: 0, bruit: .2, colle: .2, lit: 0, plan: 0 },
  { nom: 'Entre amis', note: 'Ils aiment voir des flops et ont du mal à se coucher. Mise tes bonnes mains, évite les bluffs.', large: .5, agr: .45, bluff: .04, bruit: .13, colle: .11, lit: 0, plan: 0 },
  { nom: 'Prudent', note: 'Ils jouent peu de mains et montrent du jeu quand ils insistent. Prends-leur les petits pots.', large: .24, agr: .55, bluff: .04, bruit: .09, colle: 0, lit: .5, plan: .5 },
  { nom: 'Régulier', note: 'Ils respectent la position et le prix du pot, et bluffent de temps en temps.', large: 0, agr: .6, bluff: .1, bruit: .11, colle: .02, lit: .5, plan: 1 },
  { nom: 'Coriace', note: 'Ils lisent tes mises, sur-relancent et bluffent à bon escient. Le niveau le plus exigeant de l’application.', large: 0, agr: .9, bluff: .28, bruit: .02, colle: 0, lit: 1, plan: 1 },
];
const PRENOMS = ['Léa', 'Hugo', 'Inès', 'Marc', 'Zoé', 'Paul', 'Nora', 'Théo', 'Jade', 'Yann'];
export const prenoms = (n, alea) => { const l = [...PRENOMS]; return [...Array(n)].map(() => l.splice(Math.floor(alea() * l.length), 1)[0]); };

export function decider(t, alea = Math.random, sims = 700) {
  const i = t.tour, j = t.joueurs[i], P = NIVEAUX[(j.niv || 1) - 1], o = options(t, i), gb = t.gb;
  const rel = x => (o.relance ? { type: 'relancer', a: arrondi(Math.max(o.min, Math.min(o.max, x)), gb, o) } : { type: 'suivre' }), suivre = { type: 'suivre' }, coucher = { type: o.parole ? 'suivre' : 'coucher' };
  const cote = o.payer / (o.pot + o.payer || 1), profond = j.jetons / gb;
  if (!t.rue) return preflop();
  return apres();

  function preflop() {
    const f = famille(...j.main), r = FORCES[f][2] + (alea() - .5) * P.bruit, pos = position(t, i), av = t.journal.filter(e => e.type === 'relancer'), limp = t.journal.filter(e => e.type === 'suivre').length;
    const gros = o.payer >= j.jetons * .3 || profond <= 8;
    if (gros && o.payer > gb / 2 && av.length) { // décision à tapis : prix contre équité estimée
      const e = eqEst(); return e - .03 > cote - P.colle * .4 ? (e > .55 && o.relance ? rel(o.max) : suivre) : coucher;
    }
    if (P.plan < 1) { // joueurs instinctifs
      const seuil = P.large * (av.length ? (av.length > 1 ? .25 : .62) : 1), haut = .11 * P.agr + .02;
      if (r < haut / (av.length ? 2 : 1) && alea() < P.agr + .25) return rel(av.length ? t.mise * 3 : gb * (3 + limp));
      return r < seuil || o.parole ? suivre : coucher;
    }
    if (profond <= 10 && !av.length && pos.cle !== 'gb') return OUVRIR[pos.cle].has(f) ? rel(o.max) : coucher;
    if (!av.length) {
      if (pos.cle === 'gb') return r < .16 && o.relance ? rel(gb * (3.5 + limp)) : suivre;
      if (limp) return OUVRIR[pos.reste > 3 ? 'utg' : 'hijack'].has(f) ? rel(gb * (3 + limp)) : r < .35 && pos.reste < 3 ? suivre : coucher;
      return OUVRIR[pos.cle].has(f) ? rel(gb * 2.5) : coucher;
    }
    if (av.length === 1 && av[0].j !== i) {
      const p0 = position(t, av[0].j), d = pos.cle === 'gb' ? DEFENDRE.gb : p0.reste >= 3 ? DEFENDRE.tot : DEFENDRE.tard;
      if (d.sur.has(f) && alea() < .55 + P.agr * .4) return rel(t.mise * (enPosition(t, i) ? 3 : 4));
      if ((d.suivre.has(f) || d.sur.has(f)) && t.mise <= gb * 5) return suivre;
      return r < .05 ? suivre : pos.n === 2 && r < .55 && t.mise <= gb * 3 ? suivre : coucher;
    }
    if (SURRELANCE.sur.has(f)) return av.length > 2 ? rel(o.max) : rel(t.mise * 2.4);
    return SURRELANCE.suivre.has(f) && t.mise <= gb * 14 ? suivre : coucher;
  }
  function eqEst() {
    const adv = t.joueurs.map((k, x) => x).filter(x => x !== i && t.joueurs[x].actif && !t.joueurs[x].couche), lit = alea() < P.lit;
    const e = equite(j.main, t.board, adv.map(x => (lit ? lireJoueur(t, x, j.main) : null)), { n: sims, alea: graine(alea() * 2 ** 32) }).eq;
    return Math.max(0, Math.min(1, e + (alea() + alea() - 1) * P.bruit));
  }
  function apres() {
    const adv = t.joueurs.filter((k, x) => x !== i && k.actif && !k.couche).length, e = eqEst(), tir = outsTirage(j.main, t.board).length, pot = o.pot;
    const fort = adv === 1 ? .62 : adv === 2 ? .52 : .45, rand = alea(), mienne = t.agresseur === i || t.journal.filter(x => !x.rue && x.type === 'relancer').at(-1)?.j === i;
    if (o.parole) {
      if (e > fort && rand < P.agr + .1) return rel(pot * (e > .8 ? .75 : .55));
      if (tir >= 8 && t.rue < 3 && rand < P.bluff * 2) return rel(pot * .6);
      if (adv === 1 && mienne && t.rue === 1 && rand < P.bluff * 2.4) return rel(pot * .4);
      if (adv === 1 && e < .35 && rand < P.bluff * .7) return rel(pot * .65);
      return suivre;
    }
    const imp = t.rue < 3 && j.jetons > o.payer * 3 ? (tir >= 8 ? .06 : tir >= 4 ? .02 : 0) : 0;
    if (e > fort + .16 && rand < P.agr) return rel(t.mise * 2.8 + (pot - t.mise) * .3);
    if (e + imp + P.colle > cote + (P.lit ? .01 : 0)) return suivre;
    if (adv === 1 && tir >= 8 && t.rue < 3 && rand < P.bluff * .5) return rel(t.mise * 3);
    return coucher;
  }
}
/** Arrondit à la demi-grosse blinde ; tapis dès que la mise engage l'essentiel du stack. */
export function arrondi(a, gb, o) { const p = Math.max(1, Math.round(gb / 2)); a = Math.round(a / p) * p; if (a > o.max * .85) return o.max; return Math.max(o.min, Math.min(o.max, a)); }
