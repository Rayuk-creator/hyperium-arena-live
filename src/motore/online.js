// Il salotto online: crea una partita, entra con un codice, riprende quella rimasta a metà. Mette insieme Incontro (la partita) e Filo (il collegamento).
import { Incontro } from '../rete/incontro.js';
import { T, D } from './lingua.js';
import { Filo, LUNGO, nuovoCodice, nuovoSegno, valido } from '../rete/filo.js';

const SITO = 'https://rayuk-creator.github.io/hyperium-arena-live/', DOVE = 'hyperium-online', SCADE = 24 * 3600e3, PAZIENZA = 5 * 60e3; // una partita a metà si può riprendere entro un giorno
const leggi = () => { try { const s = JSON.parse(localStorage.getItem(DOVE)); return s && Date.now() - s.quando < SCADE && valido(s.codice) ? s : null; } catch { return null; } };
const scrivi = (s) => { try { if (s) localStorage.setItem(DOVE, JSON.stringify({ ...s, quando: Date.now() })); else localStorage.removeItem(DOVE); } catch { /* niente memoria: non si potrà riprendere */ } };

// itch.io non dà ai giochi il permesso degli appunti: lì si copia alla vecchia maniera, da una casella di testo
function copiaVecchia(testo) { const t = Object.assign(document.createElement('textarea'), { value: testo, readOnly: true }), prima = document.activeElement; t.style.cssText = 'position:fixed;top:0;opacity:0;user-select:text;-webkit-user-select:text'; document.body.append(t); t.select(); const fatto = document.execCommand('copy'); t.remove(); prima?.focus(); if (!fatto) throw new Error('copia'); }

