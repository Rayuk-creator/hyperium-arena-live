// Le abilità dei campioni, dalle schede in docs/campioni/. Ognuna si usa indicando un esagono.
// scatto: muove il campione, quindi chi ha la bandiera ed è circondato deve prima sganciarsi (_sgancia in partita.js)
// ordina: muove un alleato, v.j: se è lui a essere circondato con la bandiera, il tiro lo fa lui
// doppio: vale due volte, su due alleati diversi; la seconda non costa azioni e resta pronta fino a fine attivazione (puoSecondo in partita.js)
// scelte(p, i): Map da esagono a dettagli (percorso, area, tiro…); fai(p, i, k, v, ev): l'effetto; vuoto: perché non si può usare quando non c'è scelta
import { DIREZIONI, N, RESISTENZA, dentro, distanza, vicino } from './pianta.js';
import { BUIO } from './sponsor.js';

const rc = (k) => [Math.floor(k / N), k % N], ch = (r, c) => r * N + c;
const vicini = (k) => DIREZIONI.map((d) => vicino(...rc(k), d)).filter(([r, c]) => dentro(r, c)).map(([r, c]) => ch(r, c));
const tutte = Array.from({ length: N * N }, (_, k) => k);
const inVista = (p, i, raggio) => { const a = p.cella(i); return tutte.filter((k) => distanza(a, k) <= raggio && p.pianta.vista(a, k).libera); };
// un esagono e i 6 intorno, sullo stesso livello
export const area = (p, k) => { const [r, c] = rc(k), l = p.pianta.lv; return [k, ...vicini(k)].filter((x) => l[Math.floor(x / N)][x % N] === l[r][c]); };
const oggetto = (p, k) => p.daBandiera(k) || p.pianta.tipi(...rc(k)).some((t) => ['nodus', 'scala', 'portale', 'console', 'ascensore', 'nucleo'].includes(t));
// un campione che si attiva spegne i propri effetti: il suo vecchio doppione non occupa più l'esagono
const libero = (p, i, k) => p.libero(k, i);
const dentroArea = (p, celle, f) => p.pedine.map((q, j) => j).filter((j) => p.pedine[j].r >= 0 && celle.includes(p.cella(j)) && f(p.pedine[j]));

// Movimenti che non provocano Reazioni. passa(su, kk, da): il costo del passo, o null se non si può; arriva: controllo sull'esagono finale
function strade(p, i, n, { passa, nemici = false, cade = false }) {
  const q = p.pedine[i], k0 = p.cella(i), lv = p.pianta.lv, meglio = new Map([[k0, { u: 0, d: 0, celle: [k0] }]]); let coda = [meglio.get(k0)]; const visti = new Map([[k0, [[0, 0]]]]);
  while (coda.length) {
    const dopo = [];
    for (const e of coda) for (const kk of vicini(e.celle.at(-1))) {
      const k = e.celle.at(-1), [r, c] = rc(kk); if (e.celle.includes(kk) || p.pianta.bloccato(r, c) || (!nemici && p.sbarrato(kk, q.sq))) continue;
      const costo = passa(lv[r][c] - lv[Math.floor(k / N)][k % N], kk, k), u = e.u + costo, d = e.d + (cade ? p.caduta(k, kk) : 0); if (costo === null || u > n || d >= q.integrita) continue;
      const v = visti.get(kk) || []; if (v.some(([a, b]) => a <= u && b <= d)) continue; v.push([u, d]); visti.set(kk, v);
      const x = { u, d, celle: [...e.celle, kk] }, m = meglio.get(kk); if (!m || d < m.d || (d === m.d && u < m.u)) meglio.set(kk, x); dopo.push(x);
    }
    coda = dopo;
  }
  return meglio;
}
function mete(p, i, n, { arriva = () => true, ...come }) {
  const k0 = p.cella(i); return new Map([...strade(p, i, n, come)].filter(([k]) => k !== k0 && libero(p, i, k) && arriva(k)).map(([k, v]) => [k, { celle: v.celle, danno: v.d, passi: v.u }]));
}
const livello = (p, k) => p.pianta.lv[Math.floor(k / N)][k % N], fatica = (p, k) => p.pianta.fatica(...rc(k)); // macerie e acqua
const muovi = (modo, cade = false) => (p, i, k, v, ev) => p._cammina(i, v.celle, { reazioni: false, cade, modo }, ev);
const posaArea = (tipo, raggio) => ({ scelte: (p, i) => new Map(inVista(p, i, raggio).map((k) => [k, { area: area(p, k) }])), metti: (p, i, k, v, ev) => { p.aree.push({ tipo, i, k, celle: v.area }); ev.push({ tipo: 'area', cosa: tipo, i, k, celle: v.area }); } });
// siepi e blocchi di schiuma: al massimo 2 a testa, poi sparisce il più vecchio
const crea = (tipo) => ({
  vuoto: 'nessun esagono libero entro 3 esagoni in vista',
  scelte: (p, i) => new Map(inVista(p, i, 3).filter((k) => libero(p, i, k) && !p.pianta.resta(...rc(k)) && !oggetto(p, k)).map((k) => [k, {}])),
  fai(p, i, k, v, ev) {
    const mie = [...p.pianta.aggiunte].filter(([, a]) => a.i === i && a.tipo === tipo); if (mie.length > 1) { p.pianta.togli(mie[0][0]); ev.push({ tipo: 'sciolta', k: mie[0][0], cosa: tipo }); }
    p.pianta.aggiungi(k, tipo, i); ev.push({ tipo: 'creata', i, k, cosa: tipo });
  },
});
const occhio = posaArea('occhio', 8), STRADA = 8; // STRADA: quanti esagoni fa al massimo il raggio della Rifrazione, prima e dopo la piega
const fioritura = posaArea('fioritura', 5), lanterna = posaArea('lanterna', 4), ignifuga = posaArea('ignifuga', 4);

