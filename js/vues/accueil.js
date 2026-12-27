import { S, garder, dues, jour, importer, effacer, synchro } from '../etat.js';
import { NOTATION, pc } from '../noyau.js';
import { question, noter, pl } from '../commun.js';
import { prochaine } from './apprendre.js';
import { TYPES, generer } from '../exercices.js';
import { LECONS } from '../donnees/lecons.js';
import { VALEUR } from '../coach.js';

export function reglages() { NOTATION.fr = !!S.reg.fr; document.documentElement.classList.toggle('q4', !!S.reg.q4); }
const serie = () => { let n = 0, d = S.jours[jour()] ? 0 : -1; while (S.jours[jour(d)]) { n++; d--; } return n; };

export function accueil(v) {
  const l = prochaine(), d = dues().length, neuf = !Object.keys(S.lecons).length && !S.mains.length, g = [...jour()].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), T = neuf ? ['lire', 'gagnant'] : Object.keys(TYPES), e = generer(T[g % T.length], g % 1e6);
  const etapes = [
    l && { h: 'lecon-' + l.id, t: neuf ? 'Commencer la première leçon' : 'Continuer les leçons', s: l.nom },
    d && { h: 'revisions', t: 'Faire les révisions du jour', s: pl(d, 'exercice') + ' à revoir' },
    S.encours ? { h: 'partie', t: 'Reprendre la partie', s: pl(S.encours.t.main, 'main jouée', 'mains jouées') } : { h: 'jouer', t: 'Jouer avec le coach', s: 'Chaque décision est expliquée' },
    !d && { h: 'entrainement', t: 'S’entraîner', s: 'Outs, cotes, mains de départ, bluffs' },
  ].filter(Boolean);
  v.innerHTML = `<h1 class="enseigne"><img src="icones/logo-160.png" alt="" width="64" height="64">LeSacA Poker</h1><p class="chapo">Apprends le Texas Hold’em avec des jetons fictifs, sans argent réel.</p><div class="plateau accueil"><div class="zone"></div><div class="cote">
    <h2>Exercice du jour</h2><p class="consigne">${e.q}</p><div class="info" aria-live="polite"></div>
    <h2>Ta séance</h2><ol class="etapes">${etapes.map(x => `<li><a href="#${x.h}"><b>${x.t}</b><span>${x.s}</span></a></li>`).join('')}</ol>${neuf ? '<p class="note">Tu connais déjà les règles ? Commence par <a href="#lecon-mains-depart">Choisir ses mains de départ</a>.</p>' : ''}
    <p class="note"><a href="#progres">Mes progrès et réglages</a></p></div></div>`;
  question(v.querySelector('.zone'), v.querySelector('.info'), e, ok => noter(e, ok));
  if (!v.querySelector('.zone').innerHTML) v.querySelector('.zone').innerHTML = '<div class="scene"><img src="icones/logo-160.png" alt="" width="160" height="160"></div>';
}

