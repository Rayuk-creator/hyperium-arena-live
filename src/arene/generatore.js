/*
 * Hyperium: Arena Live – generatore di arene casuali (Studio Zenit).
 *
 * Le mappe sono casuali ma simmetriche: si sceglie a caso una metà e la si
 * copia ruotata di 180° per l'altra squadra, (r, c) <-> (15 - r, 15 - c).
 * Ogni mappa nasce da un "seme" (numero intero): stesso seme, stessa mappa.
 * Online chi ospita invia solo il seme.
 *
 * Sempre presenti: palco centrale con la zona centrale, un'insegna gigante
 * per squadra (livello 3, scala), quattro Nodus a terra, schieramenti nelle ultime
 * due righe di ogni squadra. Tutto il resto è casuale. Ogni mappa viene
 * controllata (controllaArena) e, se non passa, rifatta con lo stesso
 * generatore di numeri, quindi il risultato resta deterministico.
 *
 * Formato di uscita: lo stesso di assets/arene/studio-zenit/prima-serata.json.
 * Funziona nel browser (window.HyperiumArene) e in Node (require).
 */
(function (radice) {
  'use strict';

  const N = 16;
  const DIREZIONI = ['E', 'NE', 'NO', 'O', 'SO', 'SE'];
  const OPPOSTA = { E: 'O', O: 'E', NE: 'SO', SO: 'NE', NO: 'SE', SE: 'NO' };
  const VICINI = [
    { E: [0, 1], O: [0, -1], NE: [-1, 0], NO: [-1, -1], SE: [1, 0], SO: [1, -1] }, // righe pari
    { E: [0, 1], O: [0, -1], NE: [-1, 1], NO: [-1, 0], SE: [1, 1], SO: [1, 0] },   // righe dispari
  ];
  const COPERTURE = { vetrata: 1, cassa: 3, distributore: 3, muretto: 5 };
  const MURI = { maxischermo: true };
  const CENTRO = [[7, 6], [7, 7], [7, 8], [8, 7], [8, 8], [8, 9]]; // zona centrale sul palco

  // Nodus: costo di movimento dallo schieramento più vicino (min, max) e da quello più lontano (lontano), esagoni tra due cristalli (tra)
  const NODUS = { min: 4, max: 8, lontano: 11, tra: 4 };

  // ---------- utilità esagoni ----------
  const dentro = (r, c) => r >= 0 && r < N && c >= 0 && c < N;
  const vicino = (r, c, d) => { const v = VICINI[r & 1][d]; return [r + v[0], c + v[1]]; };
  const specchio = (r, c) => [N - 1 - r, N - 1 - c];
  const chiave = (r, c) => r + ',' + c;
  function vicini(r, c) {
    const out = [];
    for (const d of DIREZIONI) { const [rr, cc] = vicino(r, c, d); if (dentro(rr, cc)) out.push([rr, cc, d]); }
    return out;
  }
  function cubo(r, c) { const x = c - (r - (r & 1)) / 2; return [x, r, -x - r]; }
  function distanza(a, b) {
    const p = cubo(a[0], a[1]), q = cubo(b[0], b[1]);
    return Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]));
  }

  // un Nodus si deve vedere dal lato di tutte e due le squadre: niente di alto subito davanti o dietro (insegna e maxischermi coprono 2 righe, la passerella 1)
  function coperto(lv, r, c, muro) {
    return [-2, -1, 1, 2].some((d) => [-1, 0, 1].some((e) => {
      const rr = r + d, cc = c + e, dx = Math.abs(cc + (rr & 1) / 2 - c - (r & 1) / 2);
      return dentro(rr, cc) && ((dx <= 0.5 && (lv[rr][cc] === 3 || (lv[rr][cc] === 2 && Math.abs(d) === 1))) || (dx < 0.5 && muro(rr, cc)));
    }));
  }

  // generatore di numeri casuali con seme (mulberry32)
  function casuale(seme) {
    let a = seme >>> 0;
    const f = function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    f.intero = (min, max) => min + Math.floor(f() * (max - min + 1));
    f.scegli = (lista) => lista[Math.floor(f() * lista.length)];
    f.mescola = (lista) => { const l = lista.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
    return f;
  }

  // ---------- costruzione di una mappa ----------
  function nuovaBozza() {
    const b = {
      lv: Array.from({ length: N }, () => Array(N).fill(0)),
      ter: Array.from({ length: N }, () => Array(N).fill('pista-led')),
      oggetti: [],
      uso: new Map(), // esagono -> cosa lo occupa ("palco", "zona", "copertura", ...)
    };
    for (let r = 0; r < N; r++) { b.ter[r][0] = 'tetto'; b.ter[r][N - 1] = 'tetto'; }
    return b;
  }
  const libero = (b, r, c) => dentro(r, c) && !b.uso.has(chiave(r, c)) && !b.uso.has(chiave(...specchio(r, c)));
  function occupa(b, r, c, cosa) { b.uso.set(chiave(r, c), cosa); b.uso.set(chiave(...specchio(r, c)), cosa); }
  function livello(b, r, c, liv, ter) {
    for (const [rr, cc] of [[r, c], specchio(r, c)]) { b.lv[rr][cc] = liv; b.ter[rr][cc] = ter; }
  }
  function oggetto(b, tipo, r, c, extra) {
    extra = extra || {};
    const a = Object.assign({ tipo, r, c }, extra);
    const [rr, cc] = specchio(r, c);
    const s = { tipo, r: rr, c: cc };
    for (const k in extra) {
      let v = extra[k];
      if (k === 'verso') v = OPPOSTA[v];
      else if (k === 'squadra') v = v === 'A' ? 'B' : 'A';
      else if (k === 'zona' && v.endsWith('-a')) v = v.slice(0, -2) + '-b';
      s[k] = v;
    }
    b.oggetti.push(a, s);
  }
  // un esagono vicino a uno con livello 3 non può stare a livello 2 (al tetto si sale solo con le scale)
  function vicinoA(b, r, c, liv) { return vicini(r, c).some(([rr, cc]) => b.lv[rr][cc] === liv); }

  function prova(rng) {
    const b = nuovaBozza();

    // 1. Palco centrale fisso (livello 1) con la zona centrale
    const palco = [[6, 7], [6, 8], [7, 6], [7, 7], [7, 8]];
    for (const [r, c] of palco) { livello(b, r, c, 1, 'palco'); occupa(b, r, c, 'palco'); }
    for (const [r, c] of [[7, 6], [7, 7], [7, 8]]) oggetto(b, 'zona', r, c, { zona: 'centro' });
    for (const [r, c] of [[6, 7], [6, 8]]) if (rng() < 0.6) { oggetto(b, 'vetrata', r, c); occupa(b, r, c, 'copertura'); }
    // il palco resta riservato: niente altro sopra (le vetrate sono già messe)

    // 2. Schieramento della squadra A: righe 0-1, 6 colonne a caso lungo il bordo
    const s0 = rng.intero(2, 8);
    const schieramento = [];
    for (const r of [0, 1]) for (let c = s0; c < s0 + 6; c++) { oggetto(b, 'schieramento', r, c, { squadra: 'A' }); occupa(b, r, c, 'schieramento'); schieramento.push([r, c]); }
    const lontanoDaSchieramento = (r, c, d) => schieramento.every((p) => distanza(p, [r, c]) >= d);

    // 3. Insegna gigante della squadra A (3 esagoni a livello 3) con pedana e scala
    let insegna = null;
    for (let t = 0; t < 60 && !insegna; t++) {
      const r = rng.intero(1, 5), c = rng.intero(0, N - 1);
      const i = rng.intero(0, 5);
      const d1 = DIREZIONI[i], d2 = DIREZIONI[(i + 1) % 6];
      const celle = [[r, c], vicino(r, c, d1), vicino(r, c, d2)];
      if (!celle.every(([rr, cc]) => libero(b, rr, cc) && b.lv[rr][cc] === 0 && lontanoDaSchieramento(rr, cc, 2))) continue;
      // lontana dalla zona centrale: dall'insegna non si deve dominare il palco
      if (celle.some((p) => CENTRO.some((q) => distanza(p, q) < 4))) continue;
      // la pedana con la scala: un vicino libero dell'insegna
      const intorno = [];
      for (const [rr, cc] of celle) for (const [r2, c2, d] of vicini(rr, cc)) {
        if (celle.some(([a, bb]) => a === r2 && bb === c2)) continue;
        if (libero(b, r2, c2) && b.lv[r2][c2] === 0 && lontanoDaSchieramento(r2, c2, 1)) intorno.push([r2, c2, OPPOSTA[d]]);
      }
      if (!intorno.length) continue;
      insegna = { celle, pedana: rng.scegli(intorno) };
    }
    if (!insegna) return null;
    for (const [r, c] of insegna.celle) { livello(b, r, c, 3, 'tetto-insegna'); occupa(b, r, c, 'insegna'); }
    const [pr, pc, verso] = insegna.pedana;
    livello(b, pr, pc, 1, 'pedana'); occupa(b, pr, pc, 'scala');
    oggetto(b, 'scala', pr, pc, { verso });

    // 4. Zone laterali: 5 esagoni a livello 0, su un lato, righe 5-8
    let zona = null;
    for (let t = 0; t < 80 && !zona; t++) {
      const r = rng.intero(5, 8);
      const c = rng() < 0.5 ? rng.intero(1, 4) : rng.intero(11, 14);
      const vic = rng.mescola(vicini(r, c)).slice(0, 4).map(([a, bb]) => [a, bb]);
      if (vic.length < 4) continue;
      const celle = [[r, c]].concat(vic);
      if (!celle.every(([rr, cc]) => libero(b, rr, cc) && b.lv[rr][cc] === 0)) continue;
      // almeno 2 esagoni di spazio dalla zona centrale e dagli schieramenti
      if (celle.some((p) => CENTRO.some((q) => distanza(p, q) < 3))) continue;
      if (celle.some(([rr, cc]) => !lontanoDaSchieramento(rr, cc, 3) || !lontanoDaSchieramento(...specchio(rr, cc), 3))) continue;
      // la zona e la sua copia non si toccano
      const copia = celle.map(([rr, cc]) => specchio(rr, cc));
      if (celle.some((p) => copia.some((q) => distanza(p, q) < 3))) continue;
      zona = celle;
    }
    if (!zona) return null;
    for (const [r, c] of zona) { oggetto(b, 'zona', r, c, { zona: 'lato-a' }); occupa(b, r, c, 'zona'); }

    // 5. Passerella (livello 2) nel 70% delle mappe: 3-5 esagoni, scala dal livello 0, a volte un gradino
    if (rng() < 0.7) {
      for (let t = 0; t < 40; t++) {
        const lung = rng.intero(3, 5);
        let p = [rng.intero(2, 9), rng.intero(1, 14)];
        const celle = [];
        const ok = (r, c) => libero(b, r, c) && b.lv[r][c] === 0 && !vicinoA(b, r, c, 3) && lontanoDaSchieramento(r, c, 2) &&
          !celle.some(([a, bb]) => a === r && bb === c) && !celle.some(([a, bb]) => { const [x, y] = specchio(a, bb); return x === r && y === c; });
        if (!ok(p[0], p[1])) continue;
        celle.push(p);
        while (celle.length < lung) {
          const ult = celle[celle.length - 1];
          const avanti = rng.mescola(vicini(ult[0], ult[1])).filter(([r, c]) => ok(r, c));
          if (!avanti.length) break;
          celle.push([avanti[0][0], avanti[0][1]]);
        }
        if (celle.length < 3) continue;
        // la passerella non deve toccare la propria copia
        if (celle.some((a) => celle.some((q) => distanza(a, specchio(q[0], q[1])) < 2))) continue;
        // accesso con una scala da un esagono libero a livello 0
        const accessi = [];
        for (const [rr, cc] of celle) for (const [r2, c2, d] of vicini(rr, cc)) {
          if (celle.some(([a, bb]) => a === r2 && bb === c2)) continue;
          if (libero(b, r2, c2) && b.lv[r2][c2] === 0) accessi.push([r2, c2, OPPOSTA[d]]);
        }
        if (accessi.length < 2) continue;
        for (const [r, c] of celle) { livello(b, r, c, 2, 'passerella'); occupa(b, r, c, 'passerella'); }
        const acc = rng.scegli(accessi);
        oggetto(b, 'scala', acc[0], acc[1], { verso: acc[2] }); occupa(b, acc[0], acc[1], 'scala');
        if (rng() < 0.5) {
          const altri = accessi.filter(([r, c]) => libero(b, r, c));
          if (altri.length) { const g = rng.scegli(altri); livello(b, g[0], g[1], 1, 'pedana'); occupa(b, g[0], g[1], 'gradino'); }
        }
        break;
      }
    }

    // 6. Pedane basse (livello 1): da 2 a 4 gruppi di 1-3 esagoni
    const nPedane = rng.intero(2, 4);
    for (let g = 0, t = 0; g < nPedane && t < 60; t++) {
      const r = rng.intero(2, 9), c = rng.intero(0, N - 1);
      if (!libero(b, r, c) || b.lv[r][c] !== 0) continue;
      const celle = [[r, c]];
      const lung = rng.intero(1, 3);
      while (celle.length < lung) {
        const ult = celle[celle.length - 1];
        const av = rng.mescola(vicini(ult[0], ult[1])).filter(([rr, cc]) => libero(b, rr, cc) && b.lv[rr][cc] === 0 && !celle.some(([a, bb]) => a === rr && bb === cc));
        if (!av.length) break;
        celle.push([av[0][0], av[0][1]]);
      }
      if (celle.some((p) => celle.some((q) => distanza(p, specchio(q[0], q[1])) < 1))) continue;
      for (const [rr, cc] of celle) livello(b, rr, cc, 1, 'pedana'); // le pedane restano libere: ci si può mettere sopra una copertura
      g++;
    }

    // 7. Nodus: due per metà, tutti a terra (mai in cima all'insegna: nessuno ci arrivava), righe 3-7, fuori dalle zone e lontani tra loro.
    //    Che ci si arrivi in fretta lo guarda controllaArena, quando ci sono anche le coperture
    const cristalli = [];
    for (let t = 0; t < 120 && cristalli.length < 4; t++) {
      const p = [rng.intero(3, 7), rng.intero(0, N - 1)], q = specchio(p[0], p[1]);
      if (!libero(b, p[0], p[1]) || b.lv[p[0]][p[1]] !== 0 || coperto(b.lv, p[0], p[1], () => false) || distanza(p, q) < NODUS.tra || cristalli.some((x) => distanza(p, x) < NODUS.tra)) continue;
      oggetto(b, 'nodus', p[0], p[1]); occupa(b, p[0], p[1], 'nodus'); cristalli.push(p, q);
    }
    if (cristalli.length < 4) return null;

    // 8. Coperture e maxischermi
    const posa = (tipo, quanti, gruppo) => {
      for (let g = 0, t = 0; g < quanti && t < 120; t++) {
        const r = rng.intero(1, 10), c = rng.intero(0, N - 1);
        const celle = [[r, c]];
        if (gruppo === 2) { const v = rng.scegli(vicini(r, c)); celle.push([v[0], v[1]]); }
        if (!celle.every(([rr, cc]) => libero(b, rr, cc) && b.lv[rr][cc] <= 1)) continue;
        if (celle.some((p) => celle.some((q) => distanza(p, specchio(q[0], q[1])) < 1))) continue;
        // niente coperture davanti a una scala né sul suo arrivo
        if (celle.some(([rr, cc]) => b.oggetti.some((o) => o.tipo === 'scala' && ((o.r === rr && o.c === cc) || (() => { const [x, y] = vicino(o.r, o.c, o.verso); return x === rr && y === cc; })())))) continue;
        for (const [rr, cc] of celle) { oggetto(b, tipo, rr, cc); occupa(b, rr, cc, 'copertura'); }
        g++;
      }
    };
    posa('maxischermo', rng.intero(1, 2), 2);
    posa('muretto', rng.intero(1, 2), rng() < 0.5 ? 2 : 1);
    posa('distributore', rng.intero(1, 2), 1);
    posa('vetrata', rng.intero(2, 4), 1);
    posa('cassa', rng.intero(4, 7), 1);

    return b;
  }

  function comeMappa(b, seme, tentativo) {
    return {
      nome: 'Studio Zenit – arena casuale ' + seme,
      scenario: 'prima-serata',
      seme,
      tentativo,
      griglia: {
        colonne: N, righe: N,
        forma: 'esagoni con la punta in alto (pointy-top)',
        coordinate: 'odd-r: le righe dispari sono spostate di mezzo esagono a destra; riga 0 in alto',
        simmetria: 'rotazione di 180°: (r, c) <-> (15 - r, 15 - c)',
        direzioni: 'E, NE, NO, O, SO, SE',
      },
      livelli: b.lv.map((riga) => riga.join('')),
      terreno: b.ter.map((riga) => riga.slice()),
      oggetti: b.oggetti,
    };
  }

  // ---------- controllo (stesse regole di tools/arene/controlla_pianta.py, più quelle d'equilibrio) ----------
  function controllaArena(m, opzioni) {
    opzioni = Object.assign({ distanzaZonaMin: 5, distanzaZonaMax: 10 }, opzioni || {});
    const lv = m.livelli.map((riga) => Array.from(riga, Number));
    const errori = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const [rr, cc] = specchio(r, c);
      if (lv[r][c] !== lv[rr][cc] || m.terreno[r][c] !== m.terreno[rr][cc]) errori.push('asimmetria in ' + chiave(r, c));
    }
    const tutti = new Set(m.oggetti.map((o) => o.tipo + '@' + chiave(o.r, o.c)));
    for (const o of m.oggetti) if (!tutti.has(o.tipo + '@' + chiave(...specchio(o.r, o.c)))) errori.push(o.tipo + ' senza copia in ' + chiave(o.r, o.c));

    const per = new Map();
    for (const o of m.oggetti) { const k = chiave(o.r, o.c); if (!per.has(k)) per.set(k, []); per.get(k).push(o.tipo); }
    const bloccati = new Set();
    for (const [k, tipi] of per) {
      const cop = tipi.filter((t) => COPERTURE[t] || MURI[t]);
      if (cop.length > 1) errori.push('due coperture in ' + k);
      if (cop.length) { bloccati.add(k); if (tipi.length > cop.length) errori.push('copertura sopra ' + tipi.join('+') + ' in ' + k); }
    }
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++)
      if (lv[r][c] === 3) for (const [rr, cc] of vicini(r, c)) if (lv[rr][cc] === 2) errori.push('passerella accanto al tetto in ' + chiave(rr, cc));

    const scale = new Map();
    for (const o of m.oggetti) if (o.tipo === 'scala') {
      const [rr, cc] = vicino(o.r, o.c, o.verso);
      if (!dentro(rr, cc) || lv[rr][cc] - lv[o.r][o.c] < 2) errori.push('scala inutile in ' + chiave(o.r, o.c));
      else if (bloccati.has(chiave(rr, cc)) || bloccati.has(chiave(o.r, o.c))) errori.push('scala bloccata in ' + chiave(o.r, o.c));
      scale.set(chiave(o.r, o.c), o.verso);
    }

    function costi(partenze) {
      const dist = new Map(partenze.map((p) => [chiave(...p), 0]));
      const coda = partenze.map((p) => [0, p[0], p[1]]);
      while (coda.length) {
        coda.sort((a, b2) => a[0] - b2[0]);
        const [d, r, c] = coda.shift();
        if (d > dist.get(chiave(r, c))) continue;
        for (const [rr, cc, dir] of vicini(r, c)) {
          if (bloccati.has(chiave(rr, cc))) continue;
          const su = lv[rr][cc] - lv[r][c];
          if (su >= 2 && scale.get(chiave(r, c)) !== dir) continue;
          const nd = d + 1 + Math.max(su, 0);
          if (nd < (dist.has(chiave(rr, cc)) ? dist.get(chiave(rr, cc)) : 1e9)) { dist.set(chiave(rr, cc), nd); coda.push([nd, rr, cc]); }
        }
      }
      return dist;
    }
    const sch = { A: [], B: [] };
    for (const o of m.oggetti) if (o.tipo === 'schieramento') sch[o.squadra].push([o.r, o.c]);
    if (sch.A.length !== 12 || sch.B.length !== 12) errori.push('schieramenti incompleti');
    const dist = { A: costi(sch.A), B: costi(sch.B) };
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (bloccati.has(chiave(r, c))) continue;
      for (const s of ['A', 'B']) if (!dist[s].has(chiave(r, c))) { errori.push('squadra ' + s + ': ' + chiave(r, c) + ' irraggiungibile'); }
    }
    const zone = {};
    for (const o of m.oggetti) if (o.tipo === 'zona') (zone[o.zona] = zone[o.zona] || []).push([o.r, o.c]);
    const distanze = {};
    for (const nome in zone) {
      const a = Math.min(...zone[nome].map((p) => dist.A.get(chiave(...p)) ?? 99));
      const b2 = Math.min(...zone[nome].map((p) => dist.B.get(chiave(...p)) ?? 99));
      distanze[nome] = [a, b2];
      if (a < opzioni.distanzaZonaMin || a > opzioni.distanzaZonaMax || b2 < opzioni.distanzaZonaMin || b2 > opzioni.distanzaZonaMax)
        errori.push('zona ' + nome + ' a distanza ' + a + '/' + b2);
      // ogni zona ha almeno una copertura o un muro entro 2 esagoni
      const ripari = [...bloccati].filter((k) => zone[nome].some((p) => distanza(p, k.split(',').map(Number)) <= 2));
      if (!ripari.length) errori.push('zona ' + nome + ' senza ripari vicini');
    }
    const nodi = m.oggetti.filter((o) => o.tipo === 'nodus');
    if (nodi.length !== 4) errori.push(nodi.length + ' Nodus invece di 4');
    nodi.forEach((o, i) => {
      const k = chiave(o.r, o.c), [vicina, lontana] = [dist.A.get(k) ?? 99, dist.B.get(k) ?? 99].sort((a, b2) => a - b2);
      if (lv[o.r][o.c] !== 0) errori.push('Nodus non a terra in ' + k);
      if (vicina < NODUS.min || vicina > NODUS.max || lontana > NODUS.lontano) errori.push('Nodus ' + k + ' a distanza ' + vicina + '/' + lontana);
      if (coperto(lv, o.r, o.c, (rr, cc) => (per.get(chiave(rr, cc)) || []).some((x) => MURI[x]))) errori.push('Nodus nascosto in ' + k);
      if (nodi.some((x, j) => j > i && distanza([o.r, o.c], [x.r, x.c]) < NODUS.tra)) errori.push('Nodus troppo vicini in ' + k);
    });
    return { ok: errori.length === 0, errori, distanze };
  }

  function generaArena(seme, opzioni) {
    seme = (seme >>> 0) || 1;
    const rng = casuale(seme);
    for (let t = 1; t <= 300; t++) {
      const b = prova(rng);
      if (!b) continue;
      const m = comeMappa(b, seme, t);
      if (controllaArena(m, opzioni).ok) return m;
    }
    throw new Error('nessuna arena valida per il seme ' + seme);
  }

  const api = { generaArena, controllaArena, casuale, N };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else radice.HyperiumArene = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
