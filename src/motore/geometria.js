// Geometria dell'arena: dai dati della pianta (JSON) ai triangoli.
// Unità: 1 unità del mondo = 1 pixel dei disegni. y verso l'alto, x a est, z a sud (riga che cresce).
import * as THREE from 'three';

export const N = 16;
export const LARGO = 64;                      // esagono largo 64 pixel (da lato a lato)
export const RAGGIO = LARGO / Math.sqrt(3);   // centro-vertice, anche lunghezza del lato: 36,95
export const PASSO = RAGGIO * 1.5;            // distanza tra due righe
export const ALTO = 32;                       // un livello
const CX = (N - 0.5) * LARGO / 2, CZ = (N - 1) * PASSO / 2;

export const DIREZIONI = ['E', 'NE', 'NO', 'O', 'SO', 'SE'];
const VICINI = [
  { E: [0, 1], O: [0, -1], NE: [-1, 0], NO: [-1, -1], SE: [1, 0], SO: [1, -1] },
  { E: [0, 1], O: [0, -1], NE: [-1, 1], NO: [-1, 0], SE: [1, 1], SO: [1, 0] },
];
export const vicino = (r, c, d) => { const v = VICINI[r & 1][d]; return [r + v[0], c + v[1]]; };
export const dentro = (r, c) => r >= 0 && r < N && c >= 0 && c < N;
export const centro = (r, c) => [(c + (r & 1) * 0.5) * LARGO - CX, r * PASSO - CZ];
// vettore unitario della direzione, sul piano (x, z)
export const VETTORE = Object.fromEntries(DIREZIONI.map((d, i) => [d, [Math.cos(i * Math.PI / 3), -Math.sin(i * Math.PI / 3)]]));

// numero "a caso" ma sempre uguale per lo stesso esagono
export function caso(...n) {
  let h = 2166136261;
  for (const v of n) { h ^= v + 1013; h = Math.imul(h, 16777619); h ^= h >>> 13; }
  h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}
function pesca(lista, x) { // lista di [nome, peso]
  let t = lista.reduce((s, v) => s + v[1], 0) * x;
  for (const [n, p] of lista) if ((t -= p) < 0) return n;
  return lista[lista.length - 1][0];
}
const gruppo = (pezzo, righe, peso = 1) => righe.flatMap((r) => [1, 2, 3, 4].map((c) => [`${pezzo}-${r}-${c}`, peso]));

// Pesi delle varianti, dalle note di STATO.md: «usare di rado» = peso basso
const VARIANTI = {
  'pista-led': [...gruppo('pista-led', [1], 3), ...gruppo('pista-led', [3], 2), ...gruppo('pista-led', [4], 3), ...gruppo('pista-led', [2], 0.9)],
  tetto: [['tetto-1-1', 3], ['tetto-1-2', 3], ['tetto-2-1', 3], ['tetto-3-1', 3], ['tetto-3-3', 6], ['tetto-3-4', 3], ['tetto-4-2', 3], ['tetto-4-3', 3],
    ['tetto-1-3', 0.6], ['tetto-1-4', 0.6], ['tetto-2-3', 0.6], ['tetto-2-4', 0.4], ['tetto-3-2', 0.6], ['tetto-4-1', 0.6]],
  palco: [...gruppo('palco', [1], 2), ...gruppo('palco', [2], 1)],
  pedana: gruppo('pedana', [1, 2, 3, 4]),
  passerella: gruppo('passerella', [1, 4]),
  'tetto-insegna': gruppo('tetto-insegna', [1, 2, 3, 4]),
  'tetto-insegna-nodus': gruppo('tetto-insegna', [1, 4]), // sotto il Nodus niente botola
};
const MACERIE = { cassa: gruppo('macerie', [1, 2]), distributore: [['macerie-3-1', 2], ['macerie-3-4', 2], ['macerie-3-2', 1], ['macerie-3-3', 1]], muretto: gruppo('macerie', [4]) };
export const BLOCCA = { cassa: 1, muretto: 1, distributore: 1, vetrata: 1, maxischermo: 1 };

