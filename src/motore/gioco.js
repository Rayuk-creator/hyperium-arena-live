// La partita sullo schermo: collega le regole (src/regole/) al motore 3D. Qui solo comandi e presentazione.
import { Pianta, N, RESISTENZA } from '../regole/pianta.js';
import { Partita, squadreACaso, altra, ROUND, AZIONI, ATTACCHI } from '../regole/partita.js';
import { scegli } from '../regole/computer.js';
import { IMPATTO, SCHEGGE } from './effetti.js';
import { pannelloTiro } from './tiro.js';

const NOME = { A: 'blu', B: 'rossa' }, FERMA = Symbol('partita chiusa'), MIRA = 0x3ee0d0;
const COPERTURE = { cassa: 'la cassa', muretto: 'il muretto', distributore: 'il distributore', vetrata: 'la vetrata' };
const danni = (n) => (n === 1 ? '1 danno' : `${n} danni`);
export function avviaGioco(E) {
  const $ = E.$, tiro = pannelloTiro($('tiro'));
  let p = null, ped = [], computer = null, scelto = -1, meta = null, mira = null, arrivi = new Map(), bersagli = new Map(), occupato = false, giro = 0, esito = null, puntata = '', inquadrata = null, inTiro = false, saltato = false, punti = { A: 0, B: 0 }, vita = [], etichette = [];
  const attesa = (ms) => { const mio = giro; return new Promise((f, no) => setTimeout(() => (mio === giro ? f() : no(FERMA)), ms * E.velocita)); };
  const guarda = (x, z) => E.inquadra(x * 0.85, z * 0.72); // un po' verso il centro, per vedere più arena che bordo
  const rc = (k) => [Math.floor(k / N), k % N], q = (i) => p.pedine[i], umano = () => p && p.turno !== computer && !occupato && p.fase !== 'fine';
  const piazza = () => p.fase === 'schieramento' || p.fase === 'rientro', posti = () => (p.fase === 'rientro' ? p.postiRientro(p.turno) : p.posti[p.turno].filter((k) => p.libero(k))), gratis = () => p.gratis && p.attiva === scelto && !saltato;

  async function nuova(contro) {
    const mio = ++giro; occupato = true; computer = contro ? 'B' : null; scelto = -1; meta = mira = null; arrivi = new Map(); esito = null; inTiro = false; E.st.gioco = true; punti = { A: 0, B: 0 };
    document.body.classList.remove('menu'); document.body.classList.add('partita');
    const mappa = $('gArena').value === 'caso' ? globalThis.HyperiumArene.generaArena(1 + Math.floor(Math.random() * 99999)) : E.serata;
    E.pedine.slice().forEach(E.togliPedina); E.primoPiano(null); E.monta(mappa); pulisci(); $('segni').replaceChildren();
    p = new Partita(new Pianta(mappa), squadreACaso()); ped = []; vita = p.pedine.map((x) => x.integrita);
    etichette = p.pedine.map((x) => { const d = document.createElement('div'), b = document.createElement('b'), i = document.createElement('i'), s = document.createElement('span'); d.className = 'vita ' + x.sq; d.hidden = true; b.append(i, document.createElement('u')); d.append(b, s); $('segni').append(d); return d; });
    for (const [i, x] of p.pedine.entries()) { const k = await E.creaPedina(x.id, E.COLORI[x.sq]); if (mio !== giro) { E.togliPedina(k); return; } k.i = i; k.dir = [0, x.sq === 'A' ? 1 : -1]; E.mostraPedina(k, false); ped.push(k); }
    E.gira(Math.PI); inquadrata = null; // si guarda dal lato dei blu
    occupato = false; E.vista.zoomA = Math.max(0.6, Math.min(1.3, innerWidth / 640)); prossimo();
  }
  function pulisci() { for (const n of ['arrivi', 'danno', 'meta', 'strada', 'posti', 'nemici', 'mira', 'riparo']) E.evidenzia(n, null); E.fx?.linea(null); }
  function menu() { giro++; p = null; occupato = inTiro = false; E.st.gioco = false; pulisci(); $('segni').replaceChildren(); document.body.classList.remove('partita'); document.body.classList.add('menu'); $('chiudi').click(); }

  // ---------- turno ----------
  function prossimo() {
    const mio = giro; if (!p) return; scelto = -1; meta = mira = null; arrivi = new Map(); bersagli = new Map(); inTiro = false; pulisci(); punti = { A: p.squadre.A.punti, B: p.squadre.B.punti }; p.pedine.forEach((x, i) => { vita[i] = x.integrita; });
    if (p.attiva >= 0) scelto = p.attiva; if (!p.gratis) saltato = false;
    if (piazza()) { const s = p.posti[p.turno], [r, c] = rc(s[Math.floor(s.length / 2)]); if (inquadrata !== p.fase + p.turno) { inquadrata = p.fase + p.turno; centraCella(r, c); } }
    else if (p.fase === 'attivazioni' && scelto < 0 && inquadrata !== 'gioco') { inquadrata = 'gioco'; E.inquadra(0, 0); }
    if (p.turno !== computer && p.fase === 'rientro') seleziona(p.daFare(p.turno)[0]); else if (p.turno !== computer && scelto >= 0) seleziona(scelto); else disegna();
    if (p.fase !== 'fine' && p.turno === computer) { occupato = true; disegna(); attesa(p.attiva >= 0 ? 250 : 650).then(() => { occupato = false; return fai(scegli(p)); }).catch((e) => { if (e !== FERMA) throw e; }); }
  }
  function centraCella(r, c) { const k = ped.find((x) => x.r === r && x.c === c && x.s.gruppo.visible); if (k) guarda(k.pos.x, k.pos.z); else guarda((c + (r & 1) / 2 - 7.75) * 64, (r - 7.5) * 55.4); }
  async function fai(a) {
    let ev; const mio = giro; try { ev = p.fai(a); } catch (e) { E.avviso(e.message); return; }
    occupato = true; pulisci(); meta = mira = null; if (a.tipo === 'attacca') inTiro = true; else disegna();
    try { for (const e of ev) { await mostra(e); if (mio !== giro) return; } } catch (e) { if (e === FERMA) return; throw e; }
    occupato = false; prossimo();
  }
  async function mostra(e) {
    const k = ped[e.i], x = p.pedine[e.i];
    if (e.tipo === 'schierato' || e.tipo === 'rientrato') { vita[e.i] = x.massimo; k.dir = [0, x.sq === 'A' ? 1 : -1]; E.posa(k, x.r, x.c); if (e.tipo === 'rientrato') { E.avviso(`${x.nome} torna in arena`); await sfarfalla(k, true); } await attesa(150); }
    else if (e.tipo === 'attivato') { E.primoPiano(k); if (x.sq === computer) { guarda(k.pos.x, k.pos.z); await attesa(350); } }
    else if (e.tipo === 'mosso') {
      const [r, c] = rc(e.celle.at(-1)); if (x.sq === computer) centraCella(r, c);
      await new Promise((f) => { k.arrivo = f; E.percorri(k, e.celle); if (!k.via.length) f(); }); Object.assign(k, { r, c });
      if (e.danno) { vita[e.i] -= e.danno; scritta(k, `−${e.danno}`, 'danno'); E.avviso(`${x.nome} salta giù e perde ${e.danno} Integrità`); } coloraZone();
    } else if (e.tipo === 'attacco') await attacco(e);
    else if (e.tipo === 'copertura') await copertura(e);
    else if (e.tipo === 'spinto') {
      await new Promise((f) => { k.arrivo = f; E.spingi(k, e.celle); }); const [r, c] = rc(e.celle.at(-1)); Object.assign(k, { r, c });
      if (e.danno) { vita[e.i] = Math.max(0, vita[e.i] - e.danno); scritta(k, `−${e.danno} caduta`, 'danno'); } else scritta(k, e.tirato ? 'Tirato' : 'Spinto'); coloraZone(); await attesa(300);
    } else if (e.tipo === 'radicato') { scritta(k, 'Radicato', 'verde'); E.fx.scintille(petto(k, -30), [0x9fe6ff, 0x7ed28a], 12, 50); await attesa(350); }
    else if (e.tipo === 'ko') {
      vita[e.i] = 0; const s = altra(x.sq); scritta(k, 'K.O.', 'ko'); await E.anima(k, 'ko', { fps: 9 }); punti[s]++; tabellone(); E.esulta(s); E.avviso(`${x.nome} è K.O.: 1 punto alla squadra ${NOME[s]}. Rientra a fine round`); await attesa(700); await sfarfalla(k, false); k.azione = null; coloraZone();
    } else if (e.tipo === 'guardia') { if (x.sq === computer) E.avviso(`${x.nome} si mette in guardia`); }
    else if (e.tipo === 'nodus') E.avviso(`${x.nome} assorbe 1 Vis dal Nodus`);
    else if (e.tipo === 'round') { ped.forEach((y) => { y.spento = false; }); E.avviso(`Round ${e.n} di ${ROUND}. Comincia la squadra ${NOME[e.sq]}`); await attesa(500); }
    else if (e.tipo === 'fineRound') {
      inTiro = false; const v = Object.values(e.zone), a = v.filter((s) => s === 'A').length, b = v.filter((s) => s === 'B').length; punti = { A: punti.A + a, B: punti.B + b }; disegna(); coloraZone(e.zone);
      E.avviso(`Fine del round ${e.n}. Zone prese: ${a} dai blu, ${b} dai rossi`); if (a !== b) E.esulta(a > b ? 'A' : 'B'); await attesa(2200);
    } else if (e.tipo === 'rientro') { E.avviso(`Rientro: la squadra ${NOME[e.sq]} rimette in arena i suoi K.O.`); await attesa(500); }
    else if (e.tipo === 'finita') { esito = e.vince; if (e.vince) { E.esulta(e.vince); ped.forEach((y, i) => { y.spento = false; if (q(i).sq === e.vince && q(i).r >= 0) E.anima(y, 'vittoria', { fps: 7 }); }); } }
  }
  const petto = (k, su = 0) => k.pos.clone().setY(k.pos.y + 44 + su);
  function bocca(k, a) { const da = petto(k), d = a.clone().sub(da).setY(0).normalize(); return da.addScaledVector(d, 24); }
  const bersaglio = (e) => (e.k === undefined ? petto(ped[e.j]) : E.centro(e.k).setY(E.centro(e.k).y + 20));
  async function attacco(e) {
    const a = ped[e.i], b = e.k === undefined ? ped[e.j] : null, x = q(e.i), segno = bersaglio(e), nome = b ? q(e.j).nome : COPERTURE[p.pianta.copertura(...rc(e.k))];
    E.volta(a, segno.x, segno.z); if (b) E.volta(b, a.pos.x, a.pos.z); if (x.sq === computer) guarda((a.pos.x + segno.x) / 2, (a.pos.z + segno.z) / 2);
    $('cosa').textContent = `${x.nome} attacca ${nome}`; $('cosa').className = x.sq; disegna(); E.evidenzia('mira', [b ? b.r * N + b.c : e.k], MIRA, { fondo: 0.2 });
    await tiro.lancia(e, x.sq, attesa, b ? `Guardia ${q(e.j).guardia}` : '');
    const testo = e.danno ? (b ? danni(e.danno) : `Resistenza −${Math.min(e.danno, E.pianta.resta(...rc(e.k)))}`) : e.A.some((d) => d > 3) ? 'Parato' : 'Mancato'; E.fx.linea(null); E.evidenzia('mira', null);
    await new Promise((fatto, no) => {
      const mio = giro, vai = setTimeout(() => { if (mio !== giro) no(FERMA); }, 6000), colpo = async () => {
        await E.fx.colpo(e.arma.nome === 'Calcio del fucile' ? '' : x.id, bocca(a, segno), segno); if (mio !== giro) return no(FERMA); tiro.esito(testo, e.danno);
        const colori = IMPATTO[x.id]; if (b && e.danno) { vita[e.j] = Math.max(0, vita[e.j] - e.danno); scritta(b, `−${e.danno}`, e.critici ? 'danno forte' : 'danno'); E.fx.scintille(segno, colori, 10 + e.danno * 5, 90); await E.anima(b, 'colpo', { fps: 11 }); } else { if (b) scritta(b, testo); E.fx.scintille(segno, colori, 6, 55, 2.5); }
        clearTimeout(vai); fatto();
      };
      E.anima(a, 'attacco', { fps: 12, colpo });
    });
    await attesa(450);
  }
  async function copertura(e) {
    const k = E.centro(e.k), su = k.clone().setY(k.y + 24), colori = SCHEGGE[e.cosa];
    if (e.resta > 0) { E.fx.scintille(su, colori, 14, 70, 3.5); E.rovina(e.k, e.resta); E.avviso(`Danneggiata ${COPERTURE[e.cosa].replace(/^il /, '').replace(/^la /, '')}: resistenza ${e.resta} su ${RESISTENZA[e.cosa]}`.replace(/^Danneggiata (muretto|distributore)/, 'Danneggiato $1')); }
    else { if (e.cosa === 'vetrata') { E.incrina(e.k); await attesa(300); } E.fx.scintille(su, colori, 46, 150, 5, 420); E.rovina(e.k, 0); const n = COPERTURE[e.cosa]; E.avviso(`Si rompe ${n}${e.cosa === 'vetrata' ? '' : ': restano macerie'}`); }
    await attesa(650);
  }
  async function sfarfalla(k, si) { for (const v of [!si, si, !si, si]) { E.mostraPedina(k, v); await attesa(90); } }
  function coloraZone(ora) { for (const z in p.zone) E.coloraZona(z, p.fase === 'schieramento' ? null : ora ? ora[z] : p.controllo(z)); }

  // ---------- scritte sopra l'arena ----------
  function scritta(k, testo, tipo = '') { const d = document.createElement('div'), s = document.createElement('span'); d.className = 'scritta'; s.className = tipo; s.textContent = testo; d.append(s); $('segni').append(d); d.dove = k.pos.clone().setY(k.pos.y + k.info.altezza + 14); const [x, y] = E.proietta(d.dove.x, d.dove.y, d.dove.z); d.style.transform = `translate(${x}px,${y}px)`; setTimeout(() => d.remove(), 1500); }
  function segni() { // Integrità e stati sotto i piedi di ogni campione; a ogni fotogramma seguono la telecamera
    if (!p) return; for (const d of $('segni').children) if (d.dove) { const [x, y] = E.proietta(d.dove.x, d.dove.y, d.dove.z); d.style.transform = `translate(${x}px,${y}px)`; }
    ped.forEach((k, i) => {
      const d = etichette[i], x = q(i), via = !k.s.gruppo.visible; if (d.hidden !== via) d.hidden = via; if (via) return; const [a, b] = E.proietta(k.pos.x, k.pos.y, k.pos.z); d.style.transform = `translate(${a.toFixed(1)}px,${(b + 15 * E.vista.zoom).toFixed(1)}px)`;
      const stato = `${vita[i]}|${x.inGuardia}|${x.radicato}|${k.spento}`; if (d.stato === stato) return; d.stato = stato; d.classList.toggle('spenta', !!k.spento); d.querySelector('i').style.width = vita[i] / x.massimo * 100 + '%'; d.querySelector('u').textContent = vita[i]; d.lastChild.textContent = [x.inGuardia && 'Guardia', x.radicato && 'Radicato'].filter(Boolean).join(' · ');
    });
  }

  // ---------- scelte del giocatore ----------
  function seleziona(i) {
    scelto = i; meta = mira = null; puntata = ''; pulisci(); const k = ped[i]; arrivi = new Map(); bersagli = new Map();
    if (piazza()) E.evidenzia('posti', posti(), 0xffffff, { fondo: 0.2 });
    else {
      E.primoPiano(k); if (gratis()) p.passiGratis(i).forEach((x) => arrivi.set(x, { mosse: 0, passi: 0, danno: 0, celle: [p.cella(i), x] })); else if (p.attiva !== i || p.azioni) { arrivi = p.arrivi(i, 1); bersagli = p.bersagli(i); }
      const sani = [...arrivi].filter(([, v]) => !v.danno).map(([x]) => x), rischio = [...arrivi].filter(([, v]) => v.danno).map(([x]) => x);
      E.evidenzia('arrivi', [...sani, p.cella(i)], 0xffffff, { fondo: 0.13 }); E.evidenzia('danno', rischio, 0xffb0b8, { fondo: 0.26 }); segnaNemici();
    }
    disegna();
  }
  const segnaNemici = () => E.evidenzia('nemici', [...bersagli.keys()].map((j) => p.cella(j)), MIRA, { fondo: 0.22, dentro: 5 });
  const possibile = (k) => scelto >= 0 && (piazza() ? posti().includes(k) : arrivi.has(k));
  function togliMeta() { if (meta === null && !mira) return; meta = mira = null; for (const n of ['meta', 'strada', 'mira', 'riparo']) E.evidenzia(n, null); E.fx.linea(null); disegna(); }
  function indica(k) {
    togliMeta(); meta = k; const v = piazza() ? null : arrivi.get(k);
    E.evidenzia('strada', v ? v.celle.slice(1, -1) : null, 0xffffff, { riga: 0, fondo: 0.34 }); E.evidenzia('meta', [k], v?.danno ? 0xffb0b8 : 0xffffff, { fondo: 0.4, dentro: 5 }); disegna();
  }
  // mostra il tiro prima di confermare: m = { j } per un nemico, { k } per una copertura
  function indicaTiro(m) {
    togliMeta(); mira = m; const e = bersaglio(m), k = m.k ?? p.cella(m.j); E.evidenzia('mira', [k], MIRA, { fondo: 0.42, spesso: 4 }); if (m.k === undefined && m.t.copertura !== null) E.evidenzia('riparo', [m.t.copertura], 0xffffff, { fondo: 0.3 });
    E.fx.linea(petto(ped[scelto]), e, MIRA); const x = q(scelto); tiro.anteprima(m.t, x.sq, { base: x, bersaglio: m.k === undefined ? q(m.j) : null }); disegna();
  }
  const puoTirare = () => umano() && scelto >= 0 && p.fase === 'attivazioni' && !gratis() && (p.attiva !== scelto || (p.azioni > 0 && p.attacchi < ATTACCHI));
  // quello che si può colpire sotto il dito: prima il nemico disegnato lì, poi la copertura dell'esagono
  function colpibile(k, pedina) {
    if (!puoTirare()) return null; const j = pedina?.i ?? (k >= 0 ? p.chi(...rc(k)) : -1); if (j >= 0) return bersagli.has(j) ? { j, t: bersagli.get(j) } : null;
    if (k < 0 || !p.pianta.bloccato(...rc(k))) return null; const t = p.tiroCopertura(scelto, k); return t.no ? null : { k, t };
  }
  const stesso = (a, b) => a && b && a.j === b.j && a.k === b.k;
  async function conferma() {
    if (!umano() || scelto < 0) return; const i = scelto;
    if (mira) return agisci(i, { tipo: 'attacca', j: mira.j, k: mira.k });
    if (meta === null) return; const [r, c] = rc(meta);
    if (piazza()) return fai({ tipo: p.fase === 'rientro' ? 'rientra' : 'schiera', i, r, c });
    await agisci(i, { tipo: gratis() ? 'passo' : 'muovi', r, c });
  }
  // il campione si attiva davvero solo con la prima azione: fino ad allora si può cambiare
  async function agisci(i, a) {
    if (p.attiva < 0) { try { p.fai({ tipo: 'attiva', i }); } catch (e) { E.avviso(e.message); return; } }
    await fai(a);
  }
  function tocca(cella, pedina, mouse) {
    if (!p) return; const k = cella ? cella[0] * N + cella[1] : -1, m = meta !== null && meta === k ? null : colpibile(k, pedina);
    if (m) { if (stesso(m, mira)) conferma(); else indicaTiro(m); return; }
    if (umano() && k >= 0 && possibile(k)) { if (mouse || meta === k) { if (meta !== k) indica(k); conferma(); } else indica(k); return; }
    const i = pedina?.i ?? (cella ? p.chi(...cella) : -1);
    if (i >= 0) {
      const x = q(i), no = puoTirare() && x.sq !== p.turno ? p.tiro(scelto, i).no : ''; E.avviso(no ? `${x.nome}: ${no[0].toLowerCase() + no.slice(1)}` : scheda(x, i));
      if (umano() && p.fase === 'attivazioni' && x.sq === p.turno && !x.fatto && p.attiva < 0) seleziona(i); return;
    }
    if (cella) { const no = puoTirare() && p.pianta.resta(...cella) > 0 && p.pianta.resta(...cella) < 9 ? p.tiroCopertura(scelto, k).no : ''; E.avviso(E.descrivi(...cella) + (no ? `. ${no}` : umano() && scelto >= 0 ? '. Fuori portata' : '')); } togliMeta();
  }
  function punta(cella, pedina) { // mouse sopra un esagono o un campione
    const k = cella ? cella[0] * N + cella[1] : -1, chiave = `${k}/${pedina?.i}`; if (chiave === puntata) return; puntata = chiave; if (k < 0 || !umano()) return; // uscendo dall'arena la mossa indicata resta, per premere il pulsante
    const m = colpibile(k, pedina); if (m) { if (!stesso(m, mira)) indicaTiro(m); } else if (possibile(k)) indica(k); else togliMeta();
  }
  const scheda = (x, i) => `${x.nome}, ${x.ruolo}: Integrità ${x.integrita} su ${x.massimo}, Passo ${p.passo(i)}, Guardia ${x.guardia}${x.inGuardia ? ' +1' : ''}, Vis ${x.energia} su ${x.vis}. ${x.armi.map((w) => `${w.nome}: ${w.dadi} dadi, ${w.gittata > 1 ? 'gittata ' + w.gittata : 'mischia'}`).join('; ')}`;

  // ---------- pannello ----------
  const bottone = (t, f, si) => { const b = document.createElement('button'); b.textContent = t; if (si) b.className = 'si'; b.onclick = f; $('azioni').append(b); };
  function tabellone() { $('pA').textContent = punti.A; $('pB').textContent = punti.B; $('quando').textContent = p.fase === 'schieramento' ? 'Schieramento' : p.fase === 'fine' ? 'Finita' : `Round ${Math.max(1, p.fase === 'regia' ? p.round + 1 : p.round)} di ${ROUND}`; }
  function finale() { const { A, B } = p.squadre, [a, b] = [Math.max(A.punti, B.punti), Math.min(A.punti, B.punti)]; return !esito ? `Pareggio, ${a} pari` : a === b ? `${a} pari: vince la squadra ${NOME[esito]} per Hype, ${Math.max(A.hype, B.hype)} a ${Math.min(A.hype, B.hype)}` : `Vince la squadra ${NOME[esito]}, ${a} a ${b}`; }
  function disegna() {
    if (!p) return; const sq = p.turno, mia = umano(); tabellone(); $('tiro').hidden = !inTiro && !mira; $('squadra').hidden = inTiro || !!mira;
    if (inTiro) { $('azioni').replaceChildren(); return; }
    coloraZone(); ped.forEach((k, i) => { k.spento = p.fase === 'attivazioni' && q(i).fatto; });
    const nome = computer === sq ? 'Il computer' : `Squadra ${NOME[sq]}`, x = scelto >= 0 ? q(scelto) : null, v = meta !== null ? arrivi.get(meta) : null; let t;
    if (p.fase === 'fine') t = finale();
    else if (computer === sq) t = p.fase === 'schieramento' ? 'Il computer schiera un campione' : p.fase === 'rientro' ? 'Il computer rimette in arena un campione' : p.attiva >= 0 ? `Il computer gioca con ${q(p.attiva).nome}` : 'Tocca al computer';
    else if (piazza()) t = x ? meta !== null ? `${x.nome} ${p.fase === 'rientro' ? 'rientra' : 'parte'} da qui?` : `${nome}: tocca un esagono per ${p.fase === 'rientro' ? 'far rientrare ' : ''}${x.nome}` : `${nome}: scegli chi schierare`;
    else if (p.fase === 'regia') t = `${nome}: chi comincia il round ${p.round + 1}?`;
    else if (!x) t = `${nome}: scegli chi attivare`;
    else if (mira) t = `${x.nome} contro ${mira.k === undefined ? q(mira.j).nome : COPERTURE[p.pianta.copertura(...rc(mira.k))]}: ${mira.t.arma.nome}`;
    else if (gratis()) t = `${x.nome} può spostarsi gratis di 1 esagono`;
    else { const a = p.attiva >= 0 ? p.azioni : AZIONI; t = v ? `${x.nome} si muove di ${v.celle.length - 1} (costo ${v.passi} su ${p.passo(scelto)})${v.danno ? `, cadendo perde ${v.danno} Integrità` : ''}` : `${x.nome}: ${a === 1 ? 'resta 1 azione' : `restano ${a} azioni`}. Tocca dove andare${bersagli.size ? ' o chi colpire' : ''}`; }
    $('cosa').textContent = t; $('cosa').className = p.fase === 'fine' ? esito || '' : sq;

    const lista = p.pedine.map((_, i) => i).filter((i) => q(i).sq === sq); $('squadra').replaceChildren(...(p.fase === 'fine' || p.fase === 'regia' ? [] : lista.map((i) => {
      const y = q(i), b = document.createElement('button'), via = piazza() ? y.r >= 0 : y.fatto; b.disabled = !mia || via || (p.attiva >= 0 && p.attiva !== i); b.setAttribute('aria-pressed', scelto === i); b.title = scheda(y, i);
      const f = document.createElement('i'), n = document.createElement('strong'), d = document.createElement('small'); f.style.backgroundImage = `url(${E.foto(y.id)})`; n.textContent = y.nome.split(' ')[0]; d.textContent = p.fase === 'schieramento' && via ? 'schierato' : y.ko ? 'K.O.' : via && p.fase === 'attivazioni' ? 'fatto' : `Int. ${y.integrita}/${y.massimo}`; b.append(f, n, d);
      b.onclick = () => { if (!umano()) return; if (ped[i].s.gruppo.visible) guarda(ped[i].pos.x, ped[i].pos.z); seleziona(i); }; return b;
    })));
    $('azioni').replaceChildren();
    if (p.fase === 'fine') { bottone('Rigioca', () => nuova(computer !== null), true); bottone('Menu', menu); return; }
    if (!mia) return;
    if (p.fase === 'regia') { bottone(computer ? 'Comincio io' : `Squadra ${NOME[sq]}`, () => fai({ tipo: 'comincia', sq }), true); bottone(computer ? 'Comincia il computer' : `Squadra ${NOME[altra(sq)]}`, () => fai({ tipo: 'comincia', sq: altra(sq) })); return; }
    if (mira) { bottone('Attacca', conferma, true); bottone('Annulla', togliMeta); return; }
    if (meta !== null) bottone(p.fase === 'rientro' ? 'Rientra qui' : p.fase === 'schieramento' ? 'Schiera qui' : 'Muovi qui', conferma, true);
    if (gratis()) { bottone('Resta qui', () => { if (!p.azioni) return agisci(scelto, { tipo: 'fine' }); saltato = true; seleziona(scelto); }); return; }
    if (p.fase === 'attivazioni' && x) { if (!x.inGuardia || p.attiva < 0) bottone('Guardia', () => agisci(scelto, { tipo: 'guardia' })); bottone('Fine attivazione', () => agisci(scelto, { tipo: 'fine' })); }
  }
  function aggiorna(t) { // l'anello del campione in gioco pulsa
    ped.forEach((k, i) => { if (!p) return; const on = i === scelto || i === p.attiva; k.anello.material.opacity = k.spento ? 0.35 : on ? 0.75 + 0.25 * Math.sin(t * 6) : 0.9; const g = on ? 1.18 + 0.06 * Math.sin(t * 6) : 1; k.anello.scale.set(g, g, 1); });
  }

  $('gComputer').onclick = () => nuova(true); $('gDue').onclick = () => nuova(false); $('esci').onclick = menu; $('almenu').onclick = menu;
  $('gLibera').onclick = async () => { giro++; p = null; document.body.classList.remove('menu', 'partita'); await E.provaLibera(); };
  $('svelto').onclick = () => { E.velocita = E.velocita === 1 ? 0.2 : 1; $('svelto').setAttribute('aria-pressed', E.velocita !== 1); };
  addEventListener('keydown', (e) => { if (e.key === 'Enter' && p && document.activeElement?.tagName !== 'BUTTON') conferma(); });
  return { tocca, punta, aggiorna, segni, nuova, menu, get partita() { return p; }, get occupato() { return occupato; }, conferma, seleziona, indica, indicaTiro, colpibile, prossimo, fai, get vita() { return vita; } };
}
