// Misura i suoni di src/motore/suoni.js in Chrome e ne pareggia il volume per categoria.
// Uso: PLAYWRIGHT=/percorso/node_modules/playwright CHROME=/usr/bin/google-chrome node tools/motore/misura_suoni.mjs [--scrivi]
// Forza: il pezzo da 50 ms più forte, sopra i 250 Hz (quello che si sente dall'altoparlante di un telefono); i bassi contano 8 dB di meno.
import fs from 'node:fs'; import http from 'node:http'; import { createRequire } from 'node:module';
const FILE = new URL('../../src/motore/suoni.js', import.meta.url), { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const VUOLE = [[/^tasto$/, -36], [/^(passo|guado)/, -33], [/^dado$/, -30], [/^(preso|tocca|dadiFermi|rientro|guardia|abilita|registrato|libero|spento|nodus)$/, -26], [/^(crepa|parato|mancato|spinto|tirato|atterra)/, -25], [/^(arma-|balzo|filo|scivolata|salto|riavvolgi|vis|cura|radicato|crescono|schiuma|vapore|ologramma|scambio|muro|cassa|droni|bibita|premio|hype|azione|zampe|muta|guscio|acuto|contrappunto|rifrazione|lente|occhio|scia$|espressa|portato|impulso|cambio|valzer|sbuffi)/, -23],
  [/^bandiera(Torna|Passa|Cade)$/, -25], [/^bandieraPresa$/, -22], [/^(colpito|critico|reazione|caduta|carica|buio|vigile)$/, -21], [/^(colpitoForte|ko|rompe|boato|sigla|fineRound|sponsor|vittoria|sconfitta|bandieraConsegnata)/, -19]], vuole = (n) => VUOLE.find(([r]) => r.test(n))[1];
const testo = fs.readFileSync(FILE, 'utf8'), sito = http.createServer((q, r) => { r.setHeader('content-type', q.url === '/suoni.js' ? 'text/javascript' : 'text/html'); r.end(q.url === '/suoni.js' ? testo : '<!doctype html>'); }).listen(0);
const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] }), p = await b.newPage(); await p.goto(`http://localhost:${sito.address().port}/`);
const l = await p.evaluate(async () => {
  const m = await import('/suoni.js'), N = 44100, W = N / 20, esce = [], db = (x) => 20 * Math.log10(x || 1e-9);
  const picco = (d) => { let v = 0; for (let i = 0; i + W < d.length; i += W / 5) { let s = 0; for (let j = 0; j < W; j++) s += d[i + j] ** 2; v = Math.max(v, Math.sqrt(s / W)); } return db(v); };
  for (const n of Object.keys(m.SUONI)) {
    let forza = 0, massimo = 0, durata = 0, rotti = 0; const G = 5;
    for (let g = 0; g < G; g++) {
      const c = new OfflineAudioContext(2, N * 3.6, N), somma = c.createGain(), taglia = c.createBiquadFilter(), unisci = c.createChannelMerger(2); taglia.type = 'highpass'; taglia.frequency.value = 250; somma.connect(unisci, 0, 0); somma.connect(taglia).connect(unisci, 0, 1); unisci.connect(c.destination);
      m.disegna(c, { g: somma, eco: c.createGain() }, n, 0.003); const x = await c.startRendering(); forza += Math.max(picco(x.getChannelData(1)), picco(x.getChannelData(0)) - 8) / G;
      const f = new OfflineAudioContext(1, N * 3.6, N); m.disegna(f, m.uscita(f, 1), n, 0.003); (await f.startRendering()).getChannelData(0).forEach((v, i) => { v = Math.abs(v); if (!(v >= 0)) rotti++; if (v > massimo) massimo = v; if (v > 0.003) durata = Math.max(durata, i / N); });
    }
    esce.push({ n, volume: m.SUONI[n][0], forza, massimo, durata, rotti });
  } return esce;
}); await b.close(); sito.close();
let nuovo = testo; for (const x of l) { x.vuole = vuole(x.n); const v = +(x.volume * 10 ** ((x.vuole - x.forza) / 20)).toPrecision(2), chiave = /-/.test(x.n) ? `'${x.n}'` : x.n; nuovo = nuovo.replace(`  ${chiave}: [${x.volume},`, `  ${chiave}: [${v},`); }
console.table(Object.fromEntries(l.map((x) => [x.n, { volume: x.volume, 'forza dB': +x.forza.toFixed(1), vuole: x.vuole, 'picco in uscita': +x.massimo.toFixed(2), 'durata s': +x.durata.toFixed(2), rotti: x.rotti }])));
const fuori = l.filter((x) => Math.abs(x.forza - x.vuole) > 2.5 || x.massimo > 0.98 || x.rotti); console.log(fuori.length ? `Da sistemare: ${fuori.map((x) => x.n).join(', ')}` : `${l.length} suoni a posto`); if (process.argv.includes('--scrivi')) { fs.writeFileSync(FILE, nuovo); console.log('Volumi scritti'); }
