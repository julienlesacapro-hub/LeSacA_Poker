// Cartes, combinaisons, éventails et équité. Une carte est un entier : rang (0 = 2 … 12 = as) × 4 + couleur.
export const RANGS = '23456789TJQKA', COULEURS = 'shdc';
export const NOM_COULEUR = ['pique', 'cœur', 'carreau', 'trèfle'];
const NOMS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'valet', 'dame', 'roi', 'as'];
export const rang = c => c >> 2, couleur = c => c & 3;
export const lire1 = s => { const r = RANGS.indexOf(s[0]), k = COULEURS.indexOf(s[1]); if (s.length !== 2 || r < 0 || k < 0) throw new Error('carte ' + s); return r * 4 + k; };
export const lire = s => (Array.isArray(s) ? s : s.trim().split(/\s+/).filter(Boolean)).map(x => (typeof x === 'number' ? x : lire1(x)));
export const code = c => RANGS[rang(c)] + COULEURS[couleur(c)];
export const nomCarte = c => `${NOMS[rang(c)]} de ${NOM_COULEUR[couleur(c)]}`;
export const echap = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- Hasard ---------- */
/** Générateur reproductible (exercices, tests, coach). */
export function graine(a) { a >>>= 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Hasard cryptographique du navigateur, utilisé pour distribuer les cartes. */
export const hasard = () => { const b = new Uint32Array(1); globalThis.crypto.getRandomValues(b); return b[0] / 4294967296; };
export function melanger(l, alea = hasard) { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(alea() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export const paquet = (sans = []) => { const x = new Set(sans); return [...Array(52).keys()].filter(c => !x.has(c)); };

/* ---------- Valeur d'une main de 5 à 7 cartes ---------- */
export const CATEGORIES = ['Carte haute', 'Paire', 'Deux paires', 'Brelan', 'Quinte', 'Couleur', 'Full', 'Carré', 'Quinte flush'];
const NB = new Uint8Array(8192), QUINTE = new Int8Array(8192).fill(-1);
for (let m = 1; m < 8192; m++) {
  NB[m] = NB[m >> 1] + (m & 1);
  for (let h = 12; h >= 4; h--) if (((m >> (h - 4)) & 31) === 31) { QUINTE[m] = h; break; }
  if (QUINTE[m] < 0 && (m & 0x100f) === 0x100f) QUINTE[m] = 3; // as-2-3-4-5
}
const haut = m => 31 - Math.clz32(m);
/** Les n plus hauts rangs de m, à raison de quatre bits chacun. */
function tete(m, n) { let v = 0; while (n--) { v <<= 4; if (m) { const h = haut(m); v |= h; m ^= 1 << h; } } return v; }
const suitesM = [0, 0, 0, 0];
/** Note entière : plus elle est grande, meilleure est la main ; deux notes égales se partagent le pot. */
export function evaluer(l) {
  let a = 0, b = 0, c = 0, d = 0; suitesM[0] = suitesM[1] = suitesM[2] = suitesM[3] = 0;
  for (let i = 0; i < l.length; i++) { const x = 1 << (l[i] >> 2); d |= c & x; c |= b & x; b |= a & x; a |= x; suitesM[l[i] & 3] |= x; }
  let f = 0; for (let k = 0; k < 4; k++) if (NB[suitesM[k]] >= 5) f = suitesM[k];
  if (f && QUINTE[f] >= 0) return (8 << 20) | (QUINTE[f] << 16);
  if (d) { const h = haut(d); return (7 << 20) | (h << 16) | (haut(a ^ (1 << h)) << 12); }
  if (c && NB[b] > 1) { const h = haut(c); return (6 << 20) | (h << 16) | (haut(b ^ (1 << h)) << 12); }
  if (f) return (5 << 20) | tete(f, 5);
  if (QUINTE[a] >= 0) return (4 << 20) | (QUINTE[a] << 16);
  if (c) { const h = haut(c); return (3 << 20) | (h << 16) | (tete(a ^ (1 << h), 2) << 8); }
  if (NB[b] > 1) { const h = haut(b), g = haut(b ^ (1 << h)); return (2 << 20) | (h << 16) | (g << 12) | (haut(a ^ (1 << h) ^ (1 << g)) << 8); }
  if (b) { const h = haut(b); return (1 << 20) | (h << 16) | (tete(a ^ (1 << h), 3) << 4); }
  return tete(a, 5);
}
export const categorie = n => n >> 20;
const PLUR = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'valets', 'dames', 'rois', 'as'];
const de = r => (r === 12 ? 'd’as' : 'de ' + PLUR[r]), au = r => (r === 12 ? 'à l’as' : r === 10 ? 'à la dame' : 'au ' + NOMS[r]), aux = r => 'aux ' + PLUR[r];
export function nomMain(n) {
  const x = k => (n >> (16 - 4 * k)) & 15;
  switch (categorie(n)) {
    case 8: return x(0) === 12 ? 'Quinte flush royale' : 'Quinte flush ' + au(x(0));
    case 7: return 'Carré ' + de(x(0));
    case 6: return `Full ${aux(x(0))} par les ${PLUR[x(1)]}`;
    case 5: return 'Couleur ' + au(x(0));
    case 4: return 'Quinte ' + au(x(0));
    case 3: return 'Brelan ' + de(x(0));
    case 2: return `Deux paires, ${PLUR[x(0)]} et ${PLUR[x(1)]}`;
    case 1: return 'Paire ' + de(x(0));
    default: return 'Hauteur ' + NOMS[x(0)];
  }
}
/** Les cinq cartes retenues parmi 5 à 7. */
export function cinq(l) {
  const n = evaluer(l); let sortie = null;
  const f = (i, p) => { if (sortie) return; if (p.length === 5) { if (evaluer(p) === n) sortie = p; return; } if (l.length - i < 5 - p.length) return; f(i + 1, [...p, l[i]]); f(i + 1, p); };
  f(0, []); return sortie;
}

/* ---------- Mains de départ et éventails ---------- */
export const COMBOS = []; for (let a = 1; a < 52; a++) for (let b = 0; b < a; b++) COMBOS.push([a, b]);
/** Famille d'une main de départ : AA, AKs (assortie), AKo (dépareillée). */
export const famille = (a, b) => { const [x, y] = rang(a) >= rang(b) ? [a, b] : [b, a], r = RANGS[rang(x)] + RANGS[rang(y)]; return rang(x) === rang(y) ? r : r + (couleur(x) === couleur(y) ? 's' : 'o'); };
export const FAM = COMBOS.map(([a, b]) => famille(a, b));
export const GRILLE = [...Array(169).keys()].map(i => { const l = 12 - (i / 13 | 0), c = 12 - i % 13; return l === c ? RANGS[l] + RANGS[l] : l > c ? RANGS[l] + RANGS[c] + 's' : RANGS[c] + RANGS[l] + 'o'; });
/** Lit « 77+, A2s+, KTs+, A5s-A2s, AJo » et renvoie un ensemble de familles. */
export function eventail(t) {
  const s = new Set(), i = c => RANGS.indexOf(c);
  for (const m of t.split(/[\s,]+/).filter(Boolean)) {
    const [d, f] = m.replace('+', '').split('-'), plus = m.endsWith('+'), k = d[2] || '';
    if (!/^[2-9TJQKA]{2}[so]?$/.test(d)) throw new Error('éventail ' + m);
    if (d[0] === d[1]) { const a = i(d[0]), z = plus ? 12 : f ? i(f[0]) : a; for (let r = Math.min(a, z); r <= Math.max(a, z); r++) s.add(RANGS[r] + RANGS[r]); }
    else { const a = i(d[1]), z = plus ? i(d[0]) - 1 : f ? i(f[1]) : a; for (let r = Math.min(a, z); r <= Math.max(a, z); r++) s.add(d[0] + RANGS[r] + k); }
  }
  return s;
}
export const nbCombos = f => (f.length === 2 ? 6 : f[2] === 's' ? 4 : 12);
export const part = s => { let n = 0; for (const f of s) n += nbCombos(f); return n / 1326; };

/* ---------- Équité ---------- */
/** Prépare un tirage au sort pondéré des combinaisons (poids nul pour les cartes mortes). */
function tireur(poids, mortes) {
  const idx = [], cum = []; let s = 0;
  for (let i = 0; i < 1326; i++) { const w = poids ? poids[i] : 1; if (w > 0 && !mortes.has(COMBOS[i][0]) && !mortes.has(COMBOS[i][1])) { s += w; idx.push(i); cum.push(s); } }
  if (!idx.length) return poids ? tireur(null, mortes) : null;
  return al => { const x = al() * s; let a = 0, b = cum.length - 1; while (a < b) { const m = (a + b) >> 1; if (cum[m] > x) b = m; else a = m + 1; } return COMBOS[idx[a]]; };
}
/** Part du pot attendue si toutes les cartes étaient distribuées sans autre mise, par simulation.
 *  `adv` : un tableau de 1326 poids (ou null pour deux cartes quelconques) par adversaire. */
export function equite(main, board, adv, { n = 3000, alea = graine(1) } = {}) {
  const mortes = new Set([...main, ...board]), tir = adv.map(p => tireur(p, mortes)), prise = new Uint8Array(52);
  let total = 0, gagne = 0, nul = 0, faits = 0; const manque = 5 - board.length, moi = [...main, ...board, ...Array(manque)], lui = Array(7);
  for (let e = 0; e < n * 5 && faits < n; e++) {
    prise.fill(0); for (const c of mortes) prise[c] = 1;
    const mains = []; let ok = true;
    for (const t of tir) { const m = t(alea); if (prise[m[0]] || prise[m[1]]) { ok = false; break; } prise[m[0]] = prise[m[1]] = 1; mains.push(m); }
    if (!ok) continue;
    for (let i = 0; i < manque; i++) { let c; do c = Math.floor(alea() * 52); while (prise[c]); prise[c] = 1; moi[2 + board.length + i] = c; }
    const v = evaluer(moi); let mieux = false, eg = 0;
    for (const m of mains) { lui[0] = m[0]; lui[1] = m[1]; for (let i = 0; i < 5; i++) lui[2 + i] = moi[2 + i]; const w = evaluer(lui); if (w > v) { mieux = true; break; } if (w === v) eg++; }
    faits++; if (!mieux) { total += 1 / (eg + 1); if (eg) nul++; else gagne++; }
  }
  return { eq: total / faits, gagne: gagne / faits, nul: nul / faits, n: faits };
}
/** Équité exacte entre mains connues, en énumérant toutes les fins de tableau. */
export function exacte(mains, board = []) {
  const reste = paquet([...mains.flat(), ...board]), manque = 5 - board.length, parts = mains.map(() => 0); let n = 0;
  const l = mains.map(m => [...m, ...board, ...Array(manque)]), base = 2 + board.length;
  const f = (d, k) => {
    if (k === manque) { let mx = -1, eg = 0; const v = l.map(evaluer); for (const x of v) { if (x > mx) { mx = x; eg = 1; } else if (x === mx) eg++; } v.forEach((x, i) => { if (x === mx) parts[i] += 1 / eg; }); n++; return; }
    for (let i = d; i <= reste.length - (manque - k); i++) { for (const m of l) m[base + k] = reste[i]; f(i + 1, k + 1); }
  };
  f(0, 0); return parts.map(p => p / n);
}

/* ---------- Lecture du tableau ---------- */
/** Cartes qui apportent au moins une quinte grâce aux cartes du joueur. */
export function outsTirage(main, board) {
  if (board.length < 3 || board.length > 4) return [];
  const m = [...main, ...board]; if (categorie(evaluer(m)) >= 4) return [];
  return paquet(m).filter(c => { const k = categorie(evaluer([...m, c])); return k >= 4 && !(board.length === 4 && evaluer([...board, c]) >= evaluer([...m, c])); });
}
/** Cartes de la rivière qui font passer `main` devant `adv` (tableau de quatre cartes). */
export const outsContre = (main, adv, board) => paquet([...main, ...adv, ...board]).filter(c => evaluer([...main, ...board, c]) > evaluer([...adv, ...board, c]));
/** Texture du tableau : points de danger (couleur, quinte, paire). */
export function texture(board) {
  const s = [0, 0, 0, 0], r = new Set(board.map(rang)); board.forEach(c => s[couleur(c)]++);
  let lie = 0; for (let h = 12; h >= 3; h--) { let k = 0; for (let i = 0; i < 5; i++) if (r.has(h - i < 0 ? 12 : h - i)) k++; lie = Math.max(lie, k); }
  return { couleur: Math.max(...s), lie, paire: r.size < board.length, humide: Math.max(...s) >= (board.length > 4 ? 3 : 2) && lie >= 3 || Math.max(...s) >= 3 || lie >= 4 };
}
/** Description en clair de la main du joueur par rapport au tableau. */
export function decrire(main, board) {
  if (!board.length) return nomFamille(famille(...main));
  const n = evaluer([...main, ...board]), k = categorie(n), t = board.map(rang).sort((a, b) => b - a), p = (n >> 16) & 15;
  const joue = !board.slice(4).length || evaluer(board) !== n;
  if (!joue) return `${nomMain(n)}, entièrement au tableau`;
  if (k !== 1) return nomMain(n);
  if (t.filter(x => x === p).length > 1) return `${nomMain(n)} au tableau`;
  const u = [...new Set(t)];
  if (rang(main[0]) === rang(main[1])) return nomMain(n) + (p > u[0] ? ', supérieure à toutes les cartes du tableau' : p < u.at(-1) ? ', inférieure à toutes les cartes du tableau' : '');
  return nomMain(n) + (p === u[0] ? ', la plus haute du tableau' : p === u[1] ? ', la deuxième du tableau' : ', une petite paire du tableau');
}
export const NOTATION = { fr: false };
export const signe = r => (r === 'T' ? '10' : NOTATION.fr ? { J: 'V', Q: 'D', K: 'R' }[r] || r : r);
export const nomFamille = f => signe(f[0]) + '-' + signe(f[1]) + (f[2] === 's' ? ' assortis' : f[2] === 'o' ? ' dépareillés' : '');
export const pc = x => Math.round(x * 100) + ' %';
