// Tutti i suoni del gioco, creati dal codice: nessun file da scaricare. suona(nome) da qualsiasi punto della presentazione.
// Ogni suono è [volume, disegno]: il disegno usa i mattoni di kit() (tono, rumore, metallo, voci, applausi), con i tempi in secondi dall'inizio del suono.
const caso = (a, b) => a + Math.random() * (b - a);
const memoria = new WeakMap(); // campioni già pronti, per contesto audio
function pronti(c) {
  if (memoria.has(c)) return memoria.get(c); const n = c.sampleRate, crea = (s, f) => { const b = c.createBuffer(1, Math.floor(n * s), n), d = b.getChannelData(0); f(d); return b; };
  const m = {
    bianco: crea(2, (d) => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }),
    // applausi: 260 persone, ognuna col suo ritmo (3-5 battiti al secondo), il suo timbro e la sua distanza. Ogni battito rimbalza nello studio:
    // con pochi battiti staccati sembravano popcorn, quello che conta è che si fondano in un fruscio continuo
    mani: crea(3.2, (d) => {
      const L = d.length;
      for (let k = 0; k < 260; k++) {
        const passo = n / caso(3, 5.2), v = caso(0.35, 1) * (k < 8 ? 1.5 : 1), f = 2 * Math.PI * (k % 3 ? caso(800, 2300) : caso(2300, 4800)) / n, r = Math.exp(-1 / (n * caso(0.0022, 0.005))), a1 = 2 * r * Math.cos(f), a2 = -r * r, lungo = Math.floor(n * 0.02);
        for (let x = Math.random() * passo; x < L; x += passo * caso(0.9, 1.1)) {
          const da = Math.floor(x), eco = [0, Math.floor(n * caso(0.011, 0.03)), Math.floor(n * caso(0.032, 0.07))], forza = v * caso(0.7, 1); let y1 = 0, y2 = 0;
          for (let i = 0; i < lungo; i++) { const y = (i < n * 0.0025 ? Math.random() * 2 - 1 : 0) + a1 * y1 + a2 * y2; y2 = y1; y1 = y; const w = y * forza; d[(da + i) % L] += w; d[(da + eco[1] + i) % L] += w * 0.6; d[(da + eco[2] + i) % L] += w * 0.4; }
        }
      }
      let m = 0; for (let i = 0; i < L; i++) m += d[i] * d[i]; m = 0.16 / Math.sqrt(m / L); for (let i = 0; i < L; i++) d[i] *= m;
    }),
    // eco breve, come uno studio aperto su un tetto
    eco: crea(0.9, (d) => { for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-6.5 * i / d.length); }),
  };
  memoria.set(c, m); return m;
}
// i mattoni: ognuno collega i suoi nodi a `verso` e si spegne da solo. s: spostamento d'altezza (1 = come scritto), così due suoni uguali di fila non sono identici
function kit(c, verso, t0, s = 1) {
  const m = pronti(c);
  function voce(v, t, att, d) { const g = c.createGain(), a = t0 + t; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + att); g.gain.exponentialRampToValueAtTime(Math.max(1e-4, v * 0.002), a + Math.max(att + 0.01, d)); g.gain.linearRampToValueAtTime(0, a + Math.max(att + 0.01, d) + 0.01); g.connect(verso); return g; }
  // nota: da f ad a (Hz) in d secondi
  function tono(f, { a = f, d = 0.2, t = 0, v = 0.5, tipo = 'sine', att = 0.004, taglio = 0, trema = 0, fr = 6 } = {}) {
    const o = c.createOscillator(), x = t0 + t; o.type = tipo; o.frequency.setValueAtTime(f * s, x); if (a !== f) o.frequency.exponentialRampToValueAtTime(a * s, x + d);
    let u = o; if (taglio) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = taglio; o.connect(q); u = q; } u.connect(voce(v, t, att, d));
    if (trema) { const l = c.createOscillator(), g = c.createGain(); l.frequency.value = fr; g.gain.value = f * trema; l.connect(g).connect(o.frequency); l.start(x); l.stop(x + d + 0.05); }
    o.start(x); o.stop(x + d + 0.05);
  }
  // rumore filtrato: la frequenza del filtro va da f ad a
  function rumore(f, { a = f, d = 0.2, t = 0, v = 0.5, q = 1, tipo = 'bandpass', att = 0.003 } = {}) {
    const o = c.createBufferSource(), w = c.createBiquadFilter(), x = t0 + t; o.buffer = m.bianco; o.loop = true; w.type = tipo; w.Q.value = q; w.frequency.setValueAtTime(f * s, x); if (a !== f) w.frequency.exponentialRampToValueAtTime(a * s, x + d);
    o.connect(w).connect(voce(v, t, att, d)); o.start(x, Math.random() * 1.9); o.stop(x + d + 0.05);
  }
  // metallo o vetro: parziali non armonici che si spengono in tempi diversi
  function metallo(f, { d = 0.5, t = 0, v = 0.4, parti = [1, 2.76, 5.4, 8.93] } = {}) { parti.forEach((k, i) => { if (f * k * s < 16000) tono(f * k, { d: d / (1 + i * 0.6), t, v: v / (1 + i * 0.9), att: 0.002 }); }); }
  const accordo = (l, o = {}) => l.forEach((f) => tono(f, o)), scala = (l, passo, o = {}) => l.forEach((f, i) => tono(f, { ...o, t: (o.t || 0) + i * passo }));
  // il pubblico comincia a battere le mani un po' alla volta e smette piano
  const applausi = (v, d = 2.4, t = 0) => { const o = c.createBufferSource(), w = c.createBiquadFilter(), g = c.createGain(), x = t0 + t; o.buffer = m.mani; o.loop = true; o.playbackRate.value = caso(0.94, 1.06); w.type = 'lowpass'; w.frequency.value = 8000; w.Q.value = 0.4; g.gain.setValueAtTime(0, x); g.gain.linearRampToValueAtTime(v, x + Math.min(0.35, d * 0.25)); g.gain.setValueAtTime(v, x + d * 0.45); g.gain.setTargetAtTime(0, x + d * 0.45, d * 0.16); o.connect(w).connect(g).connect(verso); o.start(x, Math.random() * 3); o.stop(x + d + 0.1); };
  // folla che fa «oooh»: tante voci stonate dentro due risonanze della bocca. su: quanto sale
  const folla = (v, { d = 1.5, t = 0, su = 1.25, n = 9, bocca = [520, 980] } = {}) => {
    const x = t0 + t, g = c.createGain(); g.gain.setValueAtTime(0, x); g.gain.linearRampToValueAtTime(v, x + d * 0.22); g.gain.setValueAtTime(v, x + d * 0.45); g.gain.linearRampToValueAtTime(0, x + d); g.connect(verso);
    const f = bocca.map((h, i) => { const w = c.createBiquadFilter(); w.type = 'bandpass'; w.frequency.value = h; w.Q.value = 3.5; const k = c.createGain(); k.gain.value = i ? 0.6 : 1; w.connect(k).connect(g); return w; });
    for (let i = 0; i < n; i++) { const o = c.createOscillator(), h = caso(125, 330), via = caso(0, 0.12); o.type = 'sawtooth'; o.frequency.setValueAtTime(h, x + via); o.frequency.linearRampToValueAtTime(h * su * caso(0.95, 1.06), x + via + d * 0.35); o.frequency.linearRampToValueAtTime(h * caso(0.86, 1), x + d); const k = c.createGain(); k.gain.value = 0.5 / Math.sqrt(n); o.connect(k); f.forEach((w) => k.connect(w)); o.start(x + via); o.stop(x + d + 0.02); }
    rumore(900, { d, t, v: v * 0.5, q: 0.6, att: d * 0.25 });
  };
  return { tono, rumore, metallo, accordo, scala, applausi, folla };
}

