// Gioca molte partite computer contro computer e controlla le regole a ogni azione.
// Uso: node tools/regole/prova_partite.mjs [quante]
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { Pianta, N, vicino, DIREZIONI } from '../../src/regole/pianta.js';
import { Partita, squadreACaso } from '../../src/regole/partita.js';
import { CAMPIONI } from '../../src/regole/campioni.js';
import { scegli } from '../../src/regole/computer.js';
const require = createRequire(import.meta.url), { generaArena, casuale } = require('../../src/arene/generatore.js');
const serata = JSON.parse(fs.readFileSync(new URL('../../assets/arene/studio-zenit/prima-serata.json', import.meta.url)));
// le statistiche devono essere quelle delle schede
for (const f of fs.readdirSync('docs/campioni').filter((x) => /^\d/.test(x))) {
  const t = fs.readFileSync('docs/campioni/' + f, 'utf8'), id = Object.keys(CAMPIONI).find((k) => f.includes(k)), v = t.split('\n').find((l) => /^\|( \d+ \|){4}$/.test(l)).match(/\d+/g).map(Number), c = CAMPIONI[id];
  assert.deepEqual([c.passo, c.guardia, c.integrita, c.vis], v, f); assert(t.includes('**Ruolo:** ' + c.ruolo), f);
}
// salti: dal tetto dell'insegna (livello 3) a terra = 2 danni; con la scala nessuno
{ const p = new Partita(new Pianta(serata), squadreACaso(() => 0.5), () => 0.3); p.pedine.forEach((q, i) => { q.r = 8; q.c = i; }); const q = p.pedine[0]; Object.assign(q, { r: 13, c: 1, passo: 4, integrita: 9 });
  const g = p.arrivi(0); assert.equal(g.get(12 * N + 2).danno, 0, 'scala'); assert.equal(g.get(14 * N + 2).danno, 2, 'salto'); }
const quante = +process.argv[2] || 300, conta = { A: 0, B: 0, pari: 0 }, primo = { si: 0, no: 0 }; let azioni = 0, tMax = 0, punti = 0, danni = 0;
for (let s = 1; s <= quante; s++) {
  const caso = casuale(s), p = new Partita(new Pianta(s % 2 ? serata : generaArena(s)), squadreACaso(caso), caso); let giri = 0;
  while (p.fase !== 'fine') {
    assert(++giri < 400, 'partita infinita, seme ' + s); const t = performance.now(), a = scegli(p); tMax = Math.max(tMax, performance.now() - t);
    const ev = p.fai(a); azioni++;
    for (const e of ev) if (e.tipo === 'mosso') { const passo = p.pedine[e.i].passo; let costo = 0; danni += e.danno;
      for (let j = 1; j < e.celle.length; j++) { const [r, c] = [Math.floor(e.celle[j - 1] / N), e.celle[j - 1] % N], d = DIREZIONI.find((x) => { const [a1, b1] = vicino(r, c, x); return a1 * N + b1 === e.celle[j]; }); assert(d, 'salto di esagono'); const su = p.pianta.lv[Math.floor(e.celle[j] / N)][e.celle[j] % N] - p.pianta.lv[r][c]; assert(su < 2 || p.pianta.scale.get(e.celle[j - 1]) === d, 'salita senza scala'); costo += 1 + Math.max(0, su); }
      assert(costo <= passo, 'più del Passo'); }
    const su = p.pedine.filter((q) => q.r >= 0); assert.equal(new Set(su.map((q) => q.r * N + q.c)).size, su.length, 'due campioni nello stesso esagono');
    assert(su.every((q) => !p.pianta.bloccato(q.r, q.c) && q.integrita > 0 && q.energia <= q.vis));
  }
  assert.equal(p.round <= 5, true); conta[p.vince || 'pari']++; punti += p.squadre.A.punti + p.squadre.B.punti;
}
console.log(`${quante} partite finite, ${azioni} azioni valide; vince A ${conta.A}, B ${conta.B}, pari ${conta.pari}; punti in tutto a partita ${(punti / quante).toFixed(1)}; danni da caduta ${danni}; scelta più lenta ${tMax.toFixed(0)} ms`);
