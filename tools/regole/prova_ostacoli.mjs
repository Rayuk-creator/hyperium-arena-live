// Controlla gli ostacoli: vista confrontata con le forme vere in 3D, schiuma uguale a una cassa, passi e spinte che non attraversano niente.
// Uso: node tools/regole/prova_ostacoli.mjs [arene]   (di partenza 40, più «Prima serata»; circa 10 secondi)
import fs from 'node:fs'; import assert from 'node:assert/strict'; import { createRequire } from 'node:module';
import { N, PETTO, Pianta, distanza } from '../../src/regole/pianta.js'; import { Partita } from '../../src/regole/partita.js';
const { generaArena: genera, SALTO } = createRequire(import.meta.url)('../../src/arene/generatore.js'), generaArena = (s) => genera(s % 2 ? s : SALTO + s), /* semi pari: Mercato dei Canali */ serata = JSON.parse(fs.readFileSync(new URL('../../assets/arene/studio-zenit/prima-serata.json', import.meta.url)));
const LARGO = 64, RAGGIO = LARGO / Math.sqrt(3), ALTO = 32, rc = (k) => [Math.floor(k / N), k % N], centro = (k) => { const [r, c] = rc(k); return [(c + (r & 1) * 0.5) * LARGO, r * RAGGIO * 1.5]; };
// tratto del segmento a-b dentro un rettangolo largo w e profondo d, girato di ang: [inizio, fine] tra 0 e 1, o null
function dentroPannello(a, b, m, w, d, ang) {
  const u = [Math.cos(ang), -Math.sin(ang)], v = [Math.sin(ang), Math.cos(ang)]; let t0 = 0, t1 = 1;
  for (const [asse, mezzo] of [[u, w / 2], [v, d / 2]]) { const p = (a[0] - m[0]) * asse[0] + (a[1] - m[1]) * asse[1], q = (b[0] - a[0]) * asse[0] + (b[1] - a[1]) * asse[1]; if (Math.abs(q) < 1e-9) { if (Math.abs(p) >= mezzo) return null; continue; } const x = (-mezzo - p) / q, y = (mezzo - p) / q; t0 = Math.max(t0, Math.min(x, y)); t1 = Math.min(t1, Math.max(x, y)); }
  return t0 < t1 ? [t0, t1] : null;
}
let coppie = 0, sfiorati = 0, peggio = 0; const quante = +process.argv[2] || 40;
for (let s = 0; s <= quante; s++) {
  const p = new Pianta(s ? generaArena(s) : serata), schermi = p.oggetti.filter((o) => o.tipo === 'maxischermo').map((o) => ({ m: centro(o.r * N + o.c), ang: p.angolo(o), cima: p.y(o.r, o.c) + 80 }));
  for (let a = 0; a < N * N; a++) for (let b = a + 1; b < N * N; b++) {
    const d = distanza(a, b); if (d < 2 || d > 16 || p.bloccato(...rc(a)) || p.bloccato(...rc(b))) continue; coppie++;
    const v = p.vista(a, b); assert.equal(v.libera, p.vista(b, a).libera, 'chi vede è sempre visto'); assert(v.libera || v.muro !== null, 'vista chiusa senza un motivo'); if (!v.libera) continue;
    const A = centro(a), B = centro(b), ya = (p.lv[rc(a)[0]][rc(a)[1]] + PETTO) * ALTO, yb = (p.lv[rc(b)[0]][rc(b)[1]] + PETTO) * ALTO, lungo = Math.hypot(B[0] - A[0], B[1] - A[1]);
    for (const x of schermi) { const t = dentroPannello(A, B, x.m, 60, 16, x.ang); if (t && Math.min(ya + (yb - ya) * t[0], ya + (yb - ya) * t[1]) < x.cima) { sfiorati++; peggio = Math.max(peggio, (t[1] - t[0]) * lungo); } }
  }
}
assert(peggio < 5, `un colpo attraversa un maxischermo per ${peggio.toFixed(1)} pixel`);
// schiuma e cassa nello stesso posto valgono uguale, per ogni livello del pavimento, di chi attacca e del bersaglio
{ const S = { A: ['riavvolgitore', 'mastodonte', 'lupo-rovente', 'vedova-di-seta'], B: ['serra-viva', 'controcorrente', 'lanterna-palude', 'campana-di-schiuma'] }, k = 5 * N + 6; let casi = 0;
  for (let la = 0; la < 4; la++) for (let lc = 0; lc < 3; lc++) for (let lb = 0; lb < 4; lb++) for (const i of [0, 1]) {
    const t = ['cassa', 'schiuma'].map((cosa) => { const riga = Array(16).fill(0); riga[i ? 5 : 3] = la; riga[6] = lc; riga[7] = lb; const m = { livelli: Array.from({ length: N }, (_, r) => (r === 5 ? riga.join('') : '0'.repeat(N))), oggetti: cosa === 'cassa' ? [{ tipo: 'cassa', r: 5, c: 6 }] : [] }, p = new Partita(new Pianta(m), S, () => 0.3); p.pedine.forEach((q, j) => { q.r = 15; q.c = j * 2; }); Object.assign(p.pedine[i], { r: 5, c: i ? 5 : 3 }); Object.assign(p.pedine[4], { r: 5, c: 7 }); if (cosa === 'schiuma') p.pianta.aggiungi(k, 'schiuma', 7); const x = p.tiro(i, 4, true), y = p.tiroCopertura(i, k, true); return { ripara: x.no ? null : x.copertura !== null, piano: lc >= lb, colpo: y.no ? 'no' : y.attacco }; });
    if (t[0].ripara !== null) assert.equal(t[0].ripara, t[0].piano, 'una cassa più in basso non ripara'); if (t[0].ripara !== null && t[1].ripara !== null) assert.equal(t[1].ripara, t[0].ripara, `schiuma e cassa diverse: ${la} ${lc} ${lb}`); if (i) assert.equal(t[1].colpo, t[0].colpo, `colpirla in mischia: ${la} ${lc}`); casi++;
  } console.log(`Schiuma come una cassa: ${casi} casi.`); }
