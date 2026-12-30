// Quello che sta intorno all'arena: la città sotto il tetto dello Studio Zenit e le case sull'acqua del Mercato dei Canali.
// Tutto a grandezza vera rispetto ai campioni: 38 pixel sono un metro, un piano è alto 128 (3,4 m). La strada è davvero 150 metri più in basso, e sembra piccola solo perché è lontana.
// Facciate, tetti e oggetti sono dipinti qui, a pixel, una volta sola; poi è un'unica maglia ferma per luogo, con una lettura di texture a pixel: pesa meno dei parallelepipedi di prima.
// Colori: restano riservati giallo, viola, rosso e arancione. Le luci sono fredde, verde acqua o avorio spento.
import * as THREE from 'three';
import { caso } from './geometria.js';

const T = 128, STRADA = -5600, PASSO = 2500, VIA = 620, ROTAZIONE = 0.3; // T: lato di una faccia in pixel di texture; PASSO: da una strada all'altra; VIA: larghezza della strada; ROTAZIONE: la città non è dritta rispetto all'arena
const mescola = (a, b, f) => a.map((x, i) => x + (b[i] - x) * f), per = (a, f) => a.map((x) => x * f);
const LUCI = [[168, 190, 202], [168, 190, 202], [150, 178, 196], [172, 163, 146], [158, 149, 133], [172, 163, 146], [72, 152, 150], [92, 128, 188]];

