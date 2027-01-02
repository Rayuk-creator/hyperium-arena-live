// La musica del gioco, creata dal codice come i suoni: nessun file da scaricare.
// Gli strumenti si preparano una volta sola (una nota ogni 4 semitoni, poi si cambia velocità), un sequencer li suona a sedicesimi: durante la partita costa pochissimo.
// tema(nome, forza) sceglie cosa si sente: 'menu', 'partita' (forza da 0 a 3), 'vittoria', 'calma' (sconfitta e pareggio). Lo si può chiamare di continuo: se non cambia niente non succede niente.
import { audio, servePer, sveglia, quandoParte, quandoSuona } from './suoni.js';

// ---------- composizione ----------
// accordi: basso (nota MIDI), note del tappeto. Tutto in do maggiore / la minore, la tonalità dei suoni dello show (sigla, vittoria)
export const ACCORDI = {
  Do: [36, [55, 60, 64, 67]], Sol: [43, [55, 59, 62, 69]], Lam: [33, [57, 60, 64, 67]], Fa: [41, [57, 60, 65, 67]], Rem: [38, [57, 60, 62, 65]], Mim: [40, [55, 59, 62, 64]], SolS: [43, [55, 60, 62, 67]], Lam9: [33, [57, 60, 64, 71]], Fa7: [29, [57, 60, 64, 69]], Rem9: [38, [53, 57, 60, 64]],
};
// melodie: una battuta per riga, [sedicesimo, nota, durata in sedicesimi]. «Sol sol do» è la chiamata della sigla di round; nella partita diventa «la la mi» e la risposta la rovescia: due che si guardano in faccia, vis-à-vis
const GANCIO = [
  [[0, 67, 3], [3, 67, 3], [6, 72, 6], [12, 69, 2], [14, 71, 2]], [[0, 74, 6], [6, 71, 4], [10, 67, 6]], [[0, 69, 3], [3, 69, 3], [6, 76, 6], [12, 74, 2], [14, 72, 2]], [[0, 76, 6], [6, 74, 3], [9, 72, 6]],
  [[0, 67, 3], [3, 67, 3], [6, 72, 6], [12, 71, 2], [14, 72, 2]], [[0, 74, 6], [6, 79, 6], [12, 74, 4]], [[0, 76, 8], [8, 74, 4], [12, 71, 4]], [[0, 71, 2], [2, 69, 12]],
];
const CHIAMATA = [
  [[0, 69, 3], [3, 69, 3], [6, 76, 8], [14, 74, 2]], [[0, 72, 6], [6, 69, 8]], [[0, 71, 3], [3, 71, 3], [6, 74, 8], [14, 76, 2]], [[0, 74, 6], [6, 71, 8]],
  [[0, 72, 3], [3, 72, 3], [6, 76, 6], [12, 79, 4]], [[0, 81, 10], [10, 79, 6]], [[0, 76, 6], [6, 79, 6], [12, 74, 4]], [[0, 76, 8], [8, 71, 8]],
];
const RISPOSTA = [[[0, 76, 3], [3, 76, 3], [6, 69, 8]], [], [[0, 76, 3], [3, 76, 3], [6, 72, 8]], [], [[0, 77, 3], [3, 77, 3], [6, 74, 8]], [], [[0, 79, 3], [3, 79, 3], [6, 76, 6], [12, 74, 4]], [[0, 71, 8]]];
const TRIONFO = [
  [[0, 67, 3], [3, 67, 3], [6, 72, 6], [12, 76, 4]], [[0, 74, 6], [6, 71, 4], [10, 67, 6]], [[0, 69, 3], [3, 69, 3], [6, 76, 6], [12, 74, 4]], [[0, 72, 6], [6, 69, 4], [10, 72, 6]],
  [[0, 67, 3], [3, 67, 3], [6, 72, 6], [12, 76, 4]], [[0, 79, 6], [6, 74, 4], [10, 71, 6]], [[0, 69, 3], [3, 72, 3], [6, 77, 6], [12, 76, 4]], [[0, 74, 12]],
];
const RIPENSA = [[[0, 76, 6], [6, 72, 10]], [[0, 76, 4], [4, 74, 4], [8, 67, 8]], [[0, 77, 6], [6, 74, 10]], [[0, 76, 8], [8, 72, 8]], [[0, 69, 3], [3, 69, 3], [6, 76, 10]], [[0, 74, 4], [4, 72, 12]], [[0, 72, 8], [8, 74, 8]], [[0, 71, 14]]];
// arpeggi: quale nota dell'accordo (4 e più: un'ottava sopra) a ogni sedicesimo, - per il silenzio
const ARPEGGI = ['0-2-4-2-5-4-2-1-', '0-1-2-4-6-4-2-1-', '4--2--1--4--2-1-', '0-2-5-2-4-2-6-2-'], FITTI = ['0242542402425464', '0124210245424210', '4210421064216421'], RADI = ['4-----2-----5---', '0-----4---2-----', '------4-----2---'];
// una battuta di batteria: x colpo pieno, o colpo leggero
const RITMI = {
  quieto: { cassa: 'x---------o-----', chiuso: '--o---o---o---o-' }, marcia: { cassa: 'x-----x---x-----', chiuso: 'o-x-o-x-o-x-o-x-', schiocco: '------------o---' },
  corre: { cassa: 'x-----x---x--o--', chiuso: 'o-x-o-x-o-x-oox-', rullante: '----x-------x---', aperto: '--------------o-' }, finale: { cassa: 'x---x---x---x-o-', chiuso: 'xoxoxoxoxoxoxoxo', rullante: '----x-------x--o', aperto: '--x---x---x---x-' },
  show: { cassa: 'x---x---x---x---', chiuso: 'o-x-o-x-o-x-o-x-', rullante: '----x-------x---' }, stacco: { cassa: 'x---x---x-x-x-x-', rullante: '----x---x-x-xxxx', tom: '--------3-2-1-0-' },
};
const BASSI = { lungo: 'x---------------', passo: 'x--x--x---x--x--', ottavi: 'x-x-x-x-x-x-x-X-', corsa: 'x-xXx-xXx-xXx-xX', salta: 'x-X-x-X-x-X-x-X-' }; // X: un'ottava sopra
const di = (l, n) => l[((n % l.length) + l.length) % l.length], fila = (...s) => s.flatMap((x) => x.split(' '));
// ogni tema: battute al minuto, accordi (uno per battuta), e cosa suona alla battuta b (del giro g), con la forza f
export const TEMI = {
  menu: { bpm: 104, accordi: fila('Fa Sol Lam Do Fa Sol Mim Lam', 'Fa Sol Lam Do Fa Sol Mim Lam', 'Rem Rem Lam Lam Rem Fa SolS Sol', 'Fa Sol Lam Do Fa Sol Mim Lam'),
    suona: (b, g) => { const s = b >> 3, primo = !g && b < 8; return { tappeto: 1, arpeggio: di(s === 2 ? FITTI : ARPEGGI, b >> 2), vArp: s === 2 ? 0.8 : 1, basso: primo && b < 4 ? null : s === 2 ? BASSI.passo : BASSI.salta, ritmo: primo ? (b < 4 ? null : RITMI.quieto) : s === 2 ? RITMI.marcia : (b & 7) === 7 ? RITMI.stacco : RITMI.show, canto: s === 1 || s === 3 ? GANCIO[b & 7] : null }; } },
  partita: { bpm: 114, corre: 126, accordi: fila('Lam9 Lam9 Fa7 Fa7 Rem9 Rem9 Mim Mim', 'Lam Lam Do Do Sol Sol Rem Mim', 'Lam9 Lam9 Fa7 Fa7 Rem9 Rem9 Mim Mim', 'Fa Fa Sol Sol Lam Lam Mim Mim'),
    suona: (b, g, f) => {
      const s = b >> 3, respiro = f < 3 && s === 2 && g % 2 === 1, fine = (b & 7) === 7; // un giro sì e uno no la terza parte si svuota: una partita dura mezz'ora, serve respiro
      return { tappeto: f === 3 ? 0.8 : 1, arpeggio: f === 0 || respiro ? di(RADI, b + g) : f === 1 ? di(ARPEGGI, (b >> 1) + g) : di(FITTI, (b >> 2) + g), vArp: [0.8, 0.75, 0.7, 0.62][f], basso: f === 0 || respiro ? BASSI.lungo : [0, BASSI.passo, BASSI.ottavi, BASSI.corsa][f],
        ritmo: f === 0 ? null : respiro ? RITMI.quieto : f === 1 ? RITMI.marcia : fine && (f === 3 || s % 2) ? RITMI.stacco : f === 2 ? RITMI.corre : RITMI.finale,
        canto: f === 3 ? (s === 3 ? CHIAMATA : s === 1 ? null : RISPOSTA)?.[b & 7] : null, campana: f === 2 && s === 3 && g % 2 === 0 ? CHIAMATA[b & 7] : f === 1 && s === 0 && g % 3 === 1 ? RISPOSTA[b & 7] : null };
    } },
  vittoria: { bpm: 120, accordi: fila('Do Sol Lam Fa Do Sol Fa Sol', 'Fa Sol Lam Do Fa Sol SolS Sol', 'Do Sol Lam Fa Do Sol Fa Sol'),
    suona: (b) => ({ tappeto: 1, arpeggio: di(b >> 3 === 1 ? FITTI : ARPEGGI, b >> 1), vArp: 0.8, basso: b >> 3 === 1 ? BASSI.ottavi : BASSI.salta, ritmo: (b & 7) === 7 ? RITMI.stacco : RITMI.show, canto: b >> 3 === 1 ? null : TRIONFO[b & 7] }) },
  calma: { bpm: 80, accordi: fila('Fa Do Rem Lam Fa Do SolS Sol', 'Fa Do Rem Lam Fa Do SolS Sol'), suona: (b, g) => ({ tappeto: 1, arpeggio: di(RADI, b), vArp: 0.8, basso: BASSI.lungo, ritmo: b >> 3 || g ? RITMI.quieto : null, campana: b >> 3 ? null : RIPENSA[b & 7] }) },
};

