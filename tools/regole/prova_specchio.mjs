// Gli errori trovati nei controlli del 29 dicembre 2026 e del 1 gennaio 2027, uno per uno: ognuno ha qui il caso che lo riproduce, così non torna.
// Uso: node tools/regole/prova_specchio.mjs [CARTELLA di un'altra copia del gioco, per vedere quali casi fallivano lì]
import fs from 'node:fs'; import assert from 'node:assert/strict'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const B = process.argv[2] ? pathToFileURL(path.resolve(process.argv[2]) + '/') : new URL('../../', import.meta.url), porta = (f) => import(new URL('src/' + f, B));
Object.defineProperty(globalThis, 'navigator', { value: { language: 'it' }, configurable: true }); // i testi in italiano, qualunque sia la lingua del computer
const { Pianta, N } = await porta('regole/pianta.js'), { Partita } = await porta('regole/partita.js'), { casseValide, postiCasse } = await porta('regole/sponsor.js'), { pianifica, scegli } = await porta('regole/computer.js'), { pagella } = await porta('regole/pagella.js'), { consiglia } = await porta('motore/consiglio.js'), { Registro } = await porta('regole/registro.js');
const h = (r, c) => r * N + c, m = (tipo, r, c, x = {}) => ({ tipo, r, c, ...x }), vuota = (righe = {}, oggetti = [], x = {}) => ({ livelli: Array.from({ length: 16 }, (_, r) => righe[r] || '0'.repeat(16)), terreno: [], oggetti, ...x }), torre = (r, c, alto = 3) => ({ [r]: '0'.repeat(c) + alto + '0'.repeat(15 - c) });
// A: 0-3, B: 4-7. Chi non ha un posto sta in fondo, lontano
const crea = (A, B, posti, { mappa = vuota(), sq = 'A', dadi = [] } = {}) => { let i = 0; const p = new Partita(new Pianta(mappa), { A, B }, () => (i < dadi.length ? (dadi[i++] - 0.5) / 6 : 0.01)); p.pedine.forEach((q, j) => { [q.r, q.c] = posti[j] || [15, j * 2]; }); i = 0; return Object.assign(p, { fase: 'attivazioni', round: 1, turno: sq }); };
const R9 = 'riavvolgitore', OK = 'mastodonte', IL = 'lanterna-palude', TH = 'campana-di-schiuma', YS = 'occhio-cremisi', TI = 'crisalide', LE = 'cicala', DU = 'scia-dolce', VE = 'vedova-di-seta', NE = 'serra-viva', RE = 'controcorrente', VA = 'lupo-rovente';
const motivi = (l) => l.map(([x]) => x), attiva = (p, i) => { p.turno = p.pedine[i].sq; p.fai({ tipo: 'attiva', i }); return p; };
const casi = {
  'Fucile a bobina: un nemico ai piedi della torre non lo blocca, uno a 1 livello sì'() {
    let p = crea([R9, OK, IL, VE], [RE, TH, NE, DU], { 0: [5, 5], 4: [5, 6], 5: [5, 9] }, { mappa: vuota(torre(5, 5)) }); assert.equal(p.tiro(0, 5, false).arma?.nome, 'Fucile a bobina'); assert.equal(p.tiro(0, 4, false).arma?.nome, 'Fucile a bobina'); assert(p.tiro(4, 0).no);
    p = crea([R9, OK, IL, VE], [RE, TH, NE, DU], { 0: [5, 5], 4: [5, 6], 5: [5, 9] }, { mappa: vuota(torre(5, 5, 1)) }); assert(p.tiro(0, 5, false).no); assert.equal(p.tiro(0, 4, false).arma.nome, 'Calcio del fucile');
  },
  'Accerchiato e Solista: chi sta 2 o più livelli sopra o sotto il bersaglio non conta'() {
    for (const [alto, acc, solo] of [[1, true, false], [2, false, true], [3, false, true]]) {
      const p = crea([LE, OK, IL, VE], [RE, TH, NE, DU], { 0: [5, 5], 1: [5, 7], 4: [5, 6] }, { mappa: vuota(torre(5, 7, alto)) }), l = motivi(p.tiro(0, 4).piu); assert.deepEqual([l.includes('Accerchiato'), l.includes('Solista')], [acc, solo], `${alto} livelli`);
    }
  },
  'Muro di zanne: protegge solo chi è a 1 livello al massimo da Okoro'() {
    for (const [alto, si] of [[0, true], [1, true], [2, false], [3, false]]) { const p = crea([YS, R9, IL, VE], [OK, TH, NE, DU], { 0: [5, 1], 4: [5, 7], 5: [5, 6] }, { mappa: vuota(torre(5, 7, alto)) }); p.pedine[4].muro = true; assert.equal(motivi(p.tiro(0, 5).meno).includes('Muro di zanne'), si, `${alto} livelli`); }
  },
  'Gel curativo: cura e ripara solo a 1 livello al massimo, e sé stessa sempre'() {
    for (const [alto, si] of [[1, true], [2, false], [3, false]]) {
      const p = crea([IL, R9, OK, VE], [RE, TH, NE, DU], { 0: [5, 5], 1: [5, 6] }, { mappa: vuota(torre(5, 5, alto), [m('cassa', 5, 4)]) }); p.pedine[0].integrita = p.pedine[1].integrita = 3; p.pianta.colpisci(h(5, 4), 1); attiva(p, 0); const l = p.opzioni(0, 'base').scelte;
      assert.deepEqual([l.has(h(5, 5)), l.has(h(5, 6)), l.has(h(5, 4))], [true, si, si], `${alto} livelli`);
    }
    const p = crea([IL, R9, OK, VE], [RE, TH, NE, DU], { 0: [5, 5] }); p.pianta.aggiungi(h(5, 6), 'schiuma', 5); p.pianta.colpisci(h(5, 6), 1); attiva(p, 0); assert(p.opzioni(0, 'base').scelte.has(h(5, 6)), 'il blocco di schiuma accanto si ripara');
  },
  'Schiuma ignifuga: spegne anche Zampe a terra e Contrappunto; la Guardia resta'() {
    const p = crea([TI, LE, IL, VE], [TH, RE, NE, DU], { 0: [5, 5], 1: [5, 6], 4: [5, 8] }, { sq: 'B' }); p.pedine[0].zampe = true; Object.assign(p.pedine[1], { contrappunto: true, inGuardia: true }); p.pedine[4].energia = 2; attiva(p, 4);
    const ev = p.fai({ tipo: 'abilita', quale: 'tecno', k: h(5, 5) }); assert.deepEqual([p.pedine[0].zampe, p.pedine[1].contrappunto, p.pedine[1].inGuardia], [false, false, true]); assert.deepEqual(ev.filter((e) => e.tipo === 'spento').map((e) => e.cosa).sort(), ['contrappunto', 'zampe']);
    const q = crea([TH, TI, LE, VE], [OK, RE, NE, DU], { 0: [5, 8], 1: [5, 5], 2: [5, 6] }); q.pedine[1].zampe = q.pedine[2].contrappunto = true; q.pedine[0].energia = 2; attiva(q, 0); q.fai({ tipo: 'abilita', quale: 'tecno', k: h(5, 5) }); assert(q.pedine[1].zampe && q.pedine[2].contrappunto, 'ai propri compagni no');
  },
  'Rifrazione: il vapore conta anche tra Ysolde e la piega, e una volta sola'() {
    const con = (celle) => { const p = crea([YS, R9, IL, VE], [OK, DU, NE, RE], { 0: [5, 1], 4: [5, 6] }); if (celle.length) p.aree.push({ tipo: 'vapore', i: 5, k: celle[0], celle }); attiva(p, 0); return p.opzioni(0, 'base').scelte.get(h(5, 6)).t; };
    assert.equal(con([]).attacco, 3); assert.equal(con([h(5, 1)]).attacco, 2, 'Ysolde nel vapore'); assert.equal(con([h(5, 6)]).attacco, 2, 'bersaglio nel vapore, anche se piega proprio accanto a lui'); const t = con([h(5, 1), h(5, 6)]); assert.deepEqual([t.attacco, motivi(t.piu).filter((x) => x === 'Vapore').length], [2, 1]);
    assert.equal(con([h(5, 3)]).attacco, 3, 'se la strada dritta è nel vapore, il raggio ci gira intorno');
  },
  'Rifrazione: è un colpo da lontano, il Muro di zanne vale anche se piega accanto al bersaglio'() {
    const p = crea([YS, R9, IL, VE], [OK, TH, NE, RE], { 0: [5, 1], 4: [5, 7], 5: [5, 6] }); p.pedine[4].muro = true; attiva(p, 0); assert(motivi(p.opzioni(0, 'base').scelte.get(h(5, 6)).t.meno).includes('Muro di zanne'));
  },
  'Casse di Zefirax: siepi e schiuma non contano come strade o muri definitivi'() {
    // torre di 2 esagoni con la scala; un blocco di schiuma su un gradino fa da seconda salita
    const mappa = vuota({ 5: '0000033110000000' }, [m('scala', 5, 4, { verso: 'E' })]), p = crea([OK, VA, IL, VE], [RE, TH, NE, DU], { 4: [5, 1] }, { mappa }); assert(!casseValide(p, [h(5, 5)]), 'in cima alla scala, senza schiuma');
    p.pianta.aggiungi(h(5, 7), 'schiuma', 5); assert(!casseValide(p, [h(5, 5)]), 'con la schiuma'); assert(!postiCasse(p, []).includes(h(5, 5))); p.pianta.togli(h(5, 7));
    p.pianta.aggiungi(h(5, 4), 'siepe', 6); p.pianta.aggiungi(h(5, 7), 'schiuma', 5); assert(!casseValide(p, [h(5, 5)]), 'con la scala chiusa da una siepe');
  },
  'Pagella: le cure della Lanterna vanno a Ilka, quelle dello sponsor a nessuno'() {
    let visti = 0; const senza = [0, 0]; // colte in flagrante: le cure della Lanterna arrivate nella stessa azione di un'altra abilità, e dopo lo sponsor
    for (let s = 1; s <= 150; s++) {
      let z = s * 7919; const caso = () => { z = (z * 16807 + 11) % 2147483647; return z / 2147483647; }, r = new Registro({ arena: 0, mappa: () => SERATA, caso, squadre: { A: [IL, OK, VA, RE], B: [NE, TH, LE, DU] } }), p = r.partita, cure = Array(8).fill(0); let azione = null, dentro = false;
      const cura = p._cura.bind(p), chiudi = p._chiudi.bind(p); p._chiudi = (ev) => { dentro = true; try { return chiudi(ev); } finally { dentro = false; } };
      p._cura = (i, n, ...x) => { const fatta = cura(i, n, ...x), da = dentro ? 0 : azione.tipo === 'colpo' ? -1 : azione.chi; if (da >= 0) cure[da] += fatta; if (dentro && fatta) { visti++; if (azione.tipo === 'abilita' && azione.chi) senza[0]++; if (azione.tipo === 'colpo') senza[1]++; } return fatta; };
      while (p.fase !== 'fine') { const a = scegli(p, 'difficile'); azione = { tipo: a.tipo, chi: p.attiva }; r.fai(a); } // l'unica Lanterna è quella di Ilka, il campione 0
      assert.deepEqual(pagella(JSON.parse(JSON.stringify(r.salvata())), () => SERATA).campioni.map((x) => x.cure), cure, `seme ${s}`);
    } assert(visti > 20 && senza[0] + senza[1] > 0, `troppo pochi casi: ${visti}, ${senza}`);
  },
  'Computer: dopo un\'abilità di movimento non conta di rifarla, né la Vis già spesa'() {
    // Ren con 2 Vis: un Nodus in cima a una torre raggiungibile solo con il Salto; da lì non può contare su un secondo Salto
    const p = crea([RE, OK, IL, VE], [TH, R9, NE, DU], { 0: [5, 5] }, { mappa: vuota({}, [m('nodus', 5, 7)]) }); p.pedine[0].energia = 2; attiva(p, 0); const viste = [], vera = p.opzioni.bind(p); p.opzioni = (i, quale) => { if (i === 0 && p.pedine[0].r === 5 && p.pedine[0].c === 7) viste.push([quale, p.pedine[0].energia]); return vera(i, quale); };
    pianifica(p, 0); assert(viste.some(([x]) => x === 'base') && viste.some(([x]) => x === 'tecno')); const dopoSalto = viste.filter(([, e]) => e === 2); assert(dopoSalto.length, 'dopo il Salto la Vis resta com\'era'); assert(!dopoSalto.some(([x]) => x === 'tecno'), 'dopo il Salto prova un altro Salto'); // 3 Vis, 2 per il Salto, 1 dal Nodus assert.deepEqual([p.pedine[0].energia, Object.keys(p.usate).length], [3, 0], 'la partita non cambia');
  },
  'Consiglio: la propria Schiuma ignifuga non «spegne» quella avversaria, e il vapore conta dove si trova davvero'() {
    const T2 = [TH, OK, IL, VE], dice = (aree) => { const p = crea(T2, [DU, R9, NE, RE], { 0: [5, 5], 4: [5, 8] }); p.aree.push(...aree); p.pedine[0].energia = 2; attiva(p, 0); const vera = p.opzioni(0, 'tecno').scelte; assert(vera.has(h(5, 8))); return MOTIVI(p, 0, { tipo: 'abilita', quale: 'tecno', k: h(5, 8) }); };
    assert(dice([{ tipo: 'vapore', i: 4, k: h(5, 14), celle: [h(5, 8)] }]).some((x) => /spegne un'area/.test(x)), 'vapore dentro, partenza fuori'); assert(!dice([{ tipo: 'vapore', i: 4, k: h(5, 8), celle: [h(5, 14)] }]).some((x) => /spegne un'area/.test(x)), 'partenza dentro, vapore fuori'); assert(!dice([{ tipo: 'ignifuga', i: 4, k: h(5, 8), celle: [h(5, 8)] }]).some((x) => /spegne un'area/.test(x)), 'ignifuga');
  },
  'Consiglio: al Mercato la torre è un\'altana, non un\'insegna'() {
    for (const [luogo, parola] of [['mercato-dei-canali', /altana/], ['studio-zenit', /insegna/]]) {
      const p = new Partita(new Pianta({ ...SERATA, luogo }), { A: [R9, OK, IL, VE], B: [RE, TH, NE, DU] }, () => 0.3); p.fai({ tipo: 'sponsor', id: 'tutelior' }); p.fai({ tipo: 'sponsor', id: 'zefirax' }); let visto = false; while (p.fase === 'schieramento') { const c = consiglia(p); if (p.pedine[c.a.i].ruolo === 'Cecchino') { assert.match(c.motivi[0], parola); visto = true; } p.fai(c.a); } assert(visto);
    }
  },
  // ---------- secondo elenco ----------
  'Telecronaca: «due K.O. nella stessa attivazione» solo per chi sta giocando, e anche se il secondo la chiude'() {
    const nomi = Object.keys(LAMA), giro = (lista) => { const c = creaCronista(() => 0), p = { round: 2, attiva: -1, fase: 'attivazioni', pedine: nomi.map((id) => ({ id, nome: LAMA[id] })) }; let fuori = []; for (const [attiva, ev] of lista) { p.attiva = attiva; ev.forEach((e, n) => fuori.push(c.racconta(ev, n, p, { punti: { A: 0, B: 0 }, squadra: () => 'blu' }))); } return fuori.filter(Boolean).filter((x) => /Due K\.O\.|messi giù due/.test(x)).length; };
    const ko = (i, j) => [{ tipo: 'attacco', i, j, danno: 9, critici: 0, A: [6], D: [] }, { tipo: 'ko', i: j, sq: 'A', punti: 1 }], via = (i) => [{ tipo: 'attivato', i }];
    assert.equal(giro([[0, via(0)], [0, ko(0, 4)], [-1, ko(0, 5)]]), 1, 'due di fila, il secondo chiude l\'attivazione'); assert.equal(giro([[4, via(4)], [-1, ko(0, 4)], [0, via(0)], [0, ko(0, 5)]]), 0, 'uno in Reazione e uno nel suo turno'); assert.equal(giro([[0, via(0)], [-1, ko(0, 4)], [5, via(5)], [5, ko(5, 1)]]), 0);
  },
  'Online: l\'impronta cambia con Risonanza, Nodus spenti e punto di ritorno di Riavvolgi'() {
    const p = attiva(crea([R9, OK, IL, VE], [RE, TH, NE, DU], { 0: [5, 5] }), 0), prima = impronta(p); p.pedine[2].risuona = true; assert.notEqual(impronta(p), prima); p.pedine[2].risuona = false; assert.equal(impronta(p), prima); p.spenti.add(3); assert.notEqual(impronta(p), prima); p.spenti.clear(); p.inizio = h(1, 1); assert.notEqual(impronta(p), prima);
  },
  'Online: un numero a caso chiesto fuori da una mossa non sporca il registro'() {
    const niente = () => {}, x = new Incontro({ lato: 'A', invia: niente, mappa: () => SERATA, su: { comincia: niente, mosse: niente, libera: niente, cambia: niente, ferma: niente }, caso: () => 0.4 }); x.crea({}); const casi = x.inizio.casi.length; x.partita.caso(); assert.equal(x.inizio.casi.length, casi); x.gioca([{ tipo: 'prendi', id: x.partita.liberi()[0] }]); const n = x.registro[0].c.length; x.partita.caso(); assert.equal(x.registro[0].c.length, n); x.riprendi(JSON.parse(JSON.stringify(x.salvata()))); assert.equal(x.registro.length, 1);
  },
  async 'Online: un pacchetto rovinato si butta via, quello buono che segue arriva intero'() {
    const G = globalThis, prima = {}; for (const k of ['document', 'addEventListener', 'removeEventListener', 'requestAnimationFrame', 'innerWidth', 'Peer']) prima[k] = G[k]; const canale = () => { const f = {}; return { open: true, metadata: { segno: 'amico' }, on: (k, g) => { f[k] = g; }, send() {}, close() {}, su: (k, d) => f[k]?.(d) }; }; let peer; class Finto { constructor() { peer = this; this.f = {}; } on(k, g) { this.f[k] = g; } destroy() {} }
    Object.assign(G, { document: { hidden: false, addEventListener() {}, removeEventListener() {} }, addEventListener() {}, removeEventListener() {}, requestAnimationFrame() {}, innerWidth: 900, Peer: Finto }); const arrivati = []; const filo = new Filo({ ospite: true, codice: 'ABCDE', segno: 'io', su: { codice() {}, stato() {}, messaggio: (m) => arrivati.push(m), errore() {}, amico() {} } });
    try { await filo.apri(); const c = canale(); peer.f.connection(c); c.su('open'); const manda = (...x) => c.su('data', JSON.stringify(x)), buono = async (che) => { arrivati.length = 0; manda(0, 2, '{"t":'); manda(1, 2, '"ok"}'); await null; await null; assert.deepEqual(arrivati, [{ t: 'ok' }], che); };
      await buono('da solo'); for (const x of [[0, 1, 7], [0, 1, { a: 1 }], [0, 2, 5], [0, 0, 'x'], [0, 1.5, '1'], [0, 999, 'x'], [3, 4, 'x']]) { arrivati.length = 0; manda(...x); await null; await null; assert.deepEqual(arrivati, [], JSON.stringify(x)); if (x[0] === 0) { manda(1, 2, '"ok"}'); await null; await null; assert.deepEqual(arrivati, [], 'un pezzo da solo'); } await buono(`dopo ${JSON.stringify(x)}`); }
      manda(0, 2, '{"t":'); await buono('ricomincia da capo a metà');
    } finally { filo.chiudi(); for (const [k, v] of Object.entries(prima)) if (v === undefined) delete G[k]; else G[k] = v; }
  },
  // ---------- controllo del 1 gennaio 2027 ----------
  'Muta con la bandiera: 1 esagono in meno, come tutte le abilità di movimento; Radicato invece non conta, se ne libera'() {
    const B = (sq, r) => Array.from({ length: 6 }, (_, c) => m('schieramento', r, c + 5, { squadra: sq })), mappa = vuota({}, [...B('A', 0), ...B('B', 15), m('bandiera', 7, 7)]);
    for (const [porta, radicato, max] of [[false, 0, 2], [false, 1, 2], [true, 0, 1], [true, 1, 1]]) { const p = crea([TI, OK, IL, VE], [RE, TH, NE, DU], { 0: [7, 7] }, { mappa }); p.pedine[0].energia = 2; p.pedine[0].radicato = radicato; if (porta) Object.assign(p.bandiere[0], { k: -1, chi: 0 }); attiva(p, 0); assert.equal(Math.max(...[...p.opzioni(0, 'tecno').scelte.values()].map((v) => v.passi)), max, `bandiera ${porta}, Radicato ${radicato}`); }
  },
  'Su un Nodus acceso: dadi, Vis e abilità mostrati prima di attivarsi sono già quelli veri'() {
    const nuova = () => { const p = crea([R9, OK, IL, VE], [RE, TH, NE, DU], { 0: [5, 5], 4: [5, 9] }, { mappa: vuota({}, [m('nodus', 5, 5), m('cassa', 5, 7)]) }); p.pedine[0].energia = 0; p.pedine[2].energia = 0; [p.pedine[2].r, p.pedine[2].c] = [9, 9]; return p; };
    const p = nuova(), prima = p.bersagli(0).get(4), cassa = p.tiroCopertura(0, h(5, 7)); assert.deepEqual([p.pedine[0].energia, p.pedine[0].risuona], [0, false], 'guardare non cambia niente'); p.fai({ tipo: 'attiva', i: 0 }); assert.equal(prima.attacco, p.bersagli(0).get(4).attacco); assert.equal(cassa.attacco, p.tiroCopertura(0, h(5, 7)).attacco); assert(motivi(prima.piu).includes('Risonanza'));
    const q = crea([IL, OK, R9, VE], [RE, TH, NE, DU], { 0: [5, 5] }, { mappa: vuota({}, [m('nodus', 5, 5)]) }); q.pedine[0].energia = 0; assert(!q.opzioni(0, 'tecno').no, 'con la Vis del Nodus può usare la Lanterna'); q.spenti.add(h(5, 5)); assert(q.opzioni(0, 'tecno').no); q.spenti.clear(); q.attiva = 1; assert(q.opzioni(0, 'tecno').no, 'ma solo se si attiva lui');
  },
  'Il vecchio doppione di Vesna sparisce quando si attiva: può andarci anche con Muovi, ma non se la muove un alleato'() {
    const p = crea([VE, 'colosso-innestato', IL, R9], [RE, TH, NE, DU], { 0: [5, 5], 1: [6, 5] }); p.pedine[0].doppione = h(5, 7); assert(p.arrivi(0, 1).has(h(5, 7))); assert(!p.opzioni(1, 'base').scelte.get(h(5, 7))?.con.has(0)); assert(!p.libero(h(5, 7))); attiva(p, 1); assert(!p.arrivi(0, 1, 2, true).has(h(5, 7)));
  },
  'Online: l\'invitato non può muovere i campioni di chi ospita, né mettersi fuori dall\'arena'() {
    const niente = () => {}, risposte = [], x = new Incontro({ lato: 'A', invia: (y) => risposte.push(y), mappa: () => SERATA, su: { comincia: niente, mosse: niente, libera: niente, cambia: niente, ferma: niente }, caso: () => 0.4 }); x.crea({ aCaso: true }); const p = x.partita, finche = (f) => { while (!f()) x.esegui([scegli(p)]); }, chiede = (l) => { risposte.length = 0; x.arrivato({ t: 'chiedo', id: x.inizio.id, n: x.registro.length, l }); x.prossima(); return risposte.at(-1); };
    finche(() => p.fase === 'schieramento' && p.turno === 'B'); const i = p.daFare('B')[0], k = p.posti.B.find((y) => p.libero(y)); assert.equal(chiede([{ tipo: 'schiera', i, r: Math.floor(k / N) - 1, c: k % N + N }]).t, 'no'); assert.equal(p.pedine[i].r, -1); assert.throws(() => p.fai({ tipo: 'schiera', i, r: Math.floor(k / N) - 1, c: k % N + N }), /fuori/);
    finche(() => p.fase === 'attivazioni' && p.turno === 'B' && p.attiva < 0); const mio = p.daFare('B')[0], suo = p.daFare('A')[0]; assert.equal(chiede([{ tipo: 'attiva', i: mio }, { tipo: 'fine' }, { tipo: 'attiva', i: suo }]).t, 'no'); assert.equal(p.attiva, -1); assert.equal(p.turno, 'A'); assert(p.pedine[mio].fatto && !p.pedine[suo].fatto);
  },
};
const { creaCronista } = await porta('motore/telecronaca.js'), { impronta, Incontro } = await porta('rete/incontro.js'), { Filo } = await porta('rete/filo.js'), { CAMPIONI } = await porta('regole/campioni.js'), LAMA = Object.fromEntries(Object.entries(CAMPIONI).slice(0, 8).map(([id, x]) => [id, x.nome]));
const SERATA = JSON.parse(fs.readFileSync(new URL('assets/arene/studio-zenit/prima-serata.json', B)));
const { perche } = await porta('motore/consiglio.js'); const MOTIVI = perche || (() => { throw new Error('questa copia non esporta «perche»'); });
let male = 0; for (const [nome, f] of Object.entries(casi)) { try { await f(); console.log('  ok  ', nome); } catch (e) { male++; console.log('ERRORE', nome, '\n        ', e.message.split('\n')[0]); } }
console.log(male ? `${male} casi su ${Object.keys(casi).length} non passano` : `${Object.keys(casi).length} casi, tutti a posto`); process.exitCode = male ? 1 : 0;
