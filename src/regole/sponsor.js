// Gli sponsor e i loro colpi di scena: uno a squadra, sempre diversi, una volta a partita, 4 Hype, senza spendere azioni.
// no(p, sq): perché adesso non serve a niente; fai(p, sq, a, ev): l'effetto. a.celle: esagoni delle casse (Zefirax); a.j: l'avversario (Tutelior)
import { DIREZIONI, N, dentro, distanza, vicino } from './pianta.js';

// il nome di Fizzalume (prima Frizzalume) è cambiato il 23 dicembre 2026; la sigla interna resta frizzalume, anche nei file
export const SPONSOR = {
  zefirax: { nome: 'Zefirax', settore: 'consegne con i droni', colpo: 'Pioggia di pacchi', testo: 'i droni calano fino a 3 casse vicine tra loro, dove vuoi' },
  noctelia: { nome: 'Noctelia', settore: 'energia elettrica', colpo: 'Blackout in sala', testo: 'fino a fine round nessuno, nemmeno tu, colpisce oltre 3 esagoni' },
  frizzalume: { nome: 'Fizzalume', settore: 'bibite luminose', colpo: 'Pausa pubblicitaria', testo: 'i tuoi campioni in campo recuperano 1 Integrità e 1 Vis e non sono più Radicati' },
  tutelior: { nome: 'Tutelior', settore: 'polizze per campioni', colpo: 'Premio assicurato', testo: 'scegli un avversario: se va K.O. entro fine round vale 2 punti invece di 1' },
};
export const CASSE = 3, RAGGIO_CASSE = 2, BUIO = 3; // casse calate, distanza dal punto scelto, gittata massima nel blackout
const rc = (k) => [Math.floor(k / N), k % N], TUTTE = Array.from({ length: N * N }, (_, k) => k);

// l'arena com'è adesso, e quella che resta quando siepi, gusci e blocchi di schiuma non ci sono più: le casse restano, quindi non devono chiudere niente in nessuna delle due
const ORA = { alto: (P, k) => P.lv[Math.floor(k / N)][k % N], chiuso: (P, k) => P.bloccato(...rc(k)) }, POI = { alto: (P, k) => P.base(...rc(k)), chiuso: (P, k) => P.restaFissa(...rc(k)) > 0 };
const mondi = (P) => (P.aggiunte.size ? [ORA, POI] : [ORA]);
// esagoni raggiungibili da k (o da cui si raggiunge k, se verso è -1), contando solo l'arena e non i campioni
function raggiunge(P, k, verso, piene, W) {
  const visti = new Set([k]), coda = [k], passa = (a, b, d) => W.alto(P, b) - W.alto(P, a) < 2 || P.scale.get(a) === d;
  while (coda.length) {
    const a = coda.pop(), [r, c] = rc(a);
    DIREZIONI.forEach((d, i) => { const [x, y] = vicino(r, c, d), b = x * N + y; if (!dentro(x, y) || visti.has(b) || piene.includes(b) || W.chiuso(P, b) || !(verso > 0 ? passa(a, b, d) : passa(b, a, DIREZIONI[(i + 3) % 6]))) return; visti.add(b); coda.push(b); });
  } return visti;
}
// le casse non devono chiudere nessuno: tutto quello che prima si raggiungeva si raggiunge ancora, e si può tornare indietro
function lasciaPassare(p, celle) {
  for (const W of mondi(p.pianta)) { const sicuri = new Set(); for (const q of p.pedine) {
    if (q.r < 0) continue; const k = q.r * N + q.c; if (sicuri.has(k)) continue; const avanti = raggiunge(p.pianta, k, 1, [], W);
    for (const v of [1, -1]) { const prima = v > 0 ? avanti : raggiunge(p.pianta, k, v, [], W), dopo = raggiunge(p.pianta, k, v, celle, W); for (const x of prima) if (!dopo.has(x) && !celle.includes(x)) return false; } avanti.forEach((x) => sicuri.add(x));
  } } return true;
}
// niente casse su campioni, coperture anche rotte, scale e oggetti
const adatto = (p, k) => p.libero(k) && !p.daBandiera(k) && !p.pianta.copertura(...rc(k)) && !p.pianta.tipi(...rc(k)).some((t) => ['nodus', 'scala', 'portale', 'console', 'ascensore', 'nucleo'].includes(t));
const vicine = (celle) => TUTTE.some((k) => celle.every((x) => distanza(k, x) <= RAGGIO_CASSE));
export const casseValide = (p, celle) => celle.length > 0 && celle.length <= CASSE && new Set(celle).size === celle.length && celle.every((k) => Number.isInteger(k) && k >= 0 && k < N * N && adatto(p, k)) && vicine(celle) && lasciaPassare(p, celle);
// dove può andare la prossima cassa, date quelle già scelte
export const postiCasse = (p, gia = []) => (gia.length >= CASSE ? [] : TUTTE.filter((k) => !gia.includes(k) && adatto(p, k) && vicine([...gia, k]) && (aggirabile(p, k, gia) || lasciaPassare(p, [...gia, k]))));
// controllo veloce: se i vicini di k comunicano tra loro girandogli intorno, k non chiude niente
function aggirabile(p, k, piene) {
  const P = p.pianta; return mondi(P).every((W) => { const giro = DIREZIONI.map((d) => { const [r, c] = vicino(...rc(k), d), x = r * N + c; return dentro(r, c) && !piene.includes(x) && !W.chiuso(P, x) ? W.alto(P, x) : null; });
  const liberi = giro.filter((x) => x !== null).length, legami = giro.filter((x, i) => { const y = giro[(i + 1) % 6]; return x !== null && y !== null && Math.abs(x - y) < 2; }).length; return liberi - legami <= 1; });
}

export const COLPI = {
  zefirax: { fai(p, sq, a, ev) { if (!Array.isArray(a.celle) || !casseValide(p, a.celle)) throw new Error('Qui le casse non si possono calare'); return () => { a.celle.forEach((k) => p.pianta.consegna(k)); ev.push({ tipo: 'consegna', celle: [...a.celle] }); }; } },
  noctelia: { no: (p) => (p.buio ? 'La sala è già al buio' : ''), fai: (p, sq, a, ev) => () => { p.buio = true; ev.push({ tipo: 'buio' }); } },
  frizzalume: {
    no: (p, sq) => (p.pedine.some((q) => q.sq === sq && q.r >= 0 && (q.integrita < q.massimo || q.energia < q.vis || q.radicato)) ? '' : 'Nessuno ne ha bisogno'),
    fai: (p, sq, a, ev) => () => p.pedine.forEach((q, i) => { if (q.sq !== sq || q.r < 0) return; const vis = q.energia < q.vis ? 1 : 0, libero = !!q.radicato; q.energia += vis; q.radicato = 0; ev.push({ tipo: 'bibita', i, vis }); p._cura(i, 1, ev, -1); if (libero) ev.push({ tipo: 'liberato', i }); }),
  },
  tutelior: { fai(p, sq, a, ev) { const q = p.pedine[a.j]; if (!q || q.sq === sq || q.r < 0) throw new Error('Serve un avversario in campo'); return () => { p.premi[sq] = a.j; ev.push({ tipo: 'premio', i: a.j, sq }); }; } },
};
