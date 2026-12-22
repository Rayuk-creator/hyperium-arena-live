// Regole della partita, senza grafica. Tutto passa da fai(azione): online basterà inviare le azioni.
// Ci sono: schieramento, attivazioni, movimento, dadi e attacchi, coperture, K.O. e rientro, Vis, zone, 5 round. Reazione e abilità verranno dopo.
import { DIREZIONI, N, RIPARO, dentro, distanza, vicino } from './pianta.js';
import { almeno, confronta, lancia, previsione } from './dadi.js';
import { CAMPIONI } from './campioni.js';

export const ROUND = 5, TRAGUARDO = 15, AZIONI = 3, ATTACCHI = 2, HYPE_KO = 2, HYPE_MASSIMO = 10;
export const altra = (sq) => (sq === 'A' ? 'B' : 'A');
const chiave = (r, c) => r * N + c, somma = (l) => Math.max(-3, Math.min(3, l.reduce((t, x) => t + x[1], 0)));

export class Partita {
  // squadre: { A: [4 id], B: [4 id] }; caso: funzione che dà numeri tra 0 e 1
  constructor(pianta, squadre, caso = Math.random) {
    Object.assign(this, { pianta, caso, fase: 'schieramento', round: 0, attiva: -1, azioni: 0, attacchi: 0, mosso: false, gratis: false });
    this.squadre = { A: { punti: 0, hype: 0 }, B: { punti: 0, hype: 0 } };
    this.pedine = ['A', 'B'].flatMap((sq) => squadre[sq].map((id) => ({ ...CAMPIONI[id], id, sq, r: -1, c: -1, massimo: CAMPIONI[id].integrita, energia: 1, fatto: false, inGuardia: false, radicato: false, ko: false })));
    this.zone = {}; this.posti = { A: [], B: [] };
    for (const o of pianta.oggetti) {
      if (o.tipo === 'zona') (this.zone[o.zona] ||= []).push(chiave(o.r, o.c));
      if (o.tipo === 'schieramento') this.posti[o.squadra].push(chiave(o.r, o.c));
    }
    this.turno = this.primoSchiera = caso() < 0.5 ? 'A' : 'B';
  }
  chi(r, c) { return this.pedine.findIndex((p) => p.r === r && p.c === c && r >= 0); }
  daFare(sq) { return this.pedine.map((p, i) => i).filter((i) => this.pedine[i].sq === sq && (this.fase === 'schieramento' || this.fase === 'rientro' ? this.pedine[i].r < 0 : !this.pedine[i].fatto)); }
  libero(k) { return this.chi(Math.floor(k / N), k % N) < 0; }

  cella(i) { return chiave(this.pedine[i].r, this.pedine[i].c); }
  passo(i) { const p = this.pedine[i]; return p.radicato ? Math.max(1, p.passo - 2) : p.passo; }

