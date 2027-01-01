// Regole della partita, senza grafica. Tutto passa da fai(azione): online basterà inviare le azioni.
// Ci sono: scelta della squadra, schieramento, attivazioni, movimento, dadi e attacchi, coperture, Reazione, abilità, K.O. e rientro, Vis, Hype, sponsor, zone, 5 round.
// I metodi con _ servono solo alle regole (questo file e abilita.js). Mancano ancora: portali, console, Nucleo.
import { DIREZIONI, N, RIPARO, dentro, distanza, vicino } from './pianta.js';
import { almeno, confronta, lancia, previsione, ritiroMigliore } from './dadi.js';
import { CAMPIONI, quantiRuolo } from './campioni.js';
import { ABILITA } from './abilita.js';
import { BUIO, COLPI, SPONSOR } from './sponsor.js';

export const ROUND = 5, TRAGUARDO = 15, AZIONI = 3, ATTACCHI = 2, HYPE_MASSIMO = 10;
// Hype: quanto si guadagna e quanto costa. ALTO: livelli di differenza che contano come «dall'alto»; RITIRA: quanti dadi al massimo
export const HYPE = { critico: 1, alto: 1, ko: 2, copertura: 1 }, COSTO = { ritiro: 2, azione: 3, colpo: 4 }, ALTO = 2, RITIRA = 2;
export const altra = (sq) => (sq === 'A' ? 'B' : 'A');
// Nodus Resonans: chi ci si ferma durante la sua attivazione assorbe la Vis e risuona (dadi in più al prossimo attacco); poi il cristallo è spento fino al round dopo
export const NODUS = { vis: 1, dadi: 1 };
// Ruba bandiera: punti della consegna, Passo in meno per chi la porta, esagoni a cui si passa a un alleato; intorno: quanti avversari accanto circondano chi la porta, sgancio: Passo in meno, oltre all'altro, per chi si sgancia, fino a fine attivazione
export const BANDIERA = { punti: 3, passo: 1, lancio: 3, intorno: 2, sgancio: 4 };
const chiave = (r, c) => r * N + c, somma = (l) => Math.max(-3, Math.min(3, l.reduce((t, x) => t + x[1], 0)));

// radicato: quante fini di attivazione mancano perché passi; reagito: Reazione già usata in questo round; ridotto: si attiva con 2 azioni; risuona: ha un dado in più al prossimo attacco, preso da un Nodus
const LIBERO = { inGuardia: false, radicato: 0, registrato: false, muro: false, zampe: false, contrappunto: false, doppione: -1, reagito: false, ridotto: false, risuona: false };

