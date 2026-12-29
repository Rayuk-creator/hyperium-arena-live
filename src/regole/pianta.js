// L'arena vista dalle regole: griglia, livelli, oggetti, percorsi. Niente grafica: gira anche in Node.
export const N = 16;
export const ALTO = 32; // un livello, in pixel
export const PELO = 5; // il pelo dell'acqua, in pixel sotto la riva
export const DIREZIONI = ['E', 'NE', 'NO', 'O', 'SO', 'SE'];
const VICINI = [
  { E: [0, 1], O: [0, -1], NE: [-1, 0], NO: [-1, -1], SE: [1, 0], SO: [1, -1] },
  { E: [0, 1], O: [0, -1], NE: [-1, 1], NO: [-1, 0], SE: [1, 1], SO: [1, 0] },
];
export const vicino = (r, c, d) => { const v = VICINI[r & 1][d]; return [r + v[0], c + v[1]]; };
export const dentro = (r, c) => r >= 0 && r < N && c >= 0 && c < N;
// coperture: quanti colpi reggono e quanti dadi di difesa danno. Il maxischermo è un muro: niente dadi e non si rompe
// siepe, schiuma e guscio non fanno parte della pianta: li creano Nerine, Thessa e Tibor durante la partita
export const RESISTENZA = { vetrata: 1, cassa: 3, distributore: 3, muretto: 5, siepe: 2, schiuma: 3, guscio: 3 };
export const RIPARO = { vetrata: 1, cassa: 1, distributore: 1, muretto: 2, siepe: 1, schiuma: 1, guscio: 1 };
export const PETTO = 1.5; // altezza, in livelli, a cui passa il colpo: dal petto di chi attacca al petto del bersaglio
export function cubo(k) { const r = Math.floor(k / N), x = (k % N) - (r - (r & 1)) / 2; return [x, r, -x - r]; }
const DISTANZE = new Uint8Array(N ** 4); for (let a = 0; a < N * N; a++) for (let b = 0; b < N * N; b++) { const p = cubo(a), q = cubo(b); DISTANZE[a * N * N + b] = Math.max(...p.map((v, i) => Math.abs(v - q[i]))); }
export const distanza = (a, b) => DISTANZE[a * N * N + b]; // già calcolate: il computer le chiede di continuo
export const BLOCCA = { cassa: 1, muretto: 1, distributore: 1, vetrata: 1, maxischermo: 1 };
// ---------- la linea di tiro vera ----------
// Un colpo va dritto dal centro di un esagono al centro dell'altro: contano gli esagoni che attraversa davvero, anche per poco, e la forma vera di quello che incontra.
// Misure in larghezze di esagono (64 pixel). SFIORA: sotto questa lunghezza è solo uno spigolo toccato. SCHERMO: metà larghezza e metà spessore del maxischermo più 3 pixel d'aria, e altezza in livelli
const SFIORA = 0.02, SCHERMO = { largo: 33 / 64, spesso: 11 / 64, alto: 80 / ALTO }, piano = ([x, y]) => [x + y / 2, y * Math.sqrt(3) / 2];
const VERSI = [0, 1, 2].map((i) => [Math.cos(i * Math.PI / 3), -Math.sin(i * Math.PI / 3)]); // E, NE, NO: i tre versi dei lati di un esagono, e quelli in cui può stare un pannello
// tratto della linea dentro una forma, da 0 (partenza) a 1 (arrivo), o null. lati: [verso, mezza misura]; o: dalla forma alla partenza, d: dalla partenza all'arrivo
function dentroForma(o, d, lati) {
  let t0 = 0, t1 = 1; for (const [[u, v], m] of lati) { const q = o[0] * u + o[1] * v, w = d[0] * u + d[1] * v; if (Math.abs(w) < 1e-9) { if (Math.abs(q) >= m) return null; continue; } const g = (-m - q) / w, h = (m - q) / w; t0 = Math.max(t0, Math.min(g, h)); t1 = Math.min(t1, Math.max(g, h)); }
  return (t1 - t0) * Math.hypot(...d) > SFIORA ? [t0, t1] : null;
}
const ESAGONO = VERSI.map((v) => [v, 0.5]), PANNELLO = VERSI.map((v) => [[v, SCHERMO.largo], [[-v[1], v[0]], SCHERMO.spesso]]);
// esagoni attraversati andando da a a b, estremi esclusi, dal più vicino ad a: { k, tratto, o, d }. Se la linea corre sul bordo tra due esagoni, s (1 o -1) dice da che lato la si guarda.
// Dipende solo da quanto sono lontani a e b, quindi si calcola una volta per tutte
const STRADE = new Map();
function strada(a, b, s) {
  const p = cubo(a), q = cubo(b), dx = q[0] - p[0], dr = q[1] - p[1], nome = ((dx + 40) * 100 + dr + 40) * s; let l = STRADE.get(nome);
  if (!l) {
    l = []; const d = piano([dx, dr]), n = Math.hypot(...d) || 1, lato = [-d[1] / n * 2e-4 * s, d[0] / n * 2e-4 * s]; // la linea si sposta di un niente, 0,01 pixel
    for (let x = Math.min(0, dx) - 1; x <= Math.max(0, dx) + 1; x++) for (let r = Math.min(0, dr) - 1; r <= Math.max(0, dr) + 1; r++) {
      if ((!x && !r) || (x === dx && r === dr)) continue; const c = piano([x, r]), o = [lato[0] - c[0], lato[1] - c[1]], t = dentroForma(o, d, ESAGONO); if (t) l.push({ x, r, t, o, d });
    } STRADE.set(nome, l.sort((u, v) => u.t[0] - v.t[0]));
  }
  return l;
}
// l'esagono della strada, a partire da a: -1 se è fuori dall'arena
const posto = (a, e) => { const r = Math.floor(a / N) + e.r, c = cubo(a)[0] + e.x + (r - (r & 1)) / 2; return dentro(r, c) ? r * N + c : -1; };

