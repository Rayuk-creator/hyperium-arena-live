// Controlla Tibor Hask, Leander Sisk, Ysolde Kray, Dulcie Marr, Ordan-13 e Ambrus e Odile, abilità per abilità, e i campioni in preparazione (NUOVI in src/regole/campioni.js, schede in docs/campioni/nuovi/): squadre a caso, scelta e partite intere.
// Uso: node tools/regole/prova_nuovi.mjs [quante partite]
import fs from 'node:fs'; import assert from 'node:assert/strict'; import { createRequire } from 'node:module';
import { Pianta, N, distanza } from '../../src/regole/pianta.js'; import { Partita, squadreACaso } from '../../src/regole/partita.js'; import { CAMPIONI, NUOVI, quantiRuolo } from '../../src/regole/campioni.js'; import { LIVELLI, scegli } from '../../src/regole/computer.js'; import { SPONSOR } from '../../src/regole/sponsor.js';
const { generaArena, casuale } = createRequire(import.meta.url)('../../src/arene/generatore.js'), serata = JSON.parse(fs.readFileSync(new URL('../../assets/arene/studio-zenit/prima-serata.json', import.meta.url)));
for (const id of Object.keys(NUOVI)) assert(!CAMPIONI[id], `${id} è già nel gioco: va tolto da NUOVI`); const otto = Object.keys(CAMPIONI).length; Object.assign(CAMPIONI, NUOVI);
const D = new URL('../../docs/campioni/nuovi/', import.meta.url); let schede = 0;
for (const f of fs.existsSync(D) ? fs.readdirSync(D) : []) {
  const t = fs.readFileSync(new URL(f, D), 'utf8'), id = Object.keys(NUOVI).find((k) => f.includes(k)); if (!id) continue; const c = NUOVI[id], v = t.split('\n').find((l) => /^\|( \d+ \|){4}$/.test(l)).match(/\d+/g).map(Number); schede++;
  assert.deepEqual([c.passo, c.guardia, c.integrita, c.vis], v, f); assert(t.includes('**Ruolo:** ' + c.ruolo), f);
  assert.deepEqual(c.armi.map((a) => [a.nome, a.dadi, a.gittata]), [...t.matchAll(/^## Attacco[^:]*: (.+)\n\n- \*\*Dadi:\*\* (\d+)\n- \*\*Gittata:\*\* (\d+)/gm)].map((m) => [m[1], +m[2], +m[3]]), f);
  assert.deepEqual([[c.base.nome, undefined], [c.tecno.nome, c.tecno.costo]], [...t.matchAll(/^## Abilità (base|tecnomagica): (.+)\n\n- \*\*Costo:\*\* 1 azione(?: \+ (\d) Vis)?/gm)].map((m) => [m[2], m[3] ? +m[3] : undefined]), f);
}
assert.equal(schede, Object.keys(NUOVI).length, 'a ogni campione la sua scheda');
const vuota = (righe = {}, oggetti = []) => ({ livelli: Array.from({ length: 16 }, (_, r) => righe[r] || '0'.repeat(16)), terreno: [], oggetti }), h = (r, c) => r * N + c, m = (tipo, r, c) => ({ tipo, r, c });
// 0 Tibor, 1 Vesna, 2 Reel-9, 3 Ilka (A); 4 Okoro, 5 Ren, 6 Thessa, 7 Nerine (B)
const S = { A: ['crisalide', 'vedova-di-seta', 'riavvolgitore', 'lanterna-palude'], B: ['mastodonte', 'controcorrente', 'campana-di-schiuma', 'serra-viva'] };
const crea = (mappa, posti, dadi = [], sq = 'A', squadre = S) => { let i = 0; const p = new Partita(new Pianta(mappa), squadre, () => (i < dadi.length ? (dadi[i++] - 0.5) / 6 : 0.01)); p.pedine.forEach((q, j) => { [q.r, q.c] = posti[j] || [15, j * 2]; }); i = 0; Object.assign(p, { fase: 'attivazioni', round: 1, turno: sq }); return p; };
const tipi = (ev) => ev.map((e) => e.tipo); let p, ev;
// Spadone: in Reazione tira 3 dadi, Okoro 2
p = crea(vuota(), { 0: [5, 5], 4: [5, 6] }); assert.equal(p.tiroReazione(0, 4).attacco, 3); assert.equal(p.tiroReazione(4, 0).attacco, 2);
// Zampe a terra: niente spinte né trazioni; il danno resta
p = crea(vuota(), { 0: [5, 5], 4: [5, 6] }, [], 'A'); p.fai({ tipo: 'attiva', i: 0 }); ev = p.fai({ tipo: 'abilita', quale: 'base', k: h(5, 5) }); assert(tipi(ev).includes('zampe') && p.pedine[0].zampe && p.azioni === 2); p.fai({ tipo: 'fine' });
for (const [verso, da] of [[1, h(5, 6)], [-1, h(5, 9)]]) { const l = []; p._sposta(0, da, verso, 2, l); assert.deepEqual([tipi(l), p.cella(0)], [['piantato'], h(5, 5)]); }
// uscire da un esagono accanto a Tibor costa 1 in più, una volta; chi parte da lontano, gli alleati e chi è 2 livelli più in alto non pagano
const passi = (q, i, k) => q.arrivi(i, 1).get(k)?.passi;
p = crea(vuota(), { 0: [5, 5], 5: [5, 6] }); assert.equal(passi(p, 5, h(5, 9)), 3); p.pedine[0].zampe = true; assert.equal(passi(p, 5, h(5, 9)), 4); assert.equal(passi(p, 5, h(5, 12)), undefined); assert.equal(p.arrivi(5, 2).get(h(5, 12)).mosse, 2);
p = crea(vuota(), { 0: [5, 5], 5: [5, 8], 1: [5, 6] }); p.pedine[0].zampe = true; assert.equal(passi(p, 5, h(5, 10)), 2); assert.equal(passi(p, 1, h(4, 6)), 1);
p = crea(vuota({ 5: '0000002200000000' }), { 0: [5, 5], 5: [5, 6] }); p.pedine[0].zampe = true; assert.equal(passi(p, 5, h(5, 7)), 1, '2 livelli più in alto');
// anche da Radicato con Passo 1 un esagono si fa sempre
p = crea(vuota(), { 0: [5, 5], 4: [5, 6] }); p.pedine[0].zampe = true; p.pedine[4].radicato = 1; assert.equal(p.passo(4), 1); assert.equal(passi(p, 4, h(5, 7)), 1);
// le abilità di movimento non pagano, la Carica sì; finisce quando Tibor si riattiva o va K.O.
p = crea(vuota(), { 0: [5, 5], 5: [5, 6] }, [], 'B'); p.pedine[0].zampe = true; p.fai({ tipo: 'attiva', i: 5 }); assert(p.opzioni(5, 'base').scelte.has(h(5, 10)));
p = crea(vuota(), { 0: [5, 5], 4: [5, 6], 1: [5, 10] }, [], 'B'); p.fai({ tipo: 'attiva', i: 4 }); assert(p.opzioni(4, 'tecno').scelte.has(h(5, 10))); p.pedine[0].zampe = true; assert(!p.opzioni(4, 'tecno').scelte?.has(h(5, 10)));
p = crea(vuota(), { 0: [5, 5] }); p.pedine[0].zampe = true; p.fai({ tipo: 'attiva', i: 0 }); assert(!p.pedine[0].zampe); p.pedine[0].zampe = true; p._ko(0, []); assert(!p.pedine[0].zampe);
// Muta: 2 esagoni (i 18 intorno, meno quello di Okoro e quello dietro di lui), senza Reazioni, libera da Radicato e Registrazione, lascia il guscio che vale come una cassa
p = crea(vuota(), { 0: [5, 5], 4: [5, 6] }); Object.assign(p.pedine[0], { radicato: 1, registrato: true }); p.fai({ tipo: 'attiva', i: 0 }); const o = p.opzioni(0, 'tecno').scelte; assert([...o.keys()].every((k) => distanza(k, h(5, 5)) <= 2) && o.size === 16, `mete ${o.size}`);
ev = p.fai({ tipo: 'abilita', quale: 'tecno', k: h(5, 3) }); assert.deepEqual(tipi(ev), ['abilita', 'liberato', 'mosso', 'creata']); assert.deepEqual([p.cella(0), p.pedine[0].radicato, p.pedine[0].registrato, p.pedine[0].energia, p.fase], [h(5, 3), 0, false, 0, 'attivazioni']);
assert.deepEqual([p.pianta.copertura(5, 5), p.pianta.resta(5, 5), p.pianta.bloccato(5, 5)], ['guscio', 3, true]); Object.assign(p.pedine[2], { r: 5, c: 9 }); Object.assign(p.pedine[4], { r: 5, c: 4 }); assert.equal(p.tiro(2, 4, true).difesa, 4, 'il guscio ripara');
p.pianta.colpisci(h(5, 5), 3); assert(!p.pianta.bloccato(5, 5) && !p.pianta.macerie(5, 5), 'rotto sparisce, senza macerie');
// uno alla volta; niente guscio su un Nodus; mai in salita; se scende di 3 livelli si fa male come al solito
p = crea(vuota(), { 0: [5, 5] }); p.pianta.aggiungi(h(9, 9), 'guscio', 0); p.pianta.aggiungi(h(9, 3), 'siepe', 0); p.fai({ tipo: 'attiva', i: 0 }); p.fai({ tipo: 'abilita', quale: 'tecno', k: h(5, 6) }); assert.deepEqual([...p.pianta.aggiunte.keys()].sort(), [h(5, 5), h(9, 3)].sort());
p = crea(vuota({}, [m('nodus', 5, 5)]), { 0: [5, 5] }); p.pedine[0].energia = 3; p.fai({ tipo: 'attiva', i: 0 }); p.fai({ tipo: 'abilita', quale: 'tecno', k: h(5, 6) }); assert.equal(p.pianta.aggiunte.size, 0);
p = crea(vuota({ 5: '0000331000000000' }), { 0: [5, 5] }); p.fai({ tipo: 'attiva', i: 0 }); assert.equal(p.opzioni(0, 'tecno').scelte.get(h(5, 6)).danno, 1); p = crea(vuota({ 5: '0000001000000000' }), { 0: [5, 5] }); p.fai({ tipo: 'attiva', i: 0 }); assert(!p.opzioni(0, 'tecno').scelte.has(h(5, 6)));
// ---------- Leander Sisk ----------
if (CAMPIONI.cicala) {
  // 0 Leander, 1 Vesna, 2 Reel-9, 3 Ilka (A); 4 Okoro, 5 Ren, 6 Thessa, 7 Nerine (B). Okoro ha Guardia 3, Ren 1, Leander 2
  const L = { A: ['cicala', 'vedova-di-seta', 'riavvolgitore', 'lanterna-palude'], B: S.B }, nuova = (posti, dadi, sq = 'A', mappa = vuota()) => crea(mappa, posti, dadi, sq, L), chi = (t) => t.piu.map(([x]) => x);
  // Solista: 1 dado in più se accanto al bersaglio c'è solo lui; un compagno del bersaglio lo toglie, un alleato lo cambia con l'Accerchiato; vale anche in Reazione
  p = nuova({ 0: [5, 5], 5: [5, 6] }); assert.deepEqual([p.tiro(0, 5).attacco, chi(p.tiro(0, 5))], [4, ['Solista']]); assert.equal(p.tiroReazione(0, 5).attacco, 3);
  p = nuova({ 0: [5, 5], 5: [5, 6], 6: [5, 7] }); assert.equal(p.tiro(0, 5).attacco, 3); p = nuova({ 0: [5, 5], 5: [5, 6], 3: [5, 7] }); assert.deepEqual([p.tiro(0, 5).attacco, chi(p.tiro(0, 5))], [4, ['Accerchiato']]);
  p = nuova({ 0: [5, 5], 5: [5, 6], 6: [5, 4] }); assert.equal(p.tiro(0, 5).attacco, 4, 'conta chi è accanto al bersaglio, non chi è accanto a lui');
  // Contrappunto: 1 azione, va in Guardia, una volta per attivazione; finisce alla sua prossima attivazione
  const inPosa = (posti, dadi, mappa) => { const q = nuova(posti, dadi, 'B', mappa); Object.assign(q.pedine[0], { contrappunto: true, inGuardia: true }); return q; };
  p = nuova({ 0: [5, 5], 5: [5, 6] }); p.fai({ tipo: 'attiva', i: 0 }); ev = p.fai({ tipo: 'abilita', quale: 'base', k: h(5, 5) }); assert(tipi(ev).includes('contrappunto')); assert.deepEqual([p.pedine[0].contrappunto, p.pedine[0].inGuardia, p.azioni], [true, true, 2]); assert.throws(() => p.fai({ tipo: 'abilita', quale: 'base', k: h(5, 5) })); assert.throws(() => p.fai({ tipo: 'guardia' }));
  p = inPosa({ 0: [5, 5], 5: [5, 6] }); p.turno = 'A'; p.fai({ tipo: 'attiva', i: 0 }); assert(!p.pedine[0].contrappunto && !p.pedine[0].inGuardia);
  // Ren (4 dadi contro 3) va a vuoto e Leander risponde con 4 dadi: 2 successi contro 1 dado di difesa a vuoto. Al secondo attacco niente risposta
  p = inPosa({ 0: [5, 5], 5: [5, 6] }, [1, 1, 1, 1, 1, 1, 1, 4, 4, 1, 1, 1]); p.fai({ tipo: 'attiva', i: 5 }); ev = p.fai({ tipo: 'attacca', j: 0 }); assert.deepEqual(tipi(ev), ['attacco', 'risposta', 'attacco']); assert.deepEqual([ev[0].A.length, ev[0].D.length, ev[2].A.length, ev[2].D.length, p.pedine[5].integrita, p.pedine[0].contrappunto, p.pedine[0].inGuardia, p.azioni, p.attiva], [4, 3, 4, 1, 6, false, true, 2, 5]);
  assert(!tipi(p.fai({ tipo: 'attacca', j: 0 })).includes('risposta'));
  // non risponde ai colpi da lontano, né se va K.O., né se la spinta di Okoro lo porta via: in quel caso la tiene
  p = inPosa({ 0: [5, 5], 7: [5, 8] }); p.fai({ tipo: 'attiva', i: 7 }); assert(!tipi(p.fai({ tipo: 'attacca', j: 0 })).includes('risposta') && p.pedine[0].contrappunto);
  p = inPosa({ 0: [5, 5], 5: [5, 6] }, [6, 6, 6, 6, 1, 1, 1]); p.pedine[0].integrita = 2; p.fai({ tipo: 'attiva', i: 5 }); ev = p.fai({ tipo: 'attacca', j: 0 }); assert(tipi(ev).includes('ko') && !tipi(ev).includes('risposta'));
  p = inPosa({ 0: [5, 5], 4: [5, 6] }, [6, 1, 1, 1, 1, 1]); p.fai({ tipo: 'attiva', i: 4 }); ev = p.fai({ tipo: 'attacca', j: 0 }); assert(tipi(ev).includes('spinto') && !tipi(ev).includes('risposta') && p.pedine[0].contrappunto);
  // la risposta può mandare K.O. chi sta giocando: la sua attivazione finisce lì
  p = inPosa({ 0: [5, 5], 5: [5, 6] }, [1, 1, 1, 1, 1, 1, 1, 4, 4, 1, 1, 1]); p.pedine[5].integrita = 2; p.fai({ tipo: 'attiva', i: 5 }); ev = p.fai({ tipo: 'attacca', j: 0 }); assert(tipi(ev).includes('ko') && p.pedine[5].ko); assert.deepEqual([p.attiva, p.turno, p.squadre.A.punti], [-1, 'A', 1]);
  // con l'Hype si possono ritirare i dadi del colpo e poi quelli della risposta
  p = inPosa({ 0: [5, 5], 5: [5, 6] }, [1, 1, 1, 1, 1, 1, 1, 4, 4, 1, 1, 1]); p.squadre.A.hype = p.squadre.B.hype = 4; p.fai({ tipo: 'attiva', i: 5 }); p.fai({ tipo: 'attacca', j: 0 }); assert.equal(p.fase, 'ritiro'); let giri = 0, visti = []; while (p.fase === 'ritiro') { visti.push(...tipi(p.fai({ tipo: 'ritira', dadi: [] }))); assert(++giri < 6); } assert(visti.includes('risposta') && p.fase === 'attivazioni' && p.attiva === 5 && p.turno === 'B');
  // se colpisce durante una Reazione, prima la risposta e poi il movimento riprende
  p = nuova({ 0: [5, 5], 5: [5, 8] }, Array(40).fill(1)); p.fai({ tipo: 'attiva', i: 0 }); p.fai({ tipo: 'abilita', quale: 'base', k: h(5, 5) }); p.fai({ tipo: 'muovi', r: 5, c: 7 }); assert.equal(p.fase, 'reazione'); ev = p.fai({ tipo: 'reagisci', si: true }); assert.deepEqual(tipi(ev).slice(0, 4), ['reazione', 'attacco', 'risposta', 'attacco']); assert.deepEqual([p.fase, p.reazione, p.cella(0), p.azioni], ['attivazioni', null, h(5, 7), 1]);
  // Acuto: tutti i nemici in linea retta entro 3 esagoni, dal più vicino, 3 dadi a testa; un attacco solo e 2 Vis. Fuori linea o a 4 esagoni no
  const acuto = (q) => { q.fai({ tipo: 'attiva', i: 0 }); return q.opzioni(0, 'tecno'); };
  p = nuova({ 0: [5, 5], 5: [5, 6], 6: [5, 8], 7: [5, 9], 4: [7, 5] }, Array(40).fill(1)); let a = acuto(p).scelte; assert.deepEqual([...a.keys()].sort(), [h(5, 6), h(5, 8)].sort()); assert.deepEqual(a.get(h(5, 8)).colpi.map((x) => [x.j, x.t.attacco]), [[5, 3], [6, 3]]);
  ev = p.fai({ tipo: 'abilita', quale: 'tecno', k: h(5, 8) }); assert.deepEqual(ev.filter((e) => e.tipo === 'attacco').map((e) => e.j), [5, 6]); assert.deepEqual([p.attacchi, p.azioni, p.pedine[0].energia], [1, 2, 0]);
  // un campione in mezzo ripara chi è dietro; la Risonanza vale solo per il primo; un maxischermo ferma il taglio
  p = nuova({ 0: [5, 5], 5: [5, 6], 6: [5, 7] }); p.pedine[0].risuona = true; a = acuto(p).scelte.get(h(5, 6)).colpi; assert.deepEqual(a.map((x) => [x.t.attacco, x.t.difesa]), [[4, 1], [3, 3]]);
  p = nuova({ 0: [5, 5], 5: [5, 7] }, [], 'A', vuota({}, [m('maxischermo', 5, 6)])); assert(acuto(p).no);
  // non fa scattare il Contrappunto, e contro il doppione di Vesna il primo tiro va a vuoto ma la linea continua
  { const D2 = { A: ['cicala', 'mastodonte', 'riavvolgitore', 'lanterna-palude'], B: ['vedova-di-seta', 'controcorrente', 'campana-di-schiuma', 'serra-viva'] }; p = crea(vuota(), { 0: [5, 5], 4: [5, 6], 5: [5, 7] }, Array(40).fill(1), 'A', D2); p.pedine[4].doppione = h(9, 9); acuto(p); assert.deepEqual(tipi(p.fai({ tipo: 'abilita', quale: 'tecno', k: h(5, 6) })), ['abilita', 'scambio', 'attacco']); }
}
// ---------- Ysolde Kray ----------
if (CAMPIONI['occhio-cremisi']) {
  // 0 Ysolde, 1 Vesna, 2 Reel-9, 3 Ilka (A); 4 Okoro, 5 Ren, 6 Thessa, 7 Nerine (B). Okoro ha Guardia 3, Ren 1, Thessa 2
  const Y = { A: ['occhio-cremisi', 'vedova-di-seta', 'riavvolgitore', 'lanterna-palude'], B: S.B }, nuova = (posti, dadi, sq = 'A', mappa = vuota()) => crea(mappa, posti, dadi, sq, Y), chi = (t) => t.piu.map(([x]) => x), uno = Array(60).fill(1);
  // A fuoco: 1 dado in più da 5 esagoni in su, anche dopo essersi mossa; oltre 8 la gittata lunga lo pareggia. Senza arma da mischia non reagisce mai
  for (const [c, dadi, motivi] of [[1, 3, []], [4, 3, []], [5, 4, ['A fuoco']], [8, 4, ['A fuoco']], [9, 3, ['Gittata lunga', 'A fuoco']]]) { p = nuova({ 0: [5, 1], 4: [5, 1 + c] }); assert.deepEqual([p.tiro(0, 4, true).attacco, chi(p.tiro(0, 4, true)).sort()], [dadi, motivi.sort()], `a ${c} esagoni`); }
  p = nuova({ 0: [5, 5], 5: [5, 6] }); assert.deepEqual(p.reagenti(5), []);
  // Rifrazione: gira intorno alle coperture e ai muri, sempre 3 dadi; un attacco, una volta per attivazione; resta dov'è
  const piega = (q) => { q.fai({ tipo: 'attiva', i: 0 }); return q.opzioni(0, 'base'); };
  p = nuova({ 0: [5, 1], 6: [5, 7] }, uno, 'A', vuota({}, [m('muretto', 5, 6)])); assert.deepEqual([p.tiro(0, 6).attacco, p.tiro(0, 6).difesa], [4, 4]); let a = piega(p).scelte.get(h(5, 7)); assert.deepEqual([a.t.attacco, a.t.difesa, a.t.meno, p.cella(0)], [3, 1, [['Di sorpresa', -1]], h(5, 1)], 'di sorpresa: Guardia 2, 1 dado in meno'); assert(a.via <= 8 && a.via === distanza(h(5, 1), a.piega) + distanza(a.piega, h(5, 7)));
  ev = p.fai({ tipo: 'abilita', quale: 'base', k: h(5, 7) }); assert.deepEqual(tipi(ev), ['abilita', 'piega', 'attacco']); assert.deepEqual([p.attacchi, p.azioni, p.cella(0)], [1, 2, h(5, 1)]); assert.throws(() => p.fai({ tipo: 'abilita', quale: 'base', k: h(5, 7) }));
  p = nuova({ 0: [5, 5], 5: [5, 7] }, [], 'A', vuota({}, [m('maxischermo', 5, 6)])); assert(p.tiro(0, 5).no); assert.equal(piega(p).scelte.get(h(5, 7)).t.attacco, 3);
  p = nuova({ 0: [5, 5], 5: [5, 8] }, [], 'A', vuota({ 5: '0000020000000000' })); assert.deepEqual(chi(p.tiro(0, 5)), ['Più in alto']); assert.deepEqual(chi(piega(p).scelte.get(h(5, 8)).t), [], 'niente altezza'); p.pedine[0].risuona = true; assert.equal(p.opzioni(0, 'base').scelte.get(h(5, 8)).t.attacco, 4, 'la Risonanza vale');
  p = nuova({ 0: [5, 1], 5: [5, 10] }); assert(piega(p).no, 'oltre 8 esagoni'); p = nuova({ 0: [5, 1], 5: [5, 6] }); p.buio = true; assert(piega(p).no, 'blackout: oltre 3 esagoni nemmeno piegando');
  // Occhio vigile: 1 azione e 2 Vis; il primo nemico che entra nell'area con Muovi riceve un colpo, poi il movimento riprende e l'area sparisce
  const sorveglia = (posti, k, dadi = uno, mappa) => { const q = nuova(posti, dadi, 'A', mappa); q.fai({ tipo: 'attiva', i: 0 }); const e = q.fai({ tipo: 'abilita', quale: 'tecno', k }); assert.deepEqual(tipi(e), ['abilita', 'area']); assert.deepEqual([q.azioni, q.attacchi, q.pedine[0].energia], [2, 0, 0]); q.fai({ tipo: 'fine' }); return q; }, attiva = (q, i) => { Object.assign(q, { turno: q.pedine[i].sq }); q.fai({ tipo: 'attiva', i }); };
  p = sorveglia({ 0: [5, 1], 5: [5, 11] }, h(5, 8)); assert.equal(p.aree[0].celle.length, 7); attiva(p, 5); ev = p.fai({ tipo: 'muovi', r: 5, c: 7 }); assert.deepEqual(tipi(ev), ['mosso', 'vigile', 'attacco', 'mosso']); assert.deepEqual([ev[0].celle.at(-1), ev[2].i, ev[2].j, ev[2].A.length, ev[2].D.length, p.cella(5), p.aree.length, p.reazione, p.fase, p.azioni, p.attiva], [h(5, 9), 0, 5, 4, 0, h(5, 7), 0, null, 'attivazioni', 2, 5]);
  assert(!tipi(p.fai({ tipo: 'muovi', r: 5, c: 9 })).includes('vigile'), 'una volta sola');
  // di sorpresa: Okoro in Guardia (3 + 1) si difende con 3 dadi; il Fucile ottico normale non toglie niente
  p = sorveglia({ 0: [5, 1], 4: [5, 10] }, h(5, 8)); p.pedine[4].inGuardia = true; assert.equal(p.tiro(0, 4, true).difesa, 4); assert.equal(p._vigila(4, h(5, 9))?.t.difesa, 3);
  // vale anche per chi è già dentro e si muove; non per chi ci sta fermo, per le abilità di movimento e per gli alleati
  p = sorveglia({ 0: [5, 1], 5: [5, 8] }, h(5, 8)); attiva(p, 5); assert.equal(p.aree.length, 1); assert(tipi(p.fai({ tipo: 'muovi', r: 5, c: 9 })).includes('vigile'));
  p = sorveglia({ 0: [5, 1], 5: [5, 10] }, h(5, 8)); attiva(p, 5); ev = p.fai({ tipo: 'abilita', quale: 'base', k: h(5, 7) }); assert(!tipi(ev).includes('vigile') && p.aree.length === 1);
  p = sorveglia({ 0: [5, 1], 1: [5, 10] }, h(5, 8)); attiva(p, 1); assert(!tipi(p.fai({ tipo: 'muovi', r: 5, c: 8 })).includes('vigile'));
  // se da lì non lo vede non spara e resta in guardia; può mandarlo K.O., e la sua attivazione finisce
  p = nuova({ 0: [5, 5], 5: [9, 9] }, uno, 'A', vuota({}, [m('maxischermo', 5, 6)])); p.aree.push({ tipo: 'occhio', i: 0, k: h(5, 8), celle: [h(5, 8), h(5, 7), h(5, 9)] }); Object.assign(p.pedine[5], { r: 5, c: 11 }); attiva(p, 5); assert(!tipi(p.fai({ tipo: 'muovi', r: 5, c: 9 })).includes('vigile') && p.aree.length === 1);
  p = sorveglia({ 0: [5, 1], 5: [5, 11] }, h(5, 8), [4, 4, 4, 4, 1]); p.pedine[5].integrita = 2; attiva(p, 5); ev = p.fai({ tipo: 'muovi', r: 5, c: 7 }); assert.deepEqual([p.pedine[5].ko, p.attiva, p.reazione, p.squadre.A.punti], [true, -1, null, 1]);
  // prima il colpo, poi l'eventuale Reazione di chi è accanto, poi il movimento riprende; con l'Hype si ritira come sempre
  p = sorveglia({ 0: [5, 1], 2: [4, 8], 5: [5, 12] }, h(5, 8)); attiva(p, 5); ev = p.fai({ tipo: 'muovi', r: 5, c: 8 }); let giri = 0; while (p.fase === 'reazione') { ev.push(...p.fai({ tipo: 'reagisci', si: false })); assert(++giri < 5); } assert(tipi(ev).includes('vigile') && tipi(ev).includes('chiede') && tipi(ev).indexOf('vigile') < tipi(ev).indexOf('chiede')); assert.deepEqual([p.cella(5), p.fase], [h(5, 8), 'attivazioni']);
  p = sorveglia({ 0: [5, 1], 5: [5, 11] }, h(5, 8)); p.squadre.A.hype = p.squadre.B.hype = 4; attiva(p, 5); ev = p.fai({ tipo: 'muovi', r: 5, c: 7 }); assert.equal(p.fase, 'ritiro'); giri = 0; while (p.fase === 'ritiro') { ev.push(...p.fai({ tipo: 'ritira', dadi: [] })); assert(++giri < 5); } assert.deepEqual([p.cella(5), p.fase, p.turno, p.reazione], [h(5, 7), 'attivazioni', 'B', null]);
  // la Carica lo fa scattare; il doppione di Vesna lo manda a vuoto e il movimento finisce; finisce quando Ysolde si riattiva o va K.O.; la Schiuma ignifuga lo spegne
  p = sorveglia({ 0: [5, 1], 1: [5, 7], 4: [5, 10] }, h(5, 8)); attiva(p, 4); ev = p.fai({ tipo: 'abilita', quale: 'tecno', k: h(5, 7) }); assert(tipi(ev).includes('vigile') && ev.filter((e) => e.tipo === 'attacco').length === 2, 'prima il colpo, poi la mazza');
  p = crea(vuota(), { 0: [5, 1], 4: [5, 11] }, uno, 'A', { A: Y.A.with(1, 'crisalide'), B: ['vedova-di-seta', ...S.B.slice(1)] }); p.fai({ tipo: 'attiva', i: 0 }); p.fai({ tipo: 'abilita', quale: 'tecno', k: h(5, 8) }); p.fai({ tipo: 'fine' }); attiva(p, 4); p.pedine[4].doppione = h(9, 9); ev = p.fai({ tipo: 'muovi', r: 5, c: 8 }); assert.deepEqual([tipi(ev), p.cella(4), p.reazione], [['mosso', 'vigile', 'scambio'], h(9, 9), null]);
  p = sorveglia({ 0: [5, 1] }, h(5, 8)); p.pedine[0].fatto = false; attiva(p, 0); assert.equal(p.aree.length, 0); p = sorveglia({ 0: [5, 1] }, h(5, 8)); p._ko(0, []); assert.equal(p.aree.length, 0);
  p = sorveglia({ 0: [5, 1], 6: [5, 11] }, h(5, 8)); p.pedine[6].energia = 2; attiva(p, 6); ev = p.fai({ tipo: 'abilita', quale: 'tecno', k: h(5, 8) }); assert(tipi(ev).includes('spento') && !p.aree.some((x) => x.tipo === 'occhio'));
}
// ---------- Dulcie Marr ----------
if (CAMPIONI['scia-dolce']) {
  // 0 Dulcie, 1 Vesna, 2 Reel-9, 3 Ilka (A); 4 Okoro, 5 Ren, 6 Thessa, 7 Nerine (B)
  const W = { A: ['scia-dolce', 'vedova-di-seta', 'riavvolgitore', 'lanterna-palude'], B: S.B }, uno = Array(60).fill(1), nuova = (posti, dadi = uno, sq = 'A', mappa = vuota(), squadre = W) => crea(mappa, posti, dadi, sq, squadre), chi = (t) => t.piu.map(([x]) => x), via = (q, i = 0) => { Object.assign(q, { turno: q.pedine[i].sq }); q.fai({ tipo: 'attiva', i }); return q; };
  // Rincorsa: 1 dado in più dopo Muovi, non dopo la Scia o la Consegna; mai in Reazione
  p = via(nuova({ 0: [5, 5], 6: [5, 8] })); assert.equal(p.tiro(0, 6).no !== undefined, true); p.fai({ tipo: 'muovi', r: 5, c: 7 }); while (p.fase === 'reazione') p.fai({ tipo: 'reagisci', si: false }); assert.deepEqual([p.tiro(0, 6).attacco, chi(p.tiro(0, 6))], [4, ['Rincorsa']]); assert.equal(p.tiroReazione(0, 6).attacco, 2);
  p = via(nuova({ 0: [5, 5], 6: [5, 8] })); p.fai({ tipo: 'abilita', quale: 'base', k: h(5, 7) }); assert.equal(p.tiro(0, 6).attacco, 3, 'la Scia non dà la Rincorsa');
  // Scia: fino a 3 esagoni, 1 azione, il vapore resta dove è passata e non dove è arrivata; una volta per attivazione
  p = via(nuova({ 0: [5, 5] })); let o = p.opzioni(0, 'base').scelte; assert.equal(Math.max(...[...o.keys()].map((k) => distanza(k, h(5, 5)))), 3); assert(o.has(h(5, 8)) && !o.has(h(5, 9)));
  ev = p.fai({ tipo: 'abilita', quale: 'base', k: h(5, 8) }); assert.deepEqual(tipi(ev), ['abilita', 'mosso', 'area']); assert.deepEqual([...p.aree[0].celle].sort(), [h(5, 5), h(5, 6), h(5, 7)].sort()); assert.deepEqual([p.azioni, p.cella(0), p.pedine[0].energia], [2, h(5, 8), 2]); assert.throws(() => p.fai({ tipo: 'abilita', quale: 'base', k: h(5, 9) }));
  // con Radicato 1 esagono, 1 livello su costa 2, 2 livelli no
  p = nuova({ 0: [5, 5] }); p.pedine[0].radicato = 1; via(p); assert.equal(Math.max(...[...p.opzioni(0, 'base').scelte.keys()].map((k) => distanza(k, h(5, 5)))), 1);
  p = via(nuova({ 0: [5, 5] }, uno, 'A', vuota({ 5: '0000001200000000' }))); assert.equal(p.opzioni(0, 'base').scelte.get(h(5, 6)).passi, 2);
  // 1 dado in meno a chi tira da lontano attraverso il vapore, in tutti e due i sensi e anche contro le coperture; non in mischia, non se la linea passa altrove; due nuvole non si sommano
  const nube = (posti, celle, mappa) => { const q = nuova(posti, uno, 'A', mappa); q.aree.push({ tipo: 'vapore', i: 0, k: celle[0], celle }); return q; };
  p = nube({ 0: [12, 12], 2: [5, 2], 7: [5, 6] }, [h(5, 4)]); assert.deepEqual([p.tiro(7, 2, true).attacco, chi(p.tiro(7, 2, true))], [2, ['Vapore']]); assert.equal(p.tiro(2, 7, true).attacco, 3, 'vale anche per i suoi'); p.aree.push({ tipo: 'vapore', i: 0, k: h(5, 5), celle: [h(5, 5)] }); assert.equal(p.tiro(7, 2, true).attacco, 2);
  p = nube({ 0: [12, 12], 2: [5, 2], 7: [5, 6] }, [h(7, 4)]); assert.equal(p.tiro(7, 2, true).attacco, 3); p = nube({ 0: [12, 12], 2: [5, 2], 7: [5, 6] }, [h(5, 2)]); assert.equal(p.tiro(7, 2, true).attacco, 2, 'anche se è il bersaglio a starci dentro');
  p = nube({ 0: [12, 12], 2: [5, 5], 5: [5, 6] }, [h(5, 5), h(5, 6)]); assert.equal(p.tiro(5, 2, true).attacco, 4, 'in mischia no');
  p = nube({ 0: [12, 12], 7: [5, 2] }, [h(5, 4)], vuota({}, [m('cassa', 5, 6)])); assert.equal(p.tiroCopertura(7, h(5, 6)).attacco, 2);
  // sul bordo tra due esagoni il vapore conta solo se copre tutti e due i lati
  { const P = new Pianta(vuota()), a = h(4, 4), b = h(6, 4), due = P.vista(a, b).lati; assert.equal(due.length, 2); assert(!P.tocca(a, b, new Set([due[0]])) && P.tocca(a, b, new Set(due))); for (let s = 0; s < 4000; s++) { const x = (s * 7919) % (N * N), y = (s * 104729 + 13) % (N * N), z = (s * 1299709 + 5) % (N * N); assert.equal(P.tocca(x, y, new Set([z])), P.tocca(y, x, new Set([z])), 'uguale nei due sensi'); } }
  // finisce alla sua prossima attivazione o se va K.O.; la Schiuma ignifuga la toglie solo dove arriva
  p = nube({ 0: [12, 12] }, [h(5, 4)]); via(p); assert.equal(p.aree.length, 0); p = nube({ 0: [12, 12] }, [h(5, 4)]); p._ko(0, []); assert.equal(p.aree.length, 0);
  p = nube({ 0: [12, 12], 6: [5, 8] }, [h(5, 5), h(5, 2)]); p.pedine[6].energia = 2; via(p, 6); ev = p.fai({ tipo: 'abilita', quale: 'tecno', k: h(5, 6) }); assert(tipi(ev).includes('spento')); assert.deepEqual(p.aree.find((x) => x.tipo === 'vapore').celle, [h(5, 2)]);
  // provoca Reazioni come un Muovi: se la fermano, il vapore è solo dove è già passata, e poi riprende
  p = via(nuova({ 0: [5, 5], 4: [4, 7] })); p.fai({ tipo: 'abilita', quale: 'base', k: h(5, 8) }); assert.equal(p.fase, 'reazione'); const qui = p.cella(0); assert(!p.aree[0].celle.includes(qui)); while (p.fase === 'reazione') p.fai({ tipo: 'reagisci', si: false }); assert.equal(p.cella(0), h(5, 8)); assert.equal(p.aree.length, 1); assert(p.aree[0].celle.includes(qui) && !p.aree[0].celle.includes(h(5, 8)));
  // Consegna espressa: 1 azione e 2 Vis; fino a 4 esagoni, l'alleato finisce nell'ultimo esagono attraversato; niente Reazioni, niente vapore
  p = via(nuova({ 0: [5, 5], 3: [5, 4], 4: [4, 8] })); o = p.opzioni(0, 'tecno').scelte; assert(o.has(h(5, 9)) && !o.has(h(5, 10)));
  ev = p.fai({ tipo: 'abilita', quale: 'tecno', k: h(5, 9) }); assert.deepEqual(tipi(ev), ['abilita', 'mosso', 'portato']); assert.deepEqual([p.cella(0), distanza(p.cella(3), h(5, 9)), p.cella(3) === ev[1].celle.at(-2), p.fase, p.azioni, p.pedine[0].energia, p.aree.length, p.pedine[3].fatto], [h(5, 9), 1, true, 'attivazioni', 2, 0, 0, false]);
  // 1 esagono: lui prende il posto di lei; con più alleati si sceglie chi; chi non è accanto, un nemico o chi è 2 livelli più in alto no
  p = via(nuova({ 0: [5, 5], 3: [5, 4] })); p.fai({ tipo: 'abilita', quale: 'tecno', k: h(5, 6) }); assert.equal(p.cella(3), h(5, 5));
  p = via(nuova({ 0: [5, 5], 3: [5, 4], 2: [4, 5], 1: [5, 9], 5: [6, 5] })); o = p.opzioni(0, 'tecno').scelte.get(h(5, 7)); assert.deepEqual([...o.con.keys()].sort(), [2, 3]); assert.throws(() => p.fai({ tipo: 'abilita', quale: 'tecno', k: h(5, 7), j: 1 })); assert.equal(p.pedine[0].energia, 2, 'un no non cambia niente'); p.fai({ tipo: 'abilita', quale: 'tecno', k: h(5, 7), j: 2 }); assert.deepEqual([distanza(p.cella(2), h(5, 7)), p.cella(3)], [1, h(5, 4)]);
  assert(via(nuova({ 0: [5, 5], 3: [5, 7] })).opzioni(0, 'tecno').no); assert(via(nuova({ 0: [5, 5], 3: [5, 4] }, uno, 'A', vuota({ 5: '0000200000000000' }))).opzioni(0, 'tecno').no);
  // con la bandiera, sua o dell'alleato, 3 esagoni; se lui arriva nel proprio schieramento la consegna
  const M = vuota({}, [m('bandiera', 5, 10), ...[4, 5].map((c) => ({ tipo: 'schieramento', squadra: 'A', r: 5, c })), { tipo: 'schieramento', squadra: 'B', r: 0, c: 0 }]);
  for (const chiPorta of [0, 3]) { p = nuova({ 0: [5, 8], 3: [5, 9] }, uno, 'A', M); Object.assign(p.bandiere[0], { k: -1, chi: chiPorta }); via(p); o = p.opzioni(0, 'tecno').scelte; assert.equal(Math.max(...[...o.keys()].map((k) => distanza(k, h(5, 8)))), 3); }
  p = nuova({ 0: [5, 6], 3: [5, 7] }, uno, 'A', M); Object.assign(p.bandiere[0], { k: -1, chi: 3 }); via(p); ev = p.fai({ tipo: 'abilita', quale: 'tecno', k: h(5, 3), j: 3 }); assert.equal(p.cella(3), h(5, 4)); assert(ev.some((e) => e.cosa === 'consegnata') && p.squadre.A.punti === 3);
  // un alleato portato in una Fioritura nemica diventa Radicato; non fa scattare l'Occhio vigile
  p = nuova({ 0: [5, 5], 3: [5, 4] }); p.aree.push({ tipo: 'fioritura', i: 7, k: h(5, 7), celle: [h(5, 7)] }); via(p); p.fai({ tipo: 'abilita', quale: 'tecno', k: h(5, 8) }); assert.equal(p.pedine[3].radicato > 0, p.cella(3) === h(5, 7));
  p = nuova({ 0: [5, 5], 3: [5, 4] }, uno, 'A', vuota(), { A: W.A, B: ['occhio-cremisi', ...S.B.slice(1)] }); Object.assign(p.pedine[4], { r: 5, c: 14 }); p.aree.push({ tipo: 'occhio', i: 4, k: h(5, 7), celle: [h(5, 6), h(5, 7), h(5, 8)] }); via(p); assert(!tipi(p.fai({ tipo: 'abilita', quale: 'tecno', k: h(5, 9) })).includes('vigile') && p.aree.length === 1); p.pedine[0].fatto = false;
  p = nuova({ 0: [5, 5] }, uno, 'A', vuota(), { A: W.A, B: ['occhio-cremisi', ...S.B.slice(1)] }); Object.assign(p.pedine[4], { r: 5, c: 14 }); p.aree.push({ tipo: 'occhio', i: 4, k: h(5, 7), celle: [h(5, 6), h(5, 7), h(5, 8)] }); via(p); assert(tipi(p.fai({ tipo: 'abilita', quale: 'base', k: h(5, 8) })).includes('vigile'), 'la Scia sì, come un Muovi');
}
// ---------- Ordan-13 ----------
if (CAMPIONI['colosso-innestato']) {
  // 0 Ordan, 1 Vesna, 2 Reel-9, 3 Ilka (A); 4 Okoro, 5 Ren, 6 Thessa, 7 Nerine (B)
  const O = { A: ['colosso-innestato', 'vedova-di-seta', 'riavvolgitore', 'lanterna-palude'], B: S.B }, uno = Array(60).fill(1), nuova = (posti, dadi = uno, mappa = vuota(), squadre = O) => crea(mappa, posti, dadi, 'A', squadre), via = (q) => { q.fai({ tipo: 'attiva', i: 0 }); return q; }, lontani = { 4: [0, 0], 5: [0, 2], 6: [0, 4], 7: [0, 6] };
  const ordina = (q, j, k) => q.fai({ tipo: 'abilita', quale: 'base', k, j }), puo = (q, j) => [...(q.opzioni(0, 'base').scelte || [])].filter(([, v]) => v.con.has(j)).map(([k]) => k);
  // Impulso: un alleato in vista entro 3 esagoni si muove fino a 2; 1 azione, una volta per attivazione; vale anche per chi ha già giocato, e a lui non costa niente
  p = via(nuova({ ...lontani, 0: [5, 5], 2: [5, 8], 3: [5, 9] })); p.pedine[2].fatto = true; assert.equal(puo(p, 3).length, 0, 'a 4 esagoni no'); assert(!puo(p, 0).length, 'non ordina a sé stesso'); assert.equal(Math.max(...puo(p, 2).map((k) => distanza(k, h(5, 8)))), 2);
  ev = ordina(p, 2, h(5, 6)); assert.deepEqual(tipi(ev), ['abilita', 'mosso']); assert.deepEqual([ev[1].i, ev[1].modo, p.cella(2), p.cella(0), p.attiva, p.azioni, p.mosso, p.pedine[2].fatto, p.pedine[2].energia], [2, 'impulso', h(5, 6), h(5, 5), 0, 2, false, true, 1]); assert.throws(() => ordina(p, 2, h(5, 7)));
  // con più alleati si sceglie chi; un nemico non prende ordini; dietro un maxischermo non lo vede
  p = via(nuova({ ...lontani, 0: [5, 5], 2: [5, 7], 3: [6, 7] })); let o = p.opzioni(0, 'base').scelte.get(h(5, 8)); assert.deepEqual([...o.con.keys()].sort(), [2, 3]); assert.throws(() => ordina(p, 1, h(5, 8))); ordina(p, 3, h(5, 8)); assert.deepEqual([p.cella(3), p.cella(2)], [h(5, 8), h(5, 7)]);
  p = via(nuova({ ...lontani, 0: [5, 5], 2: [5, 7] }, uno, vuota({}, [m('maxischermo', 5, 6)]))); assert.equal(puo(p, 2).length, 0);
  // come un Muovi: 1 livello su costa 2, l'acqua e le macerie 1 in più; da Radicato 1 esagono; saltando giù di 3 livelli si fa male
  p = via(nuova({ ...lontani, 0: [5, 5], 2: [5, 7] }, uno, vuota({ 5: '0000000011000000' }))); assert(puo(p, 2).includes(h(5, 8)) && !puo(p, 2).includes(h(5, 9)));
  p = nuova({ ...lontani, 0: [5, 5], 2: [5, 7] }); p.pedine[2].radicato = 1; via(p); assert.equal(Math.max(...puo(p, 2).map((k) => distanza(k, h(5, 7)))), 1);
  p = via(nuova({ ...lontani, 0: [6, 5], 2: [5, 7] }, uno, vuota({ 5: '0000000300000000' }))); ordina(p, 2, h(5, 8)); assert.equal(p.pedine[2].integrita, 5);
  // Reazioni: decide l'altra squadra contro chi si muove, non contro Ordan; poi il movimento riprende e il turno torna a lui
  p = via(nuova({ ...lontani, 0: [5, 5], 2: [5, 7], 5: [5, 9] })); assert.equal(p.opzioni(0, 'base').scelte.get(h(5, 8)).con.get(2).reazioni, 1); ev = ordina(p, 2, h(5, 8)); assert.deepEqual([tipi(ev), ev.at(-1).j, p.fase, p.turno, p.reazione.i], [['abilita', 'mosso', 'chiede'], 2, 'reazione', 'B', 2]);
  assert.equal(scegli(p).tipo, 'reagisci'); ev = p.fai({ tipo: 'reagisci', si: true }); assert.deepEqual([ev[0].tipo, ev[0].i, ev[0].j, ev[1].j], ['reazione', 5, 2, 2]); assert.deepEqual([p.fase, p.turno, p.attiva, p.reazione, p.azioni, p.cella(0)], ['attivazioni', 'A', 0, null, 2, h(5, 5)]);
  p = via(nuova({ ...lontani, 0: [5, 4], 2: [5, 7], 5: [6, 8] })); { const k = [...p.opzioni(0, 'base').scelte].find(([, v]) => { const w = v.con.get(2); return w?.celle.length === 3 && p.reagenti(2, w.celle[1]).length; }); assert(k, 'un percorso con una Reazione a metà'); { ordina(p, 2, k[0]); while (p.fase === 'reazione') p.fai({ tipo: 'reagisci', si: false }); assert.equal(p.cella(2), k[0], 'il movimento riprende'); } }
  // la Reazione può mandare K.O. l'alleato: Ordan continua a giocare
  p = via(nuova({ ...lontani, 0: [5, 5], 2: [5, 7], 5: [5, 9] }, [6, 6, 6, 1, 1, 1])); p.pedine[2].integrita = 1; ordina(p, 2, h(5, 8)); p.fai({ tipo: 'reagisci', si: true }); assert.deepEqual([p.pedine[2].ko, p.attiva, p.azioni, p.reazione, p.turno, p.squadre.B.punti], [true, 0, 2, null, 'A', 1]);
  // Occhio vigile nemico: spara all'alleato, poi il movimento riprende
  p = crea(vuota(), { 0: [5, 5], 2: [5, 7], 4: [12, 7], 5: [0, 2], 6: [0, 4], 7: [0, 6] }, uno, 'A', { A: O.A, B: ['occhio-cremisi', ...S.B.slice(1)] }); p.aree.push({ tipo: 'occhio', i: 4, k: h(5, 9), celle: [h(5, 8), h(5, 9), h(5, 10)] }); via(p); ev = ordina(p, 2, h(5, 9)); assert.deepEqual([tipi(ev), ev[2].j, p.cella(2), p.fase], [['abilita', 'mosso', 'vigile', 'attacco', 'mosso'], 2, h(5, 9), 'attivazioni']);
  // Fioritura nemica: Radicato fino alla fine della prossima attivazione dell'alleato, non due
  p = nuova({ ...lontani, 0: [5, 5], 2: [5, 7] }); p.aree.push({ tipo: 'fioritura', i: 7, k: h(5, 9), celle: [h(5, 9)] }); via(p); ordina(p, 2, h(5, 9)); assert.equal(p.pedine[2].radicato, 1);
  // Nodus: lo assorbe solo chi sta giocando, quindi l'alleato no
  p = via(nuova({ ...lontani, 0: [5, 5], 2: [5, 7] }, uno, vuota({}, [m('nodus', 5, 8)]))); ordina(p, 2, h(5, 8)); assert(!p.pedine[2].risuona && p.acceso(h(5, 8)));
  // Cambio della guardia: 1 azione e 2 Vis, entro 4 esagoni in vista, niente Reazioni né cadute; sul Nodus lo assorbe Ordan
  p = via(nuova({ ...lontani, 0: [5, 5], 2: [5, 9], 3: [5, 10], 5: [5, 8] }, uno, vuota({ 5: '0000000003000000' }, [m('nodus', 5, 9)]))); o = p.opzioni(0, 'tecno').scelte; assert.deepEqual([...o.keys()], [h(5, 9)]);
  ev = p.fai({ tipo: 'abilita', quale: 'tecno', k: h(5, 9) }); assert.deepEqual(tipi(ev), ['abilita', 'cambio', 'nodus']); assert.deepEqual([p.cella(0), p.cella(2), p.azioni, p.pedine[0].energia, p.pedine[0].integrita, p.pedine[2].integrita, p.fase], [h(5, 9), h(5, 5), 2, 1, 10, 7, 'attivazioni']); assert(p.opzioni(0, 'tecno').no);
  // chi finisce in una Fioritura nemica diventa Radicato
  p = nuova({ ...lontani, 0: [5, 5], 2: [5, 8] }); p.aree.push({ tipo: 'fioritura', i: 7, k: h(5, 8), celle: [h(5, 8)] }); via(p); p.fai({ tipo: 'abilita', quale: 'tecno', k: h(5, 8) }); assert.deepEqual([p.pedine[0].radicato, p.pedine[2].radicato], [2, 0]);
  // con la bandiera: Impulso di 1 esagono, Cambio entro 3; chi è circondato con l'Impulso tira i suoi dadi, con il Cambio se ne va senza tirare
  const B = vuota({}, [{ tipo: 'bandiera', r: 8, c: 8 }]), conB = (posti, dadi) => { const q = nuova({ ...lontani, ...posti }, dadi, B); Object.assign(q.bandiere[0], { chi: 2, k: -1 }); return via(q); };
  p = conB({ 0: [5, 5], 2: [5, 8] }); assert.equal(Math.max(...puo(p, 2).map((k) => distanza(k, h(5, 8)))), 1); assert(p.opzioni(0, 'tecno').scelte.has(h(5, 8))); p = conB({ 0: [5, 5], 2: [5, 9] }); assert(!p.opzioni(0, 'tecno').scelte?.has(h(5, 9)));
  const stretto = { 0: [5, 5], 2: [5, 7], 6: [5, 8], 7: [4, 7] };
  p = conB(stretto, uno); assert(p.stretto(2)); ev = ordina(p, 2, puo(p, 2)[0]); assert.deepEqual([tipi(ev), ev[0].i, ev[0].dadi.length, ev[0].riuscito, p.azioni, p.cella(2), !!p.usate.base], [['sgancio'], 2, 4, false, 2, h(5, 7), false]);
  p = conB(stretto, Array(60).fill(5)); { const k = puo(p, 2)[0]; ev = ordina(p, 2, k); assert.deepEqual([tipi(ev).slice(0, 3), p.cella(2), p.azioni, p.porta(2) !== undefined, !!p.usate.sgancio], [['sgancio', 'abilita', 'mosso'], k, 2, true, false]); }
  p = conB(stretto, uno); ev = p.fai({ tipo: 'abilita', quale: 'tecno', k: h(5, 7) }); assert.deepEqual([tipi(ev), p.cella(2), p.cella(0), p.bandiere[0].chi], [['abilita', 'cambio'], h(5, 5), h(5, 7), 2]);
  // portata nel proprio schieramento, la bandiera è consegnata
  for (const [quale, arrivo] of [['base', h(5, 7)], ['tecno', h(5, 8)]]) { p = nuova({ ...lontani, 0: [5, 5], 2: [5, 8] }, uno, vuota({}, [{ tipo: 'bandiera', r: 8, c: 8 }, { tipo: 'schieramento', squadra: 'A', r: 5, c: quale === 'base' ? 7 : 5 }])); Object.assign(p.bandiere[0], { chi: 2, k: -1 }); via(p); ev = p.fai({ tipo: 'abilita', quale, k: arrivo, ...(quale === 'base' ? { j: 2 } : {}) }); assert(ev.some((e) => e.cosa === 'consegnata' && e.i === 2) && p.squadre.A.punti === 3, quale); }
}
// ---------- Ambrus e Odile ----------
if (CAMPIONI['valzer-corazzato']) {
  // 0 Ambrus e Odile, 1 Vesna, 2 Reel-9, 3 Ilka (A); 4 Okoro, 5 Ren, 6 Thessa, 7 Nerine (B)
  const O = { A: ['valzer-corazzato', 'vedova-di-seta', 'riavvolgitore', 'lanterna-palude'], B: S.B }, uno = Array(60).fill(1), lontani = { 4: [0, 0], 5: [0, 2], 6: [0, 4], 7: [0, 6] }, nuova = (posti, dadi = uno, mappa = vuota(), squadre = O) => crea(mappa, { ...lontani, ...posti }, dadi, 'A', squadre), via = (q) => { q.fai({ tipo: 'attiva', i: 0 }); return q; };
  const ordina = (q, j, k) => q.fai({ tipo: 'abilita', quale: 'base', k, j }), puo = (q, j) => [...(q.opzioni(0, 'base').scelte || [])].filter(([, v]) => v.con.has(j)).map(([k]) => k), scambia = (q, x, j) => q.fai({ tipo: 'abilita', quale: 'tecno', k: q.cella(x), j });
  // Presa volante: 3 dadi fino a 2 esagoni, 2 dadi fino a 4, oltre no; colpisce anche accanto. Non è mischia: niente Reazioni né Accerchiato
  for (const [c, dadi] of [[6, 3], [7, 3], [8, 2], [9, 2]]) { p = nuova({ 0: [5, 5], 4: [5, c] }); assert.equal(p.tiro(0, 4).attacco, dadi, `a ${c - 5}`); } p = nuova({ 0: [5, 5], 4: [5, 10] }); assert(p.tiro(0, 4).no);
  p = nuova({ 0: [5, 5], 4: [5, 6], 2: [5, 7] }); assert(!p.tiro(0, 4).piu.length); assert.deepEqual(p.reagenti(4, h(5, 6)), [2], "reagisce Reel-9, non la coppia");
  // Passo a due: due alleati diversi, 1 esagono a testa, 1 azione in tutto; la coppia non si muove e a loro non costa niente, anche se hanno già giocato
  p = via(nuova({ 0: [5, 5], 2: [5, 7], 3: [6, 7], 1: [5, 12] })); p.pedine[2].fatto = true; assert(!puo(p, 1).length && !puo(p, 0).length, 'a 7 esagoni no, a sé stessi no'); assert(puo(p, 2).every((k) => distanza(k, h(5, 7)) === 1)); assert(!p.puoSecondo());
  ev = ordina(p, 2, h(5, 8)); assert.deepEqual([tipi(ev), ev[1].modo, ev[0].bis, p.azioni, p.cella(0), p.mosso, p.pedine[2].fatto], [['abilita', 'mosso'], 'valzer', undefined, 2, h(5, 5), false, true]); assert(p.puoSecondo() && !puo(p, 2).length, 'il secondo va a un altro'); assert.throws(() => ordina(p, 2, h(5, 7)));
  p.fai({ tipo: 'guardia' }); ev = ordina(p, 3, h(6, 8)); assert.deepEqual([tipi(ev), ev[0].bis, p.azioni, p.cella(3)], [['abilita', 'mosso'], true, 1, h(6, 8)]); assert(!p.puoSecondo() && p.opzioni(0, 'base').no); assert.throws(() => ordina(p, 2, h(5, 7)));
  // finite le azioni il secondo ordine si può ancora dare; senza un altro alleato vicino, o alla fine, si perde; all'attivazione dopo si ricomincia
  p = via(nuova({ 0: [5, 5], 2: [5, 7], 3: [6, 7] })); p.fai({ tipo: 'guardia' }); p.azioni = 1; ordina(p, 2, h(5, 8)); assert.deepEqual([p.azioni, p.attiva], [0, 0]); ordina(p, 3, h(6, 8)); assert.equal(p.attiva, -1, 'chiusa da sola');
  p = via(nuova({ 0: [5, 5], 2: [5, 7], 3: [14, 7], 1: [14, 9] })); p.azioni = 1; ordina(p, 2, h(5, 8)); assert.equal(p.attiva, -1); p = via(nuova({ 0: [5, 5], 2: [5, 7], 3: [6, 7] })); ordina(p, 2, h(5, 8)); p.fai({ tipo: 'fine' }); assert.equal(p.attiva, -1); p.pedine[0].fatto = false; p.turno = 'A'; via(p); assert(!p.puoSecondo() && puo(p, 2).length);
  // salire 1 livello costa 2: con 1 esagono non ci arriva
  p = via(nuova({ 0: [5, 5], 2: [5, 7] }, uno, vuota({ 5: '0000000010000000' }))); assert(!puo(p, 2).includes(h(5, 8)));
  // Reazioni contro chi si muove; dopo, il secondo ordine c'è ancora. Anche se il primo alleato va K.O.
  p = via(nuova({ 0: [5, 5], 2: [5, 7], 3: [6, 6], 5: [5, 9] }, [6, 6, 6, 1, 1, 1])); p.pedine[2].integrita = 1; ev = ordina(p, 2, h(5, 8)); assert.deepEqual([tipi(ev), p.turno, p.reazione.i], [['abilita', 'mosso', 'chiede'], 'B', 2]); p.fai({ tipo: 'reagisci', si: true }); assert.deepEqual([p.pedine[2].ko, p.attiva, p.azioni, p.turno, p.puoSecondo()], [true, 0, 2, 'A', true]); ordina(p, 3, puo(p, 3)[0]); assert.equal(p.azioni, 2);
  // Cambio di dama: due alleati si scambiano, la coppia no; niente Reazioni né cadute; il Nodus non lo assorbe chi non gioca
  p = via(nuova({ 0: [5, 5], 2: [5, 8], 3: [5, 7], 1: [5, 12], 5: [4, 8] }, uno, vuota({ 5: '0000000030000000' }, [m('nodus', 5, 7)]))); let o = p.opzioni(0, 'tecno').scelte; assert.deepEqual([[...o.keys()].sort(), [...o.get(h(5, 8)).con.keys()]], [[h(5, 7), h(5, 8)], [3]]); assert.throws(() => scambia(p, 1, 2)); assert.throws(() => scambia(p, 2, 1)); assert.equal(p.azioni, 3);
  ev = scambia(p, 2, 3); assert.deepEqual([tipi(ev), p.cella(0), p.cella(2), p.cella(3), p.azioni, p.pedine[0].energia, p.pedine[2].integrita, p.fase, p.acceso(h(5, 7))], [['abilita', 'cambio'], h(5, 5), h(5, 7), h(5, 8), 2, 0, 7, 'attivazioni', true]); assert.deepEqual([ev[1].i, ev[1].j, ev[1].da, ev[1].k], [2, 3, h(5, 8), h(5, 7)]); assert(p.opzioni(0, 'tecno').no);
  // tutti e due entro 6 esagoni, e tra loro al massimo 4; con un alleato solo non si può
  p = via(nuova({ 0: [5, 5], 2: [5, 11], 3: [5, 8] })); assert.equal(p.opzioni(0, 'tecno').scelte.size, 2);
  p = via(nuova({ 0: [5, 5], 2: [5, 8], 3: [5, 3] })); assert(p.opzioni(0, 'tecno').no); p = via(nuova({ 0: [5, 5], 2: [5, 7], 3: [5, 3] })); assert.equal(p.opzioni(0, 'tecno').scelte.size, 2); p = via(nuova({ 0: [5, 5], 2: [5, 7], 3: [14, 3], 1: [14, 5] })); assert(p.opzioni(0, 'tecno').no);
  // Fioritura nemica: chi ci arriva è Radicato, chi se ne va no
  p = nuova({ 0: [5, 5], 2: [5, 8], 3: [5, 7] }); p.aree.push({ tipo: 'fioritura', i: 7, k: h(5, 7), celle: [h(5, 7)] }); via(p); scambia(p, 2, 3); assert.deepEqual([p.pedine[2].radicato, p.pedine[3].radicato], [1, 0]);
  // con la bandiera: scambio entro 3; chi è circondato con lo scambio se ne va senza tirare, con il Passo a due tira; se sbaglia al secondo ordine perde solo quello
  const B = vuota({}, [{ tipo: 'bandiera', r: 8, c: 8 }]), conB = (posti, dadi, mappa = B) => { const q = nuova(posti, dadi, mappa); Object.assign(q.bandiere[0], { chi: 2, k: -1 }); return via(q); };
  p = conB({ 0: [5, 5], 2: [5, 7], 3: [5, 3] }); assert(p.opzioni(0, 'tecno').no); p = conB({ 0: [5, 5], 2: [5, 7], 3: [5, 4] }); assert.equal(p.opzioni(0, 'tecno').scelte.size, 2);
  const stretto = { 0: [5, 5], 2: [5, 7], 3: [5, 4], 6: [5, 8], 7: [4, 7] }; p = conB(stretto, uno); assert(p.stretto(2)); ev = scambia(p, 2, 3); assert.deepEqual([tipi(ev), p.cella(2), p.cella(3), p.bandiere[0].chi], [['abilita', 'cambio'], h(5, 4), h(5, 7), 2]);
  p = conB(stretto, uno); ev = ordina(p, 2, puo(p, 2)[0]); assert.deepEqual([tipi(ev), p.azioni, !!p.usate.base, p.cella(2)], [['sgancio'], 2, false, h(5, 7)]);
  p = conB(stretto, uno); ordina(p, 3, puo(p, 3)[0]); ev = ordina(p, 2, puo(p, 2)[0]); assert.deepEqual([tipi(ev), p.azioni, p.puoSecondo(), p.cella(2)], [['sgancio'], 2, false, h(5, 7)]);
  // portata nel proprio schieramento, la bandiera è consegnata
  for (const quale of ['base', 'tecno']) { p = conB({ 0: [5, 5], 2: [5, 7], 3: [5, 6] }, uno, vuota({}, [{ tipo: 'bandiera', r: 8, c: 8 }, { tipo: 'schieramento', squadra: 'A', r: 5, c: quale === 'base' ? 8 : 6 }])); ev = quale === 'base' ? ordina(p, 2, h(5, 8)) : scambia(p, 2, 3); assert(ev.some((e) => e.cosa === 'consegnata' && e.i === 2) && p.squadre.A.punti === 3, quale); }
}
// squadre a caso: 4 e 4, senza doppioni, al massimo 2 dello stesso ruolo, 1 solo Bastione e 1 sola Lama; chi ha già un Bastione o una Lama non può prenderne un altro
for (let s = 1; s < 4000; s++) { const q = squadreACaso(casuale(s)); assert.deepEqual([q.A.length, q.B.length, new Set([...q.A, ...q.B]).size], [4, 4, 8]); for (const l of [q.A, q.B]) { const r = l.map((id) => CAMPIONI[id].ruolo); assert(r.every((x) => r.filter((y) => y === x).length <= quantiRuolo(x))); } }
{ const q = new Partita(new Pianta(serata), null, () => 0.01), io = q.turno; q.fai({ tipo: 'prendi', id: 'mastodonte' }); q.fai({ tipo: 'prendi', id: 'lupo-rovente' }); assert.equal(q.turno, io); assert(!q.liberi().includes('crisalide')); assert.throws(() => q.fai({ tipo: 'prendi', id: 'crisalide' })); assert(!CAMPIONI.cicala || q.liberi().includes('cicala')); q.fai({ tipo: 'prendi', id: 'riavvolgitore' }); assert(q.liberi().includes('crisalide') && !q.liberi().includes('cicala')); }
// durante una Reazione chi si muove può essere fermo a metà strada su un alleato: si controlla dopo
// partite intere, a tutti i livelli, con le squadre scelte a turno
const quante = +process.argv[2] || 40, coppie = Object.keys(SPONSOR), liv = Object.keys(LIVELLI); let azioni = 0, dentro = 0;
for (let s = 1; s <= quante; s++) {
  const caso = casuale(s), q = new Partita(new Pianta(s % 2 ? serata : generaArena(s)), null, caso); while (q.fase === 'scelta') q.fai(scegli(q, liv[s % 3])); q.fai({ tipo: 'sponsor', id: coppie[s % 4] }); q.fai({ tipo: 'sponsor', id: coppie[(s + 1) % 4] }); if (q.pedine.some((x) => x.id === 'scia-dolce')) dentro++; for (const sq of 'AB') for (const ruolo of ['Bastione', 'Lama']) assert(q.pedine.filter((x) => x.sq === sq && x.ruolo === ruolo).length < 2);
  let n = 0; while (q.fase !== 'fine') { q.fai(scegli(q, liv[s % 3])); assert(++n < 3000); if (q.reazione) continue; const celle = q.pedine.filter((x) => x.r >= 0).map((x) => x.r * N + x.c); assert.equal(new Set(celle).size, celle.length); for (const k of celle) assert(!q.pianta.bloccato(Math.floor(k / N), k % N)); for (const x of q.pedine) assert(x.integrita >= 0 && x.integrita <= x.massimo && x.energia >= 0 && x.energia <= x.vis); assert([...q.pianta.aggiunte.values()].filter((a) => a.tipo === 'guscio').length < 2); } azioni += n;
}
console.log(`Tibor Hask, Leander Sisk, Ysolde Kray, Dulcie Marr, Ordan-13, Ambrus e Odile: abilità, squadre a caso e scelta giuste; ${quante} partite intere, ${dentro} con Dulcie, ${azioni} azioni valide. In preparazione: ${Object.keys(NUOVI).join(', ') || 'nessuno'}, nel gioco ${otto}.`);