// ---------- strumenti ----------
const hz = (m) => 440 * 2 ** ((m - 69) / 12), rumoreIn = (o, s) => { const b = o.createBuffer(1, Math.ceil(o.sampleRate * s), o.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const n = o.createBufferSource(); n.buffer = b; n.start(); return n; };
const onda = (o, tipo, f, stona, verso) => { const x = o.createOscillator(); x.type = tipo; x.frequency.value = f; x.detune.value = stona; x.connect(verso); x.start(); return x; };
const cala = (o, v, d, att = 0.003) => { const g = o.createGain(); g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(v, att); g.gain.exponentialRampToValueAtTime(v * 0.001, d); g.connect(o.destination); return g; };
const filtro = (o, tipo, f, q, verso) => { const w = o.createBiquadFilter(); w.type = tipo; w.frequency.value = f; w.Q.value = q; w.connect(verso); return w; };
// [secondi, disegno(contesto, nota)]
const COLPI = {
  cassa: [0.34, (o) => { const g = cala(o, 0.95, 0.3), x = onda(o, 'triangle', 170, 0, g); x.frequency.setValueAtTime(170, 0); x.frequency.exponentialRampToValueAtTime(46, 0.13); rumoreIn(o, 0.03).connect(filtro(o, 'bandpass', 2400, 0.8, cala(o, 0.4, 0.025, 0.001))); }],
  rullante: [0.32, (o) => { rumoreIn(o, 0.32).connect(filtro(o, 'bandpass', 1900, 0.6, cala(o, 0.9, 0.24))); const x = onda(o, 'triangle', 240, 0, cala(o, 0.5, 0.11)); x.frequency.setValueAtTime(260, 0); x.frequency.exponentialRampToValueAtTime(150, 0.08); }],
  schiocco: [0.2, (o) => { rumoreIn(o, 0.2).connect(filtro(o, 'bandpass', 1300, 1.6, cala(o, 1, 0.14))); }],
  chiuso: [0.06, (o) => { rumoreIn(o, 0.06).connect(filtro(o, 'highpass', 7600, 0.7, cala(o, 0.6, 0.05, 0.001))); }],
  aperto: [0.26, (o) => { rumoreIn(o, 0.26).connect(filtro(o, 'highpass', 6800, 0.7, cala(o, 0.5, 0.24, 0.002))); }],
  tom: [0.34, (o) => { const x = onda(o, 'triangle', 200, 0, cala(o, 0.9, 0.3)); x.frequency.setValueAtTime(200, 0); x.frequency.exponentialRampToValueAtTime(105, 0.2); rumoreIn(o, 0.05).connect(filtro(o, 'bandpass', 900, 1, cala(o, 0.3, 0.04))); }],
};
const NOTE = {
  basso: { da: 28, a: 56, s: 1.2, f: (o, h) => { const w = filtro(o, 'lowpass', 1500, 3, cala(o, 0.6, 1.1, 0.006)); w.frequency.setValueAtTime(1700, 0); w.frequency.exponentialRampToValueAtTime(320, 0.4); onda(o, 'sawtooth', h, -6, w); onda(o, 'sawtooth', h, 6, w); onda(o, 'square', h, 0, w); } },
  arpeggio: { da: 54, a: 82, s: 0.7, f: (o, h) => { const w = filtro(o, 'lowpass', 4200, 5, cala(o, 0.4, 0.55)); w.frequency.setValueAtTime(4200, 0); w.frequency.exponentialRampToValueAtTime(600, 0.28); onda(o, 'sawtooth', h, 0, w); onda(o, 'square', h, 7, w); } },
  canto: { da: 66, a: 82, s: 2, f: (o, h) => { const g = o.createGain(); g.gain.value = 0.3; g.connect(o.destination); const w = filtro(o, 'lowpass', 3600, 1.5, g), l = o.createOscillator(), k = o.createGain(); w.frequency.setValueAtTime(1200, 0); w.frequency.exponentialRampToValueAtTime(3600, 0.09); l.frequency.value = 5.4; k.gain.setValueAtTime(0, 0.22); k.gain.linearRampToValueAtTime(11, 0.5); l.connect(k); l.start(); for (const [t, d] of [['sawtooth', -8], ['sawtooth', 8], ['sawtooth', 0], ['triangle', -1200]]) k.connect(onda(o, t, h, d, w).detune); } },
  campana: { da: 66, a: 82, s: 2.4, f: (o, h) => { for (const [k, v, d] of [[1, 0.5, 2.3], [2, 0.2, 1.3], [3.01, 0.12, 0.7], [5.4, 0.05, 0.25]]) onda(o, 'sine', h * k, 0, cala(o, v, d, 0.004)); } },
};
// il tappeto: per ogni accordo 4 note, ciascuna con 4 onde un po' stonate sparse tra destra e sinistra, e un filtro che si apre e si chiude
const tappeto = (note) => (o, d) => {
  const g = o.createGain(); g.gain.value = 0.055; g.connect(o.destination); const w = filtro(o, 'lowpass', 1100, 0.8, g); w.frequency.setValueAtTime(700, 0); w.frequency.linearRampToValueAtTime(1900, d * 0.45); w.frequency.linearRampToValueAtTime(800, d);
  for (const [n, m] of note.entries()) for (const [i, s] of [-11, -4, 5, 12].entries()) { const x = o.createStereoPanner(); x.pan.value = ((i + n) % 2 ? 1 : -1) * (0.35 + 0.15 * i); x.connect(w); onda(o, 'sawtooth', hz(m), s, x); }
};
const crea = async (canali, s, campioni, f) => { let o; try { o = new OfflineAudioContext(canali, Math.ceil(s * campioni), campioni); } catch { o = new OfflineAudioContext(canali, Math.ceil(s * 44100), 44100); } f(o); return o.startRendering(); };
// volume, posizione (sinistra -1, destra 1) e quanto va nell'eco
export const BANCO = { tappeto: [0.86, 0, 0], basso: [0.3, 0, 0], arpeggio: [0.52, 0.25, 0.35], canto: [0.38, -0.1, 0.3], campana: [0.42, -0.2, 0.4], cassa: [1.05, 0, 0], rullante: [0.9, 0.05, 0.06], schiocco: [0.72, -0.15, 0.12], chiuso: [0.85, 0.2, 0], aperto: [0.7, 0.2, 0], tom: [0.55, -0.1, 0] };

const pronto = new Map(), una = (k, f) => { if (!pronto.has(k)) pronto.set(k, f()); return pronto.get(k); }; // ogni strumento si prepara una volta sola
async function prepara(nome) {
  const t = TEMI[nome], S = { note: {}, tappeti: {} }, barra = 240 / t.bpm;
  for (const k of Object.keys(COLPI)) S[k] = await una(k, () => crea(1, COLPI[k][0], 32000, COLPI[k][1]));
  for (const [k, n] of Object.entries(NOTE)) { if (k === 'canto' && nome === 'calma') continue; S.note[k] = []; for (let m = n.da; m <= n.a; m += 4) S.note[k].push([m, await una(k + m, () => crea(1, n.s, 32000, (o) => n.f(o, hz(m))))]); }
  for (const a of new Set(t.accordi)) S.tappeti[a] = await una(`${nome}/${a}`, () => crea(2, 2 * barra + 0.9, 24000, (o) => tappeto(ACCORDI[a][1])(o, 2 * barra)));
  return S;
}

// ---------- sequencer ----------
export function sequencer(c, verso, nome, S, t0) {
  const T = TEMI[nome], bus = c.createGain(), eco = c.createDelay(1), giro = c.createGain(), scuro = c.createBiquadFilter(), vie = {}; bus.connect(verso); eco.delayTime.value = Math.min(0.99, 45 / T.bpm); giro.gain.value = 0.34; scuro.type = 'lowpass'; scuro.frequency.value = 2400; eco.connect(scuro).connect(giro).connect(eco); giro.connect(bus);
  for (const [k, [v, x, e]] of Object.entries(BANCO)) { const g = c.createGain(), p = c.createStereoPanner(); g.gain.value = v; p.pan.value = x; g.connect(p).connect(bus); if (e) { const m = c.createGain(); m.gain.value = e; g.connect(m).connect(eco); } vie[k] = g; }
  let passo = 0, quando = t0, bpm = T.bpm, forza = 0, ora = null, suonati = 0;
  const colpo = (via, b, t, v, vel = 1, dura = 0, att = 0, coda = 0.05) => {
    if (t < c.currentTime - 0.02) return; const n = c.createBufferSource(), g = c.createGain(); n.buffer = b; n.playbackRate.value = vel; n.connect(g).connect(vie[via]); n.start(t); suonati++;
    if (att) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + att); } else g.gain.setValueAtTime(v, t); if (dura) { g.gain.setValueAtTime(v, t + Math.max(att, dura)); g.gain.linearRampToValueAtTime(0, t + Math.max(att, dura) + coda); n.stop(t + Math.max(att, dura) + coda + 0.02); } n.onended = () => g.disconnect();
  };
  const nota = (k, m, t, v, dura, coda) => { let x = S.note[k][0]; for (const y of S.note[k]) if (Math.abs(y[0] - m) < Math.abs(x[0] - m)) x = y; colpo(k, x[1], t, v, 2 ** ((m - x[0]) / 12), dura, 0, coda); };
  function sedicesimo(t, chiesta) {
    const L = T.accordi.length, i = passo % 16, batt = Math.floor(passo / 16), b = batt % L, g = Math.floor(batt / L), s16 = 15 / bpm;
    if (!i) { forza = chiesta; const v = T.corre && forza === 3 ? T.corre : T.bpm; bpm += Math.max(-3, Math.min(3, v - bpm)); ora = T.suona(b, g, forza); // la forza e la velocità cambiano solo a inizio battuta; la velocità sale un po' alla volta
      const a = T.accordi[b]; if (ora.tappeto && (T.accordi[b - 1] !== a || b % 2 === 0)) { const due = T.accordi[b + 1] === a && b % 2 === 0; colpo('tappeto', S.tappeti[a], t, ora.tappeto, 1, (due ? 32 : 16) * s16 - 0.05, 0.16, 0.5); } }
    const [fondo, note] = ACCORDI[T.accordi[b]], umano = 1 - 0.12 * Math.random();
    const y = ora.basso?.[i]; if (y && y !== '-') nota('basso', fondo + (y === 'X' ? 12 : 0) + (fondo < 33 ? 12 : 0), t, umano, ora.basso === BASSI.lungo ? 14 * s16 : 1.6 * s16, 0.06);
    const z = ora.arpeggio?.[i]; if (z && z !== '-') { const n = +z; nota('arpeggio', note[n % 4] + 12 * (n >> 2), t, (i % 4 ? 0.72 : 1) * umano * (ora.vArp ?? 1), 0); }
    for (const k of ['canto', 'campana']) for (const [q, m, d] of ora[k] || []) if (q === i) nota(k, m, t, k === 'canto' ? 0.95 : umano, k === 'canto' ? d * s16 * 0.92 : 0, 0.12);
    for (const [k, r] of Object.entries(ora.ritmo || {})) { const x = r[i]; if (x === '-') continue; if (k === 'tom') colpo(k, S[k], t, 0.9, 2 ** ((+x * 4 - 4) / 12)); else colpo(k, S[k], t, (x === 'x' ? 1 : 0.45) * umano, 1); }
    passo++; return s16;
  }
  return { bus, avanti: (fino, chiesta) => { while (quando < fino) quando += sedicesimo(quando, chiesta); }, spegni: (d = 0.8) => { const t = c.currentTime; bus.gain.cancelScheduledValues(t); bus.gain.setValueAtTime(bus.gain.value, t); bus.gain.linearRampToValueAtTime(0, t + d); setTimeout(() => { for (const n of [bus, eco, scuro, giro]) n.disconnect(); }, d * 1000 + 300); /* l'eco gira in tondo: va aperto, se no resta vivo */ }, get stato() { return { battuta: Math.floor(passo / 16), bpm, forza, suonati, quando }; } };
}
export const preparaTema = prepara; // per tools/motore/misura_musica.mjs