export class Pianta {
  constructor(mappa, stato = 'intatte') {
    this.mappa = mappa; this.seme = mappa.seme || 7; this.stato = stato;
    this.lv = mappa.livelli.map((r) => Array.from(r, Number));
    this.oggetti = [...mappa.oggetti]; this.per = new Map(); this.scale = new Map(); this.colpi = new Map(); // colpi: punti di resistenza persi, per esagono
    this.schermi = new Map(); this.aggiunte = new Map(); this.memoria = new Map(); // schermi: verso di ogni maxischermo; aggiunte: esagono -> { tipo: 'siepe' | 'schiuma' | 'guscio', i: chi l'ha creata, colpi }; memoria: viste già calcolate
    for (const o of mappa.oggetti) {
      const k = o.r * N + o.c; if (!this.per.has(k)) this.per.set(k, []);
      this.per.get(k).push(o); if (o.tipo === 'scala') this.scale.set(k, o.verso);
    }
    for (const o of mappa.oggetti) if (o.tipo === 'maxischermo') this.schermi.set(o.r * N + o.c, this.verso(o));
  }
  livello(r, c) { return dentro(r, c) ? this.lv[r][c] : 0; }
  y(r, c) { return this.livello(r, c) * ALTO - (this.acqua(r, c) ? PELO : 0); }
  // due esagoni accanto, a 1 livello di differenza al massimo: da uno si arriva all'altro con un'arma da mischia, una cura, uno scudo. Chi sta in cima a una torre non è «accanto» a chi le sta ai piedi
  aPortata(a, b) { return distanza(a, b) === 1 && Math.abs(this.lv[Math.floor(a / N)][a % N] - this.lv[Math.floor(b / N)][b % N]) < 2; }
  tipi(r, c) { return (this.per.get(r * N + c) || []).map((o) => o.tipo); }
  coperturaFissa(r, c) { return this.tipi(r, c).find((t) => BLOCCA[t]); }
  copertura(r, c) { return this.aggiunte.get(r * N + c)?.tipo ?? this.coperturaFissa(r, c); }
  // livello del pavimento, senza il blocco di schiuma che ci può stare sopra
  base(r, c) { return this.livello(r, c) - (this.aggiunte.get(r * N + c)?.tipo === 'schiuma' ? 1 : 0); }
  // resistenza rimasta della copertura in un esagono: 0 se rotta o assente
  resta(r, c) { const a = this.aggiunte.get(r * N + c); return a ? RESISTENZA[a.tipo] - a.colpi : this.restaFissa(r, c); }
  restaFissa(r, c) { const t = this.coperturaFissa(r, c); if (!t) return 0; if (t === 'maxischermo') return Infinity; return this.stato === 'macerie' ? 0 : Math.max(0, RESISTENZA[t] - (this.colpi.get(r * N + c) || 0)); }
  rovinata(r, c) { const t = this.coperturaFissa(r, c), x = this.restaFissa(r, c); return x > 0 && (this.stato === 'danneggiate' || x < RESISTENZA[t]); }
  bloccato(r, c) { return this.resta(r, c) > 0 && this.copertura(r, c) !== 'schiuma'; } // sul blocco di schiuma si sale
  // canale del Mercato dei Canali: si guada, ma 1 di movimento in più. Un blocco di schiuma indurita galleggia e fa da passerella
  acqua(r, c) { return this.mappa.terreno?.[r]?.[c] === 'acqua' && this.aggiunte.get(r * N + c)?.tipo !== 'schiuma'; }
  fatica(r, c) { return this.macerie(r, c) || this.acqua(r, c) ? 1 : 0; } // movimento in più per entrarci: macerie o acqua, mai tutte e due
  macerie(r, c) { const t = this.copertura(r, c); return !!t && t !== 'vetrata' && this.resta(r, c) === 0; } // terreno difficile: 1 di movimento in più
  colpisci(k, n = 1) {
    const a = this.aggiunte.get(k); if (a) { a.colpi += n; if (a.colpi < RESISTENZA[a.tipo]) return RESISTENZA[a.tipo] - a.colpi; this.togli(k); return 0; }
    this.colpi.set(k, (this.colpi.get(k) || 0) + n); return this.resta(Math.floor(k / N), k % N);
  }
  ripara(k, n) { const a = this.aggiunte.get(k); if (a) a.colpi = Math.max(0, a.colpi - n); else this.colpi.set(k, Math.max(0, (this.colpi.get(k) || 0) - n)); return this.resta(Math.floor(k / N), k % N); }
  aggiungi(k, tipo, i) { this.aggiunte.set(k, { tipo, i, colpi: 0 }); if (tipo === 'schiuma') this.lv[Math.floor(k / N)][k % N]++; this.memoria.clear(); }
  togli(k) { const a = this.aggiunte.get(k); if (!a) return; this.aggiunte.delete(k); if (a.tipo === 'schiuma') this.lv[Math.floor(k / N)][k % N]--; this.memoria.clear(); }

