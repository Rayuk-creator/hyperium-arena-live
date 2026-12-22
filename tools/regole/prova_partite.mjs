// Gioca molte partite computer contro computer e controlla le regole a ogni azione.
// Uso: node tools/regole/prova_partite.mjs [quante]
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { Pianta, N, vicino, DIREZIONI, RESISTENZA, distanza } from '../../src/regole/pianta.js';
import { Partita, squadreACaso } from '../../src/regole/partita.js';
import { CAMPIONI } from '../../src/regole/campioni.js';
import { previsione, confronta } from '../../src/regole/dadi.js';
import { scegli } from '../../src/regole/computer.js';
const require = createRequire(import.meta.url), { generaArena, casuale } = require('../../src/arene/generatore.js');
const serata = JSON.parse(fs.readFileSync(new URL('../../assets/arene/studio-zenit/prima-serata.json', import.meta.url)));
// le statistiche devono essere quelle delle schede
for (const f of fs.readdirSync('docs/campioni').filter((x) => /^\d/.test(x))) {
  const t = fs.readFileSync('docs/campioni/' + f, 'utf8'), id = Object.keys(CAMPIONI).find((k) => f.includes(k)), v = t.split('\n').find((l) => /^\|( \d+ \|){4}$/.test(l)).match(/\d+/g).map(Number), c = CAMPIONI[id];
  assert.deepEqual([c.passo, c.guardia, c.integrita, c.vis], v, f); assert(t.includes('**Ruolo:** ' + c.ruolo), f);
  const armi = [...t.matchAll(/^## Attacco[^:]*: (.+)\n\n- \*\*Dadi:\*\* (\d+)\n- \*\*Gittata:\*\* (\d+)/gm)].map((m) => [m[1], +m[2], +m[3]]); assert.deepEqual(c.armi.map((a) => [a.nome, a.dadi, a.gittata]), armi, f);
}
// dadi: le probabilità devono essere quelle della tabella «Danno atteso» del documento di design
{ let n = 0; for (const l of fs.readFileSync('docs/design.md', 'utf8').matchAll(/^\| (\d) \|((?: \d,\d\d \(\d+%\) \|){5})$/gm)) [...l[2].matchAll(/(\d,\d\d) \((\d+)%/g)].forEach((m, d) => { const v = previsione(+l[1], d); assert.equal(v.media.toFixed(2).replace('.', ','), m[1]); assert.equal(Math.round(v.colpisce * 100), +m[2]); n++; }); assert.equal(n, 25);
  assert.deepEqual([4, 1, 2, 3].map((d) => previsione(4, d === 4 ? 0 : d, 2).media.toFixed(2)), ['2.67', '2.16', '1.73', '1.38'], 'Asce termiche');
  assert.equal(confronta([6, 6, 4, 1], [6, 4]).danno, 1); assert.equal(confronta([6, 5, 4], [5, 5, 4]).danno, 1); assert.equal(confronta([4, 5, 1], [6, 1]).danno, 1); }
// situazioni preparate su un'arena vuota
{ const vuota = (righe, oggetti = []) => ({ livelli: Array.from({ length: 16 }, (_, r) => righe[r] || '0'.repeat(16)), terreno: [], oggetti });
  const S = { A: ['riavvolgitore', 'mastodonte', 'lupo-rovente', 'vedova-di-seta'], B: ['serra-viva', 'controcorrente', 'lanterna-palude', 'campana-di-schiuma'] };
  const crea = (mappa, posti, dadi = [], sq = 'A') => { let i = 0; const p = new Partita(new Pianta(mappa), S, () => (i < dadi.length ? (dadi[i++] - 0.5) / 6 : 0.01)); p.pedine.forEach((q, j) => { [q.r, q.c] = posti[j] || [15, j * 2]; }); i = 0; Object.assign(p, { fase: 'attivazioni', round: 1, turno: sq }); return p; };
  const m = (t, r, c) => ({ tipo: t, r, c });
  // vista e gittata: Reel-9 in (5,2), Nerine in (5,7)
  let p = crea(vuota({}), { 0: [5, 2], 4: [5, 7] }), t = p.tiro(0, 4); assert.deepEqual([t.attacco, t.difesa, t.distanza], [5, 1, 5], 'mira ferma'); assert.equal(p.tiro(0, 4, true).attacco, 4);
  p = crea(vuota({}), { 0: [5, 2], 4: [5, 12] }); assert.equal(p.tiro(0, 4, true).attacco, 3, 'gittata lunga'); assert.equal(p.tiro(0, 1).no.length > 0, true);
  p = crea(vuota({}, [m('maxischermo', 5, 4)]), { 0: [5, 2], 4: [5, 7] }); assert(/maxischermo/.test(p.tiro(0, 4).no));
  p = crea(vuota({ 5: '0000200000000000' }), { 0: [5, 2], 4: [5, 7] }); assert(/piano/.test(p.tiro(0, 4).no)); p = crea(vuota({ 5: '0000100000000000' }), { 0: [5, 2], 4: [5, 7] }); assert(!p.tiro(0, 4).no, 'un rialzo basso non copre');
  p = crea(vuota({ 5: '0030000000000000' }), { 0: [5, 2], 4: [5, 7] }); assert.equal(p.tiro(0, 4).attacco, 6, 'dall alto');
  // coperture: accanto al bersaglio sì, lontana no; muretto 2; un campione in mezzo 1; non si sommano
  p = crea(vuota({}, [m('cassa', 5, 6)]), { 0: [5, 2], 4: [5, 7] }); assert.equal(p.tiro(0, 4).difesa, 2); p = crea(vuota({}, [m('cassa', 5, 4)]), { 0: [5, 2], 4: [5, 7] }); assert.equal(p.tiro(0, 4).difesa, 1);
  p = crea(vuota({}, [m('muretto', 5, 6)]), { 0: [5, 2], 4: [5, 7] }); assert.equal(p.tiro(0, 4).difesa, 3); p = crea(vuota({}), { 0: [5, 2], 4: [5, 7], 6: [5, 6] }); assert.equal(p.tiro(0, 4).difesa, 2);
  // Reel-9 con un nemico accanto usa solo il calcio
  p = crea(vuota({}), { 0: [5, 2], 4: [5, 3], 5: [5, 8] }); assert.equal(p.tiro(0, 4).arma.nome, 'Calcio del fucile'); assert(/accanto/.test(p.tiro(0, 5).no));
  // mischia: niente con 2 livelli di differenza; accerchiamento
  p = crea(vuota({ 5: '0002000000000000' }), { 1: [5, 2], 4: [5, 3] }); assert(/mischia/.test(p.tiro(1, 4).no)); p = crea(vuota({}), { 1: [5, 2], 4: [5, 3], 2: [5, 4], 3: [4, 3] }); assert.equal(p.tiro(1, 4).attacco, 6);
  // copertura che si rompe con un colpo a vuoto e un 6: vetrata sparita, cassa in 3 colpi poi macerie (1 di movimento in più)
  p = crea(vuota({}, [m('cassa', 5, 6)]), { 0: [5, 2], 4: [5, 7] }, [6, 1, 1, 1, 1, 6, 1, 6, 1, 1, 1, 1, 6, 1]); p.fai({ tipo: 'attiva', i: 0 }); let ev = p.fai({ tipo: 'attacca', j: 4 }); assert.equal(ev[1].resta, 2); ev = p.fai({ tipo: 'attacca', j: 4 }); assert.equal(ev[1].resta, 1); assert.throws(() => p.fai({ tipo: 'attacca', j: 4 }), /massimo/);
  p.pianta.colpisci(5 * N + 6); assert(p.pianta.macerie(5, 6) && !p.pianta.bloccato(5, 6)); assert.equal(p.tiro(0, 4).difesa, 1); assert.equal(p.arrivi(0, 1).get(5 * N + 6), undefined); assert.equal(p.arrivi(0, 2).get(5 * N + 6).mosse, 2);
  // colpire apposta una copertura
  p = crea(vuota({}, [m('cassa', 5, 6), m('maxischermo', 5, 1)]), { 0: [5, 2], 4: [5, 7] }, [6, 5, 4, 1, 1]); p.fai({ tipo: 'attiva', i: 0 }); ev = p.fai({ tipo: 'attacca', k: 5 * N + 6 }); assert.equal(ev[1].resta, 0); assert(p.pianta.macerie(5, 6)); assert.throws(() => p.fai({ tipo: 'attacca', k: 5 * N + 1 }), /rompere/);
  // la vista è uguale nei due sensi, su arene vere
  for (let s = 1; s < 6; s++) { const P = new Pianta(generaArena(s)); for (let a = 0; a < 256; a += 3) for (let b = a + 1; b < 256; b += 5) assert.equal(P.vista(a, b).libera, P.vista(b, a).libera, `vista ${s} ${a} ${b}`); }
  // spinta giù da un bordo di 3 livelli: 2 danni in più; trazione di 2 con un critico; radicato
  p = crea(vuota({ 5: '0033000000000000' }), { 1: [5, 2], 4: [5, 3] }, [6, 1, 1, 1, 1]); p.fai({ tipo: 'attiva', i: 1 }); ev = p.fai({ tipo: 'attacca', j: 4 }); assert.equal(ev[1].tipo, 'spinto'); assert.equal(p.cella(4), 5 * N + 4); assert.equal(p.pedine[4].integrita, 8 - 1 - 2);
  p = crea(vuota({}), { 3: [5, 2], 4: [5, 7] }, [6, 1, 1, 1]); p.fai({ tipo: 'attiva', i: 3 }); p.fai({ tipo: 'attacca', j: 4 }); assert.equal(p.cella(4), 5 * N + 5);
  p = crea(vuota({}), { 3: [5, 2], 4: [5, 7] }, [4, 1, 1, 1], 'B'); p.fai({ tipo: 'attiva', i: 4 }); p.fai({ tipo: 'attacca', j: 3 }); assert.equal(p.passo(3), 2);
  // K.O.: punto, 2 Hype, attivazione persa; passo gratis di Ren anche da ultima azione
  p = crea(vuota({}), { 5: [5, 2], 0: [5, 3] }, [4, 1, 1, 1], 'B'); p.pedine[0].integrita = 1; p.fai({ tipo: 'attiva', i: 5 }); p.fai({ tipo: 'guardia' }); p.azioni = 1; ev = p.fai({ tipo: 'attacca', j: 0 }); assert(p.pedine[0].ko && p.pedine[0].fatto); assert.deepEqual([p.squadre.B.punti, p.squadre.B.hype, p.gratis, p.attiva], [1, 2, true, 5]); assert.throws(() => p.fai({ tipo: 'muovi', r: 5, c: 1 }), /rimasta/); p.fai({ tipo: 'passo', r: 5, c: 3 }); assert.equal(p.attiva, -1);
  // 15 punti chiudono subito
  p = crea(vuota({}), { 5: [5, 2], 0: [5, 3] }, [4, 1, 1, 1], 'B'); p.pedine[0].integrita = 1; p.squadre.B.punti = 14; p.fai({ tipo: 'attiva', i: 5 }); p.fai({ tipo: 'attacca', j: 0 }); assert.deepEqual([p.fase, p.vince], ['fine', 'B']);
}
// salti: dal tetto dell'insegna (livello 3) a terra = 2 danni; con la scala nessuno
{ const p = new Partita(new Pianta(serata), squadreACaso(() => 0.5), () => 0.3); p.pedine.forEach((q, i) => { q.r = 8; q.c = i; }); const q = p.pedine[0]; Object.assign(q, { r: 13, c: 1, passo: 4, integrita: 9 });
  const g = p.arrivi(0); assert.equal(g.get(12 * N + 2).danno, 0, 'scala'); assert.equal(g.get(14 * N + 2).danno, 2, 'salto'); }
const quante = +process.argv[2] || 300, conta = { A: 0, B: 0, pari: 0 }, primo = { si: 0, no: 0 }; let azioni = 0, tMax = 0, punti = 0, danni = 0; const round = [0, 0, 0, 0, 0, 0], c = { attacchi: 0, colpiti: 0, danno: 0, ko: 0, rientri: 0, dietro: 0, rovinate: 0, rotte: {}, spinti: 0, caduti: 0 }, perId = {};
for (let s = 1; s <= quante; s++) {
  const caso = casuale(s), P0 = new Pianta(s % 2 ? serata : generaArena(s)), p = new Partita(P0, squadreACaso(caso), caso); let giri = 0;
  while (p.fase !== 'fine') {
    assert(++giri < 500, 'partita infinita, seme ' + s); const t = performance.now(), a = scegli(p); tMax = Math.max(tMax, performance.now() - t);
    const passi = p.pedine.map((q, i) => p.passo(i)), ev = p.fai(a); azioni++;
    for (const e of ev) if (e.tipo === 'mosso') { const passo = passi[e.i]; let costo = 0; danni += e.danno;
      for (let j = 1; j < e.celle.length; j++) { const [r, c] = [Math.floor(e.celle[j - 1] / N), e.celle[j - 1] % N], d = DIREZIONI.find((x) => { const [a1, b1] = vicino(r, c, x); return a1 * N + b1 === e.celle[j]; }); assert(d, 'salto di esagono'); const su = p.pianta.lv[Math.floor(e.celle[j] / N)][e.celle[j] % N] - p.pianta.lv[r][c]; assert(su < 2 || p.pianta.scale.get(e.celle[j - 1]) === d, 'salita senza scala'); costo += 1 + Math.max(0, su) + (P0.macerie(Math.floor(e.celle[j] / N), e.celle[j] % N) ? 1 : 0); }
      if (a.tipo === 'muovi') assert(costo <= passo, 'più del Passo'); }
      else if (e.tipo === 'attacco' && e.k === undefined) { const w = p.pedine[e.i], x = (perId[w.id] ||= { danno: 0, ko: 0, subiti: 0, n: 0 }); c.attacchi++; c.danno += e.danno; x.danno += e.danno; x.n++; (perId[p.pedine[e.j].id] ||= { danno: 0, ko: 0, subiti: 0, n: 0 }); if (e.danno) c.colpiti++; if (e.meno.some((y) => y[0] === 'Copertura')) c.dietro++; if (ev.some((y) => y.tipo === 'ko')) { x.ko++; perId[p.pedine[e.j].id].subiti++; } }
      else if (e.tipo === 'copertura') { c.rovinate++; assert(e.resta >= 0 && e.resta < RESISTENZA[e.cosa]); if (!e.resta) c.rotte[e.cosa] = (c.rotte[e.cosa] || 0) + 1; }
      else if (e.tipo === 'ko') c.ko++; else if (e.tipo === 'rientrato') { c.rientri++; assert.equal(p.pedine[e.i].integrita, p.pedine[e.i].massimo); }
      else if (e.tipo === 'spinto') { c.spinti++; c.caduti += e.danno; for (let j = 1; j < e.celle.length; j++) assert.equal(distanza(e.celle[j - 1], e.celle[j]), 1); }
      else if (e.tipo === 'round') assert(p.pedine.every((q) => q.r >= 0 && !q.ko), 'tutti in campo a inizio round');
    const su = p.pedine.filter((q) => q.r >= 0); assert.equal(new Set(su.map((q) => q.r * N + q.c)).size, su.length, 'due campioni nello stesso esagono');
    assert(su.every((q) => !p.pianta.bloccato(q.r, q.c) && q.integrita > 0 && q.energia <= q.vis));
  }
  assert.equal(p.round <= 5, true); round[p.round]++; conta[p.vince || 'pari']++; punti += p.squadre.A.punti + p.squadre.B.punti;
}
console.log(`${quante} partite finite, ${azioni} azioni valide; vince A ${conta.A}, B ${conta.B}, pari ${conta.pari}; punti in tutto a partita ${(punti / quante).toFixed(1)}; danni da caduta ${danni}; scelta più lenta ${tMax.toFixed(0)} ms`);
const m = (x) => (x / quante).toFixed(1); console.log(`a partita: attacchi ${m(c.attacchi)} (${Math.round(c.colpiti / c.attacchi * 100)}% a segno), danni ${m(c.danno)}, K.O. ${m(c.ko)}, rientri ${m(c.rientri)}; dietro copertura ${m(c.dietro)}, coperture rovinate ${m(c.rovinate)}, rotte ${JSON.stringify(c.rotte)}; spinti ${m(c.spinti)}, danni da spinta ${c.caduti}; finite al round ${round.slice(1).join('/')}`);
console.table(Object.fromEntries(Object.entries(perId).map(([k, x]) => [k, { attacchi: +m(x.n), danni: +m(x.danno), 'K.O. fatti': +(x.ko / quante).toFixed(2), 'K.O. subiti': +(x.subiti / quante).toFixed(2) }])));
