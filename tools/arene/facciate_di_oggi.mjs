// Dipinge fuori dal gioco le facciate del Mercato come le fa src/motore/citta.js, per confrontarle con quelle di PixelLab.
// Uso: node tools/arene/facciate_di_oggi.mjs CARTELLA
// Scrive oggi-0…3.raw (le 4 tinte, luci a caso) e riferimento.raw (due moduli a finestre spente: persiane a sinistra, vaso di fiori a destra), RGBA 128 × 128.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const QUI = path.dirname(fileURLToPath(import.meta.url)), leggi = (f) => fs.readFileSync(path.join(QUI, '../../src/motore', f), 'utf8'), dove = process.argv[2];
if (!dove) { console.error('Uso: node tools/arene/facciate_di_oggi.mjs CARTELLA'); process.exit(1); }
const caso = leggi('geometria.js').match(/export (function caso[\s\S]*?\n\})/)?.[1], tutto = leggi('citta.js'), fine = tutto.indexOf('// nome -> facce');
if (!caso || fine < 0) throw new Error('citta.js o geometria.js sono cambiati: aggiornare questo strumento');
const sorgente = tutto.slice(0, fine).replace(/^import.*$/gm, '');
const cambia = (s, da, a) => { if (!s.includes(da)) throw new Error(`in citta.js non c'è più «${da}»: aggiornare questo strumento`); return s.replace(da, a); };
const pittore = (s) => new Function(`${caso}\n${s}\nreturn { dipingi, intonaco };`)();

const oggi = pittore(sorgente);
for (let n = 0; n < 4; n++) fs.writeFileSync(path.join(dove, `oggi-${n}.raw`), oggi.dipingi(oggi.intonaco(n, false), n + 1));

// riferimento: niente luci, niente mattoni scoperti (marroni), vetro di un colore solo
let s = cambia(sorgente, 'const acceso = h() < 0.4,', 'const acceso = false,');
s = cambia(s, 'i < 5; i++) { const x = h() * 118', 'i < 0; i++) { const x = h() * 118');
s = cambia(s, 'function vetroSpento({ q, h }, x, y, w, a) {', 'function vetroSpento({ q, h }, x, y, w, a) { q(x, y, w, a, [20, 28, 40]); return;');
s = cambia(s, 'if (h() < 0.55) for (const d of [-9, 17])', 'if (x % 64 === 0) for (const d of [-7, 16])');
s = cambia(s, 'q(x + 9 + d, y + 20, 6, 26, [36, 66, 68]); for (let j = 21; j < 46; j += 3) q(x + 9 + d, y + j, 6, 1,', 'q(x + 9 + d, y + 20, 5, 26, [36, 66, 68]); for (let j = 21; j < 46; j += 3) q(x + 9 + d, y + j, 5, 1,'); // persiane staccate dal bordo
s = cambia(s, 'if (h() < 0.4) { q(x + 4, y + 48', 'if (x % 64 === 32) { q(x + 4, y + 48');
const spente = pittore(s); fs.writeFileSync(path.join(dove, 'riferimento.raw'), spente.dipingi(spente.intonaco(0, false), 3));
