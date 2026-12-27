import test from 'node:test'; import assert from 'node:assert/strict';
import { creer, distribuer, agir, options, pots, position, archiver, rejouer, enPosition } from '../js/table.js'; import { decider } from '../js/robots.js'; import { conseiller, juger, QUALITE } from '../js/coach.js'; import { graine, lire, paquet } from '../js/noyau.js';
const J = (...l) => l.map((x, i) => ({ nom: 'J' + i, jetons: x, niv: 1 + i % 5 })), jetons = t => t.joueurs.reduce((a, j) => a + j.jetons, 0);
/** Paquet imposant les mains (siège → cartes) et le tableau, bouton au siège 0. */
const regler = (mains, board) => { const n = mains.length, m = mains.map(lire), b = lire(board), pris = [...m.flat(), ...b], r = paquet(pris), c = []; for (let k = 0; k < 2; k++) for (let x = 1; x <= n; x++) c.push(m[x % n][k]); c.push(r[0], b[0], b[1], b[2], r[1], b[3], r[2], b[4]); return [...c, ...r.slice(3)]; };
test('ordre de parole à trois et en duel', () => {
  let t = distribuer(creer(J(1000, 1000, 1000)), { alea: graine(1), bouton: 0 }); assert.equal(t.tour, 0); agir(t, 'suivre'); agir(t, 'suivre'); assert.equal(t.rue, 0); assert.equal(t.tour, 2, 'la grosse blinde garde son option'); agir(t, 'suivre'); assert.equal(t.rue, 1); assert.equal(t.tour, 1);
  t = distribuer(creer(J(1000, 1000)), { alea: graine(1), bouton: 0 }); assert.equal(t.siegePb, 0); assert.equal(t.tour, 0); assert.equal(position(t, 0).cle, 'duel'); agir(t, 'suivre'); agir(t, 'suivre'); assert.equal(t.tour, 1); assert.ok(enPosition(t, 0));
});
test('relance minimale et tapis incomplet', () => {
  const t = distribuer(creer(J(1000, 1000, 45, 1000)), { alea: graine(2), bouton: 0 }); // siège 3 parle en premier, 2 est grosse blinde
  assert.equal(options(t).min, 20); agir(t, 'relancer', 30); assert.equal(options(t).min, 50); agir(t, 'suivre'); agir(t, 'suivre');
  assert.equal(t.tour, 2); agir(t, 'relancer', 45); assert.equal(t.mise, 45); assert.equal(t.tour, 3); assert.equal(options(t).relance, false, 'un tapis incomplet ne rouvre pas'); assert.equal(options(t).payer, 15);
});
test('pots annexes, jeton impair et mise non suivie rendue', () => {
  let t = distribuer(creer(J(300, 50, 120)), { cartes: regler(['2c 7d', 'As Ah', 'Ks Kh'], '3s 8d 9c Jh 4c'), bouton: 0 });
  agir(t, 'relancer', 300); agir(t, 'suivre'); agir(t, 'suivre'); assert.ok(t.fini && t.abattage); assert.deepEqual(t.joueurs.map(j => j.jetons), [180, 150, 140]); assert.deepEqual(pots(t).map(p => [p.m, p.rendu]), [[150, false], [140, false], [180, true]]); assert.deepEqual(t.gagnants, [1, 2]);
  t = distribuer(creer(J(100, 100, 100)), { cartes: regler(['2c 7d', '2s 7h', 'Ks Kh'], 'As Ac Ad Ah Qc'), bouton: 0 });
  agir(t, 'suivre'); agir(t, 'suivre'); agir(t, 'suivre'); while (!t.fini) agir(t, 'suivre'); assert.deepEqual(t.joueurs.map(j => j.jetons), [90, 90, 120]);
  t = distribuer(creer(J(100, 100, 100)), { cartes: regler(['Kc 7d', 'Ks 7h', '2s 3h'], 'As Ac Ad Ah Qc'), bouton: 0 });
  agir(t, 'suivre'); agir(t, 'coucher'); agir(t, 'suivre'); while (!t.fini) agir(t, 'suivre'); assert.deepEqual(t.joueurs.map(j => j.jetons), [115, 95, 90]);
  t = distribuer(creer(J(100, 100, 100)), { cartes: regler(['Kc 7d', '2s 3h', 'Ks 7h'], 'As Ac Ad Ah Qc'), bouton: 0 });
  agir(t, 'suivre'); agir(t, 'coucher'); agir(t, 'suivre'); while (!t.fini) agir(t, 'suivre'); assert.deepEqual(t.joueurs.map(j => j.jetons), [102, 95, 103], 'jeton impair au premier à gauche du bouton');
});
test('robots et coach : 1500 mains sans incident, jetons conservés, rejeu identique', () => {
  const al = graine(42), q = {};
  for (let n = 0; n < 1500; n++) {
    const k = 2 + n % 5, t = creer(J(...[...Array(k)].map(() => 20 + Math.floor(al() * 1500)))), tot = jetons(t); distribuer(t, { alea: al, bouton: n % k }); let g = 0;
    while (!t.fini) {
      assert.ok(++g < 200); const o = options(t), avant = JSON.stringify(t);
      let d = decider(t, al, 60); assert.equal(JSON.stringify(t), avant, 'le robot ne modifie pas la table'); if (d.type === 'relancer') assert.ok(d.a >= o.min && d.a <= o.max);
      if (t.tour === 0) { const c = conseiller(t, 120); assert.ok(c.eq >= 0 && c.eq <= 1); assert.ok(c.raisons.length); if (al() < .3) d = [{ type: 'coucher' }, { type: 'suivre' }, { type: 'relancer', a: o.min }, { type: 'relancer', a: o.max }][Math.floor(al() * 4)]; const r = juger(c, d); assert.ok(QUALITE[r.q] && r.points.length); assert.ok(!/NaN|undefined/.test(r.points.join(''))); q[r.q] = (q[r.q] || 0) + 1; assert.equal(juger(c, { type: c.reco.type, a: c.reco.a }).q === 'erreur', false, JSON.stringify([c.reco, c.type])); }
      agir(t, d.type, d.a);
    }
    assert.equal(jetons(t), tot); assert.equal(t.net.reduce((a, b) => a + b), 0); if (!t.abattage) assert.ok(t.board.length <= 5);
    const h = archiver(t, 0), r = rejouer(JSON.parse(JSON.stringify(h))); assert.deepEqual(r.net, t.net); assert.deepEqual(r.board, t.board);
  }
  assert.ok(Object.keys(q).length === 4, JSON.stringify(q)); console.log(q);
});
test('le robot ne dépend pas des cartes cachées des autres', () => {
  for (let g = 0; g < 60; g++) {
    const t = distribuer(creer(J(1000, 1000, 1000, 1000)), { alea: graine(g), bouton: 0 }); const a = decider(t, graine(g), 200), ca = JSON.stringify(conseiller(t, 200));
    t.joueurs.forEach((j, i) => { if (i !== t.tour) j.main = [51, 50]; }); t.paquet.reverse(); assert.deepEqual(decider(t, graine(g), 200), a); assert.equal(JSON.stringify(conseiller(t, 200)), ca);
  }
});
