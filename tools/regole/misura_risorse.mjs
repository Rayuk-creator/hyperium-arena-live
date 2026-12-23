// Come si usano Hype, sponsor e Nodus nelle partite tra computer.
// Uso: node tools/regole/misura_risorse.mjs [livello] [DA A] ; per esempio: normale 1 81
import fs from 'node:fs'; import { createRequire } from 'node:module';
import { Pianta } from '../../src/regole/pianta.js'; import { Partita, squadreACaso, NODUS } from '../../src/regole/partita.js'; import { scegli } from '../../src/regole/computer.js';
const { generaArena, casuale } = createRequire(import.meta.url)('../../src/arene/generatore.js'), serata = JSON.parse(fs.readFileSync(new URL('../../assets/arene/studio-zenit/prima-serata.json', import.meta.url)));
const [, , livello = 'normale', da = 1, a = 81] = process.argv, t = { hype: 0, vince: 0, perde: 0, ritiri: 0, azioni: 0, colpi: 0, avanzo: 0, attivazioni: 0, nodus: 0, visNodus: 0, per: {}, livelli: {}, avanti: 0, rimonte: 0 }; let n = 0; if (process.env.MOD) eval(process.env.MOD);
for (let s = +da; s < +a; s++) {
  const caso = casuale(s), p = new Partita(new Pianta(s % 2 ? serata : generaArena(s)), squadreACaso(caso), caso), g = { A: 0, B: 0 }; let dopo2 = 0;
  while (p.fase !== 'fine') {
    const i = p.attiva, ev = p.fai(scegli(p, livello));
    if (i >= 0 && p.attiva !== i) t.attivazioni++;
    for (const e of ev) {
      if (e.tipo === 'hype') { g[e.sq] += e.n; t.hype += e.n; } if (e.tipo === 'ritirato') t.ritiri++; if (e.tipo === 'azione') t.azioni++; if (e.tipo === 'colpo') t.colpi++;
      if (e.tipo === 'nodus') { t.nodus++; t.visNodus += e.vis; const id = p.pedine[e.i].id, l = p.pianta.lv[Math.floor(e.k / 16)][e.k % 16]; t.per[id] = (t.per[id] || 0) + 1; t.livelli[l] = (t.livelli[l] || 0) + 1; }
      if (e.tipo === 'fineRound' && e.n === 2) dopo2 = p.squadre.A.punti - p.squadre.B.punti;
    }
  }
  n++; t.avanzo += p.squadre.A.hype + p.squadre.B.hype; if (p.vince) { t.vince += g[p.vince]; t.perde += g[p.vince === 'A' ? 'B' : 'A']; if (dopo2) { t.avanti++; if ((dopo2 > 0 ? 'A' : 'B') !== p.vince) t.rimonte++; } }
}
const x = (v) => +(v / n).toFixed(2);
console.log(`${n} partite, ${livello}. A partita, due squadre insieme: Hype ${x(t.hype)}, ritiri ${x(t.ritiri)}, azioni in più ${x(t.azioni)}, colpi di scena ${x(t.colpi)} su 2, Hype avanzato ${x(t.avanzo)}`);
console.log(`Hype di chi vince contro chi perde: ${(t.vince / t.perde).toFixed(2)} volte. Rimonte di chi era sotto dopo il round 2: ${t.rimonte} su ${t.avanti}. Nodus assorbiti a partita: ${x(t.nodus)} su 20, in ${Math.round(t.nodus / t.attivazioni * 100)} attivazioni su 100; Vis presa ${x(t.visNodus)}. Per livello:`, t.livelli, 'per campione:', t.per);