// G: quello che serve dalla partita sullo schermo (gioco.js)
export function salottoOnline(G) {
  const { $ } = G; let filo = null, inc = null, luce = null;
  const stato = (t) => { $('rStato').textContent = D(t); }, pannello = (attesa) => { $('rScelta').hidden = attesa; $('rAttesa').hidden = true; };
  // lo schermo resta acceso mentre si aspetta l'avversario
  const sveglio = async () => { try { if (inc && !luce && !document.hidden) { luce = await navigator.wakeLock.request('screen'); luce.addEventListener('release', () => { luce = null; }); } } catch { /* non disponibile */ } };
  document.addEventListener('visibilitychange', sveglio);
  function salva() { if (!inc || !filo) return; if (inc.partita?.fase === 'fine') return scrivi(null); if (inc.lato === 'B') { if (inc.inizio) scrivi({ lato: 'B', codice: filo.codice, segno: filo.segno }); } else if (inc.inizio) scrivi({ lato: 'A', codice: filo.codice, segno: filo.segno, altro: filo.altro, partita: inc.salvata() }); }
  // ---------- l'avversario non c'è: avviso fisso, e dopo 5 minuti di attesa la partita si mette da parte ----------
  let manca = '', dal = 0, atteso = 0, giro = 0, sicuro = 0; const tempo = (ms, su = Math.ceil) => { const s = Math.max(0, su(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  function guarda() {
    const ora = Date.now(), p = inc?.partita, passo = Math.min(2000, ora - giro), casa = $('assente'); giro = ora; if (document.hidden) return; // mentre non ci sono io, l'attesa non conta
    const caso = !p || inc.uscito || inc.fermo || p.fase === 'fine' ? '' : !inc.collegato ? 'perso' : filo.fuori ? 'fuori' : '';
    if (caso !== manca) { if (!caso && !casa.hidden && inc?.collegato && p?.fase !== 'fine') G.avviso(T`L'avversario è tornato`); if (!manca || !caso) { dal = ora; atteso = 0; } manca = caso; }
    if (!manca || ora - dal < 1200) { casa.hidden = true; sicuro = 0; return; } // un'assenza brevissima non si segnala
    const fermo = manca === 'perso' || p.turno !== inc.lato, salvata = !!leggi(), scade = fermo && salvata && filo.visto; if (fermo) atteso += passo; if (scade && atteso > PAZIENZA) return daParte(T`L'avversario non è tornato: la partita è da parte. Si riprende con il pulsante qui sopra, entro 24 ore.`);
    $('aTitolo').textContent = `${manca === 'fuori' ? T`L'avversario è fuori dal gioco` : navigator.onLine === false ? T`Sei senza internet` : filo.visto ? T`Avversario scollegato` : T`Aspetto l'avversario`} · ${tempo(ora - dal, Math.floor)}`;
    $('aTesto').textContent = !fermo ? T`Tu puoi continuare: quando torna vede le tue mosse.` : `${T`La partita riprende da sola quando torna.`}${scade ? ` ${T`Tra ${tempo(PAZIENZA - atteso)} la partita si mette da parte.`}` : ''}`;
    $('aParte').hidden = !fermo || !salvata; $('aChiudi').hidden = !fermo; if (ora > sicuro) $('aChiudi').textContent = T`Chiudi la partita`; casa.hidden = false;
  }
  setInterval(guarda, 500);
  function daParte(t) { salva(); chiudi(); G.menu(); apri(); stato(t); } // resta salvata: tutti e due la riprendono con lo stesso codice
  $('aParte').onclick = () => daParte(T`Partita messa da parte. Si riprende con il pulsante qui sopra, entro 24 ore.`);
  $('aChiudi').onclick = () => { if (Date.now() < sicuro) { sicuro = 0; return G.menu(); } sicuro = Date.now() + 4000; $('aChiudi').textContent = T`Sicuro? Finisce per tutti e due`; };
  function chiudi(ultimo) { filo?.chiudi(ultimo); filo = inc = null; $('assente').hidden = true; manca = ''; luce?.release().catch(() => {}); }
  function apri() {
    pannello(false); const qui = /claude/.test(location.hostname); $('rCrea').disabled = qui; $('rForma').lastElementChild.disabled = qui; // le pagine di Claude non permettono collegamenti verso l'esterno
    stato(qui ? T`Da questa pagina l'online non può funzionare: apri il gioco dal suo sito.` : ''); $('rete').hidden = false; const s = leggi(); $('rRiprendi').hidden = !s; if (s) $('rRiprendi').textContent = T`Riprendi la partita ${s.codice}`;
    const c = location.hash.slice(1).toUpperCase(); if (valido(c)) $('rScrivi').value = c; ($('rRiprendi').hidden ? $('rCrea') : $('rRiprendi')).focus();
  }
  function comincia(lato, { codice = nuovoCodice(), segno = nuovoSegno(), altro = null, partita = null } = {}) {
    chiudi(); pannello(true); stato(lato === 'A' ? T`Preparo la partita…` : T`Mi collego…`); const mio = {};
    const io = (f) => (...x) => { if (filo === mio.filo) f(...x); }; // quello che arriva da un collegamento già chiuso non conta
    const nuovo = inc = new Incontro({ lato, mappa: G.arena, invia: (m) => { mio.filo?.invia(m); }, su: {
      comincia: () => { $('rete').hidden = true; salva(); sveglio(); G.entra(nuovo); }, mosse: () => G.mosse(), libera: (t) => G.libera(t), cambia: () => { if (nuovo.uscito) scrivi(null); G.cambia(); guarda(); },
      ferma: (t) => { chiudi(); G.menu(); pannello(false); $('rRiprendi').hidden = !leggi(); $('rete').hidden = false; stato(t); } } });
    const gioca = nuovo.gioca.bind(nuovo), prossima = nuovo.prossima.bind(nuovo); nuovo.gioca = (l) => { const r = gioca(l); salva(); return r; }; nuovo.prossima = () => { const r = prossima(); if (r) salva(); return r; };
    nuovo.opzioni = { arena: ['caso', 'mercato'].includes($('gArena').value) ? $('gArena').value : 0, aCaso: $('gSquadre').value === 'caso' };
    filo = mio.filo = new Filo({ ospite: lato === 'A', codice, segno, altro, tieni: !!partita, su: {
      codice: io((c) => { if (nuovo.inizio) return; $('rCodice').textContent = c; $('rAttesa').hidden = false; stato(T`Aspetto il tuo amico…`); }), amico: io(salva),
      stato: io((si) => { if (si && !nuovo.inizio) stato(T`Collegato!`); nuovo.filo(si); }), messaggio: io((m) => nuovo.arrivato(m)),
      errore: io((t, grave) => { if (!t) return; if (!$('rete').hidden) { stato(t); if (grave) pannello(false); } else G.avviso(D(t)); if (grave) { if (!nuovo.inizio) chiudi(); } }) } });
    if (partita) { try { nuovo.riprendi(partita); } catch { scrivi(null); chiudi(); G.menu(); pannello(false); $('rRiprendi').hidden = true; $('rete').hidden = false; stato(T`Questa partita è di una versione precedente del gioco: non si può riprendere.`); return; } }
    mio.filo.apri();
  }
  $('gOnline').onclick = apri;
  $('rCrea').onclick = () => { scrivi(null); comincia('A'); };
  $('rRiprendi').onclick = () => { const s = leggi(); if (s) comincia(s.lato === 'A' ? 'A' : 'B', s); };
  $('rScrivi').oninput = () => { $('rScrivi').value = $('rScrivi').value.toUpperCase().replace(/[^A-Z]/g, ''); };
  $('rForma').onsubmit = (e) => { e.preventDefault(); const c = $('rScrivi').value; if (!valido(c)) return stato(T`Il codice ha ${LUNGO} lettere, senza I e O.`); const s = leggi(); comincia('B', { codice: c, segno: s?.lato === 'B' && s.codice === c ? s.segno : undefined }); };
  $('rLink').onclick = async () => {
    const url = `${/github\.io$|^localhost$|^127\./.test(location.hostname) ? location.href.split(/[?#]/)[0] : SITO}#${filo?.codice || ''}`; // dentro itch.io l'indirizzo della pagina non si può mandare a un amico
    if (navigator.share) { try { await navigator.share({ title: 'Hyperium: Arena Live', text: T`Sfidami a Hyperium: Arena Live! Codice ${filo?.codice}`, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { try { await navigator.clipboard.writeText(url); } catch { copiaVecchia(url); } stato(T`Link copiato: mandalo al tuo amico. Aspetto che si colleghi…`); } catch { stato(T`Non riesco a copiare il link: digli il codice ${filo?.codice}.`); }
  };
  $('rIndietro').onclick = () => { if (filo) { chiudi(); return apri(); } $('rete').hidden = true; $('gOnline').focus(); };
  if (location.hash && valido(location.hash.slice(1).toUpperCase())) apri(); // si arriva dal link di un amico: basta premere «Entra»
  // chi esce dalla partita avvisa l'altro: è finita per tutti e due
  return { esci() { if (!inc) return; scrivi(null); chiudi({ t: 'via' }); }, get filo() { return filo; } };
}