export const SUONI = {
  // ---------- comandi ----------
  tasto: [0.16, (k) => { k.tono(660, { a: 880, d: 0.05, tipo: 'triangle' }); }],
  preso: [0.3, (k) => { k.scala([440, 660], 0.07, { d: 0.14, tipo: 'triangle' }); k.rumore(2400, { d: 0.05, v: 0.2 }); }],
  tocca: [0.24, (k) => { k.scala([587, 880], 0.11, { d: 0.32, tipo: 'triangle' }); }], // tocca a te
  // ---------- movimento ----------
  passo: [0.47, (k) => { k.rumore(700, { a: 260, d: 0.07, q: 0.8 }); k.tono(130, { a: 70, d: 0.06, v: 0.5 }); }],
  guado: [0.22, (k) => { k.rumore(900, { a: 2300, d: 0.12, v: 0.55, q: 0.9, att: 0.02 }); k.tono(310, { a: 620, d: 0.07, t: 0.05, v: 0.3 }); k.tono(420, { a: 820, d: 0.05, t: 0.11, v: 0.18 }); }], // un passo nell'acqua
  passoPesante: [0.17, (k) => { k.tono(95, { a: 42, d: 0.16, v: 0.9 }); k.rumore(320, { a: 140, d: 0.12, v: 0.5, q: 0.7 }); }],
  passoRobot: [0.26, (k) => { k.tono(210, { a: 120, d: 0.06, tipo: 'square', v: 0.3, taglio: 900 }); k.metallo(900, { d: 0.05, v: 0.18 }); }],
  atterra: [0.41, (k) => { k.tono(120, { a: 45, d: 0.18, v: 0.9 }); k.rumore(500, { a: 160, d: 0.14, v: 0.5, q: 0.7 }); }],
  caduta: [0.49, (k) => { k.tono(520, { a: 130, d: 0.22, tipo: 'triangle', v: 0.35 }); k.tono(110, { a: 38, d: 0.3, t: 0.18, v: 1 }); k.rumore(420, { a: 130, d: 0.24, t: 0.18, v: 0.6, q: 0.7 }); }],
  spinto: [1.6, (k) => { k.rumore(380, { a: 900, d: 0.22, q: 1.4, att: 0.03 }); k.rumore(2200, { d: 0.2, v: 0.14, q: 3 }); }],
  tirato: [0.37, (k) => { k.tono(300, { a: 720, d: 0.24, tipo: 'triangle', v: 0.35 }); k.rumore(800, { a: 2200, d: 0.24, v: 0.4, q: 2, att: 0.05 }); }],
  balzo: [1.1, (k) => { k.rumore(400, { a: 1500, d: 0.26, q: 1.2, att: 0.05 }); k.tono(170, { a: 380, d: 0.2, tipo: 'sawtooth', v: 0.2, taglio: 900 }); }],
  filo: [0.73, (k) => { k.rumore(1600, { a: 5200, d: 0.4, v: 0.35, q: 4, att: 0.06 }); k.scala([880, 1175, 1568], 0.09, { d: 0.22, v: 0.22 }); }],
  scivolata: [0.57, (k) => { k.rumore(2600, { a: 700, d: 0.5, v: 0.5, q: 0.9, att: 0.05 }); k.tono(500, { a: 260, d: 0.4, v: 0.18, trema: 0.12, fr: 17 }); }],
  carica: [0.86, (k) => { for (let i = 0; i < 5; i++) k.tono(88 + i * 7, { a: 44, d: 0.12, t: i * 0.09, v: 0.8 }); k.rumore(260, { a: 1100, d: 0.5, v: 0.45, q: 0.9, att: 0.3 }); }],
  salto: [0.53, (k) => { k.rumore(500, { a: 2400, d: 0.34, v: 0.5, q: 0.8, att: 0.1 }); k.rumore(2600, { a: 500, d: 0.45, t: 0.32, v: 0.5, q: 0.7, att: 0.06 }); k.tono(240, { a: 620, d: 0.32, v: 0.25 }); }],
  riavvolgi: [0.81, (k) => { k.tono(260, { a: 1900, d: 0.5, tipo: 'sawtooth', v: 0.2, taglio: 2600, trema: 0.25, fr: 27 }); k.rumore(900, { a: 4200, d: 0.5, v: 0.35, q: 2.5, att: 0.03 }); k.rumore(1200, { d: 0.04, t: 0.52, v: 0.8 }); }],
  scia: [0.78, (k) => { k.rumore(1500, { a: 3600, d: 0.55, v: 0.5, q: 0.7, att: 0.06 }); for (const t of [0, 0.12, 0.24]) k.tono(150, { a: 90, d: 0.09, t, v: 0.45 }); }], // Dulcie: stivali a vapore
  espressa: [0.63, (k) => { k.rumore(900, { a: 4200, d: 0.45, v: 0.5, q: 0.9, att: 0.04 }); k.scala([659, 880, 1319], 0.08, { d: 0.18, v: 0.24 }); }],
  portato: [0.8, (k) => { k.rumore(700, { a: 1900, d: 0.18, v: 0.45, q: 1.1, att: 0.03 }); k.tono(880, { a: 1319, d: 0.14, t: 0.12, tipo: 'triangle', v: 0.3 }); }],
  impulso: [0.77, (k) => { k.tono(110, { a: 440, d: 0.22, tipo: 'sawtooth', v: 0.3, taglio: 1500 }); for (const t of [0.05, 0.15, 0.25]) k.tono(660, { a: 990, d: 0.08, t, tipo: 'triangle', v: 0.35 }); }], // Ordan: l'ordine passa dalle spine
  cambio: [0.27, (k) => { k.tono(330, { a: 1320, d: 0.32, v: 0.35, trema: 0.03, fr: 24 }); k.tono(1320, { a: 330, d: 0.32, v: 0.35 }); k.tono(90, { a: 48, d: 0.25, t: 0.3, v: 0.8 }); }],
  valzer: [0.59, (k) => { k.tono(147, { a: 140, d: 0.16, v: 0.7 }); for (const t of [0.15, 0.3]) { k.tono(587, { d: 0.12, t, tipo: 'triangle', v: 0.34 }); k.tono(740, { d: 0.12, t, tipo: 'triangle', v: 0.26 }); } }], // Ambrus e Odile: un tempo di valzer, un basso e due accordi
  sbuffi: [0.98, (k) => { for (const t of [0, 0.1, 0.22]) k.rumore(3000, { a: 1500, d: 0.2, t, v: 0.4, q: 0.6, att: 0.03 }); }],
  // ---------- dadi ----------
  dado: [0.45, (k) => { k.rumore(caso(1500, 2700), { d: 0.03, q: 2.2, v: 0.9 }); k.tono(caso(380, 560), { d: 0.03, v: 0.35, tipo: 'triangle' }); }],
  dadiFermi: [0.44, (k) => { for (const t of [0, 0.045, 0.1]) { k.rumore(caso(1100, 1700), { d: 0.045, t, q: 1.8, v: 0.8 - t * 3 }); k.tono(caso(230, 300), { a: 150, d: 0.05, t, v: 0.5, tipo: 'triangle' }); } }],
  critico: [0.37, (k) => { k.metallo(1318, { d: 0.6, v: 0.35 }); k.metallo(1976, { d: 0.7, t: 0.09, v: 0.35 }); }],
  // ---------- armi: il colpo che parte ----------
  'arma-mastodonte': [0.31, (k) => { k.rumore(260, { a: 700, d: 0.16, v: 0.6, q: 1 }); k.tono(150, { a: 38, d: 0.42, v: 1 }); k.metallo(190, { d: 0.35, v: 0.25 }); }],
  'arma-lupo-rovente': [0.55, (k) => { for (const t of [0, 0.09]) { k.rumore(2800, { a: 900, d: 0.13, t, v: 0.6, q: 1.6 }); k.metallo(620, { d: 0.22, t, v: 0.22 }); } k.rumore(5200, { d: 0.42, t: 0.06, v: 0.18, q: 0.8, att: 0.05 }); }],
  'arma-riavvolgitore': [0.45, (k) => { k.tono(1900, { a: 120, d: 0.2, tipo: 'sawtooth', v: 0.4, taglio: 4200 }); k.rumore(1800, { a: 300, d: 0.22, v: 0.8, q: 0.7 }); k.tono(85, { a: 45, d: 0.2, v: 0.7 }); }],
  'arma-vedova-di-seta': [0.55, (k) => { k.rumore(3000, { a: 7000, d: 0.16, v: 0.5, q: 3 }); k.tono(1200, { a: 420, d: 0.22, tipo: 'triangle', v: 0.35, trema: 0.06, fr: 38 }); k.metallo(1500, { d: 0.16, t: 0.13, v: 0.2 }); }],
  'arma-serra-viva': [0.32, (k) => { k.tono(320, { a: 780, d: 0.1, v: 0.6 }); k.rumore(1200, { d: 0.06, v: 0.5, q: 2 }); k.scala([1568, 1865, 2349], 0.06, { t: 0.08, d: 0.14, v: 0.12 }); }],
  'arma-lanterna-palude': [0.74, (k) => { k.rumore(900, { a: 1900, d: 0.36, v: 0.5, q: 1.1, att: 0.03 }); for (let i = 0; i < 6; i++) { const f = caso(260, 620); k.tono(f, { a: f * 1.9, d: 0.06, t: i * 0.05, v: 0.28 }); } }],
  'arma-campana-di-schiuma': [0.47, (k) => { k.rumore(3400, { a: 1700, d: 0.42, v: 0.6, q: 0.6, att: 0.02 }); k.tono(180, { a: 110, d: 0.16, v: 0.4 }); }],
  'arma-controcorrente': [0.61, (k) => { for (const t of [0, 0.07, 0.15]) k.rumore(4200, { a: 1400, d: 0.1, t, v: 0.55, q: 2 }); k.metallo(1050, { d: 0.3, t: 0.05, v: 0.2 }); }],
  'arma-scia-dolce': [0.51, (k) => { k.tono(130, { a: 48, d: 0.18, t: 0.05, v: 0.9 }); k.rumore(1100, { a: 380, d: 0.16, t: 0.05, v: 0.6, q: 0.8 }); k.rumore(3200, { a: 1600, d: 0.14, v: 0.35, q: 0.8 }); }], // lo stivale e lo sbuffo
  'arma-colosso-innestato': [0.35, (k) => { k.rumore(2600, { a: 700, d: 0.1, v: 0.5, q: 1.2 }); k.tono(150, { a: 40, d: 0.24, t: 0.06, v: 1 }); k.metallo(300, { d: 0.22, t: 0.06, v: 0.25 }); }], // il pistone scatta e il pugno arriva
  'arma-valzer-corazzato': [0.88, (k) => { k.tono(120, { a: 210, d: 0.12, v: 0.6 }); k.rumore(700, { a: 3200, d: 0.24, v: 0.5, q: 1.1, att: 0.05 }); k.scala([740, 988], 0.07, { t: 0.06, d: 0.16, tipo: 'triangle', v: 0.2 }); }], // la spinta di lui, il volo di lei
  'arma-crisalide': [0.36, (k) => { k.rumore(900, { a: 2600, d: 0.2, v: 0.6, q: 1.3, att: 0.05 }); k.rumore(2400, { a: 700, d: 0.16, t: 0.14, v: 0.5, q: 1.2 }); k.metallo(415, { d: 0.5, t: 0.1, v: 0.26 }); k.tono(120, { a: 60, d: 0.2, t: 0.1, v: 0.5 }); }], // lama grande: fende l'aria e risuona
  'arma-cicala': [0.36, (k) => { k.rumore(2600, { a: 5600, d: 0.12, v: 0.5, q: 2 }); k.metallo(880, { d: 0.7, t: 0.05, v: 0.3, parti: [1, 2.76] }); }], // la lama accordata: un fruscio e la nota che resta
  acuto: [0.39, (k) => { k.tono(880, { a: 1760, d: 0.4, tipo: 'triangle', v: 0.35, att: 0.04 }); k.metallo(1760, { d: 0.9, t: 0.12, v: 0.26, parti: [1, 1.5, 2.76] }); k.rumore(3200, { a: 7000, d: 0.3, v: 0.35, q: 2.4, att: 0.05 }); }],
  'arma-occhio-cremisi': [0.36, (k) => { k.rumore(5200, { a: 1500, d: 0.05, v: 0.7, q: 1 }); k.tono(3100, { a: 620, d: 0.17, tipo: 'triangle', v: 0.5 }); k.tono(1550, { a: 1480, d: 0.32, v: 0.16, att: 0.02 }); k.metallo(2093, { d: 0.4, t: 0.03, v: 0.14, parti: [1, 1.5] }); k.tono(130, { a: 60, d: 0.12, v: 0.5 }); }], // un lampo di luce: secco, poi il vetro che canta
  rifrazione: [0.33, (k) => { k.metallo(1760, { d: 0.45, v: 0.32, parti: [1, 1.5, 2.67] }); k.tono(900, { a: 2700, d: 0.12, tipo: 'triangle', v: 0.35 }); k.rumore(6000, { a: 9000, d: 0.12, v: 0.25, q: 2 }); }],
  lente: [0.38, (k) => { k.rumore(2600, { d: 0.02, v: 0.5, q: 2 }); k.metallo(1318, { d: 0.5, t: 0.03, v: 0.26, parti: [1, 2.67] }); k.tono(1318, { a: 1976, d: 0.24, t: 0.03, v: 0.18 }); }],
  occhio: [0.54, (k) => { for (let i = 0; i < 5; i++) k.rumore(1900 + i * 240, { d: 0.018, t: i * 0.045, v: 0.5, q: 3 }); k.tono(300, { a: 620, d: 0.24, tipo: 'triangle', v: 0.3 }); for (const t of [0.3, 0.42]) k.tono(1480, { d: 0.08, t, v: 0.3 }); }], // l'obiettivo che mette a fuoco, poi due segnali
  vigile: [0.65, (k) => { for (const [t, f] of [[0, 1480], [0.08, 1480], [0.16, 1976]]) k.tono(f, { d: t ? 0.09 : 0.06, t, tipo: 'square', v: 0.26, taglio: 4200 }); k.metallo(988, { d: 0.35, t: 0.16, v: 0.18 }); }], // bersaglio agganciato
  'arma-calcio': [0.55, (k) => { k.rumore(700, { a: 300, d: 0.12, v: 0.7 }); k.tono(170, { a: 75, d: 0.14, tipo: 'triangle', v: 0.8 }); }],
  // ---------- esito ----------
  colpito: [0.39, (k) => { k.tono(190, { a: 55, d: 0.2, v: 0.9 }); k.rumore(1300, { a: 380, d: 0.14, v: 0.7, q: 0.8 }); }],
  colpitoForte: [0.36, (k) => { k.tono(170, { a: 34, d: 0.42, v: 1 }); k.rumore(2200, { a: 280, d: 0.3, v: 0.8, q: 0.6 }); k.metallo(740, { d: 0.4, v: 0.22 }); }],
  parato: [0.23, (k) => { k.metallo(520, { d: 0.35, v: 0.4 }); k.rumore(3200, { d: 0.05, v: 0.4 }); }],
  mancato: [0.98, (k) => { k.rumore(1500, { a: 500, d: 0.24, v: 0.6, q: 1.6, att: 0.06 }); }],
  ko: [0.52, (k) => { k.tono(440, { a: 55, d: 0.75, tipo: 'sawtooth', v: 0.35, taglio: 1200 }); k.tono(82, { a: 36, d: 0.6, t: 0.42, v: 1 }); k.rumore(300, { a: 120, d: 0.35, t: 0.42, v: 0.6, q: 0.7 }); }],
  rientro: [0.3, (k) => { k.scala([392, 523, 784], 0.08, { d: 0.24, tipo: 'triangle', v: 0.4 }); k.rumore(1500, { a: 4800, d: 0.36, v: 0.2, q: 2, att: 0.1 }); }],
  // ---------- coperture ----------
  crepaMetallo: [0.18, (k) => { k.metallo(280, { d: 0.32, v: 0.5 }); k.rumore(900, { a: 400, d: 0.14, v: 0.6 }); }],
  rompeMetallo: [0.52, (k) => { k.tono(120, { a: 42, d: 0.35, v: 0.8 }); for (let i = 0; i < 5; i++) k.metallo(caso(220, 760), { d: 0.3, t: i * caso(0.05, 0.09), v: 0.3 }); k.rumore(1400, { a: 300, d: 0.5, v: 0.6, q: 0.6 }); }],
  crepaPietra: [0.6, (k) => { k.rumore(620, { a: 240, d: 0.18, v: 0.9, q: 0.8 }); k.tono(130, { a: 65, d: 0.14, v: 0.6 }); }],
  rompePietra: [0.54, (k) => { k.tono(95, { a: 34, d: 0.5, v: 1 }); for (let i = 0; i < 7; i++) k.rumore(caso(240, 900), { a: 180, d: 0.13, t: i * caso(0.04, 0.09), v: 0.65, q: 1 }); }],
  crepaVetro: [0.48, (k) => { for (let i = 0; i < 4; i++) k.metallo(caso(2100, 3600), { d: 0.12, t: i * 0.035, v: 0.24 }); k.rumore(5200, { d: 0.05, v: 0.5 }); }],
  rompeVetro: [0.73, (k) => { k.rumore(5200, { a: 2800, d: 0.34, v: 0.7, q: 0.7 }); for (let i = 0; i < 12; i++) k.metallo(caso(1900, 5200), { d: caso(0.12, 0.34), t: caso(0, 0.42), v: 0.17, parti: [1, 2.3] }); }],
  crepaFoglie: [1.2, (k) => { for (let i = 0; i < 5; i++) k.rumore(caso(2400, 4600), { d: 0.05, t: i * 0.035, v: 0.5, q: 1.5 }); }],
  rompeFoglie: [0.82, (k) => { for (let i = 0; i < 11; i++) k.rumore(caso(1500, 5000), { d: 0.07, t: i * 0.04, v: 0.55, q: 1.4 }); k.tono(210, { a: 90, d: 0.2, v: 0.4 }); }],
  crepaSchiuma: [1, (k) => { k.rumore(700, { a: 300, d: 0.16, v: 0.7, q: 0.9, att: 0.02 }); }],
  rompeSchiuma: [0.93, (k) => { k.rumore(1200, { a: 260, d: 0.4, v: 0.8, q: 0.7, att: 0.02 }); for (let i = 0; i < 6; i++) { const f = caso(200, 460); k.tono(f, { a: f * 1.7, d: 0.05, t: 0.06 + i * 0.05, v: 0.3 }); } }],
  crepaGuscio: [0.5, (k) => { for (const t of [0, 0.05, 0.12]) k.rumore(caso(900, 1800), { a: 500, d: 0.05, t, v: 0.8, q: 2.2 }); k.tono(240, { a: 150, d: 0.08, tipo: 'triangle', v: 0.5 }); }],
  rompeGuscio: [1, (k) => { for (let i = 0; i < 9; i++) { k.rumore(caso(700, 2600), { a: 420, d: 0.07, t: i * caso(0.025, 0.05), v: 0.75, q: 1.8 }); k.tono(caso(180, 360), { a: 110, d: 0.06, t: i * 0.04, tipo: 'triangle', v: 0.35 }); } k.tono(110, { a: 60, d: 0.2, v: 0.6 }); }],
  // ---------- energia, stati, abilità ----------
  vis: [0.55, (k) => { k.tono(196, { a: 784, d: 0.42, tipo: 'sawtooth', v: 0.16, taglio: 1800, att: 0.08 }); k.scala([784, 988, 1175, 1568], 0.065, { d: 0.3, v: 0.2 }); }],
  abilita: [0.34, (k) => { k.scala([523, 784], 0.07, { d: 0.2, tipo: 'triangle', v: 0.4 }); k.rumore(1800, { a: 3600, d: 0.18, v: 0.2, q: 2, att: 0.04 }); }],
  nodus: [0.23, (k) => { k.metallo(660, { d: 0.9, v: 0.3, parti: [1, 1.5, 2.67, 4] }); k.tono(165, { a: 330, d: 0.7, v: 0.3, att: 0.15 }); }],
  bandieraTorna: [0.43, (k) => { k.scala([784, 1175, 1568], 0.09, { d: 0.4, v: 0.24 }); k.rumore(1200, { a: 4200, d: 0.4, v: 0.25, q: 1.6, att: 0.12 }); }],
  bandieraPresa: [0.51, (k) => { k.rumore(500, { a: 1700, d: 0.16, v: 0.6, q: 0.8, att: 0.02 }); k.rumore(900, { a: 400, d: 0.14, t: 0.15, v: 0.45, q: 0.8 }); k.scala([587, 880, 1175], 0.07, { t: 0.06, d: 0.24, tipo: 'triangle', v: 0.4 }); }], // il telo che schiocca
  bandieraPassa: [0.44, (k) => { k.rumore(700, { a: 2600, d: 0.3, v: 0.5, q: 1, att: 0.08 }); k.tono(440, { a: 880, d: 0.26, tipo: 'triangle', v: 0.3 }); k.rumore(1100, { a: 500, d: 0.1, t: 0.34, v: 0.5, q: 0.9 }); }],
  bandieraCade: [0.29, (k) => { k.tono(660, { a: 220, d: 0.34, tipo: 'triangle', v: 0.35 }); k.metallo(240, { d: 0.4, t: 0.3, v: 0.32 }); k.metallo(310, { d: 0.3, t: 0.42, v: 0.18 }); k.rumore(700, { a: 260, d: 0.14, t: 0.3, v: 0.4, q: 0.8 }); }],
  bandieraConsegnata: [0.74, (k) => { k.scala([523, 659, 784, 1047], 0.1, { d: 0.2, tipo: 'square', v: 0.2 }); k.accordo([659, 784, 1047], { t: 0.42, d: 0.7, tipo: 'sawtooth', v: 0.16, taglio: 2600 }); k.metallo(1568, { d: 0.8, t: 0.42, v: 0.16 }); }],
  guardia: [0.22, (k) => { k.metallo(330, { d: 0.3, v: 0.35 }); k.tono(150, { d: 0.12, v: 0.5 }); }],
  muro: [0.31, (k) => { k.tono(98, { a: 65, d: 0.5, v: 0.9 }); k.metallo(220, { d: 0.6, v: 0.35 }); k.rumore(420, { d: 0.16, v: 0.5 }); }],
  zampe: [0.51, (k) => { for (let i = 0; i < 4; i++) { k.tono(130 - i * 8, { a: 55, d: 0.12, t: i * 0.075, v: 0.85 }); k.rumore(1500, { a: 500, d: 0.05, t: i * 0.075, v: 0.55, q: 1.8 }); } k.metallo(260, { d: 0.35, t: 0.28, v: 0.22 }); }],
  contrappunto: [0.38, (k) => { k.metallo(660, { d: 0.5, v: 0.3, parti: [1, 2.76] }); k.metallo(990, { d: 0.6, t: 0.11, v: 0.26, parti: [1, 2.76] }); k.rumore(2400, { a: 4200, d: 0.1, v: 0.3, q: 2 }); }],
  muta: [1.1, (k) => { for (let i = 0; i < 7; i++) k.rumore(caso(1100, 2600), { d: 0.045, t: i * 0.035, v: 0.6, q: 2.4 }); k.rumore(600, { a: 2200, d: 0.38, t: 0.2, v: 0.45, q: 0.9, att: 0.08 }); k.tono(150, { a: 260, d: 0.28, t: 0.18, tipo: 'triangle', v: 0.3 }); }],
  guscio: [0.53, (k) => { k.tono(170, { a: 80, d: 0.16, tipo: 'triangle', v: 0.8 }); k.rumore(800, { a: 300, d: 0.12, v: 0.55, q: 1 }); k.tono(255, { a: 190, d: 0.1, t: 0.09, tipo: 'triangle', v: 0.35 }); }],
  radicato: [0.6, (k) => { for (let i = 0; i < 6; i++) k.rumore(caso(500, 1500), { d: 0.06, t: i * 0.04, v: 0.55, q: 2.4 }); k.tono(180, { a: 105, d: 0.32, tipo: 'triangle', v: 0.45, trema: 0.05, fr: 14 }); }],
  registrato: [0.38, (k) => { k.rumore(1300, { d: 0.035, v: 0.9 }); k.tono(1000, { d: 0.16, t: 0.08, v: 0.35 }); k.rumore(1300, { d: 0.035, t: 0.27, v: 0.7 }); }],
  cura: [0.47, (k) => { k.scala([523, 659, 784, 1047], 0.075, { d: 0.4, v: 0.26 }); }],
  libero: [0.32, (k) => { k.scala([494, 740], 0.08, { d: 0.22, tipo: 'triangle', v: 0.4 }); }],
  spento: [0.25, (k) => { k.tono(620, { a: 140, d: 0.34, tipo: 'triangle', v: 0.45 }); k.rumore(2200, { a: 600, d: 0.28, v: 0.25 }); }],
  crescono: [0.66, (k) => { for (let i = 0; i < 8; i++) k.rumore(1200 + i * 260, { d: 0.06, t: i * 0.045, v: 0.4, q: 2 }); k.scala([392, 494, 587, 784], 0.08, { d: 0.26, v: 0.2 }); }],
  schiuma: [0.6, (k) => { k.rumore(2800, { a: 900, d: 0.55, v: 0.55, q: 0.6, att: 0.06 }); for (let i = 0; i < 7; i++) { const f = caso(240, 520); k.tono(f, { a: f * 1.8, d: 0.05, t: 0.1 + i * 0.06, v: 0.22 }); } }],
  vapore: [0.44, (k) => { k.rumore(4200, { a: 2000, d: 0.8, v: 0.45, q: 0.5, att: 0.15 }); k.scala([523, 659], 0.14, { d: 0.5, v: 0.18, t: 0.1 }); }],
  ologramma: [0.28, (k) => { k.tono(740, { a: 1480, d: 0.4, v: 0.25, trema: 0.03, fr: 31 }); k.tono(746, { a: 1470, d: 0.4, v: 0.25 }); k.rumore(6000, { d: 0.3, v: 0.12, q: 3, att: 0.1 }); }],
  scambio: [0.32, (k) => { k.tono(1480, { a: 370, d: 0.3, v: 0.3, trema: 0.04, fr: 33 }); k.tono(370, { a: 1480, d: 0.3, v: 0.3 }); }],
  reazione: [0.55, (k) => { for (const t of [0, 0.1]) k.tono(988, { d: 0.09, t, tipo: 'square', v: 0.3, taglio: 3000 }); k.tono(1319, { d: 0.24, t: 0.2, tipo: 'square', v: 0.3, taglio: 3000 }); }],
  // ---------- pubblico e show ----------
  hype: [0.45, (k) => { k.scala([659, 831, 988], 0.055, { d: 0.18, tipo: 'triangle', v: 0.35 }); k.applausi(0.8, 1.5); }],
  azione: [0.67, (k) => { k.scala([523, 659, 784, 1047], 0.06, { d: 0.2, tipo: 'square', v: 0.2 }); }],
  boato: [0.43, (k) => { k.folla(0.6); k.applausi(1.2, 3, 0.1); }],
  sigla: [0.74, (k) => { k.scala([392, 392, 523], 0.13, { d: 0.17, tipo: 'sawtooth', v: 0.3, taglio: 2200 }); k.accordo([523, 659, 784], { t: 0.4, d: 0.75, tipo: 'sawtooth', v: 0.17, taglio: 2600 }); k.tono(131, { t: 0.4, d: 0.7, v: 0.5, tipo: 'triangle' }); k.rumore(6000, { t: 0.4, d: 0.5, v: 0.16, q: 0.5 }); }],
  fineRound: [0.38, (k) => { for (const t of [0, 0.3]) { k.metallo(784, { t, d: 0.7, v: 0.32 }); k.metallo(392, { t, d: 0.8, v: 0.25 }); } }],
  sponsor: [1.1, (k) => { k.rumore(400, { a: 5000, d: 0.35, v: 0.3, q: 1.4, att: 0.2 }); k.scala([523, 659, 784, 1047, 1319], 0.07, { t: 0.22, d: 0.22, tipo: 'square', v: 0.18 }); k.accordo([523, 784, 1047], { t: 0.6, d: 0.8, tipo: 'sawtooth', v: 0.14, taglio: 2800 }); }],
  buio: [0.43, (k) => { k.tono(330, { a: 36, d: 1, tipo: 'sawtooth', v: 0.4, taglio: 900 }); k.rumore(1500, { d: 0.05, v: 0.8 }); k.rumore(900, { a: 120, d: 0.8, v: 0.3 }); }],
  droni: [0.58, (k) => { for (const f of [142, 149, 213]) k.tono(f, { a: f * 0.8, d: 1, tipo: 'sawtooth', v: 0.2, taglio: 1100, att: 0.25, trema: 0.02, fr: 22 }); }],
  cassa: [0.35, (k) => { k.tono(140, { a: 60, d: 0.18, v: 0.9 }); k.metallo(300, { d: 0.22, v: 0.3 }); k.rumore(800, { d: 0.09, v: 0.5 }); }],
  bibita: [0.74, (k) => { k.rumore(2500, { d: 0.04, v: 0.9 }); k.rumore(6500, { a: 4200, d: 0.6, t: 0.03, v: 0.4, q: 0.6 }); for (let i = 0; i < 5; i++) { const f = caso(500, 1100); k.tono(f, { a: f * 1.6, d: 0.04, t: 0.1 + i * 0.07, v: 0.2 }); } }],
  premio: [0.32, (k) => { k.metallo(1047, { d: 0.5, v: 0.3 }); k.metallo(1397, { d: 0.8, t: 0.13, v: 0.32 }); }],
  vittoria: [0.6, (k) => { const l = { tipo: 'sawtooth', taglio: 2600 }; k.scala([523, 523, 523, 659], 0.14, { ...l, d: 0.17, v: 0.28 }); k.scala([784, 659], 0.2, { ...l, t: 0.6, d: 0.22, v: 0.28 }); k.accordo([523, 659, 784, 1047], { ...l, t: 1.02, d: 1.5, v: 0.15 }); k.tono(131, { t: 1.02, d: 1.4, tipo: 'triangle', v: 0.5 }); k.rumore(6500, { t: 1.02, d: 0.9, v: 0.16, q: 0.5 }); }],
  sconfitta: [0.41, (k) => { k.scala([440, 415, 392], 0.24, { d: 0.3, tipo: 'triangle', v: 0.45 }); k.tono(349, { t: 0.72, d: 0.95, tipo: 'triangle', v: 0.45, trema: 0.015, fr: 5 }); k.tono(87, { t: 0.72, d: 0.9, v: 0.4 }); }],
};
export const VOLUMI = { alti: ['Alti', 1.8], medi: ['Medi', 1], bassi: ['Bassi', 0.4], spenti: ['Spenti', 0] };
const ASCIUTTI = new Set(['tasto', 'dado', 'dadiFermi', 'passo', 'guado', 'passoPesante', 'passoRobot']); // senza eco

