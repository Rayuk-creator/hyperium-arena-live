// Prova della Stagione: calendario, classifica, semifinali, finale, posto d'arrivo e salvataggio, su migliaia di stagioni con risultati a caso; poi le regole delle squadre rivali.
// Uso: node tools/regole/prova_stagione.mjs [STAGIONI]
import assert from 'node:assert'; import { createRequire } from 'node:module';
import { RIVALI, TU, GIORNATE, SEMIFINALE, FINALE, avversaria, classifica, creaStagione, luogo, miaPartita, partite, posto, registra } from '../../src/regole/stagione.js'; import { RISULTATI } from '../../src/regole/stagione-risultati.js'; import { CAMPIONI, quantiRuolo } from '../../src/regole/campioni.js'; import { SPONSOR } from '../../src/regole/sponsor.js';
const { casuale } = createRequire(import.meta.url)('../../src/arene/generatore.js'), N = +process.argv[2] || 4000, posti = {}, campioni = {}; let giocate = 0;
for (const [id, R] of Object.entries(RIVALI)) { assert.equal(new Set(R.beniamini).size, 4); assert(Object.hasOwn(SPONSOR, R.sponsor)); for (const c of R.beniamini) assert(CAMPIONI[c], id); for (const c of R.beniamini) assert(R.beniamini.filter((x) => CAMPIONI[x].ruolo === CAMPIONI[c].ruolo).length <= quantiRuolo(CAMPIONI[c].ruolo), `${id}: squadra non regolare`); }
for (const l of Object.values(RISULTATI)) for (const m of l) { assert(m.length >= 20); for (const [a, b, v] of m) assert(a >= 0 && b >= 0 && (v === 0 ? a === b : a === b || v === Math.sign(a - b))); }
for (let k = 1; k <= N; k++) {
  const caso = casuale(k), forte = caso(); let s = creaStagione({ nome: 'Prova', livello: 'normale', caso }), mie = 0; assert.equal(s.calendario.length, GIORNATE); const viste = new Set(), coppie = new Set();
  for (const g of s.calendario) { assert.equal(new Set(g.flat()).size, 6, 'ogni squadra gioca una volta a giornata'); for (const c of g) { assert(c[1] !== TU); coppie.add([...c].sort().join()); } } assert.equal(coppie.size, 15, 'tutti contro tutti');
  s.arene.forEach((a, g) => assert.equal(a > 100000, luogo(g) === 1)); assert.equal(luogo(FINALE), 0);
  while (!s.finita) {
    const g = s.giornata, m = miaPartita(s); assert(m, 'se la stagione continua ho una partita'); assert.equal(avversaria(s), m[1]); if (g < GIORNATE) viste.add(m[1]); mie++; const c = classifica(s), semi = g === SEMIFINALE ? c.slice(0, 4).map((x) => x.id) : null; if (semi) assert.deepEqual(partite(s).map((x) => [...x].sort().join()).sort(), [[semi[0], semi[3]].sort().join(), [semi[1], semi[2]].sort().join()].sort());
    const v = caso() < forte ? 'A' : caso() < 0.05 ? null : 'B', x = 4 + Math.floor(caso() * 8), y = Math.floor(caso() * x); registra(s, v === 'A' ? { pa: x, pb: y, vince: v } : v ? { pa: y, pb: x, vince: v } : { pa: x, pb: x, vince: null }, caso); s = JSON.parse(JSON.stringify(s));
    const t = classifica(s); assert.equal(t.length, 6); assert(t.every((z, i) => !i || t[i - 1].punti >= z.punti)); assert.equal(t.reduce((q, z) => q + z.fatti - z.subiti, 0), 0); assert(t.every((z) => z.g === Math.min(s.esiti.length, GIORNATE) && z.v + z.n + z.p === z.g)); if (g >= SEMIFINALE && s.esiti[g].some((e) => e.a === TU && !e.vince)) assert(s.esiti[g].every((e) => e.passa));
  }
  assert.equal(viste.size, 5, 'ognuna una volta'); assert.equal(s.esiti.length, 7, 'la stagione arriva in fondo anche senza di me'); const p = posto(s), io = classifica(s).findIndex((x) => x.id === TU) + 1; assert(p > 4 ? p === io && mie === 5 : mie === (p < 3 ? 7 : 6), `posto ${p}, partite ${mie}`); if (p === 1) assert.equal(s.campione, TU); else assert(s.campione !== TU);
  posti[p] = (posti[p] || 0) + 1; campioni[s.campione] = (campioni[s.campione] || 0) + 1; giocate += mie;
}
console.log(`${N} stagioni regolari, ${(giocate / N).toFixed(1)} puntate a testa. Posti:`, posti, 'Campioni:', campioni);
