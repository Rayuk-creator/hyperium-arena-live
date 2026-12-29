// Prova della pagella: i conti rifatti dal registro devono tornare con la partita. Dice anche chi diventa campione della puntata, per ruolo.
// Uso: node tools/regole/prova_pagella.mjs [PARTITE]
import fs from 'node:fs'; import assert from 'node:assert'; import { createRequire } from 'node:module';
import { Partita } from '../../src/regole/partita.js'; import { scegli } from '../../src/regole/computer.js'; import { Registro } from '../../src/regole/registro.js'; import { pagella, appunti } from '../../src/regole/pagella.js'; import { CAMPIONI } from '../../src/regole/campioni.js';
const { generaArena, casuale } = createRequire(import.meta.url)('../../src/arene/generatore.js'), serata = JSON.parse(fs.readFileSync(new URL('../../assets/arene/studio-zenit/prima-serata.json', import.meta.url)));
const mappa = (n) => (n ? generaArena(n) : serata), PARTITE = +process.argv[2] || 120, per = {}, note = {}; let vinceMigliore = 0, decise = 0, tempo = 0;
for (let s = 1; s <= PARTITE; s++) {
  const caso = casuale(s), arena = s % 2 ? s : 100000 + s, r = new Registro({ arena, mappa, caso }), T = { A: { danni: 0, cure: 0 }, B: { danni: 0, cure: 0 } }; let vita = [];
  while (r.partita.fase !== 'fine') {
    const p = r.partita, prima = p.pedine.map((q) => q.integrita), ev = r.fai(scegli(p, 'normale')); if (!vita.length) vita = p.pedine.map((q) => q.massimo);
    // l'Integrità tolta in tutto, contata in un altro modo: quella che manca dopo ogni azione, più le cure
    for (const e of ev) if (e.tipo === 'curato') T[p.pedine[e.i].sq].cure += e.n; else if (e.tipo === 'mosso' && e.danno) T[p.pedine[e.i].sq].soli = (T[p.pedine[e.i].sq].soli || 0) + e.danno;
    p.pedine.forEach((q, i) => { if (prima[i] === undefined) return; const cure = ev.filter((e) => e.tipo === 'curato' && e.i === i).reduce((t, e) => t + e.n, 0), torna = ev.some((e) => e.tipo === 'rientrato' && e.i === i); if (!torna) T[q.sq === 'A' ? 'B' : 'A'].danni += prima[i] + cure - q.integrita; });
  }
  const p = r.partita, t = performance.now(), g = pagella(JSON.parse(JSON.stringify(r.salvata())), mappa); tempo = Math.max(tempo, performance.now() - t);
  for (const sq of 'AB') {
    const S = g.squadre[sq], io = p.squadre[sq], loro = sq === 'A' ? 'B' : 'A', somma = (k) => g.campioni.filter((x) => x.sq === sq).reduce((a, x) => a + x[k], 0);
    assert.equal(S.punti, io.punti); assert.equal(S.guadagnato - S.speso, io.hype, `Hype, seme ${s}`); assert.equal(S.chiamato, io.usato); assert.equal(somma('danni'), S.danni); assert.equal(somma('cure'), S.cure); assert.equal(somma('consegne'), S.consegne);
    assert.equal(S.danni, T[sq].danni - (T[loro].soli || 0), `danni, seme ${s}`); assert(S.cure <= T[sq].cure); assert(somma('ko') <= S.ko); assert.equal(g.campioni.filter((x) => x.sq === loro).reduce((a, x) => a + x.subiti, 0), S.ko);
    const presi = somma('punti'), soli = S.ko - somma('ko'); assert(Math.abs(presi - (S.punti - soli)) < 1e-9 || soli, `punti, seme ${s}: ${presi} ${S.punti}`); for (const a of appunti(g, sq)) note[a.tipo] = (note[a.tipo] || 0) + 1;
  }
  const x = CAMPIONI[g.migliore.id].ruolo; per[x] = (per[x] || 0) + 1; if (g.vince) { decise++; if (g.migliore.sq === g.vince) vinceMigliore++; }
}
console.log(`${PARTITE} pagelle: tutti i conti tornano (punti, danni, cure, K.O., consegne, Hype). Al massimo ${tempo.toFixed(0)} ms.`);
console.log('Campione della puntata, per ruolo:', per, `è della squadra che vince ${Math.round(vinceMigliore / decise * 100)} volte su 100. Appunti:`, note);
