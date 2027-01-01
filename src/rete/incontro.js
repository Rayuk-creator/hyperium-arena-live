// La partita online, senza grafica e senza collegamento: gira anche in Node (tools/rete/prova_online.mjs).
// Le due pagine hanno ciascuna la sua Partita. Decide sempre chi ospita (squadra blu, A): controlla l'azione, tira i dadi e invia
// l'azione con i numeri usciti; l'altra pagina la ripete con gli stessi numeri e ottiene lo stesso risultato.
// Il registro delle azioni basta a rifare tutta la partita: serve per ricollegarsi e per riprenderla dopo aver chiuso la pagina.
import { N, Pianta } from '../regole/pianta.js';
import { Partita, squadreACaso } from '../regole/partita.js';
import { VERSIONE } from './versione.js';

const intero = (x) => Number.isInteger(x) && x >= -1 && x < 256;
// campi ammessi per ogni azione: quello che arriva dalla rete si ricopia solo se è a posto
const CAMPI = { prendi: ['id'], sponsor: ['id'], colpo: ['celle', 'j'], schiera: ['i', 'r', 'c'], attiva: ['i'], muovi: ['r', 'c'], abilita: ['quale', 'k', 'j'], reagisci: ['si'], ritira: ['dadi'], azione: [], guardia: [], attacca: ['j', 'k'], passo: ['r', 'c'], rientra: ['i', 'r', 'c'], raccogli: [], passa: ['j'], fine: [] };
const GIUSTO = { r: (x) => Number.isInteger(x) && x >= 0 && x < N, c: (x) => Number.isInteger(x) && x >= 0 && x < N, id: (x) => typeof x === 'string' && x.length < 40, quale: (x) => x === 'base' || x === 'tecno', si: (x) => typeof x === 'boolean', celle: (x) => Array.isArray(x) && x.length < 9 && x.every(intero), dadi: (x) => Array.isArray(x) && x.length < 9 && x.every(intero) };
export function pulita(a) {
  if (!a || typeof a !== 'object' || !Object.hasOwn(CAMPI, a.tipo)) return null; const b = { tipo: a.tipo };
  for (const c of CAMPI[a.tipo]) if (a[c] !== undefined && a[c] !== null) { if (!(GIUSTO[c] || intero)(a[c])) return null; b[c] = a[c]; }
  return b;
}
// un numero che riassume lo stato: se le due pagine ne hanno uno diverso, le partite si sono separate
export function impronta(p) {
  const s = JSON.stringify([p.fase, p.round, p.turno, p.attiva, p.azioni, p.attacchi, p.mosso, p.gratis, p.usate, p.squadre, p.scelti, p.premi, p.buio, p.vince, p.sospeso && [p.sospeso.A, p.sospeso.D, p.sospeso.chi], p.reazione && p.reazione.chi,
    p.pedine.map((q) => [q.id, q.r, q.c, q.integrita, q.energia, q.fatto, q.inGuardia, q.radicato, q.registrato, q.muro, q.zampe, q.contrappunto, q.doppione, q.reagito, q.ridotto, q.risuona, q.ko]), p.inizio, [...p.spenti], p.aree.map((a) => [a.tipo, a.i, a.k, a.celle]), [...p.pianta.colpi], [...p.pianta.aggiunte], p.pianta.oggetti.length, p.bandiere.map((b) => [b.k, b.chi])]);
  let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0;
}

