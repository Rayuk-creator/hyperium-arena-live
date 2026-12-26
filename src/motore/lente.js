// Le lenti di Ysolde Kray, disegnate dal codice a pixel: quella sospesa che piega il raggio (Rifrazione), quella che sorveglia un'area (Occhio vigile) e il lampo a stella.
import * as THREE from 'three';
import * as M from './materiali.js';
export const LENTE = 32, PALETTE = { argento: ['#232a3a', '#64748c', '#b4c0d0', '#eef3fa'], cremisi: ['#4a0d18', '#8e1c2c', '#c93a48', '#ff8c94'] };
export function tela(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g, (x, y, l, k, a = l) => { g.fillStyle = k; g.fillRect(Math.round(x), Math.round(y), l, a); }); const t = M.textura(c); t.magFilter = t.minFilter = THREE.NearestFilter; return t; }
// una lente: cornice d'argento con quattro tacche, vetro cremisi con un riflesso. occhio: dove guarda la pupilla [x, y], o null se non ce l'ha; aperto: da 1 a 0, la palpebra
function lenteSu(q, X, occhio, aperto = 1) {
  const A = PALETTE.argento, C = PALETTE.cremisi, m = 15.5;
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const dx = x - m, dy = y - m, d = Math.hypot(dx, dy), luce = (-dx - dy) / 16; let k = null;
    if (d <= 12.6) k = d > 11.6 ? A[0] : d > 9.4 ? (luce > 0.5 ? A[3] : luce > -0.2 ? A[2] : A[1]) : d > 8.5 ? A[0] : d > 7 ? C[0] : luce < -0.35 ? C[2] : C[1];
    else if (d <= 15.3 && (Math.abs(dx) < 1.6 || Math.abs(dy) < 1.6)) k = Math.min(Math.abs(dx), Math.abs(dy)) < 1 ? A[2] : A[0]; // le tacche del mirino
    if (d <= 8.5 && occhio) { const p = Math.hypot(dx - occhio[0], dy - occhio[1]); if (p < 1.6) k = '#ffffff'; else if (p < 3.4) k = C[0]; else if (p < 4.6) k = C[3]; if (Math.abs(dy) > 8.5 * aperto) k = Math.abs(dy) > 8.5 * aperto + 1 ? A[1] : A[0]; }
    if (k) q(X + x, y, 1, k);
  }
  if (!occhio) { q(X + 11, 10, 3, '#ffffff', 1); q(X + 10, 11, 1, '#ffffff', 3); q(X + 19, 20, 2, C[3], 1); }
}
export const lente = () => tela(LENTE, LENTE, (g, q) => lenteSu(q, 0, null));
// l'occhio che sorveglia, 6 disegni in fila: guarda avanti, a sinistra, a destra, in basso, socchiuso, chiuso
export const OCCHIO = 6, occhio = () => tela(LENTE * OCCHIO, LENTE, (g, q) => [[[0, 0]], [[-3.5, 0.5]], [[3.5, 0.5]], [[0, 3]], [[0, 0], 0.45], [[0, 0], 0.1]].forEach(([o, a], i) => lenteSu(q, i * LENTE, o, a)));
export const stella = () => tela(17, 17, (g, q) => { for (let i = -8; i <= 8; i++) { const l = Math.abs(i), k = l < 3 ? '#ffffff' : l < 6 ? '#ffc9ce' : '#c93a48'; q(8 + i, 8, 1, k); q(8, 8 + i, 1, k); if (l < 5) { q(8 + i, 8 + i, 1, l < 3 ? '#ffffff' : '#ff8c94'); q(8 + i, 8 - i, 1, l < 3 ? '#ffffff' : '#ff8c94'); } } q(7, 6, 3, '#ffffff', 5); q(6, 7, 5, '#ffffff', 3); });
