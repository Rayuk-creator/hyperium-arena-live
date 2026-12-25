// Controlla Tibor Hask e Leander Sisk, abilità per abilità, e i campioni in preparazione (NUOVI in src/regole/campioni.js, schede in docs/campioni/nuovi/): squadre a caso, scelta e partite intere.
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
// squadre a caso: 4 e 4, senza doppioni, al massimo 2 dello stesso ruolo, 1 solo Bastione e 1 sola Lama; chi ha già un Bastione o una Lama non può prenderne un altro
for (let s = 1; s < 4000; s++) { const q = squadreACaso(casuale(s)); assert.deepEqual([q.A.length, q.B.length, new Set([...q.A, ...q.B]).size], [4, 4, 8]); for (const l of [q.A, q.B]) { const r = l.map((id) => CAMPIONI[id].ruolo); assert(r.every((x) => r.filter((y) => y === x).length <= quantiRuolo(x))); } }
{ const q = new Partita(new Pianta(serata), null, () => 0.01), io = q.turno; q.fai({ tipo: 'prendi', id: 'mastodonte' }); q.fai({ tipo: 'prendi', id: 'lupo-rovente' }); assert.equal(q.turno, io); assert(!q.liberi().includes('crisalide')); assert.throws(() => q.fai({ tipo: 'prendi', id: 'crisalide' })); assert(!CAMPIONI.cicala || q.liberi().includes('cicala')); q.fai({ tipo: 'prendi', id: 'riavvolgitore' }); assert(q.liberi().includes('crisalide') && !q.liberi().includes('cicala')); }
// durante una Reazione chi si muove può essere fermo a metà strada su un alleato: si controlla dopo
// partite intere, a tutti i livelli, con le squadre scelte a turno
const quante = +process.argv[2] || 40, coppie = Object.keys(SPONSOR), liv = Object.keys(LIVELLI); let azioni = 0, dentro = 0;
for (let s = 1; s <= quante; s++) {
  const caso = casuale(s), q = new Partita(new Pianta(s % 2 ? serata : generaArena(s)), null, caso); while (q.fase === 'scelta') q.fai(scegli(q, liv[s % 3])); q.fai({ tipo: 'sponsor', id: coppie[s % 4] }); q.fai({ tipo: 'sponsor', id: coppie[(s + 1) % 4] }); if (q.pedine.some((x) => x.id === 'cicala')) dentro++; for (const sq of 'AB') for (const ruolo of ['Bastione', 'Lama']) assert(q.pedine.filter((x) => x.sq === sq && x.ruolo === ruolo).length < 2);
  let n = 0; while (q.fase !== 'fine') { q.fai(scegli(q, liv[s % 3])); assert(++n < 3000); if (q.reazione) continue; const celle = q.pedine.filter((x) => x.r >= 0).map((x) => x.r * N + x.c); assert.equal(new Set(celle).size, celle.length); for (const k of celle) assert(!q.pianta.bloccato(Math.floor(k / N), k % N)); for (const x of q.pedine) assert(x.integrita >= 0 && x.integrita <= x.massimo && x.energia >= 0 && x.energia <= x.vis); assert([...q.pianta.aggiunte.values()].filter((a) => a.tipo === 'guscio').length < 2); } azioni += n;
}
console.log(`Tibor Hask e Leander Sisk: abilità, squadre a caso e scelta giuste; ${quante} partite intere, ${dentro} con Leander, ${azioni} azioni valide. In preparazione: ${Object.keys(NUOVI).join(', ') || 'nessuno'}, nel gioco ${otto}.`);
