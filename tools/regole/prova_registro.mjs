// Prova del salvataggio: partite intere tra computer annotate dal Registro, passate da JSON come nella memoria del browser, interrotte in un punto qualsiasi e rifatte.
// Lo stato rifatto dev'essere identico a quello lasciato, e la partita deve poter continuare fino in fondo. Uso: node tools/regole/prova_registro.mjs [PARTITE]
import fs from 'node:fs'; import assert from 'node:assert'; import { createRequire } from 'node:module';
import { squadreACaso } from '../../src/regole/partita.js'; import { scegli } from '../../src/regole/computer.js'; import { Registro, rifai } from '../../src/regole/registro.js'; import { impronta } from '../../src/rete/incontro.js';
const { generaArena, casuale } = createRequire(import.meta.url)('../../src/arene/generatore.js'), serata = JSON.parse(fs.readFileSync(new URL('../../assets/arene/studio-zenit/prima-serata.json', import.meta.url)));
const mappa = (n) => (n ? generaArena(n) : serata), PARTITE = +process.argv[2] || 60, fasi = {}; let tagli = 0, peso = 0, tempo = 0, azioni = 0;
// tutto quello che la partita ricorda, non solo l'impronta
const foto = (p) => JSON.stringify([impronta(p), p.fase, p.pedine, p.squadre, p.scelti, p.aree, [...p.spenti], p.premi, p.usate, p.reazione, p.sospeso, p.bandiere, p.ordine, p.pianta.lv, [...p.pianta.colpi], [...p.pianta.aggiunte], p.inizio, p.gratis, p.mosso]);
for (let s = 1; s <= PARTITE; s++) {
  const caso = casuale(s), arena = [0, s, 100000 + s][s % 3]; let r = new Registro({ arena, squadre: s % 2 ? null : squadreACaso(caso), mappa, caso });
  while (r.partita.fase !== 'fine') {
    const p = r.partita, a = scegli(p, ['facile', 'normale', 'difficile'][s % 3]), n = r.azioni.length; r.fai(a); assert(r.azioni.length === n + 1);
    assert.throws(() => r.fai({ tipo: 'sbagliata' })); assert(r.azioni.length === n + 1, 'un errore non si annota');
    if (caso() < 0.06 || ['ritiro', 'reazione', 'rientro'].includes(p.fase) && caso() < 0.3) { // si chiude il gioco qui
      const testo = JSON.stringify(r.salvata()), t = performance.now(), q = rifai(JSON.parse(testo), mappa, { caso }); tempo = Math.max(tempo, performance.now() - t); assert.equal(foto(q.partita), foto(p)); assert.equal(JSON.stringify(q.salvata()), testo); r = q; tagli++; fasi[p.fase] = (fasi[p.fase] || 0) + 1;
    }
  }
  const testo = JSON.stringify(r.salvata()); peso = Math.max(peso, testo.length); azioni = Math.max(azioni, r.azioni.length); assert.equal(foto(rifai(JSON.parse(testo), mappa).partita), foto(r.partita));
for (const guasta of [(x) => x.c.pop(), (x) => x.c.push(0.5), (x) => { x.h ^= 1; }]) { const rotta = JSON.parse(testo); guasta(rotta.azioni.find((x) => x.c.length)); assert.throws(() => rifai(rotta, mappa), 'un registro rovinato si riconosce'); }
}
console.log(`${PARTITE} partite, ${tagli} interruzioni riprese identiche:`, fasi, `Al massimo ${azioni} azioni, ${(peso / 1000).toFixed(0)} kB, ${tempo.toFixed(0)} ms per rifarla.`);