export function progres(v) {
  const L = LECONS.filter(l => S.lecons[l.id]).length, st = S.st, s = serie(), jrs = [...Array(28)].map((_, i) => [jour(i - 27), S.jours[jour(i - 27)] || 0]);
  const barre = (n, t, x) => `<div class="lb"><span>${t}</span><i><b style="width:${x ? n / x * 100 : 0}%"></b></i><em>${n} / ${x}</em></div>`;
  const rec = S.mains.filter(m => m.jg.length).slice(0, 60), j = rec.flatMap(m => m.jg), q = j.length ? j.reduce((a, x) => a + VALEUR[x.q], 0) / j.length : 0, tn = Object.values(S.tournois);
  const ex = Object.entries(TYPES).filter(([k]) => S.ex[k]).sort((a, b) => S.ex[a[0]].ok / S.ex[a[0]].n - S.ex[b[0]].ok / S.ex[b[0]].n);
  const style = st.n < 30 ? `Encore ${pl(30 - st.n, 'main')} avant de pouvoir décrire ton style.` : st.vp / st.n > .4 ? 'Tu joues beaucoup de mains. Sois plus exigeant, surtout en début de parole.' : st.vp / st.n < .14 ? 'Tu joues très peu de mains. Ouvre davantage au cutoff et au bouton.' : st.pf / Math.max(1, st.vp) < .5 ? 'Tu choisis bien tes mains, mais tu paies plus que tu ne relances. Entre plutôt en relançant.' : 'Tu choisis tes mains et tu entres en relançant : c’est la bonne base.';
  v.innerHTML = `<header class="tete"><h1>Mes progrès</h1><p>${s > 1 ? `${s} jours d’affilée.` : s ? 'Séance du jour faite.' : 'Une petite séance aujourd’hui ?'}</p></header>
  <section><h2>Quatre dernières semaines</h2><div class="jours" role="img" aria-label="Activité des 28 derniers jours">${jrs.map(([d, n]) => `<i class="n${n > 25 ? 3 : n > 8 ? 2 : n ? 1 : 0}" title="${new Date(d + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} : ${n ? 'actif' : 'repos'}"></i>`).join('')}</div></section>
  <section><h2>Parcours</h2>${barre(L, 'Leçons', LECONS.length)}${ex.map(([k, t]) => barre(S.ex[k].ok, t.nom, S.ex[k].n)).join('')}${ex.length ? '<p class="note">Exercices rangés du plus fragile au plus sûr.</p>' : ''}</section>
  <section><h2>Ton jeu</h2>${st.n ? `<div class="chiffres"><div><b>${st.n}</b><span>mains jouées</span></div><div><b>${pc(st.vp / st.n)}</b><span>VPIP, mains jouées volontairement</span></div><div><b>${pc(st.pf / st.n)}</b><span>PFR, mains relancées préflop</span></div><div><b>${j.length ? pc(q) : '–'}</b><span>qualité des décisions récentes</span></div></div><p>${style}</p><p class="note">Le style se lit pour des tables de quatre à six joueurs ; en duel, on joue normalement beaucoup plus de mains. La qualité est la moyenne des jugements du coach (bien joué 1, défendable 0,8, imprécis 0,4, erreur 0) : regarde la tendance.</p>` : '<p>Joue quelques mains pour voir apparaître ton style.</p>'}${tn.length ? `<p>Tournois terminés : ${tn.length}, dont ${tn.filter(x => x.r === 1).length} gagnés.</p>` : ''}</section>
  <section class="regl"><h2>Réglages</h2>${[['fr', 'Afficher les figures en français (V, D, R au lieu de J, Q, K)'], ['q4', 'Quatre couleurs : carreaux en bleu, trèfles en vert'], ['alerte', 'Me prévenir avant une erreur'], ['reperes', 'Afficher l’équité et le prix pendant la main'], ['rapide', 'Adversaires rapides']].map(([k, t]) => `<label><input type="checkbox" id="r-${k}" ${S.reg[k] ? 'checked' : ''}>${t}</label>`).join('')}</section>
  <section><h2>Sauvegarde</h2><p>${synchro === 'compte' ? 'Ta progression est liée à ton compte Claude : tu la retrouves sur tes autres appareils.' : 'Ta progression est enregistrée sur cet appareil. Pour la transférer, copie-la ici puis colle-la sur l’autre appareil.'}</p>
    <div class="actions"><button data-a="copier">Copier ma progression</button><button data-a="coller">Importer</button><button data-a="effacer">Tout effacer</button></div><textarea id="sauv" rows="4" hidden aria-label="Progression à copier ou à coller"></textarea><p id="msg" role="status"></p></section>
  <section class="apropos"><h2>D’où viennent les conseils</h2><p>Les combinaisons, les outs et les cotes sont calculés exactement. L’équité affichée par le coach est une <b>estimation</b> : il simule quelques milliers de fins de main contre un éventail que l’application suppose à partir des actions adverses. Il ne regarde jamais les cartes cachées.</p>
    <p>Les repères de mains de départ sont une simplification propre à l’application, pour 100 grosses blindes. Leur largeur suit l’ordre de grandeur des tableaux publiés, qui varient d’une source à l’autre (<a href="https://www.pokerstrategy.com/strategy/bss/no-limit-6-max-preflop-ranges/">exemple chez PokerStrategy</a>). Ce n’est pas la sortie d’un solveur, et les seuils entre « imprécis » et « erreur » sont un choix de l’application.</p>
    <p>Un programme qui suit le coach à la lettre gagne nettement contre les niveaux 1 et 2. Contre les niveaux 3 à 5, le test (5 000 mains par niveau) ne permet pas de conclure. Le coach enseigne donc des bases solides, pas un jeu parfait.</p>
    <p>Les règles suivent l’usage des tournois : relance minimale, tapis incomplet qui ne rouvre pas les enchères, jeton impair au premier joueur à gauche du bouton (<a href="https://www.pokertda.com/view-poker-tda-rules/">règles TDA</a>). Une simplification : le bouton passe toujours au joueur suivant encore en jeu.</p>
    <p>Jetons fictifs, sans achat ni gain. Si le jeu d’argent pose problème, à toi ou à un proche : <a href="https://www.joueurs-info-service.fr">Joueurs Info Service</a>, 09 74 75 13 13, de 8 h à 2 h, appel anonyme et non surtaxé.</p>
    <p><a href="#licences">Licences</a>. <a href="https://github.com/julienlesacapro-hub/LeSacA_Poker">Code de l’application</a>.</p></section>`;
  const z = v.querySelector('#sauv'), msg = v.querySelector('#msg');
  v.onchange = e => { const k = e.target.id?.slice(2); if (e.target.type === 'checkbox' && k in S.reg) { S.reg[k] = e.target.checked; S.reg.t = Date.now(); garder(); reglages(); } };
  v.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
    if (a === 'copier') { z.hidden = false; z.value = JSON.stringify(S); z.select(); try { await navigator.clipboard.writeText(z.value); msg.textContent = 'Copié.'; } catch { msg.textContent = 'Sélectionne le texte et copie-le.'; } }
    if (a === 'coller') { if (z.hidden || !z.dataset.i) { z.hidden = false; z.value = ''; z.dataset.i = 1; z.focus(); msg.textContent = 'Colle ta progression, puis appuie de nouveau sur Importer.'; } else { try { importer(z.value); } catch { msg.textContent = 'Ce texte n’est pas une progression valide.'; } } }
    if (a === 'effacer') { if (b.dataset.sur) effacer(); else { b.dataset.sur = 1; b.textContent = 'Confirmer : tout effacer'; } }
  };
}
