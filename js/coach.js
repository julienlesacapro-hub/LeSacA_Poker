// Coach : évalue une décision avec ce que le joueur pouvait savoir au moment de la prendre.
// Il n'utilise jamais les cartes cachées des adversaires.
import { famille, nomFamille, equite, outsTirage, decrire, texture, pc, evaluer, categorie } from './noyau.js';
import { FORCES } from './donnees/forces.js';
import { OUVRIR, DEFENDRE, SURRELANCE } from './donnees/eventails.js';
import { options, position, enPosition } from './table.js';
import { lireJoueur } from './lecture.js';
import { arrondi } from './robots.js';

export const QUALITE = { bon: ['Bien joué', 'bon'], correct: ['Défendable', 'bon'], imprecis: ['Imprécis', 'moyen'], erreur: ['Erreur', 'mauvais'] };
export const VALEUR = { bon: 1, correct: .8, imprecis: .4, erreur: 0 };
const PLUS = { utg: 'hijack', hijack: 'cutoff', cutoff: 'bouton', bouton: 'duel', pb: 'bouton', duel: 'duel' }, MOINS = { duel: 'bouton', bouton: 'cutoff', cutoff: 'hijack', hijack: 'utg', pb: 'cutoff', utg: null };
const NOMRECO = { coucher: 'te coucher', suivre: 'suivre', parole: 'faire parole', relancer: 'relancer', miser: 'miser' };
export const ditReco = r => `${NOMRECO[r.nom]}${r.a ? (r.tapis ? ' à tapis' : r.nom === 'miser' ? ` environ ${r.a}` : ` à environ ${r.a}`) : ''}`;

