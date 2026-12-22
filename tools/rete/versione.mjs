// Scrive src/rete/versione.js: un'impronta di regole, arena e protocollo. Due pagine giocano insieme solo se è la stessa.
// Uso, dopo ogni modifica a src/regole/, al generatore o a incontro.js: node tools/rete/versione.mjs
import fs from 'node:fs'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
const R = new URL('../../', import.meta.url), FILE = ['pianta', 'dadi', 'campioni', 'abilita', 'sponsor', 'partita'].map((x) => `src/regole/${x}.js`).concat('src/arene/generatore.js', 'assets/arene/studio-zenit/prima-serata.json', 'src/rete/incontro.js');
export function calcola() { const h = crypto.createHash('sha256'); for (const f of FILE) h.update(fs.readFileSync(new URL(f, R), 'utf8').replace(/\r/g, '')); return h.digest('hex').slice(0, 10); }
if (process.argv[1] === fileURLToPath(import.meta.url)) { const v = calcola(); fs.writeFileSync(new URL('src/rete/versione.js', R), `// Scritto da tools/rete/versione.mjs: non modificare a mano\nexport const VERSIONE = '${v}';\n`); console.log(v); }
