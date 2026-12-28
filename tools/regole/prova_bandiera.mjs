// Prova il ruba bandiera del Mercato dei Canali: situazioni preparate una per una, poi partite intere tra computer con un controllo a ogni azione.
// Uso: node tools/regole/prova_bandiera.mjs [quante partite, 40]
import assert from 'node:assert/strict'; import { createRequire } from 'node:module';
import { Pianta, N, distanza } from '../../src/regole/pianta.js'; import { Partita, BANDIERA, ROUND } from '../../src/regole/partita.js'; import { scegli, LIVELLI } from '../../src/regole/computer.js'; import { casseValide } from '../../src/regole/sponsor.js';
const { generaArena, casuale, SALTO } = createRequire(import.meta.url)('../../src/arene/generatore.js'), h = (r, c) => r * N + c, tipi = (ev) => ev.map((e) => (e.tipo === 'bandiera' ? e.cosa : e.tipo)).join(' ');
const S = { A: ['riavvolgitore', 'mastodonte', 'lupo-rovente', 'vedova-di-seta'], B: ['serra-viva', 'controcorrente', 'lanterna-palude', 'campana-di-schiuma'] }; // 0–3 blu, 4–7 rossi
const casa = (sq, r) => Array.from({ length: 6 }, (_, c) => ({ tipo: 'schieramento', squadra: sq, r, c: c + 5 })), base = [...casa('A', 0), ...casa('B', 15), { tipo: 'bandiera', r: 7, c: 7 }, { tipo: 'bandiera', r: 8, c: 8 }];
const crea = (posti, { dadi = [], sq = 'A', attiva, k = h(7, 7), righe = {}, altro = [] } = {}) => {
  let i = 0; const p = new Partita(new Pianta({ livelli: Array.from({ length: 16 }, (_, r) => righe[r] || '0'.repeat(16)), terreno: [], oggetti: [...base, ...altro] }), S, () => (i < dadi.length ? (dadi[i++] - 0.5) / 6 : 0.01)); i = 0;
  p.pedine.forEach((q, j) => { [q.r, q.c] = posti[j] || [12, j * 2]; }); Object.assign(p, { fase: 'attivazioni', round: 1, turno: sq }); p.bandiere[0].k = k; if (attiva !== undefined) p.fai({ tipo: 'attiva', i: attiva }); return p;
};
const B = (p) => p.bandiere[0], muovi = (p, r, c) => p.fai({ tipo: 'muovi', r, c });
// raccogliere: solo dal suo esagono, 1 azione; poi Passo −1, anche per le abilità di movimento e insieme a Radicato, mai sotto 1
let p = crea({ 2: [7, 5] }, { attiva: 2 }), ev; assert.throws(() => p.fai({ tipo: 'raccogli' }), /non c'è/); muovi(p, 7, 7); ev = p.fai({ tipo: 'raccogli' }); assert.equal(tipi(ev), 'presa'); assert.deepEqual([p.azioni, B(p).k, B(p).chi, p.passo(2), p.passiAbilita(2, 3)], [1, -1, 2, 4, 2]);
p.pedine[2].radicato = 1; assert.equal(p.passo(2), 2); assert.equal(p.passiAbilita(2, 3), 1); assert.throws(() => p.fai({ tipo: 'raccogli' }), /non c'è/); assert.throws(() => p.fai({ tipo: 'passa', j: 1 }), /alleato/);
// senza azioni non si raccoglie; fermarsi sopra non basta
p = crea({ 2: [7, 7] }, { attiva: 2 }); p.azioni = 0; assert.throws(() => p.fai({ tipo: 'raccogli' }), /azione/); assert.equal(B(p).k, h(7, 7));
// consegna: subito, senza azioni, solo a casa propria; la bandiera sparisce fino al round dopo
p = crea({ 2: [4, 7] }, { attiva: 2 }); B(p).k = -1; B(p).chi = 2; ev = muovi(p, 0, 7); assert.equal(tipi(ev), 'mosso consegnata'); assert.deepEqual([p.squadre.A.punti, B(p).k, B(p).chi, p.azioni, p.passo(2)], [BANDIERA.punti, -1, -1, 2, 5]);
p = crea({ 5: [3, 7] }, { attiva: 5, sq: 'B' }); B(p).k = -1; B(p).chi = 5; ev = muovi(p, 0, 7); assert.equal(tipi(ev), 'mosso', 'a casa degli altri non vale'); assert.equal(p.squadre.B.punti, 0);
// raccolta da terra dentro il proprio schieramento: vale subito
p = crea({ 2: [0, 7] }, { attiva: 2, k: h(0, 7) }); assert.equal(tipi(p.fai({ tipo: 'raccogli' })), 'presa consegnata');
// K.O.: cade dove si trovava, chiunque la può prendere
p = crea({ 2: [7, 5], 4: [7, 7] }, { attiva: 2, dadi: [6, 6, 6, 1] }); B(p).k = -1; B(p).chi = 4; p.pedine[4].integrita = 1; muovi(p, 7, 6); ev = p.fai({ tipo: 'attacca', j: 4 }); assert(tipi(ev).includes('ko cade')); assert.deepEqual([B(p).k, B(p).chi, p.squadre.A.punti], [h(7, 7), -1, 1]); muovi(p, 7, 7);
// spinta e trazione: la bandiera va con chi la porta
p = crea({ 3: [7, 3], 4: [7, 7] }, { attiva: 3, dadi: [6, 1, 1, 1] }); B(p).k = -1; B(p).chi = 4; p.fai({ tipo: 'attacca', j: 4 }); assert.deepEqual([B(p).chi, p.cella(4)], [4, h(7, 5)]);
// circondato: con la bandiera e almeno 2 avversari accanto, 1 dado di difesa in meno contro ogni attacco, anche da lontano; mai sotto 0. Non vale senza bandiera, con 1 solo avversario, con gli alleati, o a 2 livelli di differenza
const giro = { 4: [7, 7], 1: [7, 6], 2: [7, 8], 0: [2, 7] }, porta = (x) => { B(x).k = -1; B(x).chi = 4; return x; }, difesa = (x, i, j = 4) => x.tiro(i, j).difesa, G = 1; // 4: Nerine, Guardia 1
p = crea(giro, { attiva: 2 }); assert(!p.circondato(4)); assert.equal(difesa(p, 2), G); porta(p); assert(p.circondato(4)); for (const i of [0, 1, 2]) { const t = p.tiro(i, 4); assert.equal(t.difesa, G - BANDIERA.difesa); assert(t.meno.some((x) => x[0] === 'Circondato con la bandiera')); } p.pedine[4].inGuardia = true; assert.equal(difesa(p, 2), G); p.pedine[4].guardia = 0; p.pedine[4].inGuardia = false; assert.equal(difesa(p, 2), 0);
p = porta(crea({ ...giro, 1: [7, 3] }, { attiva: 2 })); assert(!p.circondato(4)); assert.equal(difesa(p, 2), G); assert(!p.circondato(4, h(9, 9)));
p = porta(crea({ ...giro, 1: [7, 3], 5: [7, 6], 6: [6, 7] }, { attiva: 2 })); assert(!p.circondato(4), 'gli alleati non contano');
for (const [l, si] of [['1', true], ['2', false]]) { p = porta(crea({ ...giro, 1: [6, 7] }, { attiva: 2, righe: { 6: l.repeat(16) } })); assert.equal(p.circondato(4), si, 'altezza ' + l); }
p = crea(giro, { attiva: 2 }); assert(!p.circondato(-1) && !p.porta(-1));
// con la bandiera a terra, o in mano a un altro, le abilità di movimento restano intere
p = crea({ 5: [7, 5], 2: [12, 4] }, {}); assert.deepEqual([p.passiAbilita(5, 4), p.passiAbilita(2, 3)], [4, 3]); porta(p); assert.deepEqual([p.passiAbilita(5, 4), p.passiAbilita(4, 3), p.passiAbilita(5, 4, 4)], [4, 2, 3]);
// passare: 1 azione, alleato in vista entro 3 esagoni, non un nemico, non troppo lontano, non dietro un maxischermo; a un alleato già a casa vale subito
p = crea({ 2: [7, 5], 1: [7, 8], 0: [7, 9], 4: [7, 4] }, { attiva: 2 }); B(p).k = -1; B(p).chi = 2; assert.deepEqual(p.puoPassare().a, [1]); for (const j of [0, 4, 2]) assert.throws(() => p.fai({ tipo: 'passa', j }), /alleato/); ev = p.fai({ tipo: 'passa', j: 1 }); assert.deepEqual([tipi(ev), B(p).chi, p.azioni, p.passo(1), p.passo(2)], ['passata', 1, 2, 2, 5]);
p = crea({ 2: [7, 5], 1: [7, 8] }, { attiva: 2, altro: [{ tipo: 'maxischermo', r: 7, c: 7 }] }); B(p).k = -1; B(p).chi = 2; assert(p.puoPassare().no);
p = crea({ 2: [3, 7], 1: [0, 7] }, { attiva: 2 }); B(p).k = -1; B(p).chi = 2; assert.equal(tipi(p.fai({ tipo: 'passa', j: 1 })), 'passata consegnata');
// Riavvolgi e lo scambio con il doppione la lasciano dov'era
p = crea({ 0: [7, 5] }, { attiva: 0 }); muovi(p, 7, 7); p.fai({ tipo: 'raccogli' }); ev = p.fai({ tipo: 'abilita', quale: 'tecno', k: h(7, 5) }); assert(tipi(ev).includes('cade salta')); assert.deepEqual([B(p).k, p.cella(0)], [h(7, 7), h(7, 5)]);
p = crea({ 3: [7, 7], 2: [7, 9], 5: [7, 5] }, { attiva: 5, sq: 'B' }); B(p).k = -1; B(p).chi = 3; p.pedine[3].doppione = h(5, 7); muovi(p, 7, 6); ev = p.fai({ tipo: 'attacca', j: 3 }); assert(/cade scambio/.test(tipi(ev))); assert.deepEqual([B(p).k, p.cella(3)], [h(7, 7), h(5, 7)]);
// niente coperture nuove sulla bandiera a terra né dove compare
p = crea({ 7: [8, 6], 4: [6, 7] }, { attiva: 7, sq: 'B', k: h(9, 7) }); const s = p.opzioni(7, 'base').scelte; for (const k of [h(9, 7), h(7, 7), h(8, 8)]) { assert(!s.has(k)); assert(!casseValide(p, [k])); } assert(s.has(h(9, 6)));
// a inizio round compare dalla parte di chi comincia; se è a terra o in mano a qualcuno resta dov'è
for (const [round, k] of [[1, null], [2, null], [1, h(9, 9)]]) { p = crea({}, {}); p.round = round; B(p).k = k ?? -1; p.pedine.forEach((q) => { q.fatto = true; }); p.pedine[0].fatto = false; p.fai({ tipo: 'attiva', i: 0 }); ev = p.fai({ tipo: 'fine' }); assert.equal(p.round, round + 1); assert.equal(B(p).k, k ?? (p.turno === 'A' ? h(7, 7) : h(8, 8))); assert.equal(tipi(ev).includes('compare'), k === null); }
// 15 punti con una consegna chiudono la partita
p = crea({ 2: [4, 7] }, { attiva: 2 }); B(p).k = -1; B(p).chi = 2; p.squadre.A.punti = 13; ev = muovi(p, 0, 7); assert.deepEqual([p.fase, p.vince, p.attiva], ['fine', 'A', -1]);
// partite intere, con i tre livelli del computer
// lampo: presa dalla piazza e consegnata partendo da casa, nella stessa attivazione. Una bandiera già caduta vicino a casa invece si può riportare, con la terza azione dell'Hype (circa 2 partite su 100)
const tante = +(process.argv[2] || 40), t = { prese: 0, consegne: 0, passate: 0, cadute: 0, lampo: 0 }; let azioni = 0;
for (let n = 1; n <= tante; n++) {
  const caso = casuale(n), p = new Partita(new Pianta(generaArena(SALTO + n)), null, caso), l = Object.keys(LIVELLI), conto = { A: 0, B: 0 }, primaPresa = new Map(), piazza = p.pianta.mappa.oggetti.filter((o) => o.tipo === 'bandiera').map((o) => h(o.r, o.c)); assert(piazza.length); assert.equal(p.bandiere.length, 1); assert.equal(Object.keys(p.zone).length, 0);
  while (p.fase !== 'fine') {
    const attiva = p.attiva, da = p.inizio, a = scegli(p, l[(n + (p.turno === 'A' ? 0 : 1)) % 3]); for (const e of p.fai(a)) {
      if (e.tipo === 'ko') conto[e.sq] += e.punti; if (e.tipo !== 'bandiera') continue; if (e.cosa === 'presa') { t.prese++; if (piazza.includes(e.k)) primaPresa.set(e.i, [p.round, da]); else primaPresa.delete(e.i); } if (e.cosa === 'passata') t.passate++; if (e.cosa === 'cade') t.cadute++;
      if (e.cosa === 'consegnata') { t.consegne++; conto[e.sq] += BANDIERA.punti; assert(p.posti[e.sq].includes(e.k)); const x = primaPresa.get(e.i); if (x && x[0] === p.round && attiva === e.i && p.posti[e.sq].includes(x[1])) t.lampo++; }
    }
    azioni++; const b = p.bandiere[0]; assert(!(b.k >= 0 && b.chi >= 0), 'in due posti'); if (b.chi >= 0) { const q = p.pedine[b.chi]; assert(q.r >= 0 && !q.ko, 'la porta chi non è in campo'); } if (b.k >= 0) assert(!p.pianta.bloccato(Math.floor(b.k / N), b.k % N), 'sotto una copertura');
    if (p.fase === 'attivazioni' && p.round <= ROUND) assert.deepEqual([p.squadre.A.punti, p.squadre.B.punti], [conto.A, conto.B], 'i punti sono K.O. e consegne');
  }
}
assert.equal(t.lampo, 0, 'partendo da casa nessuno la prende dalla piazza e la riporta nella stessa attivazione');
console.log(`Ruba bandiera: situazioni a posto, ${tante} partite e ${azioni} azioni senza errori. A partita: ${Object.entries(t).map(([k, v]) => `${k} ${(v / tante).toFixed(2)}`).join(', ')}`);
