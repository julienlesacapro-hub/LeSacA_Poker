import { S, garder, activite } from '../etat.js';
import { creer, distribuer, agir, options, position, archiver, enJeu, RUES } from '../table.js';
import { NIVEAUX, decider, prenoms, arrondi } from '../robots.js';
import { conseiller, juger, commenterAdverse, ditReco } from '../coach.js';
import { hasard, evaluer, nomMain, cinq, pc } from '../noyau.js';
import { dessinerTable, riche } from '../cartes.js';
import { attendre, badge, pl, signes } from '../commun.js';

const DEPART = 1000, PALIERS = [[5, 10], [10, 20], [15, 30], [25, 50], [50, 100], [75, 150], [100, 200], [200, 400], [400, 800], [800, 1600]], DUREE = 8;
export function preparer(v) {
  const r = S.reg, radio = (n, x, t, c) => `<label><input type="radio" name="${n}" value="${x}" ${c ? 'checked' : ''}><span>${t}</span></label>`;
  v.innerHTML = `<header class="tete"><h1>Jouer une partie</h1><p>Les jetons sont fictifs.</p></header>
  ${S.encours ? `<section class="reprise"><p>Tu as une partie en cours : « ${NIVEAUX[S.encours.niv - 1].nom} », ${pl(S.encours.t.main, 'main jouée', 'mains jouées')}.</p><a class="btn fort" href="#partie">Reprendre</a></section>` : ''}
  <form id="prep"><fieldset><legend>Accompagnement</legend><div class="cartes">
    ${radio('mode', 'coach', '<b>Avec coach</b>Chaque décision est commentée. Tu peux demander des indices, et le coach t’arrête avant une erreur.', r.coach)}
    ${radio('mode', 'seul', '<b>En autonomie</b>Aucune aide pendant la main. Les commentaires t’attendent dans l’analyse.', !r.coach)}</div></fieldset>
  <fieldset><legend>Format</legend><div class="cartes">
    ${radio('format', 'libre', `<b>Partie libre</b>Blindes fixes 5/10, ${DEPART} jetons. Tu recommences avec un tapis neuf si tu perds tout.`, r.format === 'libre')}
    ${radio('format', 'tournoi', `<b>Mini-tournoi</b>Les blindes montent toutes les ${DUREE} mains. Le dernier qui a des jetons gagne.`, r.format === 'tournoi')}</div></fieldset>
  <fieldset><legend>Niveau des adversaires</legend><input id="niv" type="range" min="1" max="5" value="${r.niveau}" aria-describedby="nivt"><p id="nivt" class="nivt"></p></fieldset>
  <fieldset><legend>Joueurs à table, toi compris</legend><div class="segments">${[2, 3, 4, 5, 6].map(n => radio('nb', n, n, n === r.joueurs)).join('')}</div></fieldset>
  <button class="fort">Commencer la partie</button>${S.encours ? '<p class="note">La partie en cours sera remplacée.</p>' : ''}</form>`;
  const f = v.querySelector('form'), niv = v.querySelector('#niv'), t = v.querySelector('#nivt'), m = () => { const n = NIVEAUX[niv.value - 1]; t.innerHTML = `<b>${niv.value}. ${n.nom}</b> ${n.note}`; }; niv.oninput = m; m();
  f.onsubmit = e => {
    e.preventDefault(); const d = new FormData(f), nb = +d.get('nb'), nv = +niv.value; Object.assign(S.reg, { niveau: nv, joueurs: nb, format: d.get('format'), coach: d.get('mode') === 'coach', t: Date.now() });
    const noms = prenoms(nb - 1, hasard), tb = creer([{ nom: 'Toi', jetons: DEPART }, ...noms.map(nom => ({ nom, jetons: DEPART, niv: nv }))], { pb: 5, gb: 10, bouton: Math.floor(hasard() * nb) });
    S.encours = { id: Date.now(), niv: nv, format: S.reg.format, coach: S.reg.coach, t: tb, jg: [], net: 0, recaves: 0 }; garder(); location.hash = 'partie';
  };
}

