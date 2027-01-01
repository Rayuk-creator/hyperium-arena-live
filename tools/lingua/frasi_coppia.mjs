// Le frasi di Consiglio e telecronaca su Ambrus e Odile, che sono in due: in 60 partite le raccoglie tutte, una volta sola, e si ferma se trova un verbo al singolare (src/motore/plurali.js).
// Uso: node tools/lingua/frasi_coppia.mjs [mostra]
Object.defineProperty(globalThis, 'navigator', { value: { language: 'it-IT' }, configurable: true });
const { consiglia } = await import('../../src/motore/consiglio.js'), { creaCronista } = await import('../../src/motore/telecronaca.js');
import { createRequire } from 'node:module'; import { Pianta } from '../../src/regole/pianta.js'; const { generaArena } = createRequire(import.meta.url)('../../src/arene/generatore.js');
import { Partita } from '../../src/regole/partita.js'; import { scegli } from '../../src/regole/computer.js';
let z = 7; const caso = () => { z = (z * 16807 + 11) % 2147483647; return z / 2147483647; }, tutte = new Map(), C = 'valzer-corazzato', ALTRI = ['mastodonte','lupo-rovente','riavvolgitore','vedova-di-seta','serra-viva','lanterna-palude','campana-di-schiuma','controcorrente','crisalide','cicala','occhio-cremisi','scia-dolce'];
const nota = (s, da) => { const k = da + ' ' + s.replace(/\d+([.,]\d+)?/g, '#').replace(/(Okoro Varr|Varek Sund|Reel-9|Vesna Thale|Nerine Valk|Ilka Moor|Thessa Mord|Ren Kasuda|Tibor Hask|Leander Sisk|Ysolde Kray|Dulcie Marr|Ordan-13)/g, 'X').replace(/\b(Okoro|Varek|Vesna|Nerine|Ilka|Thessa|Ren|Tibor|Leander|Ysolde|Dulcie|Ordan)\b/g, 'x'); tutte.set(k, (tutte.get(k) || 0) + 1); };
for (let n = 0; n < 60; n++) {
  const l = [...ALTRI].sort(() => caso() - 0.5), ruoli = {}; const A = [C, ...l.slice(0, 3)], B = l.slice(3, 7);
  let p; try { p = new Partita(new Pianta(generaArena((n % 2 ? 100000 : 0) + n + 1)), { A, B }, caso); } catch (e) { console.log(e.message); break; }
  const cron = creaCronista(caso);
  for (let m = 0; m < 900 && p.fase !== 'fine'; m++) {
    const c = consiglia(p); if (c) { const io = c.i >= 0 && p.pedine[c.i]?.id === C; if (io || /Ambrus/.test(c.testo + c.motivi.join())) { nota(c.testo, io ? 'L' : 'a'); c.motivi.forEach((x) => nota(x, io ? 'L  ' : 'a  ')); } }
    const punti = { A: p.squadre.A.punti, B: p.squadre.B.punti }, ev = p.fai(scegli(p, 'difficile')); ev.forEach((e, i) => { const s = cron.racconta(ev, i, p, { punti, squadra: (x) => x }); if (s && /Ambrus/.test(s)) nota(s, 'T'); });
  }
}
const storte = [...tutte.keys()].filter((k) => /Ambrus e Odile (si |non si |non |la )?(è|ha|attacca|usa|passa|perde|raccoglie|porta|recupera|rischia|resta|finisce|colpisce|ringrazia|sguscia|vibra|sente|può|prova|torna|salta|assorbe)( |$|,|!)|(^| )a Ambrus/.test(k));
if (process.argv[2]) console.log([...tutte].sort().map(([k, n]) => `${n}\t${k}`).join('\n')); console.log(storte.length ? `Da correggere:\n${storte.join('\n')}` : `${tutte.size} frasi diverse, tutte al plurale quando serve`); process.exit(storte.length ? 1 : 0);