// quale fattore di luminosità usa un triangolo: 0–3 = faccia superiore di quel livello, 4 = nessuno, 5 = coperchio cassa
const NESSUNO = 4, COPERCHIO = 5;

class Maglia {
  constructor(facce) { this.f = facce; this.p = []; this.n = []; this.u = []; this.a = []; this.i = []; this.celle = []; }
  // quadrilatero: o = angolo in alto a sinistra, dx = verso destra, giu = verso il basso; uv in pixel della faccia
  quad(o, dx, giu, nome, uv, { fattore = NESSUNO, tono = 1, led = 0.6, cella = -1 } = {}) {
    const [strato, w, h] = this.f[nome]; uv = uv || [0, 0, w, h];
    const n = new THREE.Vector3().crossVectors(giu, dx).normalize(), b = this.p.length / 3;
    for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      this.p.push(o.x + dx.x * s + giu.x * t, o.y + dx.y * s + giu.y * t, o.z + dx.z * s + giu.z * t);
      this.n.push(n.x, n.y, n.z);
      this.u.push((uv[0] + uv[2] * s) / 64, (uv[1] + uv[3] * t) / 96, strato);
      this.a.push(fattore, tono, led);
    }
    this.i.push(b, b + 3, b + 1, b + 1, b + 3, b + 2); this.celle.push(cella, cella);
  }
  // rivestimento a grandezza vera con i tasselli 32 x 32 dei lati
  metallo(o, dx, giu, seme, opz) {
    const w = dx.length(), h = giu.length(), ux = dx.clone().divideScalar(w), ug = giu.clone().divideScalar(h);
    for (let y = 0, k = 0; y < h - 0.01; y += 32) for (let x = 0; x < w - 0.01; x += 32, k++) {
      const ww = Math.min(32, w - x), hh = Math.min(32, h - y);
      this.quad(o.clone().addScaledVector(ux, x).addScaledVector(ug, y), ux.clone().multiplyScalar(ww), ug.clone().multiplyScalar(hh),
        `lato-1-${1 + Math.floor(caso(seme, k) * 4)}`, [0, 0, ww, hh], opz);
    }
  }
  // scatola appoggiata in (x, y, z), larga w lungo l'asse a, profonda d lungo la perpendicolare
  scatola(x, y, z, w, h, d, ang, facce, seme, opz) {
    const a = new THREE.Vector3(Math.cos(ang), 0, -Math.sin(ang)), f = new THREE.Vector3(Math.sin(ang), 0, Math.cos(ang));
    const giu = new THREE.Vector3(0, -h, 0), c = new THREE.Vector3(x, y + h, z);
    const lato = (nome, dir, dest, largo, lontano, k) => {
      const o = c.clone().addScaledVector(dir, lontano / 2).addScaledVector(dest, -largo / 2), dx = dest.clone().multiplyScalar(largo);
      if (nome) this.quad(o, dx, giu, nome, null, opz); else this.metallo(o, dx, giu, seme * 7 + k, opz);
    };
    lato(facce.davanti, f, a, w, d, 1);
    lato(facce.dietro, f.clone().negate(), a.clone().negate(), w, d, 2);
    lato(facce.destra, a, f.clone().negate(), d, w, 3);
    lato(facce.sinistra, a.clone().negate(), f, d, w, 4);
    const o = c.clone().addScaledVector(a, -w / 2).addScaledVector(f, -d / 2), dx = a.clone().multiplyScalar(w), dz = f.clone().multiplyScalar(d);
    if (facce.sopra) this.quad(o, dx, dz, facce.sopra, null, { ...opz, fattore: COPERCHIO }); else this.metallo(o, dx, dz, seme * 7 + 5, opz);
  }
  geometria() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('aUv', new THREE.Float32BufferAttribute(this.u, 3));
    g.setAttribute('aDati', new THREE.Float32BufferAttribute(this.a, 3));
    g.setIndex(this.i); g.celle = this.celle;
    return g;
  }
}