  // Dove può arrivare la pedina i con `mosse` azioni Muovi. Per ogni esagono: mosse usate, passi, danno da caduta, percorso.
  // Un passo costa 1, più 1 per ogni livello salito e 1 se si entra nelle macerie; 2 o più livelli in su solo con la scala. Saltare giù da 2 o più livelli
  // fa 1 danno per ogni livello oltre il primo, scendere dalla scala no. Si passa attraverso gli alleati, non attraverso i nemici.
  // A parità di azioni si preferisce il percorso con meno danno, poi il più corto. I salti che manderebbero K.O. non si propongono.
  arrivi(i, mosse = 1) {
    const p = this.pedine[i], P = this.pianta, passo = this.passo(i), inizio = { k: chiave(p.r, p.c), m: 1, u: 0, d: 0, da: null };
    const prima = (a, b) => a.m - b.m || a.d - b.d || a.u - b.u, coda = [inizio], trovati = new Map(); // per esagono: le etichette non peggiori di altre
    while (coda.length) {
      let q = 0; for (let j = 1; j < coda.length; j++) if (prima(coda[j], coda[q]) < 0) q = j;
      const e = coda.splice(q, 1)[0], qui = trovati.get(e.k) || [];
      if (qui.some((x) => x.d <= e.d && (x.m < e.m || (x.m === e.m && x.u <= e.u)))) continue;
      qui.push(e); trovati.set(e.k, qui);
      const r = Math.floor(e.k / N), c = e.k % N;
      for (const dir of DIREZIONI) {
        const [rr, cc] = vicino(r, c, dir); if (!dentro(rr, cc) || P.bloccato(rr, cc)) continue;
        const o = this.chi(rr, cc); if (o >= 0 && this.pedine[o].sq !== p.sq) continue;
        const kk = chiave(rr, cc), su = P.lv[rr][cc] - P.lv[r][c], opposta = DIREZIONI[(DIREZIONI.indexOf(dir) + 3) % 6];
        if (su >= 2 && P.scale.get(e.k) !== dir) continue;
        const danno = e.d + (su <= -2 && P.scale.get(kk) !== opposta ? -su - 1 : 0), costo = 1 + Math.max(0, su) + (P.macerie(rr, cc) ? 1 : 0);
        if (danno >= p.integrita || costo > passo) continue;
        if (e.u + costo <= passo) coda.push({ k: kk, m: e.m, u: e.u + costo, d: danno, da: e });
        else if (e.m < mosse && (e.k === inizio.k || this.libero(e.k))) coda.push({ k: kk, m: e.m + 1, u: costo, d: danno, da: e });
      }
    }
    const fine = new Map();
    for (const [k, l] of trovati) if (k !== inizio.k && this.libero(k)) {
      const e = l.sort(prima)[0], via = []; for (let x = e; x; x = x.da) via.unshift(x);
      const tappe = []; via.forEach((x, j) => { if (j === via.length - 1 || via[j + 1].m > x.m) tappe.push(x.k); });
      fine.set(k, { mosse: e.m, passi: e.u, danno: e.d, celle: via.map((x) => x.k), tappe: tappe.filter((x) => x !== inizio.k) });
    }
    return fine;
  }

