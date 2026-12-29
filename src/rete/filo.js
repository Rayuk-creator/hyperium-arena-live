// Il collegamento diretto tra le due pagine con PeerJS, come in Smokestack Symphony. Porta messaggi e si ricollega da solo; non sa niente della partita.
const LIBRERIA = 'lib/peerjs/peerjs.min.js', NOME = 'hyperium-', LETTERE = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // niente I e O: si confondono con 1 e 0
const PEZZO = 12000, SILENZIO = 10000; // un canale dati porta al massimo circa 16 kB per volta; dopo 10 secondi di silenzio il collegamento è perso
// il battito, ogni 2,5 secondi: '.' il giocatore è nel gioco, ',' la pagina è aperta ma non si vede (altra app, schermo spento, riquadro di itch.io chiuso), '~' la pagina si chiude
const QUI = '.', FUORI = ',', CHIUDO = '~', FERMO = 3000; // dopo 3 secondi senza un fotogramma il gioco non è sullo schermo, anche se il browser non lo dice
export const LUNGO = 5, valido = (c) => c.length === LUNGO && [...c].every((x) => LETTERE.includes(x));
const estrai = (n) => { const v = crypto.getRandomValues(new Uint32Array(n)); return [...v].map((x) => LETTERE[x % LETTERE.length]).join(''); };
export const nuovoCodice = () => estrai(LUNGO), nuovoSegno = () => estrai(12);
const carica = () => (globalThis.Peer ? Promise.resolve() : new Promise((si, no) => { const s = document.createElement('script'); s.src = LIBRERIA; s.onload = si; s.onerror = () => no(new Error('libreria')); document.head.append(s); }));