// un alleato in vista entro `raggio` esagoni fa subito un Muovi di `passi`, con le stesse regole (Reazioni comprese), anche se ha già giocato. con: per ogni arrivo, chi ci può andare; tranne: chi ha già avuto il suo ordine
const ordine = (modo, passi, raggio) => ({ ordina: true, passi, raggio,
  vuoto: `nessun alleato in vista entro ${raggio} esagoni che possa muoversi`,
  scelte(p, i, tranne = -1) {
    const a = p.cella(i), m = new Map(); for (const j of dentroArea(p, tutte, (q) => q.sq === p.pedine[i].sq)) {
      const b = p.cella(j); if (j === i || j === tranne || distanza(a, b) > this.raggio || !p.pianta.vista(a, b).libera) continue;
      for (const [k, v] of p.arrivi(j, 1, p.passiAbilita(j, this.passi), true)) { if (!m.has(k)) m.set(k, { con: new Map() }); m.get(k).con.set(j, { ...v, j }); }
    }
    for (const v of m.values()) Object.assign(v, [...v.con.values()][0]); return m; // senza indicarne uno, il primo
  },
  fai(p, i, k, v, ev) { p._cammina(v.j, v.celle, { reazioni: true, cade: true, modo }, ev); },
});

export const ABILITA = {
  // ---------- base ----------
  muro: { vuoto: '', scelte: (p, i) => new Map([[p.cella(i), { subito: true }]]), fai(p, i, k, v, ev) { p.pedine[i].muro = true; ev.push({ tipo: 'muro', i }); } },
  // al massimo 1 livello di differenza a ogni passo e tra partenza e arrivo
  balzo: { scatto: true, vuoto: 'nessun esagono raggiungibile', scelte: (p, i) => { const l = livello(p, p.cella(i)); return mete(p, i, p.passiAbilita(i, 3), { passa: (su, k) => (Math.abs(su) > 1 ? null : 1 + fatica(p, k)), arriva: (k) => Math.abs(livello(p, k) - l) < 2 }); }, fai: muovi('balzo') },
  zampe: { vuoto: '', scelte: (p, i) => new Map([[p.cella(i), { subito: true }]]), fai(p, i, k, v, ev) { p.pedine[i].zampe = true; ev.push({ tipo: 'zampe', i }); } },
  registrazione: {
    vuoto: 'nessun nemico in vista entro 8 esagoni', scelte: (p, i) => { const a = p.cella(i), m = new Map(); p.pedine.forEach((q, j) => { if (q.sq !== p.pedine[i].sq && q.r >= 0 && !q.registrato && distanza(a, p.cella(j)) <= 8 && p.pianta.vista(a, p.cella(j)).libera) m.set(p.cella(j), { j }); }); return m; },
    fai(p, i, k, v, ev) { p.pedine[v.j].registrato = true; ev.push({ tipo: 'registrato', i: v.j }); },
  },
  // si sale fino a 2 livelli rispetto alla partenza; scendere non fa mai danni
  filo: { scatto: true, vuoto: 'nessun esagono raggiungibile', scelte: (p, i) => { const l = livello(p, p.cella(i)); return mete(p, i, p.passiAbilita(i, 3), { passa: (su, k) => (su > 2 || livello(p, k) - l > 2 ? null : 1 + fatica(p, k)) }); }, fai: muovi('filo') },
  siepe: crea('siepe'), schiuma: crea('schiuma'),
  // cura e ripara a 1 livello di differenza al massimo; per il blocco di schiuma conta il piano su cui poggia, come quando lo si colpisce
  gel: {
    vuoto: 'nessuno da curare e niente da riparare qui accanto',
    scelte(p, i) {
      const m = new Map(), a = p.cella(i); p.pedine.forEach((q, j) => { if (q.sq === p.pedine[i].sq && q.r >= 0 && (j === i || p.pianta.aPortata(a, p.cella(j))) && (q.integrita < q.massimo || q.radicato)) m.set(p.cella(j), { j, cura: Math.min(2, q.massimo - q.integrita) }); });
      for (const k of vicini(a)) { const x = p.pianta.resta(...rc(k)), t = p.pianta.copertura(...rc(k)); if (!m.has(k) && x > 0 && x < RESISTENZA[t] && Math.abs(p.pianta.base(...rc(k)) - livello(p, a)) < 2) m.set(k, { ripara: Math.min(2, RESISTENZA[t] - x), resta: x, cosa: t }); } return m;
    },
    fai(p, i, k, v, ev) { if (v.j === undefined) { ev.push({ tipo: 'riparata', k, cosa: v.cosa, resta: p.pianta.ripara(k, 2) }); return; } p._cura(v.j, 2, ev, i); if (p.pedine[v.j].radicato) { p.pedine[v.j].radicato = 0; ev.push({ tipo: 'liberato', i: v.j }); } },
  },
  // attraversa tutti e ignora macerie e acqua, ma non sale; le cadute valgono come al solito
  scivolata: { scatto: true, vuoto: 'nessun esagono raggiungibile', scelte: (p, i) => mete(p, i, p.passiAbilita(i, 4), { nemici: true, cade: true, passa: (su) => (su > 0 ? null : 1) }), fai: muovi('scivolata', true) },

  // un Muovi più corto, con le stesse regole (Reazioni comprese): negli esagoni che lascia resta il vapore, fino alla sua prossima attivazione
  scia: { scatto: true, vuoto: 'nessun esagono raggiungibile', scelte: (p, i) => p.arrivi(i, 1, p.passiAbilita(i, 3)), fai(p, i, k, v, ev) { p._cammina(i, v.celle, { reazioni: true, cade: true, scia: true, modo: 'scia' }, ev); } },

  // il raggio piega una volta, in un esagono libero in vista: vista e coperture si contano da lì, il vapore su tutta la strada. Sempre 3 dadi: niente A fuoco né altezza. Prende di sorpresa: 1 dado di difesa in meno. Il gioco propone la piega che fa più danni in media, poi la strada più corta
  rifrazione: {
    attacco: true, vuoto: 'nessun nemico raggiungibile piegando il raggio', armi: [{ nome: 'Rifrazione', dadi: 3, gittata: STRADA }],
    scelte(p, i) {
      const q = p.pedine[i], a = p.cella(i), { r, c } = q, m = new Map(), max = p.buio ? BUIO : STRADA, bersagli = p.pedine.map((x, j) => j).filter((j) => p.pedine[j].sq !== q.sq && p.pedine[j].r >= 0 && distanza(a, p.cella(j)) <= max).map((j) => ({ j, b: p.cella(j) }));
      if (bersagli.length) for (const k of tutte) {
        const prima = distanza(a, k), l = prima && prima < max ? bersagli.filter((x) => x.b !== k && prima + distanza(k, x.b) <= max) : []; if (!l.length || p.chi(...rc(k)) >= 0 || p.pianta.bloccato(...rc(k)) || !p.pianta.vista(a, k).libera) continue; [q.r, q.c] = rc(k);
        for (const { j, b } of l) { const via = prima + distanza(k, b), w = m.get(b), t = p.tiro(i, j, true, { armi: this.armi, piatto: true, sorpresa: true, da: a }); if (!t.no && (!w || t.prev.media > w.t.prev.media || (t.prev.media === w.t.prev.media && via < w.via))) m.set(b, { j, t, piega: k, via }); }
        q.r = r; q.c = c;
      } return m;
    },
    fai(p, i, k, v, ev) { p.attacchi++; ev.push({ tipo: 'piega', i, k: v.piega, j: v.j }); p._attacca(i, v.j, v.t, ev); },
  },

  impulso: ordine('impulso', 2, 3), // Ordan-13: un alleato, 2 esagoni
  valzer: { ...ordine('valzer', 1, 6), doppio: true }, // Ambrus e Odile: due alleati diversi, 1 esagono a testa; dirigono da lontano: con 3 esagoni ne avevano due a portata 1 attivazione su 5

  // ---------- tecnomagiche ----------
  // si scambia di posto con un alleato in vista entro 4 esagoni, 3 se uno dei due porta la bandiera, che resta a chi ce l'ha. Niente Reazioni, cadute o tiri per sganciarsi
  cambio: {
    vuoto: 'nessun alleato in vista abbastanza vicino',
    scelte: (p, i) => { const a = p.cella(i); return new Map(dentroArea(p, tutte, (q) => q.sq === p.pedine[i].sq).filter((j) => { const b = p.cella(j); return j !== i && distanza(a, b) <= 4 - (p.porta(i) || p.porta(j) ? 1 : 0) && p.pianta.vista(a, b).libera; }).map((j) => [p.cella(j), { j }])); },
    fai(p, i, k, v, ev) { const da = p.cella(i), x = p.pedine[i], y = p.pedine[v.j]; [x.r, x.c] = rc(k); [y.r, y.c] = rc(da); ev.push({ tipo: 'cambio', i, j: v.j, da, k }); for (const j of [i, v.j]) if (p._fiorito(j)) p._radica(j, ev); },
  },
  // due alleati, tutti e due in vista entro 6 esagoni, si scambiano di posto; tra loro al massimo 4 esagoni, 3 se uno porta la bandiera. Per il resto come il Cambio della guardia. k: l'esagono di uno, con: gli altri con cui può scambiarsi
  dama: { raggio: 6,
    vuoto: 'servono due alleati in vista entro 6 esagoni, vicini tra loro',
    scelte(p, i) {
      const a = p.cella(i), l = dentroArea(p, tutte, (q) => q.sq === p.pedine[i].sq).filter((j) => j !== i && distanza(a, p.cella(j)) <= this.raggio && p.pianta.vista(a, p.cella(j)).libera), m = new Map();
      for (const x of l) { const con = new Map(l.filter((j) => j !== x && distanza(p.cella(x), p.cella(j)) <= 4 - (p.porta(x) || p.porta(j) ? 1 : 0)).map((j) => [j, { x, j }])); if (con.size) m.set(p.cella(x), { ...[...con.values()][0], con }); } return m;
    },
    fai(p, i, k, { x, j }, ev) { const a = p.pedine[x], b = p.pedine[j], arrivo = p.cella(j); [a.r, a.c, b.r, b.c] = [b.r, b.c, a.r, a.c]; ev.push({ tipo: 'cambio', i: x, j, da: k, k: arrivo }); for (const y of [x, j]) if (p._fiorito(y)) p._radica(y, ev); },
  },
  // sorveglia un esagono e i 6 intorno fino alla sua prossima attivazione: il primo nemico che ci entra o ci si muove con Muovi o con la Carica riceve un colpo di Fucile ottico, di sorpresa: 1 dado di difesa in meno (_vigila in partita.js)
  occhio: { vuoto: '', scelte: occhio.scelte, fai: occhio.metti },
  carica: { scatto: true,
    attacco: true, vuoto: 'nessun nemico raggiungibile in linea retta entro 3 esagoni', armi: (q) => [{ ...q.armi[0], dadi: q.armi[0].dadi + 1 }], // la rincorsa: 1 dado in più
    scelte(p, i) { // per ogni nemico, il punto d'arrivo con più dadi, poi il più vicino. Sfonda le coperture sulla linea, tranne muretti e maxischermi
      const P = p.pianta, q = p.pedine[i], k0 = p.cella(i), m = new Map(), max = p.passiAbilita(i, 3), alto = (k) => (k === k0 ? livello(p, k) : P.base(...rc(k)));
      for (const d of DIREZIONI) {
        const celle = [k0], sfonda = []; let u = 0, danno = 0;
        while (true) {
          const k = celle.at(-1), [r, c] = vicino(...rc(k), d); if (!dentro(r, c)) break; const kk = ch(r, c), su = alto(kk) - alto(k), rompe = P.resta(r, c) > 0;
          if ((rompe && ['muretto', 'maxischermo'].includes(P.copertura(r, c))) || p.sbarrato(kk, q.sq) || su > 1) break; u += 1 + Math.max(0, su) + fatica(p, kk) + p.trattenuto(k, q.sq); danno += p.caduta(k, kk, -su); if (u > max || danno >= q.integrita) break; celle.push(kk); if (rompe) sfonda.push(P.copertura(r, c));
          if (p.chi(r, c) >= 0 || p.pedine.some((x, j) => x.doppione === kk && j !== i)) continue; const gradino = livello(p, kk) - P.base(r, c); P.lv[r][c] -= gradino; // il tiro si conta con il blocco di schiuma già rotto
          const { r: r0, c: c0 } = q; [q.r, q.c] = [r, c];
          p.pedine.forEach((x, j) => { if (x.sq === q.sq || x.r < 0) return; const t = p.tiro(i, j, true, { armi: this.armi(q) }); if (t.no) return; const w = m.get(p.cella(j)); if (!w || t.attacco > w.t.attacco || (t.attacco === w.t.attacco && celle.length < w.celle.length)) m.set(p.cella(j), { j, t, celle: [...celle], danno, sfonda: [...sfonda] }); });
          q.r = r0; q.c = c0; P.lv[r][c] += gradino;
        }
      } return m;
    },
    fai(p, i, k, v, ev) { p.attacchi++; p._cammina(i, v.celle, { reazioni: true, cade: true, sfonda: true, modo: 'carica', poi: { id: 'carica', j: v.j } }, ev); },
    dopo(p, i, { j }, ev) { if (p.pedine[i].r < 0 || p.pedine[j].r < 0) return; const t = p.tiro(i, j, true, { armi: this.armi(p.pedine[i]) }); if (!t.no) p._attacca(i, j, t, ev); }, // se una Reazione lo ha spinto via può non arrivarci
  },
  fendente: {
    attacco: true, vuoto: 'nessun nemico accanto', armi: (q) => [{ ...q.armi[0], nome: 'Fendente rovente', dadi: q.armi[0].dadi + 2 }],
    scelte(p, i) { const m = new Map(); p.pedine.forEach((q, j) => { const t = p.tiro(i, j, true, { armi: this.armi(p.pedine[i]), ignoraGuardia: true }); if (!t.no) m.set(p.cella(j), { j, t }); }); return m; },
    fai(p, i, k, v, ev) { p.attacchi++; p._attacca(i, v.j, v.t, ev); },
  },
  riavvolgi: { // al posto di uno dei 2 attacchi: con Riavvolgi se ne fa al massimo uno
    attacco: true, vuoto: "è già dove ha iniziato, o l'esagono è occupato", scelte: (p, i) => new Map(p.attiva === i && p.inizio !== p.cella(i) && p.libero(p.inizio) ? [[p.inizio, {}]] : []),
    fai(p, i, k, v, ev) { p.attacchi++; p._lascia(i, p.cella(i), ev); salta(p, i, k, 'riavvolgi', ev); },
  },
  doppione: { vuoto: 'nessun esagono libero entro 4 esagoni in vista', scelte: (p, i) => new Map(inVista(p, i, 4).filter((k) => libero(p, i, k)).map((k) => [k, {}])), fai(p, i, k, v, ev) { p.pedine[i].doppione = k; ev.push({ tipo: 'doppione', i, k }); } },
  fioritura: { vuoto: '', scelte: fioritura.scelte, fai(p, i, k, v, ev) { fioritura.metti(p, i, k, v, ev); for (const j of dentroArea(p, v.area, (q) => q.sq !== p.pedine[i].sq)) p._radica(j, ev); } },
  lanterna: { vuoto: '', scelte: lanterna.scelte, fai(p, i, k, v, ev) { lanterna.metti(p, i, k, v, ev); for (const j of dentroArea(p, v.area, (q) => q.sq === p.pedine[i].sq)) p._cura(j, 1, ev, i); } },
  ignifuga: {
    vuoto: '', scelte: ignifuga.scelte,
    fai(p, i, k, v, ev) {
      ignifuga.metti(p, i, k, v, ev); const sq = p.pedine[i].sq;
      for (const j of dentroArea(p, v.area, (q) => q.sq === sq && (q.radicato || q.registrato))) { Object.assign(p.pedine[j], { radicato: 0, registrato: false }); ev.push({ tipo: 'liberato', i: j }); }
      for (const cosa of ['muro', 'zampe', 'contrappunto']) for (const j of dentroArea(p, v.area, (q) => q.sq !== sq && q[cosa])) { p.pedine[j][cosa] = false; ev.push({ tipo: 'spento', i: j, cosa }); } // del Contrappunto si spegne la risposta: la Guardia resta, come quella dell'azione
      p.pedine.forEach((q, j) => { if (q.sq !== sq && v.area.includes(q.doppione)) { ev.push({ tipo: 'spento', i: j, cosa: 'doppione', k: q.doppione }); q.doppione = -1; } });
      for (const a of p.aree) if (a.tipo === 'vapore' && p.pedine[a.i].sq !== sq) { const via = a.celle.filter((x) => v.area.includes(x)); if (via.length) { a.celle = a.celle.filter((x) => !via.includes(x)); ev.push({ tipo: 'spento', i: a.i, cosa: 'vapore', k: via[0], celle: via }); } } // il vapore sparisce solo dove arriva la schiuma
      p.aree = p.aree.filter((a) => { if (a.tipo === 'vapore') return a.celle.length > 0; const via = a.tipo !== 'ignifuga' && p.pedine[a.i].sq !== sq && v.area.includes(a.k); if (via) ev.push({ tipo: 'spento', i: a.i, cosa: a.tipo, k: a.k }); return !via; });
    },
  },
  // porta con sé un alleato accanto: lui finisce nell'ultimo esagono attraversato da lei. Sale 1 livello per volta come con Muovi; con la bandiera, sua o di lui, 1 esagono in meno
  espressa: { scatto: true,
    vuoto: 'nessun alleato accanto, o nessun posto dove portarlo',
    scelte(p, i) {
      const a = p.cella(i), sq = p.pedine[i].sq, m = new Map(), passa = (su, k) => (su > 1 ? null : 1 + Math.max(0, su) + fatica(p, k));
      p.pedine.forEach((q, j) => {
        if (j === i || q.sq !== sq || q.r < 0 || distanza(a, p.cella(j)) !== 1 || Math.abs(livello(p, p.cella(j)) - livello(p, a)) > 1) return; const n = p.passiAbilita(i, 4, j), vie = strade(p, i, n, { cade: true, passa });
        for (const [x, e] of vie) if (x === a || x === p.cella(j) || p.libero(x)) for (const k of vicini(x)) { // x: l'ultimo esagono prima dell'arrivo, dove resta l'alleato
          if (k === a || e.celle.includes(k) || !libero(p, i, k)) continue; const c = passa(livello(p, k) - livello(p, x), k); if (c === null) continue; const u = e.u + c, d = e.d + p.caduta(x, k); if (u > n || d >= p.pedine[i].integrita) continue;
          if (!m.has(k)) m.set(k, { con: new Map() }); const { con } = m.get(k), w = con.get(j); if (!w || d < w.danno || (d === w.danno && u < w.passi)) con.set(j, { celle: [...e.celle, k], danno: d, passi: u, porta: j, dove: x });
        }
      });
      for (const [k, v] of m) Object.assign(v, [...v.con.values()][0]); return m; // senza indicarne uno, il primo
    },
    fai(p, i, k, v, ev) {
      const j = v.porta, q = p.pedine[j], da = p.cella(j); q.r = q.c = -1; p._cammina(i, v.celle, { reazioni: false, cade: true, modo: 'espressa' }, ev); [q.r, q.c] = rc(v.dove); if (da !== v.dove) { const via = v.celle.slice(0, -1), n = via.indexOf(da); ev.push({ tipo: 'portato', i: j, chi: i, da, k: v.dove, celle: n < 0 ? [da, ...via] : via.slice(n) }); } // celle: la segue sulla stessa strada, senza tagliare per le coperture
      if (p._fiorito(j)) p._radica(j, ev);
    },
  },
  // si libera, si sposta senza salire e lascia il guscio dov'era: uno alla volta, non su Nodus e scale né dove c'è già un blocco di schiuma. Con la bandiera 1 esagono in meno, come le altre; Radicato no, perché se ne libera prima
  muta: { scatto: true,
    vuoto: 'nessun esagono raggiungibile', scelte: (p, i) => mete(p, i, Math.max(1, 2 - p.peso(i)), { cade: true, passa: (su, k) => (su > 0 ? null : 1 + fatica(p, k)) }),
    fai(p, i, k, v, ev) {
      const q = p.pedine[i], da = p.cella(i), P = p.pianta; if (q.radicato || q.registrato) { Object.assign(q, { radicato: 0, registrato: false }); ev.push({ tipo: 'liberato', i }); }
      p._cammina(i, v.celle, { reazioni: false, cade: true, modo: 'muta' }, ev); if (oggetto(p, da) || P.aggiunte.has(da)) return;
      for (const [x, a] of [...P.aggiunte]) if (a.i === i && a.tipo === 'guscio') { P.togli(x); ev.push({ tipo: 'sciolta', k: x, cosa: 'guscio' }); }
      P.aggiungi(da, 'guscio', i); ev.push({ tipo: 'creata', i, k: da, cosa: 'guscio' });
    },
  },
  // va in Guardia, e il primo nemico che lo attacca in mischia riceve subito la risposta (_risponde in partita.js); dura fino alla sua prossima attivazione
  contrappunto: { vuoto: '', scelte: (p, i) => new Map([[p.cella(i), { subito: true }]]), fai(p, i, k, v, ev) { Object.assign(p.pedine[i], { contrappunto: true, inGuardia: true }); ev.push({ tipo: 'contrappunto', i }); } },
  // un taglio in linea retta: attacca tutti i nemici sulla linea, dal più vicino, con un tiro a testa. Conta come un attacco solo
  acuto: {
    attacco: true, vuoto: 'nessun nemico in linea retta entro 3 esagoni', armi: [{ nome: 'Acuto', dadi: 3, gittata: 3 }],
    scelte(p, i) {
      const m = new Map(), sq = p.pedine[i].sq;
      for (const d of DIREZIONI) {
        const linea = [], colpi = []; let [r, c] = [p.pedine[i].r, p.pedine[i].c];
        for (let n = 0; n < this.armi[0].gittata; n++) { [r, c] = vicino(r, c, d); if (!dentro(r, c) || p.pianta.copertura(r, c) === 'maxischermo') break; linea.push(ch(r, c)); const j = p.chi(r, c); if (j < 0 || p.pedine[j].sq === sq) continue; const t = p.tiro(i, j, true, { armi: this.armi, piano: colpi.length > 0 }); if (!t.no) colpi.push({ j, t }); }
        for (const x of colpi) m.set(p.cella(x.j), { ...x, colpi, linea }); // si indica un nemico qualsiasi della linea
      } return m;
    },
    fai(p, i, k, v, ev) { p.attacchi++; p._serie(i, { armi: this.armi, lista: v.colpi.map((x) => x.j) }, ev); },
  },
  salto: { scatto: true, // sopra coperture e campioni, non attraverso i maxischermi
    vuoto: 'nessun esagono libero abbastanza vicino',
    scelte: (p, i) => { const a = p.cella(i), n = p.passiAbilita(i, 2), muro = (k) => p.pianta.copertura(...rc(k)) === 'maxischermo'; return new Map(tutte.filter((k) => { const d = distanza(a, k); return d > 0 && d <= n && libero(p, i, k) && (d < 2 || vicini(a).some((x) => distanza(x, k) === 1 && !muro(x))); }).map((k) => [k, {}])); },
    fai(p, i, k, v, ev) { salta(p, i, k, 'salto', ev); },
  },
};
function salta(p, i, k, modo, ev) { const q = p.pedine[i], da = p.cella(i); [q.r, q.c] = rc(k); ev.push({ tipo: 'salta', i, da, k, modo }); if (p._fiorito(i)) p._radica(i, ev); }