export class Pianta {
  constructor(mappa, stato = 'intatte') {
    this.mappa = mappa; this.seme = mappa.seme || 7; this.stato = stato;
    this.lv = mappa.livelli.map((r) => Array.from(r, Number));
    this.oggetti = mappa.oggetti; this.per = new Map(); this.scale = new Map();
    for (const o of mappa.oggetti) {
      const k = o.r * N + o.c; if (!this.per.has(k)) this.per.set(k, []);
      this.per.get(k).push(o); if (o.tipo === 'scala') this.scale.set(k, o.verso);
    }
  }
  livello(r, c) { return dentro(r, c) ? this.lv[r][c] : 0; }
  y(r, c) { return this.livello(r, c) * ALTO; }
  tipi(r, c) { return (this.per.get(r * N + c) || []).map((o) => o.tipo); }
  copertura(r, c) { return this.tipi(r, c).find((t) => BLOCCA[t]); }
  rotta(t) { return this.stato === 'macerie' && t !== 'maxischermo'; }
  bloccato(r, c) { const t = this.copertura(r, c); return !!t && !this.rotta(t); }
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
        const kk = rr * N + cc, nd = d + 1 + Math.max(su, 0);
        if (nd < (costo.get(kk) ?? 1e9)) { costo.set(kk, nd); da.set(kk, k); coda.push([nd, rr, cc]); }
      }
    }
    return { costo, da };
  }
  // direzione lungo cui sta un pannello: verso il vicino dello stesso tipo, altrimenti est-ovest
  angolo(o) {
    for (const d of DIREZIONI) {
      const [r, c] = vicino(o.r, o.c, d);
      if (dentro(r, c) && this.tipi(r, c).includes(o.tipo)) return (DIREZIONI.indexOf(d) % 3) * Math.PI / 3;
    }
    return 0;
  }
}

