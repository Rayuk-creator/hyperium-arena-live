// Le zone contese allo Studio Zenit: quante volte a fine round sono pari, chi prende il punto, e come vanno i campioni con le zone.
// Uso: node tools/regole/misura_zone.mjs DA A [livello]     (2 partite per seme; numeri della regola di prima e di quella di oggi in docs/design.md, «Zone»)
import { createRequire } from 'node:module';
import { Pianta } from '../../src/regole/pianta.js'; import { Partita, squadreACaso } from '../../src/regole/partita.js'; import { scegli } from '../../src/regole/computer.js'; import { CAMPIONI as C } from '../../src/regole/campioni.js'; import { SPONSOR } from '../../src/regole/sponsor.js';
const { generaArena, casuale } = createRequire(import.meta.url)('../../src/arene/generatore.js'), [, , da = 1, a = 101, livello = 'difficile'] = process.argv, S = Object.keys(SPONSOR);
const conta = (p, z) => { const n = { A: 0, B: 0 }; p.pedine.forEach((q, i) => { if (q.r >= 0 && p.zone[z].includes(p.cella(i))) n[q.sq]++; }); return n; };
const T = { partite: 0, zone: 0, vuote: 0, pari: 0, puntiInPari: 0, puntiInMeno: 0, puntiZone: 0, punti: 0, danni: 0, ko: 0, senzaVincitore: 0 }, per = {}; let distacco = 0;
for (let s = +da; s < +a; s++) for (const giro of [0, 1]) {
  const caso = casuale(s * 7 + giro), p = new Partita(new Pianta(generaArena(s)), squadreACaso(caso), caso); p.fai({ tipo: 'sponsor', id: S[s % 4] }); p.fai({ tipo: 'sponsor', id: S[(s + 1 + s % 3) % 4] });
  // chi c'è nelle zone si guarda quando il round si chiude, prima dei rientri
  let ultimi = null; for (const m of ['_rientri', '_finisci']) p[m] = function (ev) { ultimi = Object.fromEntries(Object.keys(p.zone).map((z) => [z, conta(p, z)])); return Partita.prototype[m].call(this, ev); };
  while (p.fase !== 'fine') {
    for (const e of p.fai(scegli(p, livello))) {
      if (e.tipo === 'attacco' && e.j !== undefined) T.danni += e.danno; if (e.tipo === 'ko') T.ko++;
      if (e.tipo === 'fineRound') for (const [z, sq] of Object.entries(e.zone)) { const n = ultimi[z]; T.zone++; if (!n.A && !n.B) T.vuote++; else if (n.A === n.B) { T.pari++; if (sq) T.puntiInPari++; } if (sq && n[sq] < n[sq === 'A' ? 'B' : 'A']) T.puntiInMeno++; if (sq) T.puntiZone++; }
    }
  }
  T.partite++; const { A, B } = p.squadre; T.punti += A.punti + B.punti; distacco += Math.abs(A.punti - B.punti); if (!p.vince) T.senzaVincitore++; for (const q of p.pedine) { const x = per[q.id] ||= { ruolo: q.ruolo, n: 0, v: 0 }; x.n++; x.v += p.vince === q.sq ? 1 : p.vince ? 0 : 0.5; }
}
const n = T.partite, f = (x, d = 2) => (x / n).toFixed(d); console.log(`${livello}: ${n} partite | a partita: zone contate ${f(T.zone, 1)}, vuote ${f(T.vuote, 1)}, pari ${f(T.pari)}, punti dati in parità ${f(T.puntiInPari)}, punti dati a chi era in meno ${f(T.puntiInMeno)}, punti dalle zone ${f(T.puntiZone)} | punti ${f(T.punti)}, danni ${f(T.danni, 1)}, K.O. ${f(T.ko)}, distacco ${f(distacco)}, pareggi ${T.senzaVincitore}`);
console.log('  ' + Object.entries(per).sort((x, y) => y[1].v / y[1].n - x[1].v / x[1].n).map(([id, x]) => `${C[id].nome.split(' ')[0]} ${(x.v / x.n * 100).toFixed(0)}%`).join(', '));
