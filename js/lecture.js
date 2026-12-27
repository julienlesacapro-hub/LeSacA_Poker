// Lecture des adversaires : éventail probable d'un joueur d'après ses seules actions visibles.
// Les poids sont des hypothèses de l'application, pas des mesures ; le coach le dit à l'élève.
import { COMBOS, FAM, evaluer, categorie, couleur } from './noyau.js';
import { FORCES } from './donnees/forces.js';
import { OUVRIR, DEFENDRE, SURRELANCE } from './donnees/eventails.js';
import { position } from './table.js';
const RG = FAM.map(f => FORCES[f][2]);
const tranche = (a, b, hors = .03) => i => (RG[i] > a && RG[i] <= b ? 1 : hors);
const dans = (...s) => i => (s.some(x => x.has(FAM[i])) ? 1 : .03);

/** Poids des 1326 combinaisons du joueur `i`, déduits du journal. `cartes` : cartes connues de l'observateur. */
export function lireJoueur(t, i, cartes = []) {
  const mortes = new Set([...cartes, ...t.board]), p = new Float32Array(1326);
  let rel = 0, limp = 0, f = null, actions = 0, premier = -1; const pos = position(t, i), g = t.gb;
  for (const e of t.journal) {
    if (e.rue) break;
    if (e.j === i) {
      actions++;
      if (e.type === 'relancer') {
        f = rel === 0 ? (limp ? dans(OUVRIR.hijack) : pos.cle === 'gb' ? tranche(0, .3, .1) : dans(OUVRIR[pos.cle])) : rel === 1 ? tranche(0, .09, .06) : tranche(0, .04);
        if (e.tapis && e.a <= 12 * g && rel === 0) f = tranche(0, .35);
      } else if (e.type === 'suivre') {
        if (rel === 0) f = tranche(.08, .6, .15);
        else if (rel === 1) f = premier === i ? f : pos.cle === 'gb' ? dans(DEFENDRE.gb.suivre) : e.a > 12 * g ? tranche(0, .14) : dans(DEFENDRE.tard.suivre, DEFENDRE.tot.suivre);
        else f = e.a > 25 * g ? tranche(0, .06) : dans(SURRELANCE.suivre, SURRELANCE.sur);
      } else if (e.type === 'parole') f = tranche(.12, 1, .15);
    }
    if (e.type === 'relancer') { rel++; if (premier < 0) premier = e.j; } else if (e.type === 'suivre' && !rel) limp++;
  }
  for (let k = 0; k < 1326; k++) p[k] = mortes.has(COMBOS[k][0]) || mortes.has(COMBOS[k][1]) ? 0 : f ? f(k) : 1;
  // Après le flop : chaque action garde davantage les mains qui la justifient.
  for (let r = 1; r <= t.rue; r++) {
    const act = t.journal.filter(e => e.rue === r && e.j === i); if (!act.length) continue;
    const b = t.board.slice(0, r + 2), ordre = [];
    for (let k = 0; k < 1326; k++) if (p[k] > 0) ordre.push([force(COMBOS[k], b, r), k]);
    ordre.sort((x, y) => y[0] - x[0]); let tot = 0, cum = 0; for (const [, k] of ordre) tot += p[k];
    const q = new Float32Array(1326); for (const [, k] of ordre) { q[k] = cum / tot; cum += p[k]; }
    for (const e of act) {
      const gros = e.type === 'relancer' && e.a > (e.pot || 1) * .8, sur = e.type === 'relancer' && !e.ouvre;
      for (const [, k] of ordre) {
        const x = q[k];
        p[k] *= e.type === 'relancer' ? (sur ? (x < .2 ? 1 : x < .4 ? .25 : .07) : gros ? (x < .3 ? 1 : x < .5 ? .35 : .15) : x < .45 ? 1 : x < .6 ? .4 : .22)
          : e.type === 'suivre' ? (x < .06 ? .6 : x < .5 ? 1 : x < .65 ? .4 : .08) : x < .12 ? .5 : x < .4 ? .85 : 1;
      }
    }
  }
  return p;
}
/** Force relative d'une main sur un tableau, tirages compris (approximation rapide). */
function force([a, c], b, rue) {
  const n = evaluer([a, c, ...b]); if (rue === 3 || categorie(n) >= 3) return n;
  const s = [0, 0, 0, 0]; for (const x of b) s[couleur(x)]++; const ca = couleur(a), cc = couleur(c);
  let tir = 0; if (ca === cc ? s[ca] === 2 : s[ca] === 3 || s[cc] === 3) tir = 9;
  let m = (1 << (a >> 2)) | (1 << (c >> 2)); const main = m; for (const x of b) m |= 1 << (x >> 2);
  const m2 = (m << 1) | (m >> 12), h2 = (main << 1) | (main >> 12); let q = 0;
  for (let h = 0; h <= 9; h++) { const f = (m2 >> h) & 31; if ((h2 >> h) & 31 && f !== 31 && ((f & (f - 1)) !== 0) && [15, 23, 27, 29, 30].includes(f)) q += 4; }
  tir += Math.min(8, q);
  return n + (tir >= 8 ? (1 << 20) + (tir > 9 ? 1 << 19 : 0) : tir ? 1 << 17 : 0);
}
