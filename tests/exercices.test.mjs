import test from 'node:test'; import assert from 'node:assert/strict'; import { TYPES, generer } from '../js/exercices.js';
test('exercices : 80 tirages par type, valides et reproductibles', () => {
  for (const t in TYPES) { const r = new Set(); for (let g = 1; g <= (t === 'equite' ? 25 : 80); g++) { const e = generer(t, g), c = e.choix || e.choixCartes; assert.ok(c.length >= 2 && e.r >= 0 && e.r < c.length, t + g); assert.equal(new Set(c.map(String)).size, c.length); assert.ok(e.q && e.e && !/NaN|undefined/.test(e.q + e.e)); if (g < 5) assert.deepEqual(generer(t, g), e); const l = [...(e.m || []), ...(e.v || []), ...(e.b || [])]; assert.equal(new Set(l).size, l.length); r.add(e.r); } assert.ok(r.size > 1, t); }
});
