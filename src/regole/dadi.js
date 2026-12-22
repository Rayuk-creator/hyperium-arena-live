// I dadi: chi attacca e chi difende tirano d6. In attacco 4–5 = successo, 6 = critico; in difesa 4–5 annulla un successo,
// 6 annulla un critico oppure, se non ce ne sono, un successo. Un critico si annulla solo con un 6.
export const lancia = (n, caso) => Array.from({ length: n }, () => 1 + Math.floor(caso() * 6));
const conta = (dadi) => ({ normali: dadi.filter((d) => d === 4 || d === 5).length, sei: dadi.filter((d) => d === 6).length });
function netto(s, k, n, m) { const critici = Math.max(0, k - m); return { critici, successi: Math.max(0, s - n - Math.max(0, m - k)) }; }

// Confronta due tiri. valoreCritico: danni di ogni critico passato (2 per le Asce termiche)
export function confronta(attacco, difesa, valoreCritico = 1) {
  const a = conta(attacco), d = conta(difesa), r = netto(a.normali, a.sei, d.normali, d.sei);
  return { ...r, danno: r.successi + r.critici * valoreCritico };
}

const fatt = [1]; for (let i = 1; i < 20; i++) fatt[i] = fatt[i - 1] * i;
function combinazioni(n) { // [normali, sei, probabilità] di un tiro di n dadi
  const l = []; for (let s = 0; s <= n; s++) for (let k = 0; k + s <= n; k++) l.push([s, k, fatt[n] / (fatt[s] * fatt[k] * fatt[n - s - k]) * (1 / 3) ** s * (1 / 6) ** k * 0.5 ** (n - s - k)]); return l;
}
const memoria = new Map();
// Probabilità esatte: danni[d] = probabilità di fare d danni, media, colpisce (almeno 1 danno), critico (almeno un critico passa)
export function previsione(attacco, difesa, valoreCritico = 1) {
  const nome = attacco + '/' + difesa + '/' + valoreCritico; if (memoria.has(nome)) return memoria.get(nome);
  const danni = Array(attacco * valoreCritico + 1).fill(0); let critico = 0;
  for (const [s, k, p] of combinazioni(attacco)) for (const [n, m, q] of combinazioni(difesa)) { const r = netto(s, k, n, m); danni[r.successi + r.critici * valoreCritico] += p * q; if (r.critici) critico += p * q; }
  const v = { danni, media: danni.reduce((t, p, d) => t + p * d, 0), colpisce: 1 - danni[0], critico }; memoria.set(nome, v); return v;
}
// Ritiro dei dadi (Hype): prova tutte le scelte di 1 o 2 dadi e dà quella con il valore medio più alto. mio: 'A' o 'D'; vale(danno): quanto vale per chi ritira
export function ritiroMigliore(A, D, mio, critico, vale) {
  const l = mio === 'A' ? A : D, x = [...l], conto = () => vale((mio === 'A' ? confronta(x, D, critico) : confronta(A, x, critico)).danno), adesso = conto(); let m = { dadi: [], v: adesso, adesso, massimo: adesso };
  for (let a = 0; a < l.length; a++) for (let b = a; b < l.length; b++) {
    let s = 0, alto = -Infinity; for (let i = 1; i < 7; i++) for (let j = 1; j < (a === b ? 2 : 7); j++) { x[a] = i; if (a !== b) x[b] = j; const v = conto(); s += v; alto = Math.max(alto, v); }
    x[a] = l[a]; x[b] = l[b]; const v = s / (a === b ? 6 : 36), massimo = Math.max(m.massimo, alto); if (v > m.v + 1e-9) m = { dadi: a === b ? [a] : [a, b], v, adesso, massimo }; else m.massimo = massimo;
  } return m;
}
export const almeno = (danni, n) => danni.reduce((t, p, d) => t + (d >= n ? p : 0), 0);
