// La partita sullo schermo: collega le regole (src/regole/) al motore 3D. Qui solo comandi e presentazione.
import { Pianta, N } from '../regole/pianta.js';
import { Partita, squadreACaso, altra, ROUND } from '../regole/partita.js';
import { scegli } from '../regole/computer.js';

const NOME = { A: 'blu', B: 'rossa' };
export function avviaGioco(E) {
  const $ = E.$, attesa = (ms) => new Promise((f) => setTimeout(f, ms * E.velocita));
  let p = null, ped = [], computer = null, scelto = -1, meta = null, arrivi = new Map(), occupato = false, giro = 0, esito = null, puntata = -1;
  const guarda = (x, z) => E.inquadra(x * 0.85, z * 0.72); // un po' verso il centro, per vedere più arena che bordo
  const rc = (k) => [Math.floor(k / N), k % N], q = (i) => p.pedine[i], umano = () => p && p.turno !== computer && !occupato && p.fase !== 'fine';

  async function nuova(contro) {
    const mio = ++giro; occupato = true; computer = contro ? 'B' : null; scelto = -1; meta = null; arrivi = new Map(); esito = null; E.st.gioco = true;
    document.body.classList.remove('menu'); document.body.classList.add('partita');
    const mappa = $('gArena').value === 'caso' ? globalThis.HyperiumArene.generaArena(1 + Math.floor(Math.random() * 99999)) : E.serata;
    E.pedine.slice().forEach(E.togliPedina); E.primoPiano(null); E.monta(mappa); pulisci();
    p = new Partita(new Pianta(mappa), squadreACaso()); ped = [];
    for (const [i, x] of p.pedine.entries()) { const k = await E.creaPedina(x.id, E.COLORI[x.sq]); if (mio !== giro) { E.togliPedina(k); return; } k.i = i; k.dir = [0, x.sq === 'A' ? 1 : -1]; E.mostraPedina(k, false); ped.push(k); }
    E.gira(Math.PI); inquadrata = null; // si guarda dal lato dei blu
    occupato = false; E.vista.zoomA = Math.max(0.6, Math.min(1.3, innerWidth / 640)); prossimo();
  }
  function pulisci() { for (const n of ['arrivi', 'danno', 'meta', 'strada', 'posti']) E.evidenzia(n, null); }
  function menu() { giro++; p = null; occupato = false; E.st.gioco = false; pulisci(); document.body.classList.remove('partita'); document.body.classList.add('menu'); $('chiudi').click(); }

  // ---------- turno ----------
  function prossimo() {
    const mio = giro; if (!p) return; scelto = -1; meta = null; arrivi = new Map(); pulisci();
    if (p.attiva >= 0) scelto = p.attiva;
    if (p.fase === 'schieramento') { const s = p.posti[p.turno]; const [r, c] = rc(s[Math.floor(s.length / 2)]), k = E.pianta; if (inquadrata !== p.turno) { inquadrata = p.turno; centraCella(r, c, k); } }
    else if (p.fase === 'attivazioni' && scelto < 0 && inquadrata !== 'gioco') { inquadrata = 'gioco'; E.inquadra(0, 0); }
    if (p.turno !== computer && scelto >= 0) seleziona(scelto); else disegna();
    if (p.fase !== 'fine' && p.turno === computer) { occupato = true; disegna(); (async () => { await attesa(p.attiva >= 0 ? 250 : 650); if (mio !== giro) return; occupato = false; await fai(scegli(p)); })(); }
  }
  let inquadrata = null;
  function centraCella(r, c) { const k = ped.find((x) => x.r === r && x.c === c); if (k) guarda(k.pos.x, k.pos.z); else guarda((c + (r & 1) / 2 - 7.75) * 64, (r - 7.5) * 55.4); }
  async function fai(a) {
    const mio = giro; let ev; try { ev = p.fai(a); } catch (e) { E.avviso(e.message); return; }
    occupato = true; pulisci(); meta = null; disegna();
    for (const e of ev) { await mostra(e); if (mio !== giro) return; }
    occupato = false; prossimo();
  }
  async function mostra(e) {
    const k = ped[e.i], x = p.pedine[e.i];
    if (e.tipo === 'schierato') { E.posa(k, x.r, x.c); await attesa(150); }
    else if (e.tipo === 'attivato') { E.primoPiano(k); if (x.sq === computer) { guarda(k.pos.x, k.pos.z); await attesa(350); } }
    else if (e.tipo === 'mosso') {
      const fine = e.celle.at(-1), [r, c] = rc(fine); if (x.sq === computer) { centraCella(r, c); }
      await new Promise((f) => { k.arrivo = f; E.percorri(k, e.celle); if (!k.via.length) f(); }); Object.assign(k, { r, c });
      if (e.danno) E.avviso(`${x.nome} salta giù e perde ${e.danno} Integrità`); coloraZone();
    } else if (e.tipo === 'guardia') { if (x.sq === computer) E.avviso(`${x.nome} si mette in guardia`); }
    else if (e.tipo === 'nodus') E.avviso(`${x.nome} assorbe 1 Vis dal Nodus`);
    else if (e.tipo === 'round') { ped.forEach((y) => { y.spento = false; }); E.avviso(`Round ${e.n} di ${ROUND}. Comincia la squadra ${NOME[e.sq]}`); await attesa(500); }
    else if (e.tipo === 'fineRound') {
      const v = Object.values(e.zone), a = v.filter((s) => s === 'A').length, b = v.filter((s) => s === 'B').length; disegna();
      E.avviso(`Fine del round ${e.n}. Zone prese: ${a} dai blu, ${b} dai rossi`); if (a !== b) E.esulta(a > b ? 'A' : 'B'); await attesa(2200);
    } else if (e.tipo === 'finita') { esito = e.vince; if (e.vince) E.esulta(e.vince); }
  }
  function coloraZone() { for (const z in p.zone) E.coloraZona(z, p.fase === 'schieramento' ? null : p.controllo(z)); }

  // ---------- scelte del giocatore ----------
  function seleziona(i) {
    scelto = i; meta = null; puntata = -2; pulisci(); const k = ped[i];
    if (p.fase === 'schieramento') E.evidenzia('posti', p.posti[p.turno].filter((x) => p.libero(x)), 0xffffff, { fondo: 0.2 });
    else {
      E.primoPiano(k); arrivi = p.arrivi(i, 1); const sani = [...arrivi].filter(([, v]) => !v.danno).map(([x]) => x), rischio = [...arrivi].filter(([, v]) => v.danno).map(([x]) => x);
      E.evidenzia('arrivi', [...sani, p.pedine[i].r * N + p.pedine[i].c], 0xffffff, { fondo: 0.13 }); E.evidenzia('danno', rischio, 0xffb0b8, { fondo: 0.26 });
    }
    disegna();
  }
  const possibile = (k) => scelto >= 0 && (p.fase === 'schieramento' ? p.posti[p.turno].includes(k) && p.libero(k) : arrivi.has(k));
  function indica(k) {
    meta = k; const v = p.fase === 'schieramento' ? null : arrivi.get(k);
    E.evidenzia('strada', v ? v.celle.slice(1, -1) : null, 0xffffff, { riga: 0, fondo: 0.34 }); E.evidenzia('meta', [k], v?.danno ? 0xffb0b8 : 0xffffff, { fondo: 0.4, dentro: 5 }); disegna();
  }
  async function conferma() {
    if (!umano() || meta === null || scelto < 0) return; const [r, c] = rc(meta), i = scelto;
    if (p.fase === 'schieramento') return fai({ tipo: 'schiera', i, r, c });
    await agisci(i, { tipo: 'muovi', r, c });
  }
  // il campione si attiva davvero solo con la prima azione: fino ad allora si può cambiare
  async function agisci(i, a) {
    if (p.attiva < 0) { try { p.fai({ tipo: 'attiva', i }); } catch (e) { E.avviso(e.message); return; } }
    await fai(a);
  }
  function tocca(cella, pedina, mouse) {
    if (!p) return; const k = cella ? cella[0] * N + cella[1] : -1;
    if (umano() && k >= 0 && possibile(k)) { if (mouse || meta === k) { if (meta !== k) indica(k); conferma(); } else indica(k); return; }
    const i = pedina?.i ?? (cella ? p.chi(...cella) : -1);
    if (i >= 0) {
      const x = q(i); E.avviso(scheda(x));
      if (umano() && p.fase === 'attivazioni' && x.sq === p.turno && !x.fatto && p.attiva < 0) seleziona(i); return;
    }
    if (cella) E.avviso(E.descrivi(...cella) + (umano() && scelto >= 0 ? '. Fuori portata' : '')); if (meta !== null) { meta = null; E.evidenzia('meta', null); E.evidenzia('strada', null); disegna(); }
  }
  function punta(cella) { // mouse sopra un esagono
    const k = cella ? cella[0] * N + cella[1] : -1; if (k === puntata) return; puntata = k; if (k < 0 || !umano()) return; // uscendo dall'arena la mossa indicata resta, per premere il pulsante
    if (possibile(k)) indica(k); else if (meta !== null) { meta = null; E.evidenzia('meta', null); E.evidenzia('strada', null); disegna(); }
  }
  const scheda = (x) => `${x.nome}, ${x.ruolo}: Passo ${x.passo}, Guardia ${x.guardia}${x.inGuardia ? ' +1' : ''}, Integrità ${x.integrita} su ${x.massimo}, Vis ${x.energia} su ${x.vis}`;

  // ---------- pannello ----------
  const bottone = (t, f, si) => { const b = document.createElement('button'); b.textContent = t; if (si) b.className = 'si'; b.onclick = f; $('azioni').append(b); };
  function disegna() {
    if (!p) return; const sq = p.turno, mia = umano(); $('pA').textContent = p.squadre.A.punti; $('pB').textContent = p.squadre.B.punti; coloraZone();
    $('quando').textContent = p.fase === 'schieramento' ? 'Schieramento' : p.fase === 'fine' ? 'Finita' : `Round ${Math.max(1, p.fase === 'regia' ? p.round + 1 : p.round)} di ${ROUND}`;
    ped.forEach((k, i) => { k.spento = p.fase === 'attivazioni' && q(i).fatto; });
    const nome = computer === sq ? 'Il computer' : `Squadra ${NOME[sq]}`, x = scelto >= 0 ? q(scelto) : null, v = meta !== null ? arrivi.get(meta) : null; let t;
    if (p.fase === 'fine') t = esito ? `Vince la squadra ${NOME[esito]}, ${Math.max(p.squadre.A.punti, p.squadre.B.punti)} a ${Math.min(p.squadre.A.punti, p.squadre.B.punti)}` : `Pareggio, ${p.squadre.A.punti} pari`;
    else if (computer === sq) t = p.fase === 'schieramento' ? 'Il computer schiera un campione' : p.attiva >= 0 ? `Il computer muove ${q(p.attiva).nome}` : 'Tocca al computer';
    else if (p.fase === 'schieramento') t = x ? meta !== null ? `${x.nome} parte da qui?` : `${nome}: tocca un esagono per ${x.nome}` : `${nome}: scegli chi schierare`;
    else if (p.fase === 'regia') t = `${nome}: chi comincia il round ${p.round + 1}?`;
    else if (!x) t = `${nome}: scegli chi attivare`;
    else { const a = p.attiva >= 0 ? p.azioni : 3; t = v ? `${x.nome} si muove di ${v.celle.length - 1} (costo ${v.passi} su ${x.passo})${v.danno ? `, cadendo perde ${v.danno} Integrità` : ''}` : `${x.nome}: ${a === 1 ? 'resta 1 azione' : `restano ${a} azioni`}. Tocca dove andare`; }
    $('cosa').textContent = t; $('cosa').className = p.fase === 'fine' ? esito || '' : sq;

    const lista = p.pedine.map((_, i) => i).filter((i) => q(i).sq === sq); $('squadra').replaceChildren(...(p.fase === 'fine' || p.fase === 'regia' ? [] : lista.map((i) => {
      const y = q(i), b = document.createElement('button'), via = p.fase === 'schieramento' ? y.r >= 0 : y.fatto; b.disabled = !mia || via || (p.attiva >= 0 && p.attiva !== i); b.setAttribute('aria-pressed', scelto === i); b.title = scheda(y);
      const f = document.createElement('i'), n = document.createElement('strong'), d = document.createElement('small'); f.style.backgroundImage = `url(${E.foto(y.id)})`; n.textContent = y.nome.split(' ')[0]; d.textContent = via ? (p.fase === 'schieramento' ? 'schierato' : 'fatto') : `Passo ${y.passo}`; b.append(f, n, d);
      b.onclick = () => { if (!umano()) return; if (ped[i].s.gruppo.visible) guarda(ped[i].pos.x, ped[i].pos.z); seleziona(i); }; return b;
    })));
    $('azioni').replaceChildren();
    if (p.fase === 'fine') { bottone('Rigioca', () => nuova(computer !== null), true); bottone('Menu', menu); return; }
    if (!mia) return;
    if (p.fase === 'regia') { bottone(computer ? 'Comincio io' : `Squadra ${NOME[sq]}`, () => fai({ tipo: 'comincia', sq }), true); bottone(computer ? 'Comincia il computer' : `Squadra ${NOME[altra(sq)]}`, () => fai({ tipo: 'comincia', sq: altra(sq) })); return; }
    if (meta !== null) bottone(p.fase === 'schieramento' ? 'Schiera qui' : 'Muovi qui', conferma, true);
    if (p.fase === 'attivazioni' && x) { if (!x.inGuardia || p.attiva < 0) bottone('Guardia', () => agisci(scelto, { tipo: 'guardia' })); bottone('Fine attivazione', () => agisci(scelto, { tipo: 'fine' })); }
  }
  function aggiorna(t) { // l'anello del campione in gioco pulsa
    ped.forEach((k, i) => { if (!p) return; const on = i === scelto || i === p.attiva; k.anello.material.opacity = k.spento ? 0.35 : on ? 0.75 + 0.25 * Math.sin(t * 6) : 0.9; const g = on ? 1.18 + 0.06 * Math.sin(t * 6) : 1; k.anello.scale.set(g, g, 1); });
  }

  $('gComputer').onclick = () => nuova(true); $('gDue').onclick = () => nuova(false); $('esci').onclick = menu; $('almenu').onclick = menu;
  $('gLibera').onclick = async () => { giro++; p = null; document.body.classList.remove('menu', 'partita'); await E.provaLibera(); };
  $('svelto').onclick = () => { E.velocita = E.velocita === 1 ? 0.2 : 1; $('svelto').setAttribute('aria-pressed', E.velocita !== 1); };
  addEventListener('keydown', (e) => { if (e.key === 'Enter' && p && document.activeElement?.tagName !== 'BUTTON') conferma(); });
  return { tocca, punta, aggiorna, nuova, menu, get partita() { return p; }, get occupato() { return occupato; }, conferma, seleziona, indica };
}