// ---------- le facce, dipinte a pixel ----------
// q: rettangolo di colore; l: rettangolo che fa luce (forza da 0 a 1); h: numero a caso sempre uguale
function dipingi(f, seme) {
  const p = new Uint8Array(T * T * 4), scrivi = (x, y, w, h, c, a) => { x |= 0; y |= 0; for (let j = Math.max(0, y); j < Math.min(T, y + h); j++) for (let i = Math.max(0, x); i < Math.min(T, x + w); i++) { const k = (j * T + i) * 4; p[k] = c[0]; p[k + 1] = c[1]; p[k + 2] = c[2]; p[k + 3] = a; } };
  let n = 0; f({ q: (x, y, w, h, c) => scrivi(x, y, w, h, c, 0), l: (x, y, w, h, c, a = 1) => scrivi(x, y, w, h, c, Math.round(a * 255)), h: () => caso(seme, ++n), leggi: (x, y) => { const k = (y * T + x) * 4; return [p[k], p[k + 1], p[k + 2]]; } }); return p;
}
// grana: macchie appena più chiare o più scure
const grana = ({ q, h }, base, quante = 260, forza = 0.12) => { q(0, 0, T, T, base); for (let i = 0; i < quante; i++) q(h() * T, h() * T, 1 + h() * 5, 1 + h() * 2, per(base, 1 - forza + h() * forza * 2)); };
// una stanza accesa vista da fuori: soffitto più chiaro, fondo che scurisce, mobili, a volte una tenda, una pianta o qualcuno
function stanza({ q, l, h }, x, y, w, a, luce, forza) {
  for (let j = 0; j < a; j++) l(x, y + j, w, 1, per(luce, j < 2 ? 1 : 0.7 - 0.42 * j / a), forza); const cosa = h(); if (w > 9 && h() < 0.5) l(x + 1 + Math.floor(h() * (w - 5)), y + 3, 4, 1, per(luce, 1.15), Math.min(1, forza * 1.3)); // lampada
  if (cosa < 0.3) { const t = 2 + Math.floor(h() * 4); for (let j = 0; j < a; j++) { l(x, y + j, t, 1, per(luce, 0.5), forza * 0.7); l(x + w - t, y + j, t, 1, per(luce, 0.5), forza * 0.7); } } // tende aperte
  else if (cosa < 0.48) for (let j = 0; j < a * (0.3 + h() * 0.7); j += 2) l(x, y + j, w, 1, per(luce, 0.42), forza * 0.6); // veneziana
  else if (cosa < 0.62) { const c = x + 2 + Math.floor(h() * Math.max(1, w - 6)); q(c + 1, y + a - 11, 2, 3, [20, 24, 32]); q(c, y + a - 8, 4, 8, [20, 24, 32]); } // qualcuno alla finestra
  else if (cosa < 0.76) { const c = x + 1 + Math.floor(h() * Math.max(1, w - 6)); q(c, y + a - 9, 5, 4, [22, 40, 36]); q(c + 2, y + a - 5, 1, 5, [22, 30, 34]); } // pianta
  if (h() < 0.6) q(x, y + a - 3, w * (0.4 + h() * 0.6), 3, per(luce, 0.2)); // un mobile basso
}
const VETRO = [15, 23, 37];
function vetroSpento({ q, h }, x, y, w, a) { for (let j = 0; j < a; j++) q(x, y + j, w, 1, per(VETRO, 1.5 - 0.7 * j / a)); if (h() < 0.5) { const d = Math.floor(h() * w); for (let j = 0; j < a; j++) q(x + ((d + a - j) >> 1) % w, y + j, 1 + (j & 1), 1, per(VETRO, 2)); } }
// un piano è alto 32 pixel, un modulo di facciata è largo 16; accese: quante finestre su cento
const FACCIATE = {
  // grattacielo di vetro: gli uffici si accendono a gruppi, un piano intero o un pezzo
  vetro: (g) => { const { q, h } = g; for (let y = 0; y < T; y += 32) { let resta = 0, luce = null, forza = 0; for (let x = 0; x < T; x += 16) { if (!resta) { resta = 1 + Math.floor(h() * 4); luce = h() < 0.34 ? LUCI[Math.floor(h() * 7)] : null; forza = 0.3 + h() * 0.45; } resta--; if (luce) stanza(g, x + 1, y + 6, 15, 26, luce, forza); else vetroSpento(g, x + 1, y + 6, 15, 26); q(x, y, 1, 32, [58, 68, 86]); } q(0, y, T, 6, [27, 34, 48]); q(0, y, T, 1, [62, 72, 90]); q(0, y + 5, T, 1, [12, 16, 26]); } },
  // cemento con finestre incassate
  cemento: (g) => { const { q, h } = g; grana(g, [43, 48, 60]); for (let y = 0; y < T; y += 32) { q(0, y, T, 1, [32, 36, 47]); for (let x = 0; x < T; x += 16) { if (x % 32 === 0) q(x, y, 1, 32, [35, 39, 50]); q(x + 2, y + 7, 12, 19, [24, 28, 38]); if (h() < 0.3) stanza(g, x + 3, y + 9, 10, 16, LUCI[Math.floor(h() * 8)], 0.4 + h() * 0.5); else vetroSpento(g, x + 3, y + 9, 10, 16); q(x + 8, y + 9, 1, 16, [30, 35, 46]); q(x + 1, y + 26, 14, 2, [70, 77, 92]); q(x + 2, y + 28, 12, 1, [25, 29, 39]); if (h() < 0.12) { q(x + 3, y + 21, 8, 5, [82, 90, 104]); q(x + 4, y + 22, 6, 3, [38, 44, 56]); } } } },
  // case con i balconi
  balconi: (g) => { const { q, l, h } = g; grana(g, [36, 42, 55], 160); for (let y = 0; y < T; y += 32) for (let x = 0; x < T; x += 32) {
    const acceso = h() < 0.38, luce = LUCI[Math.floor(h() * 8)]; q(x + 3, y + 5, 26, 24, [20, 25, 36]); if (acceso) stanza(g, x + 4, y + 6, 24, 23, luce, 0.42 + h() * 0.45); else vetroSpento(g, x + 4, y + 6, 24, 23); q(x + 15, y + 6, 2, 23, [52, 60, 76]);
    if (h() < 0.4) { const v = [28, 52, 46]; for (let i = 0; i < 6; i++) q(x + 5 + h() * 20, y + 15 + h() * 4, 3, 3, per(v, 0.8 + h() * 0.7)); } for (let i = 1; i < 31; i += 3) q(x + i, y + 18, 1, 11, [66, 76, 94]); q(x + 1, y + 17, 30, 1, [104, 116, 134]); q(x, y + 29, 32, 3, [74, 82, 98]); q(x, y + 31, 32, 1, [24, 28, 38]); if (h() < 0.16) l(x + 2, y + 8, 1, 3, [150, 190, 196], 0.9); } },
  // lamelle verticali di metallo
  lamelle: (g) => { const { q, h } = g; for (let x = 0; x < T; x += 8) { for (let y = 0; y < T; y += 32) { if (h() < 0.2) stanza(g, x + 3, y + 2, 5, 28, LUCI[Math.floor(h() * 7)], 0.22 + h() * 0.36); else vetroSpento(g, x + 3, y + 2, 5, 28); q(x + 3, y, 5, 2, [30, 37, 51]); } q(x, 0, 1, T, [92, 104, 124]); q(x + 1, 0, 1, T, [60, 70, 88]); q(x + 2, 0, 1, T, [10, 14, 23]); } },
  // retro degli edifici: muro cieco, tubi, griglie, qualche luce di servizio
  servizio: (g) => { const { q, l, h } = g; grana(g, [34, 38, 49], 320); for (let y = 0; y < T; y += 32) q(0, y, T, 1, [26, 30, 40]); for (let i = 0; i < 3; i++) { const x = 6 + Math.floor(h() * 112); q(x, 0, 3, T, [56, 63, 77]); q(x + 2, 0, 1, T, [22, 26, 35]); for (let y = 14; y < T; y += 32) q(x - 1, y, 5, 2, [70, 78, 93]); } for (let i = 0; i < 4; i++) { const x = Math.floor(h() * 7) * 16 + 2, y = Math.floor(h() * 4) * 32 + 10; q(x, y, 12, 12, [22, 26, 35]); for (let j = 1; j < 12; j += 2) q(x + 1, y + j, 10, 1, [58, 66, 80]); } for (let i = 0; i < 2; i++) { const x = h() * 120, y = Math.floor(h() * 4) * 32 + 8; l(x, y, 4, 2, [150, 186, 194], 1); for (let j = 1; j < 9; j++) l(x - j * 0.4, y + 1 + j, 4 + j * 0.8, 1, [90, 112, 122], 0.32 * (1 - j / 9)); } },
};
const TETTI = {
  bitume: (g) => { const { q, h } = g; grana(g, [33, 38, 50], 520, 0.16); for (let x = 0; x < T; x += 32) { q(x, 0, 1, T, [25, 29, 39]); q(x + 1, 0, 1, T, [42, 48, 61]); } for (let i = 0; i < 3; i++) { const x = h() * 100, y = h() * 100; for (let j = 0; j < 10; j++) q(x - 6 * Math.sin(j / 3.2), y + j, 16 + 9 * Math.sin(j / 3.2), 1, [22, 29, 42]); q(x + 2, y + 3, 7, 1, [58, 76, 92]); } for (let i = 0; i < 2; i++) q(h() * 100, h() * 100, 14 + h() * 10, 9, [39, 44, 56]); },
  lastre: (g) => { const { q, h } = g; q(0, 0, T, T, [27, 31, 41]); for (let y = 0; y < T; y += 16) for (let x = 0; x < T; x += 16) { const c = per([44, 50, 62], 0.86 + h() * 0.26); q(x, y, 15, 15, c); q(x, y, 15, 1, per(c, 1.16)); if (h() < 0.14) q(x + 3 + h() * 6, y + 3 + h() * 6, 4, 2, per(c, 0.8)); } },
  lamiera: (g) => { const { q, h } = g; grana(g, [48, 56, 70], 200, 0.08); for (let x = 0; x < T; x += 8) { q(x, 0, 1, T, [76, 86, 104]); q(x + 1, 0, 1, T, [30, 36, 48]); } for (let i = 0; i < 9; i++) q(h() * T, h() * T, 1, 6 + h() * 14, [40, 44, 54]); q(0, 63, T, 1, [34, 40, 52]); },
  giardino: (g) => { const { q, h } = g; q(0, 0, T, T, [46, 52, 64]); for (let y = 0; y < T; y += 8) q(0, y, T, 1, [38, 43, 54]); for (const [x, y, w, a] of [[4, 4, 52, 40], [72, 4, 52, 40], [4, 60, 80, 26], [100, 60, 24, 64], [4, 100, 80, 24]]) { q(x - 1, y - 1, w + 2, a + 2, [76, 84, 98]); q(x, y, w, a, [17, 31, 30]); for (let i = 0; i < w * a / 16; i++) { const c = mescola([20, 38, 38], [38, 62, 58], h()), r = 2 + Math.floor(h() * 3), u = x + h() * (w - r * 2), v = y + h() * (a - r * 2); q(u + 1, v, r * 2 - 2, r * 2, per(c, 0.7)); q(u, v + 1, r * 2, r * 2 - 2, per(c, 0.8)); q(u + 1, v + 1, r, r, c); } } },
  eliporto: (g) => { const { q, l } = g; grana(g, [38, 44, 56], 420, 0.1); for (let a = 0; a < 720; a++) { const s = Math.sin(a / 360 * Math.PI), c = Math.cos(a / 360 * Math.PI); q(64 + c * 54, 64 + s * 54, 2, 2, [150, 162, 172]); q(64 + c * 50, 64 + s * 50, 1, 1, [96, 108, 120]); } q(44, 40, 7, 48, [150, 162, 172]); q(77, 40, 7, 48, [150, 162, 172]); q(51, 60, 26, 7, [150, 162, 172]); for (let a = 0; a < 16; a++) l(63 + Math.cos(a * Math.PI / 8) * 60, 63 + Math.sin(a * Math.PI / 8) * 60, 3, 3, [110, 230, 220], 1); },
};
// oggetti dei tetti, ognuno in un riquadro 32 × 32: [colonna, riga]
const COSE = { ventola: [0, 0], griglia: [1, 0], porta: [2, 0], cisterna: [3, 0], metallo: [0, 1], lucernario: [1, 1], scuro: [2, 1], bordo: [3, 1], bianca: [0, 2], acqua: [1, 2], legno: [2, 2], tenda: [3, 2], alone: [0, 3] };
const cose = ({ q, l, h }) => {
  const in_ = (n, f) => { const [a, b] = COSE[n]; f(a * 32, b * 32); };
  in_('ventola', (x, y) => { q(x, y, 32, 32, [72, 80, 95]); q(x + 1, y + 1, 30, 30, [54, 61, 75]); for (let j = -13; j <= 13; j++) for (let i = -13; i <= 13; i++) { const d = Math.hypot(i, j), a = Math.atan2(j, i); if (d < 13) q(x + 16 + i, y + 16 + j, 1, 1, d > 11.6 ? [96, 106, 122] : d < 3 ? [92, 102, 118] : Math.sin(a * 5 + d * 0.16) > 0.1 ? [48, 55, 68] : [15, 18, 26]); } });
  in_('griglia', (x, y) => { q(x, y, 32, 32, [66, 74, 89]); q(x + 2, y + 4, 28, 24, [20, 24, 33]); for (let j = 5; j < 28; j += 3) q(x + 2, y + j, 28, 1, [82, 92, 108]); q(x, y, 32, 1, [98, 108, 124]); q(x, y + 31, 32, 1, [28, 32, 42]); });
  in_('porta', (x, y) => { q(x, y, 32, 32, [50, 56, 69]); q(x, y, 32, 2, [84, 93, 108]); q(x + 10, y + 9, 12, 23, [27, 32, 43]); q(x + 11, y + 10, 10, 22, [58, 66, 82]); q(x + 19, y + 21, 1, 2, [130, 140, 152]); l(x + 13, y + 5, 6, 2, [176, 206, 210], 1); for (let j = 0; j < 20; j++) if (j % 2) l(x + 12 - j / 8, y + 8 + j, 8 + j / 4, 1, [82, 98, 110], 0.3 * (1 - j / 20)); });
  in_('cisterna', (x, y) => { for (let i = 0; i < 32; i++) q(x + i, y, 1, 32, per([84, 94, 110], 0.62 + 0.4 * Math.sin((i + 5) / 32 * Math.PI))); for (const j of [3, 15, 28]) q(x, y + j, 32, 1, [44, 50, 62]); });
  in_('metallo', (x, y) => { q(x, y, 32, 32, [60, 68, 83]); q(x, y, 32, 1, [92, 102, 119]); for (let i = 0; i < 12; i++) q(x + h() * 28, y + h() * 30, 4, 1, [54, 61, 75]); });
  in_('lucernario', (x, y) => { q(x, y, 32, 32, [80, 90, 106]); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) for (let k = 0; k < 13; k++) l(x + 2 + i * 15, y + 2 + j * 15 + k, 13, 1, per([150, 184, 190], 0.6 + 0.3 * k / 13), 0.55); });
  in_('scuro', (x, y) => q(x, y, 32, 32, [25, 29, 39])); in_('bordo', (x, y) => { q(x, y, 32, 32, [72, 80, 96]); q(x, y, 32, 2, [98, 108, 124]); for (let i = 0; i < 32; i += 16) q(x + i, y, 1, 32, [52, 59, 73]); });
  in_('bianca', (x, y) => l(x, y, 32, 32, [205, 226, 230], 1)); in_('acqua', (x, y) => { for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) l(x + i, y + j, 1, 1, per([58, 150, 158], 0.62 + 0.3 * Math.sin(i * 0.7 + Math.sin(j * 0.5) * 2)), 0.6); });
  in_('legno', (x, y) => { for (let i = 0; i < 32; i += 4) { q(x + i, y, 4, 32, per([70, 68, 70], 0.8 + h() * 0.35)); q(x + i, y, 1, 32, [36, 35, 39]); } }); in_('tenda', (x, y) => { for (let i = 0; i < 32; i += 8) { q(x + i, y, 4, 32, [44, 104, 104]); q(x + i + 4, y, 4, 32, [138, 148, 152]); } q(x, y + 29, 32, 3, [28, 60, 62]); });
  in_('alone', (x, y) => { for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { const d = Math.max(0, 1 - Math.hypot(i - 15.5, j - 15.5) / 15.5); l(x + i, y + j, 1, 1, per([150, 190, 194], d * d), 1); } });
};
// insegne: gli sponsor dello show, più due cartelli senza nome
const GLIFI = { A: '010101111101101', C: '111100100100111', E: '111100110100111', F: '111100110100100', I: '111010010010111', L: '100100100100111', M: '1000111011101011000110001', N: '1001110110111001', O: '111101101101111', R: '110101110101101', T: '111010010010010', U: '101101101101111', X: '101101010101101', Z: '111001010100111' };
const insegne = ({ q, l }) => ['NOCTELIA', 'TUTELIOR', 'ZEFIRAX', 'FIZZALUME'].forEach((nome, n) => {
  const y = n * 32, c = [[132, 176, 226], [120, 220, 208], [206, 224, 230], [110, 214, 196]][n]; q(0, y, T, 32, [14, 20, 32]); l(0, y, T, 1, c, 0.8); l(0, y + 31, T, 1, c, 0.8); l(0, y, 1, 32, c, 0.8); l(T - 1, y, 1, 32, c, 0.8); let largo = -1; for (const g of nome) largo += (g === 'M' ? 5 : g === 'N' ? 4 : 3) + 1; const s = largo * 3 > 120 ? 2 : 3; let x = (T - largo * s) >> 1;
  for (const g of nome) { const b = GLIFI[g], w = g === 'M' ? 5 : g === 'N' ? 4 : 3; [...b].forEach((v, i) => { if (v === '1') l(x + (i % w) * s, y + 9 + Math.floor(i / w) * 3, s, 3, c, 1); }); if (g === 'N') { l(x, y + 21, s, 3, c, 1); l(x + 3 * s, y + 21, s, 3, c, 1); } x += (w + 1) * s; }
});
// ---------- Mercato: case sull'acqua. Qui 1 pixel di texture vale 2, un piano sono 64 pixel e un modulo 32 ----------
const INTONACI = [[74, 82, 92], [62, 76, 86], [86, 90, 96], [58, 70, 74]];
// Finestre, mattoni scoperti e crepe sono di PixelLab (dati/facciata.png, fatta da tools/arene/rifinisci_facciata.py). Intonaco, luci e riflessi li mette il codice: così ogni finestra si accende per conto suo.
// Nel foglio: 8 finestre con le persiane, sotto 8 con i fiori, celle 32 × 48 da mettere 8 pixel sotto l'inizio del piano. PEZZI: [x, y, larghezza, altezza nel foglio, posto sulla facciata]; prima 8 di mattoni (4 in basso, 4 in alto), poi 8 crepe
const PEZZI = [[0, 96, 24, 11, 4, 51], [24, 96, 37, 12, 2, 50], [61, 96, 26, 13, 10, 50], [87, 96, 12, 8, 11, 52], [99, 96, 32, 16, 18, 3], [131, 96, 22, 12, 20, 3], [153, 96, 40, 20, 12, 3], [193, 96, 34, 23, 15, 2], [0, 122, 14, 13, 21, 50], [14, 122, 10, 8, 12, 55], [24, 122, 14, 13, 9, 50], [38, 122, 13, 12, 9, 50], [51, 122, 8, 21, 29, 5], [59, 122, 12, 16, 27, 3], [71, 122, 9, 21, 32, 3], [80, 122, 5, 10, 33, 3]];
let FOGLIO = null; export const usaFacciata = (pixel) => { FOGLIO = pixel; };
const punto = (x, y) => { const k = (y * FOGLIO.width + x) * 4, d = FOGLIO.data; return d[k + 3] ? [d[k], d[k + 1], d[k + 2]] : null; };
function pezzo({ q }, n, x, y) { const [u, v, w, a, px, py] = PEZZI[n]; for (let j = 0; j < a; j++) for (let i = 0; i < w; i++) { const c = punto(u + i, v + j); if (c) q((x + px + i) % T, y + py + j, 1, 1, c); } } // chi esce da un lato rientra dall'altro
// tipo: 0 persiane, 1 fiori, 2 solo la cornice
function finestra(g, x, y, tipo, quale, luce) {
  const { q, l, h, leggi } = g, u = quale * 32, v = tipo === 1 ? 48 : 0, vx = x + 9, vy = y + 15, w = 14, a = 33, sotto = []; for (let j = 0; j < a; j++) for (let i = 0; i < w; i++) sotto.push(leggi(vx + i, vy + j));
  if (luce) { for (let j = 0; j < 7; j++) l(vx, vy + j, w, 1, luce, 0.7); stanza(g, vx, vy + 7, w, a - 7, luce, 0.62 + h() * 0.3); } else vetroSpento(g, vx, vy, w, a);
  for (let j = 0; j < 48; j++) for (let i = 0; i < 32; i++) {
    const c = punto(u + i, v + j), dentro = i > 8 && i < 23 && j > 6 && j < 40; if (!c) { if (dentro) q(x + i, y + 8 + j, 1, 1, sotto[(j - 7) * w + i - 9]); continue; }
    if ((dentro && c[0] + c[1] + c[2] < 126 && c[2] > c[1] + 4) || (tipo === 2 && (i < 7 || i > 24) && j < 38)) continue; q(x + i, y + 8 + j, 1, 1, c); // il vetro resta quello del codice
  }
}
const intonaco = (n, terra) => (g) => {
  const { q, l, h } = g, c = INTONACI[n]; grana(g, c, 420, 0.09); const una = (da) => Math.floor(h() * 4) + da;
  for (let y = 0; y < T; y += 64) { const sotto = terra && y; if (!sotto) { if (h() < 0.75) pezzo(g, una(4), Math.floor(h() * 4) * 32, y); if (h() < 0.75) pezzo(g, una(0), Math.floor(h() * 4) * 32, y); for (const da of [8, 12]) if (h() < 0.8) pezzo(g, una(da), Math.floor(h() * 4) * 32, y); }
    q(0, y, T, 2, [118, 126, 134]); q(0, y + 2, T, 1, [42, 50, 60]); q(0, y + 3, T, 2, [58, 75, 89]); q(0, y + 5, T, 1, per(c, 0.62)); for (let x = 5; x < T; x += 16) q(x, y + 2, 2, 3, [118, 126, 134]); // cornicione con i dentelli
    for (let x = 0; x < T; x += 32) {
    if (!sotto) { const tipo = h(); finestra(g, x, y, tipo < 0.45 ? 0 : tipo < 0.82 ? 1 : 2, Math.floor(h() * 8), x === 32 + y || h() < 0.3 ? LUCI[Math.floor(h() * 7)] : null); continue; } // almeno una accesa per piano
    if (x === 32 || h() < 0.4) { q(x + 5, y + 10, 22, 54, [104, 112, 120]); for (let j = 0; j < 9; j++) { const m = Math.sqrt(81 - (9 - j) ** 2); q(x + 16 - m, y + 13 + j, m * 2, 1, [14, 20, 28]); } q(x + 7, y + 22, 18, 42, [14, 20, 28]); q(x + 7, y + 26, 18, 38, [46, 58, 62]); for (let i = 7; i < 25; i += 5) q(x + i, y + 26, 1, 38, [28, 37, 42]); if (h() < 0.5) for (let j = 0; j < 8; j++) { const m = Math.sqrt(64 - (8 - j) ** 2); l(x + 16 - m, y + 14 + j, m * 2, 1, [150, 140, 120], 0.7); } } else finestra(g, x, y + 3, h() < 0.5 ? 1 : 2, Math.floor(h() * 8), h() < 0.5 ? LUCI[3] : null);
    l(x + 1, y + 18, 3, 5, [196, 210, 206], 1); for (let j = 0; j < 18; j++) for (let i = -8; i < 12; i++) if (Math.hypot(i - 2, (j - 4) * 0.8) < 9 && (i + j) % 2 === 0 && i + x >= 0 && (i < 1 || i > 4 || j > 5)) { const u = g.leggi(Math.min(T - 1, Math.floor(x + i)), y + 16 + j); l(x + i, y + 16 + j, 1, 1, mescola(u, [150, 158, 150], 0.3), 0.32); } } if (sotto) { q(0, y + 58, T, 6, [84, 92, 98]); q(0, y + 58, T, 1, [122, 130, 136]); q(0, y + 63, T, 1, [30, 42, 44]); } }
};
const tegole = ({ q, h }) => { q(0, 0, T, T, [30, 38, 48]); for (let y = 0; y < T; y += 8) for (let x = -4; x < T; x += 8) { const o = (y / 8) & 1 ? 4 : 0, c = per([52, 64, 78], 0.78 + h() * 0.42); q(x + o, y, 7, 7, c); q(x + o + 1, y, 3, 7, per(c, 1.16)); q(x + o, y + 6, 7, 1, per(c, 0.6)); } };
const banchina = ({ q, h }) => { q(0, 0, T, T, [44, 50, 57]); for (let y = 0; y < T; y += 16) for (let x = -16; x < T; x += 32) { const o = (y / 16) & 1 ? 16 : 0, c = per([78, 86, 94], 0.8 + h() * 0.34); q(x + o, y, 31, 15, c); q(x + o, y, 31, 1, per(c, 1.2)); if (h() < 0.2) q(x + o + h() * 20, y + 5, 8, 3, [50, 72, 70]); } };

