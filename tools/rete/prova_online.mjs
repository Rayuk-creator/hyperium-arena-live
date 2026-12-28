// Gioca partite online senza browser: due Incontri uniti da un filo finto che ritarda, cade e fa ricaricare le pagine.
// Uso: node tools/rete/prova_online.mjs [quante]
import fs from 'node:fs'; import assert from 'node:assert/strict'; import { createRequire } from 'node:module';
import { Incontro, impronta, pulita } from '../../src/rete/incontro.js'; import { VERSIONE } from '../../src/rete/versione.js'; import { scegli } from '../../src/regole/computer.js'; import { calcola } from './versione.mjs';
assert.equal(VERSIONE, calcola(), 'regole cambiate: esegui node tools/rete/versione.mjs');
const { generaArena, casuale } = createRequire(import.meta.url)('../../src/arene/generatore.js'), serata = JSON.parse(fs.readFileSync(new URL('../../assets/arene/studio-zenit/prima-serata.json', import.meta.url)));
const mappa = (s) => (s ? generaArena(s) : serata), copia = (m) => JSON.parse(JSON.stringify(m));
// messaggi sbagliati o truccati
for (const a of [null, 3, {}, { tipo: 'constructor' }, { tipo: '__proto__' }, { tipo: 'muovi', r: 1.5, c: 2 }, { tipo: 'abilita', quale: 'armi', k: 3 }, { tipo: 'ritira', dadi: 'x' }, { tipo: 'colpo', celle: Array(99).fill(1) }]) assert.equal(pulita(a), null);
assert.deepEqual(pulita({ tipo: 'muovi', i: 7, r: 1, c: 2 }), { tipo: 'muovi', r: 1, c: 2 }, 'non si muove il campione di un altro');
const quante = +process.argv[2] || 60; let mosse = 0, cadute = 0, ricariche = 0, max = 0, rivincite = 0, rifiuti = 0;
for (let g = 1; g <= quante; g++) {
  const rnd = casuale(g * 7919), filo = { su: false, epoca: 0, coda: [] }, lati = {}; let salvata = null;
  const crea = (lato) => { const x = new Incontro({ lato, mappa, caso: rnd, invia: (m) => { if (filo.su) { filo.coda.push({ a: lato === 'A' ? 'B' : 'A', m: copia(m), e: filo.epoca }); max = Math.max(max, JSON.stringify(m).length); } }, su: { comincia() {}, mosse() {}, cambia() {}, libera(t) { if (t) rifiuti++; }, ferma: (t) => { throw new Error(t); } } }); x.opzioni = { arena: ['caso', 'mercato', 0][g % 3], aCaso: g % 2 === 0 }; return x; };
  const collega = (si) => { filo.su = si; filo.epoca++; filo.coda = []; lati.A.filo(si); lati.B.filo(si); };
  lati.A = crea('A'); lati.B = crea('B'); collega(true); let giri = 0, prima = '';
  while (giri++ < 60000) {
    if (rnd() < 0.004) { collega(false); cadute++; if (rnd() < 0.4) { const l = rnd() < 0.5 && lati.A.inizio ? 'A' : 'B'; ricariche++; if (l === 'A') { salvata = copia(lati.A.salvata()); lati.A = crea('A'); lati.A.riprendi(salvata); } else lati.B = crea('B'); } }
    if (!filo.su && rnd() < 0.2) collega(true);
    if (filo.coda.length && rnd() < 0.7) { const x = filo.coda.shift(); lati[x.a].arrivato(x.m); }
    for (const l of 'AB') {
      const x = lati[l]; if (rnd() < 0.5) x.prossima(); const p = x.partita; if (!p || x.coda.length || x.chiesta || !x.collegato) continue;
      if (p.fase === 'fine') { if (!x.pronti[l]) x.ancora(); continue; }
      if (p.turno !== l || rnd() < 0.3) continue;
      if (l === 'B' && rnd() < 0.01) { x.gioca([{ tipo: 'schiera', i: 0, r: 0, c: 0 }]); continue; } // mossa non valida: deve tornare indietro
      const caso = p.caso; p.caso = rnd; let a; try { a = scegli(p, 'facile'); } finally { p.caso = caso; } const r = x.gioca([a]); if (r) assert.equal(r.errore, null); mosse++;
    }
    const { A, B } = lati; if (A.inizio && B.inizio?.id === A.inizio.id && A.registro.length === B.registro.length && !filo.coda.length) { assert.equal(impronta(A.partita), impronta(B.partita)); prima ||= A.inizio.id; if (prima !== A.inizio.id && A.registro.length > 3) { rivincite++; break; } }
  }
  assert(giri < 60000, `partita ${g} non finita`);
}
console.log(`${quante} partite e ${rivincite} rivincite, ${mosse} mosse, ${cadute} cadute, ${ricariche} pagine ricaricate, ${rifiuti} mosse rifiutate: sempre uguali sulle due pagine. Messaggio più lungo ${max} caratteri.`);
