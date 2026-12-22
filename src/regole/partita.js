// Regole della partita, senza grafica. Tutto passa da fai(azione): online basterà inviare le azioni.
// Prima versione: schieramento, attivazioni, movimento, Vis, zone, 5 round. Dadi, attacchi e abilità verranno dopo.
import { DIREZIONI, N, dentro, vicino } from './pianta.js';
import { CAMPIONI } from './campioni.js';

export const ROUND = 5, TRAGUARDO = 15, AZIONI = 3;
export const altra = (sq) => (sq === 'A' ? 'B' : 'A');
const chiave = (r, c) => r * N + c;

export class Partita {
  // squadre: { A: [4 id], B: [4 id] }; caso: funzione che dà numeri tra 0 e 1
  constructor(pianta, squadre, caso = Math.random) {
    Object.assign(this, { pianta, caso, fase: 'schieramento', round: 0, attiva: -1, azioni: 0 });
    this.squadre = { A: { punti: 0, hype: 0 }, B: { punti: 0, hype: 0 } };
    this.pedine = ['A', 'B'].flatMap((sq) => squadre[sq].map((id) => ({ ...CAMPIONI[id], id, sq, r: -1, c: -1, massimo: CAMPIONI[id].integrita, energia: 1, fatto: false, inGuardia: false })));
    this.zone = {}; this.posti = { A: [], B: [] };
    for (const o of pianta.oggetti) {
      if (o.tipo === 'zona') (this.zone[o.zona] ||= []).push(chiave(o.r, o.c));
      if (o.tipo === 'schieramento') this.posti[o.squadra].push(chiave(o.r, o.c));
    }
    this.turno = this.primoSchiera = caso() < 0.5 ? 'A' : 'B';
  }
  chi(r, c) { return this.pedine.findIndex((p) => p.r === r && p.c === c && r >= 0); }
  daFare(sq) { return this.pedine.map((p, i) => i).filter((i) => this.pedine[i].sq === sq && (this.fase === 'schieramento' ? this.pedine[i].r < 0 : !this.pedine[i].fatto)); }
  libero(k) { return this.chi(Math.floor(k / N), k % N) < 0; }

  // Dove può arrivare la pedina i con `mosse` azioni Muovi. Per ogni esagono: mosse usate, passi, danno da caduta, percorso.
  // Un passo costa 1, più 1 per ogni livello salito; 2 o più livelli in su solo con la scala. Saltare giù da 2 o più livelli
  // fa 1 danno per ogni livello oltre il primo, scendere dalla scala no. Si passa attraverso gli alleati, non attraverso i nemici.
  // A parità di azioni si preferisce il percorso con meno danno, poi il più corto. I salti che manderebbero K.O. non si propongono.
  arrivi(i, mosse = 1) {
    const p = this.pedine[i], P = this.pianta, inizio = { k: chiave(p.r, p.c), m: 1, u: 0, d: 0, da: null };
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
        const danno = e.d + (su <= -2 && P.scale.get(kk) !== opposta ? -su - 1 : 0), costo = 1 + Math.max(0, su);
        if (danno >= p.integrita || costo > p.passo) continue;
        if (e.u + costo <= p.passo) coda.push({ k: kk, m: e.m, u: e.u + costo, d: danno, da: e });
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
        this.attiva = a.i; this.azioni = AZIONI; p.inGuardia = false; if (p.energia < p.vis) { p.energia++; } ev.push({ tipo: 'attivato', i: a.i }); break;
      }
      case 'muovi': {
        if (this.attiva < 0) no('Prima attiva un campione');
        const v = this.arrivi(this.attiva, 1).get(chiave(a.r, a.c)); if (!v) no('Non ci arriva con questa azione');
        p.r = a.r; p.c = a.c; p.integrita -= v.danno; this.azioni--; ev.push({ tipo: 'mosso', i: this.attiva, celle: v.celle, danno: v.danno }); break;
      }
      case 'guardia': {
        if (this.attiva < 0) no('Prima attiva un campione'); if (p.inGuardia) no('È già in guardia');
        p.inGuardia = true; this.azioni--; ev.push({ tipo: 'guardia', i: this.attiva }); break;
      }
      case 'fine': if (this.attiva < 0) no('Nessun campione attivo'); this.azioni = 0; break;
      default: no('Azione sconosciuta: ' + a.tipo);
    }
    if (this.attiva >= 0 && this.azioni === 0) this.#chiudi(ev);
    return ev;
  }
  #chiudi(ev) {
    const p = this.pedine[this.attiva]; p.fatto = true;
    if (this.pianta.tipi(p.r, p.c).includes('nodus') && p.energia < p.vis) { p.energia++; ev.push({ tipo: 'nodus', i: this.attiva }); }
    this.attiva = -1; const dopo = altra(p.sq);
    if (this.daFare(dopo).length) this.turno = dopo;
    if (this.pedine.some((q) => !q.fatto)) { ev.push({ tipo: 'turno', sq: this.turno }); return; }
    const zone = Object.fromEntries(Object.keys(this.zone).map((z) => [z, this.controllo(z)])), S = this.squadre;
    for (const sq of Object.values(zone)) if (sq) S[sq].punti++;
    ev.push({ tipo: 'fineRound', n: this.round, zone });
    const meglio = (k) => (S.A[k] === S.B[k] ? null : S.A[k] > S.B[k] ? 'A' : 'B');
    if (this.round === ROUND || (Math.max(S.A.punti, S.B.punti) >= TRAGUARDO && meglio('punti'))) { this.fase = 'fine'; this.vince = meglio('punti') || meglio('hype'); ev.push({ tipo: 'finita', vince: this.vince }); return; }
    const avanti = meglio('punti') || meglio('hype'); // decide chi è indietro; in parità il caso
    this.fase = 'regia'; this.turno = avanti ? altra(avanti) : this.caso() < 0.5 ? 'A' : 'B'; ev.push({ tipo: 'regia', sq: this.turno });
  }
}

// Due squadre a caso senza doppioni; le regole ammettono al massimo 2 campioni dello stesso ruolo
export function squadreACaso(caso = Math.random) {
  const l = Object.keys(CAMPIONI); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(caso() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return { A: l.slice(0, 4), B: l.slice(4) };
}