// nome -> facce tra cui scegliere a caso
const STRATI = {}, PITTORI = []; const aggiungi = (n, f) => { (STRATI[n] ||= []).push(PITTORI.length); PITTORI.push(f); };
for (const n in FACCIATE) for (let i = 0; i < (n === 'servizio' ? 1 : 4); i++) aggiungi(n, FACCIATE[n]); for (const n in TETTI) aggiungi(n, TETTI[n]); aggiungi('cose', cose); aggiungi('insegne', insegne);
for (let i = 0; i < 4; i++) { aggiungi('casa' + i, intonaco(i, false)); aggiungi('terra' + i, intonaco(i, true)); } aggiungi('tegole', tegole); aggiungi('pietra', banchina);
let facce; function texture() {
  if (facce) return facce; const out = new Uint8Array(T * T * 4 * PITTORI.length); PITTORI.forEach((f, i) => out.set(dipingi(f, i + 1), i * T * T * 4)); const t = facce = new THREE.DataArrayTexture(out, T, T, PITTORI.length);
  t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 1; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t;
}

// ---------- la maglia ----------
class Maglia {
  p = []; n = []; u = []; t = []; i = [];
  // o: angolo in alto a sinistra visto da fuori, dx: verso destra, giu: verso il basso; uv in pixel della faccia: [x, y, larghezza, altezza]; tinta: [r, g, b]; luce: quanto brilla (negativa: lampeggia)
  quad(o, dx, giu, strato, uv, tinta = [1, 1, 1], luce = 1) {
    const [a, b, c] = giu, [d, e, f] = dx, n = [b * f - c * e, c * d - a * f, a * e - b * d], m = Math.hypot(...n) || 1, k = this.p.length / 3;
    for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { this.p.push(o[0] + d * s + a * t, o[1] + e * s + b * t, o[2] + f * s + c * t); this.n.push(n[0] / m, n[1] / m, n[2] / m); this.u.push((uv[0] + uv[2] * s) / T, (uv[1] + uv[3] * t) / T, strato); this.t.push(...tinta, luce); }
    this.i.push(k, k + 3, k + 1, k + 1, k + 3, k + 2);
  }
  // un oggetto a scatola, girato di ang: ogni lato mostra un riquadro intero di COSE
  scatola(x, y, z, w, h, d, lato = 'metallo', sopra = lato, { ang = 0, tinta, luce, solo = '' } = {}) {
    const c = Math.cos(ang), s = Math.sin(ang), P = (u, a, v) => [x + u * c + v * s, y + a, z - u * s + v * c], D = (u, v) => [u * c + v * s, 0, -u * s + v * c], S = STRATI.cose[0], r = (n) => { const [a, b] = COSE[n]; return [a * 32 + 0.6, b * 32 + 0.6, 30.8, 30.8]; };
    if (solo !== 'sopra') { this.quad(P(-w / 2, h, d / 2), D(w, 0), [0, -h, 0], S, r(lato), tinta, luce); this.quad(P(w / 2, h, d / 2), D(0, -d), [0, -h, 0], S, r(lato), tinta, luce); this.quad(P(w / 2, h, -d / 2), D(-w, 0), [0, -h, 0], S, r(lato), tinta, luce); this.quad(P(-w / 2, h, -d / 2), D(0, d), [0, -h, 0], S, r(lato), tinta, luce); }
    if (sopra) this.quad(P(-w / 2, h, -d / 2), D(w, 0), D(0, d), S, r(sopra), tinta, luce);
  }
  // un muro da (x0, z0) a (x1, z1), visto da fuori da sinistra a destra. Va a pezzi di 8 moduli per 4 piani, ognuno con la sua faccia: così le stesse finestre accese non si ripetono in fila
  muro([x0, z0], [x1, z1], su, giu, stile, seme, { scala = 4, modulo = 16, piano = 32, pezzo = 1, tinta, luce = 1, primo = null } = {}) {
    const w = Math.hypot(x1 - x0, z1 - z0), tutti = Math.max(1, Math.round(w / modulo / scala)), passo = T / modulo * pezzo, alto = T * scala * pezzo;
    for (let a = 0; a < tutti; a += passo) { const n = Math.min(passo, tutti - a), f = a / tutti, dx = [(x1 - x0) * n / tutti, 0, (z1 - z0) * n / tutti]; for (let y = su, r = 0; y > giu + 0.01; y -= alto, r++) { const h = Math.min(alto, y - giu), l = STRATI[stile], ultimo = primo && y - h <= giu + 0.01; this.quad([x0 + (x1 - x0) * f, y, z0 + (z1 - z0) * f], dx, [0, -h, 0], ultimo ? STRATI[primo][0] : l[Math.floor(caso(seme, a, r) * l.length)], [Math.floor(caso(seme, a, r, 2) * T / modulo) * modulo, ultimo ? 0 : Math.floor(caso(seme, a, r, 3) * T / piano) * piano, n * modulo, h / scala], tinta, luce); } }
  }
  mesh(materiale) {
    const g = new THREE.BufferGeometry(), A = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); A('position', this.p, 3); A('normal', this.n, 3); A('aUv', this.u, 3); A('aTinta', this.t, 4); g.setIndex(this.i); const m = new THREE.Mesh(g, materiale); m.renderOrder = 0.5; return m; // dopo l'arena: quello che lei copre non si colora due volte
  }
}
const FONDO = 'vec3(.0018,.0030,.0070)';
// foschia: più si scende e più ci si allontana, più il colore va verso l'aria della città, illuminata dal basso
const ARIA = `vec3 aria(vec3 c, vec3 w, float giu){ float d=length(w.xz); c=mix(c,vec3(.0042,.0105,.0170),clamp(-w.y/giu,0.,1.)*.62); return mix(c,${FONDO},smoothstep(uLontano.x,uLontano.y,d)); }`;
const materiale = (uni, lontano, tono) => new THREE.ShaderMaterial({ uniforms: { ...uni, uTono: { value: tono }, uTex: { value: texture() }, uLontano: { value: new THREE.Vector2(...lontano) } },
  vertexShader: 'attribute vec3 aUv; attribute vec4 aTinta; varying vec3 vUvS, vMondo; varying vec4 vTinta; varying float vSole; void main(){ vUvS=aUv; vTinta=aTinta; vec4 w=modelMatrix*vec4(position,1.); vMondo=w.xyz; vec3 n=normalize(mat3(modelMatrix)*normal); vSole=n.y>.3?.92+.3*max(0.,dot(n,vec3(-.5,.78,.42))):.42+.62*max(0.,dot(n,normalize(vec3(-.62,.1,.5)))); gl_Position=projectionMatrix*viewMatrix*w; }',
  fragmentShader: `precision highp sampler2DArray; uniform sampler2DArray uTex; uniform float uTempo, uBuioCitta, uTono; uniform vec2 uLontano; uniform vec3 uNascondi; varying vec3 vUvS, vMondo; varying vec4 vTinta; varying float vSole;
    vec2 nitido(vec2 uv){ vec2 p=uv*128., s=floor(p+.5), d=max(fwidth(p),vec2(1e-5)); return (s+clamp((p-s)/d,-.5,.5))/128.; } ${ARIA}
    void main(){ if(uNascondi.z>.5&&dot(vMondo.xz,uNascondi.xy)>0.) discard; vec4 t=textureGrad(uTex,vec3(nitido(vUvS.xy),floor(vUvS.z+.5)),dFdx(vUvS.xy),dFdy(vUvS.xy));
      float l=vTinta.a<0.?-vTinta.a*step(.55,fract(uTempo*.42+vTinta.a*3.7)):vTinta.a; vec3 c=t.rgb*vTinta.rgb*(vSole*(1.-t.a)*uTono+t.a*l*uBuioCitta); gl_FragColor=vec4(aria(c,vMondo,6200.),1.);
      #include <colorspace_fragment>
    }` });

