// Due computer a confronto, o l'equilibrio dei campioni: ogni seme si gioca due volte, a squadre scambiate.
// Uso: node tools/regole/torneo.mjs DA A [altro-computer.js] ; senza il terzo dato gioca contro sé stesso e la tabella dice quanto vince ogni campione.
// LIVELLI=normale,difficile mette a confronto due livelli del computer: il primo è il «nuovo»
// NUOVI=si aggiunge i campioni in preparazione (o NUOVI=crisalide solo quelli scritti)
// MOD='C.controcorrente.integrita=9' prova una modifica (C: campioni, X: abilità, SCENA: quando il computer usa lo sponsor, NODUS, Partita). 400 partite circa 3 minuti, incertezza ±5 punti
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
import { Pianta } from '../../src/regole/pianta.js'; import { Partita, squadreACaso, NODUS } from '../../src/regole/partita.js'; import { scegli as nuovo, SCENA, LIVELLI as LIV } from '../../src/regole/computer.js'; import { CAMPIONI as C, NUOVI } from '../../src/regole/campioni.js'; import { ABILITA as X } from '../../src/regole/abilita.js'; import { SPONSOR } from '../../src/regole/sponsor.js';
const { generaArena, casuale, SALTO } = createRequire(import.meta.url)('../../src/arene/generatore.js'), serata = JSON.parse(fs.readFileSync(new URL('../../assets/arene/studio-zenit/prima-serata.json', import.meta.url))), [, , da = 1, a = 101, file] = process.argv, [l1, l2] = (process.env.LIVELLI || 'difficile,difficile').split(','), altro = file || l1 !== l2;
const vecchio = file ? (await import(pathToFileURL(path.resolve(file)))).scegli : nuovo; if (process.env.NUOVI) for (const id of process.env.NUOVI === 'si' ? Object.keys(NUOVI) : process.env.NUOVI.split(',')) C[id] = NUOVI[id]; if (process.env.MOD) eval(process.env.MOD);
// ZONE=si: al Mercato le zone al posto del ruba bandiera, per confronto
// LUOGO=0 solo arene casuali dello Studio Zenit, LUOGO=1 solo Mercato dei Canali; senza, metà «Prima serata» e metà casuali dello Studio Zenit
const mappa = (s) => (process.env.LUOGO ? generaArena(+process.env.LUOGO * SALTO + s, process.env.ZONE ? { regola: 'zone' } : undefined) : s % 2 ? serata : generaArena(s));
const primi = [0, 0], vinte = [0, 0, 0], per = {}, perS = {}, coppie = Object.keys(SPONSOR).flatMap((x) => Object.keys(SPONSOR).filter((y) => y !== x).map((y) => [x, y])); // sponsor: a rotazione, tutte le coppie; con SPONSOR=no si gioca senza
 let diff = 0, n = 0; const tot = { danni: 0, ko: 0, punti: 0 }, usi = {};
for (let s = +da; s < +a; s++) for (const lato of ['A', 'B']) {
  const caso = casuale(s), p = new Partita(new Pianta(mappa(s)), process.env.SCELTA === 'si' ? null : squadreACaso(caso), caso), di = (i) => { const q = p.pedine[i]; return per[q.id + (altro && q.sq !== lato ? ' (altro)' : '')] ||= { n: 0, danni: 0, subiti: 0, vinte: 0 }; };
  while (p.fase === 'scelta') p.fai(p.turno === lato ? nuovo(p, l1) : vecchio(p, l2)); // SCELTA=si: le squadre si scelgono a turno
  if (process.env.SPONSOR === 'no') Object.assign(p, { fase: 'schieramento', turno: p.primoSchiera }); else { const l = coppie[s % coppie.length]; p.fai({ tipo: 'sponsor', id: l[p.turno === lato ? 0 : 1] }); p.fai({ tipo: 'sponsor', id: l[p.turno === lato ? 0 : 1] }); }
  while (p.fase !== 'fine') for (const e of p.fai(p.turno === lato ? nuovo(p, l1) : vecchio(p, l2))) { if (e.tipo === 'attacco' && e.j !== undefined) di(e.i).danni += e.danno; if (e.tipo === 'ko') { di(e.i).subiti++; tot.ko++; } if (e.tipo === 'attacco' && e.j !== undefined) tot.danni += e.danno; if (e.tipo === 'abilita') usi[e.nome] = (usi[e.nome] || 0) + 1; }
  tot.punti += p.squadre.A.punti + p.squadre.B.punti;
  for (const sq of 'AB') { const S = p.squadre[sq]; if (!S.sponsor) continue; const x = perS[S.sponsor] ||= { n: 0, vinte: 0, pari: 0, usato: 0, conUso: 0, punti: 0 }; x.n++; if (p.vince === sq) x.vinte++; if (!p.vince) x.pari++; if (S.usato) { x.usato++; if (p.vince === sq) x.conUso++; } x.punti += S.punti - p.squadre[sq === 'A' ? 'B' : 'A'].punti; }
  if (p.vince) primi[p.vince === p.primoSchiera ? 0 : 1]++;
  n++; p.pedine.forEach((q, i) => { di(i).n++; if (p.vince === q.sq) di(i).vinte++; }); vinte[!p.vince ? 2 : p.vince === lato ? 0 : 1]++; diff += (p.squadre.A.punti - p.squadre.B.punti) * (lato === 'A' ? 1 : -1);
}
console.log(`${n} partite${altro ? `: nuovo ${vinte[0]}, altro ${vinte[1]}, pari ${vinte[2]}; differenza punti ${(diff / n).toFixed(2)}` : ''}`);
console.table(Object.fromEntries(Object.entries(per).sort().map(([k, x]) => [k, { 'vinte %': Math.round(x.vinte / x.n * 100), danni: +(x.danni / x.n).toFixed(1), 'K.O. subiti': +(x.subiti / x.n).toFixed(2) }])));
console.table(Object.fromEntries(Object.entries(perS).sort().map(([k, x]) => [k, { partite: x.n, 'vinte %': Math.round((x.vinte + x.pari / 2) / x.n * 100), 'usato %': Math.round(x.usato / x.n * 100), 'vinte % se usato': Math.round(x.conUso / x.usato * 100), 'differenza punti': +(x.punti / x.n).toFixed(2) }])));
console.log(`A partita: danni ${(tot.danni / n).toFixed(1)}, K.O. ${(tot.ko / n).toFixed(2)}, punti ${(tot.punti / n).toFixed(1)}. Abilità usate: ${Object.entries(usi).sort((a, b) => b[1] - a[1]).map(([k, x]) => `${k} ${(x / n).toFixed(2)}`).join(', ')}`);
console.log(`Vince chi prende il primo campione e schiera per primo: ${Math.round(primi[0] / (primi[0] + primi[1]) * 100)}%`);
