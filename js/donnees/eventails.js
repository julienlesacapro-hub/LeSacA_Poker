// Repères de mains de départ pour des tapis de 100 grosses blindes. Ce sont des simplifications propres à
// l'application, calées sur l'ordre de grandeur des tableaux publiés (environ 15 % UTG, 20 % hijack, 27 % cutoff,
// 40 à 45 % au bouton, 35 à 40 % en petite blinde) : ce n'est pas la sortie d'un solveur.
import { eventail } from '../noyau.js';
const E = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, eventail(v)]));
/** Ouvrir (relancer en premier), selon le nombre de joueurs encore à parler. */
export const OUVRIR = E({
  utg: '44+ A2s+ KTs+ QTs+ JTs T9s 98s AJo+ KQo',
  hijack: '22+ A2s+ K9s+ Q9s+ J9s+ T9s 98s 87s ATo+ KJo+',
  cutoff: '22+ A2s+ K6s+ Q8s+ J8s+ T8s+ 97s+ 87s 76s 65s A9o+ KTo+ QTo+ JTo',
  bouton: '22+ A2s+ K2s+ Q4s+ J6s+ T6s+ 96s+ 85s+ 75s+ 64s+ 54s A3o+ K8o+ Q9o+ J9o+ T9o',
  pb: '22+ A2s+ K4s+ Q7s+ J7s+ T7s+ 96s+ 86s+ 75s+ 65s 54s A5o+ K9o+ Q9o+ J9o+ T9o',
  duel: '22+ A2s+ K2s+ Q2s+ J2s+ T3s+ 94s+ 84s+ 74s+ 63s+ 53s+ 43s A2o+ K2o+ Q5o+ J7o+ T7o+ 97o+ 87o 76o',
});
export const PLACES = [['utg', 'UTG', 'cinq joueurs parlent après toi'], ['hijack', 'Hijack', 'quatre joueurs parlent après toi'], ['cutoff', 'Cutoff', 'trois joueurs parlent après toi'], ['bouton', 'Bouton', 'seules les blindes parlent après toi'], ['pb', 'Petite blinde', 'seule la grosse blinde parle après toi'], ['duel', 'Duel', 'face à face, au bouton']];
/** Face à une relance : sur-relancer ou suivre, selon que le relanceur a ouvert tôt ou tard. */
export const DEFENDRE = {
  tot: E({ sur: 'QQ+ AKs AKo', suivre: '22-JJ AJs-AQs KQs KJs QJs JTs T9s 98s AQo' }),
  tard: E({ sur: 'TT+ AQs+ AKo A5s A4s', suivre: '22-99 A8s-AJs KTs+ QTs+ J9s+ T9s 98s 87s 76s AJo-AQo KQo' }),
  gb: E({ sur: 'TT+ AQs+ AKo A5s A4s', suivre: '22-99 A2s-AJs K7s+ Q8s+ J8s+ T8s+ 97s+ 86s+ 75s+ 64s+ 54s A8o-AQo KTo+ QTo+ JTo' }),
};
/** Face à une sur-relance. */
export const SURRELANCE = E({ sur: 'QQ+ AKs AKo', suivre: '99-JJ AJs-AQs KQs AQo' });