// ---------- Studio Zenit: la città ----------
const TINTE = [[1, 1, 1], [0.86, 0.94, 1.06], [1.06, 1.02, 0.98], [0.8, 0.9, 0.96], [0.94, 0.98, 1.1]], NEON = [[0.45, 1, 0.98], [0.62, 0.8, 1], [0.9, 1, 1]];
// evita: rettangoli [x, z, larghezza, profondità] già occupati da un altro corpo o da un'insegna: lì niente oggetti
function tetto(m, x, z, w, d, y, s, ricco, evita = []) {
  const h = (k) => caso(s, k, 71), verde = h(1) < 0.16, elio = !verde && !evita.length && Math.min(w, d) > 760 && h(1) > 0.72, n = verde ? 'giardino' : ['bitume', 'lastre', 'bitume', 'lamiera'][Math.floor(h(2) * 4)], tinta = TINTE[Math.floor(h(3) * 5)];
  m.quad([x - w / 2, y, z - d / 2], [w, 0, 0], [0, 0, d], STRATI[n][0], [Math.floor(h(4) * 8) * 16, Math.floor(h(5) * 8) * 16, w / 4, d / 4], tinta); if (!ricco) return;
  // cordolo: quattro muretti
  for (const [a, b, l, p] of [[0, -d / 2 + 9, w, 18], [0, d / 2 - 9, w, 18], [-w / 2 + 9, 0, 18, d - 36], [w / 2 - 9, 0, 18, d - 36]]) m.scatola(x + a, y, z + b, l, 44, p, 'bordo', 'bordo', { tinta });
  if (elio) { const q = 520; m.scatola(x, y, z, q + 40, 34, q + 40, 'metallo', null); m.quad([x - q / 2 - 20, y + 34, z - q / 2 - 20], [q + 40, 0, 0], [0, 0, q + 40], STRATI.eliporto[0], [0, 0, T, T]); }
  // il resto del tetto a riquadri di 210: in ognuno una cosa sola, quindi niente si compenetra
  const C = 210, nx = Math.floor((w - 70) / C), nz = Math.floor((d - 70) / C); let cabina = false, traliccio = false;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const cx = x + (i - (nx - 1) / 2) * C, cz = z + (j - (nz - 1) / 2) * C, e = caso(s, i, j, 5), g = caso(s, i, j, 6); if ((elio && Math.abs(cx - x) < 390 && Math.abs(cz - z) < 390) || evita.some(([a, b, l, p]) => Math.abs(cx - a) < l / 2 + 105 && Math.abs(cz - b) < p / 2 + 105)) continue;
    if (!cabina && e > 0.4) { cabina = true; m.scatola(cx, y, cz, 170, 116, 130, 'porta', 'metallo', { ang: Math.floor(g * 4) * Math.PI / 2 }); continue; } if (verde) { if (e < 0.12) m.scatola(cx, y, cz, 90, 26, 34, 'legno'); continue; }
    if (e < 0.3) { m.scatola(cx, y, cz, 128, 74, 92, 'griglia', 'ventola'); if (g < 0.6) m.scatola(cx - 20, y, cz + 74, 26, 22, 56, 'metallo'); } // condizionatore e il suo tubo
    else if (e < 0.4) { for (const q of [-46, 46]) m.scatola(cx + q, y, cz, 78, 58, 78, 'griglia', 'ventola'); }
    else if (e < 0.47) { for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; m.scatola(cx, y + 34, cz, 53, 118, 128, 'cisterna', 'metallo', { ang: a }); } for (const [a, b] of [[-42, -42], [42, -42], [-42, 42], [42, 42]]) m.scatola(cx + a, y, cz + b, 8, 34, 8, 'scuro'); } // serbatoio a otto lati, sui piedi
    else if (e < 0.55) m.scatola(cx, y, cz, 150, 22, 96, 'metallo', 'lucernario'); else if (e < 0.63) { for (let k = 0; k < 3; k++) { m.scatola(cx - 50 + k * 50, y, cz + (k % 2) * 30, 18, 46 + k * 12, 18, 'metallo'); m.scatola(cx - 50 + k * 50, y + 46 + k * 12, cz + (k % 2) * 30, 28, 8, 28, 'scuro'); } }
    else if (!traliccio && e < 0.72) { traliccio = true; const a = 420 + g * 420; m.scatola(cx, y, cz, 46, 18, 46, 'scuro'); m.scatola(cx, y + 18, cz, 12, a * 0.6, 12, 'metallo'); m.scatola(cx, y + 18 + a * 0.6, cz, 6, a * 0.4, 6, 'metallo'); for (const f of [0.35, 0.5, 0.75]) m.scatola(cx, y + a * f, cz, 90 - f * 50, 5, 5, 'metallo', 'metallo', { ang: g * 3 }); m.scatola(cx, y + 18 + a, cz, 14, 14, 14, 'bianca', 'bianca', { luce: -1.6 - g }); }
  }
}
// un corpo dell'edificio: quattro muri e il tetto
function corpo(m, x, z, w, d, su, giu, stile, s, { ricco, tinta, retro, evita }) {
  const a = [x - w / 2, z - d / 2], b = [x + w / 2, z - d / 2], c = [x + w / 2, z + d / 2], e = [x - w / 2, z + d / 2], opz = { tinta, pezzo: ricco ? 1 : 2 };
  m.muro(e, c, su, giu, stile, s + 1, opz); m.muro(c, b, su, giu, retro ? 'servizio' : stile, s + 2, opz); m.muro(b, a, su, giu, stile, s + 3, opz); m.muro(a, e, su, giu, stile, s + 4, opz); tetto(m, x, z, w, d, su, s, ricco, evita);
}
function palazzo(m, x, z, w, d, su, s, ricco) {
  const h = (k) => caso(s, k, 33), stile = ['vetro', 'cemento', 'balconi', 'lamelle'][Math.floor(h(1) * 4)], opz = { ricco, tinta: TINTE[Math.floor(h(2) * 5)], retro: h(3) < 0.4 }, forma = h(4), arr = (v) => Math.max(320, Math.round(v / 64) * 64); w = arr(w); d = arr(d); const insegna = ricco && h(12) < 0.45 && forma >= 0.55 && w > 700;
  if (forma < 0.4 && Math.min(w, d) > 640) { // a gradoni: ogni corpo è più stretto di quello sotto
    const g = 384 + Math.floor(h(5) * 5) * 128, w2 = arr(w * 0.72), d2 = arr(d * 0.72), dx = (h(6) - 0.5) * (w - w2) * 0.7, dz = (h(7) - 0.5) * (d - d2) * 0.7; const w3 = arr(w2 * 0.55), d3 = arr(d2 * 0.55), terzo = h(8) < 0.4 && Math.min(w2, d2) > 640; corpo(m, x, z, w, d, su - g, STRADA, stile, s, { ...opz, evita: [[x + dx, z + dz, w2, d2]] }); corpo(m, x + dx, z + dz, w2, d2, su, su - g, stile, s + 10, { ...opz, evita: terzo ? [[x + dx, z + dz, w3, d3]] : [] });
    if (terzo) corpo(m, x + dx, z + dz, w3, d3, su + 320, su, 'lamelle', s + 20, opz);
  } else if (forma < 0.55 && w > 900) { // due torri su una base, unite da un ponte
    const base = Math.max(STRADA + 640, su - 1536 - Math.floor(h(5) * 6) * 128), w2 = arr(w * 0.36); corpo(m, x, z, w, d, base, STRADA, stile, s, { ...opz, evita: [-1, 1].map((q) => [x + q * (w - w2) / 2, z, w2, arr(d * 0.8)]) }); corpo(m, x - (w - w2) / 2, z, w2, arr(d * 0.8), su, base, stile, s + 10, opz); corpo(m, x + (w - w2) / 2, z, w2, arr(d * 0.8), su - 384, base, stile, s + 20, opz);
    const p = w - 2 * w2, y = su - 896; m.muro([x - p / 2, z + 80], [x + p / 2, z + 80], y + 128, y, 'vetro', s + 5, opz); m.muro([x + p / 2, z - 80], [x - p / 2, z - 80], y + 128, y, 'vetro', s + 6, opz); m.quad([x - p / 2, y + 128, z - 80], [p, 0, 0], [0, 0, 160], STRATI.lamiera[0], [0, 0, p / 4, 40]);
  } else corpo(m, x, z, w, d, su, STRADA, stile, s, insegna ? { ...opz, evita: [[x, z + d / 2 - 60, 600, 90]] } : opz);
  if (h(9) < 0.16) { const c = NEON[Math.floor(h(10) * 3)], l = 900 + h(11) * 900; if (forma >= 0.55) for (const [a, b] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) m.scatola(x + a * (w / 2 + 3), su - l, z + b * (d / 2 + 3), 12, l, 12, 'bianca', 'bianca', { tinta: c, luce: 0.42 }); } // spigoli luminosi
  if (insegna) { // insegna di uno sponsor sul bordo del tetto, sui suoi montanti
    const v = Math.floor(h(13) * 4), l = 560, a = 140, y = su + 74, zz = z + d / 2 - 46; for (const q of [-0.42, -0.14, 0.14, 0.42]) { m.scatola(x + q * l, su, zz - 12, 10, 74 + a, 10, 'metallo'); m.scatola(x + q * l, su, zz - 60, 8, 90, 8, 'metallo'); }
    m.quad([x - l / 2, y + a, zz], [l, 0, 0], [0, -a, 0], STRATI.insegne[0], [0, v * 32, T, 32], [1, 1, 1], 1.25); m.quad([x + l / 2, y + a, zz - 6], [-l, 0, 0], [0, -a, 0], STRATI.cose[0], [64, 32, 32, 32]);
  }
}
// il grattacielo Zenit sotto l'arena: cornicione, facciata, una terrazza più larga in basso
function zenit(m) {
  const o = { tinta: [0.92, 0.98, 1.06] }, giro = (w, d, su, giu, stile, s) => { m.muro([-w, d], [w, d], su, giu, stile, s, o); m.muro([w, d], [w, -d], su, giu, stile, s + 1, o); m.muro([w, -d], [-w, -d], su, giu, stile, s + 2, o); m.muro([-w, -d], [-w, d], su, giu, stile, s + 3, o); };
  m.scatola(0, -196, 0, 1192, 40, 1016, 'bordo', 'scuro'); m.scatola(0, -204, 0, 1200, 8, 1024, 'bianca', null, { tinta: [0.42, 1, 0.96], luce: 0.55 }); giro(576, 480, -204, -1868, 'vetro', 901); // sotto l'orlo degli esagoni
  tetto(m, 0, 0, 1536, 1344, -1868, 907, true, [[0, 0, 1152, 960]]); giro(768, 672, -1868, STRADA, 'lamelle', 911);
}
function citta(uni) {
  const g = new THREE.Group(), mat = materiale(uni, [6500, 14500], 0.72), z = new Maglia(), R = 5, spicchi = new Map(); zenit(z); g.add(z.mesh(mat)); // spicchi: una maglia per ogni quartiere, così quello che è fuori dall'inquadratura non si calcola
  const isolati = []; for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) isolati.push([i, j]); isolati.sort((a, b) => Math.hypot(...a) - Math.hypot(...b)); // dai più vicini, che coprono gli altri
  for (const [i, j] of isolati) {
    const anello = Math.max(Math.abs(i), Math.abs(j)), h = (k) => caso(i + 50, j + 50, k); if (!anello || Math.hypot(i, j) > 5.4) continue; const cx = i * PASSO, cz = j * PASSO, L = PASSO - VIA, s = (i + 50) * 1000 + (j + 50) * 7, ricco = anello < 3;
    // vicino i tetti stanno sotto l'arena; più lontano ci sono anche torri più alte
    const su = (k) => { const v = h(k); return -(anello === 1 ? 520 + Math.floor(v * 15) * 128 : anello === 2 ? 640 + Math.floor(v * 24) * 128 : -300 + Math.floor(v * 32) * 128); }, tipo = h(1), M = 70; // M: marciapiede e cortile intorno
    const q = anello === 1 ? `${i},${j}` : `${anello > 3 ? 'l' : 'm'}${Math.floor((Math.atan2(j, i) / Math.PI + 1) * 5.999)}`; if (!spicchi.has(q)) spicchi.set(q, new Maglia()); const m = spicchi.get(q);
    if (tipo < 0.3) palazzo(m, cx, cz, L - 2 * M - h(2) * 420, L - 2 * M - h(3) * 420, su(4), s, ricco);
    else if (tipo < 0.62) { const w = (L - 3 * M) / 2, v = h(5) < 0.5; for (const q of [-1, 1]) palazzo(m, cx + (v ? q * (w + M) / 2 : 0), cz + (v ? 0 : q * (w + M) / 2), v ? w : L - 2 * M - h(6 + q) * 300, v ? L - 2 * M - h(6 + q) * 300 : w, su(10 + q), s + 40 + q * 40, ricco); }
    else { const w = (L - 3 * M) / 2; for (const a of [-1, 1]) for (const b of [-1, 1]) palazzo(m, cx + a * (w + M) / 2, cz + b * (w + M) / 2, w - h(20 + a) * 90, w - h(24 + b) * 90, su(30 + a * 3 + b), s + 200 + a * 60 + b * 200, ricco); }
  }
  const terra = new THREE.Mesh(new THREE.PlaneGeometry(32000, 32000).rotateX(-Math.PI / 2), materialeStrada(uni)); terra.position.y = STRADA; terra.frustumCulled = false; terra.renderOrder = 0.6; const t = traffico(uni); const l = [...[...spicchi.values()].map((x) => x.mesh(mat)), terra, t]; g.add(...l); for (const x of l) x.rotation.y = ROTAZIONE; return g;
}
// strade viste dall'alto: corsie, strisce, marciapiedi, lampioni con la loro pozza di luce, asfalto bagnato
const materialeStrada = (uni) => new THREE.ShaderMaterial({ uniforms: { ...uni, uLontano: { value: new THREE.Vector2(6500, 14500) } },
  vertexShader: 'varying vec2 vP; varying vec3 vMondo; void main(){ vP=position.xz; vec4 w=modelMatrix*vec4(position,1.); vMondo=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
  fragmentShader: `uniform float uTempo, uBuioCitta; uniform vec2 uLontano; varying vec2 vP; varying vec3 vMondo; ${ARIA} float h(vec2 p){ p=fract(p*vec2(.1031,.1137)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }
    void main(){ vec2 p=floor(vP/8.)*8.+4., c=mod(p+${PASSO / 2}.,${PASSO}.)-${PASSO / 2}., a=${PASSO / 2}.-abs(c); // a: distanza dal mezzo della strada, sui due assi
      float via=min(a.x,a.y), lungo=a.x<a.y?p.y:p.x, incrocio=max(a.x,a.y); vec3 k; float g=h(floor(p/16.)+77.);
      if(via>${VIA / 2}.) k=vec3(.014,.017,.022)*(.8+.4*g)*(mod(p.x,64.)<8.||mod(p.y,64.)<8.?.7:1.); else if(via>210.){ k=vec3(.030,.035,.043)*(.85+.3*g)*(mod(lungo,48.)<8.?.75:1.); if(via<218.) k*=1.9; }
      else { k=vec3(.0085,.0105,.0150)*(.8+.5*g); if(incrocio>330.){ if(via<5.) k=vec3(.07,.08,.09); else if(abs(via-105.)<4.&&mod(lungo,120.)<56.) k=vec3(.06,.07,.08); } else if(incrocio>232.&&incrocio<306.&&mod(via,36.)<18.) k=vec3(.075,.085,.095); }
      if(incrocio>250.||via>210.){ vec2 q=vec2(abs(via-250.),abs(mod(lungo,420.)-210.)); float d=length(q*vec2(1.,.8)); vec3 l=mix(vec3(.55,.66,.70),vec3(.62,.60,.54),step(.5,h(vec2(floor(lungo/420.),floor(vP.x/2500.)+3.)))); k+=l*(.055*exp(-d*d/16000.)+.75*step(d,14.))*uBuioCitta; }
      gl_FragColor=vec4(aria(k,vMondo,6200.),1.);
      #include <colorspace_fragment>
    }` });
