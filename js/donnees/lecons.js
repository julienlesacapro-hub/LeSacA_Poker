// Leçons. Étapes :
//  { t, … }                  explication
//  { q, choix, r, e, … }     question à choix ; r = indice de la réponse, e = explication
//  { q, sel, e, … }          toucher des cartes ; sel = cartes attendues
//  { ex, g }                 exercice généré (js/exercices.js) de type `ex` avec la graine g
// Décor : m = ta main, v = main adverse, b = tableau, x = cartes mises en avant, grille = repère préflop, places = schéma des positions.
// k = affirmations contrôlées par les tests : cat (combinaison de m+b), gagne (0 toi, 1 lui, 2 partage), outs (contre v), tir (outs de tirage), eq (équité de m contre v en %).
// Dans les textes : **gras**, [As Kd] = cartes dessinées, {AKs} = famille de mains.
export const CHAPITRES = [
{ id: 'regles', nom: 'Les règles', niv: 'Débutant', lecons: [
  { id: 'but', nom: 'Le but du jeu', e: [
    { t: 'Au **Texas Hold’em**, chaque joueur reçoit deux cartes cachées. Cinq cartes communes sont ensuite posées au milieu : le **tableau**. Tu formes la meilleure main de cinq cartes en piochant librement parmi ces sept cartes.', m: 'As Kd', b: 'Ks 9h 4c 9d 2s' },
    { t: 'À chaque tour, les joueurs misent des jetons dans le **pot**. On gagne le pot de deux façons : en montrant la meilleure main à la fin, ou en misant de sorte que tous les autres abandonnent.' },
    { t: 'Ici, les jetons sont fictifs : ils ne s’achètent pas et ne valent rien. Ils servent à compter. Ton objectif n’est pas de gagner chaque main, mais de prendre **de bonnes décisions** ; le hasard se compense sur un grand nombre de mains.' },
    { q: 'Tout le monde s’est couché sauf toi, et tu n’as aucune combinaison. Que se passe-t-il ?', choix: ['Tu gagnes le pot', 'Le pot est remis en jeu', 'Tu dois montrer tes cartes'], r: 0, e: 'Le dernier joueur en lice prend le pot, quelles que soient ses cartes, et il n’a pas à les montrer.' } ] },
  { id: 'combinaisons', nom: 'Les combinaisons, de la plus faible à la plus forte', e: [
    { t: 'Sur les cartes, **J** est le valet, **Q** la dame et **K** le roi : c’est la notation des salles de jeu en ligne. Si tu préfères V, D et R, change-la dans Mes progrès.', b: 'Js Qh Kd Ac' },
    { t: '**Carte haute** : rien d’assemblé, seule compte la carte la plus élevée. L’as est la plus forte, le 2 la plus faible. Les couleurs (pique, cœur, carreau, trèfle) ont toutes la même valeur.', m: 'Ah Js', b: '9d 6c 3s', k: { cat: 0 } },
    { t: '**Paire** : deux cartes de même rang. Puis **deux paires**, comme ici : les rois et les 9.', m: 'Kh 9s', b: 'Kd 9c 4s', x: 'Kh Kd 9s 9c', k: { cat: 2 } },
    { t: '**Brelan** : trois cartes de même rang.', m: '7h 7s', b: '7d Qc 2s', x: '7h 7s 7d', k: { cat: 3 } },
    { t: '**Quinte** : cinq cartes qui se suivent, de couleurs quelconques. L’as peut finir une quinte (10, valet, dame, roi, as) ou la commencer (as, 2, 3, 4, 5), mais jamais se trouver au milieu.', m: '8h 7s', b: '6d 5c 4s', k: { cat: 4 } },
    { t: '**Couleur** : cinq cartes de la même couleur, sans qu’elles se suivent.', m: 'Ah 9h', b: 'Kh 6h 2h', k: { cat: 5 } },
    { t: '**Full** : un brelan et une paire. Ici, un full aux dames par les 5.', m: 'Qh Qs', b: 'Qd 5c 5s', k: { cat: 6 } },
    { t: '**Carré** : quatre cartes de même rang. Et tout en haut, la **quinte flush** : cinq cartes qui se suivent dans la même couleur. À l’as, on l’appelle quinte flush royale.', m: '9s 8s', b: '7s 6s 5s', k: { cat: 8 } },
    { q: 'Quel est le bon ordre, du plus faible au plus fort ?', choix: ['Quinte, brelan, couleur, full', 'Brelan, quinte, couleur, full', 'Brelan, couleur, quinte, full'], r: 1, e: 'Brelan, puis quinte, puis couleur, puis full. Plus une combinaison de cinq cartes est rare, plus elle est forte.' },
    { ex: 'lire', g: 3 } ] },
  { id: 'cinq-cartes', nom: 'Cinq cartes, pas une de plus', e: [
    { t: 'Ta main compte toujours **exactement cinq cartes**, prises parmi les sept. Tu peux utiliser tes deux cartes, une seule, ou aucune si le tableau est meilleur.', m: 'Ac 3d', b: 'Kh Qh Jh Th 9h', x: 'Kh Qh Jh Th 9h', k: { cat: 8 } },
    { q: 'Touche les cinq cartes qui forment ta meilleure main.', m: 'Qs 8d', b: 'Qh 8c Ks 5d 2h', sel: 'Qs Qh 8d 8c Ks', e: 'Deux paires, dames et 8, complétées par la carte la plus haute qui reste : le roi.', k: { cat: 2 } },
    { q: 'Même exercice : touche tes cinq cartes.', m: 'Ad 4d', b: 'Kd 9d 7d 2d Ah', sel: 'Ad Kd 9d 7d 4d', e: 'Six carreaux sont disponibles : on garde les cinq plus hauts. Le 2 de carreau ne compte pas.', k: { cat: 5 } },
    { ex: 'lire', g: 12 } ] },
  { id: 'egalites', nom: 'Égalités et cartes d’appoint', e: [
    { t: 'Quand deux joueurs ont la même combinaison, les cartes restantes départagent. On les appelle **kickers**, ou cartes d’appoint. Ici, vous avez tous deux une paire d’as, mais ton roi bat sa dame.', m: 'As Kd', v: 'Ac Qh', b: 'Ah 9s 6d 4c 2s', x: 'As Ah Kd 9s 6d', k: { gagne: 0 } },
    { t: 'Attention : seules cinq cartes comptent. Si le tableau fournit déjà les plus hautes, ton kicker ne joue plus et le pot est **partagé**.', m: 'As 4d', v: 'Ac 3h', b: 'Ah Ks Qd Jc 7s', x: 'As Ah Ks Qd Jc', k: { gagne: 2 } },
    { q: 'Qui gagne ?', m: 'Kh 7c', v: 'Ks Jd', b: 'Kd 8s 8h 5c 2d', choix: ['Toi', 'L’adversaire', 'Partage'], r: 1, e: 'Vous avez deux paires, rois et 8. La cinquième carte départage : son valet bat ton 8 du tableau et ton 7.', k: { gagne: 1 } },
    { q: 'Et ici ?', m: '9s 9d', v: 'Ah Qd', b: 'Jc Jh Js Jd Kc', choix: ['Toi', 'L’adversaire', 'Partage'], r: 1, e: 'Le carré de valets est au tableau : seule la cinquième carte compte. Son as bat le roi du tableau, que tu utilises.', k: { gagne: 1 } },
    { ex: 'gagnant', g: 5 } ] },
  { id: 'deroulement', nom: 'Le déroulement d’une main', e: [
    { t: 'Un jeton marqué D, le **bouton**, désigne le donneur et tourne d’un siège à chaque main. Les deux joueurs à sa gauche posent des mises obligatoires : la **petite blinde** et la **grosse blinde**. Elles donnent un enjeu à la main.', places: 1 },
    { t: '**Préflop** : chacun reçoit deux cartes et parle à son tour, en commençant par la gauche de la grosse blinde.', m: 'Ah Qd' },
    { t: '**Flop** : trois cartes communes. Nouveau tour d’enchères, qui débute à gauche du bouton.', m: 'Ah Qd', b: 'Qs 8h 3c' },
    { t: '**Turn** (quatrième carte), puis **rivière** (cinquième carte), avec un tour d’enchères après chacune.', m: 'Ah Qd', b: 'Qs 8h 3c 5d Kc' },
    { t: 'S’il reste au moins deux joueurs après le dernier tour, c’est l’**abattage** : on montre les cartes, la meilleure main gagne.', m: 'Ah Qd', v: 'Js Jc', b: 'Qs 8h 3c 5d Kc', x: 'Ah Qd Qs 8h Kc', k: { gagne: 0 } },
    { q: 'Qui parle en premier au flop ?', choix: ['Le joueur au bouton', 'Le premier joueur encore en jeu à gauche du bouton', 'Celui qui a relancé préflop'], r: 1, e: 'Après le flop, la parole part toujours de la gauche du bouton. Le bouton parle donc en dernier, un vrai avantage.' } ] },
  { id: 'actions', nom: 'Parole, miser, suivre, relancer, se coucher', e: [
    { t: 'Si personne n’a misé, tu peux faire **parole** (passer ton tour sans rien payer) ou **miser**. Si quelqu’un a misé, tu peux te **coucher** (abandonner la main), **suivre** (payer le même montant) ou **relancer** (augmenter la mise).' },
    { t: 'Le tour s’arrête quand tous les joueurs restants ont mis la même somme, ou sont à tapis. En sans limite, tu peux miser tous tes jetons à tout moment : c’est le **tapis**.' },
    { t: 'Une relance doit augmenter la mise d’au moins autant que l’augmentation précédente. Blindes 5/10 : quelqu’un relance à 30, soit 20 de plus. La relance suivante doit aller **au moins à 50**. L’application calcule ce minimum pour toi.' },
    { q: 'Quelqu’un mise 40, un autre relance à 100. Quel est le total minimum pour relancer à nouveau ?', choix: ['140', '160', '200'], r: 1, e: 'L’augmentation était de 60 (de 40 à 100). Il faut au moins 60 de plus : 160.' },
    { q: 'Personne n’a misé et ta main est mauvaise. Que fais-tu ?', choix: ['Je me couche', 'Je fais parole'], r: 1, e: 'Parole est gratuit : tu verras la carte suivante sans rien payer. Se coucher n’a aucun intérêt quand il n’y a rien à payer.' } ] },
  { id: 'tapis', nom: 'Tapis et pots annexes', e: [
    { t: 'Tu ne peux ni perdre ni gagner plus, contre chaque adversaire, que ce que tu as devant toi. Si on mise 300 et qu’il te reste 120, tu peux payer 120 : tu es à tapis et tu restes en jeu jusqu’à l’abattage.' },
    { t: 'S’il y a d’autres joueurs, le surplus forme un **pot annexe** que tu ne peux pas gagner. Exemple : tu as 120, Léa 300, Hugo 300, tous à tapis. Pot principal : 3 × 120 = 360. Pot annexe : 2 × 180 = 360, entre Léa et Hugo.' },
    { q: 'Tu es à tapis pour 50. Inès et Marc paient chacun 200. Combien peux-tu gagner au maximum ?', choix: ['100', '150', '450'], r: 1, e: 'Le pot principal contient 3 × 50 = 150. Le reste, 2 × 150 = 300, se joue entre Inès et Marc.' },
    { t: 'La part d’une mise que personne ne peut suivre est rendue à son auteur. L’application s’en charge, comme des pots annexes.' } ] },
] },
{ id: 'reflexes', nom: 'Les bons réflexes', niv: 'Débutant', lecons: [
  { id: 'mains-depart', nom: 'Choisir ses mains de départ', e: [
    { t: 'L’erreur la plus coûteuse des débutants : jouer trop de mains. Une main faible fait souvent la **deuxième meilleure main**, celle qui perd le plus gros pot.' },
    { t: 'Une main de départ a de la valeur par ses **cartes hautes**, sa **paire**, ses cartes **assorties** (même couleur) et ses cartes **qui se suivent**. {AKs} se lit « as-roi assortis », {AKo} « as-roi dépareillés ».', m: 'As Ks' },
    { t: 'Être assorti aide moins qu’on le croit : quelques points d’équité seulement. Avec deux cartes assorties, tu as une couleur dès le flop moins d’une fois sur cent.', m: 'Js 4s' },
    { t: 'Deux as gagnent environ 85 % du temps contre une main au hasard, mais tu ne les reçois qu’une fois toutes les 221 mains. Une paire, quelle qu’elle soit, arrive une fois sur 17.', m: 'Ah As' },
    { q: 'Quelle main vaut-il mieux jouer ?', choix: ['{K4o}', '{99}', '{J5s}'], r: 1, e: 'Une paire de 9 est déjà une main faite. {K4o} est dominé dès qu’un autre joueur a un meilleur roi, et {J5s} n’a que sa couleur pour elle.' } ] },
  { id: 'position', nom: 'La position', e: [
    { t: 'Parler en dernier, c’est décider en sachant ce que les autres ont fait. On dit que tu es **en position**. Le meilleur siège est le bouton : il parle en dernier à chaque tour après le flop.', places: 1 },
    { t: 'Plus il reste de joueurs à parler après toi, plus il y a de chances que l’un d’eux ait une belle main. En début de parole (**UTG**), sois exigeant.', grille: 'utg' },
    { t: 'Au bouton, seules les blindes parlent encore avant le flop. Tu peux ouvrir environ 40 % des mains.', grille: 'bouton' },
    { q: 'Avec {QTo}, tout le monde s’est couché avant toi. Où peux-tu relancer ?', choix: ['À toutes les places', 'Au cutoff et au bouton, pas en début de parole', 'Nulle part'], r: 1, e: 'À six joueurs, c’est trop faible en UTG, mais jouable quand il ne reste que deux ou trois adversaires.' },
    { ex: 'preflop', g: 8 } ] },
  { id: 'relancer', nom: 'Entrer en relançant', e: [
    { t: 'Si tu es le premier à jouer, **relance** ou couche-toi. Relancer te donne une chance de gagner les blindes tout de suite et réduit le nombre d’adversaires. Payer simplement la grosse blinde (« limper ») n’offre ni l’un ni l’autre.' },
    { t: 'Un bon montant : environ **2,5 grosses blindes**. Ajoute une grosse blinde par joueur qui a déjà payé. Garde le même montant pour toutes tes mains : sinon, il trahit ta force.' },
    { q: 'Blindes 5/10. Un joueur a simplement payé 10 et tu as {AQs} au bouton. Que fais-tu ?', m: 'Ad Qd', choix: ['Je paie 10', 'Je relance à 40', 'Je me couche'], r: 1, e: 'Tu as sans doute la meilleure main et la position. Relance à environ 3 grosses blindes, plus une pour le joueur entré : 40.' },
    { q: 'Quelqu’un relance avant toi en début de parole. Tu as {KJo}. Quel est le meilleur choix en général ?', m: 'Kh Jc', choix: ['Suivre', 'Sur-relancer', 'Me coucher'], r: 2, e: 'Son éventail contient beaucoup de {AK}, {KQs}, {AJs} et de grandes paires qui te dominent. Une main bonne pour ouvrir ne l’est pas toujours pour suivre une relance.' } ] },
  { id: 'domination', nom: 'Les mains dominées', e: [
    { t: 'Quand deux mains ont une carte en commun, celle qui a l’autre carte la plus haute **domine**. {AK} contre {AQ} gagne environ trois fois sur quatre.', m: 'As Kd', v: 'Ah Qc', k: { eq: 74 } },
    { t: 'À l’inverse, {AK} contre une paire de dames est presque équilibré : la paire est légèrement favorite.', m: 'As Kd', v: 'Qh Qc', k: { eq: 43 } },
    { t: 'Et une paire contre une paire plus petite gagne environ quatre fois sur cinq.', m: 'Ks Kd', v: '8h 8c', k: { eq: 80 } },
    { q: 'Tu as {A5o} et tu touches un as au flop. L’adversaire relance fort. Quel est le danger ?', m: 'Ac 5d', b: 'Ah Jd 8s', choix: ['Il a un as avec un meilleur kicker', 'Il a forcément une couleur', 'Aucun danger'], r: 0, e: 'Avec un petit kicker, tu gagnes de petits pots contre les mains faibles et tu en perds de gros contre les meilleurs as.' },
    { ex: 'equite', g: 21 } ] },
  { id: 'erreurs', nom: 'Cinq erreurs fréquentes', e: [
    { t: '**1. Jouer trop de mains.** Se coucher souvent est normal. À six joueurs, un joueur régulier se couche avant le flop dans la majorité des mains.' },
    { t: '**2. Payer « pour voir ».** Suivre doit avoir une raison : tu penses être devant assez souvent, ou le prix de ton tirage est bon.' },
    { t: '**3. S’accrocher à une belle main.** Une paire d’as avant le flop n’est qu’une paire après. Si le tableau et les mises annoncent mieux, il faut savoir lâcher.', m: 'Ah Ad', b: '9s 8s 7s 6d' },
    { t: '**4. Bluffer des joueurs qui paient tout.** Un bluff ne marche que contre quelqu’un capable de se coucher.' },
    { t: '**5. Juger une décision à son résultat.** Payer à 80 % de chances et perdre reste une bonne décision. C’est pour cela que le coach évalue ton choix, pas l’issue de la main.' },
    { q: 'Tu paies un tapis avec 70 % de chances et tu perds. Que retenir ?', choix: ['La décision était bonne', 'Il fallait se coucher', 'Le jeu est truqué'], r: 0, e: 'Tu perdras ainsi trois fois sur dix. Répétée, cette décision est très rentable.' } ] },
] },
{ id: 'maths', nom: 'Les calculs utiles', niv: 'Intermédiaire', lecons: [
  { id: 'outs', nom: 'Compter ses outs', e: [
    { t: 'Un **out** est une carte restante qui te donne la meilleure main. Ici, il te manque un cœur : 13 cœurs moins les 4 que tu vois, soit **9 outs**.', m: 'Ah 6h', b: 'Kh 9h 3c', k: { tir: 9 } },
    { t: 'Un tirage quinte **par les deux bouts** a 8 outs : ici, les quatre 5 et les quatre 10.', m: '9s 8d', b: '7h 6c Ks', k: { tir: 8 } },
    { t: 'Un tirage **ventral**, quand il manque une carte au milieu, n’en a que 4 : ici, les quatre 7.', m: '9s 8d', b: '6h 5c Ks', k: { tir: 4 } },
    { t: 'Couleur et quinte à la fois : on ne compte pas deux fois la même carte. 9 cœurs et 8 cartes pour la quinte, dont 2 déjà comptées, font **15 outs**.', m: '9h 8h', b: '7h 6c 2h', k: { tir: 15 } },
    { q: 'Combien d’outs pour une quinte ou une couleur ?', m: 'Qs Js', b: 'Ts 4s 2d', choix: ['8', '9', '12', '15'], r: 1, e: 'Neuf piques. Dame, valet et 10 ne font que trois cartes qui se suivent : la quinte demanderait deux cartes de plus.', k: { tir: 9 } },
    { ex: 'outs', g: 4 } ] },
  { id: 'regle-2-4', nom: 'La règle de 2 et 4', e: [
    { t: 'Pour estimer tes chances de toucher : multiplie tes outs par **2** pour la carte suivante, ou par **4** au flop si tu es sûr de voir le turn et la rivière (par exemple à tapis).' },
    { t: 'Avec 9 outs au flop : 9 × 4 = 36 %. Le calcul exact donne 35 %. Avec 9 outs au turn : 9 × 2 = 18 %, et le calcul exact donne 19,6 %. L’approximation suffit à la table.', m: 'Ah 6h', b: 'Kh 9h 3c', k: { tir: 9 } },
    { t: 'Au-delà de 8 outs environ, « fois 4 » surestime un peu : 15 outs donnent 54 % en deux cartes, pas 60 %.' },
    { q: 'Tu as 8 outs au turn. Tes chances de toucher à la rivière ?', choix: ['Environ 8 %', 'Environ 17 %', 'Environ 32 %'], r: 1, e: '8 × 2 = 16 % ; le calcul exact, 8 ÷ 46, donne 17,4 %.' },
    { q: 'Au flop, il reste des jetons à miser et tu peux avoir à payer encore au turn. Quel multiplicateur prendre ?', choix: ['Par 2', 'Par 4'], r: 0, e: 'Tu ne paies que pour la carte suivante. « Par 4 » suppose de voir les deux cartes sans rien payer de plus.' } ] },
  { id: 'cotes', nom: 'Les cotes du pot', e: [
    { t: 'Suivre est rentable si tu gagnes assez souvent pour le prix. Calcule : **à payer ÷ (pot + à payer)**, où le pot contient déjà la mise adverse.' },
    { t: 'Le pot est de 100, l’adversaire mise 50. Tu paies 50 pour un pot final de 200 : il te faut plus de 50 ÷ 200 = **25 %** de chances.' },
    { t: 'Trois repères à retenir. Mise de la moitié du pot : 25 %. Deux tiers du pot : 29 %. Pot entier : 33 %.' },
    { q: 'Le pot est de 60, l’adversaire mise 60. Quel pourcentage te faut-il pour suivre ?', choix: ['25 %', '33 %', '50 %'], r: 1, e: '60 ÷ (60 + 60 + 60) = 33 %.' },
    { q: 'Turn. Tirage couleur, 9 outs. L’adversaire part à tapis de la taille du pot. Tu suis ?', m: 'Ah 6h', b: 'Kh 9h 3c Js', choix: ['Oui', 'Non'], r: 1, e: 'Il faut 33 % et tu n’as que 19,6 % : sans autre mise à espérer, tu perds des jetons sur la durée.', k: { tir: 9 } },
    { ex: 'cote', g: 2 } ] },
  { id: 'implicites', nom: 'Les cotes implicites', e: [
    { t: 'Quand il reste des jetons derrière, un tirage peut rapporter plus que le pot actuel : si tu touches, l’adversaire paiera peut-être encore. Ce sont les **cotes implicites**.' },
    { t: 'Elles sont bonnes quand ton tirage est **discret**, que l’adversaire a une main forte à payer et que les tapis sont profonds. Exemple : une petite paire qui devient un brelan au flop, ce qui arrive environ une fois sur 8,5.', m: '5s 5d', b: 'Kh Tc 5c', k: { cat: 3 } },
    { t: 'Elles sont mauvaises quand ton tirage se voit (quatre cartes de la même couleur au tableau) ou qu’il peut te donner la deuxième meilleure main, comme une petite couleur.', m: '4h 3h', b: 'Kh 9h 2s' },
    { q: 'Où les cotes implicites sont-elles les meilleures ?', choix: ['Il reste 20 jetons à l’adversaire dans un pot de 200', 'Il reste 900 jetons à l’adversaire dans un pot de 60'], r: 1, e: 'Plus il reste de jetons par rapport au pot, plus tu peux gagner après avoir touché.' } ] },
  { id: 'esperance', nom: 'L’espérance de gain', e: [
    { t: 'L’**espérance** d’une décision est ce qu’elle rapporte en moyenne si tu la répètes. On la note souvent EV. Se coucher a une espérance de 0 : tu ne perds plus rien, mais tu renonces à ce que tu as déjà mis.' },
    { t: 'Exemple : tu paies 50 pour un pot final de 200, avec 40 % de chances. Espérance : 0,40 × 200 − 50 = **+30 jetons**. Même en perdant six fois sur dix, tu gagnes à long terme.' },
    { t: 'Les jetons déjà misés appartiennent au pot, plus à toi. « J’ai déjà mis trop pour me coucher » n’est pas un argument : compare seulement ce qu’il reste à payer et ce que tu peux gagner.' },
    { q: 'Tu paies 100 pour un pot final de 300, avec 30 % de chances. L’espérance ?', choix: ['+10', '−10', '+30'], r: 1, e: '0,30 × 300 − 100 = −10. Il aurait fallu plus de 33 %.' } ] },
] },
{ id: 'strategie', nom: 'Jouer après le flop', niv: 'Intermédiaire', lecons: [
  { id: 'valeur', nom: 'Miser pour la valeur', e: [
    { t: 'Avant de miser, demande-toi : **quelles mains moins bonnes vont payer ?** S’il y en a assez, tu mises pour la valeur. C’est la principale source de gains contre des joueurs qui paient beaucoup.', m: 'As Kd', b: 'Kh 8s 3c' },
    { t: 'Montant : de la moitié aux deux tiers du pot convient dans la plupart des cas. Mise plus gros quand l’adversaire a beaucoup de tirages possibles : il doit payer cher pour les tenter.', m: 'As Kd', b: 'Kh 9h 8h' },
    { t: 'Une main moyenne ne se mise pas toujours. Avec une paire du milieu, les mains moins bonnes se couchent et les meilleures paient : faire parole garde le pot petit.', m: '9s 8s', b: 'Ks 9d 4c' },
    { q: 'Rivière, tu as un brelan de 7 et l’adversaire fait parole. Que fais-tu ?', m: '7h 7s', b: '7d Kc 9s 4h 2c', choix: ['Parole, pour ne pas l’effrayer', 'Je mise environ les deux tiers du pot'], r: 1, e: 'Aucune carte ne viendra plus. Un roi ou un 9 peut payer : faire parole ne rapporte rien.', k: { cat: 3 } } ] },
  { id: 'bluff', nom: 'Bluff et semi-bluff', e: [
    { t: 'Un **bluff** gagne quand l’adversaire se couche. Fréquence nécessaire : **mise ÷ (mise + pot)**. Miser la moitié du pot doit réussir une fois sur trois ; miser le pot, une fois sur deux.' },
    { t: 'Le **semi-bluff** est plus sûr : tu mises avec un tirage. Si l’adversaire se couche, tu gagnes ; s’il paie, il te reste des outs.', m: 'Jh Th', b: 'Qh 9h 2c', k: { tir: 15 } },
    { t: 'Un bon bluff raconte une histoire cohérente : ta mise doit correspondre à une main que tu pourrais vraiment avoir vu tes actions précédentes. Et évite de bluffer plusieurs adversaires à la fois.' },
    { q: 'Laquelle de ces mains est le meilleur candidat au bluff au flop ?', b: 'Kh 8h 3c', choix: ['{QJ} avec deux cœurs', '{72o} sans cœur', '{88}'], r: 0, e: 'Le tirage couleur te laisse 9 outs si on te paie. {72o} n’a aucun secours, et {88} fait un brelan : tu mises pour la valeur, pas en bluff.' },
    { ex: 'bluff', g: 6 } ] },
  { id: 'continuation', nom: 'La mise de continuation', e: [
    { t: 'Tu as relancé avant le flop et une seule personne a suivi. Miser au flop, même sans avoir touché, s’appelle une **mise de continuation**. Elle fonctionne car, sans paire de départ, on ne touche au moins une paire avec ses cartes qu’une fois sur trois environ.' },
    { t: 'Le tableau idéal est **sec** : une carte haute, peu de tirages. Une petite mise, environ un tiers du pot, suffit.', m: 'Qd Jd', b: 'Ks 7h 2c' },
    { t: 'Sur un tableau **humide**, qui offre beaucoup de quintes et de couleurs, l’adversaire a plus souvent de quoi continuer. Sans rien, fais plutôt parole.', m: 'As Kd', b: '9h 8h 7c' },
    { q: 'Tu as relancé, trois joueurs ont suivi, tu n’as rien touché. Mise de continuation ?', m: 'As Qd', b: 'Jh Th 6c', choix: ['Oui, toujours', 'Plutôt non'], r: 1, e: 'Contre trois adversaires sur un tableau aussi connecté, quelqu’un a presque toujours touché quelque chose.' } ] },
  { id: 'tableau', nom: 'Lire le tableau', e: [
    { t: 'À chaque nouvelle carte, cherche la **meilleure main possible**. Trois cartes de la même couleur ? Une couleur est possible. Une paire au tableau ? Un full ou un carré aussi.', b: 'Kh Th 4h 4c 9s' },
    { t: 'La main imbattable sur un tableau donné s’appelle la main **max**, ou « nuts ». Ici, une quinte à l’as avec {AK}.', m: 'Ac Kd', b: 'Qh Jc Td 5s 2h', k: { cat: 4 } },
    { ex: 'max', g: 9 }, { ex: 'max', g: 14 },
    { q: 'Quelle carte au turn doit le plus t’inquiéter ?', m: 'As Ac', b: 'Jh Th 4c', choix: ['Le 2 de pique', 'Le 9 de cœur', 'Le 4 de carreau'], r: 1, e: 'Le 9 de cœur complète la couleur et plusieurs quintes. Le 4 de carreau ne complète que quelques brelans, le 2 de pique ne change rien.' } ] },
  { id: 'eventails', nom: 'Penser en éventails', e: [
    { t: 'Ne cherche pas à deviner **la** main de l’adversaire. Imagine toutes celles qu’il jouerait ainsi : son **éventail**, ou « range ». Chaque action le resserre.' },
    { t: 'Un joueur prudent relance en début de parole : imagine surtout ces mains. Ce n’est pas une certitude, c’est un point de départ.', grille: 'utg' },
    { t: 'S’il mise au flop, puis encore au turn et à la rivière, garde surtout les mains capables de miser trois fois : bonnes paires, deux paires, brelans, et quelques tirages manqués.' },
    { t: 'Le coach raisonne de la même manière. Quand il annonce « équité estimée 45 % », il compare ta main à un éventail supposé, sans jamais regarder les cartes adverses.' },
    { q: 'Un joueur qui paie tout et ne relance jamais te relance à la rivière. Que penser ?', choix: ['Il bluffe sûrement', 'Il a presque toujours une très bonne main'], r: 1, e: 'Une action inhabituelle en dit long. Un joueur passif qui relance a rarement moins que deux paires.' } ] },
] },
{ id: 'loin', nom: 'Aller plus loin', niv: 'Avancé', lecons: [
  { id: 'profils', nom: 'S’adapter aux profils', e: [
    { t: 'Deux chiffres résument un joueur : le **VPIP**, part des mains où il met volontairement des jetons avant le flop, et le **PFR**, part des mains où il relance avant le flop. L’application calcule les tiens dans « Mes progrès ».' },
    { t: 'Il joue beaucoup de mains et paie tout : mise tes bonnes mains plus cher, ne bluffe pas.' },
    { t: 'Il joue peu et seulement quand il a du jeu : prends-lui les blindes et les petits pots, et couche-toi quand il insiste.' },
    { t: 'Il mise et relance sans arrêt : laisse-le miser, et suis avec des mains un peu moins fortes que d’habitude.' },
    { q: 'Contre un joueur qui ne se couche presque jamais, que changer ?', choix: ['Bluffer davantage', 'Miser plus de mains pour la valeur', 'Jouer toutes les mains'], r: 1, e: 'Il paie avec des mains moins bonnes : fais grossir le pot quand tu es devant, et garde tes bluffs pour les autres.' } ] },
  { id: 'surrelance', nom: 'La sur-relance', e: [
    { t: 'Relancer un joueur qui a déjà relancé s’appelle une **sur-relance**, ou « 3-bet ». Avec {QQ}, {KK}, {AA} ou {AK}, c’est le jeu normal : tu fais grossir le pot en étant favori.', m: 'Ks Kc' },
    { t: 'Montant courant : **trois fois** la relance si tu as la position, **quatre fois** sinon.' },
    { t: 'Contre une ouverture tardive, on peut ajouter quelques bluffs comme {A5s} : l’as réduit le nombre de {AA} et de {AK} possibles en face, et la main peut encore toucher une quinte ou une couleur.', m: 'As 5s' },
    { q: 'On relance à 25. Tu as {KK} au bouton. Quel montant ?', m: 'Ks Kh', choix: ['50', '75', 'Tapis de 1000'], r: 1, e: 'Trois fois la relance : assez cher pour les mains spéculatives, assez abordable pour que des mains moins bonnes suivent. Un tapis énorme ferait fuir presque tout ce que tu bats.' } ] },
  { id: 'tournoi', nom: 'Le tournoi et les petits tapis', e: [
    { t: 'En **partie libre**, les blindes restent fixes. En **tournoi**, elles augmentent et un joueur sans jetons est éliminé : attendre une main parfaite finit par coûter trop cher.' },
    { t: 'Compte ton tapis en grosses blindes. À 100, tu peux voir des flops et manœuvrer. **Sous 10 environ**, relancer t’engage déjà : pars à tapis ou couche-toi.' },
    { t: 'Partir à tapis le premier vaut mieux que payer un tapis : tu gagnes aussi quand les autres se couchent.' },
    { t: 'Près des places payées, perdre ses jetons coûte plus que ce qu’on gagne en les doublant. On y joue donc un peu plus prudemment qu’en partie libre.' },
    { q: 'Il te reste 7 grosses blindes, tout le monde s’est couché et tu es au bouton avec {A8o}. Que fais-tu ?', m: 'Ad 8s', choix: ['Je paie une grosse blinde', 'Je pars à tapis', 'Je me couche'], r: 1, e: 'Seules deux mains peuvent te payer, et tu as souvent la meilleure. Payer simplement gaspille des jetons précieux.' } ] },
  { id: 'variance', nom: 'Hasard et sang-froid', e: [
    { t: 'Même avec 80 % de chances, tu perds une fois sur cinq. Les séries de malchance sont normales : on parle de **variance**.' },
    { t: 'Le **tilt** désigne la perte de contrôle après un mauvais coup : on joue trop de mains, on veut se refaire. Le remède est simple, faire une pause.' },
    { t: 'Pour savoir si tu progresses, regarde la qualité de tes décisions plutôt que tes jetons. Quelques dizaines de mains ne prouvent rien.' },
    { q: 'Tu perds trois gros pots de suite en ayant bien joué. Que faire ?', choix: ['Jouer plus de mains pour me refaire', 'Continuer pareil, ou faire une pause', 'Doubler mes mises'], r: 1, e: 'Le passé n’influence pas les cartes suivantes. Changer une bonne stratégie par frustration la rend mauvaise.' } ] },
  { id: 'argent', nom: 'Et avec de l’argent réel ?', e: [
    { t: 'Cette application ne propose aucun jeu d’argent. Il faut pourtant savoir une chose : en jeu réel, l’opérateur prélève une **commission**. Les joueurs, pris ensemble, perdent donc de l’argent. En France, ce revenu des opérateurs de poker en ligne a atteint 246 millions d’euros au premier semestre 2025, selon l’Autorité nationale des jeux.' },
    { t: 'Bien jouer ici ne garantit rien ailleurs : les adversaires de l’application sont des programmes, et leurs erreurs ne sont pas celles de joueurs expérimentés.' },
    { t: 'La loi française interdit aux mineurs, même émancipés, les jeux d’argent autorisés (Code de la sécurité intérieure, article L. 320-7).' },
    { t: 'Si le jeu prend trop de place, pour toi ou un proche : **Joueurs Info Service, 09 74 75 13 13**, tous les jours de 8 h à 2 h, appel anonyme et non surtaxé.' },
    { q: 'Pourquoi l’ensemble des joueurs perd-il de l’argent en jeu réel ?', choix: ['Parce que les cartes sont truquées', 'À cause de la commission de l’opérateur', 'Parce que personne ne sait jouer'], r: 1, e: 'Ce qu’un joueur gagne vient des autres, et la commission sort du circuit : la somme des résultats est négative.' } ] },
] },
];
export const LECONS = CHAPITRES.flatMap(c => c.lecons);
