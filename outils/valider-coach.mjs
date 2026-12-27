// Vérifie que suivre les conseils du coach est gagnant : un joueur les applique à la lettre contre un niveau donné.
// Usage : node outils/valider-coach.mjs <niveau> [mains] [joueurs]
import { creer, distribuer, agir } from '../js/table.js'; import { decider } from '../js/robots.js'; import { conseiller } from '../js/coach.js'; import { graine } from '../js/noyau.js';
const niv = +process.argv[2] || 3, N = +process.argv[3] || 6000, n = +process.argv[4] || 6, al = graine(99), r = [];
for (let k = 0; k < N; k++) { const t = distribuer(creer([...Array(n)].map((_, i) => ({ nom: 'J' + i, jetons: 1000, niv }))), { alea: al, bouton: k % n }); while (!t.fini) { const d = t.tour === 0 ? conseiller(t, 300).reco : decider(t, al, 150); agir(t, d.type, d.a); } r.push(t.net[0] / 10 * 100); }
const m = r.reduce((a, b) => a + b) / N, e = 1.96 * Math.sqrt(r.reduce((a, b) => a + (b - m) ** 2, 0) / N / N);
console.log(`coach contre niveau ${niv}, ${n} joueurs : ${m.toFixed(0)} ± ${e.toFixed(0)} blindes pour 100 mains`);
