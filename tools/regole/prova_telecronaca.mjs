// Prova della telecronaca su partite intere: ogni frase esce, i nomi ci sono, e non parla troppo. Uso: node tools/regole/prova_telecronaca.mjs [PARTITE] [mostra]
import assert from 'node:assert'; import { createRequire } from 'node:module';
import { Pianta } from '../../src/regole/pianta.js'; import { Partita } from '../../src/regole/partita.js'; import { scegli } from '../../src/regole/computer.js'; import { creaCronista, VOCI_CRONACA } from '../../src/motore/telecronaca.js';
const { generaArena, casuale } = createRequire(import.meta.url)('../../src/arene/generatore.js'), N = +process.argv[2] || 60, viste = new Set(), lungo = { n: 0, t: '' }; let frasi = 0, azioni = 0, eventi = 0;
for (const [k, l] of Object.entries(VOCI_CRONACA)) VOCI_CRONACA[k] = l.map((f, i) => (...x) => { viste.add(k + i); return f(...x); });
for (const l of Object.values(VOCI_CRONACA)) for (const f of l) { const t = f('Ren', 'Ilka', 'blu'); assert(t.length < 80 && !/undefined|\{\d\}/.test(t), t); } viste.clear();
for (let s = 1; s <= N; s++) {
  const caso = casuale(s), p = new Partita(new Pianta(generaArena((s % 2) * 100000 + s)), null, caso), c = creaCronista(casuale(s + 9000)), dette = [];
  while (p.fase !== 'fine') { const punti = { A: p.squadre.A.punti, B: p.squadre.B.punti }, ev = p.fai(scegli(p, 'normale')); azioni++; ev.forEach((e, n) => { eventi++; const t = c.racconta(ev, n, p, { punti, squadra: (q) => (q === 'A' ? 'blu' : 'rossa') }); if (e.tipo === 'ko' || (e.tipo === 'bandiera' && e.cosa === 'consegnata')) punti[e.sq ?? 'A'] += e.punti; if (!t) return; assert(!/undefined|\bnull\b|NaN|\{\d\}/.test(t) && !/ {2}|^ | ,| \.| !$/.test(t), t); dette.push(t); if (t.length > lungo.n) Object.assign(lungo, { n: t.length, t }); }); }
  frasi += dette.length; if (process.argv[3] && s < 3) console.log(dette.join('\n'), '\n');
}
const tutte = Object.entries(VOCI_CRONACA).flatMap(([k, l]) => l.map((_, i) => k + i)), mai = tutte.filter((x) => !viste.has(x)); console.log(`${N} partite, ${(frasi / N).toFixed(0)} frasi a partita su ${(azioni / N).toFixed(0)} azioni; ${tutte.length} frasi, mai uscite: ${mai.join(', ') || 'nessuna'}. La più lunga: ${lungo.n} caratteri`);
