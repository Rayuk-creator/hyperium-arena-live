// Gioca la lezione guidata dall'inizio alla fine e controlla che ogni passo sia possibile e che i punti siano quelli scritti nei testi.
// Uso, dopo ogni modifica alle regole o a src/motore/lezione.js: node tools/regole/prova_lezione.mjs
import fs from 'node:fs'; import assert from 'node:assert/strict'; import { creaLezione } from '../../src/motore/lezione.js';
const mappa = JSON.parse(fs.readFileSync(new URL('../../assets/arene/studio-zenit/prima-serata.json', import.meta.url))), l = creaLezione(mappa), p = l.partita, storia = [];
const attese = { 11: () => assert.equal(p.squadre.A.hype, 3), 12: () => assert.equal(p.pedine[3].integrita, 5), 13: () => assert.equal(p.danniOra(), 3), 14: () => assert.equal(p.squadre.A.punti, 1), 15: () => { assert.equal(p.pedine[1].energia, 3); assert.ok(p.pedine[1].risuona); assert.ok(!p.acceso(p.cella(1))); }, 20: () => assert.deepEqual([p.squadre.A.punti, p.squadre.B.punti, p.turno, p.round], [2, 0, 'B', 2]), 25: () => assert.equal(p.pedine[0].energia, 2), 28: () => { assert.equal(p.pedine[2].integrita, 3); assert.equal(p.azioni, 1); } };
while (!l.passo().fine) {
  const s = l.passo(), n = l.n; attese[n]?.(); if (s.leggi || s.fa?.tipo === 'seleziona') { l.avanza(); continue; }
  const a = s.auto || s.fa; if (s.fa) assert.ok(l.lecita(a)); l.prepara(); try { if (p.attiva < 0 && a.i !== undefined && ['muovi', 'attacca', 'abilita', 'guardia'].includes(a.tipo)) p.fai({ tipo: 'attiva', i: a.i }); storia.push(...p.fai(a.tipo === 'schiera' || a.tipo === 'rientra' || a.tipo === 'attiva' ? a : { ...a, i: undefined }).map((e) => e.tipo)); } catch (e) { throw new Error(`Passo ${n} (${a.tipo}): ${e.message}`); } l.avanza();
}
assert.deepEqual([p.squadre.A.punti, p.squadre.B.punti], [4, 0]); assert.equal(storia.filter((x) => x === 'ko').length, 2); console.log(`Lezione: ${l.quanti} passi, tutti possibili; finisce ${p.squadre.A.punti} a ${p.squadre.B.punti}, Hype ${p.squadre.A.hype}.`);
