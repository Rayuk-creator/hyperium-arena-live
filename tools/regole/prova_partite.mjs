// Gioca molte partite computer contro computer e controlla le regole a ogni azione.
// Uso: node tools/regole/prova_partite.mjs [quante]
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { Pianta, N, vicino, DIREZIONI, RESISTENZA, distanza } from '../../src/regole/pianta.js';
import { Partita, squadreACaso } from '../../src/regole/partita.js';
import { CAMPIONI } from '../../src/regole/campioni.js';
import { previsione, confronta } from '../../src/regole/dadi.js';
import { LIVELLI, scegli } from '../../src/regole/computer.js';
import { SPONSOR, casseValide, postiCasse } from '../../src/regole/sponsor.js';
const require = createRequire(import.meta.url), { generaArena, casuale } = require('../../src/arene/generatore.js');
const serata = JSON.parse(fs.readFileSync(new URL('../../assets/arene/studio-zenit/prima-serata.json', import.meta.url)));
// le statistiche devono essere quelle delle schede
for (const f of fs.readdirSync('docs/campioni').filter((x) => /^\d/.test(x))) {
  const t = fs.readFileSync('docs/campioni/' + f, 'utf8'), id = Object.keys(CAMPIONI).find((k) => f.includes(k)), v = t.split('\n').find((l) => /^\|( \d+ \|){4}$/.test(l)).match(/\d+/g).map(Number), c = CAMPIONI[id];
  assert.deepEqual([c.passo, c.guardia, c.integrita, c.vis], v, f); assert(t.includes('**Ruolo:** ' + c.ruolo), f);
  const armi = [...t.matchAll(/^## Attacco[^:]*: (.+)\n\n- \*\*Dadi:\*\* (\d+)\n- \*\*Gittata:\*\* (\d+)/gm)].map((m) => [m[1], +m[2], +m[3]]); assert.deepEqual(c.armi.map((a) => [a.nome, a.dadi, a.gittata]), armi, f);
  const ab = [...t.matchAll(/^## Abilità (base|tecnomagica): (.+)\n\n- \*\*Costo:\*\* (?:1 azione(?: \+ (\d) Vis)?|(\d) Vis, nessuna azione)/gm)].map((m) => [m[2], m[3] || m[4] ? +(m[3] || m[4]) : undefined]); assert.deepEqual([[c.base.nome, undefined], [c.tecno.nome, c.tecno.costo]], ab, f);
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
  p = crea(vuota({ 5: '0002000000000000' }), { 1: [5, 2], 4: [5, 3] }); assert(/mischia/.test(p.tiro(1, 4).no)); p = crea(vuota({}), { 1: [5, 2], 4: [5, 3], 2: [5, 4], 3: [4, 3] }); assert.equal(p.tiro(1, 4).attacco, 5);
  // copertura che si rompe con un colpo a vuoto e un 6: vetrata sparita, cassa in 3 colpi poi macerie (1 di movimento in più)
  p = crea(vuota({}, [m('cassa', 5, 6)]), { 0: [5, 2], 4: [5, 7] }, [6, 1, 1, 1, 1, 6, 1, 6, 1, 1, 1, 1, 6, 1]); p.fai({ tipo: 'attiva', i: 0 }); let ev = p.fai({ tipo: 'attacca', j: 4 }); assert.equal(ev[1].resta, 2); ev = p.fai({ tipo: 'attacca', j: 4 }); assert.equal(ev[1].resta, 1); assert.throws(() => p.fai({ tipo: 'attacca', j: 4 }), /massimo/);
  p.pianta.colpisci(5 * N + 6); assert(p.pianta.macerie(5, 6) && !p.pianta.bloccato(5, 6)); assert.equal(p.tiro(0, 4).difesa, 1); assert.equal(p.arrivi(0, 1).get(5 * N + 6), undefined); assert.equal(p.arrivi(0, 2).get(5 * N + 6).mosse, 2);
  // colpire apposta una copertura
  p = crea(vuota({}, [m('cassa', 5, 6), m('maxischermo', 5, 1)]), { 0: [5, 2], 4: [5, 7] }, [6, 5, 4, 1, 1]); p.fai({ tipo: 'attiva', i: 0 }); ev = p.fai({ tipo: 'attacca', k: 5 * N + 6 }); assert.equal(ev[1].resta, 0); assert(p.pianta.macerie(5, 6)); assert.throws(() => p.fai({ tipo: 'attacca', k: 5 * N + 1 }), /rompere/);
  // la vista è uguale nei due sensi, su arene vere
  for (let s = 1; s < 6; s++) { const P = new Pianta(generaArena(s)); for (let a = 0; a < 256; a += 3) for (let b = a + 1; b < 256; b += 5) assert.equal(P.vista(a, b).libera, P.vista(b, a).libera, `vista ${s} ${a} ${b}`); }
  // spinta giù da un bordo di 3 livelli: 2 danni in più; trazione di 2 con un critico; radicato
  p = crea(vuota({ 5: '0033000000000000' }), { 1: [5, 2], 4: [5, 3] }, [6, 1, 1, 1, 1]); p.fai({ tipo: 'attiva', i: 1 }); ev = p.fai({ tipo: 'attacca', j: 4 }); assert.deepEqual(ev.slice(1).map((e) => e.tipo), ['hype', 'spinto']); assert.equal(p.cella(4), 5 * N + 4); assert.equal(p.pedine[4].integrita, 10 - 1 - 2);
  p = crea(vuota({}), { 3: [5, 2], 4: [5, 7] }, [6, 1, 1, 1]); p.fai({ tipo: 'attiva', i: 3 }); p.fai({ tipo: 'attacca', j: 4 }); assert.equal(p.cella(4), 5 * N + 5);
  p = crea(vuota({}), { 3: [5, 2], 4: [5, 7] }, [4, 1, 1, 1], 'B'); p.fai({ tipo: 'attiva', i: 4 }); p.fai({ tipo: 'attacca', j: 3 }); assert.equal(p.passo(3), 2);
  // K.O.: punto, 2 Hype, attivazione persa; passo gratis di Ren anche da ultima azione
  p = crea(vuota({}), { 5: [5, 2], 0: [5, 3] }, [4, 1, 1, 1], 'B'); p.pedine[0].integrita = 1; p.fai({ tipo: 'attiva', i: 5 }); p.fai({ tipo: 'guardia' }); p.azioni = 1; ev = p.fai({ tipo: 'attacca', j: 0 }); assert(p.pedine[0].ko && p.pedine[0].fatto); assert.deepEqual([p.squadre.B.punti, p.squadre.B.hype, p.gratis, p.attiva], [1, 2, true, 5]); assert.throws(() => p.fai({ tipo: 'muovi', r: 5, c: 1 }), /rimasta/); p.fai({ tipo: 'passo', r: 5, c: 3 }); assert.equal(p.attiva, -1);
  // 15 punti chiudono subito
  p = crea(vuota({}), { 5: [5, 2], 0: [5, 3] }, [4, 1, 1, 1], 'B'); p.pedine[0].integrita = 1; p.squadre.B.punti = 14; p.fai({ tipo: 'attiva', i: 5 }); p.fai({ tipo: 'attacca', j: 0 }); assert.deepEqual([p.fase, p.vince], ['fine', 'B']);
}
// Reazione e abilità, una per una
{ const vuota = (righe, oggetti = []) => ({ livelli: Array.from({ length: 16 }, (_, r) => righe[r] || '0'.repeat(16)), terreno: [], oggetti }), h = (r, c) => r * N + c, m = (t, r, c) => ({ tipo: t, r, c });
  const S = { A: ['riavvolgitore', 'mastodonte', 'lupo-rovente', 'vedova-di-seta'], B: ['serra-viva', 'controcorrente', 'lanterna-palude', 'campana-di-schiuma'] }; // 0–3 blu, 4–7 rossi
  const crea = (mappa, posti, dadi = [], sq = 'A', attiva) => { let i = 0; const p = new Partita(new Pianta(mappa), S, () => (i < dadi.length ? (dadi[i++] - 0.5) / 6 : 0.01)); p.pedine.forEach((q, j) => { [q.r, q.c] = posti[j] || [15, j * 2]; }); i = 0; Object.assign(p, { fase: 'attivazioni', round: 1, turno: sq }); if (attiva !== undefined) p.fai({ tipo: 'attiva', i: attiva }); return p; };
  const usa = (p, quale, r, c) => p.fai({ tipo: 'abilita', quale, k: h(r, c) }), tipi = (ev) => ev.map((e) => e.tipo).join(' '), ha = (p, quale, r, c) => !!p.opzioni(p.attiva, quale).scelte?.has(h(r, c));
  // Reazione: la mazza con 1 dado in meno; il movimento riprende; chi ha reagito si attiva con 2 azioni e non reagisce più
  let p = crea(vuota({}), { 4: [5, 2], 1: [4, 5] }, [1, 1, 1], 'B', 4); let ev = p.fai({ tipo: 'muovi', r: 5, c: 6 }); assert.deepEqual([p.fase, p.turno, p.reazione.chi[0]], ['reazione', 'A', 1]); assert.throws(() => p.fai({ tipo: 'guardia' })); assert.equal(p.tiroReazione(1, 4).attacco, 2);
  p.fai({ tipo: 'reagisci', si: true }); assert.deepEqual([p.fase, p.turno, p.cella(4), p.azioni], ['attivazioni', 'B', h(5, 6), 2]); assert.equal(p.azioniDi(1), 2); assert.equal(p.reagenti(4, h(5, 5)).length, 0); p.fai({ tipo: 'fine' }); p.fai({ tipo: 'attiva', i: 1 }); assert.equal(p.azioni, 2);
  // lasciar passare: non lo si chiede più per quel Muovi, e l'attivazione resta di 3 azioni
  p = crea(vuota({}), { 4: [5, 2], 1: [4, 5] }, [], 'B', 4); p.fai({ tipo: 'muovi', r: 5, c: 6 }); p.fai({ tipo: 'reagisci', si: false }); assert.deepEqual([p.cella(4), p.azioniDi(1)], [h(5, 6), 3]);
  // la spinta interrompe il movimento; il K.O. chiude l'attivazione; il calcio di Reel-9 non perde il dado; chi non ha un'arma da mischia non reagisce
  p = crea(vuota({}), { 4: [5, 2], 1: [5, 5] }, [6, 1, 1, 1], 'B', 4); p.fai({ tipo: 'muovi', r: 4, c: 5 }); const prima = p.cella(4); ev = p.fai({ tipo: 'reagisci', si: true }); assert(tipi(ev).includes('spinto') && p.cella(4) !== prima && !tipi(ev).includes('mosso')); assert.equal(p.azioni, 2);
  p = crea(vuota({}), { 4: [5, 2], 1: [5, 5] }, [5, 1, 1, 1], 'B', 4); p.pedine[4].integrita = 1; p.fai({ tipo: 'muovi', r: 5, c: 4 }); p.fai({ tipo: 'reagisci', si: true }); assert(p.pedine[4].ko && p.attiva === -1 && p.turno === 'A' && p.fase === 'attivazioni' && p.squadre.A.punti === 1);
  p = crea(vuota({}), { 4: [5, 2], 0: [5, 5] }, [], 'B', 4); p.fai({ tipo: 'muovi', r: 5, c: 4 }); assert.equal(p.tiroReazione(0, 4).attacco, 3); p = crea(vuota({}), { 4: [5, 5], 0: [5, 2] }, [], 'A', 0); p.fai({ tipo: 'muovi', r: 5, c: 4 }); assert.equal(p.fase, 'attivazioni');
  // a parità di azioni il percorso proposto evita le Reazioni
  p = crea(vuota({}), { 4: [6, 2], 1: [4, 4] }, [], 'B', 4); assert.equal(p.arrivi(4).get(h(6, 6)).reazioni, 0); assert.equal(p.arrivi(4).get(h(5, 4)).reazioni, 1);
  // Muro di zanne: +1 solo da lontano e solo agli alleati accanto, fino alla sua prossima attivazione
  p = crea(vuota({}), { 1: [5, 7], 2: [5, 8], 4: [5, 11] }, [], 'A', 1); usa(p, 'base', 5, 7); assert.equal(p.tiro(4, 2).difesa, 2); assert.equal(p.tiro(4, 1).difesa, 4, 'Guardia 3 e Varek in mezzo'); assert.throws(() => usa(p, 'base', 5, 7), /già usata/); p.fai({ tipo: 'fine' }); p.pedine[1].fatto = false; p.turno = 'A'; p.fai({ tipo: 'attiva', i: 1 }); assert.equal(p.pedine[1].muro, false);
  // Balzo: 1 livello in su gratis, non 2; niente Reazioni; da Radicato 1 esagono
  p = crea(vuota({ 5: '0001112000000000' }), { 2: [5, 2], 5: [4, 4] }, [], 'A', 2); assert(ha(p, 'base', 5, 5) && !ha(p, 'base', 5, 6)); usa(p, 'base', 5, 5); assert.equal(p.fase, 'attivazioni'); p = crea(vuota({}), { 2: [5, 2] }, [], 'A', 2); p.pedine[2].radicato = 1; assert.equal(p.opzioni(2, 'base').scelte.size, 6);
  // Registrazione: la cassa non serve più, il muretto dà 1; finisce con il round
  p = crea(vuota({}, [m('cassa', 5, 6)]), { 0: [5, 2], 4: [5, 7] }, [], 'A', 0); assert.equal(p.tiro(0, 4).difesa, 2); usa(p, 'base', 5, 7); assert.equal(p.tiro(0, 4).difesa, 1); p = crea(vuota({}, [m('muretto', 5, 6)]), { 0: [5, 2], 4: [5, 7] }, [], 'A', 0); usa(p, 'base', 5, 7); assert.equal(p.tiro(0, 4).difesa, 2);
  p.pedine.forEach((q, i) => { if (i) q.fatto = true; }); p.fai({ tipo: 'fine' }); assert.equal(p.round, 2, 'il round dopo comincia da solo'); assert.equal(p.pedine[4].registrato, false);
  // Filo d'ascesa: fino a 2 livelli in su, non 3; giù senza danni
  p = crea(vuota({ 5: '0002300000000000' }), { 3: [5, 2] }, [], 'A', 3); assert(ha(p, 'base', 5, 3) && !ha(p, 'base', 5, 4)); p = crea(vuota({ 5: '0030000000000000' }), { 3: [5, 2] }, [], 'A', 3); usa(p, 'base', 5, 4); assert.equal(p.pedine[3].integrita, 9);
  // Siepe: copertura leggera che sbarra il passaggio, resistenza 2, al massimo 2; non su Nodus e scale
  p = crea(vuota({}, [m('nodus', 5, 6)]), { 0: [5, 1], 4: [5, 7] }, [], 'B', 4); assert(!ha(p, 'base', 5, 6)); usa(p, 'base', 5, 5); assert(p.pianta.bloccato(5, 5) && !p.libero(h(5, 5))); assert.equal(p.tiro(0, 4).difesa, 1); p = crea(vuota({}), { 0: [5, 1], 4: [5, 7] }, [], 'B', 4); usa(p, 'base', 5, 6); assert.equal(p.tiro(0, 4).difesa, 2);
  for (const k of [[4, 7], [6, 7]]) { p.usate = {}; usa(p, 'base', ...k); } assert.deepEqual([...p.pianta.aggiunte.keys()], [h(4, 7), h(6, 7)]); assert.equal(p.pianta.colpisci(h(4, 7), 1), 1); assert.equal(p.pianta.colpisci(h(4, 7), 1), 0); assert(!p.pianta.macerie(4, 7) && !p.pianta.bloccato(4, 7));
  // Schiuma: gradino e copertura; si rompe e chi ci sta sopra scende senza danni; non ferma la vista
  p = crea(vuota({}), { 7: [5, 7], 0: [5, 1] }, [], 'B', 7); usa(p, 'base', 5, 6); assert(!p.pianta.bloccato(5, 6) && p.pianta.lv[5][6] === 1); assert.equal(p.tiro(0, 7).difesa, 3); assert.equal(p.arrivi(7).get(h(5, 6)).passi, 2); p.fai({ tipo: 'muovi', r: 5, c: 6 }); p.pedine[0].c = 3; assert.equal(p.tiro(7, 0, true).attacco, 4); p.pianta.colpisci(h(5, 6), 3); assert.deepEqual([p.pianta.lv[5][6], p.pedine[7].integrita], [0, 9]);
  p = crea(vuota({ 5: '0000001000000000' }), { 7: [5, 7], 0: [5, 2] }, [], 'B', 7); usa(p, 'base', 5, 6); assert(p.pianta.vista(h(5, 2), h(5, 7)).libera);
  // Gel: cura 2 senza superare il massimo e toglie Radicato; ripara, ma non le macerie
  p = crea(vuota({}, [m('cassa', 5, 8), m('cassa', 4, 7)]), { 6: [5, 7], 4: [5, 6] }, [], 'B', 6); assert(/nessuno da curare/.test(p.opzioni(6, 'base').no)); p.pianta.colpisci(h(4, 7), 3); p.pianta.colpisci(h(5, 8), 1); Object.assign(p.pedine[4], { integrita: 9, radicato: 1 }); assert.deepEqual([...p.opzioni(6, 'base').scelte.keys()].sort(), [h(5, 6), h(5, 8)]); usa(p, 'base', 5, 6); assert.deepEqual([p.pedine[4].integrita, p.pedine[4].radicato], [10, 0]); p.usate = {}; ev = usa(p, 'base', 5, 8); assert.equal(p.pianta.resta(5, 8), 3);
  // Scivolata: attraverso i nemici e le macerie, non in salita, senza Reazioni
  p = crea(vuota({ 6: '0011110000000000', 4: '0011110000000000' }), { 5: [5, 2], 1: [5, 3] }, [], 'B', 5); assert(ha(p, 'base', 5, 4) && !ha(p, 'base', 5, 3) && !ha(p, 'base', 4, 3)); usa(p, 'base', 5, 6); assert.deepEqual([p.fase, p.cella(5), p.azioni], ['attivazioni', h(5, 6), 2]);
  // Carica: in linea retta, poi la mazza; conta come attacco; una Reazione la può fermare
  p = crea(vuota({}), { 1: [5, 2], 4: [5, 6] }, [4, 1, 1, 1], 'A', 1); assert.equal(p.pedine[1].energia, 2); usa(p, 'tecno', 5, 6); assert.deepEqual([p.cella(1), p.pedine[4].integrita, p.attacchi, p.azioni, p.pedine[1].energia], [h(5, 5), 9, 1, 2, 0]);
  p = crea(vuota({}), { 1: [5, 2], 5: [5, 6] }, [1, 1, 1, 1, 1, 4], 'A', 1); usa(p, 'tecno', 5, 6); assert.equal(p.fase, 'reazione'); ev = p.fai({ tipo: 'reagisci', si: true }); assert.equal(tipi(ev), 'reazione attacco attacco'); p = crea(vuota({}), { 1: [5, 2], 4: [6, 5] }, [], 'A', 1); p.pedine[1].radicato = 1; assert(p.opzioni(1, 'tecno').no);
  // Carica: sfonda cassa, vetrata, siepe e schiuma sulla linea, non il muretto; si ferma anche dove stava la copertura
  for (const [t, macerie] of [['cassa', true], ['distributore', true], ['vetrata', false]]) { p = crea(vuota({}, [m(t, 5, 4)]), { 1: [5, 2], 4: [5, 6] }, [4, 1, 1, 1], 'A', 1); assert.deepEqual(p.opzioni(1, 'tecno').scelte.get(h(5, 6)).sfonda, [t]); ev = usa(p, 'tecno', 5, 6); assert.equal(tipi(ev), 'abilita mosso copertura mosso attacco'); assert.deepEqual([p.cella(1), p.pianta.bloccato(5, 4), p.pianta.macerie(5, 4), p.pedine[4].integrita], [h(5, 5), false, macerie, 9]); }
  p = crea(vuota({}, [m('muretto', 5, 4)]), { 1: [5, 2], 4: [5, 6] }, [], 'A', 1); assert(p.opzioni(1, 'tecno').no); p = crea(vuota({}, [m('cassa', 5, 5)]), { 1: [5, 2], 4: [5, 6] }, [], 'A', 1); usa(p, 'tecno', 5, 6); assert.equal(p.cella(1), h(5, 5));
  p = crea(vuota({}), { 1: [5, 2], 4: [5, 6] }, [], 'A', 1); assert.equal(p.opzioni(1, 'tecno').scelte.get(h(5, 6)).t.attacco, 4); { const e = usa(p, 'tecno', 5, 6).find((x) => x.tipo === 'attacco'); assert.equal(e.A.length, 4, 'anche il colpo, dopo la corsa'); } assert.equal(p.tiro(1, 4).attacco, 3);
  for (const t of ['siepe', 'schiuma']) { p = crea(vuota({}), { 1: [5, 2], 4: [5, 6] }, [], 'A', 1); p.pianta.aggiungi(h(5, 5), t, 4); const v = p.opzioni(1, 'tecno').scelte.get(h(5, 6)); assert.deepEqual([v.t.attacco, v.sfonda], [4, [t]]); assert.equal(p.pianta.lv[5][5], t === 'schiuma' ? 1 : 0); usa(p, 'tecno', 5, 6); assert.deepEqual([p.cella(1), p.pianta.aggiunte.size, p.pianta.lv[5][5]], [h(5, 5), 0, 0]); }
  // Fendente: ignora l'azione Guardia, le asce normali no
  p = crea(vuota({}), { 2: [5, 2], 4: [5, 3] }, [], 'A', 2); p.pedine[4].inGuardia = true; assert.deepEqual([p.tiro(2, 4).difesa, p.opzioni(2, 'tecno').scelte.get(h(5, 3)).t.difesa], [2, 1]);
  // Fendente: 5 dadi, conta tra i 2 attacchi
  p = crea(vuota({}), { 2: [5, 2], 4: [5, 3] }, [], 'A', 2); assert.equal(p.opzioni(2, 'tecno').scelte.get(h(5, 3)).t.attacco, 5); usa(p, 'tecno', 5, 3); p.fai({ tipo: 'attacca', j: 4 }); assert.throws(() => p.fai({ tipo: 'attacca', j: 4 }), /massimo/); p = crea(vuota({}), { 2: [5, 2], 4: [5, 3] }, [], 'A', 2); p.fai({ tipo: 'attacca', j: 4 }); p.fai({ tipo: 'attacca', j: 4 }); assert(/massimo/i.test(p.opzioni(2, 'tecno').no));
  // Riavvolgi: torna dove aveva iniziato, anche su un tetto; Vis spesa
  p = crea(vuota({ 5: '0030000000000000' }), { 0: [5, 2] }, [], 'A', 0); assert(p.opzioni(0, 'tecno').no); p.fai({ tipo: 'muovi', r: 5, c: 4 }); assert.equal(p.pedine[0].integrita, 5); usa(p, 'tecno', 5, 2); assert.deepEqual([p.cella(0), p.pedine[0].integrita, p.pedine[0].energia], [h(5, 2), 5, 0]);
  // Riavvolgi non costa azioni ma il posto di un attacco: anche dopo l'ultima azione l'attivazione resta aperta finché non decide; dopo 2 attacchi, senza Vis o fermo si chiude da sola
  p = crea(vuota({}), { 0: [5, 2], 4: [5, 9] }, [], 'A', 0); p.fai({ tipo: 'muovi', r: 5, c: 4 }); p.fai({ tipo: 'attacca', j: 4 }); p.fai({ tipo: 'guardia' }); assert.deepEqual([p.attiva, p.azioni, p.puoAncora()], [0, 0, true]); usa(p, 'tecno', 5, 2); assert.deepEqual([p.cella(0), p.attiva, p.pedine[0].energia], [h(5, 2), -1, 0]);
  p = crea(vuota({}), { 0: [5, 2], 4: [5, 9] }, [], 'A', 0); for (let n = 0; n < 2; n++) p.fai({ tipo: 'attacca', j: 4 }); p.fai({ tipo: 'guardia' }); assert.equal(p.attiva, -1);
  p = crea(vuota({}), { 0: [5, 2], 4: [5, 9] }, [], 'A', 0); p.fai({ tipo: 'muovi', r: 5, c: 4 }); usa(p, 'tecno', 5, 2); p.fai({ tipo: 'attacca', j: 4 }); assert.throws(() => p.fai({ tipo: 'attacca', j: 4 }), /massimo/, 'dopo Riavvolgi un attacco solo'); p = crea(vuota({}), { 0: [5, 2], 4: [5, 9] }, [], 'A', 0); p.fai({ tipo: 'muovi', r: 5, c: 4 }); p.fai({ tipo: 'attacca', j: 4 }); p.azioni = 2; p.fai({ tipo: 'attacca', j: 4 }); assert(/posto di un attacco/.test(p.opzioni(0, 'tecno').no));
  p = crea(vuota({}), { 0: [5, 2] }, [], 'A', 0); p.pedine[0].energia = 1; for (const c of [4, 6, 8]) p.fai({ tipo: 'muovi', r: 5, c }); assert.equal(p.attiva, -1);
  // zone: il Bastione vale 2 solo in Guardia
  p = crea(vuota({}, [5, 6, 7].map((c) => ({ tipo: 'zona', zona: 'z', r: 5, c }))), { 1: [5, 5], 4: [5, 7] }, [], 'A', 1); assert.equal(p.controllo('z'), null); p.fai({ tipo: 'guardia' }); assert.equal(p.controllo('z'), 'A');
  // Doppione: sbarra i nemici, non gli alleati; il primo attacco va a vuoto e la sposta; sparisce alla prossima attivazione
  p = crea(vuota({}), { 3: [5, 2], 4: [5, 7] }, [6, 6, 6, 1], 'A', 3); usa(p, 'tecno', 5, 4); assert(p.sbarrato(h(5, 4), 'B') && !p.sbarrato(h(5, 4), 'A') && !p.libero(h(5, 4))); p.fai({ tipo: 'fine' }); p.fai({ tipo: 'attiva', i: 4 }); assert(p.tiro(4, 3).scambio); ev = p.fai({ tipo: 'attacca', j: 3 }); assert.deepEqual([ev[0].tipo, p.cella(3), p.pedine[3].integrita, p.pedine[3].doppione, p.attacchi], ['scambio', h(5, 4), 9, -1, 1]);
  // Doppione durante la propria attivazione: una Reazione va a vuoto, lo scambio ferma il movimento e poi si continua a giocare
  p = crea(vuota({}), { 3: [5, 2], 5: [5, 6] }, [], 'A', 3); usa(p, 'tecno', 3, 3); p.fai({ tipo: 'muovi', r: 5, c: 5 }); assert.equal(p.fase, 'reazione'); ev = p.fai({ tipo: 'reagisci', si: true }); assert.deepEqual([tipi(ev), p.reazione, p.fase, p.turno, p.cella(3)], ['reazione scambio', null, 'attivazioni', 'A', h(3, 3)]);
  // Fioritura: chi è dentro è Radicato, chi entra pure, chi finisce lì pure; costa 2 Vis
  p = crea(vuota({}), { 4: [5, 7], 1: [5, 4], 2: [5, 1] }, [], 'B', 4); p.pedine[4].energia = 1; assert(/2 Vis/.test(p.opzioni(4, 'tecno').no)); p.pedine[4].energia = 2; usa(p, 'tecno', 5, 4); assert.equal(p.pedine[1].radicato, 1); p.fai({ tipo: 'fine' }); p.fai({ tipo: 'attiva', i: 2 }); p.fai({ tipo: 'muovi', r: 5, c: 3 }); assert.equal(p.pedine[2].radicato, 2); assert.equal(p.passo(2), 3); p.fai({ tipo: 'fine' }); assert.equal(p.pedine[2].radicato, 1);
  p.pedine[4].fatto = false; p.turno = 'B'; p.fai({ tipo: 'attiva', i: 4 }); assert.equal(p.aree.length, 0);
  // Lanterna: 1 subito, 1 a chi finisce dentro
  p = crea(vuota({}), { 6: [5, 7], 4: [5, 5] }, [], 'B', 6); p.pedine[4].integrita = 4; usa(p, 'tecno', 5, 5); assert.equal(p.pedine[4].integrita, 5); p.fai({ tipo: 'fine' }); p.turno = 'B'; p.fai({ tipo: 'attiva', i: 4 }); p.fai({ tipo: 'fine' }); assert.equal(p.pedine[4].integrita, 6);
  // Schiuma ignifuga: libera gli alleati, spegne gli effetti nemici, vieta le tecnomagiche dentro
  p = crea(vuota({}), { 7: [5, 7], 3: [5, 5], 4: [5, 6] }, [], 'B', 7); Object.assign(p.pedine[4], { radicato: 1, registrato: true }); p.pedine[3].doppione = h(4, 5); p.pedine[3].energia = 3; usa(p, 'tecno', 5, 5); assert.deepEqual([p.pedine[4].radicato, p.pedine[4].registrato, p.pedine[3].doppione], [0, false, -1]); p.fai({ tipo: 'fine' }); p.fai({ tipo: 'attiva', i: 3 }); assert(/ignifuga/.test(p.opzioni(3, 'tecno').no)); p.fai({ tipo: 'muovi', r: 5, c: 2 }); assert(p.opzioni(3, 'tecno').scelte);
  // Salto della cascata: sul tetto, sopra una cassa, non attraverso un maxischermo; da Radicato 1 esagono
  p = crea(vuota({ 5: '0003000000000000' }, [m('cassa', 6, 2), m('maxischermo', 5, 1)]), { 5: [5, 2] }, [], 'B', 5); assert(ha(p, 'tecno', 5, 3) && ha(p, 'tecno', 7, 1) && !ha(p, 'tecno', 5, 0)); usa(p, 'tecno', 5, 3); assert.equal(p.cella(5), h(5, 3)); p = crea(vuota({}), { 5: [5, 2] }, [], 'B', 5); p.pedine[5].radicato = 1; assert.equal(p.opzioni(5, 'tecno').scelte.size, 6);
}
// Hype: guadagno e spesa
{ const vuota = (righe, oggetti = []) => ({ livelli: Array.from({ length: 16 }, (_, r) => righe[r] || '0'.repeat(16)), terreno: [], oggetti }), h = (r, c) => r * N + c, m = (t, r, c) => ({ tipo: t, r, c }), tipi = (ev) => ev.map((e) => e.tipo).join(' ');
  const S = { A: ['riavvolgitore', 'mastodonte', 'lupo-rovente', 'vedova-di-seta'], B: ['serra-viva', 'controcorrente', 'lanterna-palude', 'campana-di-schiuma'] };
  const crea = (mappa, posti, dadi, sq, attiva, hA = 0, hB = 0) => { let i = 0; const p = new Partita(new Pianta(mappa), S, () => (i < dadi.length ? (dadi[i++] - 0.5) / 6 : 0.01)); p.pedine.forEach((q, j) => { [q.r, q.c] = posti[j] || [15, j * 2]; }); i = 0; Object.assign(p, { fase: 'attivazioni', round: 1, turno: sq }); p.squadre.A.hype = hA; p.squadre.B.hype = hB; p.fai({ tipo: 'attiva', i: attiva }); return p; };
  // 2 critici passati = 2; dall'alto di 2 livelli = 1 anche a vuoto, di 1 livello no; massimo 10
  let p = crea(vuota({}), { 0: [5, 2], 4: [5, 7] }, [6, 6, 1, 1, 1, 1], 'A', 0); p.fai({ tipo: 'attacca', j: 4 }); assert.equal(p.squadre.A.hype, 2); p = crea(vuota({}), { 0: [5, 2], 4: [5, 7] }, [6, 6, 1, 1, 1, 6], 'A', 0); p.fai({ tipo: 'attacca', j: 4 }); assert.equal(p.squadre.A.hype, 1, 'un critico annullato non conta');
  p = crea(vuota({ 5: '0020000000000000' }), { 0: [5, 2], 4: [5, 7] }, [], 'A', 0); p.fai({ tipo: 'attacca', j: 4 }); assert.equal(p.squadre.A.hype, 1); p = crea(vuota({ 5: '0010000000000000' }), { 0: [5, 2], 4: [5, 7] }, [], 'A', 0); p.fai({ tipo: 'attacca', j: 4 }); assert.equal(p.squadre.A.hype, 0);
  p = crea(vuota({}), { 1: [5, 2], 4: [5, 3] }, [4, 1, 1, 1, 1], 'A', 1, 9); p.pedine[4].integrita = 1; p.fai({ tipo: 'attacca', j: 4 }); assert.equal(p.squadre.A.hype, 10);
  // copertura rotta: con un avversario dietro 1, senza 0; anche sfondata dalla Carica
  p = crea(vuota({}, [m('vetrata', 5, 6)]), { 0: [5, 2], 4: [5, 7] }, [4, 1, 1, 1, 1], 'A', 0); assert.equal(tipi(p.fai({ tipo: 'attacca', k: h(5, 6) })), 'attacco copertura hype'); p = crea(vuota({}, [m('vetrata', 5, 6)]), { 0: [5, 2], 4: [5, 8] }, [4, 1, 1, 1, 1], 'A', 0); p.fai({ tipo: 'attacca', k: h(5, 6) }); assert.equal(p.squadre.A.hype, 0);
  p = crea(vuota({}, [m('cassa', 5, 4)]), { 1: [5, 2], 4: [5, 5] }, [], 'A', 1); assert(tipi(p.fai({ tipo: 'abilita', quale: 'tecno', k: h(5, 5) })).includes('copertura hype')); assert.equal(p.squadre.A.hype, 1);
  // ritiro: prima chi attacca, poi chi difende; 2 Hype a testa; al massimo 2 dadi e solo i propri
  p = crea(vuota({}), { 0: [5, 2], 4: [5, 7] }, [4, 1, 1, 1, 1, 1, 5, 5, 4], 'A', 0, 3, 2); let ev = p.fai({ tipo: 'attacca', j: 4 }); assert.deepEqual([tipi(ev), p.fase, p.turno, p.azioni], ['tirato', 'ritiro', 'A', 2]); assert.throws(() => p.fai({ tipo: 'guardia' }), /ritirare/); assert.throws(() => p.fai({ tipo: 'ritira', dadi: [1, 2, 3] })); assert.throws(() => p.fai({ tipo: 'ritira', dadi: [7] })); assert.deepEqual(p.ritiro().dadi, [1, 2]);
  ev = p.fai({ tipo: 'ritira', dadi: [1, 2] }); assert.deepEqual([tipi(ev), p.fase, p.turno, p.squadre.A.hype], ['ritirato', 'ritiro', 'B', 1]); ev = p.fai({ tipo: 'ritira', dadi: [0] }); assert.deepEqual([tipi(ev), p.pedine[4].integrita, p.squadre.B.hype, p.fase, p.turno], ['ritirato attacco', 8, 0, 'attivazioni', 'A']);
  // tenere i dadi non costa niente; se non serve a niente non si chiede (tutti critici, bersaglio senza dadi)
  p = crea(vuota({}), { 0: [5, 2], 4: [5, 7] }, [4, 1, 1, 1, 1, 1], 'A', 0, 2, 0); p.fai({ tipo: 'attacca', j: 4 }); p.fai({ tipo: 'ritira', dadi: [] }); assert.deepEqual([p.squadre.A.hype, p.pedine[4].integrita, p.fase], [2, 9, 'attivazioni']); p = crea(vuota({}), { 0: [5, 2], 4: [5, 7] }, [4, 5, 4, 5, 4, 1], 'A', 0, 2, 0); p.fai({ tipo: 'attacca', j: 4 }); assert.equal(p.fase, 'attivazioni');
  // ritiro durante una Reazione: poi il movimento riprende
  p = crea(vuota({}), { 4: [5, 2], 1: [4, 5] }, [1, 1, 1, 4, 1], 'B', 4, 2, 0); p.fai({ tipo: 'muovi', r: 5, c: 6 }); p.fai({ tipo: 'reagisci', si: true }); assert.deepEqual([p.fase, p.turno], ['ritiro', 'A']); p.fai({ tipo: 'ritira', dadi: [0, 1] }); assert.deepEqual([p.fase, p.turno, p.cella(4), p.pedine[4].integrita, p.reazione], ['attivazioni', 'B', h(5, 6), 9, null]);
  // azione in più: 3 Hype, una volta per attivazione, anche dopo l'ultima azione; gli attacchi restano 2
  p = crea(vuota({}), { 0: [5, 2], 4: [5, 7] }, [], 'A', 0, 7); for (let n = 0; n < 2; n++) { p.fai({ tipo: 'attacca', j: 4 }); if (p.fase === 'ritiro') p.fai({ tipo: 'ritira', dadi: [] }); } p.fai({ tipo: 'guardia' }); assert.deepEqual([p.attiva, p.azioni, p.puoAzione()], [0, 0, true]); p.fai({ tipo: 'azione' }); assert.deepEqual([p.azioni, p.squadre.A.hype], [1, 4]); assert.throws(() => p.fai({ tipo: 'attacca', j: 4 }), /massimo/); assert.throws(() => p.fai({ tipo: 'azione' }), /Hype/); p.pedine[0].energia = 0; p.fai({ tipo: 'muovi', r: 5, c: 1 }); assert.equal(p.attiva, -1);
  p = crea(vuota({}), { 0: [5, 2] }, [], 'A', 0, 3); p.fai({ tipo: 'fine' }); assert.equal(p.attiva, -1);
}
// scelta della squadra: a turno, nessun doppione, 2 dei 10 campioni restano fuori, poi gli sponsor
{ const p = new Partita(new Pianta(serata), null, () => 0.3), ids = Object.keys(CAMPIONI); assert.deepEqual([p.fase, p.turno, p.pedine.length], ['scelta', 'A', 0]); assert.throws(() => p.fai({ tipo: 'sponsor', id: 'zefirax' })); let ev; ids.slice(0, 8).forEach((id, i) => { assert.equal(p.turno, 'ABABABAB'[i]); ev = p.fai({ tipo: 'prendi', id }); if (i < 7) assert.throws(() => p.fai({ tipo: 'prendi', id }), /disponibile/); });
  assert.deepEqual(ev.map((e) => e.tipo), ['preso', 'squadre']); assert.deepEqual([p.fase, p.turno, p.pedine.length], ['sponsor', 'B', 8]); assert.deepEqual(p.pedine.map((q) => q.id), [0, 2, 4, 6, 1, 3, 5, 7].map((i) => ids[i])); assert.throws(() => p.fai({ tipo: 'prendi', id: ids[0] })); }
// sponsor: scelta e colpi di scena
{ const vuota = (righe = {}, oggetti = []) => ({ livelli: Array.from({ length: 16 }, (_, r) => righe[r] || '0'.repeat(16)), terreno: [], oggetti }), h = (r, c) => r * N + c, m = (t, r, c) => ({ tipo: t, r, c }), tipi = (ev) => ev.map((e) => e.tipo).join(' ');
  const S = { A: ['riavvolgitore', 'mastodonte', 'lupo-rovente', 'vedova-di-seta'], B: ['serra-viva', 'controcorrente', 'lanterna-palude', 'campana-di-schiuma'] };
  // due diversi, prima chi schiera dopo; poi comincia lo schieramento
  let p = new Partita(new Pianta(vuota()), S, () => 0.3); assert.deepEqual([p.fase, p.turno, p.primoSchiera], ['sponsor', 'B', 'A']); p.fai({ tipo: 'sponsor', id: 'noctelia' }); assert.throws(() => p.fai({ tipo: 'sponsor', id: 'noctelia' }), /disponibile/); assert.throws(() => p.fai({ tipo: 'sponsor', id: 'toString' }), /disponibile/); p.fai({ tipo: 'sponsor', id: 'zefirax' }); assert.deepEqual([p.fase, p.turno, p.squadre.A.sponsor, p.squadre.B.sponsor], ['schieramento', 'A', 'zefirax', 'noctelia']);
  const crea = (id, posti, { mappa = vuota(), dadi = [], attiva = 0, hype = 4 } = {}) => { let i = 0; const p = new Partita(new Pianta(mappa), S, () => (i < dadi.length ? (dadi[i++] - 0.5) / 6 : 0.01)); p.pedine.forEach((q, j) => { [q.r, q.c] = posti[j] || [15, j * 2]; }); i = 0; Object.assign(p, { fase: 'attivazioni', round: 1, turno: 'A' }); Object.assign(p.squadre.A, { hype, sponsor: id }); p.fai({ tipo: 'attiva', i: attiva }); return p; };
  // costa 4 Hype e nessuna azione, una volta sola, anche dopo l'ultima azione; senza Hype no
  p = crea('noctelia', { 0: [5, 2], 4: [5, 7], 5: [5, 5] }, { hype: 9 }); assert(!p.tiro(0, 4, true).no); assert.equal(tipi(p.fai({ tipo: 'colpo' })), 'colpo buio'); assert.deepEqual([p.azioni, p.squadre.A.hype], [3, 5]); assert.throws(() => p.fai({ tipo: 'colpo' }), /già usato/);
  assert(/Blackout/.test(p.tiro(0, 4).no)); assert(/Blackout/.test(p.tiro(4, 0).no), 'vale per tutti'); assert(!p.tiro(0, 5).no, 'a 3 esagoni si colpisce'); p._chiudi([]); p.pedine.forEach((q) => { q.fatto = true; }); p.pedine[0].fatto = false; p.attiva = 0; p.fai({ tipo: 'fine' }); assert.equal(p.buio, false, 'finisce col round');
  p = crea('noctelia', { 0: [5, 2] }, { hype: 3 }); assert.throws(() => p.fai({ tipo: 'colpo' }), /servono 4/);
  // Pausa pubblicitaria: solo i propri, solo in campo, mai oltre il massimo
  p = crea('frizzalume', { 0: [5, 2] }); p.pedine[0].integrita = 3; p.pedine[1].radicato = 1; p.pedine[4].integrita = 3; p.pedine[2].energia = 3; p.pedine[3].r = p.pedine[3].c = -1; p.fai({ tipo: 'colpo' }); assert.deepEqual([p.pedine[0].integrita, p.pedine[0].energia, p.pedine[1].radicato, p.pedine[1].integrita, p.pedine[2].energia, p.pedine[3].energia, p.pedine[4].integrita], [4, 3, 0, 12, 3, 1, 3]);
  // Premio assicurato: 2 punti e i soliti 2 Hype; scade a fine round; non su un compagno
  p = crea('tutelior', { 1: [5, 2], 4: [5, 3] }, { attiva: 1, dadi: [4, 1, 1, 1, 1] }); assert.throws(() => p.fai({ tipo: 'colpo', j: 2 }), /avversario/); assert.deepEqual([p.squadre.A.hype, p.squadre.A.usato], [4, false], 'uno sbaglio non costa niente'); p.pedine[4].integrita = 1; p.fai({ tipo: 'colpo', j: 4 }); p.fai({ tipo: 'attacca', j: 4 }); assert.deepEqual([p.squadre.A.punti, p.squadre.A.hype, p.premi.A], [2, 2, -1]);
  p = crea('tutelior', {}); p.fai({ tipo: 'colpo', j: 4 }); p.pedine.forEach((q, i) => { q.fatto = i > 0; }); p.fai({ tipo: 'fine' }); assert.equal(p.premi.A, -1);
  // Pioggia di pacchi: vicine tra loro, su esagoni liberi, casse vere che diventano macerie
  p = crea('zefirax', { 0: [5, 2], 4: [5, 7] }, { mappa: vuota({}, [m('nodus', 8, 8), m('vetrata', 9, 9)]) }); for (const l of [[], [h(5, 7)], [h(8, 8)], [h(9, 9)], [h(5, 5), h(5, 10)], [h(6, 6), h(6, 6)], [h(6, 4), h(6, 5), h(6, 6), h(6, 7)], [-1], [999]]) assert.throws(() => p.fai({ tipo: 'colpo', celle: l }), /casse/); assert.equal(p.squadre.A.hype, 4);
  p.fai({ tipo: 'colpo', celle: [h(5, 6), h(5, 4), h(4, 5)] }); assert.equal(p.tiro(0, 4).difesa, 2); assert(p.pianta.bloccato(5, 6)); assert.equal(p.pianta.resta(5, 6), 3); p.pianta.colpisci(h(5, 6), 3); assert(p.pianta.macerie(5, 6)); assert.equal(p.pianta.mappa.oggetti.length, 2, 'la pianta di partenza non cambia');
  // non si chiude dentro nessuno: angolo (0,0) con due soli vicini
  p = crea('zefirax', { 0: [0, 0] }); assert(!casseValide(p, [h(0, 1), h(1, 0)])); assert(casseValide(p, [h(0, 1)])); assert(!postiCasse(p, [h(0, 1)]).includes(h(1, 0)));
  const muro = 5 * N; p = crea('zefirax', { 0: [2, 2], 4: [9, 9] }, { mappa: vuota({ 5: '3333333003333333' }) }); assert(!casseValide(p, [muro + 7, muro + 8]), 'non divide l arena in due'); assert(casseValide(p, [muro + 7]));
}
// Nodus: chi ci si ferma assorbe subito 1 Vis e ha 1 dado in più per un attacco solo; poi il cristallo è spento fino al round dopo
{ const vuota = (oggetti) => ({ livelli: Array.from({ length: 16 }, () => '0'.repeat(16)), terreno: [], oggetti }), h = (r, c) => r * N + c, nodus = { tipo: 'nodus', r: 5, c: 4 }, S = { A: ['riavvolgitore', 'mastodonte', 'lupo-rovente', 'vedova-di-seta'], B: ['serra-viva', 'controcorrente', 'lanterna-palude', 'campana-di-schiuma'] };
  const crea = (posti, attiva, dadi = [], prima) => { let i = 0; const p = new Partita(new Pianta(vuota([nodus])), S, () => (i < dadi.length ? (dadi[i++] - 0.5) / 6 : 0.01)); p.pedine.forEach((q, j) => { [q.r, q.c] = posti[j] || [15, j * 2]; }); i = 0; Object.assign(p, { fase: 'attivazioni', round: 1, turno: p.pedine[attiva].sq }); prima?.(p); return [p, p.fai({ tipo: 'attiva', i: attiva })]; }, preso = (ev) => ev.find((e) => e.tipo === 'nodus');
  let [p, ev] = crea({ 2: [5, 2], 4: [5, 6] }, 2); assert(!preso(ev)); ev = p.fai({ tipo: 'muovi', r: 5, c: 4 }); assert.deepEqual([preso(ev).vis, p.pedine[2].energia, p.pedine[2].risuona, p.acceso(h(5, 4)), p.azioni], [1, 3, true, false, 2]);
  p.fai({ tipo: 'muovi', r: 5, c: 5 }); assert.deepEqual(p.tiro(2, 4).piu, [['Risonanza', 1]]); assert.equal(p.tiro(2, 4).attacco, 4); assert.equal(p.tiro(2, 4, true, { piano: true }).attacco, 3); p.fai({ tipo: 'attacca', j: 4 }); assert(!p.pedine[2].risuona);
  // passarci sopra senza fermarsi non basta; con la Vis al massimo resta il dado; spento non dà niente
  [p] = crea({ 2: [5, 2] }, 2); assert(p.arrivi(2).get(h(5, 6)).celle.length > 2); assert(!preso(p.fai({ tipo: 'muovi', r: 5, c: 6 }))); assert(p.acceso(h(5, 4)));
  [p] = crea({ 2: [5, 2] }, 2, [], (x) => { x.pedine[2].energia = 3; }); ev = p.fai({ tipo: 'muovi', r: 5, c: 4 }); assert.deepEqual([preso(ev).vis, p.pedine[2].energia, p.pedine[2].risuona], [0, 3, true]);
  [p] = crea({ 2: [5, 2] }, 2, [], (x) => { x.spenti.add(h(5, 4)); }); assert(!preso(p.fai({ tipo: 'muovi', r: 5, c: 4 }))); assert(!p.pedine[2].risuona);
  // chi comincia l'attivazione su un Nodus acceso lo assorbe subito; chi ci viene spinto fuori dal proprio turno no; con l'ultima azione si assorbe prima di chiudere
  [p, ev] = crea({ 2: [5, 4] }, 2); assert(preso(ev)); [p] = crea({ 0: [5, 1], 2: [5, 4] }, 0); assert(!p.pedine[2].risuona && p.acceso(h(5, 4)));
  [p] = crea({ 2: [5, 2] }, 2); p.azioni = 1; ev = p.fai({ tipo: 'muovi', r: 5, c: 4 }); assert(preso(ev) && p.attiva === -1 && p.pedine[2].risuona); assert(!preso(p.fai({ tipo: 'attiva', i: 4 })));
  // una Reazione: finché il movimento è in sospeso non si assorbe; se riprende e finisce altrove, niente
  [p] = crea({ 4: [5, 2], 1: [4, 5] }, 4); p.fai({ tipo: 'muovi', r: 5, c: 6 }); if (p.fase === 'reazione') { assert(!p.pedine[4].risuona); p.fai({ tipo: 'reagisci', si: false }); } assert(!p.pedine[4].risuona && p.acceso(h(5, 4)));
  // il dado vale anche in Reazione e contro le coperture, e si perde con il K.O.
  [p] = crea({ 4: [5, 7], 1: [5, 4] }, 1); p.fai({ tipo: 'fine' }); p.pedine[1].fatto = false; p.fai({ tipo: 'attiva', i: 4 }); p.fai({ tipo: 'muovi', r: 5, c: 5 }); assert.equal(p.fase, 'reazione'); assert.equal(p.tiroReazione(1, 4).attacco, 3); p.fai({ tipo: 'reagisci', si: true }); if (p.fase === 'ritiro') p.fai({ tipo: 'ritira', dadi: [] }); assert(!p.pedine[1].risuona);
}
// salti: dal tetto dell'insegna (livello 3) a terra = 2 danni; con la scala nessuno
{ const p = new Partita(new Pianta(serata), squadreACaso(() => 0.5), () => 0.3); p.pedine.forEach((q, i) => { q.r = 8; q.c = i; }); const q = p.pedine[0]; Object.assign(q, { r: 13, c: 1, passo: 4, integrita: 9 });
  const g = p.arrivi(0); assert.equal(g.get(12 * N + 2).danno, 0, 'scala'); assert.equal(g.get(14 * N + 2).danno, 2, 'salto'); }
const quante = +process.argv[2] || 300, conta = { A: 0, B: 0, pari: 0 }, primo = { si: 0, no: 0 }; let nodus = 0, azioni = 0, tMax = 0, punti = 0, danni = 0; const round = [0, 0, 0, 0, 0, 0], c = { attacchi: 0, colpiti: 0, danno: 0, ko: 0, rientri: 0, dietro: 0, rovinate: 0, rotte: {}, spinti: 0, caduti: 0 }, perId = {}, abil = {}, reaz = { chieste: 0, fatte: 0, ko: 0 }, hype = { critico: 0, alto: 0, ko: 0, copertura: 0, chiesti: 0, ritiri: 0, azioni: 0, resta: 0 }, colpi = {};
for (let s = 1; s <= quante; s++) {
  const caso = casuale(s), P0 = new Pianta(s % 2 ? serata : generaArena(s)), p = new Partita(P0, s % 3 ? squadreACaso(caso) : null, caso), nomi = Object.keys(LIVELLI), livelli = { A: s % 2 ? 'difficile' : nomi[s % 3], B: s % 2 ? 'difficile' : nomi[(s >> 1) % 3] }; const presi = new Set(); let giri = 0, inizia = '';
  while (p.fase !== 'fine') {
    assert(++giri < 500, 'partita infinita, seme ' + s); const foto = () => JSON.stringify([p.pedine, [...p.spenti]]), era = foto(), t = performance.now(), a = scegli(p, livelli[p.turno]); assert.equal(foto(), era, 'il computer che pensa non cambia la partita'); tMax = Math.max(tMax, performance.now() - t);
    const passi = p.pedine.map((q, i) => p.passo(i)), ev = p.fai(a); azioni++; if (a.tipo === 'ritira') hype.chiesti++; for (const e of ev) if (e.tipo === 'colpo') colpi[e.nome] = (colpi[e.nome] || 0) + 1;
    for (const e of ev) { if (e.tipo === 'abilita') abil[e.nome] = (abil[e.nome] || 0) + 1; if (e.tipo === 'chiede') reaz.chieste++; if (e.tipo === 'hype') hype[e.perche] += e.n; if (e.tipo === 'ritirato') hype.ritiri++; if (e.tipo === 'azione') hype.azioni++; if (e.tipo === 'reazione') { reaz.fatte++; if (ev.some((x) => x.tipo === 'ko' && x.i === e.j)) reaz.ko++; } }
    for (const e of ev) if (e.tipo === 'mosso') { const passo = passi[e.i]; let costo = 0; danni += e.danno;
      for (let j = 1; j < e.celle.length; j++) { const [r, c] = [Math.floor(e.celle[j - 1] / N), e.celle[j - 1] % N], d = DIREZIONI.find((x) => { const [a1, b1] = vicino(r, c, x); return a1 * N + b1 === e.celle[j]; }); assert(d, 'salto di esagono'); if (!['muovi', 'carica'].includes(e.modo)) continue; const su = p.pianta.lv[Math.floor(e.celle[j] / N)][e.celle[j] % N] - p.pianta.lv[r][c]; assert(su < 2 || p.pianta.scale.get(e.celle[j - 1]) === d, 'salita senza scala'); costo += 1 + Math.max(0, su) + (P0.macerie(Math.floor(e.celle[j] / N), e.celle[j] % N) ? 1 : 0); }
      if (a.tipo === 'muovi') assert(costo <= passo, 'più del Passo'); }
      else if (e.tipo === 'attacco' && e.k === undefined) { const w = p.pedine[e.i], x = (perId[w.id] ||= { danno: 0, ko: 0, subiti: 0, n: 0 }); c.attacchi++; c.danno += e.danno; x.danno += e.danno; x.n++; (perId[p.pedine[e.j].id] ||= { danno: 0, ko: 0, subiti: 0, n: 0 }); if (e.danno) c.colpiti++; if (e.meno.some((y) => y[0] === 'Copertura')) c.dietro++; if (ev.some((y) => y.tipo === 'ko')) { x.ko++; perId[p.pedine[e.j].id].subiti++; } }
      else if (e.tipo === 'copertura') { c.rovinate++; assert(e.resta >= 0 && e.resta < RESISTENZA[e.cosa]); if (!e.resta) c.rotte[e.cosa] = (c.rotte[e.cosa] || 0) + 1; }
      else if (e.tipo === 'ko') c.ko++; else if (e.tipo === 'rientrato') { c.rientri++; assert.equal(p.pedine[e.i].integrita, p.pedine[e.i].massimo); }
      else if (e.tipo === 'spinto') { c.spinti++; c.caduti += e.danno; for (let j = 1; j < e.celle.length; j++) assert.equal(distanza(e.celle[j - 1], e.celle[j]), 1); }
      else if (e.tipo === 'nodus') { nodus++; assert(!presi.has(e.k), 'Nodus già spento'); presi.add(e.k); assert(P0.tipi(Math.floor(e.k / N), e.k % N).includes('nodus') && e.vis <= 1); }
      else if (e.tipo === 'round') { presi.clear(); assert(p.pedine.every((q) => q.r >= 0 && !q.ko), 'tutti in campo a inizio round'); assert.notEqual(e.sq, inizia || p.primoSchiera, 'chi comincia si alterna'); inizia = e.sq; }
    const su = p.pedine.filter((q) => q.r >= 0); if (!p.reazione) assert.equal(new Set(su.map((q) => q.r * N + q.c)).size, su.length, 'due campioni nello stesso esagono'); // in sospeso può essere sopra un alleato
    assert(p.pedine.every((q) => q.doppione < 0 || (q.r >= 0 && p.chi(Math.floor(q.doppione / N), q.doppione % N) < 0)) || p.reazione, 'doppione occupato'); assert(p.aree.every((a) => p.pedine[a.i].r >= 0)); if (p.fase !== 'ritiro') assert.equal(p.fase === 'reazione', !!p.reazione); assert.equal(p.fase === 'ritiro', !!p.sospeso); for (const sq of 'AB') { const h = p.squadre[sq].hype; assert(h >= 0 && h <= 10); }
    assert(su.every((q) => !p.pianta.bloccato(q.r, q.c) && q.integrita > 0 && q.energia <= q.vis));
  }
  assert.equal(p.round <= 5, true); round[p.round]++; conta[p.vince || 'pari']++; punti += p.squadre.A.punti + p.squadre.B.punti; hype.resta += p.squadre.A.hype + p.squadre.B.hype;
}
console.log(`${quante} partite finite, ${azioni} azioni valide; vince A ${conta.A}, B ${conta.B}, pari ${conta.pari}; punti in tutto a partita ${(punti / quante).toFixed(1)}; danni da caduta ${danni}; scelta più lenta ${tMax.toFixed(0)} ms`);
const m = (x) => (x / quante).toFixed(1); console.log(`a partita: attacchi ${m(c.attacchi)} (${Math.round(c.colpiti / c.attacchi * 100)}% a segno), danni ${m(c.danno)}, K.O. ${m(c.ko)}, rientri ${m(c.rientri)}; dietro copertura ${m(c.dietro)}, coperture rovinate ${m(c.rovinate)}, rotte ${JSON.stringify(c.rotte)}; spinti ${m(c.spinti)}, danni da spinta ${c.caduti}; Nodus assorbiti ${m(nodus)}; finite al round ${round.slice(1).join('/')}`);
console.log(`Reazioni a partita: possibili ${m(reaz.chieste)}, fatte ${m(reaz.fatte)}, con K.O. ${m(reaz.ko)}. Abilità a partita: ${Object.entries(abil).map(([k, x]) => `${k} ${m(x)}`).join(', ')}`);
console.log(`Hype a partita, le due squadre insieme: guadagnato con critici ${m(hype.critico)}, dall'alto ${m(hype.alto)}, K.O. ${m(hype.ko)}, coperture ${m(hype.copertura)}; ritiri proposti ${m(hype.chiesti)}, fatti ${m(hype.ritiri)}; azioni in più ${m(hype.azioni)}; avanzato alla fine ${m(hype.resta)}`);
console.log(`Colpi di scena in ${quante} partite: ${Object.values(SPONSOR).map((x) => `${x.nome} ${colpi[x.colpo] || 0}`).join(', ')}`);
console.table(Object.fromEntries(Object.entries(perId).map(([k, x]) => [k, { attacchi: +m(x.n), danni: +m(x.danno), 'K.O. fatti': +(x.ko / quante).toFixed(2), 'K.O. subiti': +(x.subiti / quante).toFixed(2) }])));
