// La partita sullo stesso schermo (contro il computer, in due, puntata della Stagione) si salva dopo ogni azione, dadi compresi: si riprende dal menu.
// Una per tipo: quella libera e quella della Stagione non si pestano i piedi. Vale solo con le stesse regole (src/rete/versione.js).
import { VERSIONE } from '../rete/versione.js';

const DOVE = { libera: 'hyperium-partita', stagione: 'hyperium-stagione-partita' };
// dati: quello che serve a ricominciare oltre alla partita (contro chi, livello) e a descriverla nel menu (round, punti)
export function salvaPartita(tipo, registro, dati) { try { localStorage.setItem(DOVE[tipo], JSON.stringify({ v: VERSIONE, quando: Date.now(), dati, ...registro.salvata() })); } catch { /* memoria piena o non permessa: non si potrà riprendere */ } }
export function togliPartita(tipo) { try { localStorage.removeItem(DOVE[tipo]); } catch { /* come sopra */ } }
// la partita salvata, oppure null; vecchia: è di un'altra versione delle regole e non si può rifare
export function leggiPartita(tipo) { try { const s = JSON.parse(localStorage.getItem(DOVE[tipo])); return s && Array.isArray(s.azioni) && s.inizio && s.dati ? { ...s, vecchia: s.v !== VERSIONE } : null; } catch { return null; } }
