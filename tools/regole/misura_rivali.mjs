// Fa giocare tra loro le squadre rivali della Stagione, a livello Normale, con i loro campioni preferiti, e scrive i risultati in src/regole/stagione-risultati.js.
// Da rifare se cambiano le regole, i campioni o le rivali. Uso: node tools/regole/misura_rivali.mjs [PARTITE per coppia e luogo, di partenza 40] [prova: non scrive]
import fs from 'node:fs'; import { createRequire } from 'node:module';
import { Pianta } from '../../src/regole/pianta.js'; import { Partita } from '../../src/regole/partita.js'; import { scegli } from '../../src/regole/computer.js';
const F = new URL('../../src/regole/stagione-risultati.js', import.meta.url); if (!fs.existsSync(F)) fs.writeFileSync(F, 'export const RISULTATI = {};\n');
const { RIVALI, sceltaRivale } = await import('../../src/regole/stagione.js'), { generaArena, casuale } = createRequire(import.meta.url)('../../src/arene/generatore.js'), n = +process.argv[2] || 40, id = Object.keys(RIVALI).sort(), R = {}, per = Object.fromEntries(id.map((x) => [x, { giocate: 0, vinte: 0, pari: 0, 'differenza punti': 0, preferiti: 0 }]));
let s = 700000; for (const [i, a] of id.entries()) for (const b of id.slice(i + 1)) { R[`${a}-${b}`] = [[], []]; for (const l of [0, 1]) for (let k = 0; k < n; k++) {
  const caso = casuale(++s), p = new Partita(new Pianta(generaArena(l * 100000 + 1 + Math.floor(caso() * 99999))), null, caso);
  while (p.fase !== 'fine') p.fai(p.fase === 'scelta' || p.fase === 'sponsor' ? sceltaRivale(p, p.turno === 'A' ? a : b, 'normale') : scegli(p, 'normale'));
  const [x, y] = [p.squadre.A.punti, p.squadre.B.punti]; R[`${a}-${b}`][l].push([x, y, p.vince === 'A' ? 1 : p.vince === 'B' ? -1 : 0]);
  for (const [t, sq, d] of [[a, 'A', x - y], [b, 'B', y - x]]) { const o = per[t]; o.giocate++; o.vinte += p.vince === sq; o.pari += !p.vince; o['differenza punti'] += d; o.preferiti += p.scelti[sq].filter((c) => RIVALI[t].beniamini.includes(c)).length; }
} }
for (const o of Object.values(per)) { o['vinte %'] = Math.round(o.vinte / o.giocate * 100); o['differenza punti'] = +(o['differenza punti'] / o.giocate).toFixed(2); o.preferiti = +(o.preferiti / o.giocate).toFixed(1); } console.table(per);
if (process.argv[3] !== 'prova') { fs.writeFileSync(F, `// Scritto da tools/regole/misura_rivali.mjs: non modificare a mano. Partite vere tra computer (Normale), ${n} per coppia e luogo: [punti della prima, punti della seconda, 1 vince la prima, -1 la seconda, 0 pari]\n// Prima lista: Studio Zenit; seconda: Mercato dei Canali\nexport const RISULTATI = {\n${Object.entries(R).map(([k, l]) => `  '${k}': [${l.map((x) => JSON.stringify(x)).join(',\n    ')}],`).join('\n')}\n};\n`); console.log('Scritti', Object.keys(R).length * 2 * n, 'risultati'); }
