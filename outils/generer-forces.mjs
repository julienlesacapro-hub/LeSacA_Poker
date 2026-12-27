// Calcule js/donnees/forces.js : équité à tapis des 169 mains de départ, contre une main au hasard
// et contre le meilleur quart des mains. Le classement (rang) est la moyenne des deux.
import fs from 'node:fs';
import { GRILLE, FAM, nbCombos, lire, equite, graine } from '../js/noyau.js';
const N = 60000, ex = f => lire(f.length === 2 || f[2] === 'o' ? `${f[0]}s ${f[1]}h` : `${f[0]}s ${f[1]}s`);
const al = graine(2024), e1 = {}; for (const f of GRILLE) e1[f] = equite(ex(f), [], [null], { n: N, alea: al }).eq;
let n = 0; const top = new Set(); for (const f of [...GRILLE].sort((a, b) => e1[b] - e1[a])) { if (n / 1326 >= .25) break; top.add(f); n += nbCombos(f); }
const poids = FAM.map(f => (top.has(f) ? 1 : 0)), e2 = {}; for (const f of GRILLE) e2[f] = equite(ex(f), [], [poids], { n: N, alea: al }).eq;
let c = 0; const sortie = [...GRILLE].sort((a, b) => e1[b] + e2[b] - e1[a] - e2[a]).map(f => { c += nbCombos(f); return `${f}:[${(e1[f] * 100).toFixed(1)},${(e2[f] * 100).toFixed(1)},${(c / 1326).toFixed(4)}]`; });
fs.writeFileSync(new URL('../js/donnees/forces.js', import.meta.url), `// Fichier généré par outils/generer-forces.mjs (simulation, ${N} tirages par valeur).
// famille: [équité % contre une main au hasard, équité % contre les 25 % meilleures mains, part cumulée des mains au moins aussi fortes]
export const FORCES = {
${sortie.map((x, i) => (/^\d/.test(x) ? `'${x.split(':')[0]}':${x.split(':')[1]}` : x) + ',' + (i % 6 === 5 ? '\n' : ' ')).join('')}
};
`);
