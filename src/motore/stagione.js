// Il pannello della Stagione: iscrizione, prossima puntata, classifica, risultati, albo. Le regole del campionato sono in src/regole/stagione.js, la partita la gioca gioco.js.
import { RIVALI, TU, GIORNATE, SEMIFINALE, FINALE, avversaria, classifica, creaStagione, luogo, posto, registra } from '../regole/stagione.js';
import { LIVELLI } from '../regole/computer.js';
import { CAMPIONI, corto } from '../regole/campioni.js';
import { SPONSOR } from '../regole/sponsor.js';
import { leggiPartita, togliPartita } from './salvataggio.js';
import { T, D } from './lingua.js';

const DOVE = 'hyperium-stagione', el = (tag, testo, classe) => { const e = document.createElement(tag); if (testo !== undefined && testo !== '') e.textContent = testo; if (classe) e.className = classe; return e; };
// G: { $, foto(id), gioca({ arena, livello, rivale, giornata, n }), riprendi(), cambia() }
export function salottoStagione(G) {
  const { $ } = G; let ultima = { attuale: null, albo: [] }; // se la memoria del browser non c'è, la stagione vale finché la pagina resta aperta
  const leggi = () => { try { const x = JSON.parse(localStorage.getItem(DOVE)); if (x?.albo && (!x.attuale || (x.attuale.v === 1 && Array.isArray(x.attuale.calendario)))) ultima = x; } catch { /* come sopra */ } return ultima; };
  const scrivi = (x) => { ultima = x; try { localStorage.setItem(DOVE, JSON.stringify(x)); } catch { /* come sopra */ } };
  const nomeDi = (s, id) => (id === TU ? s.nome : D(RIVALI[id].nome)), turno = (g) => (g === FINALE ? T`Finale` : g === SEMIFINALE ? T`Semifinale` : T`Giornata ${g + 1} di ${GIORNATE}`), dove = (g) => (luogo(g) ? T`Mercato dei Canali, ruba bandiera` : T`Studio Zenit, zone`);
  const arrivo = (p) => (p === 1 ? T`campioni!` : p === 2 ? T`secondi, persa la finale` : p < 5 ? T`fuori in semifinale` : T`${p}º posto`);
  // la partita della giornata lasciata a metà; se è di un'altra giornata o di regole vecchie non vale più
  const aMeta = (s) => { const x = leggiPartita('stagione'); if (!x) return null; if (x.vecchia || !s || s.finita || x.dati.giornata !== s.giornata || x.dati.n !== s.n) { togliPartita('stagione'); return null; } return x; };
  const bottone = (testo, f, si, sotto) => { const b = el('button', testo, si ? 'si' : ''); if (sotto) b.append(el('small', sotto)); b.onclick = f; return b; };

  function iscrizione(x) {
    const nome = Object.assign(el('input'), { id: 'sNome', maxLength: 18, autocomplete: 'off', spellcheck: false, placeholder: T`Debuttanti` }), livello = Object.assign(el('select'), { id: 'sLivello' }), sotto = el('p'); nome.value = x.albo[0]?.nome || '';
    for (const [k, l] of Object.entries(LIVELLI)) livello.append(Object.assign(el('option', D(l.nome)), { value: k })); livello.value = x.albo[0]?.livello || $('gLivello').value; const spiega = () => { sotto.textContent = D(LIVELLI[livello.value].testo); }; livello.onchange = spiega; spiega();
    const f = el('form'), campo = (t, c) => { const l = el('label', t); l.htmlFor = c.id; return [l, c]; }; f.append(...campo(T`Nome della tua squadra`, nome), ...campo(T`Difficoltà del computer`, livello), sotto, Object.assign(el('button', T`Comincia la stagione`, 'si'), { type: 'submit' }));
    f.onsubmit = (e) => { e.preventDefault(); scrivi({ ...x, attuale: creaStagione({ nome: nome.value.replace(/\s+/g, ' ').trim() || T`Debuttanti`, livello: livello.value, n: (x.albo[0]?.n || 0) + 1 }) }); disegna(); };
    return [el('p', T`Sei squadre, cinque giornate: una puntata contro ogni rivale, un po' allo Studio Zenit e un po' al Mercato dei Canali. Le prime quattro vanno in semifinale, poi c'è la finale.`), el('p', T`Le regole sono quelle di sempre: nessun potenziamento, per nessuno. Le rivali hanno solo i loro campioni preferiti.`), f];
  }
  function prossima(s) {
    const id = avversaria(s), R = RIVALI[id], meta = aMeta(s), c = el('section', '', 'sfida'), i = el('div', '', 'volti'); for (const b of R.beniamini) { const v = el('i'); v.style.backgroundImage = `url(${G.foto(b)})`; v.title = CAMPIONI[b].nome; i.append(v); }
    c.append(el('small', `${turno(s.giornata)} · ${dove(s.giornata)}`), el('h3', T`${s.nome} contro ${nomeDi(s, id)}`), el('q', D(R.motto)), i, el('p', T`Preferiti: ${R.beniamini.map((b) => corto(CAMPIONI[b].nome)).join(', ')}. Sponsor: ${SPONSOR[R.sponsor].nome}. Se glieli prendi prima tu, deve arrangiarsi.`),
      meta ? bottone(T`Riprendi la puntata`, () => { chiudi(); G.riprendi(); }, true, descrivi(meta.dati)) : bottone(T`Vai in onda`, () => { chiudi(); G.gioca({ arena: s.arene[s.giornata], livello: s.livello, rivale: id, giornata: s.giornata, n: s.n }); }, true, T`Computer ${D(LIVELLI[s.livello].nome).toLowerCase()}`)); return c;
  }
  function tabella(s) {
    const t = el('table', '', 'classifica'), h = el('tr'); for (const [x, y] of [['', T`posto`], [T`Squadra`], [T`G`, T`giocate`], [T`V`, T`vinte`], [T`N`, T`pareggiate`], [T`P`, T`perse`], ['+/−', T`differenza punti`], [T`Pt`, T`punti`]]) { const c = el('th', x); if (y) c.title = c.ariaLabel = y; h.append(c); } t.append(h);
    classifica(s).forEach((x, i) => { const r = el('tr', '', `${x.id === TU ? 'io' : ''}${i === 3 ? ' taglio' : ''}`), d = x.fatti - x.subiti; r.append(...[i + 1, nomeDi(s, x.id), x.g, x.v, x.n, x.p, d > 0 ? `+${d}` : String(d).replace('-', '−'), x.punti].map((v) => el('td', String(v)))); t.append(r); }); return t;
  }
  function risultati(s, g) {
    const c = el('section', '', 'risultati'); c.append(el('h3', turno(g))); for (const e of s.esiti[g]) { const r = el('p', '', e.a === TU ? 'io' : ''), patta = e.pa === e.pb && (e.passa || e.vince); r.append(el(e.vince === e.a || e.passa === e.a ? 'b' : 'span', nomeDi(s, e.a)), el('em', `${e.pa} – ${e.pb}`), el(e.vince === e.b || e.passa === e.b ? 'b' : 'span', nomeDi(s, e.b))); if (patta) r.append(el('small', e.vince ? T`per Hype` : T`passa chi era più in alto in classifica`)); c.append(r); }
    const mia = s.esiti[g].find((e) => e.a === TU); if (mia?.vince) { const R = RIVALI[mia.b]; c.append(el('q', D(mia.vince === TU ? R.perde : R.vince)), el('small', D(R.nome))); } return c;
  }
  function albo(x) { const d = el('details'), l = el('ol'); d.append(el('summary', T`Albo delle stagioni`), l); for (const y of x.albo) l.append(Object.assign(el('li', T`Stagione ${y.n}, ${D(LIVELLI[y.livello].nome).toLowerCase()}: ${y.nome}, ${arrivo(y.posto)}` + (y.posto > 1 ? T`. Ha vinto ${D(RIVALI[y.campione].nome)}` : '')))); return d; }
  function disegna() {
    const x = leggi(), s = x.attuale, casa = $('sCorpo'), l = []; $('sTitolo').textContent = s ? T`Stagione ${s.n}` : T`Stagione di Vis-à-Vis`;
    if (!s) l.push(...iscrizione(x));
    else if (s.finita) {
      const p = posto(s), f = el('section', '', p === 1 ? 'sfida vinta' : 'sfida'); f.append(el('small', T`Stagione finita`), el('h3', p === 1 ? T`${s.nome}, campioni di Vis-à-Vis!` : T`${s.nome}: ${arrivo(p)}`), el('p', p === 1 ? T`Sette puntate, un solo nome sul maxischermo: il vostro.` : T`Il titolo va a ${nomeDi(s, s.campione)}. La prossima stagione comincia quando vuoi.`), bottone(T`Nuova stagione`, () => { scrivi({ ...x, attuale: null }); disegna(); }, true)); l.push(f);
      for (let g = FINALE; g >= SEMIFINALE; g--) l.push(risultati(s, g)); l.push(el('h3', T`Classifica delle giornate`), tabella(s));
    } else {
      l.push(prossima(s)); if (s.esiti.length) l.push(risultati(s, s.esiti.length - 1)); l.push(el('h3', T`Classifica`), tabella(s), el('p', T`Vittoria 3 punti, pareggio 1. Le prime quattro vanno in semifinale: prima contro quarta, seconda contro terza.`, 'piccolo'));
      let sicuro = 0; const via = bottone(T`Lascia la stagione`, () => { if (Date.now() < sicuro) { togliPartita('stagione'); scrivi({ ...x, attuale: null }); G.cambia(); return disegna(); } sicuro = Date.now() + 4000; via.textContent = T`Sicuro? La stagione si cancella`; setTimeout(() => { sicuro = 0; via.textContent = T`Lascia la stagione`; }, 4000); }); via.className = 'via'; l.push(via);
    }
    if (x.albo.length) l.push(albo(x)); casa.replaceChildren(...l); G.cambia();
  }
  const descrivi = (d) => (d.round ? T`Round ${d.round} di 5, ${d.A} a ${d.B}` : T`Prima del round 1`);
  function apri() { disegna(); $('stagione').hidden = false; $('stagione').scrollTop = 0; ($('sCorpo').querySelector('button.si') || $('sIndietro')).focus({ preventScroll: true }); }
  function chiudi() { $('stagione').hidden = true; }
  $('gStagione').onclick = apri; $('sIndietro').onclick = () => { chiudi(); $('gStagione').focus(); };
  return {
    apri, descrivi,
    // una puntata è finita: si scrive il risultato, una volta sola
    finita(p, dati) {
      const x = leggi(), s = x.attuale; if (!s || s.finita || dati.n !== s.n || dati.giornata !== s.giornata) return; registra(s, { pa: p.squadre.A.punti, pb: p.squadre.B.punti, vince: p.vince });
      if (s.finita) x.albo = [{ n: s.n, nome: s.nome, livello: s.livello, posto: posto(s), campione: s.campione }, ...x.albo].slice(0, 20); scrivi(x);
    },
    // due parole per il menu
    stato() { const s = leggi().attuale; return !s ? T`Un campionato contro 5 squadre rivali` : s.finita ? T`Stagione finita: ${arrivo(posto(s))}` : `${turno(s.giornata)}: ${nomeDi(s, avversaria(s))}${aMeta(s) ? T`, da finire` : ''}`; },
  };
}
