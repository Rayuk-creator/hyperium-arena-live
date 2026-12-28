// Prova il generatore su molti semi: quante mappe valide, quanti tentativi, statistiche.
// Uso: node tools/arene/prova_generatore.js [quanti] [cartella-dove-salvare-esempi, o ""] [luogo: 0 Studio Zenit, 1 Mercato dei Canali]
const fs = require('fs');
const path = require('path');
const { generaArena, controllaArena, SALTO } = require('../../src/arene/generatore.js');
const quanti = +process.argv[2] || 2000;
const cartella = process.argv[3];
const luogo = (+process.argv[4] || 0) * SALTO; // 1 = Mercato dei Canali
let falliti = 0, tentMax = 0, tentTot = 0;
const conta = {}, livelli = [0, 0, 0, 0], dz = {};
const t0 = Date.now();
for (let s = luogo + 1; s <= luogo + quanti; s++) {
  let m;
  try { m = generaArena(s); } catch (e) { falliti++; continue; }
  if (!controllaArena(m).ok) { falliti++; continue; }
  if (generaArena(s).livelli.join() !== m.livelli.join()) throw new Error('seme ' + s + ' non deterministico');
  tentMax = Math.max(tentMax, m.tentativo); tentTot += m.tentativo;
  for (const o of m.oggetti) conta[o.tipo] = (conta[o.tipo] || 0) + 1;
  for (const r of m.livelli) for (const ch of r) livelli[+ch]++;
  for (const [z, [a]] of Object.entries(controllaArena(m).distanze)) (dz[z] = dz[z] || []).push(a);
  if (cartella && s <= luogo + 20) fs.writeFileSync(path.join(cartella, 'seme-' + s + '.json'), JSON.stringify(m));
}
const ok = quanti - falliti;
console.log(`semi provati ${quanti}, validi ${ok}, falliti ${falliti}, tempo ${(Date.now() - t0) / 1000}s`);
console.log(`tentativi: media ${(tentTot / ok).toFixed(1)}, massimo ${tentMax}`);
console.log('oggetti per mappa (media):', Object.fromEntries(Object.entries(conta).map(([k, v]) => [k, +(v / ok).toFixed(1)])));
console.log('esagoni per livello (media):', livelli.map((v) => +(v / ok).toFixed(1)));
for (const [z, l] of Object.entries(dz)) console.log(`distanza zona ${z} (squadra A): min ${Math.min(...l)}, media ${(l.reduce((a, b) => a + b) / l.length).toFixed(1)}, max ${Math.max(...l)}`);
