// Règles du Texas Hold'em sans limite. L'état d'une table est un objet JSON simple : il s'enregistre et se rejoue.
import { evaluer, melanger, paquet, hasard } from './noyau.js';
export const RUES = ['Préflop', 'Flop', 'Turn', 'Rivière'];

/** Crée une table. joueurs : [{ nom, jetons, niv }] */
export const creer = (joueurs, { pb = 5, gb = 10, bouton = -1 } = {}) => ({ joueurs: joueurs.map(j => ({ ...j })), pb, gb, bouton, main: 0 });
const suivant = (t, i, f) => { const n = t.joueurs.length; for (let k = 1; k <= n; k++) { const j = (i + k) % n; if (f(t.joueurs[j])) return j; } return -1; };
export const enJeu = t => t.joueurs.filter(j => j.actif && !j.couche);
export const pot = t => t.joueurs.reduce((a, j) => a + j.total, 0);

/** Distribue une nouvelle main. `cartes` : paquet imposé (rejeu, tests). */
export function distribuer(t, { alea = hasard, cartes = null, bouton = null } = {}) {
  for (const j of t.joueurs) Object.assign(j, { actif: j.jetons > 0, couche: false, mise: 0, total: 0, agi: false, vu: 0, dernier: '', main: [], depart: j.jetons });
  t.bouton = bouton ?? suivant(t, t.bouton, j => j.actif);
  t.main++; t.paquet = cartes ? [...cartes] : melanger(paquet(), alea); t.pris = 0; t.board = []; t.rue = 0; t.journal = []; t.fini = false; t.gains = null; t.abattage = false;
  const n = t.joueurs.filter(j => j.actif).length, duel = n === 2;
  t.siegePb = duel ? t.bouton : suivant(t, t.bouton, j => j.actif); t.siegeGb = suivant(t, t.siegePb, j => j.actif);
  // Une carte chacun en partant de la gauche du bouton, deux fois.
  for (let k = 0; k < 2; k++) { let i = t.bouton; for (let x = 0; x < n; x++) { i = suivant(t, i, j => j.actif); t.joueurs[i].main.push(t.paquet[t.pris++]); } }
  miser(t, t.siegePb, t.pb); miser(t, t.siegeGb, t.gb); t.joueurs[t.siegePb].dernier = 'Petite blinde'; t.joueurs[t.siegeGb].dernier = 'Grosse blinde';
  t.mise = duel ? Math.max(...t.joueurs.map(j => j.mise)) : t.gb; t.pas = t.gb; t.agresseur = -1; t.tour = -1; avancer(t, t.siegeGb); return t;
}
function miser(t, i, x) { const j = t.joueurs[i], m = Math.min(x, j.jetons); j.jetons -= m; j.mise += m; j.total += m; return m; }

