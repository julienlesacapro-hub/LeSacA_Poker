// Fait jouer les niveaux entre eux, en duel, pour contrôler leur ordre. Usage : node outils/tournoi-niveaux.mjs [paires de mains] [a-b : une seule confrontation]
// Chaque paquet est joué deux fois en échangeant les sièges, ce qui réduit fortement la part de chance.
import { creer, distribuer, agir } from '../js/table.js'; import { decider } from '../js/robots.js'; import { graine, melanger, paquet } from '../js/noyau.js';
const N = +process.argv[2] || 1500, al = graine(7), seul = process.argv[3];
for (let a = 5; a > 1; a--) for (let b = a - 1; b >= 1; b--) {
  if (seul && seul !== a + '-' + b) continue;
  const r = [];
  for (let k = 0; k < N; k++) {
    const c = melanger(paquet(), al), bt = k % 2; let s = 0;
    for (const inv of [0, 1]) { const t = distribuer(creer([{ nom: 'x', jetons: 1000, niv: inv ? b : a }, { nom: 'y', jetons: 1000, niv: inv ? a : b }]), { cartes: c, bouton: bt }); while (!t.fini) { const d = decider(t, al, 200); agir(t, d.type, d.a); } s += t.net[inv]; }
    r.push(s / 2 / 10 * 100);
  }
  const m = r.reduce((x, y) => x + y) / N, e = Math.sqrt(r.reduce((x, y) => x + (y - m) ** 2, 0) / N / N);
  console.log(`niveau ${a} contre ${b} : ${m.toFixed(0)} ± ${(1.96 * e).toFixed(0)} blindes pour 100 mains`);
}