/** Analyse la situation du joueur dont c'est le tour. */
export function conseiller(t, sims = 3000) {
  const i = t.tour, j = t.joueurs[i], o = options(t, i), pos = position(t, i), f = famille(...j.main);
  const adv = t.joueurs.map((k, x) => x).filter(x => x !== i && t.joueurs[x].actif && !t.joueurs[x].couche);
  const eq = equite(j.main, t.board, adv.map(x => lireJoueur(t, x, j.main)), { n: sims }).eq;
  const cote = o.payer ? o.payer / (o.pot + o.payer) : 0, outs = outsTirage(j.main, t.board).length;
  const c = { i, o, pos, f, adv: adv.length, eq, cote, outs, rue: t.rue, gb: t.gb, stack: j.jetons, enPos: enPosition(t, i), main: decrire(j.main, t.board), tex: t.rue ? texture(t.board) : null, raisons: [] };
  const R = (nom, a) => { if (nom === 'relancer' && !o.relance) nom = o.payer ? 'suivre' : 'parole'; const r = { nom: nom === 'relancer' && t.mise === 0 ? 'miser' : nom === 'suivre' && !o.payer ? 'parole' : nom, type: { relancer: 'relancer', suivre: 'suivre', parole: 'suivre', coucher: 'coucher' }[nom] }; if (nom === 'relancer') { r.a = arrondi(a, t.gb, o); r.tapis = r.a === o.max; } return r; };
  if (!t.rue) preflop(t, c, R); else apres(t, c, R);
  return c;
}
function preflop(t, c, R) {
  const { f, pos, o, gb } = c, av = t.journal.filter(e => e.type === 'relancer'), limp = t.journal.filter(e => e.type === 'suivre').length, nom = nomFamille(f), prof = (c.stack + t.joueurs[c.i].mise) / gb, dis = x => c.raisons.push(x);
  c.pre = true; c.avant = av.length;
  const engage = av.length && (o.payer >= c.stack * .3 || t.mise >= prof * gb * .35);
  if (engage) {
    c.type = 'prix'; dis(`Payer engage une grande partie de tes jetons : compare simplement ton équité (${pc(c.eq)}) au prix demandé (${pc(c.cote)}).`);
    c.reco = c.eq >= c.cote ? (c.eq > .6 ? R('relancer', o.max) : R('suivre')) : R('coucher'); return;
  }
  if (!av.length) {
    if (pos.cle === 'gb') { c.type = 'gb'; const fort = FORCES[f][2] <= .16; dis(fort ? `${nom} domine la plupart des mains qui ont juste payé : fais grossir le pot.` : 'Voir le flop est gratuit : garde le pot petit et décide ensuite.'); c.reco = fort ? R('relancer', gb * (3.5 + limp)) : R('parole'); return; }
    const cle = limp ? (pos.reste > 3 ? 'utg' : pos.cle === 'pb' ? 'hijack' : pos.cle === 'duel' ? 'duel' : 'cutoff') : pos.cle, set = OUVRIR[cle]; c.type = 'ouvrir'; c.cle = cle; c.dans = set.has(f);
    c.limite = c.dans ? !(MOINS[cle] && OUVRIR[MOINS[cle]].has(f)) : OUVRIR[PLUS[cle]].has(f) && cle !== 'duel';
    const qui = pos.reste === 1 ? 'un seul joueur parle encore après toi' : `${pos.reste} joueurs parlent encore après toi`;
    if (prof <= 10 && c.dans) { dis(`Avec ${Math.round(prof)} grosses blindes, une relance t’engage déjà : mieux vaut partir à tapis et profiter des couchés adverses.`); c.reco = R('relancer', o.max); return; }
    dis(c.dans ? `${nom} fait partie des mains à jouer à cette place : ${qui}.` : `${nom} est trop faible à cette place : ${qui}, et ${pos.reste > 2 || pos.cle === 'pb' ? 'tu risques de jouer la suite sans la position' : 'tu serais souvent dominé quand on te paie'}.`);
    c.reco = c.dans ? R('relancer', limp ? gb * (3 + limp) : gb * 2.5) : R('coucher'); return;
  }
  const moiRel = av.some(e => e.j === c.i);
  if (av.length === 1) {
    const p0 = position(t, av[0].j), tot = p0.reste >= 3, d = pos.cle === 'gb' ? DEFENDRE.gb : tot ? DEFENDRE.tot : DEFENDRE.tard, cher = t.mise > gb * 5; c.type = 'defendre';
    const s = d.sur.has(f), p = d.suivre.has(f) || (t.joueurs.filter(j => j.actif).length === 2 && FORCES[f][2] < .5 && !cher); c.limite = !s && !p ? DEFENDRE.gb.suivre.has(f) || FORCES[f][2] < .2 : p && FORCES[f][2] > .25;
    dis(tot ? 'Le relanceur parle tôt : il annonce en général une main solide.' : 'Le relanceur est en fin de parole : il ouvre beaucoup de mains.');
    if (s) { dis(`${nom} est assez fort pour sur-relancer.`); c.reco = R('relancer', t.mise * (c.enPos ? 3 : 4)); } else if (p && (!cher || FORCES[f][2] < .1)) { dis(`${nom} se joue bien après le flop à ce prix${pos.cle === 'gb' ? ', et ta grosse blinde est déjà dans le pot' : ''}.`); c.reco = R('suivre'); } else { dis(`${nom} serait trop souvent dominé${cher ? ', surtout à ce prix' : ''}.`); c.reco = R('coucher'); }
    return;
  }
  c.type = 'defendre'; const s = SURRELANCE.sur.has(f), p = SURRELANCE.suivre.has(f) && t.mise <= gb * 14; c.limite = p || FORCES[f][2] < .06;
  dis(moiRel ? 'On t’a sur-relancé : l’éventail adverse se resserre sur les très bonnes mains.' : 'Deux joueurs ont déjà relancé : il faut une main de premier choix.');
  c.reco = s ? R('relancer', t.mise * 2.4) : p ? R('suivre') : R('coucher');
}
export const seuilFort = n => (n === 1 ? .62 : n === 2 ? .52 : .45);
function apres(t, c, R) {
  const { o, eq, cote, outs, tex, adv } = c, dis = x => c.raisons.push(x), fort = seuilFort(adv), pot = o.pot; c.type = 'apres'; c.fort = fort;
  const plus = t.rue < 3 && c.stack > o.payer * 3 ? (outs >= 8 ? .06 : outs >= 4 ? .02 : 0) : 0; c.implicite = plus;
  if (tex.couleur >= 3 && t.board.length) dis(`Trois cartes de la même couleur sont au tableau : une couleur est possible.`); else if (tex.lie >= 4) dis('Quatre cartes se suivent presque : une quinte est facile à avoir.'); else if (tex.paire) { const k = categorie(evaluer(t.board)); dis(k === 7 ? 'Le carré est au tableau : seule la carte la plus haute départage.' : k === 3 || k === 6 ? 'Un brelan est au tableau : la moindre paire donne un full.' : 'Le tableau est doublé : un brelan ou un full est possible.'); }
  if (outs) dis(`Tu as ${outs} cartes qui complètent une quinte ou une couleur, soit environ ${pc(outs / (50 - t.board.length))} de chances ${t.rue === 1 ? 'au turn' : 'à la rivière'}${t.rue === 1 ? ` et ${pc(1 - (47 - outs) * (46 - outs) / (47 * 46))} en deux cartes` : ''}.`);
  if (o.parole) {
    const mienne = t.journal.filter(x => !x.rue && x.type === 'relancer').at(-1)?.j === c.i;
    if (eq >= fort) { dis(`Tu es devant assez souvent (${pc(eq)}) : mise pour que des mains moins bonnes te paient.`); c.reco = R('relancer', pot * (tex.humide ? .67 : .5)); c.but = 'valeur'; } else if (outs >= 8 && t.rue < 3 && adv <= 2) { dis('Miser ton tirage te donne deux façons de gagner : l’adversaire se couche, ou tu touches.'); c.reco = R('relancer', pot * .6); c.but = 'semi'; } else if (mienne && t.rue === 1 && adv === 1 && !tex.humide && eq < .55) { dis('Tu as relancé avant le flop et ce tableau aide rarement l’adversaire : une petite mise suffit souvent.'); c.reco = R('relancer', pot * .33); c.but = 'cbet'; } else { dis(eq > .4 ? 'Ta main vaut quelque chose, mais peu de mains moins bonnes paieraient une mise : garde le pot petit.' : 'Ta main est trop faible pour miser et la carte suivante est gratuite.'); c.reco = R('parole'); }
    return;
  }
  dis(`Il faut payer ${o.payer} pour un pot de ${o.pot} : tu dois gagner plus de ${pc(cote)} du temps. Ton équité estimée est de ${pc(eq)}${plus ? ', et ton tirage peut encore te rapporter des mises s’il rentre' : ''}.`);
  if (eq >= fort + .14 && o.relance) c.reco = R('relancer', t.mise * 2.8 + (pot - t.mise) * .3); else c.reco = eq + plus >= cote ? R('suivre') : R('coucher');
}

