// Dessine le logo (le sac des applications LeSacA, un pique qui en sort à moitié) et les icônes.
// Usage : node outils/logo.mjs   (Playwright doit être disponible)
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const R = new URL('../', import.meta.url).pathname, sac = 'data:image/png;base64,' + fs.readFileSync(R + 'outils/logo/sac-vide.png').toString('base64');
// Bord du panneau avant du sac : tout ce qui est dessous repasse devant le pique.
const AVANT = 'M280 425 Q512 491 744 425 L800 1024 L224 1024 Z';
// Pique complet, centré en x = 0 : seule sa moitié haute dépasse du sac.
const PIQUE = 'M0 -200 C34 -128 178 -44 178 62 C178 130 128 170 78 170 C48 170 26 156 14 136 C18 190 36 232 66 262 L-66 262 C-36 232 -18 190 -14 136 C-26 156 -48 170 -78 170 C-128 170 -178 130 -178 62 C-178 -44 -34 -128 0 -200 Z';
const pique = `<g transform="translate(512 274) rotate(8) scale(.98)">
  <path d="${PIQUE}" transform="translate(12 12)" fill="#2b1405" opacity=".45" filter="url(#flou)"/>
  <path d="${PIQUE}" fill="url(#encre)" stroke="#f6f3ea" stroke-width="17" stroke-linejoin="round"/>
  <path d="M-22 -118 C-54 -66 -132 -14 -140 50" fill="none" stroke="#f6f3ea" stroke-width="9" stroke-linecap="round" opacity=".55"/>
</g>`;
const defs = `<defs><clipPath id="avant"><path d="${AVANT}"/></clipPath><filter id="flou" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter><filter id="ombre" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16"/></filter>
  <linearGradient id="encre" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#24406f"/><stop offset="1" stop-color="#0c1a33"/></linearGradient>
  <linearGradient id="fond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c7a5a"/><stop offset=".5" stop-color="#125a43"/><stop offset="1" stop-color="#07362a"/></linearGradient></defs>`;
const dessin = `<image href="${sac}" width="1024" height="1024"/>${pique}
  <path d="M300 420 Q512 482 724 420" fill="none" stroke="#3a2210" stroke-width="22" opacity=".35" filter="url(#flou)"/>
  <image href="${sac}" width="1024" height="1024" clip-path="url(#avant)"/>`;
// Le sac occupe x 162-862 et y 39-888 dans l'image source : on le recentre.
const svg = (fond, e) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${defs}${fond ? '<rect width="1024" height="1024" fill="url(#fond)"/>' : ''}
  <g transform="translate(512 512) scale(${e}) translate(-512 -464)">${fond ? '<ellipse cx="512" cy="880" rx="290" ry="26" fill="#021a13" opacity=".55" filter="url(#ombre)"/>' : ''}${dessin}</g></svg>`;
const b = await chromium.launch();
for (const [nom, n, fond, e] of [['icone-512', 512, 1, .96], ['icone-192', 192, 1, .96], ['icone-180', 180, 1, .96], ['icone-32', 32, 1, 1.08], ['masque-512', 512, 1, .8], ['logo-160', 160, 0, 1.18]]) {
  const p = await b.newPage({ viewport: { width: n, height: n } });
  await p.setContent(`<style>body{margin:0;background:transparent}svg{display:block;width:${n}px;height:${n}px}</style>${svg(fond, e)}`);
  await p.waitForTimeout(200); await p.screenshot({ path: `${R}icones/${nom}.png`, omitBackground: true }); await p.close();
}
await b.close();