// spinte e trazioni: mai su un esagono bloccato o più alto, un passo alla volta
{ const S = { A: ['mastodonte', 'riavvolgitore', 'lupo-rovente', 'vedova-di-seta'], B: ['serra-viva', 'controcorrente', 'lanterna-palude', 'campana-di-schiuma'] }; let n = 0;
  for (let s = 0; s <= quante; s++) { const m = s ? generaArena(s) : serata; for (let k = s % 7; k < N * N; k += 7) for (const [verso, dist] of [[1, 1], [1, 3], [-1, 3]]) for (let a = 0; a < N * N; a++) {
    if (distanza(a, k) !== dist) continue; const p = new Partita(new Pianta(m), S, () => 0.3), P = p.pianta; if (P.bloccato(...rc(k)) || P.bloccato(...rc(a))) break; [p.pedine[4].r, p.pedine[4].c] = rc(k); const ev = []; p._sposta(4, a, verso, 2, ev);
    if (ev[0]) for (let i = 1; i < ev[0].celle.length; i++) { const [x, y] = ev[0].celle.slice(i - 1, i + 1); assert.equal(distanza(x, y), 1); assert(!P.bloccato(...rc(y)) && P.lv[rc(y)[0]][rc(y)[1]] <= P.lv[rc(x)[0]][rc(x)[1]]); assert(verso * (distanza(a, y) - distanza(a, x)) >= 0, 'spinto dalla parte sbagliata'); } n++;
  } } console.log(`Spinte e trazioni: ${n} casi.`); }
console.log(`Vista: ${coppie} coppie di esagoni su ${quante + 1} arene; maxischermi sfiorati ${sfiorati} volte, al massimo per ${peggio.toFixed(1)} pixel.`);