export class Partita {
  // squadre: { A: [4 id], B: [4 id] }, oppure null: si comincia scegliendo i campioni a turno; caso: funzione che dà numeri tra 0 e 1
  constructor(pianta, squadre, caso = Math.random) {
    Object.assign(this, { pianta, caso, fase: 'sponsor', round: 0, attiva: -1, azioni: 0, attacchi: 0, mosso: false, gratis: false, inizio: -1, usate: {}, reazione: null, sospeso: null, aree: [], spenti: new Set(), buio: false, premi: { A: -1, B: -1 } });
    // buio: il blackout di Noctelia, fino a fine round; premi: per squadra, l'avversario che vale 2 punti (Tutelior)
    // spenti: esagoni dei Nodus già assorbiti in questo round
    // aree: { tipo: 'fioritura' | 'lanterna' | 'ignifuga' | 'occhio' | 'vapore', i, k: centro (per il vapore, da dove è partita), celle }; reazione: movimento in sospeso mentre l'altra squadra decide; i: chi si sta muovendo, di solito chi gioca, con l'Impulso un suo alleato
    // sospeso: attacco già tirato mentre le squadre decidono se ritirare dei dadi con l'Hype
    this.squadre = { A: { punti: 0, hype: 0, sponsor: null, usato: false }, B: { punti: 0, hype: 0, sponsor: null, usato: false } };
    this.scelti = squadre || { A: [], B: [] }; this.pedine = []; if (squadre) this._pedine();
    this.zone = {}; this.posti = { A: [], B: [] };
    for (const o of pianta.oggetti) {
      if (o.tipo === 'zona') (this.zone[o.zona] ||= []).push(chiave(o.r, o.c));
      if (o.tipo === 'schieramento') this.posti[o.squadra].push(chiave(o.r, o.c));
    }
    // bandiere: { nasce: esagoni in cui compare, k: esagono a terra o -1, chi: chi la porta o -1 }. Consegnata o non ancora comparsa: k e chi a -1
    const gruppi = new Map(); for (const o of pianta.oggetti) if (o.tipo === 'bandiera') { const g = o.gruppo || 'centro'; if (!gruppi.has(g)) gruppi.set(g, { nasce: [], k: -1, chi: -1, sq: o.squadra || null }); gruppi.get(g).nasce.push(chiave(o.r, o.c)); }
    this.bandiere = [...gruppi.values()];
    this.primoSchiera = caso() < 0.5 ? 'A' : 'B'; this.turno = altra(this.primoSchiera); // lo sponsor lo sceglie prima chi schiera dopo
    if (!squadre) { this.fase = 'scelta'; this.turno = this.primoSchiera; } // il primo campione lo prende chi schiera per primo: così chi comincia si alterna a ogni fase
  }
  _pedine() { this.pedine = ['A', 'B'].flatMap((sq) => this.scelti[sq].map((id) => ({ ...CAMPIONI[id], id, sq, r: -1, c: -1, massimo: CAMPIONI[id].integrita, energia: 1, fatto: false, ...LIBERO, ko: false }))); }
  // campioni ancora da prendere: al massimo 2 dello stesso ruolo in una squadra, e 1 solo Bastione e 1 sola Lama
  liberi(sq = this.turno) { const { A, B } = this.scelti, ruoli = this.scelti[sq].map((id) => CAMPIONI[id].ruolo); return Object.keys(CAMPIONI).filter((id) => !A.includes(id) && !B.includes(id) && ruoli.filter((r) => r === CAMPIONI[id].ruolo).length < quantiRuolo(CAMPIONI[id].ruolo)); }
  chi(r, c) { return this.pedine.findIndex((p) => p.r === r && p.c === c && r >= 0); }
  daFare(sq) { return this.pedine.map((p, i) => i).filter((i) => this.pedine[i].sq === sq && (this.fase === 'schieramento' || this.fase === 'rientro' ? this.pedine[i].r < 0 : !this.pedine[i].fatto)); }
  // io: chi guarda se può fermarcisi. Attivandosi il suo vecchio doppione sparisce, quindi prima dell'attivazione non gli occupa l'esagono
  libero(k, io = -1) { return this.chi(Math.floor(k / N), k % N) < 0 && !this.pianta.bloccato(Math.floor(k / N), k % N) && !this.pedine.some((p, j) => p.doppione === k && !(j === io && this.attiva < 0)); }
  // un nemico di sq, o il suo doppione, sbarra l'esagono
  sbarrato(k, sq) { return this.pedine.some((p) => p.sq !== sq && ((p.r >= 0 && this.#k(p) === k) || p.doppione === k)); }
  #k(p) { return p.r * N + p.c; }
  // passi di un'abilità di movimento: da Radicato 2 in meno, con la bandiera 1 in meno, minimo 1
  // con: l'alleato che porta con sé (Consegna espressa): conta anche la sua bandiera
  passiAbilita(i, n, con = -1) { return Math.max(1, n - (this.pedine[i].radicato ? 2 : 0) - (this.peso(i) || (this.porta(con) ? BANDIERA.passo : 0))); }
  // la bandiera che porta i, e quella a terra nell'esagono k
  porta(i) { return i < 0 ? undefined : this.bandiere.find((b) => b.chi === i); } // senza il controllo, -1 troverebbe la bandiera che non porta nessuno
  // quanti avversari avrebbe accanto i stando in k, a 1 livello di differenza al massimo
  accanto(i, k = this.cella(i)) {
    const lv = this.pianta.lv, l = lv[Math.floor(k / N)][k % N], { sq } = this.pedine[i]; let n = 0;
    for (const q of this.pedine) if (q.sq !== sq && q.r >= 0 && distanza(this.#k(q), k) === 1 && Math.abs(lv[q.r][q.c] - l) < 2) n++; return n;
  }
  // i ha la bandiera e, stando in k, è circondato: per muoversi deve prima sganciarsi, con un tiro. Riuscito una volta, vale per tutta l'attivazione
  circondato(i, k) { return !!this.porta(i) && this.accanto(i, k) >= BANDIERA.intorno; }
  sganciato(i) { return this.attiva === i && !!this.usate.sgancio && !!this.porta(i); }
  scatta(i, quale) { return !!ABILITA[this.pedine[i][quale]?.id]?.scatto; } // l'abilità lo muove
  stretto(i, k) { return !this.sganciato(i) && this.circondato(i, k); }
  // il tiro per sganciarsi: un dado per ogni punto di Passo del campione, serve un successo (4, 5 o 6) per ogni avversario accanto; riesce: la probabilità
  tiroSgancio(i) {
    const dadi = this.pedine[i].passo, serve = this.accanto(i); let riesce = 0, c = 1; for (let n = 0; n <= dadi; n++) { if (n >= serve) riesce += c / 2 ** dadi; c = c * (dadi - n) / (n + 1); } return { dadi, serve, riesce };
  }
  // quanto toglie la bandiera a ogni movimento di i
  peso(i) { return this.porta(i) ? BANDIERA.passo + (this.sganciato(i) || this.circondato(i) ? BANDIERA.sgancio : 0) : 0; }
  aTerra(k) { return this.bandiere.find((b) => b.k === k); }
  // esagoni che devono restare liberi da coperture nuove: la bandiera a terra e i posti in cui compare
  daBandiera(k) { return this.bandiere.some((b) => b.k === k || b.nasce.includes(k)); }
  // azioni di un campione quando si attiva: 2 se ha già reagito
  azioniDi(i) { return AZIONI - (this.pedine[i].ridotto ? 1 : 0); }
  // danno da caduta di un passo da un esagono al vicino: scendere dalla scala non ne fa
  caduta(da, a, giu = this.pianta.lv[Math.floor(da / N)][da % N] - this.pianta.lv[Math.floor(a / N)][a % N]) {
    const P = this.pianta; if (giu < 2) return 0;
    const s = P.scale.get(a); if (s && chiave(...vicino(Math.floor(a / N), a % N, s)) === da) return 0; return giu - 1;
  }
  // chi può fare una Reazione contro i se entra nell'esagono k: nemici accanto con un'arma da mischia, non ancora attivati, una volta per round
  reagenti(i, k = this.cella(i)) {
    const p = this.pedine[i], lv = this.pianta.lv, l = []; if (this.fase === 'schieramento' || this.fase === 'sponsor') return l;
    this.pedine.forEach((q, j) => { if (q.sq !== p.sq && q.r >= 0 && !q.fatto && !q.reagito && q.armi.some((w) => w.gittata === 1) && distanza(this.#k(q), k) === 1 && Math.abs(lv[q.r][q.c] - lv[Math.floor(k / N)][k % N]) < 2) l.push(j); }); return l;
  }

  cella(i) { return chiave(this.pedine[i].r, this.pedine[i].c); }
  passo(i) { const p = this.pedine[i]; return Math.max(1, p.passo - (p.radicato ? 2 : 0) - this.peso(i)); }

  // Zampe a terra di un nemico accanto all'esagono k, a 1 livello di differenza al massimo: uscirne con Muovi o con la Carica costa 1 in più
  trattenuto(k, sq) { const lv = this.pianta.lv, l = lv[Math.floor(k / N)][k % N]; return this.pedine.some((q) => q.zampe && q.sq !== sq && q.r >= 0 && distanza(this.#k(q), k) === 1 && Math.abs(lv[q.r][q.c] - l) < 2) ? 1 : 0; }

  // Dove può arrivare la pedina i con `mosse` azioni Muovi. Per ogni esagono: mosse usate, passi, danno da caduta, percorso.
  // Un passo costa 1, più 1 per ogni livello salito e 1 se si entra nelle macerie o nell'acqua; 2 o più livelli in su solo con la scala. Saltare giù da 2 o più livelli
  // fa 1 danno per ogni livello oltre il primo, scendere dalla scala no. Si passa attraverso gli alleati, non attraverso i nemici.
  // A parità di azioni si preferisce il percorso con meno danno, poi quello senza Reazioni, poi il più corto. I salti che manderebbero K.O. non si propongono.
  // passo: quanti esagoni fa ogni mossa; un'abilità che vale come un Muovi più corto (Scia di vapore) dà il suo; ordine: lo muove un alleato (Impulso, Passo a due), quindi non si attiva lui
  arrivi(i, mosse = 1, passo = this.passo(i), ordine = false) {
    const io = ordine ? -1 : i;
    const p = this.pedine[i], P = this.pianta, inizio = { k: chiave(p.r, p.c), m: 1, u: 0, d: 0, x: 0, da: null }, caldi = this.#caldi(i), uno = !p.radicato && (this.stretto(i) || this.sganciato(i)); // uno: chi si sgancia fa 1 esagono qualunque sia, anche in acqua o 1 livello più in alto
    const prima = (a, b) => a.m - b.m || a.d - b.d || a.x - b.x || a.u - b.u, coda = [inizio], trovati = new Map(); // coda: in ordine, la prossima è l'ultima; trovati: per esagono, le etichette non peggiori di altre
    const metti = (e) => { let a = 0, b = coda.length; while (a < b) { const m = (a + b) >> 1; if (prima(coda[m], e) > 0) a = m + 1; else b = m; } coda.splice(a, 0, e); };
    while (coda.length) {
      const e = coda.pop(), qui = trovati.get(e.k) || [];
      if (qui.some((x) => x.d <= e.d && x.x <= e.x && (x.m < e.m || (x.m === e.m && x.u <= e.u)))) continue;
      qui.push(e); trovati.set(e.k, qui);
      const r = Math.floor(e.k / N), c = e.k % N, preso = this.trattenuto(e.k, p.sq);
      for (const dir of DIREZIONI) {
        const [rr, cc] = vicino(r, c, dir); if (!dentro(rr, cc) || P.bloccato(rr, cc)) continue;
        const kk = chiave(rr, cc), su = P.lv[rr][cc] - P.lv[r][c]; if (this.sbarrato(kk, p.sq)) continue;
        if (su >= 2 && P.scale.get(e.k) !== dir) continue;
        const danno = e.d + this.caduta(e.k, kk), x = e.x || caldi.has(kk) ? 1 : 0, solo = uno && passo === 1 ? 1 : 1 + Math.max(0, su) + P.fatica(rr, cc), costo = solo > passo ? solo : Math.min(passo, solo + preso); // con un Muovi intero un esagono si fa sempre
        if (danno >= p.integrita || costo > passo) continue;
        if (e.u + costo <= passo) metti({ k: kk, m: e.m, u: e.u + costo, d: danno, x, da: e });
        else if (e.m < mosse && (e.k === inizio.k || (this.libero(e.k, io) && !this.stretto(i, e.k)))) metti({ k: kk, m: e.m + 1, u: costo, d: danno, x, da: e });
      }
    }
    const fine = new Map();
    for (const [k, l] of trovati) if (k !== inizio.k && this.libero(k, io)) {
      const e = l.sort(prima)[0], via = []; for (let x = e; x; x = x.da) via.unshift(x);
      const tappe = []; via.forEach((x, j) => { if (j === via.length - 1 || via[j + 1].m > x.m) tappe.push(x.k); });
      fine.set(k, { mosse: e.m, passi: e.u, danno: e.d, reazioni: e.x, celle: via.map((x) => x.k), tappe: tappe.filter((x) => x !== inizio.k) });
    }
    return fine;
  }

  // esagoni in cui i subirebbe una Reazione
  #caldi(i) {
    const s = new Set(); this.pedine.forEach((q) => { if (q.r >= 0 && q.sq !== this.pedine[i].sq) for (const d of DIREZIONI) { const [r, c] = vicino(q.r, q.c, d); if (dentro(r, c) && this.reagenti(i, chiave(r, c)).length) s.add(chiave(r, c)); } }); return s;
  }
  // chi potrebbe reagire lungo un percorso
  reazioniSu(i, celle) { return [...new Set(celle.slice(1).flatMap((k) => this.reagenti(i, k)))]; }

  // Arma, distanza, vista e dadi d'attacco di i verso l'esagono b (un nemico, o una copertura se cosa è vero: allora conta il piano su cui poggia). Se non si può, { no: motivo }
  _mira(i, b, mosso, { armi = this.pedine[i].armi, reazione = false, cosa = false, piano = false, piatto = false, da } = {}) {
    const p = this.pedine[i], P = this.pianta, a = this.cella(i), d = distanza(a, b), la = P.lv[p.r][p.c], lb = cosa ? P.base(Math.floor(b / N), b % N) : P.lv[Math.floor(b / N)][b % N], lunga = armi[0].gittata > 1 ? armi[0].gittata * 2 : 1;
    if (d > lunga) return { no: `Fuori gittata: è a ${d} esagoni, ${armi[0].nome} arriva a ${lunga}` };
    if (this.buio && d > BUIO) return { no: `Blackout: fino a fine round si colpisce entro ${BUIO} esagoni` };
    const attaccato = armi.some((w) => w.lontano) && this.pedine.some((x) => x.sq !== p.sq && x.r >= 0 && P.aPortata(a, chiave(x.r, x.c)));
    const arma = armi.find((w) => d <= (w.gittata > 1 ? w.gittata * 2 : 1) && !(w.lontano && attaccato));
    if (!arma) return { no: `${armi[0].nome} non si usa con un nemico accanto` };
    if (arma.gittata === 1 && Math.abs(la - lb) > 1) return { no: 'In mischia si arriva a 1 livello di differenza' };
    const v = P.vista(a, b); if (!v.libera) return { no: P.copertura(Math.floor(v.muro / N), v.muro % N) === 'maxischermo' ? 'Un maxischermo copre la vista' : 'Un piano più alto copre la vista', muro: v.muro };
    const piu = []; // modificatori: [motivo, dadi]
    if (la > lb && !piatto) piu.push(['Più in alto', 1]);
    if (reazione && !arma.reazione) piu.push(['Reazione', -1]);
    if (d > arma.gittata) piu.push(['Gittata lunga', -1]);
    if (arma.fermo && !mosso) piu.push(['Mira ferma', 1]);
    if (arma.rincorsa && mosso && !reazione) piu.push(['Rincorsa', 1]);
    if ((d > 1 && this.nelVapore(a, b)) || (da !== undefined && (this.nelVapore(da, a) || this.nelVapore(a, b)))) piu.push(['Vapore', -1]);
    if (arma.fuoco && d >= arma.fuoco) piu.push(['A fuoco', 1]);
    if (p.risuona && !piano) piu.push(['Risonanza', NODUS.dadi]);
    return { arma, d, lb, v, piu };
  }
  // il vapore di Dulcie sulla linea di tiro da a a b: vale per tutti, e più nuvole non si sommano
  nelVapore(a, b) { return this.aree.some((x) => x.tipo === 'vapore' && this.pianta.tocca(a, b, new Set(x.celle))); }
  // L'attacco di i contro il nemico j, prima di tirare: arma, dadi con i motivi, copertura, probabilità
  // opzioni: armi (un'arma diversa da quelle solite), reazione (1 dado in meno)
  // piatto (niente dado per l'altezza), ignoraGuardia (il dado in più dell'azione Guardia non vale), sorpresa (1 dado di difesa in meno), da (la Rifrazione: l'esagono da cui parte il raggio, che piega dove si trova i adesso) e piano (senza la Risonanza, che vale per un attacco solo)
  tiro(i, j, mosso = this.attiva === i && this.mosso, opz) {
    const p = this.pedine[i], q = this.pedine[j], P = this.pianta; if (p.r < 0 || q.r < 0 || p.sq === q.sq) return { no: 'Non è un bersaglio' };
    const b = this.cella(j), t = this._mira(i, b, mosso, opz); if (t.no) return t; const { arma, d, lb, v, piu } = t, meno = [];
    if (arma.gittata === 1) { const n = this.pedine.filter((x) => x.sq === p.sq && x !== p && x.r >= 0 && P.aPortata(b, chiave(x.r, x.c))).length; if (n) piu.push(['Accerchiato', Math.min(2, n)]); }
    if (arma.solista && !this.pedine.some((x) => x !== p && x !== q && x.r >= 0 && P.aPortata(b, chiave(x.r, x.c)))) piu.push(['Solista', 1]); // uno contro uno: nessun altro accanto al bersaglio, né amico né nemico
    // copertura: l'esagono subito prima del bersaglio, se il piano su cui poggia non è più in basso di lui (vale anche per la schiuma); vale solo la migliore. Un campione in mezzo conta come copertura leggera
    let copertura = null, riparo = 0, chi = -1;
    for (const k of v.lati) {
      const r = Math.floor(k / N), c = k % N, t = P.copertura(r, c); if (P.lv[r][c] < lb) continue;
      if (P.base(r, c) >= lb && P.resta(r, c) > 0 && RIPARO[t] > riparo) { riparo = RIPARO[t]; copertura = k; chi = -1; }
      const x = this.chi(r, c); if (x >= 0 && riparo < 1) { riparo = 1; chi = x; }
    }
    if (riparo) meno.push([copertura !== null ? 'Copertura' : `Dietro ${this.pedine[chi].nome}`, riparo]);
    if (riparo && q.registrato) meno.push(['Registrato', -1]);
    if ((d > 1 || opz?.da !== undefined) && this.pedine.some((x) => x.muro && x !== q && x.sq === q.sq && x.r >= 0 && P.aPortata(b, chiave(x.r, x.c)))) meno.push(['Muro di zanne', 1]);
    if (opz?.sorpresa) meno.push(['Di sorpresa', -1]);
    if (q.inGuardia && !opz?.ignoraGuardia) meno.push(['In guardia', 1]);
    const attacco = Math.max(1, arma.dadi + somma(piu)), difesa = Math.max(0, q.guardia + somma(meno)), prev = previsione(attacco, difesa, arma.critico || 1);
    return { arma, attacco, difesa, piu, meno, copertura, distanza: d, prev, ko: almeno(prev.danni, q.integrita), scambio: q.doppione >= 0 };
  }
  // Colpire apposta una copertura: nessun dado di difesa, ogni danno toglie 1 punto di resistenza; gli effetti dell'arma non valgono
  tiroCopertura(i, k, mosso = this.attiva === i && this.mosso) { return this.#daAttivo(i, () => this.#tiroCopertura(i, k, mosso)); }
  #tiroCopertura(i, k, mosso) {
    const r = Math.floor(k / N), c = k % N, resta = this.pianta.resta(r, c), p = this.pedine[i]; if (p.r < 0 || !resta || resta === Infinity) return { no: 'Non si può rompere' };
    const t = this._mira(i, k, mosso, { cosa: true }); if (t.no) return t; const attacco = Math.max(1, t.arma.dadi + somma(t.piu)), prev = previsione(attacco, 0, t.arma.critico || 1);
    return { arma: t.arma, attacco, difesa: 0, piu: t.piu, meno: [], copertura: k, distanza: t.d, prev, ko: almeno(prev.danni, resta), resta };
  }
  // nemici che il campione i può attaccare adesso: Map da indice a tiro
  bersagli(i) { const m = new Map(); if (this.attiva === i && (this.azioni < 1 || this.attacchi >= ATTACCHI)) return m; return this.#daAttivo(i, () => { this.pedine.forEach((q, j) => { const t = this.tiro(i, j); if (!t.no) m.set(j, t); }); return m; }); }
  // f come se i si fosse già attivato: chi comincia su un Nodus acceso lo assorbe subito, quindi Vis e Risonanza contano già in quello che il gioco gli propone
  #daAttivo(i, f) {
    const q = this.pedine[i]; if (this.attiva >= 0 || this.fase !== 'attivazioni' || q.r < 0 || q.fatto || !this.acceso(this.cella(i))) return f();
    const { energia, risuona } = q; Object.assign(q, { energia: Math.min(q.vis, energia + NODUS.vis), risuona: true }); try { return f(); } finally { Object.assign(q, { energia, risuona }); }
  }
  // esagoni per lo spostamento gratis delle Lame a pinna: vicini, liberi, mai in salita, al massimo 1 livello in giù
  passiGratis(i) {
    const p = this.pedine[i], P = this.pianta; if (this.stretto(i)) return []; return DIREZIONI.map((d) => vicino(p.r, p.c, d)).filter(([r, c]) => dentro(r, c) && this.libero(chiave(r, c)) && [0, -1].includes(P.lv[r][c] - P.lv[p.r][p.c])).map(([r, c]) => chiave(r, c));
  }
  // esagoni per il rientro: schieramento libero, oppure i liberi più vicini allo schieramento
  postiRientro(sq) {
    const liberi = this.posti[sq].filter((k) => this.libero(k)); if (liberi.length) return liberi;
    let min = 99, l = []; for (let k = 0; k < N * N; k++) { if (!this.libero(k)) continue; const d = Math.min(...this.posti[sq].map((x) => distanza(x, k))); if (d < min) { min = d; l = []; } if (d === min) l.push(k); } return l;
  }

  // Chi controlla una zona adesso: chi ha più campioni dentro; in parità è contesa e non è di nessuno (deciso dall'utente il 30 dicembre 2026: prima il Bastione in Guardia valeva 2 e in 1 contro 1 prendeva il punto)
  controllo(nome) {
    let s = 0; for (const p of this.pedine) if (p.r >= 0 && this.zone[nome].includes(chiave(p.r, p.c))) s += p.sq === 'A' ? 1 : -1;
    return s > 0 ? 'A' : s < 0 ? 'B' : null;
  }

  // Esegue un'azione e restituisce quello che è successo, in ordine; con un'azione non valida lancia un errore e non cambia nulla
  fai(a) {
    const no = (m) => { throw new Error(m); }, ev = [], p = this.pedine[a.i ?? this.attiva]; if ((a.r !== undefined || a.c !== undefined) && !dentro(a.r, a.c)) no("Esagono fuori dall'arena"); if (this.fase === 'reazione' && a.tipo !== 'reagisci') no('Prima si decide la Reazione'); if (this.fase === 'ritiro' && a.tipo !== 'ritira') no('Prima si decide se ritirare i dadi');
    switch (a.tipo) {
      case 'prendi': { // a turno, un campione a testa (deciso dall'utente); l'ultimo rimasto va da solo a chi manca
        if (this.fase !== 'scelta') no('Ora non si scelgono i campioni'); if (!this.liberi().includes(a.id)) no('Campione non disponibile'); let id = a.id;
        do { const sq = this.turno; this.scelti[sq].push(id); ev.push({ tipo: 'preso', sq, id }); this.turno = altra(sq); const l = this.liberi(); id = Object.keys(CAMPIONI).length === 8 && l.length === 1 ? l[0] : null; } while (id && this.scelti[this.turno].length < 4);
        if (this.scelti.A.length === 4 && this.scelti.B.length === 4) { this._pedine(); this.fase = 'sponsor'; this.turno = altra(this.primoSchiera); ev.push({ tipo: 'squadre' }); } break;
      }
      case 'sponsor': { // uno a testa, mai lo stesso
        if (this.fase !== 'sponsor') no('Ora non si sceglie lo sponsor'); if (!Object.hasOwn(SPONSOR, a.id) || this.squadre[altra(this.turno)].sponsor === a.id) no('Sponsor non disponibile');
        const sq = this.turno; this.squadre[sq].sponsor = a.id; ev.push({ tipo: 'sponsor', sq, id: a.id }); this.turno = altra(sq); if (this.squadre[this.turno].sponsor) { this.fase = 'schieramento'; this.turno = this.primoSchiera; } break;
      }
      case 'colpo': { // il colpo di scena dello sponsor
        if (this.attiva < 0) no('Prima attiva un campione'); const c = this.colpo(); if (c.no) no(c.no); const S = this.squadre[p.sq], x = SPONSOR[S.sponsor], dopo = []; const vai = COLPI[S.sponsor].fai(this, p.sq, a, dopo);
        S.hype -= COSTO.colpo; S.usato = true; ev.push({ tipo: 'colpo', sq: p.sq, id: S.sponsor, nome: x.colpo, costo: COSTO.colpo }); vai(); ev.push(...dopo); break;
      }
      case 'schiera': {
        if (this.fase !== 'schieramento' || !p || p.sq !== this.turno || p.r >= 0) no('Non puoi schierare questo campione');
        if (!this.posti[p.sq].includes(chiave(a.r, a.c)) || this.chi(a.r, a.c) >= 0) no('Serve un esagono libero del tuo schieramento');
        p.r = a.r; p.c = a.c; ev.push({ tipo: 'schierato', i: a.i }); this.turno = altra(this.turno);
        if (this.pedine.every((q) => q.r >= 0)) this._comincia(ev);
        break;
      }
      case 'attiva': {
        if (this.fase !== 'attivazioni' || this.attiva >= 0 || !p || p.sq !== this.turno || p.fatto) no('Non puoi attivare questo campione');
        this.attiva = a.i; this.azioni = this.azioniDi(a.i); this.attacchi = 0; this.mosso = this.gratis = false; this.inizio = this.cella(a.i); this.usate = {}; p.inGuardia = p.ridotto = false; this._spegni(a.i); if (p.energia < p.vis) { p.energia++; } ev.push({ tipo: 'attivato', i: a.i }); break;
      }
      case 'muovi': {
        if (this.attiva < 0) no('Prima attiva un campione'); if (this.azioni < 1) no('Nessuna azione rimasta');
        const v = this.arrivi(this.attiva, 1).get(chiave(a.r, a.c)); if (!v) no('Non ci arriva con questa azione');
        if (!this._sgancia(ev)) break; this.azioni--; this.mosso = true; this.gratis = false; this._cammina(this.attiva, v.celle, { reazioni: true, cade: true, modo: 'muovi' }, ev); break;
      }
      case 'abilita': {
        if (this.attiva < 0) no('Prima attiva un campione'); const o = this.opzioni(this.attiva, a.quale); if (o.no) no(o.no); let v = o.scelte.get(a.k); if (!v) no('Qui non si può usare'); if (v.con && a.j !== undefined) { v = v.con.get(a.j); if (!v) no('Qui non può portare questo alleato'); } // con: gli alleati che si possono portare lì
        const x = p[a.quale], A = ABILITA[x.id], bis = this._bis(A); if (bis) this.usate.ballo = -1; // il secondo ordine del Passo a due: non costa niente, ma se il tiro per sganciarsi fallisce è perso
        if ((A.scatto || A.ordina) && !this._sgancia(ev, A.ordina ? v.j : this.attiva, bis)) break; if (!x.libera && !bis) this.azioni--; this.usate[a.quale] = true; if (A.doppio && !bis) this.usate.ballo = v.j; this.gratis = false; p.energia -= x.costo || 0; ev.push({ tipo: 'abilita', i: this.attiva, quale: a.quale, id: x.id, nome: x.nome, k: a.k, ...(bis ? { bis } : {}) }); ABILITA[x.id].fai(this, this.attiva, a.k, v, ev); break;
      }
      case 'reagisci': {
        if (this.fase !== 'reazione') no('Nessuna Reazione da decidere'); const R = this.reazione, i = R.chi.shift(), j = R.i, q = this.pedine[i]; R.qui = this.cella(j); this.fase = 'attivazioni'; this.turno = p.sq;
        if (a.si) { q.reagito = q.ridotto = true; ev.push({ tipo: 'reazione', i, j }); this._attacca(i, j, this.tiroReazione(i, j), ev, true); } else { R.rinuncia.push(i); this._riprendi(ev); } break;
      }
      case 'ritira': { // dadi: gli indici dei propri dadi da ritirare; nessuno = li tiene
        if (this.fase !== 'ritiro') no('Nessun tiro da decidere'); const S = this.sospeso, sq = this.turno, l = sq === this.pedine[S.i].sq ? S.A : S.D, dadi = a.dadi || [];
        if (dadi.length > RITIRA || new Set(dadi).size !== dadi.length || dadi.some((x) => !(l[x] >= 1))) no(`Si ritirano al massimo ${RITIRA} dei propri dadi`);
        S.chi.shift(); if (dadi.length) { this.squadre[sq].hype -= COSTO.ritiro; const nuovi = lancia(dadi.length, this.caso); dadi.forEach((x, n) => { l[x] = nuovi[n]; }); ev.push({ tipo: 'ritirato', sq, lato: l === S.A ? 'A' : 'D', dadi, valori: nuovi, costo: COSTO.ritiro, A: [...S.A], D: [...S.D], critico: S.t.arma.critico }); }
        this._decidi(ev); break;
      }
      case 'azione': { // Hype: un'azione in più per il campione attivo, una volta per attivazione
        if (!this.puoAzione()) no(`Servono ${COSTO.azione} Hype e un campione attivo, una volta per attivazione`); this.squadre[p.sq].hype -= COSTO.azione; this.usate.hype = true; this.azioni++; ev.push({ tipo: 'azione', i: this.attiva, sq: p.sq, costo: COSTO.azione }); break;
      }
      case 'guardia': {
        if (this.attiva < 0) no('Prima attiva un campione'); if (this.azioni < 1) no('Nessuna azione rimasta'); if (p.inGuardia) no('È già in guardia');
        p.inGuardia = true; this.azioni--; this.gratis = false; ev.push({ tipo: 'guardia', i: this.attiva }); break;
      }
      case 'attacca': {
        if (this.attiva < 0) no('Prima attiva un campione'); if (this.azioni < 1) no('Nessuna azione rimasta'); if (this.attacchi >= ATTACCHI) no(`Al massimo ${ATTACCHI} attacchi per attivazione`);
        if (a.k !== undefined) {
          const t = this.tiroCopertura(this.attiva, a.k); if (t.no) no(t.no); this.azioni--; this.attacchi++; this.gratis = false;
          this._tira({ i: this.attiva, k: a.k, t }, ev); break;
        }
        if (!this.pedine[a.j]) no('Bersaglio sconosciuto'); const t = this.tiro(this.attiva, a.j); if (t.no) no(t.no);
        this.azioni--; this.attacchi++; this.gratis = false; this._attacca(this.attiva, a.j, t, ev); break;
      }
      case 'raccogli': { // la bandiera a terra nel proprio esagono: 1 azione
        const x = this.puoRaccogliere(); if (x.no) no(x.no); x.b.k = -1; x.b.chi = this.attiva; this.azioni--; this.gratis = false; ev.push({ tipo: 'bandiera', cosa: 'presa', i: this.attiva, k: this.cella(this.attiva), b: this.bandiere.indexOf(x.b) }); break;
      }
      case 'passa': { // la bandiera a un alleato vicino e in vista: 1 azione
        const x = this.puoPassare(); if (x.no) no(x.no); if (!x.a.includes(a.j)) no(`Serve un alleato in vista entro ${BANDIERA.lancio} esagoni`); x.b.chi = a.j; this.azioni--; this.gratis = false; ev.push({ tipo: 'bandiera', cosa: 'passata', i: this.attiva, j: a.j, da: this.cella(this.attiva), k: this.cella(a.j), b: this.bandiere.indexOf(x.b) }); break;
      }
      case 'passo': {
        if (this.attiva < 0 || !this.gratis) no('Nessuno spostamento gratis'); const k = chiave(a.r, a.c); if (!this.passiGratis(this.attiva).includes(k)) no('Serve un esagono libero accanto, non più in alto');
        const da = this.cella(this.attiva); p.r = a.r; p.c = a.c; this.gratis = false; ev.push({ tipo: 'mosso', i: this.attiva, celle: [da, k], danno: 0, modo: 'passo' }); if (this._fiorito(this.attiva)) this._radica(this.attiva, ev); break;
      }
      case 'rientra': {
        if (this.fase !== 'rientro' || !p || p.sq !== this.turno || p.r >= 0) no('Non puoi far rientrare questo campione');
        if (!this.postiRientro(p.sq).includes(chiave(a.r, a.c))) no('Serve un esagono libero del tuo schieramento');
        Object.assign(p, { r: a.r, c: a.c, ko: false, integrita: p.massimo, energia: 1, ...LIBERO }); ev.push({ tipo: 'rientrato', i: a.i }); this._rientri(ev); break;
      }
      case 'fine': if (this.attiva < 0) no('Nessun campione attivo'); this.azioni = 0; this.gratis = false; this._chiudi(ev); return ev;
      default: no('Azione sconosciuta: ' + a.tipo);
    }
    this._assorbe(ev); this._consegna(ev);
    if (this.fase === 'attivazioni' && this.attiva >= 0 && this.azioni === 0 && !this.gratis && !this.puoAncora()) this._chiudi(ev); // finite le azioni si aspetta, se può comprarne un'altra con l'Hype o usare un'abilità che non ne costa
    return ev;
  }
  // un Nodus ancora acceso nell'esagono k
  acceso(k) { return !this.spenti.has(k) && this.pianta.tipi(Math.floor(k / N), k % N).includes('nodus'); }
  // quanta Vis prenderebbe i da un Nodus
  visNodus(i) { const p = this.pedine[i]; return Math.max(0, Math.min(NODUS.vis, p.vis - p.energia)); }
  // chi sta giocando è fermo su un Nodus acceso: lo assorbe subito, senza spendere azioni. A movimento interrotto si aspetta che finisca
  _assorbe(ev) {
    const i = this.attiva, p = this.pedine[i]; if (this.fase !== 'attivazioni' || !p || p.r < 0 || this.reazione || !this.acceso(this.cella(i))) return;
    const vis = this.visNodus(i), k = this.cella(i); p.energia += vis; p.risuona = true; this.spenti.add(k); ev.push({ tipo: 'nodus', i, k, vis });
  }
  // prima di un movimento di chi ha la bandiera ed è circondato: vero se può muoversi. Se il tiro fallisce perde l'azione, ma non la Vis né l'abilità
  _sgancia(ev, i = this.attiva, gratis = false) {
    if (!this.stretto(i)) return true; const { dadi, serve } = this.tiroSgancio(i), valori = lancia(dadi, this.caso), riuscito = valori.filter((d) => d > 3).length >= serve;
    if (riuscito) { if (i === this.attiva) this.usate.sgancio = true; } else { if (!gratis) this.azioni--; this.gratis = false; } ev.push({ tipo: 'sgancio', i, dadi: valori, serve, riuscito, ...(gratis ? { gratis } : {}) }); return riuscito;
  }
  puoRaccogliere(i = this.attiva) {
    if (i < 0 || this.fase !== 'attivazioni') return { no: 'Prima attiva un campione' }; const b = this.aTerra(this.cella(i)); if (!b || b.sq === this.pedine[i].sq) return { no: "Qui non c'è la bandiera" }; if (this.porta(i)) return { no: 'Ne porta già una' };
    return this.attiva === i && this.azioni < 1 ? { no: 'Nessuna azione rimasta' } : { b };
  }
  // alleati a cui i può passare la bandiera
  puoPassare(i = this.attiva) {
    if (i < 0 || this.fase !== 'attivazioni') return { no: 'Prima attiva un campione' }; const b = this.porta(i); if (!b) return { no: 'Non porta la bandiera' }; if (this.attiva === i && this.azioni < 1) return { no: 'Nessuna azione rimasta' };
    const a = this.pedine.map((q, j) => j).filter((j) => j !== i && this.pedine[j].sq === this.pedine[i].sq && this.pedine[j].r >= 0 && !this.porta(j) && distanza(this.cella(i), this.cella(j)) <= BANDIERA.lancio && this.pianta.vista(this.cella(i), this.cella(j)).libera);
    return a.length ? { b, a } : { no: `Nessun alleato in vista entro ${BANDIERA.lancio} esagoni` };
  }
  // la bandiera cade nell'esagono k: chi la portava è andato K.O. o si è spostato di colpo (Riavvolgi, scambio con il doppione)
  _lascia(i, k, ev) { const b = this.porta(i); if (b) { b.chi = -1; b.k = k; ev.push({ tipo: 'bandiera', cosa: 'cade', i, k, b: this.bandiere.indexOf(b) }); } }
  // chi porta la bandiera è nel proprio schieramento: la consegna subito, senza spendere azioni. La bandiera torna al round dopo
  _consegna(ev) {
    for (const b of this.bandiere) { // solo prova «due bandiere»: chi arriva sulla propria caduta la riporta al suo posto
      if (b.sq && b.k >= 0 && !b.nasce.includes(b.k)) { const c = this.chi(Math.floor(b.k / N), b.k % N); if (c >= 0 && this.pedine[c].sq === b.sq) { b.k = b.nasce[0]; ev.push({ tipo: 'bandiera', cosa: 'salva', i: c, k: b.k, b: this.bandiere.indexOf(b) }); } }
    }
    for (const b of this.bandiere) {
      if (b.chi < 0 || this.fase !== 'attivazioni' || this.reazione) continue; const q = this.pedine[b.chi]; if (!this.posti[q.sq].includes(this.#k(q))) continue;
      const i = b.chi, S = this.squadre[q.sq]; b.chi = b.k = -1; S.punti += BANDIERA.punti; ev.push({ tipo: 'bandiera', cosa: 'consegnata', i, k: this.#k(q), sq: q.sq, punti: BANDIERA.punti, b: this.bandiere.indexOf(b) });
      if (S.punti >= TRAGUARDO) { this.attiva = -1; this._finisci(ev); return; }
    }
  }
  // a inizio round una bandiera consegnata ricompare, dalla parte di chi comincia il round. Dalla parte dell'altro vinceva troppo chi schiera per primo: 63%, così 54% come con le zone
  _spunta(ev) {
    const casa = this.posti[this.turno]; for (const b of this.bandiere) if (b.k < 0 && b.chi < 0) {
      const d = (k) => casa.reduce((s, x) => s + distanza(x, k), 0); b.k = [...b.nasce].sort((x, y) => d(x) - d(y) || x - y)[0]; ev.push({ tipo: 'bandiera', cosa: 'compare', k: b.k, b: this.bandiere.indexOf(b) });
    }
  }
  puoAncora() { return this.puoAzione() || this.puoLibera() || this.puoSecondo() || !this.colpo().no; }
  // il colpo di scena della squadra di i, durante la sua attivazione (o prima, come se fosse già attivo): { no: motivo } oppure { id }
  colpo(i = this.attiva) {
    const q = this.pedine[i], S = q && this.squadre[q.sq], id = S?.sponsor; if (this.fase !== 'attivazioni' || !q || q.ko || q.fatto || (this.attiva >= 0 && this.attiva !== i)) return { no: 'Non è il momento' };
    if (!id) return { no: 'Nessuno sponsor' }; if (S.usato) return { no: `${SPONSOR[id].colpo}: già usato` }; if (S.hype < COSTO.colpo) return { no: `${SPONSOR[id].colpo}: servono ${COSTO.colpo} Hype` }; const no = COLPI[id].no?.(this, q.sq); return no ? { no: `${SPONSOR[id].colpo}: ${no[0].toLowerCase() + no.slice(1)}` } : { id };
  }
  // un'abilità senza azione ancora da usare (Riavvolgi)
  puoLibera() { return this.attiva >= 0 && !!this.pedine[this.attiva].tecno.libera && !this.pedine[this.attiva].ko && !this.opzioni(this.attiva, 'tecno').no; }
  // il secondo ordine del Passo a due: usate.ballo è l'alleato che ha già avuto il primo, -1 se il secondo è già dato o perso
  _bis(A) { return !!A.doppio && this.usate.ballo >= 0; }
  puoSecondo() { const p = this.pedine[this.attiva]; return !!p && !p.ko && this._bis(ABILITA[p.base.id]) && !this.opzioni(this.attiva, 'base').no; }
  puoAzione() { const p = this.pedine[this.attiva]; return this.fase === 'attivazioni' && !!p && !p.ko && !this.usate.hype && this.squadre[p.sq].hype >= COSTO.azione; }
  // Un'abilità: { no: motivo } oppure { scelte: Map da esagono a dettagli }. Vale anche per un campione non ancora attivato, come se lo fosse
  opzioni(i, quale) { return this.#daAttivo(i, () => this.#opzioni(i, quale)); }
  #opzioni(i, quale) {
    const p = this.pedine[i], x = p[quale], A = ABILITA[x?.id], sua = this.attiva === i; if (!A) return { no: 'Abilità sconosciuta' };
    if (this.fase !== 'attivazioni' || p.r < 0 || p.fatto || (this.attiva >= 0 && !sua)) return { no: 'Non è il suo momento' };
    const bis = sua && this._bis(A); if (sua && this.usate[quale] && !bis) return { no: `${x.nome}: già usata in questa attivazione` }; if (sua && this.azioni < 1 && !x.libera && !bis) return { no: 'Nessuna azione rimasta' };
    const vis = sua ? p.energia : Math.min(p.vis, p.energia + 1); if ((x.costo || 0) > vis) return { no: `${x.nome}: servono ${x.costo} Vis, ne ha ${vis}` };
    if (x.costo && this.aree.some((a) => a.tipo === 'ignifuga' && this.pedine[a.i].sq !== p.sq && a.celle.includes(this.cella(i)))) return { no: 'Nella Schiuma ignifuga nemica non può usare abilità tecnomagiche' };
    if (A.attacco && sua && this.attacchi >= ATTACCHI) return { no: x.libera ? `${x.nome}: prende il posto di un attacco, e ne ha già fatti ${ATTACCHI}` : `Al massimo ${ATTACCHI} attacchi per attivazione` };
    const scelte = A.scelte(this, i, ...(bis ? [this.usate.ballo] : [])); return scelte.size ? { scelte } : { no: `${x.nome}: ${A.vuoto}` };
  }
  tiroReazione(i, j) { return this.tiro(i, j, true, { armi: this.pedine[i].armi.filter((w) => w.gittata === 1), reazione: true }); }
  // Cammina lungo esagoni vicini. A ogni passo: cadute, Fioritura nemica, Reazioni (se reazioni è vero la partita si ferma e decide l'altra squadra)
  _cammina(i, celle, opz, ev, rinuncia = []) {
    const p = this.pedine[i]; let fatte = [celle[0]], danno = 0, preso = false; const scrivi = () => { if (fatte.length > 1) { ev.push({ tipo: 'mosso', i, celle: [...fatte], danno, modo: opz.modo }); if (opz.scia) this._fumo(i, fatte.slice(0, -1), ev); } if (preso) ev.push({ tipo: 'radicato', i }); };
    for (let n = 1; n < celle.length; n++) {
      const k = celle[n], [r, c] = [Math.floor(k / N), k % N];
      if (opz.sfonda && this.pianta.resta(r, c) > 0) { scrivi(); fatte = [celle[n - 1]]; danno = 0; preso = false; const cosa = this.pianta.copertura(r, c); this.pianta.colpisci(k, this.pianta.resta(r, c)); ev.push({ tipo: 'copertura', k, cosa, resta: 0, sfondata: true }); if (this._dietro(celle[n - 1], k, p.sq)) this._hype(p.sq, 'copertura', 1, ev); }
      const giu = opz.cade ? this.caduta(celle[n - 1], k) : 0; [p.r, p.c] = [r, c]; fatte.push(k); danno += giu; p.integrita -= giu;
      if (p.integrita <= 0) { scrivi(); this._ko(i, ev); return; }
      if (this._fiorito(i)) { preso ||= !p.radicato; p.radicato = this.attiva === i ? 2 : 1; }
      const chi = opz.reazioni ? this.reagenti(i, k).filter((j) => !rinuncia.includes(j)) : [], o = opz.reazioni && this._vigila(i, k);
      if (o) { scrivi(); this.aree = this.aree.filter((a) => a !== o.a); this.reazione = { i, chi, qui: k, resto: celle.slice(n + 1), opz, rinuncia }; ev.push({ tipo: 'vigile', i: o.a.i, j: i, k: o.a.k }); this._attacca(o.a.i, i, o.t, ev, true); return; }
      if (chi.length) { scrivi(); this.reazione = { i, chi, resto: celle.slice(n + 1), opz, rinuncia }; this._chiedi(ev); return; }
    }
    scrivi(); if (opz.poi) this._poi(i, opz.poi, ev);
  }
  // Scia di vapore: gli esagoni che i si è lasciata dietro
  _fumo(i, celle, ev) { let a = this.aree.find((x) => x.tipo === 'vapore' && x.i === i); if (!a) this.aree.push(a = { tipo: 'vapore', i, k: celle[0], celle: [] }); a.celle = [...new Set([...a.celle, ...celle])]; ev.push({ tipo: 'area', cosa: 'vapore', i, k: a.k, celle: [...a.celle] }); }
  // Occhio vigile: l'area nemica che i ha appena toccato in k, se chi la sorveglia da lì può colpirlo. Spara una volta sola, poi l'area sparisce e il movimento riprende
  _vigila(i, k) { for (const a of this.aree) if (a.tipo === 'occhio' && this.pedine[a.i].sq !== this.pedine[i].sq && a.celle.includes(k)) { const t = this.tiro(a.i, i, true, { sorpresa: true }); if (!t.no) return { a, t }; } return null; }
  _chiedi(ev) { const i = this.reazione.chi[0]; this.fase = 'reazione'; this.turno = this.pedine[i].sq; ev.push({ tipo: 'chiede', i, j: this.reazione.i }); }
  // la parte di un'abilità che viene dopo il movimento
  _poi(i, poi, ev) { ABILITA[poi.id].dopo(this, i, poi, ev); }
  _fiorito(i) { const p = this.pedine[i], k = this.cella(i); return this.aree.some((a) => a.tipo === 'fioritura' && this.pedine[a.i].sq !== p.sq && a.celle.includes(k)); }
  // Radicato dura fino alla fine della prossima attivazione: se lo diventa durante la sua, quella in corso non conta
  _radica(i, ev) { const p = this.pedine[i]; p.radicato = this.attiva === i ? 2 : 1; ev.push({ tipo: 'radicato', i }); }
  // finiscono gli effetti che durano fino alla prossima attivazione di i
  _spegni(i) { const p = this.pedine[i]; p.muro = p.zampe = p.contrappunto = false; p.doppione = -1; this.aree = this.aree.filter((a) => a.i !== i); }
  // da: il campione che cura, -1 lo sponsor. Serve alla pagella
  _cura(i, n, ev, da) { const p = this.pedine[i], x = Math.min(n, p.massimo - p.integrita); if (x > 0) { p.integrita += x; ev.push({ tipo: 'curato', i, n: x, da }); } return x; }

  // più bersagli con lo stesso attacco (Acuto): un tiro alla volta, ricalcolato perché il colpo di prima può aver cambiato la situazione
  _serie(i, coda, ev) {
    while (coda.lista.length && this.fase === 'attivazioni' && this.pedine[i].r >= 0) {
      const j = coda.lista.shift(); if (this.pedine[j].r < 0) continue; const t = this.tiro(i, j, true, { armi: coda.armi }); if (!t.no) { this._attacca(i, j, t, ev, false, coda); return; }
    }
  }
  // Contrappunto: chi è stato attaccato in mischia risponde subito, una volta, se è ancora in piedi e ci arriva. Alla risposta non si risponde
  _risponde({ i, j, k, t, reazione, risposta }, ev) {
    const q = this.pedine[j]; if (k !== undefined || risposta || this.fase !== 'attivazioni' || !q.contrappunto || t.arma.gittata > 1 || q.r < 0 || this.pedine[i].r < 0) return false;
    const x = this.tiro(j, i, true); if (x.no) return false; q.contrappunto = false; ev.push({ tipo: 'risposta', i: j, j: i }); this._tira({ i: j, j: i, t: x, reazione, risposta: true }, ev); return true;
  }
  _attacca(i, j, t, ev, reazione = false, coda = null) {
    if (this.pedine[j].doppione >= 0) { // la Vedova di Seta si scambia con il doppione prima del tiro
      const v = this.pedine[j], da = this.cella(j), k = v.doppione; this._lascia(j, da, ev); [v.r, v.c] = [Math.floor(k / N), k % N]; v.doppione = -1; ev.push({ tipo: 'scambio', i, j, da, k, arma: t.arma }); if (this._fiorito(j)) this._radica(j, ev); if (coda) this._serie(i, coda, ev); if (reazione) this._riprendi(ev); return;
    }
    this._tira({ i, j, t, reazione, coda }, ev);
  }
  // Si tirano i dadi; se una squadra può spendere Hype per ritirarne e le serve a qualcosa, la partita si ferma: prima decide chi attacca, poi chi difende
  _tira(S, ev) {
    const x = this.pedine[S.i], sq = x.sq; x.risuona = false; Object.assign(S, { A: lancia(S.t.attacco, this.caso), D: lancia(S.t.difesa, this.caso), chi: [sq, ...(S.k === undefined ? [altra(sq)] : [])], chiesto: false }); this.sospeso = S; this._decidi(ev);
  }
  // quanto può servire un ritiro alla squadra sq: { dadi: scelta migliore, v, adesso, massimo }, con vale(danno) in Integrità tolta o salvata
  ritiro(sq = this.turno, vale) {
    const S = this.sospeso, mio = sq === this.pedine[S.i].sq ? 'A' : 'D', vita = S.k === undefined ? this.pedine[S.j].integrita : this.pianta.resta(Math.floor(S.k / N), S.k % N); return ritiroMigliore(S.A, S.D, mio, S.t.arma.critico || 1, vale || ((d) => (mio === 'A' ? 1 : -1) * Math.min(d, vita)));
  }
  danniOra() { const S = this.sospeso; return confronta(S.A, S.D, S.t.arma.critico).danno; }
  _decidi(ev) {
    const S = this.sospeso; while (S.chi.length) {
      const sq = S.chi[0], r = this.squadre[sq].hype >= COSTO.ritiro ? this.ritiro(sq) : null; if (!r || r.massimo <= r.adesso) { S.chi.shift(); continue; }
      if (!S.chiesto) { S.chiesto = true; ev.push({ tipo: 'tirato', i: S.i, j: S.j, k: S.k, arma: S.t.arma, A: [...S.A], D: [...S.D], piu: S.t.piu, meno: S.t.meno, ...confronta(S.A, S.D, S.t.arma.critico) }); }
      this.fase = 'ritiro'; this.turno = sq; return;
    }
    this.sospeso = null; this.fase = 'attivazioni'; this.turno = this.pedine[this.attiva].sq; this._colpisce(S, ev); if (this._risponde(S, ev)) return; if (S.coda) this._serie(S.i, S.coda, ev); if (S.reazione) this._riprendi(ev);
  }
  // dopo una Reazione, fatta o no: il movimento finisce o riprende
  _riprendi(ev) {
    const R = this.reazione, j = R.i; if (this.fase === 'fine' || this.pedine[j].ko) { this.reazione = null; return; }
    if (this.cella(j) !== R.qui) { this.reazione = null; if (R.opz.poi) this._poi(j, R.opz.poi, ev); return; } // spostato: il movimento finisce lì
    if (R.chi.length) { this._chiedi(ev); return; }
    this.reazione = null; this._cammina(j, [R.qui, ...R.resto], R.opz, ev, R.rinuncia);
  }
  _hype(sq, perche, n, ev) { const S = this.squadre[sq], x = Math.min(HYPE[perche] * n, HYPE_MASSIMO - S.hype); if (x > 0) { S.hype += x; ev.push({ tipo: 'hype', sq, n: x, perche }); } }
  // un avversario di sq subito dietro la copertura k, visto dall'esagono a
  _dietro(a, k, sq) { return this.pedine.some((q) => q.sq !== sq && q.r >= 0 && distanza(this.#k(q), k) === 1 && distanza(this.#k(q), a) > distanza(k, a)); }

  _colpisce({ i, j, k, t, A, D, reazione, chiesto }, ev) {
    const e = confronta(A, D, t.arma.critico), a = this.cella(i), x = this.pedine[i], lv = this.pianta.lv; ev.push({ tipo: 'attacco', i, j, k, arma: t.arma, A, D, piu: t.piu, meno: t.meno, tirato: chiesto, riparo: k === undefined ? t.copertura : null, ...e }); // riparo: la copertura del bersaglio, che ferma i colpi andati a vuoto
    if (k !== undefined) { if (e.danno) this._rovina(k, e.danno, ev, i); return; }
    const q = this.pedine[j]; if (e.critici) this._hype(x.sq, 'critico', e.critici, ev); if (lv[x.r][x.c] - lv[q.r][q.c] >= ALTO) this._hype(x.sq, 'alto', 1, ev);
    // un colpo a vuoto con almeno un 6 rovina la copertura
    if (!e.danno && t.copertura !== null && A.includes(6)) this._rovina(t.copertura, 1, ev, i);
    if (!e.danno) return;
    q.integrita -= e.danno; const f = t.arma.effetto;
    if (q.integrita > 0) {
      if (f === 'radicato') this._radica(j, ev);
      if (f === 'spinta' && e.critici) this._sposta(j, a, 1, 1, ev);
      if (f === 'trazione' && t.distanza > 1) this._sposta(j, a, -1, e.critici ? 2 : 1, ev);
    }
    if (q.integrita <= 0) this._ko(j, ev);
    if (!reazione && this.fase === 'attivazioni' && f === 'passo' && this.passiGratis(i).length) { this.gratis = true; ev.push({ tipo: 'gratis', i }); }
  }
  _rovina(k, n, ev, i) { const cosa = this.pianta.copertura(Math.floor(k / N), k % N), resta = this.pianta.colpisci(k, n), sq = this.pedine[i].sq; ev.push({ tipo: 'copertura', k, cosa, resta }); if (!resta && this._dietro(this.cella(i), k, sq)) this._hype(sq, 'copertura', 1, ev); }
  // Spinta (verso = 1) o trazione (-1) rispetto all'esagono a: mai in salita, si ferma se l'esagono è occupato o bloccato; giù da un bordo valgono le cadute
  _sposta(j, a, verso, passi, ev) {
    if (this.pedine[j].zampe) { ev.push({ tipo: 'piantato', i: j }); return; } // Zampe a terra: non lo sposta nessuno
    const q = this.pedine[j], P = this.pianta, celle = [this.cella(j)], piano = (r, c) => [(c + (r & 1) / 2), r * Math.sqrt(3) / 2], [ax, ay] = piano(Math.floor(a / N), a % N); let danno = 0;
    for (let n = 0; n < passi; n++) {
      const lontano = ([r, c]) => { const [x, y] = piano(r, c); return Math.hypot(x - ax, y - ay) * verso; };
      const l = DIREZIONI.map((d) => vicino(q.r, q.c, d)), max = Math.max(...l.map(lontano)); // a pari merito (linea sul bordo tra due esagoni) va bene il primo libero
      const m = l.filter((v) => lontano(v) > max - 1e-6).find(([r, c]) => dentro(r, c) && this.libero(chiave(r, c)) && P.lv[r][c] <= P.lv[q.r][q.c]); if (!m) break;
      danno += Math.max(0, P.lv[q.r][q.c] - P.lv[m[0]][m[1]] - 1); [q.r, q.c] = m; celle.push(chiave(...m)); if (danno >= q.integrita) break;
    }
    if (celle.length < 2) return; q.integrita -= danno; ev.push({ tipo: 'spinto', i: j, celle, danno, tirato: verso < 0 }); if (q.integrita > 0 && this._fiorito(j)) this._radica(j, ev);
  }
  _ko(j, ev) {
    const q = this.pedine[j], s = altra(q.sq), S = this.squadre[s], punti = this.premi[s] === j ? 2 : 1; if (punti > 1) this.premi[s] = -1; const qui = this.#k(q); Object.assign(q, { integrita: 0, r: -1, c: -1, ko: true, fatto: true, ...LIBERO }); this._spegni(j); if (j === this.attiva) { this.azioni = 0; this.gratis = false; }
    S.punti += punti; ev.push({ tipo: 'ko', i: j, sq: s, punti }); this._lascia(j, qui, ev); this._hype(altra(q.sq), 'ko', 1, ev);
    if (S.punti >= TRAGUARDO) { this.attiva = -1; this._finisci(ev); } // il traguardo chiude subito la partita
  }
  _meglio(k) { const { A, B } = this.squadre; return A[k] === B[k] ? null : A[k] > B[k] ? 'A' : 'B'; }
  _finisci(ev) { this.fase = 'fine'; this.vince = this._meglio('punti') || this._meglio('hype'); ev.push({ tipo: 'finita', vince: this.vince }); }
  // Rientro dei K.O.: piazza prima chi è in vantaggio, così l'altra squadra risponde; poi comincia il round
  _rientri(ev) {
    const sq = this.ordine.find((s) => this.pedine.some((q) => q.sq === s && q.ko));
    if (sq) { if (this.fase !== 'rientro' || this.turno !== sq) ev.push({ tipo: 'rientro', sq }); this.fase = 'rientro'; this.turno = sq; return; }
    this._comincia(ev);
  }
  // Comincia un round, da solo: il primo lo apre chi ha schierato per secondo, poi le squadre si alternano
  _comincia(ev) {
    this.round++; this.spenti.clear(); this.pedine.forEach((q) => { q.fatto = q.reagito = q.ridotto = false; }); this.fase = 'attivazioni'; this.attiva = -1;
    this.turno = this.round % 2 ? altra(this.primoSchiera) : this.primoSchiera; ev.push({ tipo: 'round', n: this.round, sq: this.turno }); this._spunta(ev);
  }
  _chiudi(ev) {
    const p = this.pedine[this.attiva]; p.fatto = true; p.radicato = Math.max(0, p.radicato - 1);
    if (!p.ko) {
      if (this._fiorito(this.attiva)) { if (!p.radicato) ev.push({ tipo: 'radicato', i: this.attiva }); p.radicato = 1; }
      const luce = this.aree.find((a) => a.tipo === 'lanterna' && this.pedine[a.i].sq === p.sq && a.celle.includes(this.cella(this.attiva))); if (luce) this._cura(this.attiva, 1, ev, luce.i);
    }
    this.attiva = -1; const dopo = altra(p.sq);
    if (this.daFare(dopo).length) this.turno = dopo;
    if (this.pedine.some((q) => !q.fatto)) { ev.push({ tipo: 'turno', sq: this.turno }); return; }
    const zone = Object.fromEntries(Object.keys(this.zone).map((z) => [z, this.controllo(z)])), S = this.squadre;
    for (const sq of Object.values(zone)) if (sq) S[sq].punti++; this.pedine.forEach((q) => { q.registrato = false; }); this.buio = false; this.premi = { A: -1, B: -1 };
    ev.push({ tipo: 'fineRound', n: this.round, zone });
    if (this.round === ROUND || (Math.max(S.A.punti, S.B.punti) >= TRAGUARDO && this._meglio('punti'))) { this._finisci(ev); return; }
    const primo = this._meglio('punti') || this._meglio('hype') || (this.caso() < 0.5 ? 'A' : 'B'); this.ordine = [primo, altra(primo)]; this._rientri(ev);
  }
}

// Due squadre a caso senza doppioni; le regole ammettono al massimo 2 campioni dello stesso ruolo, 1 solo Bastione e 1 sola Lama
export function squadreACaso(caso = Math.random) {
  const l = Object.keys(CAMPIONI); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(caso() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  const prendi = () => { const s = []; for (const id of [...l]) if (s.length < 4 && s.filter((x) => CAMPIONI[x].ruolo === CAMPIONI[id].ruolo).length < quantiRuolo(CAMPIONI[id].ruolo)) { s.push(id); l.splice(l.indexOf(id), 1); } return s; }; return { A: prendi(), B: prendi() };
}