// ---------- arena completa ----------
export function costruisci(pianta, facce) {
  const m = new Maglia(facce), S = pianta.seme, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const fuori = { vetrate: [], schermi: [], nodus: [], insegne: [], bordo: [] };
  const inAnello = (r, c) => r >= -1 && r <= N && c >= -1 && c <= N;
  const vertice = (i) => [Math.cos(Math.PI / 6 + i * Math.PI / 3) * RAGGIO, -Math.sin(Math.PI / 6 + i * Math.PI / 3) * RAGGIO];

  for (let r = -1; r <= N; r++) for (let c = -1; c <= N; c++) {
    const gioco = dentro(r, c), liv = pianta.livello(r, c), [x, z] = centro(r, c), y = liv * ALTO, cella = gioco ? r * N + c : -1;
    let ter = gioco ? pianta.mappa.terreno[r][c] : 'tetto';
    const cop = gioco && pianta.copertura(r, c);
    let lista = VARIANTI[ter === 'tetto-insegna' && pianta.tipi(r, c).includes('nodus') ? 'tetto-insegna-nodus' : ter];
    if (cop && pianta.rotta(cop) && MACERIE[cop]) lista = MACERIE[cop];
    // faccia superiore: il tassello 64 x 64 stirato in altezza fino all'esagono regolare
    const [strato] = facce[pesca(lista, caso(S, r, c))], b = m.p.length / 3;
    for (let i = 0; i < 6; i++) {
      const [vx, vz] = vertice(i);
      m.p.push(x + vx, y, z + vz); m.n.push(0, 1, 0);
      m.u.push((32 + vx * 0.995) / 64, (32 + vz * 0.995 * 32 / RAGGIO) / 96, strato);
      m.a.push(liv, gioco ? 1 : 0.62, 0.6);
    }
    for (let i = 1; i < 5; i++) { m.i.push(b, b + i, b + i + 1); m.celle.push(cella); }
    // lati: solo dove il vicino è più basso
    DIREZIONI.forEach((d, i) => {
      const [rr, cc] = vicino(r, c, d), orlo = !inAnello(rr, cc), sotto = orlo ? -5 : pianta.livello(rr, cc);
      const [ax, az] = vertice((i + 5) % 6), [bx, bz] = vertice(i);
      for (let l = liv; l > sotto; l--) {
        const h = caso(S, r, c, i, l), nome = ter === 'palco' ? `lato-3-${1 + Math.floor(h * 4)}` : `lato-${h < 0.62 ? 1 : 2}-${1 + Math.floor(caso(S, r, c, i, l, 9) * 4)}`;
        m.quad(V(x + ax, l * ALTO, z + az), V(bx - ax, 0, bz - az), V(0, -ALTO, 0), nome, null, { cella, tono: orlo ? 0.6 * 0.62 ** (liv - l) : 1 });
      }
    });
  }

  for (const o of pianta.oggetti) {
    const [x, z] = centro(o.r, o.c), y = pianta.y(o.r, o.c), h = (k) => caso(S, o.r, o.c, k), cella = o.r * N + o.c, danno = pianta.stato === 'danneggiate';
    if (pianta.rotta(o.tipo) && BLOCCA[o.tipo]) continue;
    const s = cella + 300;
    if (o.tipo === 'cassa') {
      const lati = danno ? ['2-4', '5-3', '8-2', '12-2'] : ['1-2', '2-3', '5-1', '11-3'], cop = danno ? ['2-2', '6-2', '7-4', '12-1'] : ['1-2', '3-1', '3-2'];
      const g = Math.floor(h(1) * 4), l = (k) => `cassa-lato-${danno ? 'danneggiato-' : ''}${lati[(g + k) % 4]}`;
      m.scatola(x, y, z, 36, 32, 36, 0, { davanti: l(0), destra: l(1), dietro: l(2), sinistra: l(3), sopra: `cassa-coperchio-${danno ? 'danneggiato-' : ''}${cop[Math.floor(h(2) * cop.length)]}` }, s, { cella });
    } else if (o.tipo === 'muretto') {
      const v = danno ? ['1-4', '2-4', '3-3', '4-2'] : ['3-1', '2-1', '4-2', '2-3'], g = Math.floor(h(1) * 4), n = (k) => `muretto-${danno ? 'danneggiato-' : ''}${v[(g + k) % 4]}`;
      m.scatola(x, y, z, 56, 32, 20, pianta.angolo(o), { davanti: n(0), dietro: n(1) }, s, { cella });
    } else if (o.tipo === 'distributore') {
      const n = `distributore-${['1-2', '2-3', '3-3', '4-4'][Math.floor(h(1) * 4)]}${danno ? '-danneggiato' : ''}`;
      m.scatola(x, y, z, 36, 54, 24, z < 0 ? 0 : Math.PI, { davanti: n }, s, { cella, led: 1.3 }); // la vetrina guarda il centro dell'arena
    } else if (o.tipo === 'maxischermo') {
      const n = `maxischermo-${h(1) < 0.5 ? '2-1' : '1-3'}`, ang = pianta.angolo(o);
      m.scatola(x, y, z, 60, 80, 16, ang, { davanti: n, dietro: n }, s, { cella, led: 1 });
      fuori.schermi.push({ x, y, z, ang, faccia: n });
    } else if (o.tipo === 'vetrata') {
      const ang = pianta.angolo(o);
      m.scatola(x, y, z, 60, 3, 9, ang, {}, s, { cella });
      fuori.vetrate.push({ x, y, z, ang, faccia: danno ? 'vetrata-incrinata' : `vetrata-${['4-1', '2-2', '3-1', '3-3'][Math.floor(h(1) * 4)]}` });
    } else if (o.tipo === 'scala') {
      // appesa alla parete dell'esagono verso cui si sale, spessa 4, alta 2 livelli
      const [dx, dz] = VETTORE[o.verso], k = LARGO / 2 - 2;
      m.scatola(x + dx * k, y, z + dz * k, 32, 64, 4, Math.atan2(-dx, -dz), { davanti: `scala-${h(1) < 0.5 ? '1-2' : '3-1'}` }, s, { cella });
    } else if (o.tipo === 'nodus') fuori.nodus.push({ r: o.r, c: o.c, x, y, z });
  }

  // insegne: gruppi di esagoni a livello 3; tre scritte in direzioni alternate, su facce alte 3 livelli e libere
  const visti = new Set();
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (pianta.lv[r][c] === 3 && !visti.has(r * N + c)) {
    const celle = [[r, c]]; visti.add(r * N + c);
    for (let i = 0; i < celle.length; i++) for (const d of DIREZIONI) {
      const [a, b] = vicino(...celle[i], d);
      if (dentro(a, b) && pianta.lv[a][b] === 3 && !visti.has(a * N + b)) { visti.add(a * N + b); celle.push([a, b]); }
    }
    const libera = (d) => celle.find((p) => { const [a, b] = vicino(...p, d); return pianta.livello(a, b) === 0 && !(dentro(a, b) && (pianta.copertura(a, b) || pianta.tipi(a, b).includes('scala'))); });
    const terne = [['E', 'NO', 'SO'], ['NE', 'O', 'SE']].map((t) => t.map((d) => [d, libera(d)]).filter((v) => v[1]));
    const terna = terne[0].length >= terne[1].length ? terne[0] : terne[1];
    for (const [d, p] of terna) {
      const [x, z] = centro(...p), [dx, dz] = VETTORE[d], k = LARGO / 2 + 2;
      m.scatola(x + dx * k, 2, z + dz * k, 36, 93, 4, Math.atan2(dx, dz), { davanti: 'insegna-2-1' }, r * 31 + c, { cella: p[0] * N + p[1], led: 10 });
      fuori.insegne.push({ x: x + dx * (k + 14), y: 50, z: z + dz * (k + 14), dx, dz });
    }
  }
  return { geometria: m.geometria(), ...fuori };
}

