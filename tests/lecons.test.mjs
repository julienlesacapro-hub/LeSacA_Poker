import test from 'node:test'; import assert from 'node:assert/strict';
import { LECONS } from '../js/donnees/lecons.js'; import { LEXIQUE } from '../js/donnees/lexique.js'; import { generer, TYPES } from '../js/exercices.js';
import { lire, evaluer, categorie, cinq, exacte, outsContre, outsTirage, GRILLE } from '../js/noyau.js'; import { OUVRIR } from '../js/donnees/eventails.js';
const gagne = (m, v, b) => { const x = evaluer([...m, ...b]), y = evaluer([...v, ...b]); return x > y ? 0 : x < y ? 1 : 2; };
test('leçons : décors et réponses vérifiés par le calcul', () => {
  assert.equal(new Set(LECONS.map(l => l.id)).size, LECONS.length);
  for (const l of LECONS) l.e.forEach((x, i) => {
    const ou = `${l.id} étape ${i + 1}`, [m, v, b, hi, sel] = ['m', 'v', 'b', 'x', 'sel'].map(k => lire(x[k] || ''));
    const tout = [...m, ...v, ...b]; assert.equal(new Set(tout).size, tout.length, ou + ' : carte en double'); for (const c of [...hi, ...sel]) assert.ok(tout.includes(c), ou);
    if (x.ex) { assert.ok(TYPES[x.ex], ou); generer(x.ex, x.g); return; }
    assert.ok(x.t || x.q, ou); if (x.q) assert.ok(x.e && (x.sel || (x.choix && x.r >= 0 && x.r < x.choix.length)), ou); if (x.grille) assert.ok(OUVRIR[x.grille], ou);
    if (x.sel) assert.deepEqual([...sel].sort(), [...cinq([...m, ...b])].sort(), ou);
    for (const [, f] of JSON.stringify(x).matchAll(/\{([2-9TJQKA]{2}[so]?)\}/g)) assert.ok(GRILLE.includes(f) || GRILLE.includes(f + 's'), `${ou} ${f}`);
    const k = x.k || {};
    if ('cat' in k) assert.equal(categorie(evaluer([...m, ...b])), k.cat, ou);
    if ('gagne' in k) { assert.equal(gagne(m, v, b), k.gagne, ou); if (x.choix) assert.equal(x.r, k.gagne, ou); }
    if ('tir' in k) assert.equal(outsTirage(m, b).length, k.tir, ou);
    if ('outs' in k) assert.equal(outsContre(m, v, b).length, k.outs, ou);
    if ('eq' in k) assert.ok(Math.abs(exacte([m, v])[0] * 100 - k.eq) < 1.5, `${ou} : ${exacte([m, v])[0]}`);
  });
});
test('leçons : probabilités citées', () => {
  const C = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; }, pres = (a, b, e = .006) => assert.ok(Math.abs(a - b) < e, `${a} ${b}`);
  assert.equal(C(52, 2) / 6, 221); pres(13 * 6 / C(52, 2), 1 / 17, 1e-9); assert.ok(C(11, 3) / C(50, 3) < .01);
  pres(1 - C(48, 3) / C(50, 3), 1 / 8.5, .001); pres(1 - C(44, 3) / C(50, 3), 1 / 3, .012);
  pres(1 - C(38, 2) / C(47, 2), .35); pres(9 / 46, .196, .001); pres(1 - C(32, 2) / C(47, 2), .54); pres(8 / 46, .174, .001);
});
test('lexique : liens valides, ordre et doublons', () => { assert.deepEqual(LEXIQUE.filter(x => x[2] && !LECONS.some(l => l.id === x[2])), []); assert.equal(new Set(LEXIQUE.map(x => x[0])).size, LEXIQUE.length); });
