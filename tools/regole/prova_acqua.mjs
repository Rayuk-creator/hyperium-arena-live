// Prova la regola dell'acqua del Mercato dei Canali e misura quanto conta. Uso: node tools/regole/prova_acqua.mjs [quante partite, 40]
import assert from 'node:assert'; import { createRequire } from 'node:module';
import { Pianta, N, DIREZIONI, vicino, dentro } from '../../src/regole/pianta.js'; import { Partita, squadreACaso } from '../../src/regole/partita.js'; import { scegli } from '../../src/regole/computer.js';
const { generaArena, controllaArena, casuale, SALTO, luogoDi } = createRequire(import.meta.url)('../../src/arene/generatore.js'), quante = +process.argv[2] || 40, rc = (k) => [Math.floor(k / N), k % N];
let prove = 0; const ok = (x, m) => { prove++; assert(x, m); };
// ---------- numeri d'arena ----------
ok(luogoDi(0) === 'studio-zenit' && luogoDi(99999) === 'studio-zenit' && luogoDi(SALTO + 1) === 'mercato-dei-canali' && luogoDi(SALTO + 99999) === 'mercato-dei-canali', 'il numero dice il luogo');
for (let s = 1; s <= 60; s++) { const P = new Pianta(generaArena(s)); for (let k = 0; k < N * N; k++) ok(!P.acqua(...rc(k)), 'niente acqua allo Studio Zenit'); }
// ---------- costi ----------
const squadre = { A: ['controcorrente', 'campana-di-schiuma', 'mastodonte', 'vedova-di-seta'], B: ['lupo-rovente', 'riavvolgitore', 'serra-viva', 'lanterna-palude'] };
for (let s = 1; s <= 60; s++) {
  const m = generaArena(SALTO + s), P = new Pianta(m), p = new Partita(P, squadre, casuale(s)), q = p.pedine[0]; ok(controllaArena(m).ok, 'arena valida'); p.fase = 'attivazioni'; p.attiva = 0; p.azioni = 3; q.energia = q.vis;
  const bagnati = [...Array(N * N).keys()].filter((k) => P.acqua(...rc(k)) && p.libero(k)); ok(bagnati.length > 0, 'ci sono canali');
  for (const k of bagnati) {
    const [r, c] = rc(k); ok(P.livello(r, c) === 0 && P.fatica(r, c) === 1 && !P.bloccato(r, c), "l'acqua è a terra, si passa, 1 in più");
    for (const d of DIREZIONI) { const [a, b] = vicino(r, c, d); if (!dentro(a, b) || P.lv[a][b] !== 0 || P.bloccato(a, b)) continue; Object.assign(q, { r: a, c: b }); ok(p.arrivi(0).get(k)?.passi === 2, 'entrare in acqua da terra costa 2'); ok(p.opzioni(0, 'base').scelte.get(k)?.passi === 1, "la Scivolata di Ren ignora l'acqua"); }
  }
  // ogni percorso costa quello che dicono le regole
  for (const k of bagnati.slice(0, 6)) { Object.assign(q, { r: rc(k)[0], c: rc(k)[1] }); for (const v of p.arrivi(0).values()) { let u = 0; for (let i = 1; i < v.celle.length; i++) { const [a, b] = rc(v.celle[i - 1]), [x, y] = rc(v.celle[i]); u += 1 + Math.max(0, P.lv[x][y] - P.lv[a][b]) + (m.terreno[x][y] === 'acqua' ? 1 : 0); } ok(v.passi === u, 'costo del percorso'); } }
  q.r = q.c = -1;
  // blocco di schiuma: fa da passerella; una cassa rotta in acqua non costa doppio
  const k = bagnati[0], [r, c] = rc(k); P.aggiungi(k, 'schiuma', 1); ok(!P.acqua(r, c) && P.fatica(r, c) === 0 && P.livello(r, c) === 1, "sulla schiuma non si è in acqua"); P.togli(k); ok(P.acqua(r, c) && P.livello(r, c) === 0, "sciolta la schiuma torna l'acqua");
  P.consegna(k); ok(P.bloccato(r, c), 'una cassa galleggia e blocca'); P.colpisci(k, 3); ok(!P.bloccato(r, c) && P.fatica(r, c) === 1, "macerie in acqua: 1 in più, non 2");
}
// ---------- partite intere: quanto si usano acqua, passerelle e ponti ----------
const t = { passi: 0, acqua: 0, legno: 0, ponte: 0, finisce: 0, fermate: 0, zone: {} }; let n = 0;
for (let s = 1; s <= quante; s++) {
  const caso = casuale(s), m = generaArena(SALTO + s), p = new Partita(new Pianta(m), squadreACaso(caso), caso), ter = (k) => { const [r, c] = rc(k); return m.terreno[r][c]; };
  while (p.fase !== 'fine') for (const e of p.fai(scegli(p))) {
    if (e.tipo === 'mosso') for (const k of e.celle.slice(1)) { t.passi++; if (ter(k) === 'acqua') t.acqua++; if (ter(k) === 'passerella-legno') t.legno++; if (ter(k) === 'ponte-alto') t.ponte++; }
    if (e.tipo === 'fineRound' || e.tipo === 'zona') { const z = e.zona || e.nome; if (z && (e.sq || e.squadra)) t.zone[z] = (t.zone[z] || 0) + 1; }
    if (e.tipo === 'mosso') { t.fermate++; if (ter(e.celle.at(-1)) === 'acqua') t.finisce++; }
  } n++;
}
const pc = (x, y) => (100 * x / y).toFixed(1) + '%';
console.log(`${prove} prove passate. ${n} partite tra computer: su ${t.passi} passi, in acqua ${pc(t.acqua, t.passi)}, sulle passerelle ${pc(t.legno, t.passi)}, sul ponte alto ${pc(t.ponte, t.passi)}; si ferma in acqua ${pc(t.finisce, t.fermate)} delle volte.`);