/** Ce que le joueur i a le droit de faire. Les montants de relance sont des totaux pour le tour d'enchères. */
export function options(t, i = t.tour) {
  const j = t.joueurs[i], du = Math.max(0, t.mise - j.mise), payer = Math.min(du, j.jetons), max = j.mise + j.jetons;
  const autres = t.joueurs.some((k, x) => x !== i && k.actif && !k.couche && k.jetons > 0);
  // Un tapis inférieur à une relance complète ne rouvre pas les enchères pour ceux qui ont déjà parlé.
  const droit = !j.agi || t.mise - j.vu >= t.pas, relance = max > t.mise && autres && droit;
  const min = Math.min(max, t.mise + t.pas);
  return { payer, parole: du === 0, relance, min, max, pot: pot(t) };
}
/** Applique une action : 'coucher', 'suivre' (parole si rien à payer) ou 'relancer' avec `a` = total visé. */
export function agir(t, type, a = 0) {
  const i = t.tour, j = t.joueurs[i], o = options(t, i), e = { j: i, rue: t.rue, pot: o.pot, du: o.payer, mise: t.mise };
  if (type === 'relancer' && !o.relance) type = 'suivre';
  if (type === 'coucher' && o.parole) type = 'suivre';
  if (type === 'coucher') { j.couche = true; j.dernier = 'Couché'; e.type = 'coucher'; }
  else if (type === 'suivre') { const x = miser(t, i, o.payer); e.type = x ? 'suivre' : 'parole'; e.a = j.mise; j.dernier = x ? (j.jetons ? 'Suit ' + x : 'Tapis ' + j.mise) : 'Parole'; }
  else {
    a = Math.max(o.min, Math.min(o.max, Math.round(a))); miser(t, i, a - j.mise);
    const ouvre = t.mise === 0; if (a - t.mise >= t.pas) t.pas = a - t.mise; t.mise = a; t.agresseur = i;
    e.type = 'relancer'; e.a = a; e.ouvre = ouvre; j.dernier = j.jetons ? (ouvre ? 'Mise ' : 'Relance à ') + a : 'Tapis ' + a;
  }
  if (!j.jetons) e.tapis = true;
  j.agi = true; j.vu = t.mise; t.journal.push(e); avancer(t, i); return e;
}
function avancer(t, i) {
  if (enJeu(t).length === 1) return conclure(t);
  const peut = j => j.actif && !j.couche && j.jetons > 0, actifs = t.joueurs.filter(peut);
  const attend = j => peut(j) && (j.mise < t.mise || (!j.agi && actifs.length > 1));
  const s = suivant(t, i, attend); if (s >= 0) { t.tour = s; return; }
  // Tour d'enchères terminé.
  if (t.rue === 3) return conclure(t);
  ouvrir(t); if (actifs.length < 2) { while (t.board.length < 5) ouvrir(t); return conclure(t); }
  avancer(t, t.bouton);
}
function ouvrir(t) {
  for (const j of t.joueurs) { j.mise = 0; j.agi = false; j.vu = 0; if (j.actif && !j.couche && j.jetons) j.dernier = ''; }
  t.mise = 0; t.pas = t.gb; t.rue++; t.pris++; const n = t.rue === 1 ? 3 : 1; for (let k = 0; k < n; k++) t.board.push(t.paquet[t.pris++]);
}
/** Pot principal et pots annexes. Une tranche payée par un seul joueur lui est rendue. */
export function pots(t) {
  const l = [], niveaux = [...new Set(t.joueurs.map(j => j.total).filter(Boolean))].sort((a, b) => a - b); let bas = 0;
  for (const h of niveaux) {
    const pay = t.joueurs.filter(j => j.total > bas).length, m = pay * (h - bas), d = l.at(-1);
    const pour = t.joueurs.map((j, i) => i).filter(i => t.joueurs[i].actif && !t.joueurs[i].couche && t.joueurs[i].total > bas); bas = h;
    if (d && !d.rendu && (!pour.length || (pay > 1 && pour.join() === d.pour.join()))) d.m += m; else l.push({ m, pour, rendu: pay === 1 });
  }
  return l;
}
function conclure(t) {
  t.fini = true; t.tour = -1; const n = t.joueurs.length, gains = Array(n).fill(0), v = enJeu(t); t.abattage = v.length > 1; t.pots = pots(t); t.gagnants = [];
  const note = t.joueurs.map(j => (t.abattage && j.actif && !j.couche ? evaluer([...j.main, ...t.board]) : 0));
  for (const p of t.pots) {
    const mx = Math.max(...p.pour.map(i => note[i])), g = p.pour.filter(i => note[i] === mx), q = Math.floor(p.m / g.length); let r = p.m - q * g.length; p.g = g;
    g.sort((a, b) => ((a - t.bouton - 1 + 2 * n) % n) - ((b - t.bouton - 1 + 2 * n) % n)); // jeton impair : premier à gauche du bouton
    for (const i of g) { gains[i] += q + (r-- > 0 ? 1 : 0); if (!p.rendu && !t.gagnants.includes(i)) t.gagnants.push(i); }
  }
  gains.forEach((x, i) => { t.joueurs[i].jetons += x; }); t.gains = gains; t.net = t.joueurs.map((j, i) => gains[i] - j.total);
}

/** Position : nombre de joueurs actifs qui parleront encore après i au premier tour préflop (grosse blinde exclue = 0). */
export function position(t, i) {
  const o = []; let k = t.siegeGb; do { k = suivant(t, k, j => j.actif); o.push(k); } while (k !== t.siegeGb);
  const r = o.length - 1 - o.indexOf(i), n = o.length;
  const nom = i === t.bouton ? (n === 2 ? 'bouton et petite blinde' : 'bouton') : i === t.siegePb ? 'petite blinde' : i === t.siegeGb ? 'grosse blinde' : r === 3 ? 'cutoff' : r === 4 ? 'hijack' : 'UTG';
  return { reste: r, n, nom, cle: n === 2 && r === 1 ? 'duel' : ['gb', 'pb', 'bouton', 'cutoff', 'hijack', 'utg'][Math.min(5, r)] };
}
/** Vrai si i parle après tous ses adversaires encore en jeu aux tours suivants. */
export function enPosition(t, i) { const n = t.joueurs.length, d = k => (k - t.bouton - 1 + 2 * n) % n; return t.joueurs.every((j, k) => k === i || !j.actif || j.couche || d(k) < d(i)); }

/** Archive compacte d'une main terminée, et reconstruction pas à pas. */
export const archiver = (t, moi) => ({ j: t.joueurs.map(j => [j.nom, j.actif ? j.depart : 0, j.niv || 0]), b: t.bouton, pb: t.pb, gb: t.gb, c: t.paquet.slice(0, t.pris + 10), a: t.journal.map(e => [e.type === 'coucher' ? 'c' : e.type === 'relancer' ? 'r' : 's', e.a || 0]), moi, net: t.net[moi] });
export function rejouer(h, n = Infinity) {
  const t = creer(h.j.map(([nom, jetons, niv]) => ({ nom, jetons, niv })), { pb: h.pb, gb: h.gb }); distribuer(t, { cartes: h.c, bouton: h.b });
  for (let k = 0; k < h.a.length && k < n && !t.fini; k++) { const [x, a] = h.a[k]; agir(t, x === 'c' ? 'coucher' : x === 'r' ? 'relancer' : 'suivre', a); }
  return t;
}
