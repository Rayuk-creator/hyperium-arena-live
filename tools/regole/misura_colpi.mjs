// I colpi di ogni campione, arma per arma: quanti a partita, dadi d'attacco e di difesa, quante volte vanno a segno, sono parati o mancati, danni; e il confronto con la probabilità mostrata dal gioco.
// Uso: node tools/regole/misura_colpi.mjs DA A [id di un campione, per il dettaglio] ; LIVELLO=normale cambia il computer, SCELTA=si squadre a turno, MOD come in torneo.mjs
// ritirati: colpi in cui una squadra ha speso Hype per ritirare dei dadi (fuori dal confronto con la probabilità, che non ne tiene conto)
import fs from 'node:fs'; import { createRequire } from 'node:module';
import { Pianta } from '../../src/regole/pianta.js'; import { Partita, squadreACaso, NODUS } from '../../src/regole/partita.js'; import { scegli } from '../../src/regole/computer.js'; import { CAMPIONI as C } from '../../src/regole/campioni.js'; import { ABILITA as X } from '../../src/regole/abilita.js'; import { SPONSOR } from '../../src/regole/sponsor.js'; import { previsione } from '../../src/regole/dadi.js';
const { generaArena, casuale } = createRequire(import.meta.url)('../../src/arene/generatore.js'), [, , da = 1, a = 101, chi] = process.argv, livello = process.env.LIVELLO || 'difficile', coppie = Object.keys(SPONSOR).flatMap((x) => Object.keys(SPONSOR).filter((y) => y !== x).map((y) => [x, y]));
if (process.env.MOD) eval(process.env.MOD);
const armi = {}, partite = {}, zero = {}, motivi = {}, difese = {}, aree = {}, casi = {};
for (let s = +da; s < +a; s++) {
  const caso = casuale(s), p = new Partita(new Pianta(generaArena(s)), process.env.SCELTA === 'si' ? null : squadreACaso(caso), caso), qui = {}; let ritiro = false, vigile = false;
  while (p.fase === 'scelta') p.fai(scegli(p, livello)); for (const id of coppie[s % coppie.length]) p.fai({ tipo: 'sponsor', id });
  while (p.fase !== 'fine') for (const e of p.fai(scegli(p, livello))) {
    if (e.tipo === 'ritirato') ritiro = true; if (e.tipo === 'vigile') vigile = true; if (e.tipo === 'scambio') vigile = false; if (e.tipo === 'area') aree[e.cosa] = (aree[e.cosa] || 0) + 1; if (e.tipo !== 'attacco') continue; const r = ritiro, v = vigile; ritiro = vigile = false; if (e.j === undefined) continue;
    const id = p.pedine[e.i].id, w = armi[`${p.pedine[e.i].nome}: ${v ? 'Occhio vigile' : e.arma.nome}`] ||= { n: 0, A: 0, D: 0, segno: 0, parati: 0, mancati: 0, danni: 0, rit: 0, puri: 0, att: 0, oss: 0 }, g = qui[id] ||= { n: 0, danni: 0 };
    w.n++; w.A += e.A.length; w.D += e.D.length; w.danni += e.danno; g.n++; g.danni += e.danno; if (e.danno) w.segno++; else if (e.A.some((d) => d > 3)) w.parati++; else w.mancati++;
    if (r) w.rit++; else { w.puri++; w.att += previsione(e.A.length, e.D.length, e.arma.critico || 1).colpisce; w.oss += e.danno ? 1 : 0; }
    if (id === chi) { for (const [m] of [...e.piu, ...e.meno]) { const k = m.replace(/^Dietro .*/, 'Dietro un campione'); motivi[k] = (motivi[k] || 0) + 1; } const k = `${e.A.length} contro ${e.D.length}`; difese[k] = (difese[k] || 0) + 1;
      const ha = (x) => e.piu.some(([m]) => m === x), c = `${ha('A fuoco') ? 'da lontano (A fuoco)' : 'da vicino'}${ha('Più in alto') ? ', più in alto' : ''}${e.meno.length ? ', bersaglio al riparo o in Guardia' : ''}`, z = casi[c] ||= { n: 0, segno: 0, danni: 0, prev: 0 }; z.n++; z.danni += e.danno; if (e.danno) z.segno++; z.prev += previsione(e.A.length, e.D.length, e.arma.critico || 1).colpisce; }
  }
  for (const q of p.pedine) { const x = partite[q.id] ||= { nome: q.nome, n: 0, colpi: 0, danni: 0, zero: 0 }, g = qui[q.id] || { n: 0, danni: 0 }; x.n++; x.colpi += g.n; x.danni += g.danni; if (!g.danni) x.zero++; }
}
const pc = (x, n) => Math.round(x / n * 100);
console.table(Object.fromEntries(Object.entries(armi).sort().map(([k, w]) => [k, { colpi: w.n, 'dadi att.': +(w.A / w.n).toFixed(2), 'dadi dif.': +(w.D / w.n).toFixed(2), 'a segno %': pc(w.segno, w.n), 'parati %': pc(w.parati, w.n), 'mancati %': pc(w.mancati, w.n), 'danni a colpo': +(w.danni / w.n).toFixed(2), 'ritirati %': pc(w.rit, w.n), 'previsti %': +(w.att / w.puri * 100).toFixed(1), 'usciti %': +(w.oss / w.puri * 100).toFixed(1) }])));
console.table(Object.fromEntries(Object.values(partite).sort((x, y) => y.danni / y.n - x.danni / x.n).map((x) => [x.nome, { partite: x.n, 'colpi a partita': +(x.colpi / x.n).toFixed(1), 'danni a partita': +(x.danni / x.n).toFixed(1), 'partite con 0 danni %': +(x.zero / x.n * 100).toFixed(1) }])));
if (chi) { console.table(Object.fromEntries(Object.entries(casi).sort((x, y) => y[1].n - x[1].n).map(([k, z]) => [k, { colpi: z.n, 'previsti %': pc(z.prev, z.n), 'a segno % (con i ritiri)': pc(z.segno, z.n), 'danni a colpo': +(z.danni / z.n).toFixed(2) }]))); console.log('Aree messe:', aree); console.log('Modificatori:', motivi); console.log('Dadi:', Object.fromEntries(Object.entries(difese).sort((x, y) => y[1] - x[1]))); }