  // Arma, distanza, vista e dadi d'attacco di i verso l'esagono b (un nemico o una copertura). Se non si può, { no: motivo }
  #mira(i, b, mosso) {
    const p = this.pedine[i], P = this.pianta, a = this.cella(i), d = distanza(a, b), la = P.lv[p.r][p.c], lb = P.lv[Math.floor(b / N)][b % N], lunga = p.armi[0].gittata > 1 ? p.armi[0].gittata * 2 : 1;
    if (d > lunga) return { no: `Fuori gittata: è a ${d} esagoni, ${p.armi[0].nome} arriva a ${lunga}` };
    const attaccato = p.armi.some((w) => w.lontano) && this.pedine.some((x) => x.sq !== p.sq && x.r >= 0 && distanza(a, chiave(x.r, x.c)) === 1);
    const arma = p.armi.find((w) => d <= (w.gittata > 1 ? w.gittata * 2 : 1) && !(w.lontano && attaccato));
    if (!arma) return { no: `${p.armi[0].nome} non si usa con un nemico accanto` };
    if (arma.gittata === 1 && Math.abs(la - lb) > 1) return { no: 'In mischia si arriva a 1 livello di differenza' };
    const v = P.vista(a, b); if (!v.libera) return { no: P.copertura(Math.floor(v.muro / N), v.muro % N) === 'maxischermo' ? 'Un maxischermo copre la vista' : 'Un piano più alto copre la vista', muro: v.muro };
    const piu = []; // modificatori: [motivo, dadi]
    if (la > lb) piu.push(['Più in alto', 1]);
    if (d > arma.gittata) piu.push(['Gittata lunga', -1]);
    if (arma.fermo && !mosso) piu.push(['Mira ferma', 1]);
    return { arma, d, lb, v, piu };
  }
  // L'attacco di i contro il nemico j, prima di tirare: arma, dadi con i motivi, copertura, probabilità
  tiro(i, j, mosso = this.attiva === i && this.mosso) {
    const p = this.pedine[i], q = this.pedine[j], P = this.pianta; if (p.r < 0 || q.r < 0 || p.sq === q.sq) return { no: 'Non è un bersaglio' };
    const b = this.cella(j), t = this.#mira(i, b, mosso); if (t.no) return t; const { arma, d, lb, v, piu } = t, meno = [];
    if (arma.gittata === 1) { const n = this.pedine.filter((x) => x.sq === p.sq && x !== p && x.r >= 0 && distanza(b, chiave(x.r, x.c)) === 1).length; if (n) piu.push(['Accerchiato', Math.min(2, n)]); }
    // copertura: l'esagono subito prima del bersaglio, se non è più in basso di lui; vale solo la migliore. Un campione in mezzo conta come copertura leggera
    let copertura = null, riparo = 0, chi = -1;
    for (const k of v.lati) {
      const r = Math.floor(k / N), c = k % N, t = P.copertura(r, c); if (P.lv[r][c] < lb) continue;
      if (P.resta(r, c) > 0 && RIPARO[t] > riparo) { riparo = RIPARO[t]; copertura = k; chi = -1; }
      const x = this.chi(r, c); if (x >= 0 && riparo < 1) { riparo = 1; chi = x; }
    }
    if (riparo) meno.push([copertura !== null ? 'Copertura' : `Dietro ${this.pedine[chi].nome}`, riparo]);
    if (q.inGuardia) meno.push(['In guardia', 1]);
    const attacco = Math.max(1, arma.dadi + somma(piu)), difesa = Math.max(0, q.guardia + somma(meno)), prev = previsione(attacco, difesa, arma.critico || 1);
    return { arma, attacco, difesa, piu, meno, copertura, distanza: d, prev, ko: almeno(prev.danni, q.integrita) };
  }
  // Colpire apposta una copertura: nessun dado di difesa, ogni danno toglie 1 punto di resistenza; gli effetti dell'arma non valgono
  tiroCopertura(i, k, mosso = this.attiva === i && this.mosso) {
    const r = Math.floor(k / N), c = k % N, resta = this.pianta.resta(r, c), p = this.pedine[i]; if (p.r < 0 || !resta || resta === Infinity) return { no: 'Non si può rompere' };
    const t = this.#mira(i, k, mosso); if (t.no) return t; const attacco = Math.max(1, t.arma.dadi + somma(t.piu)), prev = previsione(attacco, 0, t.arma.critico || 1);
    return { arma: t.arma, attacco, difesa: 0, piu: t.piu, meno: [], copertura: k, distanza: t.d, prev, ko: almeno(prev.danni, resta), resta };
  }
  // nemici che il campione i può attaccare adesso: Map da indice a tiro
  bersagli(i) { const m = new Map(); if (this.attiva === i && (this.azioni < 1 || this.attacchi >= ATTACCHI)) return m; this.pedine.forEach((q, j) => { const t = this.tiro(i, j); if (!t.no) m.set(j, t); }); return m; }
  // esagoni per lo spostamento gratis delle Lame a pinna: vicini, liberi, mai in salita, al massimo 1 livello in giù
  passiGratis(i) {
    const p = this.pedine[i], P = this.pianta; return DIREZIONI.map((d) => vicino(p.r, p.c, d)).filter(([r, c]) => dentro(r, c) && !P.bloccato(r, c) && this.chi(r, c) < 0 && [0, -1].includes(P.lv[r][c] - P.lv[p.r][p.c])).map(([r, c]) => chiave(r, c));
  }
  // esagoni per il rientro: schieramento libero, oppure i liberi più vicini allo schieramento
  postiRientro(sq) {
    const liberi = this.posti[sq].filter((k) => this.libero(k)); if (liberi.length) return liberi;
    let min = 99, l = []; for (let k = 0; k < N * N; k++) { if (this.pianta.bloccato(Math.floor(k / N), k % N) || !this.libero(k)) continue; const d = Math.min(...this.posti[sq].map((x) => distanza(x, k))); if (d < min) { min = d; l = []; } if (d === min) l.push(k); } return l;
  }

  // Chi controlla una zona adesso: più campioni dentro, il Bastione vale 2, in parità nessuno
  controllo(nome) {
    let s = 0; for (const p of this.pedine) if (p.r >= 0 && this.zone[nome].includes(chiave(p.r, p.c))) s += (p.sq === 'A' ? 1 : -1) * (p.ruolo === 'Bastione' ? 2 : 1);
    return s > 0 ? 'A' : s < 0 ? 'B' : null;
  }

  // Esegue un'azione e restituisce quello che è successo, in ordine; con un'azione non valida lancia un errore e non cambia nulla
  fai(a) {
    const no = (m) => { throw new Error(m); }, ev = [], p = this.pedine[a.i ?? this.attiva];
    switch (a.tipo) {
      case 'schiera': {
        if (this.fase !== 'schieramento' || !p || p.sq !== this.turno || p.r >= 0) no('Non puoi schierare questo campione');
        if (!this.posti[p.sq].includes(chiave(a.r, a.c)) || this.chi(a.r, a.c) >= 0) no('Serve un esagono libero del tuo schieramento');
        p.r = a.r; p.c = a.c; ev.push({ tipo: 'schierato', i: a.i }); this.turno = altra(this.turno);
        if (this.pedine.every((q) => q.r >= 0)) { this.fase = 'regia'; this.turno = this.primoSchiera; ev.push({ tipo: 'regia', sq: this.turno }); }
        break;
      }
      case 'comincia': {
        if (this.fase !== 'regia' || (a.sq !== 'A' && a.sq !== 'B')) no('Ora non si sceglie chi comincia');
        this.round++; this.pedine.forEach((q) => { q.fatto = false; }); this.fase = 'attivazioni'; this.turno = a.sq; this.attiva = -1; ev.push({ tipo: 'round', n: this.round, sq: a.sq }); break;
      }
      case 'attiva': {
        if (this.fase !== 'attivazioni' || this.attiva >= 0 || !p || p.sq !== this.turno || p.fatto) no('Non puoi attivare questo campione');
        this.attiva = a.i; this.azioni = AZIONI; this.attacchi = 0; this.mosso = this.gratis = false; p.inGuardia = false; if (p.energia < p.vis) { p.energia++; } ev.push({ tipo: 'attivato', i: a.i }); break;
      }
      case 'muovi': {
        if (this.attiva < 0) no('Prima attiva un campione'); if (this.azioni < 1) no('Nessuna azione rimasta');
        const v = this.arrivi(this.attiva, 1).get(chiave(a.r, a.c)); if (!v) no('Non ci arriva con questa azione');
        p.r = a.r; p.c = a.c; p.integrita -= v.danno; this.azioni--; this.mosso = true; this.gratis = false; ev.push({ tipo: 'mosso', i: this.attiva, celle: v.celle, danno: v.danno }); break;
      }
      case 'guardia': {
        if (this.attiva < 0) no('Prima attiva un campione'); if (this.azioni < 1) no('Nessuna azione rimasta'); if (p.inGuardia) no('È già in guardia');
        p.inGuardia = true; this.azioni--; this.gratis = false; ev.push({ tipo: 'guardia', i: this.attiva }); break;
      }
      case 'attacca': {
        if (this.attiva < 0) no('Prima attiva un campione'); if (this.azioni < 1) no('Nessuna azione rimasta'); if (this.attacchi >= ATTACCHI) no(`Al massimo ${ATTACCHI} attacchi per attivazione`);
        if (a.k !== undefined) {
          const t = this.tiroCopertura(this.attiva, a.k); if (t.no) no(t.no); this.azioni--; this.attacchi++; this.gratis = false;
          const A = lancia(t.attacco, this.caso), e = confronta(A, [], t.arma.critico); ev.push({ tipo: 'attacco', i: this.attiva, k: a.k, arma: t.arma, A, D: [], piu: t.piu, meno: [], ...e }); if (e.danno) this.#rovina(a.k, e.danno, ev); break;
        }
        if (!this.pedine[a.j]) no('Bersaglio sconosciuto'); const t = this.tiro(this.attiva, a.j); if (t.no) no(t.no);
        this.azioni--; this.attacchi++; this.gratis = false; this.#attacca(this.attiva, a.j, t, ev); break;
      }
      case 'passo': {
        if (this.attiva < 0 || !this.gratis) no('Nessuno spostamento gratis'); const k = chiave(a.r, a.c); if (!this.passiGratis(this.attiva).includes(k)) no('Serve un esagono libero accanto, non più in alto');
        const da = this.cella(this.attiva); p.r = a.r; p.c = a.c; this.gratis = false; ev.push({ tipo: 'mosso', i: this.attiva, celle: [da, k], danno: 0 }); break;
      }
      case 'rientra': {
        if (this.fase !== 'rientro' || !p || p.sq !== this.turno || p.r >= 0) no('Non puoi far rientrare questo campione');
        if (!this.postiRientro(p.sq).includes(chiave(a.r, a.c))) no('Serve un esagono libero del tuo schieramento');
        Object.assign(p, { r: a.r, c: a.c, ko: false, integrita: p.massimo, energia: 1, inGuardia: false, radicato: false }); ev.push({ tipo: 'rientrato', i: a.i }); this.#rientri(ev); break;
      }
      case 'fine': if (this.attiva < 0) no('Nessun campione attivo'); this.azioni = 0; this.gratis = false; break;
      default: no('Azione sconosciuta: ' + a.tipo);
    }
    if (this.fase === 'attivazioni' && this.attiva >= 0 && this.azioni === 0 && !this.gratis) this.#chiudi(ev);
    return ev;
  }
  #attacca(i, j, t, ev) {
    const q = this.pedine[j], A = lancia(t.attacco, this.caso), D = lancia(t.difesa, this.caso), e = confronta(A, D, t.arma.critico), a = this.cella(i);
    ev.push({ tipo: 'attacco', i, j, arma: t.arma, A, D, piu: t.piu, meno: t.meno, ...e });
    // un colpo a vuoto con almeno un 6 rovina la copertura
    if (!e.danno && t.copertura !== null && A.includes(6)) this.#rovina(t.copertura, 1, ev);
    if (!e.danno) return;
    q.integrita -= e.danno; const f = t.arma.effetto;
    if (q.integrita > 0) {
      if (f === 'radicato') { q.radicato = true; ev.push({ tipo: 'radicato', i: j }); }
      if (f === 'spinta' && e.critici) this.#sposta(j, a, 1, 1, ev);
      if (f === 'trazione' && t.distanza > 1) this.#sposta(j, a, -1, e.critici ? 2 : 1, ev);
    }
    if (q.integrita <= 0) this.#ko(j, ev);
    if (this.fase === 'attivazioni' && f === 'passo' && this.passiGratis(i).length) { this.gratis = true; ev.push({ tipo: 'gratis', i }); }
  }
  #rovina(k, n, ev) { const cosa = this.pianta.copertura(Math.floor(k / N), k % N); ev.push({ tipo: 'copertura', k, cosa, resta: this.pianta.colpisci(k, n) }); }
  // Spinta (verso = 1) o trazione (-1) rispetto all'esagono a: mai in salita, si ferma se l'esagono è occupato o bloccato; giù da un bordo valgono le cadute
  #sposta(j, a, verso, passi, ev) {
    const q = this.pedine[j], P = this.pianta, celle = [this.cella(j)], piano = (r, c) => [(c + (r & 1) / 2), r * Math.sqrt(3) / 2], [ax, ay] = piano(Math.floor(a / N), a % N); let danno = 0;
    for (let n = 0; n < passi; n++) {
      const lontano = ([r, c]) => { const [x, y] = piano(r, c); return Math.hypot(x - ax, y - ay) * verso; };
      const l = DIREZIONI.map((d) => vicino(q.r, q.c, d)), max = Math.max(...l.map(lontano)); // a pari merito (linea sul bordo tra due esagoni) va bene il primo libero
      const m = l.filter((v) => lontano(v) > max - 1e-6).find(([r, c]) => dentro(r, c) && !P.bloccato(r, c) && this.chi(r, c) < 0 && P.lv[r][c] <= P.lv[q.r][q.c]); if (!m) break;
      danno += Math.max(0, P.lv[q.r][q.c] - P.lv[m[0]][m[1]] - 1); [q.r, q.c] = m; celle.push(chiave(...m)); if (danno >= q.integrita) break;
    }
    if (celle.length < 2) return; q.integrita -= danno; ev.push({ tipo: 'spinto', i: j, celle, danno, tirato: verso < 0 });
  }
  #ko(j, ev) {
    const q = this.pedine[j], S = this.squadre[altra(q.sq)]; Object.assign(q, { integrita: 0, r: -1, c: -1, ko: true, fatto: true, inGuardia: false, radicato: false });
    S.punti++; S.hype = Math.min(HYPE_MASSIMO, S.hype + HYPE_KO); ev.push({ tipo: 'ko', i: j, sq: altra(q.sq) });
    if (S.punti >= TRAGUARDO) { this.attiva = -1; this.#finisci(ev); } // il traguardo chiude subito la partita
  }
  #meglio(k) { const { A, B } = this.squadre; return A[k] === B[k] ? null : A[k] > B[k] ? 'A' : 'B'; }
  #finisci(ev) { this.fase = 'fine'; this.vince = this.#meglio('punti') || this.#meglio('hype'); ev.push({ tipo: 'finita', vince: this.vince }); }
  // Rientro dei K.O.: piazza prima chi è in vantaggio, così l'altra squadra risponde; poi la regia
  #rientri(ev) {
    const sq = this.ordine.find((s) => this.pedine.some((q) => q.sq === s && q.ko));
    if (sq) { if (this.fase !== 'rientro' || this.turno !== sq) ev.push({ tipo: 'rientro', sq }); this.fase = 'rientro'; this.turno = sq; return; }
    const avanti = this.#meglio('punti') || this.#meglio('hype'); // decide chi è indietro; in parità il caso
    this.fase = 'regia'; this.turno = avanti ? altra(avanti) : this.caso() < 0.5 ? 'A' : 'B'; ev.push({ tipo: 'regia', sq: this.turno });
  }
  #chiudi(ev) {
    const p = this.pedine[this.attiva]; p.fatto = true; p.radicato = false;
    if (this.pianta.tipi(p.r, p.c).includes('nodus') && p.energia < p.vis) { p.energia++; ev.push({ tipo: 'nodus', i: this.attiva }); }
    this.attiva = -1; const dopo = altra(p.sq);
    if (this.daFare(dopo).length) this.turno = dopo;
    if (this.pedine.some((q) => !q.fatto)) { ev.push({ tipo: 'turno', sq: this.turno }); return; }
    const zone = Object.fromEntries(Object.keys(this.zone).map((z) => [z, this.controllo(z)])), S = this.squadre;
    for (const sq of Object.values(zone)) if (sq) S[sq].punti++;
    ev.push({ tipo: 'fineRound', n: this.round, zone });
    if (this.round === ROUND || (Math.max(S.A.punti, S.B.punti) >= TRAGUARDO && this.#meglio('punti'))) { this.#finisci(ev); return; }
    const primo = this.#meglio('punti') || this.#meglio('hype') || (this.caso() < 0.5 ? 'A' : 'B'); this.ordine = [primo, altra(primo)]; this.#rientri(ev);
  }
}

// Due squadre a caso senza doppioni; le regole ammettono al massimo 2 campioni dello stesso ruolo
export function squadreACaso(caso = Math.random) {
  const l = Object.keys(CAMPIONI); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(caso() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return { A: l.slice(0, 4), B: l.slice(4) };
}