/** Juge une action { type, a } au regard du conseil. */
export function juger(c, act) {
  const { o, eq, cote, reco } = c, points = [], dit = (q, ...p) => ({ q, points: [...p, ...points] });
  const type = act.type === 'coucher' && !o.parole ? 'coucher' : act.type === 'relancer' && o.relance ? 'relancer' : 'suivre', a = act.a || 0, tapis = type === 'relancer' && a >= o.max;
  const r = c.raisons, mieux = `Mieux : ${ditReco(reco)}.`, meme = reco.type === type;
  if (c.pre) {
    if (c.type === 'prix') {
      const d = eq - cote; if (type === 'coucher') return d > .12 ? dit('erreur', ...r, mieux) : d > .04 ? dit('imprecis', ...r, mieux) : dit(d > 0 ? 'correct' : 'bon', ...r);
      return d >= 0 ? dit('bon', ...r) : d > -.05 ? dit('correct', ...r) : dit(d > -.12 ? 'imprecis' : 'erreur', ...r, mieux);
    }
    if (meme) {
      if (type === 'relancer' && !reco.tapis) {
        if (a > reco.a * 2.2) return dit(tapis && c.stack > 25 * c.gb ? 'erreur' : 'imprecis', ...r, `Relancer est la bonne idée, mais pas si cher : à ce prix, seules les meilleures mains te paieront. Vise environ ${reco.a}.`);
        if (a < reco.a * .7) return dit('correct', ...r, `Relance un peu plus, vers ${reco.a} : une relance trop petite offre un bon prix aux adversaires.`);
      }
      return dit('bon', ...r);
    }
    if (c.type === 'gb') return type === 'relancer' ? dit(FORCES[c.f][2] < .35 && a <= c.gb * 6 ? 'correct' : 'imprecis', ...r) : dit('imprecis', ...r, mieux);
    if (c.type === 'ouvrir') {
      if (c.dans) return type === 'coucher' ? dit(c.limite ? 'imprecis' : 'erreur', ...r, mieux) : dit('imprecis', 'Payer sans relancer laisse la grosse blinde voir le flop gratuitement et te prive d’une chance de gagner tout de suite.', mieux);
      if (type === 'relancer') return dit(c.limite && !tapis ? 'correct' : FORCES[c.f][2] < .55 && a <= c.gb * 5 ? 'imprecis' : 'erreur', ...r, c.limite && !tapis ? 'C’est une main limite : la jouer de temps en temps reste raisonnable.' : mieux);
      return dit(c.limite && c.pos.cle === 'pb' ? 'correct' : c.limite || c.o.payer <= c.gb / 2 ? 'imprecis' : 'erreur', ...r, mieux);
    }
    if (type === 'coucher') return dit(c.limite && reco.type === 'suivre' ? 'correct' : reco.type === 'suivre' ? 'imprecis' : 'erreur', ...r, mieux);
    if (type === 'suivre') return reco.type === 'relancer' ? dit('correct', ...r, 'Suivre cache ta force, mais sur-relancer fait grossir le pot avec la meilleure main.') : dit(c.limite || o.payer <= c.gb ? 'imprecis' : 'erreur', ...r, mieux);
    return reco.type === 'suivre' ? dit(FORCES[c.f][2] < .1 && !tapis ? 'correct' : 'imprecis', ...r, 'Cette main préfère voir un flop : sur-relancer fait fuir les mains que tu bats.') : dit(tapis || !c.limite ? 'erreur' : 'imprecis', ...r, mieux);
  }
  const mise = type === 'relancer' ? a - (c.o.max - c.stack) : 0, rapport = mise / o.pot, bon = eq >= c.fort;
  if (o.parole) {
    if (type === 'suivre') return c.but === 'valeur' ? dit(eq > .8 && c.rue === 3 ? 'erreur' : eq > .72 ? 'imprecis' : 'correct', ...r, `Faire parole laisse de l’argent fictif de côté. ${mieux}`) : dit('bon', ...r);
    if (bon) return rapport > 1.6 && !(c.stack < o.pot * 2) ? dit('imprecis', ...r, `Bonne idée, montant trop gros : seules les mains qui te battent paieront. Vise environ ${reco.a}.`) : rapport < .24 && !tapis ? dit('correct', ...r, `Tu peux miser davantage, vers ${reco.a}.`) : dit('bon', ...r);
    if (c.but) return rapport <= 1.1 ? dit('bon', ...r) : dit('imprecis', ...r, `Garde un montant raisonnable, vers ${reco.a} : tu risques trop pour gagner ce pot.`);
    const faut = `Un bluff de cette taille doit faire coucher tout le monde ${pc(mise / (mise + o.pot))} du temps pour être rentable.`;
    if (eq > .42 && c.adv === 1) return dit(c.rue === 3 || rapport > .8 ? 'imprecis' : 'correct', ...r, 'Ta main est moyenne : en misant, tu fais fuir les mains que tu bats et tu te fais payer par les meilleures.');
    return dit(c.adv > 1 || rapport > 1.2 ? 'erreur' : 'imprecis', ...r, faut, c.adv > 1 ? 'Contre plusieurs joueurs, il y a presque toujours quelqu’un pour payer.' : 'Choisis plutôt un tirage pour bluffer.');
  }
  const d = eq + c.implicite - cote;
  if (type === 'coucher') return d > .12 || eq >= c.fort + .14 ? dit('erreur', ...r, mieux) : d > .04 ? dit('imprecis', ...r, mieux) : dit(d > 0 ? 'correct' : 'bon', ...r);
  if (type === 'suivre') return d >= 0 ? (reco.type === 'relancer' ? dit(eq > .85 && c.rue === 3 ? 'imprecis' : 'correct', ...r, `Relancer rapporterait plus avec une main aussi forte. ${mieux}`) : dit('bon', ...r)) : dit(d > -.05 ? 'correct' : d > -.12 ? 'imprecis' : 'erreur', ...r, mieux);
  if (bon) return dit(eq >= c.fort + .14 ? 'bon' : 'correct', ...r, ...(eq < c.fort + .14 ? ['Suivre était aussi une bonne option : une relance fait surtout payer des mains fortes.'] : []));
  if (c.outs >= 8 && c.rue < 3 && c.adv === 1) return dit('correct', ...r, 'Relancer un gros tirage est un semi-bluff : ça marche mieux contre un adversaire capable de se coucher.');
  return dit(tapis && c.stack > o.pot || c.adv > 1 ? 'erreur' : 'imprecis', ...r, d >= 0 ? 'Ta main peut suivre, mais la relancer la transforme en bluff.' : 'C’est un bluff sans carte de secours.', mieux);
}
/** Traduit l'action d'un adversaire en éventail, pour l'élève. */
export function commenterAdverse(t, e) {
  if (e.type !== 'relancer') return '';
  const nom = t.joueurs[e.j].nom;
  if (!e.rue) { const n = t.journal.filter(x => !x.rue && x.type === 'relancer').findIndex(x => x === e); return n ? `${nom} sur-relance : en général, une des meilleures mains.` : `${nom} relance (${position(t, e.j).nom}).`; }
  const p = e.a / (e.pot || 1); return e.ouvre ? `${nom} mise ${e.a}, soit ${pc(p)} du pot.${p > .9 ? ' Une mise aussi grosse annonce souvent une main très forte ou un bluff.' : ''}` : `${nom} relance après le flop : souvent deux paires ou mieux, parfois un tirage.`;
}
