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
// circondato: con la bandiera e almeno 2 avversari accanto, a 1 livello di differenza al massimo. Non vale senza bandiera, con 1 solo avversario o con gli alleati
const giro = { 4: [7, 7], 1: [7, 6], 2: [7, 8], 0: [2, 7] }, porta = (x, i = 4) => { B(x).k = -1; B(x).chi = i; return x; }, attiva = (x, i) => { x.fai({ tipo: 'attiva', i }); return x; }; // 4: Nerine, Passo 4
p = crea(giro, { sq: 'B' }); assert(!p.circondato(4)); assert.equal(p.passo(4), 4); assert.equal(p.tiro(2, 4).difesa, 1); porta(p); assert(p.circondato(4)); assert.equal(p.passo(4), 1); assert.equal(p.tiro(2, 4).difesa, 1, 'la difesa non cambia'); assert(!p.circondato(4, h(9, 9)));
p = porta(crea({ ...giro, 1: [7, 3] }, {})); assert(!p.circondato(4)); assert.equal(p.passo(4), 3); p = porta(crea({ ...giro, 1: [7, 3], 5: [7, 6], 6: [6, 7] }, {})); assert(!p.circondato(4), 'gli alleati non contano');
for (const [l, si] of [['1', true], ['2', false]]) { p = porta(crea({ ...giro, 1: [6, 7] }, { righe: { 6: l.repeat(16) } })); assert.equal(p.circondato(4), si, 'altezza ' + l); } p = crea(giro, {}); assert(!p.circondato(-1) && !p.porta(-1) && !p.stretto(-1));
// il tiro: un dado per punto di Passo, un successo per avversario; le probabilità dette all'utente
for (const [i, due, tre] of [[1, 50, 13], [4, 69, 31], [2, 81, 50], [5, 89, 66]]) for (const [n, x] of [[2, due], [3, tre]]) { const sq = S.A.length > i ? 'A' : 'B', altri = sq === 'A' ? [4, 5, 6, 7] : [0, 1, 2, 3], y = porta(crea({ [i]: [7, 7], ...Object.fromEntries(altri.slice(0, n).map((j, z) => [j, [[7, 6], [7, 8], [8, 7]][z]])) }, {}), i), t = y.tiroSgancio(i); assert.deepEqual([t.dadi, t.serve, Math.round(t.riesce * 100)], [y.pedine[i].passo, n, x]); }
// riuscito: si muove di 1 esagono con la stessa azione, poi niente altro tiro e Passo 1 fino a fine attivazione, anche quando non è più circondato
p = attiva(porta(crea(giro, { sq: 'B', dadi: [4, 6, 1, 1] })), 4); p.pedine[0].fatto = p.pedine[1].fatto = p.pedine[2].fatto = true; assert([...p.arrivi(4, 1).values()].every((v) => v.passi === 1)); ev = muovi(p, 8, 7); assert.equal(tipi(ev), 'sgancio mosso'); assert.deepEqual([ev[0].riuscito, ev[0].serve, ev[0].dadi, p.azioni, p.cella(4)], [true, 2, [4, 6, 1, 1], 2, h(8, 7)]); ev = muovi(p, 9, 7); assert.equal(tipi(ev), 'mosso'); assert(!p.circondato(4)); assert.equal(p.passo(4), 1); muovi(p, 10, 7); assert.equal(p.attiva, -1); assert.equal(p.passo(4), 3);
// fallito: resta lì, perde l'azione e può riprovare, passarla o colpire; al terzo fallimento l'attivazione finisce
p = attiva(porta(crea(giro, { sq: 'B', dadi: [1, 2, 3, 6] })), 4); ev = muovi(p, 8, 7); assert.equal(tipi(ev), 'sgancio'); assert.deepEqual([ev[0].riuscito, p.azioni, p.cella(4), p.mosso, B(p).chi], [false, 2, h(7, 7), false, 4]); assert(p.bersagli(4).size); muovi(p, 8, 7); ev = muovi(p, 8, 7); assert.equal(tipi(ev), 'sgancio turno'); assert.equal(p.attiva, -1);
// la bandiera a un alleato: libero dal malus. Un avversario mandato via: non serve più il tiro
p = attiva(porta(crea({ ...giro, 5: [9, 7] }, { sq: 'B' })), 4); p.fai({ tipo: 'passa', j: 5 }); assert.equal(p.passo(4), 4); assert(!p.stretto(4)); p = attiva(porta(crea(giro, { sq: 'B' })), 4); [p.pedine[2].r, p.pedine[2].c] = [12, 12]; p.pedine[1].fatto = true; assert.equal(tipi(muovi(p, 8, 7)), 'mosso');
// anche le abilità di movimento: 1 esagono e lo stesso tiro; se fallisce restano Vis e abilità
p = attiva(porta(crea({ 2: [7, 7], 4: [7, 6], 5: [7, 8] }, { dadi: [1, 1, 1, 1, 1] }), 2), 2); assert([...p.opzioni(2, 'base').scelte.values()].every((v) => v.celle.length === 2)); ev = p.fai({ tipo: 'abilita', quale: 'base', k: h(8, 7) }); assert.equal(tipi(ev), 'sgancio'); assert(!p.opzioni(2, 'base').no); assert.equal(p.azioni, 2);
p = attiva(porta(crea({ 1: [7, 7], 4: [7, 6], 5: [7, 8] }, { dadi: [1, 1, 1] }), 1), 1); const vis = p.pedine[1].energia; ev = p.fai({ tipo: 'abilita', quale: 'tecno', k: p.cella(4) }); assert.equal(tipi(ev), 'sgancio'); assert.deepEqual([p.pedine[1].energia, p.attacchi, p.azioni], [vis, 0, 2]);
// il minimo è sempre 1 esagono, anche se è acqua, macerie o un gradino; da Radicato no
for (const r of [0, 1]) { p = porta(crea(giro, { sq: 'B', righe: { 7: '0'.repeat(16), 8: '1'.repeat(16) } })); p.pedine[4].radicato = r; assert.equal(p.arrivi(4, 1).has(h(8, 7)), !r); assert.equal(p.passo(4), 1); }
// il passo gratis di Ren non è una scappatoia; Riavvolgi sì, ma lascia lì la bandiera
p = attiva(porta(crea({ 5: [7, 7], 1: [7, 6], 2: [7, 8] }, { sq: 'B' }), 5), 5); assert.equal(p.passiGratis(5).length, 0); p.usate.sgancio = true; assert(p.passiGratis(5).length > 0);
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