// Contorno luminoso di un gruppo di esagoni, appoggiato al pavimento
export function contorno(pianta, celle, spesso = 3, dentroDi = 3) {
  const p = [], i = [], su = new Set(celle.map(([r, c]) => r * N + c)), R = RAGGIO - dentroDi / Math.cos(Math.PI / 6), q = RAGGIO - (dentroDi + spesso) / Math.cos(Math.PI / 6);
  for (const [r, c] of celle) {
    const [x, z] = centro(r, c), y = pianta.y(r, c) + 0.6;
    DIREZIONI.forEach((d, k) => {
      const [a, b] = vicino(r, c, d);
      if (dentro(a, b) && su.has(a * N + b)) return;
      const n = p.length / 3, t = [(k + 5) % 6, k].map((j) => Math.PI / 6 + j * Math.PI / 3);
      // se il lato accanto è interno al gruppo, la riga arriva fino al bordo dell'esagono
      const apre = [(k + 5) % 6, (k + 1) % 6].map((j) => { const [e, f] = vicino(r, c, DIREZIONI[j]); return dentro(e, f) && su.has(e * N + f); });
      const [nx, nz] = VETTORE[d], ln = LARGO / 2;
      for (const [dist, rag] of [[ln - dentroDi, R], [ln - dentroDi - spesso, q]]) for (const e of [0, 1]) {
        const mezzo = apre[e] ? RAGGIO / 2 + (ln - dist) * Math.tan(Math.PI / 6) : rag / 2, s = e ? 1 : -1;
        const tx = nz * s, tz = -nx * s;
        p.push(x + nx * dist + tx * mezzo, y, z + nz * dist + tz * mezzo);
      }
      i.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
    });
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(i); return g;
}
export function riempimento(pianta, celle, rientro = 3) {
  const p = [], i = [];
  for (const [r, c] of celle) {
    const [x, z] = centro(r, c), y = pianta.y(r, c) + 0.4, n = p.length / 3;
    for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; p.push(x + Math.cos(a) * (RAGGIO - rientro), y, z - Math.sin(a) * (RAGGIO - rientro)); }
    for (let k = 1; k < 5; k++) i.push(n, n + k, n + k + 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(i); return g;
}
