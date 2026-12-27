import { S } from '../etat.js';
import { rejouer, RUES } from '../table.js';
import { NIVEAUX } from '../robots.js';
import { dessinerTable, main, riche, carte } from '../cartes.js';
import { badge, signes, dateFr, lien } from '../commun.js';
import { pc, evaluer, nomMain, cinq, equite, exacte, lire, COMBOS, graine } from '../noyau.js';
const PIRE = ['erreur', 'imprecis', 'correct', 'bon'], pire = m => PIRE.find(q => m.jg.some(x => x.q === q));

export function analyses(v) {
  let filtre = '';
  v.innerHTML = `<header class="tete"><h1>Analyser</h1><p>Revois tes mains décision par décision, ou calcule des chances de gagner.</p></header><ul class="liste grande">${lien('calculateur', 'Calculateur d’équité', 'Compare deux mains, avec ou sans tableau.')}</ul>
  <section><h2>Tes dernières mains</h2>${S.mains.length ? `<div class="segments">${[['', 'Toutes'], ['mal', 'À revoir'], ['gros', 'Gros pots']].map(([k, t], i) => `<label><input type="radio" name="f" value="${k}" ${i ? '' : 'checked'}><span>${t}</span></label>`).join('')}</div><ul class="liste" id="l"></ul>` : '<p>Joue une partie : tes mains apparaîtront ici.</p><a class="btn fort" href="#jouer">Jouer</a>'}</section>`;
  const l = v.querySelector('#l'); if (!l) return;
  const d = () => { const m = S.mains.filter(x => !filtre || (filtre === 'mal' ? ['erreur', 'imprecis'].includes(pire(x)) : Math.abs(x.net) >= 20 * x.gb)); l.innerHTML = m.map(x => { const t = rejouer(x), q = pire(x); return `<li><a href="#main-${x.id}"><span><span class="mini">${main(t.joueurs[x.moi].main)}</span> <span class="mini">${main(t.board)}</span><small>${dateFr(x.id)}, ${NIVEAUX[x.niv - 1].nom.toLowerCase()} ${q ? badge(q) : ''}</small></span><em>${signes(x.net)}</em></a></li>`; }).join('') || '<li>Aucune main dans cette catégorie.</li>'; };
  v.onchange = e => { filtre = e.target.value; d(); }; d();
}
export function revoir(v, id) {
  const h = S.mains.find(m => m.id === +id); if (!h) { location.hash = 'analyse'; return; }
  let i = 0, vu = false; const n = h.a.length;
  v.innerHTML = `<a class="retour" href="#analyse">Toutes les mains</a><h1 class="sr">Main jouée</h1><div class="plateau partie"><div class="zone"><div class="table"></div></div><div class="cote"><div class="nav"><button data-n="-99" aria-label="Début">«</button><button data-n="-1" aria-label="Action précédente">‹</button><button data-n="1" aria-label="Action suivante">›</button><button data-n="99" aria-label="Fin">»</button></div>
    <div class="actions">${h.jg.length ? '<button class="fort" data-a="dec">Ma décision suivante</button>' : ''}<button data-a="vu">Montrer toutes les cartes</button></div><div class="info" aria-live="polite"></div></div></div>`;
  function d() {
    const t = rejouer(h, i), av = i ? rejouer(h, i - 1) : null, e = t.journal[i - 1], j = h.jg.find(x => x.k === i - 1), p = h.jg.find(x => x.k === i);
    const vus = vu || (t.fini && t.abattage) ? t.joueurs.map((_, k) => k).filter(k => t.joueurs[k].actif && (vu || !t.joueurs[k].couche)) : [], g = t.fini && t.gagnants[0];
    dessinerTable(v.querySelector('.table'), t, { moi: h.moi, vus, x: t.fini && t.abattage ? cinq([...t.joueurs[g].main, ...t.board]) : [], etat: t.fini && t.abattage ? nomMain(evaluer([...t.joueurs[g].main, ...t.board])) : '' });
    const nom = e && (e.j === h.moi ? 'Toi' : t.joueurs[e.j].nom);
    v.querySelector('.info').innerHTML = `<p class="sous">Action ${i} sur ${n}${av ? ', ' + RUES[e.rue].toLowerCase() : ''}</p>${e ? `<div class="com"><p class="t">${nom} : ${t.fini || t.rue !== e.rue ? { coucher: 'couché', suivre: 'suit ' + e.du, parole: 'parole', relancer: (e.ouvre ? 'mise ' : 'relance à ') + e.a }[e.type] : t.joueurs[e.j].dernier.toLowerCase()} ${j ? badge(j.q) : ''}</p>${j ? `${j.pts.map(x => `<p>${riche(x)}</p>`).join('')}<p class="ligne">Équité estimée ${pc(j.eq)}${j.cote ? `, prix à battre ${pc(j.cote)}` : ''}.</p>` : ''}</div>` : ''}${p ? '<p><b>À toi de jouer.</b> Réfléchis avant d’avancer : que ferais-tu maintenant ?</p>' : ''}${t.fini ? `<p class="consigne">Résultat : ${signes(h.net)}</p>` : ''}`;
    v.querySelectorAll('[data-n]').forEach(b => { b.disabled = +b.dataset.n < 0 ? !i : i === n; }); const s = v.querySelector('[data-a=dec]'); if (s) s.disabled = !h.jg.some(x => x.k + 1 > i);
  }
  v.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.n) i = Math.max(0, Math.min(n, i + +b.dataset.n)); if (b.dataset.a === 'dec') i = h.jg.find(x => x.k + 1 > i).k + 1; if (b.dataset.a === 'vu') { vu = !vu; b.textContent = vu ? 'Cacher les cartes adverses' : 'Montrer toutes les cartes'; } d(); };
  d();
}
export function calculateur(v) {
  const G = { m: lire('As Kd'), v: lire('Qh Qc'), b: [] }, MAX = { m: 2, v: 2, b: 5 }; let ou = 'b';
  v.innerHTML = `<a class="retour" href="#analyse">Retour</a><header class="tete"><h1>Calculateur d’équité</h1><p>Choisis un emplacement, puis touche des cartes. Sans main adverse, le calcul se fait contre deux cartes au hasard.</p></header><div class="places"></div><div class="info" aria-live="polite"></div><div class="pioche"></div><div class="actions"><button data-a="vider">Tout vider</button></div>`;
  function d() {
    const pris = [...G.m, ...G.v, ...G.b];
    v.querySelector('.places').innerHTML = [['m', 'Ta main'], ['v', 'Adversaire'], ['b', 'Tableau']].map(([k, n]) => `<button data-p="${k}" aria-pressed="${k === ou}" aria-label="${n}">${G[k].length ? main(G[k]) : n}</button>`).join('');
    v.querySelector('.pioche').innerHTML = [0, 1, 2, 3].flatMap(s => [...Array(13).keys()].reverse().map(r => r * 4 + s)).map(c => carte(c, { bouton: 1 }).replace('<button', `<button ${pris.includes(c) && !G[ou].includes(c) ? 'disabled' : ''}`).replace('aria-pressed="false"', `aria-pressed="${G[ou].includes(c)}"`)).join('');
    const info = v.querySelector('.info'), ok = G.m.length === 2 && [0, 2].includes(G.v.length) && [0, 3, 4, 5].includes(G.b.length);
    if (!ok) { info.innerHTML = `<p>${G.m.length < 2 ? 'Donne deux cartes à ta main.' : G.v.length === 1 ? 'Ajoute une deuxième carte à l’adversaire.' : 'Le tableau compte 0, 3, 4 ou 5 cartes.'}</p>`; return; }
    let e, how; if (G.v.length && G.b.length) { e = exacte([G.m, G.v], G.b)[0]; how = 'Calcul exact, toutes les fins possibles.'; }
    else { let w = null; if (G.v.length) { w = new Float32Array(1326); w[COMBOS.findIndex(c => c.includes(G.v[0]) && c.includes(G.v[1]))] = 1; } e = equite(G.m, G.b, [w], { n: 40000, alea: graine(5) }).eq; how = 'Simulation de 40 000 fins de main, précise à un demi-point près environ.'; }
    info.innerHTML = `<div class="repere" style="max-width:560px"><div><span>Toi</span><i><b style="width:${e * 100}%"></b></i><em>${(e * 100).toFixed(1).replace('.', ',')} %</em></div><div class="prix"><span>${G.v.length ? 'Adversaire' : 'Au hasard'}</span><i><b style="width:${100 - e * 100}%"></b></i><em>${(100 - e * 100).toFixed(1).replace('.', ',')} %</em></div></div><p class="note">${how} Un pot partagé compte pour moitié.</p>${G.b.length >= 3 ? `<p>Toi : ${nomMain(evaluer([...G.m, ...G.b])).toLowerCase()}.${G.v.length ? ` Adversaire : ${nomMain(evaluer([...G.v, ...G.b])).toLowerCase()}.` : ''}</p>` : ''}`;
  }
  v.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.p) ou = b.dataset.p; if (b.dataset.a) { G.m = []; G.v = []; G.b = []; ou = 'm'; }
    if (b.dataset.c && !b.dataset.p) { const c = +b.dataset.c, l = G[ou]; if (l.includes(c)) l.splice(l.indexOf(c), 1); else if (l.length < MAX[ou]) l.push(c); if (l.length === MAX[ou] && ou === 'm') ou = G.v.length < 2 ? 'v' : ou; else if (l.length === MAX[ou] && ou === 'v' && l.includes(c)) ou = 'b'; } d();
  };
  d();
}
