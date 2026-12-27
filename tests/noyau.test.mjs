import test from 'node:test'; import assert from 'node:assert/strict';
import { evaluer, categorie, nomMain, lire, exacte, equite, eventail, part, FAM, GRILLE, nbCombos, outsTirage, cinq } from '../js/noyau.js'; import { FORCES } from '../js/donnees/forces.js';
test('évaluation : effectifs exacts des 2 598 960 mains de cinq cartes', () => {
  const h = Array(9).fill(0), l = [0, 0, 0, 0, 0];
  for (l[0] = 0; l[0] < 48; l[0]++) for (l[1] = l[0] + 1; l[1] < 49; l[1]++) for (l[2] = l[1] + 1; l[2] < 50; l[2]++) for (l[3] = l[2] + 1; l[3] < 51; l[3]++) for (l[4] = l[3] + 1; l[4] < 52; l[4]++) h[categorie(evaluer(l))]++;
  assert.deepEqual(h, [1302540, 1098240, 123552, 54912, 10200, 5108, 3744, 624, 40]);
});
test('évaluation : départages et noms', () => {
  const v = s => evaluer(lire(s)); assert.equal(nomMain(v('Ah 2s 3d 4c 5c')), 'Quinte au 5'); assert.ok(v('2h 3s 4d 5c 6c') > v('Ah 2s 3d 4c 5c'));
  assert.equal(nomMain(v('Ks Kh Kd 2c 2d 2h 9s')), 'Full aux rois par les 2'); assert.equal(v('As Ah Ks Qd Jc 7s 4d'), v('Ac Ah Ks Qd Jc 7s 3h'));
  assert.equal(nomMain(v('Th Jh Qh Kh Ah 2c 2d')), 'Quinte flush royale'); assert.equal(cinq(lire('Ad 4d Kd 9d 7d 2d Ah')).length, 5);
  assert.equal(nomMain(v('Qs Qh Qd Qc 2d')), 'Carré de dames'); assert.equal(nomMain(v('As Ah 8d 3c 2d')), 'Paire d’as');
});
test('équité : simulation et énumération concordent', () => {
  const [a] = exacte([lire('Ah Kd'), lire('Qs Qc')], lire('2h 7h Tc')); const w = new Float32Array(1326); FAM.forEach((f, i) => { if (f === 'QQ') w[i] = 1; });
  assert.ok(Math.abs(equite(lire('Ah Kd'), lire('2h 7h Tc'), [w], { n: 40000 }).eq - a) < .015);
});
test('éventails et forces des mains de départ', () => {
  assert.equal(eventail('22+').size, 13); assert.equal(eventail('A2s+').size, 12); assert.deepEqual([...eventail('A5s-A3s')], ['A3s', 'A4s', 'A5s']); assert.equal(part(new Set(GRILLE)), 1);
  assert.equal(GRILLE.reduce((s, f) => s + nbCombos(f), 0), 1326); assert.equal(Object.keys(FORCES).length, 169);
  // Valeur de référence : AA gagne environ 85 % contre une main au hasard.
  assert.ok(Math.abs(FORCES.AA[0] - 85.2) < .6); assert.ok(Math.abs(FORCES['72o'][0] - 34.6) < .6);
});
test('outs : ce qui est déjà au tableau ne compte pas', () => assert.equal(outsTirage(lire('2c 3d'), lire('Ah Kh Qh Jh')).length, 0));