export function partie(v) {
  const P = S.encours; if (!P) { location.hash = 'jouer'; return; }
  const t = P.t, tournoi = P.format === 'tournoi'; let vivant = true, tour = 0, conseil = null, aide = 0, attente = null, poses = 0, voir = false, presse = false, but = null;
  v.innerHTML = `<h1 class="sr">Partie de poker</h1><div class="plateau partie"><div class="zone"><div class="table"></div></div><div class="cote"><div class="bilan"></div><div id="act"></div><div class="info" aria-live="polite"></div>
    <details class="regl"><summary>Déroulé de la main</summary><ol class="journal"></ol></details><details class="regl"><summary>Réglages</summary>${[...(P.coach ? [['alerte', 'Me prévenir avant une erreur'], ['reperes', 'Afficher l’équité et le prix pendant la main']] : []), ['rapide', 'Adversaires rapides']].map(([k, x]) => `<label><input type="checkbox" id="r-${k}" ${S.reg[k] ? 'checked' : ''}>${x}</label>`).join('')}<button data-a="quitter">Terminer la partie</button></details></div></div>`;
  const $ = s => v.querySelector(s), info = $('.info'), act = $('#act'), moi = t.joueurs[0];

  function dessiner(o = {}) {
    dessinerTable($('.table'), t, { moi: 0, avant: poses, ...o }); poses = t.board.length;
    const b = tournoi ? `Blindes <b>${t.pb}/${t.gb}</b>, prochaine hausse dans ${pl(DUREE - (t.main - 1) % DUREE, 'main')}` : `Blindes <b>${t.pb}/${t.gb}</b>`;
    $('.bilan').innerHTML = `<span>Main <b>${t.main}</b></span><span>${b}</span>${tournoi ? `<span><b>${t.joueurs.filter(j => j.jetons || (j.actif && !t.fini)).length}</b> joueurs</span>` : `<span>Bilan <b>${signes(P.net)}</b></span>`}`;
    let r = -1; $('.journal').innerHTML = t.journal.map(e => `${e.rue !== r ? `<li class="rue">${RUES[r = e.rue]}</li>` : ''}<li>${phrase(e)}</li>`).join('') || '<li>Personne n’a encore parlé.</li>';
  }
  const phrase = e => { const m = e.j === 0, n = m ? 'Tu' : t.joueurs[e.j].nom, w = (a, b) => (m ? a : b); return `${n} ${e.type === 'coucher' ? w('te couches', 'se couche') : e.type === 'parole' ? w('fais', 'fait') + ' parole' : e.type === 'suivre' ? w('suis', 'suit') + ' ' + e.du : e.ouvre ? `${w('mises', 'mise')} ${e.a}` : `${w('relances', 'relance')} à ${e.a}`}${e.tapis ? ', à tapis' : ''}`; };

  function nouvelle() {
    if (tournoi) { const k = Math.min(PALIERS.length - 1, Math.floor(t.main / DUREE)); [t.pb, t.gb] = PALIERS[k]; } else for (const j of t.joueurs) if (!j.jetons) { j.jetons = DEPART; if (j === moi) P.recaves++; }
    distribuer(t); P.jg = []; P.range = false; poses = 0; voir = false; info.innerHTML = ''; act.innerHTML = ''; garder(); boucle();
  }
  async function boucle() {
    const k = ++tour; conseil = null; aide = 0; attente = null; but = null;
    while (vivant && k === tour) {
      if (t.fini) return finMain();
      if (t.tour === 0) { presse = false; dessiner(); return aMoi(); }
      dessiner(); if (moi.couche || !moi.jetons) act.innerHTML = moi.couche && !presse ? '<button class="fort" data-a="presser">Passer à la fin de la main</button>' : ''; else act.innerHTML = '<p class="pense">Tes adversaires jouent…</p>';
      if (!presse) await attendre(S.reg.rapide ? 260 : 950); if (!vivant || k !== tour) return;
      const d = decider(t, hasard, presse ? 250 : 700), e = agir(t, d.type, d.a); if (P.coach && !moi.couche) { const c = commenterAdverse(t, e); if (c) info.insertAdjacentHTML('beforeend', `<p class="ligne">${c}</p>`); } garder();
      if (presse) await attendre(0);
    }
  }
  function aMoi() {
    const o = options(t); conseil = conseiller(t); garder(); boutons(o);
    if (P.coach) { info.querySelector('.situation')?.remove(); info.insertAdjacentHTML('afterbegin', `<div class="com situation"><p class="t">${conseil.main}</p><p>${t.rue ? RUES[t.rue] : 'Tu es ' + (position(t, 0).nom === 'UTG' ? 'en début de parole (UTG)' : ({ bouton: 'au bouton', cutoff: 'au cutoff', hijack: 'au hijack', 'petite blinde': 'en petite blinde', 'grosse blinde': 'en grosse blinde', 'bouton et petite blinde': 'au bouton, en petite blinde' })[position(t, 0).nom])}. ${o.payer ? `${o.payer} à payer, pot de ${o.pot}.` : 'Rien à payer.'}</p>${S.reg.reperes ? chiffres() : ''}<div class="actions"><button data-a="indice">Indice</button></div><div class="aide"></div></div>`); }
  }
  const chiffres = () => `<div class="repere"><div><span>Équité estimée</span><i><b style="width:${conseil.eq * 100}%"></b></i><em>${pc(conseil.eq)}</em></div>${conseil.o.payer ? `<div class="prix"><span>Prix à battre</span><i><b style="width:${conseil.cote * 100}%"></b></i><em>${pc(conseil.cote)}</em></div>` : ''}</div>`;
  function boutons(o) {
    const deb = Math.max(o.min, Math.min(o.max, !t.rue && t.mise === t.gb ? arrondi(t.gb * 2.5, t.gb, o) : t.rue && !t.mise ? arrondi(o.pot * .5, t.gb, o) : o.min)); but ??= deb; but = Math.max(o.min, Math.min(o.max, but));
    const nom = t.mise ? 'Relancer à' : 'Miser', vise = f => arrondi(t.mise + f * (o.pot + o.payer), t.gb, o);
    act.innerHTML = `<div class="jouer3"><button data-a="coucher" ${o.parole ? 'disabled' : ''}>Se coucher</button><button data-a="suivre" class="${o.relance ? '' : 'deux'}">${o.parole ? 'Parole' : `Suivre<small>${o.payer}${o.payer === moi.jetons ? ', à tapis' : ''}</small>`}</button>${o.relance ? `<button class="fort" data-a="relancer">${nom}<small id="vise"></small></button>` : ''}</div>
      ${o.relance ? `<div class="dose">${[['Min.', o.min], ['½ pot', vise(.5)], ['⅔ pot', vise(.67)], ['Pot', vise(1)], ['Tapis', o.max]].map(([n, x]) => `<button data-v="${x}">${n}</button>`).join('')}<input type="range" min="${o.min}" max="${o.max}" step="1" value="${but}" aria-label="Montant"></div>` : ''}`;
    if (o.relance) { const i = act.querySelector('input'), m = () => { act.querySelector('#vise').textContent = but + (but === o.max ? ', à tapis' : ''); }; i.oninput = () => { but = arrondi(+i.value, t.gb, o); m(); }; m(); }
  }
  function jouer(type, sur) {
    if (!conseil || t.tour !== 0) return; const a = { type, a: but }, r = juger(conseil, a);
    if (P.coach && S.reg.alerte && r.q === 'erreur' && !sur) { attente = a; act.innerHTML = ''; info.innerHTML = `<div class="com mauvais"><p class="t">Attends, relis la situation</p>${r.points.map(p => `<p>${riche(p)}</p>`).join('')}<div class="actions"><button class="fort" data-a="revenir">Revoir ma décision</button><button data-a="maintenir">Maintenir</button></div></div>`; info.querySelector('button').focus({ preventScroll: true }); return; }
    P.jg.push({ k: t.journal.length, q: r.q, pts: r.points, eq: +conseil.eq.toFixed(3), cote: +conseil.cote.toFixed(3), aide }); const e = agir(t, type, a.a);
    info.innerHTML = P.coach ? `<div class="com"><p class="t">${phrase(e)} ${badge(r.q)}</p>${r.points.map(p => `<p>${riche(p)}</p>`).join('')}</div>` : ''; act.innerHTML = ''; garder(); boucle();
  }
  function indice() {
    const c = conseil, z = info.querySelector('.aide'); if (!z) return; aide++;
    const un = c.pre ? (c.avant ? 'Quelqu’un a relancé. Quelles mains joue-t-il ainsi ? La tienne est-elle souvent dominée ?' : c.pos.cle === 'gb' ? 'Tu peux voir le flop gratuitement. Ta main mérite-t-elle mieux ?' : `Combien de joueurs parlent encore après toi ? Ici : ${c.pos.reste}. Plus ils sont nombreux, plus il faut une bonne main.`) : c.o.payer ? 'Quelles mains adverses misent ainsi, et lesquelles bats-tu ? Compare ensuite avec le prix à payer.' : 'Si tu mises, quelles mains moins bonnes paieront ? Et si personne ne paie avec moins bien, à quoi sert la mise ?';
    z.innerHTML = `<p>${un}</p>${aide > 1 ? chiffres() + (c.outs ? `<p>${c.outs} cartes complètent une quinte ou une couleur.</p>` : '') : ''}${aide > 2 ? `<p>${c.raisons.join(' ')}</p><p><b>Conseil : ${ditReco(c.reco)}.</b></p>` : ''}`; if (aide > 2) info.querySelector('[data-a=indice]').remove(); else info.querySelector('[data-a=indice]').textContent = aide === 1 ? 'Voir les chiffres' : 'Voir le conseil';
  }
  function finMain() {
    const net = t.net[0], g = t.gagnants, d = P.jg;
    if (!P.range) { // enregistrement, une seule fois
      P.range = true; P.net += net; const mes = t.journal.filter(e => e.j === 0 && !e.rue);
      if (moi.main.length) { S.st.n++; if (mes.some(e => ['suivre', 'relancer'].includes(e.type))) S.st.vp++; if (mes.some(e => e.type === 'relancer')) S.st.pf++; S.st.t = Date.now(); if (mes.length) { S.mains.unshift({ id: Date.now(), ...archiver(t, 0), jg: d, niv: P.niv, f: P.format }); S.mains = S.mains.slice(0, 60); } activite(1); }
      garder();
    }
    const vus = t.abattage || voir ? t.joueurs.map((j, i) => i).filter(i => t.joueurs[i].actif && (voir || !t.joueurs[i].couche)) : [], note = i => evaluer([...t.joueurs[i].main, ...t.board]);
    dessiner({ vus, x: t.abattage ? cinq([...t.joueurs[g[0]].main, ...t.board]) : [], etat: t.abattage ? nomMain(note(g[0])) : '' });
    const qui = l => l.map(i => (i ? t.joueurs[i].nom : 'toi')).join(' et '), res = t.abattage ? (g.length > 1 ? `Pot partagé ou réparti entre ${qui(g)}.` : g[0] ? `${t.joueurs[g[0]].nom} gagne avec : ${nomMain(note(g[0])).toLowerCase()}.` : `Tu gagnes avec : ${nomMain(note(0)).toLowerCase()}.`) : g[0] ? `${t.joueurs[g[0]].nom} gagne : tout le monde s’est couché.` : 'Tu gagnes : tout le monde s’est couché.';
    const mal = d.filter(x => ['erreur', 'imprecis'].includes(x.q)).length, morale = !P.coach || !d.length ? '' : net < 0 && !mal && Math.abs(net) > 3 * t.gb ? 'Tu perds cette main en ayant bien décidé : c’est le hasard, garde la même stratégie.' : net > 0 && mal ? 'Tu gagnes, mais une décision était discutable : le résultat ne la rend pas meilleure.' : '';
    const seul = tournoi && (t.joueurs.filter(j => j.jetons).length === 1 || !moi.jetons), rg = 1 + t.joueurs.filter((j, i) => i && j.jetons).length;
    info.querySelector('.resultat')?.remove(); info.querySelector('.situation')?.remove();
    info.insertAdjacentHTML('afterbegin', `<div class="com ${net >= 0 ? 'bon' : 'moyen'} resultat"><p class="t">${res} ${net ? `<span class="san">${signes(net)}</span>` : ''}</p>${t.abattage && !moi.couche && g[0] ? `<p>Toi : ${nomMain(note(0)).toLowerCase()}.${nomMain(note(0)) === nomMain(note(g[0])) ? ' Même combinaison : les cartes d’appoint départagent.' : ''}</p>` : ''}${morale ? `<p>${morale}</p>` : ''}${seul ? `<p class="t">${moi.jetons ? 'Tu remportes le tournoi.' : `Tu termines ${rg}ᵉ sur ${t.joueurs.length}.`}</p>` : !moi.jetons ? '<p>Tu n’as plus de jetons : tu repars avec un tapis neuf.</p>' : ''}</div>`);
    act.innerHTML = `<div class="actions">${seul ? '<button class="fort" data-a="clore">Terminer</button>' : '<button class="fort" data-a="suivante">Main suivante</button>'}${d.length ? `<a class="btn" href="#main-${S.mains[0]?.id}">Revoir la main</a>` : ''}${!voir && enJeu(t).length < t.joueurs.filter(j => j.actif).length ? '<button data-a="cartes">Voir toutes les cartes</button>' : ''}</div>`;
    if (seul && !P.clos) { P.clos = true; S.tournois[P.id] = { r: moi.jetons ? 1 : rg, n: t.joueurs.length, niv: P.niv, t: Date.now() }; activite(10); garder(); }
  }
  const quitter = () => { S.encours = null; garder(); location.hash = 'analyse'; };
  v.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
    if (b.dataset.v) { but = +b.dataset.v; act.querySelector('input').value = but; act.querySelector('#vise').textContent = but + (but === options(t).max ? ', à tapis' : ''); }
    else if (['coucher', 'suivre', 'relancer'].includes(a)) jouer(a);
    else if (a === 'revenir') { attente = null; info.innerHTML = ''; aMoi(); } else if (a === 'maintenir') jouer(attente.type, true);
    else if (a === 'indice') indice(); else if (a === 'presser') { presse = true; act.innerHTML = ''; boucle(); } else if (a === 'suivante') nouvelle();
    else if (a === 'cartes') { voir = true; finMain(); } else if (a === 'clore') quitter();
    else if (a === 'quitter') { if (b.dataset.sur) quitter(); else { b.dataset.sur = 1; b.textContent = 'Confirmer : terminer la partie'; } }
  };
  v.onchange = e => { const k = e.target.id?.slice(2); if (e.target.type === 'checkbox' && k in S.reg) { S.reg[k] = e.target.checked; S.reg.t = Date.now(); garder(); if (k === 'reperes' && t.tour === 0 && !attente) aMoi(); } };
  if (!t.main) nouvelle(); else { poses = t.board.length; boucle(); }
  return () => { vivant = false; tour++; };
}