// uscita: volume, poi un limitatore che evita distorsioni quando si sommano tanti suoni
export function uscita(c, volume) {
  const g = c.createGain(), l = c.createDynamicsCompressor(), eco = c.createConvolver(), e = c.createGain(); g.gain.value = volume; l.threshold.value = -10; l.knee.value = 8; l.ratio.value = 12; l.attack.value = 0.002; l.release.value = 0.16;
  eco.buffer = pronti(c).eco; e.gain.value = 0.22; eco.connect(e).connect(g); g.connect(l).connect(c.destination); return { g, eco, limite: l };
}
export function disegna(c, u, nome, t, s = 1, forza = 1) { const [v, f] = SUONI[nome], g = c.createGain(); g.gain.value = v * forza; g.connect(u.g); if (!ASCIUTTI.has(nome)) g.connect(u.eco); f(kit(c, g, t, s)); }

let c = null, u = null, livello = 'medi', ultimo = new Map(); try { const v = localStorage.getItem('hyperium-suoni'); if (v && Object.hasOwn(VOLUMI, v)) livello = v; } catch { /* niente memoria: restano Medi */ }
export const volume = () => livello;
export function cambiaVolume(v) { livello = v; try { localStorage.setItem('hyperium-suoni', v); } catch { /* come sopra */ } if (v !== 'spenti') sveglia(); if (u) u.g.gain.setTargetAtTime(VOLUMI[v][1], c.currentTime, 0.02); }
// la musica (musica.js) usa lo stesso contesto e lo stesso limitatore, ma ha il suo volume: si sente anche con i suoni spenti
const servono = [() => livello !== 'spenti'], avvisa = []; let ascolta = null;
export const servePer = (f) => servono.push(f), quandoParte = (f) => avvisa.push(f), quandoSuona = (f) => { ascolta = f; }, audio = () => (c && u ? { c, limite: u.limite } : null);
// il browser permette i suoni solo dopo un tocco o un tasto: si parte dal primo
let segno = null; // [tempo dell'audio, ora vera] all'ultimo tocco: se l'ora passa e l'audio resta fermo, il dispositivo l'ha interrotto
// una chiamata, un'altra app o le cuffie possono chiudere l'audio o lasciarlo fermo per sempre, anche se dice «running»: allora al tocco se ne apre uno nuovo
const bloccato = () => c.state === 'closed' || (!!segno && performance.now() - segno[1] > 1200 && c.currentTime === segno[0]);
function butta() { const x = c; c = u = segno = null; ultimo.clear(); if (x) { x.onstatechange = null; try { x.close()?.catch(() => {}); } catch { /* era già chiuso */ } } }
// e: il tocco o il tasto. Chi tocca la pagina la vede, anche se qualche programma che la mostra la dichiara nascosta
export function sveglia(e) {
  const tocco = !!e?.isTrusted; if (!servono.some((f) => f()) || (document.hidden && !tocco)) return;
  try {
    if (c && tocco && bloccato()) butta();
    if (!c) { const x = c = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); u = uscita(x, VOLUMI[livello][1]); x.onstatechange = () => { if (c !== x) return; if (x.state === 'running') avvisa.forEach((f) => f()); else if (!document.hidden) sveglia(); }; }
    if (c.state !== 'running' && c.state !== 'closed') c.resume().catch(() => {});
    if (tocco && (!segno || c.currentTime !== segno[0])) segno = [c.currentTime, performance.now()];
  } catch { butta(); }
}
if (typeof document !== 'undefined') {
  for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, sveglia, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { segno = null; if (!c) return; if (document.hidden) c.suspend().catch(() => {}); else sveglia(); });
}
export const suonati = []; // gli ultimi suoni chiesti, per le prove
export function suona(nome, { forza = 1, fisso = false, ogni = 0.04 } = {}) {
  if (!Object.hasOwn(SUONI, nome)) return console.warn('Suono sconosciuto:', nome); suonati.push(nome); if (suonati.length > 400) suonati.shift();
  if (!c || c.state !== 'running' || livello === 'spenti') return; ascolta?.(nome); const t = c.currentTime; if (t - (ultimo.get(nome) ?? -9) < ogni) return; ultimo.set(nome, t);
  try { disegna(c, u, nome, t + 0.003, fisso ? 1 : caso(0.95, 1.05), forza); } catch (e) { console.warn('Suono non riuscito:', nome, e); }
}