// ---------- quello che usa il gioco ----------
export const VOLUMI_MUSICA = { alta: ['Alta', 1.9], media: ['Media', 1], bassa: ['Bassa', 0.42], spenta: ['Spenta', 0] };
export const LIVELLO = 0.25; // misurato con tools/motore/misura_musica.mjs: la musica sta sotto i suoni
const ANTICIPO = 2; // secondi già scritti in avanti: se la pagina si blocca un attimo (arena da montare) la musica non salta
let livello = 'media', voluto = null, forza = 0, dopo = 0, suona = null, nodi = null, prova = 0, guasta = false; try { const v = localStorage.getItem('hyperium-musica'); if (v && Object.hasOwn(VOLUMI_MUSICA, v)) livello = v; } catch { /* niente memoria: resta Media */ }
const accesa = () => livello !== 'spenta' && !!voluto; servePer(() => livello !== 'spenta');
export const volumeMusica = () => livello;
function catena() { const { c, limite } = audio(); if (nodi?.c === c) return nodi; const velo = c.createBiquadFilter(), giu = c.createGain(), g = c.createGain(); velo.type = 'lowpass'; velo.frequency.value = 20000; velo.Q.value = 0.3; g.gain.value = LIVELLO * VOLUMI_MUSICA[livello][1]; velo.connect(giu).connect(g).connect(limite); return (nodi = { c, velo, giu, g }); }
async function rivedi() {
  const a = audio(); if (guasta || !a || a.c.state !== 'running') return; const mio = ++prova; if (suona && suona.c !== a.c) suona = null; // l'audio è stato riaperto: il tema ricomincia su quello nuovo
  if (!accesa()) { suona?.s.spegni(0.4); suona = null; return; } if (suona?.nome === voluto) return;
  suona?.s.spegni(0.7); suona = null; const nome = voluto, parte = a.c.currentTime + dopo;
  try { const S = await prepara(nome); if (mio !== prova || voluto !== nome || !accesa()) return; const n = catena(); suona = { nome, c: n.c, s: sequencer(n.c, n.velo, nome, S, Math.max(parte, n.c.currentTime + 0.12)) }; batti(); } catch (e) { guasta = true; console.warn('Musica non riuscita:', e); }
}
function batti() { const a = audio(); if (suona && a?.c.state === 'running') suona.s.avanti(a.c.currentTime + ANTICIPO, forza); }
if (typeof document !== 'undefined') setInterval(batti, 250);
quandoParte(() => rivedi());
export function tema(nome, f = 0, attesa = 0) { forza = f; if (nome === voluto) return; voluto = nome; dopo = attesa; rivedi(); }
export function cambiaMusica(v) { livello = v; try { localStorage.setItem('hyperium-musica', v); } catch { /* come sopra */ } dopo = 0; if (v !== 'spenta') sveglia(); if (nodi) nodi.g.gain.setTargetAtTime(LIVELLO * VOLUMI_MUSICA[v][1], nodi.c.currentTime, 0.03); rivedi(); }
// durante il blackout la musica arriva come da dietro una porta
let coperta = false; export function velo(si) { if (si === coperta) return; coperta = si; if (nodi) nodi.velo.frequency.setTargetAtTime(si ? 420 : 20000, nodi.c.currentTime, si ? 0.25 : 0.5); }
// i suoni importanti si fanno largo: la musica scende e risale
const LARGO = { sigla: 1.1, fineRound: 1, sponsor: 1.4, ko: 1.1, boato: 1.6, premio: 0.8, buio: 1, reazione: 0.5, vittoria: 2.2, sconfitta: 1.4 };
quandoSuona((nome) => { const d = LARGO[nome]; if (!d || !nodi) return; const t = nodi.c.currentTime, g = nodi.giu.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0.45, t, 0.05); g.setTargetAtTime(1, t + d, 0.35); });
export const statoMusica = () => ({ voluto, forza, coperta, livello, suona: suona && { nome: suona.nome, ...suona.s.stato } }); // per le prove