  // Linea di vista da centro a centro, dal petto di chi attacca al petto del bersaglio. Se corre proprio sul bordo tra due esagoni si provano tutti e due i lati: basta che uno sia libero.
  // La fermano gli esagoni in cui la linea entrerebbe sotto il pavimento e i maxischermi che attraversa davvero: se ci passa accanto o sopra si vede. Le coperture non la fermano: proteggono chi ci sta dietro.
  // Restituisce { libera, lati: ultimo esagono prima del bersaglio per ogni lato libero, muro: esagono che ferma la vista }
  vista(a, b) { const m = a * N * N + b; let v = this.memoria.get(m); if (!v) this.memoria.set(m, v = this.#vista(a, b)); return v; }
  #vista(a, b) {
    const la = this.lv[Math.floor(a / N)][a % N] + PETTO, lb = this.lv[Math.floor(b / N)][b % N] + PETTO, lati = new Set(); let muro = null, libera = false;
    if (distanza(a, b) < 2) return { libera: true, lati: [], muro };
    const basso = ([t0, t1]) => Math.min(la + (lb - la) * t0, la + (lb - la) * t1); // il punto più basso della linea in quel tratto
    for (const s of [1, -1]) {
      let ultimo = -1, ferma = null, fuori = false;
      for (const e of strada(a, b, s)) {
        const k = posto(a, e); if (k < 0) { fuori = true; break; } const r = Math.floor(k / N), c = k % N, piede = this.base(r, c), v = this.schermi.get(k); ultimo = k;
        if (piede > basso(e.t) + 0.002) { ferma = k; break; }
        if (v !== undefined) { const t = dentroForma(e.o, e.d, PANNELLO[v]); if (t && piede + SCHERMO.alto > basso(t) + 0.002) { ferma = k; break; } }
      }
      if (fuori) continue;
      if (ferma === null) { libera = true; lati.add(ultimo); } else muro ??= ferma;
    }
    return { libera, lati: [...lati], muro: libera ? null : muro };
  }
  // la linea da a a b tocca uno di questi esagoni, compresi i due estremi? Se corre sul bordo tra due esagoni si conta solo se li tocca da tutti e due i lati, come per la vista
  tocca(a, b, celle) { return celle.has(a) || celle.has(b) || [1, -1].every((s) => strada(a, b, s).some((e) => celle.has(posto(a, e)))); }
  // una cassa calata dai droni di Zefirax: da qui in poi è una cassa come le altre
  consegna(k) { const o = { tipo: 'cassa', r: Math.floor(k / N), c: k % N }; this.oggetti.push(o); if (!this.per.has(k)) this.per.set(k, []); this.per.get(k).push(o); this.memoria.clear(); }
  // costo di movimento minimo da un esagono: 1 per passo + 1 per ogni livello salito; 2+ livelli solo con la scala
  percorsi(r0, c0) {
    const costo = new Map([[r0 * N + c0, 0]]), da = new Map(), coda = [[0, r0, c0]];
    while (coda.length) {
      coda.sort((a, b) => a[0] - b[0]);
      const [d, r, c] = coda.shift(), k = r * N + c;
      if (d > costo.get(k)) continue;
      for (const dir of DIREZIONI) {
        const [rr, cc] = vicino(r, c, dir);
        if (!dentro(rr, cc) || this.bloccato(rr, cc)) continue;
        const su = this.lv[rr][cc] - this.lv[r][c];
        if (su >= 2 && this.scale.get(k) !== dir) continue;
        const kk = rr * N + cc, nd = d + 1 + Math.max(su, 0) + this.fatica(rr, cc);
        if (nd < (costo.get(kk) ?? 1e9)) { costo.set(kk, nd); da.set(kk, k); coda.push([nd, rr, cc]); }
      }
    }
    return { costo, da };
  }
  // direzione lungo cui sta un pannello: verso il vicino dello stesso tipo, altrimenti est-ovest. 0: E, 1: NE, 2: NO
  verso(o) { const i = DIREZIONI.findIndex((d) => { const [r, c] = vicino(o.r, o.c, d); return dentro(r, c) && this.tipi(r, c).includes(o.tipo); }); return Math.max(0, i) % 3; }
  angolo(o) { return this.verso(o) * Math.PI / 3; }
}