// auto sulle strade e aeromobili a mezz'aria tra i palazzi: solo le luci, con il fascio davanti. Si muovono nello shader, quindi non costano niente
function traffico(uni) {
  const N = 300, g = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), a = new Float32Array(N * 4), b = new Float32Array(N * 4); g.index = p.index; g.setAttribute('position', p.attributes.position); g.setAttribute('uv', p.attributes.uv);
  for (let i = 0; i < N; i++) { const h = (k) => caso(i, k, 19), vola = i >= 250, quale = Math.floor(h(1) * (vola ? 4 : 8)) - (vola ? 2 : 4), verso = h(2) < 0.5 ? 1 : -1, corsia = vola ? 60 + h(3) * 120 : h(3) < 0.5 ? 55 : 155; a.set([(quale + 0.5) * PASSO + corsia * verso, vola ? -900 - Math.floor(h(4) * 9) * 260 : STRADA + 14, h(5) * 26000, verso * (vola ? 420 + h(6) * 200 : 260 + h(6) * 160)], i * 4); b.set([h(7) < 0.5 ? 1 : 0, vola ? 1 : 0, 0.75 + h(8) * 0.4, h(9)], i * 4); }
  g.setAttribute('aVia', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('aTipo', new THREE.InstancedBufferAttribute(b, 4)); g.instanceCount = N;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...uni, uLontano: { value: new THREE.Vector2(6500, 14500) } },
    vertexShader: 'attribute vec4 aVia, aTipo; uniform float uTempo; varying vec2 vUv; varying vec3 vMondo; varying float vForza; void main(){ vUv=uv; float s=mod(aVia.z+aVia.w*uTempo,26000.)-13000., v=sign(aVia.w); vec2 q=vec2(position.x*620.*v,position.z*(aTipo.y>.5?150.:130.)); vec3 p=aTipo.x>.5?vec3(s+q.x,aVia.y,aVia.x+q.y):vec3(aVia.x+q.y,aVia.y,s+q.x); vec4 w=modelMatrix*vec4(p,1.); vMondo=w.xyz; vForza=aTipo.z; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform vec2 uLontano; varying vec2 vUv; varying vec3 vMondo; varying float vForza;
      void main(){ vec2 p=vec2(vUv.x*62.,abs(vUv.y-.5)*13.); vec3 c=vec3(0.); p=floor(p)+.5; if(p.x<22.&&p.y<4.) c=vec3(.012,.016,.022); if(p.x<2.5&&p.y>1.5&&p.y<4.) c=vec3(.10,.34,.36); if(p.x>20.&&p.x<22.5&&p.y>1.5&&p.y<4.) c=vec3(.85,.95,1.);
        if(p.x>=22.){ float f=(p.x-22.)/40.; c=vec3(.30,.35,.38)*(1.-f)*(1.-f)*smoothstep(1.,.2,p.y/(3.2+f*3.4)); } c*=vForza*(1.-smoothstep(uLontano.x,uLontano.y,length(vMondo.xz)))*(1.-.4*clamp(-vMondo.y/6200.,0.,1.)); gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }` })); m.frustumCulled = false; m.renderOrder = 1; return m;
}

// ---------- Mercato dei Canali: isole di case, con la riva, i lampioni, i pali e le barche ----------
function casa(m, P, D, u, v, w, d, piani, n, s) { // u, v: centro sull'isola; il fronte guarda verso +v
  const h = (k) => caso(s, k, 57), su = 22 + piani * 128, giu = 22, opz = { scala: 2, modulo: 32, piano: 64, tinta: [1, 1, 1], luce: 0.95 }, a = P(u - w / 2, v + d / 2), b = P(u + w / 2, v + d / 2), c = P(u + w / 2, v - d / 2), e = P(u - w / 2, v - d / 2), T2 = STRATI.tegole[0], g = 66 + h(1) * 44, fuori = 12;
  const muro = (p, q, k) => { const pp = [p[0], p[2]], qq = [q[0], q[2]]; if (su - 256 > giu + 1) m.muro(pp, qq, su, giu + 256, 'casa' + n, s + k, opz); m.muro(pp, qq, Math.min(su, giu + 256), giu, 'casa' + n, s + k + 9, { ...opz, primo: 'terra' + n }); }; muro(a, b, 1); muro(b, c, 2); muro(c, e, 3); muro(e, a, 4);
  // tetto a due falde con il colmo lungo la facciata, gronda sporgente e i due triangoli ai lati
  const f = d / 2 + fuori, l = Math.hypot(f, g + 6); for (const q of [1, -1]) { const o = P(u - q * (w / 2 + fuori), v), dx = D(q * (w + 2 * fuori), 0), giuT = D(0, q * f); m.quad([o[0], su + g, o[2]], dx, [giuT[0], -(g + 6), giuT[2]], T2, [Math.floor(h(2) * 8) * 16, 0, (w + 24) / 2, l / 2], [1, 1, 1]); const t = P(u + q * w / 2, v + q * d / 2), t2 = P(u + q * w / 2, v - q * d / 2), cima = P(u + q * w / 2, v), k = m.p.length / 3, nn = D(q, 0); for (const [r, y, tu, tv] of [[t, su, 0, 60], [t2, su, d / 2, 60], [cima, su + g, d / 4, 60 - g / 2]]) { m.p.push(r[0], y, r[2]); m.n.push(nn[0], 0, nn[2]); m.u.push(tu / T, tv / T + 0.02, STRATI['casa' + n][0]); m.t.push(0.9, 0.9, 0.9, 0); } m.i.push(k, k + 1, k + 2); }
  const ang = Math.atan2(-D(1, 0)[2], D(1, 0)[0]); const altana = h(8) < 0.3 && w > 300; for (let i = 0; i < 1 + Math.floor(h(3) * 2); i++) { const q = P(u + (i ? 1 : -1) * (altana ? 90 + h(4 + i) * (w / 2 - 125) : 20 + h(4 + i) * (w / 2 - 60)), v - d * 0.2), y = su + g * 0.45; m.scatola(q[0], y, q[2], 30, 74, 30, 'metallo', 'scuro', { ang, tinta: [0.95, 0.92, 0.95] }); m.scatola(q[0], y + 74, q[2], 42, 12, 42, 'metallo', 'metallo', { ang }); } // comignoli
  if (altana) { const q = P(u, v); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const r = P(u + i * 52, v + j * 42); m.scatola(r[0], su + 10, r[2], 7, g + 62, 7, 'legno', 'legno', { ang }); } m.scatola(q[0], su + g + 14, q[2], 124, 7, 104, 'legno', 'legno', { ang }); } // altana di legno sul tetto
  if (h(9) < 0.35) { const r = P(u + (h(10) - 0.5) * (w - 140), v + d / 2 + 34), t = D(110, 0), z = D(0, 68); m.quad([r[0] - t[0] / 2 - z[0] / 2, 22 + 112, r[2] - t[2] / 2 - z[2] / 2], t, [z[0], -26, z[2]], STRATI.cose[0], [96.6, 64.6, 30.8, 30.8]); } // tenda a righe sopra una bottega
}
function isola(m, ang, dist, largo, fondo, s, ricca, luci) { // una fila di case sulla riva che guarda l'arena, e dietro una seconda
  const c = Math.cos(ang), n = Math.sin(ang), P = (u, v) => [n * (dist + fondo / 2 - v) + c * u, 0, c * (dist + fondo / 2 - v) - n * u], D = (u, v) => [c * u - n * v, 0, -n * u - c * v], S = STRATI.pietra[0], Q = 22, orlo = [0.9, 0.96, 1];
  // la direzione (c, -n) corre lungo la riva; +v va verso l'arena. La banchina: sopra e quattro sponde
  const giro = [[-largo / 2, fondo / 2], [largo / 2, fondo / 2], [largo / 2, -fondo / 2], [-largo / 2, -fondo / 2]].map(([u, v]) => P(-u, v)); const su = P(largo / 2, -fondo / 2); m.quad([su[0], Q, su[2]], D(-largo, 0), D(0, fondo), S, [0, 0, largo / 2, fondo / 2], orlo);
  giro.forEach((p, i) => { const q = giro[(i + 1) % 4], w = Math.hypot(q[0] - p[0], q[2] - p[2]); m.quad([p[0], Q, p[2]], [q[0] - p[0], 0, q[2] - p[2]], [0, -34, 0], S, [0, 0, w / 2, 17], [0.7, 0.8, 0.82]); });
  const Pm = (u, v) => P(-u, v), Dm = (u, v) => D(-u, v); // visto dall'arena, u cresce verso destra
  for (const fila of ricca ? [0, 1] : [0]) { let u = -largo / 2 + 24, i = 0; while (u < largo / 2 - 200) { const h = (k) => caso(s, fila, i, k), w = Math.min(largo / 2 - 24 - u, 64 * (3 + Math.floor(h(1) * 4))); if (w < 190) break; const d = 230 + h(2) * 40; casa(m, Pm, Dm, u + w / 2, fondo / 2 - 104 - d / 2 - fila * 360, w, d, 2 + Math.floor(h(3) * 2) + fila * (h(4) < 0.5 ? 1 : 0), Math.floor(h(5) * 4), s * 31 + fila * 500 + i * 17); u += w + (h(6) < 0.28 ? 70 : 0); i++; } }
  for (let u = -largo / 2 + 90, i = 0; u < largo / 2 - 40; u += 270, i++) { // lampioni, con la luce sulla riva e il riflesso sull'acqua
    const p = Pm(u, fondo / 2 - 30); m.scatola(p[0], Q, p[2], 16, 8, 16, 'scuro', 'scuro', { ang }); m.scatola(p[0], Q, p[2], 6, 118, 6, 'scuro', 'scuro', { ang }); m.scatola(p[0], Q + 118, p[2], 18, 22, 18, 'bianca', 'bianca', { ang, luce: 1, tinta: [0.92, 0.96, 0.92] }); m.scatola(p[0], Q + 140, p[2], 24, 6, 24, 'scuro', 'scuro', { ang });
    luci.push([p[0], Q + 0.8, p[2], 150, 150, ang, 0.34], [...((q) => [q[0], -4.2, q[2]])(Pm(u, fondo / 2 - 6)), 46, 300, ang, 0.3]);
    if (caso(s, i, 91) < 0.6) for (let k = 0; k < 3; k++) { const q = Pm(u + 120 + k * 15 - 15, fondo / 2 + 46 + (k % 2) * 13); m.scatola(q[0], -30, q[2], 11, 110 + k * 12, 11, 'legno', 'bianca', { ang: k, luce: 0 }); } // pali d'ormeggio
    if (caso(s, i, 92) < 0.6) barca(m, Pm(u + 20, fondo / 2 + 44), ang + (caso(s, i, 93) - 0.5) * 0.1, caso(s, i, 94));
  }
}
function barca(m, p, ang, h) { const w = 150 + h * 60, c = Math.cos(ang), s = Math.sin(ang), at = (u) => [p[0] + u * c, p[2] - u * s]; m.scatola(p[0], -8, p[2], w * 0.62, 20, 44, 'legno', 'scuro', { ang }); for (const q of [-1, 1]) { const [x, z] = at(q * w * 0.38); m.scatola(x, -6, z, w * 0.16, 23, 30, 'legno', 'legno', { ang }); const [a, b] = at(q * w * 0.49); m.scatola(a, -2, b, w * 0.08, 27, 13, 'legno', 'legno', { ang }); } if (h > 0.5) { const [x, z] = at(-w * 0.08); m.scatola(x, 12, z, 62, 34, 36, 'metallo', 'tenda', { ang }); } const [x, z] = at(w * 0.42); m.scatola(x, 17, z, 5, 14, 5, 'bianca', 'bianca', { ang, luce: 0.9 }); }
function campanile(m, x, z, ang, s) { const w = 128, r = (u, v) => [x + u * Math.cos(ang) + v * Math.sin(ang), z - u * Math.sin(ang) + v * Math.cos(ang)], q = [r(-w / 2, w / 2), r(w / 2, w / 2), r(w / 2, -w / 2), r(-w / 2, -w / 2)], alto = 720; for (let i = 0; i < 4; i++) { m.muro(q[i], q[(i + 1) % 4], alto, 22, 'pietra', s + i, { scala: 2, modulo: 32, piano: 32, tinta: [0.9, 0.94, 1] }); const n = q[(i + 1) % 4], a = q[i]; const k = m.p.length / 3, nm = [((a[0] + n[0]) / 2 - x) / w * 1.6, 0.5, ((a[1] + n[1]) / 2 - z) / w * 1.6]; for (const [px, py, pz, tu, tv] of [[a[0], alto + 14, a[1], 0, 90], [n[0], alto + 14, n[1], 64, 90], [x, alto + 210, z, 32, 0]]) { m.p.push(px, py, pz); m.n.push(...nm); m.u.push(tu / T, tv / T, STRATI.tegole[0]); m.t.push(1, 1, 1, 0); } m.i.push(k, k + 1, k + 2); } m.scatola(x, alto, z, w + 26, 14, w + 26, 'bordo', 'bordo', { ang }); m.scatola(x, alto - 110, z, w + 6, 60, 54, 'lucernario', null, { ang, luce: 0.8 }); m.scatola(x, alto - 110, z, 54, 60, w + 6, 'lucernario', null, { ang, luce: 0.8 }); }
function canali(uni) {
  const g = new THREE.Group(), m = new Maglia(), luci = [];
  // isole a ventaglio: tra una e l'altra passa un canale. Il primo giro è vicino e irregolare, gli altri si perdono nella foschia
  for (const [giro, dist, quante, largo] of [[0, 1060, 7, 860], [1, 2050, 9, 1180], [2, 3200, 11, 1500], [3, 4350, 12, 1900]]) for (let i = 0; i < quante; i++) { const h = (k) => caso(giro, i, k, 23); if (giro === 0 && i === 3) continue; const ang = (i + (giro % 2) * 0.5 + (h(1) - 0.5) * 0.1) / quante * Math.PI * 2; isola(m, ang, dist + h(2) * (giro ? 260 : 130), largo * (0.82 + h(3) * 0.2), giro ? 860 : 780, giro * 100 + i, giro < 3, luci); }
  { const a = 3 / 7 * Math.PI * 2, x = Math.sin(a) * 1560, z = Math.cos(a) * 1560; m.scatola(x, -30, z, 330, 52, 330, 'bordo', 'bordo', { ang: a }); campanile(m, x, z, a, 1); } // al posto dell'isola che manca nel primo giro: il campanile, da solo
  g.add(m.mesh(materiale(uni, [2600, 5600], 0.88)));
  // aloni dei lampioni, tutti insieme
  const p = [], c = [], u = [], ix = [], l2 = []; luci.forEach(([x, y, z, a, b, ang, f]) => { const k = p.length / 3, s = Math.sin(ang), o = Math.cos(ang), d = Math.hypot(x, z), r = f * Math.max(0, 1 - Math.max(0, d - 1800) / 3000); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { if (y < 0) { p.push(x, y, z); l2.push(i * a / 2, (j + 1) * b / 2); } else { p.push(x + o * i * a / 2 + s * j * b / 2, y, z - s * i * a / 2 + o * j * b / 2); l2.push(0, 0); } c.push(r * 0.62, r * 0.72, r * 0.68); u.push(i, j); } ix.push(k, k + 2, k + 1, k, k + 3, k + 2); });
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); q.setAttribute('aRiflesso', new THREE.Float32BufferAttribute(l2, 2)); q.setIndex(ix); // un riflesso si allunga dal lampione verso chi guarda, da qualunque lato
  const l = new THREE.Mesh(q, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: uni, vertexShader: 'attribute vec3 color; attribute vec2 aRiflesso; uniform vec3 uNascondi; varying vec2 vUv; varying vec3 vC, vM; void main(){ vUv=uv; vC=color; vec2 v=uNascondi.xy; vM=position+vec3(v.y*aRiflesso.x+v.x*aRiflesso.y,0.,-v.x*aRiflesso.x+v.y*aRiflesso.y); gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(vM,1.); }',
    fragmentShader: `uniform float uTempo; uniform vec3 uNascondi; varying vec2 vUv; varying vec3 vC, vM; void main(){ if(uNascondi.z>.5&&dot(vM.xz,uNascondi.xy)>0.) discard; float d=length(vUv), f=max(0.,1.-d); if(vM.y<0.) f*=.45+.55*step(.35,fract(sin(floor(vM.z/7.)*12.9+floor(vM.x/7.)*7.1+floor(uTempo*5.)*3.3)*437.5)); gl_FragColor=vec4(vC*f*f,1.);
      #include <colorspace_fragment>
    }` })); l.frustumCulled = false; l.renderOrder = 1; g.add(l); return g;
}

// Si costruisce solo il luogo che serve, la prima volta che serve
export function creaDintorni(scena, uTempo) {
  const uni = { uTempo, uBuioCitta: { value: 1 }, uNascondi: { value: new THREE.Vector3(0, 1, 0) } }, luoghi = {};
  return {
    mostra(acqua) { const n = acqua ? 'canali' : 'citta'; if (!luoghi[n]) scena.add(luoghi[n] = (acqua ? canali : citta)(uni)); for (const k in luoghi) luoghi[k].visible = k === n; },
    // con la telecamera molto bassa le case dalla parte di chi guarda coprirebbero l'arena: non si disegnano
    guarda(az, gradi) { uni.uNascondi.value.set(Math.sin(az), Math.cos(az), gradi < 34 && luoghi.canali?.visible ? 1 : 0); },
    buio(f) { uni.uBuioCitta.value = 1 - 0.55 * f; }, // blackout di Noctelia: si abbassano anche le finestre e i lampioni
  };
}
