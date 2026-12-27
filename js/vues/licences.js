// Composants tiers : tests/licences.test.mjs vérifie que chaque fichier de vendor/ y figure.
export const COMPOSANTS = [
  { nom: 'Alegreya et Alegreya Sans', role: 'Les polices de caractères.', licence: 'SIL Open Font License 1.1', fichiers: ['vendor/polices/'],
    auteurs: '© 2011 The Alegreya Project Authors. © 2013 The Alegreya Sans Project Authors.', modif: 'Fichiers de Fontsource 5.3.1, limités à l’alphabet latin, non modifiés.',
    liens: [['Projet Alegreya', 'https://github.com/huertatipografica/Alegreya'], ['Projet Alegreya Sans', 'https://github.com/huertatipografica/Alegreya-Sans']],
    textes: [['Licence d’Alegreya', 'vendor/polices/LICENCE-OFL.txt'], ['Licence d’Alegreya Sans', 'vendor/polices/LICENCE-OFL-Sans.txt']] },
];
export function licences(v) {
  v.innerHTML = `<a class="retour" href="#progres">Mes progrès</a><header class="tete"><h1>Licences</h1><p>Le moteur de jeu, les adversaires, le coach et le dessin des cartes ont été écrits pour LeSacA Poker. L’application utilise aussi le travail d’autres personnes :</p></header>
  ${COMPOSANTS.map(c => `<section class="licence"><h2>${c.nom}</h2><p>${c.role} <b>${c.licence}</b></p><p>${c.auteurs}</p><p>${c.modif}</p>
    <ul>${c.liens.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ul>
    ${c.textes.map(([t, f]) => `<details data-f="${f}"><summary>${t}</summary><pre tabindex="0" lang="en">Chargement…</pre></details>`).join('')}</section>`).join('')}
  <p class="note">Ces composants sont fournis sans garantie, dans les conditions prévues par leurs licences. Leurs auteurs ne sont pas associés à LeSacA Poker.</p>`;
  // « toggle » ne remonte pas : on l’écoute en phase de capture.
  v.addEventListener('toggle', async e => {
    const d = e.target; if (!d.open || d.dataset.lu) return; d.dataset.lu = 1; const p = d.querySelector('pre');
    try { const r = await fetch(new URL('../../' + d.dataset.f, import.meta.url)); if (!r.ok) throw r; p.textContent = await r.text(); } catch { delete d.dataset.lu; p.textContent = 'Le texte n’a pas pu être chargé. Referme puis rouvre cette section pour réessayer.'; }
  }, true);
}
