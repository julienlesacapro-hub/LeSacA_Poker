// Exercices générés à partir d'une graine : la même graine redonne le même exercice (utile aux révisions).
// Chaque réponse est calculée, jamais saisie à la main.
import { graine, melanger, paquet, evaluer, categorie, CATEGORIES, nomMain, cinq, equite, outsContre, outsTirage, famille, nomFamille, FAM, COMBOS, pc, rang } from './noyau.js';
import { OUVRIR, PLACES } from './donnees/eventails.js';
import { FORCES } from './donnees/forces.js';

const ent = (al, a, b) => a + Math.floor(al() * (b - a + 1)), un = (al, l) => l[Math.floor(al() * l.length)];
const signeP = x => Math.round(x * 100);
const essai = (f, al) => { for (let i = 0; i < 60000; i++) { const r = f(al); if (r) return r; } throw new Error('exercice introuvable'); };
/** Propose n valeurs distinctes contenant la bonne, dans l'ordre croissant. */
function valeurs(al, juste, ecarts, min = 0, max = 100) {
  const s = new Set([juste]); for (const e of melanger(ecarts, al)) { if (s.size === 4) break; const v = juste + e; if (v >= min && v <= max) s.add(v); }
  const l = [...s].sort((a, b) => a - b); return [l, l.indexOf(juste)];
}
export const TYPES = {
  lire: { nom: 'Lire sa main', d: 'Trouve la combinaison formée avec les sept cartes.', gen(al) {
    const but = un(al, [0, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7]);
    const [m, b] = essai(a => { const p = melanger(paquet(), a).slice(0, 7); return categorie(evaluer(p)) === but && [p.slice(0, 2), p.slice(2)]; }, al);
    const c = new Set([but]); for (const x of melanger([-1, 1, 2, -2, 3], al)) if (c.size < 4 && but + x >= 0 && but + x <= 8) c.add(but + x); const l = [...c].sort((x, y) => x - y);
    return { q: 'Quelle est ta meilleure combinaison ?', m, b, x: cinq([...m, ...b]), choix: l.map(k => CATEGORIES[k]), r: l.indexOf(but), e: `${nomMain(evaluer([...m, ...b]))}. Les cinq cartes retenues sont mises en avant.` }; } },
  gagnant: { nom: 'Qui gagne ?', d: 'Compare deux mains à l’abattage, égalités comprises.', gen(al) {
    const voulu = un(al, [0, 0, 1, 1, 2]);
    const s = essai(a => { const p = melanger(paquet(), a), m = p.slice(0, 2), v = p.slice(2, 4), b = p.slice(4, 9), x = evaluer([...m, ...b]), y = evaluer([...v, ...b]); if ((x > y ? 0 : x < y ? 1 : 2) !== voulu) return; if (categorie(x) + categorie(y) < 2) return; if (voulu < 2 && a() < .6 && categorie(x) !== categorie(y)) return; return { m, v, b, x, y }; }, al);
    const eg = categorie(s.x) === categorie(s.y);
    return { q: 'Toutes les cartes sont dévoilées. Qui remporte le pot ?', m: s.m, v: s.v, b: s.b, x: cinq([...(voulu === 1 ? s.v : s.m), ...s.b]), choix: ['Toi', 'L’adversaire', 'Partage'], r: voulu, e: `Toi : ${nomMain(s.x).toLowerCase()}. Lui : ${nomMain(s.y).toLowerCase()}. ${voulu === 2 ? 'Les cinq meilleures cartes ont la même valeur : le pot est partagé.' : eg ? 'Même combinaison : ce sont les cartes les plus hautes qui départagent.' : 'La combinaison la plus haute l’emporte.'}` }; } },
  max: { nom: 'La main maximale', d: 'Repère la main la plus forte possible sur un tableau.', gen(al) {
    const s = essai(a => {
      const p = melanger(paquet(), a), b = p.slice(0, 5), n = COMBOS.filter(c => !b.includes(c[0]) && !b.includes(c[1])).map(c => [evaluer([...c, ...b]), c]).sort((x, y) => y[0] - x[0]);
      if (evaluer(b) === n[0][0]) return; const l = [n[0]], pris = new Set([n[0][0]]);
      for (const x of melanger(n.slice(1, 260), a)) { if (l.length === 4) break; if (pris.has(x[0])) continue; pris.add(x[0]); l.push(x); } return l.length === 4 && { b, l }; }, al);
    const l = melanger(s.l, al), r = l.indexOf(s.l[0]);
    return { q: 'Laquelle de ces mains est imbattable sur ce tableau ?', b: s.b, choixCartes: l.map(x => x[1]), r, x: cinq([...s.l[0][1], ...s.b]), e: `${nomMain(s.l[0][0])} : aucune main possible ne la bat. Les autres : ${l.filter((x, i) => i !== r).map(x => nomMain(x[0]).toLowerCase()).join(' ; ')}.` }; } },
  outs: { nom: 'Compter les outs', d: 'Combien de cartes te font passer devant à la rivière ?', gen(al) {
    const s = essai(a => { const p = melanger(paquet(), a), m = p.slice(0, 2), v = p.slice(2, 4), b = p.slice(4, 8); if (evaluer([...m, ...b]) >= evaluer([...v, ...b]) || categorie(evaluer([...v, ...b])) < 1) return; const o = outsContre(m, v, b); return o.length >= 2 && o.length <= 16 && (o.length > 3 || a() < .3) && { m, v, b, o }; }, al);
    const n = s.o.length, [choix, r] = valeurs(al, n, [-5, -4, -3, -2, 2, 3, 4, 5, 6, 1], 1, 22);
    return { q: 'L’adversaire montre son jeu et il est devant. Combien de cartes te donnent la victoire à la rivière ?', m: s.m, v: s.v, b: s.b, choix, r, liste: s.o, e: `${n} cartes sur les 44 restantes, soit ${pc(n / 44)}. À la table, sans voir son jeu, tu compterais 46 cartes inconnues.` }; } },
  cote: { nom: 'Payer ou se coucher', d: 'Compare le prix demandé à tes chances de toucher.', gen(al) {
    const s = essai(a => { const p = melanger(paquet(), a), m = p.slice(0, 2), b = p.slice(2, 6), o = outsTirage(m, b); return [4, 8, 9, 12, 15].includes(o.length) && categorie(evaluer([...m, ...b])) === 0 && { m, b, o }; }, al);
    const pr = s.o.length / 46, vise = pr > .12 && al() < .5, c = essai(a => { const pot = ent(a, 4, 30) * 10, mise = Math.max(10, Math.round(pot * un(a, [.1, .2, .25, .33, .5, .67, .75, 1, 1.5]) / 10) * 10), k = mise / (pot + 2 * mise); return Math.abs(k - pr) > .035 && pr > k === vise && { pot, mise, k }; }, al), oui = pr > c.k;
    return { q: `Turn. Le pot est de ${c.pot}, l’adversaire part à tapis pour ${c.mise}. Tu ne gagnes que si ton tirage rentre. Que fais-tu ?`, m: s.m, b: s.b, liste: s.o, choix: ['Payer', 'Se coucher'], r: oui ? 0 : 1, e: `Tu paies ${c.mise} pour jouer un pot final de ${c.pot + 2 * c.mise} : il faut gagner plus de ${pc(c.k)} du temps. Ton tirage a ${s.o.length} outs sur 46 cartes, soit ${pc(pr)}. ${oui ? 'Le prix est bon.' : 'Le prix est trop élevé.'}` }; } },
  bluff: { nom: 'Rentabilité d’un bluff', d: 'À quelle fréquence l’adversaire doit-il se coucher ?', gen(al) {
    const pot = ent(al, 4, 30) * 10, k = un(al, [.33, .5, .67, .75, 1, 1.5, 2]), mise = Math.round(pot * k / 5) * 5, j = signeP(mise / (mise + pot)), [l, r] = valeurs(al, j, [-24, -16, -9, 9, 16, 24, 32], 5, 92);
    return { q: `Rivière, tu n’as rien. Le pot est de ${pot} et tu bluffes ${mise}. Combien de fois l’adversaire doit-il se coucher, au minimum, pour que tu ne perdes pas de jetons ?`, choix: l.map(x => x + ' %'), r, e: `Tu risques ${mise} pour gagner ${pot} : ${mise} ÷ (${mise} + ${pot}) = ${j} %. Plus la mise est grosse, plus le bluff doit réussir souvent.` }; } },
  preflop: { nom: 'Ouvrir ou se coucher', d: 'Tout le monde s’est couché avant toi. Relances-tu ?', gen(al) {
    const [cle, nom, sit] = un(al, PLACES.slice(0, 5)), i = PLACES.findIndex(p => p[0] === cle), pres = { utg: ['utg', 'cutoff'], hijack: ['utg', 'bouton'], cutoff: ['hijack', 'bouton'], bouton: ['cutoff', 'duel'], pb: ['cutoff', 'duel'] }[cle], oui = al() < .5;
    const k = essai(a => { const n = Math.floor(a() * 1326), f = FAM[n]; if (oui !== OUVRIR[cle].has(f)) return; if (!oui && FORCES[f][2] > .8) return; const net = oui ? OUVRIR[pres[0]].has(f) : !OUVRIR[pres[1]].has(f); return (net || (cle === 'pb' && !oui)) && (a() < (oui ? 1 : FORCES[f][2] < .65 ? 1 : .25)) && [n]; }, al)[0];
    const f = FAM[k]; return { q: `${nom} : ${sit}. Tapis de 100 grosses blindes, personne n’a encore joué.`, m: COMBOS[k], choix: ['Relancer', 'Se coucher'], r: oui ? 0 : 1, grille: cle, e: `${nomFamille(f)} ${oui ? 'se joue' : 'ne se joue pas'} à cette place, d’après les repères de l’application. ${oui ? 'Relance à environ 2,5 grosses blindes.' : i < 3 && OUVRIR.bouton.has(f) ? 'Au bouton, en revanche, elle devient jouable.' : 'Attends une meilleure occasion.'}` }; } },
  equite: { nom: 'Estimer ses chances', d: 'Deux mains à tapis avant le flop : quelles sont tes chances ?', gen(al) {
    const s = essai(a => { const p = melanger(paquet(), a); return FORCES[famille(p[0], p[1])][2] < .45 && FORCES[famille(p[2], p[3])][2] < .45 && { m: [p[0], p[1]], v: [p[2], p[3]] }; }, al);
    const w = new Float32Array(1326); w[COMBOS.findIndex(c => c.includes(s.v[0]) && c.includes(s.v[1]))] = 1; const e = equite(s.m, [], [w], { n: 40000, alea: al }).eq, j = signeP(e), [l, r] = valeurs(al, j, [-45, -30, -16, 16, 30, 45], 8, 92);
    const [a, b] = [s.m, s.v].map(m => m.map(rang).sort((x, y) => y - x)), pm = a[0] === a[1], pv = b[0] === b[1];
    const regle = pm && pv ? (a[0] === b[0] ? 'Deux paires identiques se partagent presque toujours le pot.' : 'Une paire contre une paire plus petite gagne environ quatre fois sur cinq.') : pm || pv ? (() => { const [p, x] = pm ? [a[0], b] : [b[0], a]; return x[1] > p ? 'Une paire contre deux cartes plus hautes : presque une pièce lancée en l’air, léger avantage à la paire.' : x[0] < p ? 'Une paire contre deux cartes plus basses est largement favorite.' : x[0] === p || x[1] === p ? 'La paire détient une carte dont l’autre a besoin : elle est très favorite.' : 'Une paire contre une seule carte plus haute gagne environ sept fois sur dix.'; })() : a.join() === b.join() ? 'Mêmes rangs : le pot est presque toujours partagé.' : a.some(x => b.includes(x)) ? 'Les deux mains ont une carte de même rang : celle dont l’autre carte est la plus haute domine.' : b[0] < a[1] || a[0] < b[1] ? 'Deux cartes plus hautes contre deux plus basses : environ 60 à 65 % pour les plus hautes.' : 'La main qui a la carte la plus haute est légèrement favorite.';
    return { q: 'Tout le monde est à tapis avant le flop. Quelle est ta part moyenne du pot ?', m: s.m, v: s.v, choix: l.map(x => 'Environ ' + x + ' %'), r, e: `Environ ${j} % (40 000 tirages simulés). ${regle}` }; } },
};
export const generer = (type, g) => ({ type, g, ...TYPES[type].gen(graine(g)) });
export const nouvelleGraine = () => Math.floor(Math.random() * 2 ** 31);
