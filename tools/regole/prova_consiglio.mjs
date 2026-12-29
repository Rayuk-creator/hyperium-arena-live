// Prova del «Consiglio»: in partite intere, a ogni decisione della squadra A, il consiglio dev'essere una mossa valida, sempre la stessa se lo si richiede, e non deve cambiare niente della partita né dei dadi.
// Poi la partita va avanti seguendo il consiglio. Uso: node tools/regole/prova_consiglio.mjs [PARTITE] [mostra]
import fs from 'node:fs'; import assert from 'node:assert'; import { createRequire } from 'node:module';
import { scegli } from '../../src/regole/computer.js'; import { Registro, rifai } from '../../src/regole/registro.js'; import { consiglia } from '../../src/motore/consiglio.js';
const { generaArena, casuale } = createRequire(import.meta.url)('../../src/arene/generatore.js'), serata = JSON.parse(fs.readFileSync(new URL('../../assets/arene/studio-zenit/prima-serata.json', import.meta.url)));
const mappa = (n) => (n ? generaArena(n) : serata), PARTITE = +process.argv[2] || 60, mostra = process.argv[3], tipi = {}, frasi = new Map(), vinte = { A: 0, B: 0, pari: 0 }; let lento = 0, tot = 0, n = 0, generici = 0;
const foto = (p) => JSON.stringify([p.fase, p.pedine, p.squadre, p.scelti, p.aree, [...p.spenti], p.premi, p.usate, p.azioni, p.attacchi, p.attiva, p.turno, p.reazione, p.sospeso, p.bandiere, p.pianta.lv, [...p.pianta.colpi], [...p.pianta.aggiunte]]);
for (let s = 1; s <= PARTITE; s++) {
  const caso = casuale(s), arena = [0, s, 100000 + s][s % 3]; let chiesti = 0; const conta = () => { chiesti++; return caso(); }, r = new Registro({ arena, mappa, caso: conta }), p = r.partita;
  while (p.fase !== 'fine') {
    if (p.turno === 'B') { r.fai(scegli(p, 'normale')); continue; }
    const prima = foto(p), dadi = chiesti, t = performance.now(), c = consiglia(p), ms = performance.now() - t; lento = Math.max(lento, ms); tot += ms; n++;
    assert.equal(foto(p), prima, `il consiglio cambia la partita, seme ${s}`); assert.equal(chiesti, dadi, 'il consiglio consuma i dadi'); assert.deepEqual(consiglia(p), c);
    assert(c.testo && c.motivi.length > 0 && c.motivi.length < 3 && c.motivi.every((x) => typeof x === 'string' && x && !/undefined|null|NaN|\[object/.test(x)), JSON.stringify(c)); if (c.motivi.some((x) => /computer Difficile|mossa utile/.test(x))) generici++;
    tipi[c.a.tipo] = (tipi[c.a.tipo] || 0) + 1; const v = c.motivi.join('; '), chiave = c.a.tipo + (c.a.quale ? ':' + p.pedine[c.i][c.a.quale].id : ''); if (!frasi.has(chiave)) frasi.set(chiave, new Set()); if (frasi.get(chiave).size < 4) frasi.get(chiave).add(`${c.testo}. ${v}`);
    if (p.fase === 'attivazioni' && p.attiva < 0) r.fai({ tipo: 'attiva', i: c.i }); if (c.a.tipo !== 'attiva') r.fai(c.a);
  }
  vinte[p.vince || 'pari']++;
}
console.log(`${PARTITE} partite, ${n} consigli, tutti validi e senza effetti sulla partita. In media ${(tot / n).toFixed(0)} ms, al massimo ${lento.toFixed(0)}. Senza un motivo preciso: ${(generici / n * 100).toFixed(1)}%.`);
console.log('Tipi:', tipi, 'Chi segue sempre il consiglio contro il computer Normale:', vinte); if (mostra) for (const [k, l] of [...frasi].sort()) for (const x of l) console.log(`  [${k}] ${x}`);