export class Filo {
  // ospite: chi crea la partita; segno: riconosce questa pagina; altro: il segno dell'amico, se è già noto (partita ripresa)
  // su: codice(c), stato(collegato), messaggio(m), errore(testo, grave), amico(segno)
  constructor({ ospite, codice, segno, altro = null, tieni = false, su }) { Object.assign(this, { ospite, codice, segno, altro, tieni, su, peer: null, canale: null, chiuso: false, aperto: false, sentito: 0, chiamato: 0, fuori: false, via: false, quadro: 0, fermi: 0 }); } // fuori: l'altro non è nel gioco; via: non ci sono io
  async apri() {
    try { await carica(); } catch { this.su.errore('Non riesco a caricare il collegamento: controlla internet.', true); return; } if (this.chiuso) return;
    this.#peer(); this.orologio = setInterval(() => this.#giro(), 1000); this.torna = () => { if (!document.hidden) this.quadro = this.visibile = Date.now(); this.#giro(!document.hidden && !this.aperto); }; document.addEventListener('visibilitychange', this.torna);
    this.saluta = () => { if (this.aperto) this.#batti(CHIUDO); }; addEventListener('pagehide', this.saluta); const quadro = () => { if (this.chiuso) return; this.quadro = Date.now(); requestAnimationFrame(quadro); }; quadro();
  }
  #peer() {
    const P = globalThis.Peer, opz = { debug: 0, ...globalThis.HYPERIUM_RETE }, p = this.ospite ? new P(NOME + this.codice, opz) : new P(opz); this.peer = p;
    p.on('open', () => { if (this.ospite) this.su.codice(this.codice); else this.#chiama(); });
    p.on('connection', (c) => this.#arriva(c));
    p.on('disconnected', () => setTimeout(() => { if (this.peer === p && !p.destroyed && p.disconnected && !this.chiuso) p.reconnect(); }, 1500));
    p.on('error', (e) => {
      if (this.chiuso || this.peer !== p) return;
      if (e.type === 'unavailable-id') { p.destroy(); if (!this.tieni) this.codice = nuovoCodice(); else this.su.errore('Riapro la partita con lo stesso codice…'); setTimeout(() => { if (!this.chiuso) this.#peer(); }, this.tieni ? 3000 : 0); }
      else if (e.type === 'peer-unavailable') this.su.errore(this.visto ? '' : 'Nessuna partita con questo codice: controlla che il tuo amico la tenga aperta. Riprovo…');
      else if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) { this.su.errore('Non riesco a raggiungere il server del collegamento: controlla internet. Riprovo…'); if (p.destroyed) setTimeout(() => { if (!this.chiuso && this.peer === p) this.#peer(); }, 4000); }
      else if (e.type === 'browser-incompatible') this.su.errore('Questo browser non permette il collegamento diretto: prova con Chrome, Firefox o Safari aggiornati.', true);
      else if (e.type !== 'webrtc') this.su.errore(`Errore del collegamento: ${e.type}`);
    });
  }
  #chiama() { if (!this.peer?.open) return; this.chiamato = Date.now(); this.#lega(this.peer.connect(NOME + this.codice, { reliable: true, serialization: 'raw', metadata: { segno: this.segno } })); }
  // chi ospita accetta un solo amico; se è lui che torna, il canale nuovo prende il posto del vecchio
  #arriva(c) {
    const s = c.metadata?.segno; if (!this.ospite || typeof s !== 'string' || s.length > 40 || (this.altro && s !== this.altro)) { c.on('open', () => { c.send(JSON.stringify([0, 1, '"pieno"'])); setTimeout(() => c.close(), 1000); }); return; }
    if (!this.altro) { this.altro = s; this.su.amico(s); } this.#lega(c);
  }
  #lega(c) {
    const vecchio = this.canale; this.canale = c; if (vecchio && vecchio !== c) { this.#giu(); try { vecchio.close(); } catch { /* già chiuso */ } } let pezzi = [];
    const mio = () => this.canale === c && !this.chiuso, su = () => { if (!mio() || this.aperto) return; this.sentito = Date.now(); this.fuori = false; this.battito = 0; this.aperto = this.visto = true; this.su.stato(true); };
    c.on('open', su); c.on('close', () => { if (mio()) this.#giu(); }); c.on('error', () => { if (mio()) this.#giu(); });
    c.on('data', (d) => {
      if (!mio()) return; this.sentito = Date.now(); if (d === QUI || d === FUORI) { this.fuori = d === FUORI; return; } if (d === CHIUDO) return this.#giu(); if (!this.aperto) su();
      try { const [i, n, t] = JSON.parse(d); if (typeof t !== 'string' || t.length > PEZZO || !Number.isInteger(n) || n < 1 || n > 200) { pezzi = []; return; } if (i !== pezzi.length) { pezzi = []; if (i !== 0) return; } pezzi.push(t); if (pezzi.length < n) return; const m = JSON.parse(pezzi.join('')); pezzi = [];
        if (m === 'pieno') { this.su.errore('Questa partita ha già due giocatori.', true); this.chiudi(); return; } queueMicrotask(() => { if (mio()) this.su.messaggio(m); }); } catch { pezzi = []; }
    });
  }
  #batti(x) { try { this.canale.send(x); } catch { /* si vede dal silenzio */ } }
  #giu() { if (!this.aperto) return; this.aperto = false; this.su.stato(false); }
  invia(m) { const c = this.canale; if (!this.aperto || !c?.open) return false; const s = JSON.stringify(m), n = Math.ceil(s.length / PEZZO); try { for (let i = 0; i < n; i++) c.send(JSON.stringify([i, n, s.slice(i * PEZZO, (i + 1) * PEZZO)])); return true; } catch { return false; } }
  #giro(subito) {
    if (this.chiuso) return; const ora = Date.now(); this.fermi = ora - this.quadro > FERMO ? this.fermi + 1 : 0; const via = document.hidden || !innerWidth || this.fermi > 1; if (via !== this.via) { this.via = via; this.battito = 0; } // chi esce o torna lo dice subito
    if (this.aperto && ora - (this.battito || 0) > 2500) { this.battito = ora; this.#batti(via ? FUORI : QUI); }
    if (this.aperto && !document.hidden && ora - this.sentito > SILENZIO && ora - (this.visibile || 0) > 3000) { this.#batti(CHIUDO); this.#giu(); } if (document.hidden) this.visibile = ora; // al ritorno dallo sfondo si dà all'altro il tempo di farsi sentire
    if (!this.ospite && !this.aperto && (ora - this.chiamato > 8000 || (subito && ora - this.chiamato > 1500))) { if (this.peer?.disconnected && !this.peer.destroyed) this.peer.reconnect(); else this.#chiama(); }
  }
  // chiudi(ultimo): un ultimo messaggio, poi si chiude
  chiudi(ultimo) { if (this.chiuso) return; if (ultimo) this.invia(ultimo); this.chiuso = true; clearInterval(this.orologio); if (this.torna) document.removeEventListener('visibilitychange', this.torna); if (this.saluta) removeEventListener('pagehide', this.saluta); const p = this.peer; setTimeout(() => p?.destroy(), ultimo ? 600 : 0); }
}