export class Incontro {
  // lato: 'A' ospita, 'B' è invitato; invia(messaggio); mappa(arena): la mappa da un seme, 0 = «Prima serata»
  // su: comincia() c'è una partita nuova o ripresa; mosse() ne sono arrivate; libera(motivo) la mossa chiesta non vale; cambia() collegamento, rivincita, uscita; ferma(motivo)
  constructor({ lato, invia, mappa, su, caso = Math.random }) { Object.assign(this, { lato, invia, mappa, su, caso, inizio: null, registro: [], partita: null, coda: [], collegato: false, uscito: false, fermo: '', pronti: { A: false, B: false }, chiesta: false, riprove: 0 }); this.numeri = null; }
  // la Partita prende i numeri da qui: chi ospita li tira e li annota, l'altro (o chi rifà il registro) usa quelli annotati
  #caso = () => { if (this.leggi) { if (!this.leggi.length) throw new Error('Mancano i dadi'); return this.leggi.shift(); } const x = this.caso(); this.numeri?.push(x); return x; };
  #monta() { const { arena, squadre } = this.inizio; this.partita = new Partita(new Pianta(this.mappa(arena)), squadre && { A: [...squadre.A], B: [...squadre.B] }, this.#caso); this.pronti = { A: false, B: false }; this.chiesta = false; }
  #rifai({ a, c, h }) { this.leggi = [...c]; let ev; try { ev = this.partita.fai(a); if (this.leggi.length) throw new Error('Dadi in più'); } finally { this.leggi = null; } if (impronta(this.partita) !== h) throw new Error('Le due partite non coincidono'); return ev; }
  #carica(inizio, registro) { this.inizio = inizio; this.registro = []; this.coda = []; this.leggi = [...inizio.casi]; try { this.#monta(); } finally { this.leggi = null; } for (const x of registro) { this.#rifai(x); this.registro.push(x); } }

