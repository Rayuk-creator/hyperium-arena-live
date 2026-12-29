// Il registro di una partita sullo stesso schermo: ogni azione con i numeri usciti e l'impronta dello stato, nello stesso formato dell'online (src/rete/incontro.js).
// Basta a rifare la partita: serve per riprenderla dopo aver chiuso il gioco (src/motore/salvataggio.js) e per i conti della pagella (pagella.js).
// I numeri si annotano solo durante un'azione: quelli che chiede il computer mentre pensa non fanno parte della partita.
import { Pianta } from './pianta.js';
import { Partita } from './partita.js';
import { impronta, pulita } from '../rete/incontro.js';

export class Registro {
  // arena: il numero dell'arena, 0 = «Prima serata»; squadre: { A, B } o null se si scelgono a turno; mappa(arena): la mappa; casi: i numeri della creazione, se la partita si rifà
  constructor({ arena = 0, squadre = null, mappa, caso = Math.random, casi = null }) {
    this.caso = caso; this.azioni = []; this.leggi = casi && [...casi]; this.numeri = []; this.inizio = { arena, squadre: squadre && { A: [...squadre.A], B: [...squadre.B] }, casi: this.numeri };
    this.partita = new Partita(new Pianta(mappa(arena)), squadre && { A: [...squadre.A], B: [...squadre.B] }, () => this.#numero()); this.leggi = this.numeri = null;
  }
  #numero() { if (this.leggi && !this.leggi.length) throw new Error('Mancano i dadi'); const x = this.leggi ? this.leggi.shift() : this.caso(); this.numeri?.push(x); return x; }
  // esegue un'azione e la annota; se non è valida lancia l'errore delle regole e non annota niente
  fai(a) { this.numeri = []; try { const ev = this.partita.fai(a); this.azioni.push({ a: pulita(a), c: this.numeri, h: impronta(this.partita) }); return ev; } finally { this.numeri = null; } }
  salvata() { return { inizio: this.inizio, azioni: this.azioni }; }
}

// Rifà una partita dal suo registro. su(eventi, partita, azione): chiamata dopo ogni azione. Se qualcosa non coincide lancia un errore
export function rifai({ inizio, azioni }, mappa, { caso, su } = {}) {
  const r = new Registro({ ...inizio, mappa, caso });
  for (const { a, c, h } of azioni) { r.leggi = [...c]; let ev; try { ev = r.fai(a); if (r.leggi.length) throw new Error('Dadi in più'); } finally { r.leggi = null; } if (r.azioni.at(-1).h !== h) throw new Error('La partita salvata non coincide'); su?.(ev, r.partita, a); }
  return r;
}