  // ---------- chi ospita ----------
  crea({ arena = 0, aCaso = false }) {
    this.opzioni = { arena, aCaso }; const seme = arena === 'caso' || arena === 'mercato' ? (arena === 'mercato' ? 100000 : 0) + 1 + Math.floor(this.caso() * 99999) : 0; // da 100001 in su: Mercato dei Canali
    this.inizio = { id: Math.floor(this.caso() * 2 ** 40).toString(36), arena: seme, squadre: aCaso ? squadreACaso(this.caso) : null, casi: [] }; this.registro = []; this.coda = [];
    this.numeri = []; this.#monta(); this.inizio.casi = this.numeri; this.numeri = null; this.#invia({ t: 'inizio', inizio: this.inizio, l: [] }); this.su.comincia();
  }
  salvata() { return { inizio: this.inizio, registro: this.registro, opzioni: this.opzioni }; }
  riprendi(s) { this.opzioni = s.opzioni; this.#carica(s.inizio, s.registro); this.su.comincia(); }
  // esegue una o più azioni di fila e le invia insieme. Restituisce { ev, errore }: le azioni prima dell'errore valgono
  // di: la squadra che le chiede. Ogni azione vale solo se tocca ancora a lei: una sola richiesta può finire il turno, e quelle dopo muoverebbero i campioni dell'altro
  esegui(l, di = null) {
    const da = this.registro.length, ev = []; let errore = null;
    for (const a of l) { if (di && this.partita.turno !== di) { errore = new Error('Non è il tuo turno'); break; } this.numeri = []; try { ev.push(...this.partita.fai(a)); } catch (e) { errore = e; break; } this.registro.push({ a, c: this.numeri, h: impronta(this.partita) }); }
    this.numeri = null; if (this.registro.length > da) this.#invia({ t: 'mosse', id: this.inizio.id, n: da, l: this.registro.slice(da) }); return { ev, errore };
  }

  // ---------- tutti e due ----------
  // la mossa del giocatore di questa pagina. Chi ospita riceve subito gli eventi, l'invitato li avrà da prossima()
  gioca(l) { l = l.map(pulita); if (this.lato === 'A') return this.esegui(l); this.chiesta = true; this.#invia({ t: 'chiedo', id: this.inizio.id, n: this.registro.length, l }); return null; }
  // la prossima cosa arrivata da mostrare: { ev, a: ultima azione } oppure null
  prossima() {
    while (this.coda.length && !this.fermo) {
      const m = this.coda.shift();
      if (this.lato === 'A') {
        if (m.id !== this.inizio.id || m.n !== this.registro.length) continue; // vecchia: la risposta è già partita
        if (this.partita.turno !== 'B' || this.partita.fase === 'fine') { this.#invia({ t: 'no', testo: 'Non è il tuo turno' }); continue; }
        const { ev, errore } = this.esegui(m.l, 'B'); if (errore) this.#invia({ t: 'no', testo: errore.message }); if (ev.length) return { ev, a: m.l.at(-1) }; continue;
      }
      const ev = []; let a = null; try { for (const x of m) { ev.push(...this.#rifai(x)); this.registro.push(x); a = x.a; } } catch (e) { return this.#separate(e); }
      this.chiesta = false; this.riprove = 0; if (a) return { ev, a };
    }
    return null;
  }
  // non dovrebbe succedere mai: si richiede tutta la partita, una volta sola
  #separate(e) { if (this.riprove++) { this.#ferma(`${e.message}: la partita online non può continuare`); return null; } this.inizio = null; this.registro = []; this.coda = []; this.ciao(); return null; }
  #ferma(t) { this.fermo = t; this.su.ferma(t); }
  #invia(m) { this.invia(m); }
  attesi() { return this.registro.length + this.coda.reduce((t, m) => t + m.length, 0); }
  ciao() { this.#invia({ t: 'ciao', v: VERSIONE, id: this.inizio?.id, n: this.lato === 'B' ? this.attesi() : 0, pronto: this.pronti.B }); }
  filo(si) { if (this.fermo || this.uscito) return; if (si) { if (this.lato === 'B') this.ciao(); } else if (this.collegato) { this.collegato = false; this.su.cambia(); } }
  ancora() { this.pronti[this.lato] = true; this.#invia({ t: 'ancora', id: this.inizio.id }); this.su.cambia(); this.#rivincita(); }
  #rivincita() { if (this.lato === 'A' && this.pronti.A && this.pronti.B) this.crea(this.opzioni); }
  lascia() { this.#invia({ t: 'via' }); }

  arrivato(m) {
    if (!m || typeof m !== 'object' || this.fermo) return;
    if (m.t === 'via') { this.uscito = true; this.collegato = false; return this.su.cambia(); }
    if (m.t === 'versione') return this.#ferma('Le due pagine hanno versioni diverse del gioco: ricaricatele tutte e due e riprovate');
    if (m.t === 'ancora') { if (m.id === this.inizio?.id && this.partita.fase === 'fine') { this.pronti[this.lato === 'A' ? 'B' : 'A'] = true; this.su.cambia(); this.#rivincita(); } return; }
    if (this.lato === 'A') {
      if (m.t === 'ciao') {
        if (m.v !== VERSIONE) { this.#invia({ t: 'versione' }); return this.#ferma('Le due pagine hanno versioni diverse del gioco: ricaricatele tutte e due e riprovate'); }
        this.collegato = true; if (!this.inizio) return this.crea(this.opzioni);
        const uguale = m.id === this.inizio.id && Number.isInteger(m.n) && m.n >= 0 && m.n <= this.registro.length;
        this.#invia(uguale ? { t: 'ci', id: m.id, n: m.n, l: this.registro.slice(m.n), pronto: this.pronti.A } : { t: 'inizio', inizio: this.inizio, l: this.registro, pronto: this.pronti.A });
        if (uguale && m.pronto === true && this.partita.fase === 'fine') { this.pronti.B = true; } this.su.cambia(); return this.#rivincita();
      }
      if (m.t === 'chiedo' && this.partita && Array.isArray(m.l) && m.l.length && m.l.length < 4) { const l = m.l.map(pulita); if (l.includes(null)) return this.#invia({ t: 'no', testo: 'Azione non valida' }); this.coda.push({ id: m.id, n: m.n, l }); this.su.mosse(); }
      return;
    }
    if (m.t === 'inizio') {
      try { this.#carica(m.inizio, m.l); } catch (e) { return void this.#separate(e); }
      this.collegato = true; this.pronti.A = m.pronto === true; return this.su.comincia();
    }
    if (m.t === 'no') { this.chiesta = false; return this.su.libera(String(m.testo).slice(0, 200)); }
    if ((m.t === 'mosse' || m.t === 'ci') && m.id === this.inizio?.id && Array.isArray(m.l)) {
      const n = this.attesi(), torna = m.t === 'ci'; if (m.n > n) return this.ciao(); // ne manca una: la si richiede
      const l = m.l.slice(n - m.n); if (torna) { this.collegato = true; this.pronti.A = m.pronto === true; } if (l.length) this.coda.push(l);
      if (torna) { if (!this.coda.length && this.chiesta) { this.chiesta = false; this.su.libera(''); } this.su.cambia(); } if (l.length) this.su.mosse();
    }
  }
}
