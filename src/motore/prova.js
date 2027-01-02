// Il motore: Studio Zenit in 3D, telecamera a 3/4, campioni, luci, comandi. La partita sta in gioco.js, le regole in src/regole/.
import * as THREE from 'three';
import * as G from './geometria.js';
import * as M from './materiali.js';
import { avviaGioco, MARCHI_PNG } from './gioco.js';
import { creaEffetti, curva } from './effetti.js';
import { creaScena } from './scena.js';
import { creaDintorni, usaFacciata } from './citta.js';
import { T, D, virgola, lingua, cambiaLingua, traduciPagina } from './lingua.js';
import { preparaApp } from './app.js';
import { telecronaca, cambiaTelecronaca } from './telecronaca.js';
import { suona, volume, cambiaVolume, VOLUMI } from './suoni.js';
import { volumeMusica, cambiaMusica, VOLUMI_MUSICA, statoMusica, velo } from './musica.js';

const ZENIT = 'assets/arene/studio-zenit/', $ = (i) => document.getElementById(i);
const CIANO = 0x3ee0d0, BLU = 0x2f7bff, ROSSO = 0xff4a4a, VERDE = 0x46f08a, VIOLA = 0xa45cff, GHIACCIO = 0xd9fbff;

// ---------- valori da regolare insieme ----------
const BASE = { l1: 1.15, l2: 1.32, l3: 1.52, coperchio: 1.25, ombra: 0.5, led: 0.6, bagliore: 0.7, sfocatura: 0.45, inclina: 40 };
const VOCI = [['l1', T`Luminosità livello 1`, 1, 2, 0.01], ['l2', T`Luminosità livello 2`, 1, 2.2, 0.01], ['l3', T`Luminosità livello 3`, 1, 2.4, 0.01],
  ['coperchio', T`Coperchio delle casse`, 1, 2, 0.01], ['ombra', T`Luce nelle ombre`, 0.2, 0.9, 0.01], ['led', T`LED del pavimento`, 0, 2, 0.05],
  ['bagliore', T`Bagliore`, 0, 2, 0.05], ['sfocatura', T`Sfocatura in alto e in basso`, 0, 1, 0.05], ['inclina', T`Inclinazione telecamera (gradi)`, 25, 65, 1]];
let salvati = {}; try { salvati = JSON.parse(localStorage.getItem('zenit-prova-2') || '{}'); } catch { /* memoria non disponibile */ }
const val = { ...BASE, ...salvati.val };
// lento: il gioco è già passato da solo alla qualità bassa su questo dispositivo, quindi riparte da lì senza scatti all'inizio
const st = { qualita: salvati.qualita || (salvati.lento ? 'bassa' : 'alta'), scelta: !!salvati.qualita, lento: !!salvati.lento, stato: 'intatte', campione: salvati.campione || 'mastodonte', seme: 0, griglia: true };
const salva = () => { try { localStorage.setItem('zenit-prova-2', JSON.stringify({ val, qualita: st.scelta ? st.qualita : undefined, lento: st.lento || undefined, campione: st.campione })); } catch { /* */ } };

const uni = { uTempo: { value: 0 }, uAz: { value: 0 }, uFine: { value: 1 }, uFattori: { value: [1, 1, 1, 1, 1, 1] }, uLed: { value: 0.6 }, uInsegna: { value: 1 }, uFesta: { value: 0 }, uVelo: { value: 1 }, uSquadra: { value: new THREE.Color(BLU) },
  uLogo: { value: null }, uDiretta: { value: null }, uMix: { value: 0 }, uSchermo: { value: 1.25 } };

let fx, opere, render, scena, cam, sole, ambiente, luciPunto = [], pianta, arena, gruppo, dati, texArena, tex = {}, elencoCampioni, foglioInfo, campione, post, camDiretta, rtDiretta;
const vista = { az: 0, azA: 0, zoom: 1, zoomA: 1, x: 0, z: 0, xA: 0, zA: 0 };
const VERSO_SOLE = new THREE.Vector3(-0.5, 0.78, 0.42).normalize();

// ---------- avvio ----------
function haWebGL() { const g = document.createElement('canvas').getContext('webgl2'); g?.getExtension('WEBGL_lose_context')?.loseContext(); return !!g; }
async function avvia() {
  const passo = (() => { let n = 0, tutti = 0; return (p) => { tutti++; return p.then((v) => { $('barra').style.width = (++n / tutti * 100) + '%'; return v; }); }; })();
  const img = (u) => passo(M.immagine(u)), json = (u) => passo(globalThis.DATI?.[u] ? Promise.resolve(globalThis.DATI[u]) : fetch(u).then((r) => { if (!r.ok) throw new Error('Non trovato: ' + u); return r.json(); }));
  const nomiV = ['2-2', '3-1', '3-3', '4-1', 'incrinata'];
  const [mappa, tj, cj, ti, no, ban, fac, si, sr, sch, scr, gu, gur, rif, dr, dl, ts, t1, t2, t3, ...ve] = await Promise.all([json(ZENIT + 'prima-serata.json'), json('dati/texture.json'), json('dati/campioni.json'), img('dati/texture.png'), img('dati/nodus.png'), img('dati/bandiera.png'), img('dati/facciata.png'), img(ZENIT + 'siepe/siepe.png'), img(ZENIT + 'siepe/siepe-rovinata.png'), img(ZENIT + 'schiuma/schiuma.png'), img(ZENIT + 'schiuma/schiuma-rovinata.png'), img('assets/sprites/crisalide/guscio/guscio.png'), img('assets/sprites/crisalide/guscio/guscio-rovinato.png'),
    img(ZENIT + 'decorazioni/riflettore/riflettore.png'), img(ZENIT + 'decorazioni/drone-telecamera/rotations/small_flying_broadcast_camera.png'), img('assets/sprites/lanterna-palude/drone-lanterna/rotations/big_round_glass_globe_on_top_g.png'),
    img(ZENIT + 'decorazioni/tribune/tribuna-struttura.png'), ...[1, 2, 3].map((i) => img(ZENIT + `decorazioni/tribune/tribuna-pubblico-${i}.png`)), ...nomiV.map((v) => img(ZENIT + `coperture/vetrata/vetrata-${v}.png`)), ...Object.values(MARCHI_PNG).map(img)]); // i marchi si caricano subito: pronti nelle schermate e tenuti per il gioco senza rete
  dati = { mappa, facce: tj.facce, tj }; foglioInfo = cj; elencoCampioni = cj.campioni;

  if (!haWebGL()) throw new Error('senza3D');
  // se l'ultima volta la scheda grafica si è bloccata all'avvio, si riparte in qualità bassa
  let bloccata = false; try { bloccata = localStorage.getItem('zenit-avvio') === '1'; localStorage.setItem('zenit-avvio', '1'); setTimeout(() => localStorage.removeItem('zenit-avvio'), 8000); } catch { /* */ }
  if (bloccata) { st.qualita = 'bassa'; st.scelta = false; }
  render = new THREE.WebGLRenderer({ canvas: $('tela'), antialias: true });
  $('tela').addEventListener('webglcontextlost', () => { fermo = true; $('guida').hidden = false; });
  render.shadowMap.enabled = true; render.shadowMap.type = THREE.PCFShadowMap; render.shadowMap.autoUpdate = false;
  scena = new THREE.Scene(); scena.background = new THREE.Color(0x060a14);
  cam = new THREE.PerspectiveCamera(20, 1, 200, 9000);
  ambiente = new THREE.AmbientLight(0xffffff, 1); sole = new THREE.DirectionalLight(0xffffff, 1);
  sole.position.copy(VERSO_SOLE).multiplyScalar(1200); sole.castShadow = true;
  Object.assign(sole.shadow.camera, { left: -720, right: 720, top: 620, bottom: -620, near: 300, far: 2300 }); sole.shadow.normalBias = 1.2; sole.shadow.bias = -0.0006;
  scena.add(ambiente, sole);

  texArena = M.textureArena(ti, tj);
  tex.nodus = M.textura(no); tex.bandiera = M.textura(ban); tex.rif = M.textura(rif); tex.drone = M.textura(dr); tex.struttura = M.textura(ts); tex.pubblico = [t1, t2, t3].map(M.textura);
  tex.pubblico.forEach((t) => { t.magFilter = t.minFilter = THREE.NearestFilter; });
  tex.vetrate = Object.fromEntries(nomiV.map((n, i) => ['vetrata-' + n, M.texturaVetrata(ve[i])]));
  preparaSchermi(); preparaMateriali(); usaFacciata(M.pixel(fac)); dintorni = creaDintorni(scena, uni.uTempo); creaDecorazioni();
  fx = creaEffetti(scena); post = creaPost();
  opere = creaScena({ scena, uni, fx: () => fx, pianta: () => pianta, creaSprite: (m, w, h, p, a) => creaSprite(m, w, h, p, a), togliSprite: (s) => { scena.remove(s.gruppo); sprite = sprite.filter((x) => x !== s); s.geo.dispose(); }, fotogramma, colori: { A: BLU, B: ROSSO }, drone: M.textura(dl), siepe: M.textura(si), siepeRotta: M.textura(sr), schiuma: sch, schiumaRotta: scr, guscio: M.textura(gu), guscioRotto: M.textura(gur),
    info: (id) => { const c = elencoCampioni.find((x) => x.id === id), f = pedine.find((k) => k.info.id === id); return { ...f.foglio, L: foglioInfo.cella, piede: c.piede, attesa: c.attesa[0], colonne: foglioInfo.colonne, righe: foglioInfo.righe }; } });
  await cambiaCampione(st.campione); monta(mappa); interfaccia(); applica(); misura();
  vista.zoom = vista.zoomA = zoomIniziale();
  addEventListener('resize', misura); $('carica').remove(); document.body.classList.add('pronto');
  gioco = avviaGioco(motore);
  window.prova = { musica: statoMusica, gioco, motore, tocca, cellaIn, st, val, vista, uni, scena, cam, render, pianta: () => pianta, campione: () => campione, disegna, vai, quota, cima, mappa: () => pianta.mappa, proietta, THREE, ferma: () => { fermo = true; } };
  requestAnimationFrame(ciclo); preparaApp($, elencoCampioni.flatMap((c) => [`dati/campioni/${c.id}.png`, `dati/ritratti/${c.id}.png`]));
}

const mat = {};
function preparaMateriali() {
  mat.arena = M.materialeArena(texArena, uni);
  mat.vetrate = Object.fromEntries(Object.entries(tex.vetrate).map(([n, t]) => [n, M.materialeVetrata(t, { uTempo: uni.uTempo })]));
  mat.alone = M.materialeAlone();
  mat.nodus = M.materialeSprite(tex.nodus, 48 * 7, 48); mat.nodus.uniforms.luce.value.setScalar(1.15); mat.nodusSpento = M.materialeSprite(tex.nodus, 48 * 7, 48); mat.nodusSpento.uniforms.luce.value.setScalar(0.34);
  const zona = { VERDE, BLU, ROSSO };
  for (const k in zona) { mat[k] = M.materialeLuce(zona[k], 0.95); mat[k].color.multiplyScalar(1.15); mat[k + 'f'] = M.materialeLuce(zona[k], 0.09); }
  mat.anello = M.materialeLuce(VIOLA, 0.85); mat.bandiera = M.materialeSprite(tex.bandiera, 64 * 9, 64); mat.bandiera.uniforms.luce.value.setScalar(0.94); mat.anelloBandiera = M.materialeLuce(GHIACCIO, 0.95);
}

// ---------- maxischermi: logo dello show e diretta ----------
const LETTERE = { H: '101101111101101', Y: '101101010010010', P: '110101110100100', E: '111100110100111', R: '110101110101101', I: '111010010010111', U: '101101101101111', A: '010101111101101', L: '100100100100111', V: '101101101101010', M: '1000111011101011000110001', N: '1001110110111001', S: '011100010001110', T: '111010010010010', Z: '111001010100111', O: '111101101101111' };
let logo;
function scrivi(g, testo, x, y, s) {
  for (const l of testo) {
    const b = LETTERE[l]; if (!b) { x += 2 * s; continue; }
    const w = l === 'M' ? 5 : l === 'N' ? 4 : 3, righe = b.length / w;
    for (let i = 0; i < b.length; i++) if (b[i] === '1') g.fillRect(x + (i % w) * s, y + Math.floor(i / w) * s + (righe < 5 ? 0 : 0), s, s);
    if (l === 'N') { g.fillRect(x, y + 4 * s, s, s); g.fillRect(x + 3 * s, y + 4 * s, s, s); }
    x += (w + 1) * s;
  }
}
function preparaSchermi() {
  mat.schermi = {};
  for (const n of ['maxischermo-2-1', 'maxischermo-1-3']) {
    const s = dati.facce[n][0], a = new Uint8Array(60 * 80 * 4), g = texArena.grezzi;
    for (let y = 0; y < 80; y++) for (let x = 0; x < 60; x++) { const i = (s * 96 * 64 + y * 64 + x) * 4; a[(y * 60 + x) * 4] = g[i] === 0x10 && g[i + 1] === 0x17 && g[i + 2] === 0x2a ? 255 : 0; }
    const t = new THREE.DataTexture(a, 60, 80); t.needsUpdate = true; mat.schermi[n] = M.materialeSchermo(t, uni);
  }
  const c = document.createElement('canvas'); c.width = 48; c.height = 56; logo = { c, g: c.getContext('2d'), t: M.textura(c) };
  logo.t.magFilter = logo.t.minFilter = THREE.NearestFilter; uni.uLogo.value = logo.t;
  rtDiretta = new THREE.WebGLRenderTarget(48, 56, { magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter, type: THREE.HalfFloatType });
  uni.uDiretta.value = rtDiretta.texture; camDiretta = new THREE.PerspectiveCamera(30, 48 / 56, 20, 3000); camDiretta.layers.enable(0);
  disegnaLogo(0);
}
function disegnaLogo(t) {
  const g = logo.g, f = Math.floor(t * 8); g.fillStyle = '#0a1c2c'; g.fillRect(0, 0, 48, 56);
  g.fillStyle = '#0f3a48'; for (let i = -1; i < 8; i++) { const x = i * 12 + (f % 12); for (let y = 0; y < 56; y++) g.fillRect(x + ((y / 4) | 0), y, 3, 1); }
  g.fillStyle = '#0a1c2c'; g.fillRect(0, 8, 48, 41); g.fillStyle = '#3ee0d0'; g.fillRect(0, 8, 48, 1); g.fillRect(0, 48, 48, 1);
  if (Math.floor(t / 12) % 2) { // una volta il gioco, una volta lo show: VIS / –À– / VIS
    for (const [k, d] of [['#1b7c80', 1], ['#e8fffb', 0]]) { g.fillStyle = k; scrivi(g, 'VIS', 13 + d, 10 + d, 2); scrivi(g, 'VIS', 13 + d, 37 + d, 2); scrivi(g, 'A', 21 + d, 25 + d, 2); }
    g.fillStyle = '#3ee0d0'; g.fillRect(21, 21, 2, 2); g.fillRect(23, 23, 2, 1); g.fillRect(7, 29, 10, 2); g.fillRect(31, 29, 10, 2); logo.t.needsUpdate = true; return;
  }
  g.fillStyle = '#1b7c80'; scrivi(g, 'HYPER', 6, 13, 2); scrivi(g, 'IUM', 11, 26, 2);
  g.fillStyle = '#e8fffb'; scrivi(g, 'HYPER', 5, 12, 2); scrivi(g, 'IUM', 10, 25, 2);
  g.fillStyle = '#3ee0d0'; scrivi(g, 'ARENA LIVE', 4, 40, 1);
  logo.t.needsUpdate = true;
}

// ---------- aloni ----------
function aggiungiAlone(b, centro, a, c, colore, forza) { // ellisse sfumata: centro, semiassi a e c
  const n = b.p.length / 3, k = new THREE.Color(colore).multiplyScalar(forza);
  b.p.push(centro.x, centro.y, centro.z); b.c.push(k.r, k.g, k.b);
  for (let i = 0; i <= 14; i++) {
    const t = i / 14 * Math.PI * 2, s = Math.sin(t), o = Math.cos(t);
    b.p.push(centro.x + a.x * o + c.x * s, centro.y + a.y * o + c.y * s, centro.z + a.z * o + c.z * s); b.c.push(0, 0, 0);
    if (i < 14) b.i.push(n, n + 1 + i, n + 2 + i);
  }
}
const geoAloni = (b) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3)); g.setIndex(b.i); return g; };
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- montaggio di un'arena ----------
let nodi = [], bandiere = [], sprite = [], segniZona = {}, vetri = [];
function mettiVetrate(l) {
  for (const v of vetri) { v.m.parent?.remove(v.m); v.m.geometry.dispose(); }
  vetri = l.map((o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(60, 48).translate(0, 24, 0), mat.vetrate[o.faccia]); m.position.set(o.x, o.y, o.z); m.rotation.y = o.ang; m.renderOrder = 3; gruppo.add(m); return { k: o.k, m }; });
}
// una copertura ha perso resistenza: si rifanno le facce dell'arena (danneggiata, macerie, vetrata sparita)
function rovina(k, resta) { pianta.colpi.set(k, G.RESISTENZA[pianta.copertura(Math.floor(k / 16), k % 16)] - resta); rifai(); }
function rifai() {
  const p = G.costruisci(pianta, dati.facce);
  arena.geometry.dispose(); arena.geometry = p.geometria; mettiVetrate(p.vetrate); pedine.forEach((x) => { x.lucePos = null; }); render.shadowMap.needsUpdate = true;
}
// i droni di Zefirax calano le casse: scendono dall'alto, posano e ripartono
let consegne = [];
function consegna(celle) {
  return Promise.all(celle.map((k, i) => new Promise((fine) => {
    const [x, z] = G.centro(Math.floor(k / 16), k % 16), y = pianta.y(Math.floor(k / 16), k % 16), m = new THREE.Mesh(G.cassaSola(pianta, dati.facce, k), mat.arena), s = creaSprite(drone.m.material, 32, 32, 16, 0); m.castShadow = true;
    m.visible = s.gruppo.visible = false; scena.add(m); consegne.push({ k, x, y, z, m, s, t: -i * 0.22, fine, posata: false });
  })));
}
function togliConsegna(o) { scena.remove(o.m, o.s.gruppo); o.m.geometry.dispose(); o.s.geo.dispose(); sprite = sprite.filter((q) => q !== o.s); }
function passoConsegne(dt) {
  if (!consegne.length) return; const v = Math.max(0.35, motore.velocita);
  for (const o of consegne) {
    o.t += dt / v; if (o.t < 0) continue; const giu = Math.min(1, o.t / 0.75), su = Math.max(0, o.t - 0.85), alto = 230 * (1 - giu) ** 2; o.s.gruppo.visible = true; if (!o.posata) { o.m.visible = true; o.m.position.set(o.x, o.y + alto, o.z); }
    o.s.gruppo.position.set(o.x, o.y + 50 + (o.posata ? su * su * 420 : alto), o.z);
    if (giu === 1 && !o.posata) { o.posata = true; suona('cassa'); o.m.visible = false; pianta.consegna(o.k); rifai(); fx.scintille(v3(o.x, o.y + 6, o.z), [0xb9c2d0, 0xffffff, 0x3ee0d0], 16, 80, 3); }
    if (o.t > 1.5) { o.via = true; togliConsegna(o); o.fine(); }
  }
  render.shadowMap.needsUpdate = true; consegne = consegne.filter((o) => !o.via);
}
// blackout: si abbassano le luci di scena, restano i segni di zone e campioni
let buio = 0, buioMeta = 0;
function luciScena() { const f = 1 - 0.58 * buio; dintorni?.buio(buio); if (fasci) fasci.visible = buio < 0.5 && !vista.girando; ambiente.intensity = Math.PI * val.ombra * f; sole.intensity = Math.PI * (1.03 - val.ombra) / VERSO_SOLE.y * f; uni.uLed.value = val.led * (1 - 0.9 * buio); uni.uSchermo.value = 1.25 * (1 - 0.88 * buio); luciPunto.forEach((l) => { l.intensity = l.userData.spenta ? 0 : l.userData.i * (1 - (l.color.getHex() === VIOLA ? 0 : 0.95) * buio); }); }
const incrina = (k) => { const v = vetri.find((x) => x.k === k); if (v) v.m.material = mat.vetrate['vetrata-incrinata']; };
function coloraZona(n, sq) { const k = sq === 'A' ? 'BLU' : sq === 'B' ? 'ROSSO' : 'VERDE', z = segniZona[n]; if (z) { z.a.material = mat[k]; z.b.material = mat[k + 'f']; } }
function monta(mappa) {
  const A = G.aspetto(mappa);
  opere?.svuota(); consegne.forEach(togliConsegna); consegne = []; buio = buioMeta = 0; if (gruppo) { scena.remove(gruppo); gruppo.traverse((o) => o.geometry && o.geometry.dispose()); sprite = sprite.filter((s) => !s.arena); }
  gruppo = new THREE.Group(); scena.add(gruppo); pianta = new G.Pianta(mappa, st.stato);
  const p = G.costruisci(pianta, dati.facce);
  arena = new THREE.Mesh(p.geometria, mat.arena); arena.castShadow = arena.receiveShadow = true; gruppo.add(arena);

  mettiVetrate(p.vetrate);
  const gs = new THREE.PlaneGeometry(60, 80).translate(0, 40, 8.2), aloni = { p: [], c: [], i: [] };
  for (const o of p.schermi) for (const g of [0, Math.PI]) {
    const m = new THREE.Mesh(gs, mat.schermi[o.faccia]); m.position.set(o.x, o.y, o.z); m.rotation.y = o.ang + g; m.renderOrder = 1; m.name = 'schermo'; gruppo.add(m);
    const f = v3(Math.sin(o.ang + g), 0, Math.cos(o.ang + g)), a = v3(f.z, 0, -f.x);
    aggiungiAlone(aloni, v3(o.x + f.x * 34, o.y + 1, o.z + f.z * 34), a.multiplyScalar(52), f.clone().multiplyScalar(34), CIANO, 0.075);
  }
  for (const o of p.insegne) aggiungiAlone(aloni, v3(o.x + o.dx * 14, 1, o.z + o.dz * 14), v3(-o.dz * 44, 0, o.dx * 44), v3(o.dx * 40, 0, o.dz * 40), CIANO, 0.11);
  if (A.laguna) creaLaguna(); if (laguna) laguna.visible = !!A.laguna; dintorni.mostra(!!A.laguna);

  nodi = p.nodus.map((o, i) => {
    const an = new THREE.Mesh(new THREE.RingGeometry(15, 18, 6, 1, Math.PI / 6), mat.anello); an.rotation.x = -Math.PI / 2; an.position.set(o.x, o.y + 0.9, o.z); an.renderOrder = 2; gruppo.add(an);
    const b = { p: [], c: [], i: [] }; aggiungiAlone(b, v3(o.x, o.y + 1.1, o.z), v3(40, 0, 0), v3(0, 0, 40), VIOLA, 0.3); const alone = new THREE.Mesh(geoAloni(b), mat.alone); alone.renderOrder = 2; gruppo.add(alone);
    const s = creaSprite(mat.nodus, 48, 48, 46, null, true); s.gruppo.position.set(o.x, o.y, o.z);
    return { ...o, s, an, alone, spento: false, alto: 0, i, onda: i * 0.8, vapore: 0 };
  });
  const al = new THREE.Mesh(geoAloni(aloni), mat.alone); al.renderOrder = 2; gruppo.add(al);
  bandiere = pianta.oggetti.some((o) => o.tipo === 'bandiera') ? [creaBandiera()] : []; if (bandiere.length && !st.gioco) mettiBandiera(0, { k: 7 * 16 + 7 }); // nella prova libera si guarda e basta

  const zone = {}, sch = { A: [], B: [] };
  for (const o of pianta.oggetti) { if (o.tipo === 'zona') (zone[o.zona] ||= []).push([o.r, o.c]); if (o.tipo === 'schieramento') sch[o.squadra].push([o.r, o.c]); }
  segniZona = {};
  const segna = (celle, k) => { const a = new THREE.Mesh(G.contorno(pianta, celle), mat[k]), b = new THREE.Mesh(G.riempimento(pianta, celle), mat[k + 'f']); a.renderOrder = b.renderOrder = 2; gruppo.add(a, b); return { a, b }; };
  for (const n in zone) segniZona[n] = segna(zone[n], 'VERDE'); segna(sch.A, 'BLU'); segna(sch.B, 'ROSSO');

  luciPunto.forEach((l) => scena.remove(l)); luciPunto = [];
  const punto = (c, x, y, z, i, d) => { const l = new THREE.PointLight(c, i, d, 1.6); l.position.set(x, y, z); l.userData.i = i; luciPunto.push(l); scena.add(l); };
  p.nodus.forEach((o, i) => { punto(VIOLA, o.x, o.y + 26, o.z, 420, 120); nodi[i].luce = luciPunto.at(-1); });
  new Set(p.insegne.map((o) => Math.sign(o.x + o.z * 0.01))).forEach((s) => { const g = p.insegne.filter((o) => Math.sign(o.x + o.z * 0.01) === s), m = (k) => g.reduce((t, o) => t + o[k], 0) / g.length; punto(CIANO, m('x') - Math.sign(m('x')) * 45, 60, m('z') - Math.sign(m('z')) * 30, 900, 190); });
  luciPunto.forEach((l) => { l.visible = st.qualita === 'alta'; }); luciScena();

  mettiCampione(); orienta(true); render.shadowMap.needsUpdate = true;
}

// ---------- sprite girati verso la telecamera ----------
// Forma sullo schermo e profondità: vedi VERT_SPRITE in materiali.js. La scala 1/cos(inclinazione) serve per la profondità.
function creaSprite(materiale, w, h, piede, avanti = 9, inArena = false) {
  const g = new THREE.Group(), geo = new THREE.PlaneGeometry(w, h).translate(0, piede - h / 2, 0), m = new THREE.Mesh(geo, materiale);
  g.add(m); (inArena ? gruppo : scena).add(g); const s = { gruppo: g, m, geo, w, h, avanti: avanti ?? 9, arena: inArena, alza: 0 }; sprite.push(s); return s;
}
function fotogramma(s, i, j, col, righe) {
  const u = s.geo.attributes.uv, a = i / col, b = (i + 1) / col, c = 1 - j / righe, d = 1 - (j + 1) / righe;
  u.setXY(0, a, c); u.setXY(1, b, c); u.setXY(2, a, d); u.setXY(3, b, d); u.needsUpdate = true;
}
const cosI = () => Math.cos(val.inclina * Math.PI / 180);

// ---------- decorazioni fuori dagli esagoni ----------
let riflettori = [], tribune = [], fasci, drone, quotaDrone = 128;
function creaDecorazioni() {
  const mr = M.materialeSprite(tex.rif, 64, 64); mr.uniforms.luce.value.setScalar(1.1);
  const posti = [...[1, 5, 10, 14].flatMap((c) => [[-1, c, 0, -1], [16, c, 0, 1]]), ...[3, 8, 12].flatMap((r) => [[r, -1, -1, 0], [r, 16, 1, 0]])];
  for (const [r, c, nx, nz] of posti) { const [x, z] = G.centro(r, c), s = creaSprite(mr, 64, 64, 62); s.gruppo.position.set(x, 0, z); riflettori.push({ s, x, z, nx, nz }); }
  const ms = M.materialeSprite(tex.struttura, 96, 96), mp = tex.pubblico.map((t, i) => M.materialePubblico(t, i + 1, uni));
  mat.struttura = ms;
  for (let i = 0; i < 15; i++) {
    const s = creaSprite(ms, 96, 96, 90, 0);
    mp.forEach((m, k) => { const f = new THREE.Mesh(s.geo, m); f.position.z = 0.3 + k * 0.2; f.renderOrder = 1; s.gruppo.add(f); });
    tribune.push(s);
  }
  const md = M.materialeSprite(tex.drone, 32, 32); drone = creaSprite(md, 32, 32, 16, 0);
  fasci = new THREE.Mesh(new THREE.BufferGeometry(), mat.alone); fasci.renderOrder = 4; fasci.frustumCulled = false; scena.add(fasci);
}
const SEMI = [16.5 * 32 + 64, 8 * G.PASSO + G.RAGGIO + 20];
function orienta(ora) { // tutto quello che dipende dal lato da cui si guarda
  const az = vista.azA, fx = -Math.sin(az), fz = -Math.cos(az), dx = Math.cos(az), dz = -Math.sin(az), b = { p: [], c: [], i: [] };
  for (const o of riflettori) {
    const vede = o.nx * fx + o.nz * fz > -0.1; o.s.gruppo.visible = vede; if (!vede) continue;
    const lato = o.x * dx + o.z * dz, sp = lato > 0 ? -1 : 1; o.s.m.scale.x = sp; // a destra specchiato, così punta al centro
    const h = 1 / cosI(), lente = v3(o.x + dx * 12 * sp, 38 * h, o.z + dz * 12 * sp), meta = v3(o.x * 0.55, 0, o.z * 0.55).addScaledVector(v3(dx, 0, dz), sp * 30), dir = meta.clone().sub(lente);
    const lungo = Math.min(1, 300 / dir.length()), tr = v3(dx, 0, dz).cross(dir).cross(dir).normalize(), fine = lente.clone().addScaledVector(dir, lungo), n = b.p.length / 3, k = new THREE.Color(0xbfeeee).multiplyScalar(0.085);
    for (const [q, w, i] of [[lente, 0, 1], [fine, -46, 0], [fine, 0, 0], [fine, 46, 0], [lente, -7, 0], [lente, 7, 0]]) { b.p.push(q.x + tr.x * w, q.y + tr.y * w, q.z + tr.z * w); b.c.push(k.r * i, k.g * i, k.b * i); }
    b.i.push(n, n + 1, n + 2, n, n + 2, n + 3, n, n + 4, n + 1, n, n + 3, n + 5);
    aggiungiAlone(b, lente.clone().add(v3(-fx * 12, 0, -fz * 12)), v3(dx * 24, 0, dz * 24), v3(0, 24, 0), 0xbfeeee, 0.3);
  }
  fasci.geometry.dispose(); fasci.geometry = geoAloni(b);
  // tribune: una fila affiancata ogni 92 pixel, appena oltre il bordo lontano del tetto
  tribune.forEach((s, i) => {
    const t = (i - 7) * 92, ox = dx * t, oz = dz * t; let k = -1;
    for (let q = 1200; q > 0; q -= 4) if (Math.abs(ox + fx * q) < SEMI[0] && Math.abs(oz + fz * q) < SEMI[1]) { k = q; break; }
    s.gruppo.visible = k > 0; if (k < 0) return;
    k += 62; s.gruppo.position.set(ox + fx * k, 14, oz + fz * k); s.m.scale.x = i % 2 ? -1 : 1; s.gruppo.children.forEach((c) => { c.scale.x = i % 2 ? -1 : 1; });
  });
}
// Mercato dei Canali: al posto della città c'è la laguna. Si fa una volta sola, la prima volta che serve. Palazzi e case sono in citta.js
let dintorni, laguna;
function creaLaguna() {
  if (laguna) return; const L = 4200, y = -G.PELO - 0.4, g = new THREE.BufferGeometry(), p = [], a = [], u = [], i = [], n = 24; // a quadri, perché il colore cambia con la distanza
  for (let r = 0; r <= n; r++) for (let c = 0; c <= n; c++) { const x = (c / n * 2 - 1) * L, z = (r / n * 2 - 1) * L; p.push(x, y, z); u.push(x / 64, z / 96, 0); a.push(6, 0.62, 0); if (r < n && c < n) { const b = r * (n + 1) + c; i.push(b, b + n + 1, b + 1, b + 1, b + n + 1, b + n + 2); } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, k) => (k % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('aUv', new THREE.Float32BufferAttribute(u, 3)); g.setAttribute('aDati', new THREE.Float32BufferAttribute(a, 3)); g.setIndex(i);
  laguna = new THREE.Mesh(g, mat.arena); laguna.name = 'laguna'; laguna.frustumCulled = false; scena.add(laguna);
}

// ---------- campione ----------
const fogli = {}, foglio = (id) => (fogli[id] ||= M.immagine(`dati/campioni/${id}.png`).then((im) => ({ t: M.textura(im), W: im.width, H: im.height })));
let pedine = [], gioco = null; // pedine: i campioni in scena; campione: quello in primo piano
async function creaPedina(id, colore = BLU) {
  const info = elencoCampioni.find((c) => c.id === id) || elencoCampioni[0], { t, W, H } = await foglio(info.id), L = foglioInfo.cella;
  const m = M.materialeSprite(t, W, H), s = creaSprite(m, L, L, info.piede, info.mezzo ? 22 : 9), sagoma = new THREE.Mesh(s.geo, M.materialeSagoma(t, W, H, new THREE.Color(colore).lerp(new THREE.Color(0xffffff), 0.35))); sagoma.renderOrder = 8; s.gruppo.add(sagoma); s.pedina = true;
  // Ambrus e Odile (mezzo) sono larghi: stanno un po' più avanti, così un piano più alto proprio accanto non copre le gambe di lei
  // ombra: lo stesso disegno girato verso la luce
  const ombra = new THREE.Mesh(s.geo, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); ombra.castShadow = true;
  ombra.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5, side: THREE.DoubleSide }); ombra.rotation.y = Math.atan2(VERSO_SOLE.x, VERSO_SOLE.z); scena.add(ombra);
  const anello = new THREE.Mesh(new THREE.RingGeometry(20, 23, 6, 1, Math.PI / 6), M.materialeLuce(colore, 0.95)); anello.rotation.x = -Math.PI / 2; anello.renderOrder = 2; scena.add(anello);
  const k = { info, colore, s, m, ombra, anello, r: 10, c: 5, pos: v3(0, 0, 0), dir: [0, 1], via: [], luce: 1, ultimo: -1, tp: 0, lucePos: null, foglio: { t, W, H } }; pedine.push(k); render.shadowMap.needsUpdate = true; return k;
}
// di chi esce si libera la memoria video, ma con calma: gli ultimi 8 restano finché non ne escono altri. Se si liberassero subito, a ogni partita la scheda grafica rifarebbe da capo i programmi dei campioni e il gioco si fermerebbe un attimo
const usciti = [];
function togliPedina(k) {
  atterra(k); scena.remove(k.s.gruppo, k.ombra, k.anello); sprite = sprite.filter((s) => s !== k.s); pedine = pedine.filter((p) => p !== k); k.s.geo.dispose(); k.anello.geometry.dispose(); render.shadowMap.needsUpdate = true; if (usciti.includes(k)) return;
  usciti.push(k); while (usciti.length > 8) { const v = usciti.shift(); for (const m of [v.m, ...v.s.gruppo.children.map((x) => x.material), v.ombra.material, v.ombra.customDepthMaterial, v.anello.material]) m.dispose(); }
}
function mostraPedina(k, si) { k.s.gruppo.visible = k.ombra.visible = k.anello.visible = si; render.shadowMap.needsUpdate = true; }
function posa(k, r, c) { const [x, z] = G.centro(r, c); Object.assign(k, { r, c, via: [], lucePos: null, azione: null }); k.pos.set(x, pianta.y(r, c), z); k.luce = luceIn(k.pos); mostraPedina(k, true); }
async function cambiaCampione(id) {
  const vecchio = campione, k = await creaPedina(id);
  if (vecchio) { togliPedina(vecchio); for (const q of ['r', 'c', 'dir']) k[q] = vecchio[q]; k.pos.copy(vecchio.pos); }
  campione = k; st.campione = k.info.id;
}
function mettiCampione() {
  const c = campione; if (!c || st.gioco) return;
  if (pianta.bloccato(c.r, c.c)) { // cerca il primo esagono libero vicino al centro
    const l = []; for (let r = 0; r < 16; r++) for (let q = 0; q < 16; q++) if (!pianta.bloccato(r, q)) l.push([Math.hypot(r - 8, q - 7), r, q]);
    l.sort((a, b) => a[0] - b[0]); [, c.r, c.c] = l[0];
  }
  posa(c, c.r, c.c); mostraPercorso(null);
}
function vai(r, c) {
  const k = campione; if (k.via.length) return T`In movimento`;
  if (pianta.bloccato(r, c)) return T`Occupato da: ${nomeDi(pianta.copertura(r, c))}`;
  const { costo, da } = pianta.percorsi(k.r, k.c), fine = r * 16 + c; if (!costo.has(fine)) return T`Non raggiungibile`;
  const celle = [fine]; while (da.has(celle[0])) celle.unshift(da.get(celle[0]));
  percorri(k, celle); mostraPercorso(celle); return T`${celle.length - 1} esagoni, costo ${costo.get(fine)}`;
}
// come si muove ogni abilità: secondi a esagono, altezza dell'arco, animazione, colore della scia
const MODI = { carica: { t: 0.13, cammina: true, arco: 0, anim: 'corsa', scia: 0xffe27a, copia: 0xfff3b8 }, balzo: { t: 0.24, arco: 30, anim: 'corsa', scia: 0xffa24a }, filo: { t: 0.32, arco: 34, anim: 'abilita', scia: 0xf2f4ff }, scivolata: { t: 0.15, arco: 0, anim: 'abilita', scia: 0xbfe9ff }, salto: { t: 0.62, arco: 74, anim: 'abilita', scia: 0xbfe9ff, copia: 0x8fd6ff }, muta: { t: 0.26, arco: 5, anim: 'corsa', scia: 0xc6d8b8 }, scia: { t: 0.2, cammina: true, arco: 0, anim: 'corsa', scia: 0xffd9e6 }, espressa: { t: 0.16, arco: 4, anim: 'corsa', scia: 0xffa9cb, copia: 0xffd9e6 }, portato: { t: 0.14, arco: 8, anim: 'attesa', scia: 0xffd9e6 }, impulso: { t: 0.24, cammina: true, arco: 0, anim: 'corsa', scia: 0x9ff0ff }, valzer: { t: 0.34, cammina: true, arco: 0, anim: 'corsa', scia: 0xbfeee6 }, riavvolgi: { t: 0.55, arco: 22, anim: 'corsa', scia: 0xffe27a, copia: 0xfff1cf, indietro: true } };
// Altezza dei piedi lungo un tratto, f da 0 a 1: come un salto vero. Su un gradino si arriva in cima prima del bordo, che sta a metà strada; giù si va dritti fino al bordo e poi si cade, sempre più in fretta.
// Così nessuno passa mai dentro lo spigolo di un piano. Nei voli (v.volo) la forma è un arco che scavalca tutto quello che c'è sotto
function quota(v, f) {
  const h = v.a.y - v.da.y, g = 1 - (1 - 2 * f) ** 2; if (v.volo) return v.da.y + h * f + v.arco * (v.volo === 2 ? curva(f) : g); if (Math.abs(h) < 1) return v.da.y + h * f + v.arco * g;
  const gobba = Math.max(v.arco, Math.abs(h) * 0.17); return (f < 0.5) === h > 0 ? Math.min(v.da.y, v.a.y) + (Math.abs(h) + gobba) * g : Math.max(v.da.y, v.a.y) + gobba * g;
}
// l'arco di un volo da `da` ad `a`: almeno `minimo`, e abbastanza da passare sopra a piani e coperture. 1: parabola, 2: più ripido ai lati, se c'è qualcosa di alto vicino alla partenza o all'arrivo
function volo(da, a, minimo) {
  const l = Math.hypot(a.x - da.x, a.z - da.z), serve = [], n = Math.max(8, Math.ceil(l / 6)); let par = minimo, ripido = minimo;
  for (let i = 1; i < n; i++) { const f = i / n, x = da.x + (a.x - da.x) * f, z = da.z + (a.z - da.z) * f; serve.push([f, cima(x, z) + 3 - da.y - (a.y - da.y) * f]); }
  for (const [f, h] of serve) { par = Math.max(par, h / (1 - (1 - 2 * f) ** 2)); ripido = Math.max(ripido, h / curva(f)); } return par <= Math.max(minimo, 100) ? [par, 1] : [ripido, 2];
}
// quanto è alto quello che c'è in un punto dell'arena: il pavimento, o la copertura che ci sta sopra, con 8 pixel in più intorno per il corpo di chi passa
function cima(x, z) {
  let alto = -G.PELO; for (let r = 0; r < 16; r++) for (let c = 0; c < 16; c++) {
    const [cx, cz] = G.centro(r, c), dx = x - cx, dz = z - cz; if (Math.hypot(dx, dz) > 46) continue; const pav = pianta.y(r, c); if (VERSI.every(([u, v]) => Math.abs(dx * u + dz * v) < 33)) alto = Math.max(alto, pav);
    const tipo = pianta.resta(r, c) > 0 ? pianta.copertura(r, c) : null, [w, h, p] = G.INGOMBRO[tipo] || [0, 0, 0]; if (!h) continue; const an = giro(r, c, tipo), co = Math.cos(an), si = Math.sin(an);
    if (Math.abs(dx * co - dz * si) < w / 2 + 8 && Math.abs(dx * si + dz * co) < p / 2 + 8) alto = Math.max(alto, pav + h);
  } return alto;
}
// salto diretto da dove si trova a un altro esagono
function salta(k, a, modo) {
  const [r, c] = [Math.floor(a / 16), a % 16], [x, z] = G.centro(r, c), q = v3(x, pianta.y(r, c), z), m = MODI[modo], d = q.clone().sub(k.pos).setY(0).normalize(), v = m.indietro ? -1 : 1; k.azione = null; k.tp = 0;
  const [arco, forma] = volo(k.pos, q, m.arco);
  k.via = [{ da: k.pos.clone(), a: q, t: m.t * (1 + Math.max(0, arco - 74) / 260), arco, volo: forma, dir: [d.x * v, d.z * v], anim: m.anim, scia: m.scia, copia: m.copia, indietro: m.indietro, r, c }];
}
// il pavimento sotto è cambiato (blocco di schiuma sciolto): il campione scende
function assesta() { for (const k of pedine) if (!k.via.length && k.s.gruppo.visible) { const y = pianta.y(k.r, k.c); if (Math.abs(y - k.pos.y) > 1) { k.tp = 0; k.via = [{ da: k.pos.clone(), a: k.pos.clone().setY(y), t: 0.22, arco: 0, dir: k.dir, anim: 'attesa', r: k.r, c: k.c }]; } } }
// fa camminare una pedina lungo una lista di esagoni vicini
function percorri(k, celle, modo) {
  const m = MODI[modo]; if (m && !m.cammina) {
    let p = k.pos.clone(); k.azione = null; k.tp = 0; k.via = celle.slice(1).map((x) => { const r = Math.floor(x / 16), c = x % 16, [a, b] = G.centro(r, c), q = v3(a, pianta.y(r, c), b), d = q.clone().sub(p).setY(0).normalize(), su = Math.abs(q.y - p.y), v = { da: p, a: q, t: m.t + su / 420, arco: m.arco + su * 0.15, dir: [d.x, d.z], anim: m.anim, scia: m.scia, r, c }; p = q; return v; }); return;
  }
  k.azione = null; let p = k.pos.clone(); k.via = [];
  for (let i = 1; i < celle.length; i++) {
    const a = [Math.floor(celle[i - 1] / 16), celle[i - 1] % 16], b = [Math.floor(celle[i] / 16), celle[i] % 16], [x, z] = G.centro(...b), q = v3(x, pianta.y(...b), z), su = pianta.livello(...b) - pianta.livello(...a), d = q.clone().sub(p); d.y = 0; d.normalize();
    const passo = (da2, a2, t, arco, anim = 'corsa') => k.via.push({ da: da2, a: a2, t, arco, dir: [d.x, d.z], anim, r: b[0], c: b[1] });
    const scala = su <= -2 && pianta.scale.get(celle[i]) === G.DIREZIONI.find((e) => { const [m, n] = G.vicino(...b, e); return m === a[0] && n === a[1]; });
    if (scala) { const m2 = q.clone().addScaledVector(d, -20), m1 = m2.clone().setY(p.y); passo(p, m1, 0.16, 0); passo(m1, m2, -0.28 * su, 0); passo(m2, q, 0.1, 0); }
    else if (su >= 2) { const m1 = p.clone().addScaledVector(d, 20), m2 = m1.clone().setY(q.y); passo(p, m1, 0.1, 0); passo(m1, m2, 0.34 * su, 0); passo(m2, q, 0.16, 0); }
    else passo(p, q, (m ? m.t : 0.3) + Math.abs(su) * 0.06, su ? 10 + Math.abs(su) * 4 : 0);
    p = q;
  }
  if (m) k.via.forEach((v) => { v.scia = m.scia; v.copia = m.copia; }); k.tp = 0;
}
// spinto o tirato: scivola senza girarsi; giù da un bordo fa un arco
function spingi(k, celle) {
  k.azione = null; let p = k.pos.clone(); k.via = []; k.tp = 0;
  for (const x of celle.slice(1)) { const r = Math.floor(x / 16), c = x % 16, [a, b] = G.centro(r, c), q = v3(a, pianta.y(r, c), b), giu = p.y - q.y; k.via.push({ da: p, a: q, t: 0.2 + giu / 260, arco: giu > G.PELO + 1 ? 6 : 0, dir: k.dir, anim: 'attesa', r, c }); p = q; }
}
function volta(k, x, z) { const dx = x - k.pos.x, dz = z - k.pos.z, l = Math.hypot(dx, dz); if (l > 1) k.dir = [dx / l, dz / l]; }
let segnoPercorso;
function mostraPercorso(celle) {
  if (segnoPercorso) { scena.remove(segnoPercorso); segnoPercorso.geometry.dispose(); segnoPercorso = null; }
  if (!celle || !celle.length) return;
  segnoPercorso = new THREE.Mesh(G.contorno(pianta, [[Math.floor(celle.at(-1) / 16), celle.at(-1) % 16]], 3, 7), M.materialeLuce(0xffffff, 0.9)); segnoPercorso.renderOrder = 2; scena.add(segnoPercorso);
}
// copie del campione che restano indietro nei movimenti delle abilità tecnomagiche
let copie = [];
function copia(k, colore) {
  const g = new THREE.Group(), m = new THREE.Mesh(k.s.geo.clone(), M.materialeFantasma(k.foglio.t, k.foglio.W, k.foglio.H, colore)); m.position.set(0, k.s.alza, k.s.avanti - 1.5); m.renderOrder = 5; g.position.copy(k.pos); g.rotation.y = vista.az; g.scale.y = 1 / cosI(); g.add(m); scena.add(g); copie.push({ g, m, t: 0 });
}
function passoCopie(dt) { copie = copie.filter((x) => { x.t += dt; const f = x.t / 0.5; if (f >= 1) { scena.remove(x.g); x.m.geometry.dispose(); x.m.material.dispose(); return false; } x.m.material.uniforms.forza.value = 0.6 * (1 - f); return true; }); }
// Presa volante: Ambrus lancia Odile, che vola nel calcio fino ad `a`, colpisce e torna tra le sue braccia. Lei è un disegno a parte (info.volo: le colonne di lui da solo e di lei da sola, in fondo al foglio); intanto l'attacco si ferma sul lancio.
// La promessa si chiude all'impatto. Passa sopra a piani e coperture, come chi salta
let voli = [];
function vola(k, a) {
  return new Promise((arriva) => {
    const L = foglioInfo.cella, s = creaSprite(M.materialeSprite(k.foglio.t, k.foglio.W, k.foglio.H), L, L, k.info.piede, 26), d = v3(a.x - k.pos.x, 0, a.z - k.pos.z), l = d.length() || 1; d.divideScalar(l);
    // parte dalle mani di lui e si ferma a un passo dal bersaglio; se lì davanti c'è qualcosa di alto parte dal centro dell'esagono, o arriva più vicino, così ha lo spazio per scavalcarlo
    let meglio = null; for (const [x, y] of [[Math.min(19, l / 3), Math.min(30, l / 3)], [0, Math.min(30, l / 3)], [0, 8]]) { const da = k.pos.clone().addScaledVector(d, x).setY(k.pos.y + 7), fine = v3(a.x, a.y - 44, a.z).addScaledVector(d, -y), [arco, forma] = volo(da, fine, 10 + l * 0.05); if (!meglio || arco < meglio.arco) meglio = { da, a: fine, arco, volo: forma }; if (meglio.arco <= 110) break; }
    s.m.material.uniforms.luce.value.copy(k.m.uniforms.luce.value); s.gruppo.position.copy(meglio.da); k.sola = true; voli.push({ k, s, ...meglio, arco: Math.min(meglio.arco, 170), t: 0, va: 0.13 + l / 950, torna: 0.15 + l / 850, arriva, tc: 0 });
  });
}
function atterra(k) { voli = voli.filter((v) => { if (v.k !== k) return true; v.arriva?.(); scena.remove(v.s.gruppo); sprite = sprite.filter((s) => s !== v.s); v.s.geo.dispose(); v.s.m.material.dispose(); k.sola = false; return false; }); }
function passoVoli(dt) {
  for (const v of [...voli]) {
    v.t += dt / Math.max(0.35, motore.velocita); const via = v.t - v.va - 0.07; if (via >= v.torna) { atterra(v.k); continue; } // 7 centesimi di secondo ferma sul bersaglio
    const f = via > 0 ? 1 - via / v.torna : Math.min(1, v.t / v.va); v.s.gruppo.position.set(v.da.x + (v.a.x - v.da.x) * f, quota(v, f), v.da.z + (v.a.z - v.da.z) * f); fotogramma(v.s, v.k.info.volo[1] + lato(v.k), 8, foglioInfo.colonne, foglioInfo.righe);
    if (f === 1 && v.arriva) { const g = v.arriva; v.arriva = null; g(); } if (via <= 0 && f < 1 && (v.tc += dt) > (st.qualita === 'alta' ? 0.06 : 0.1)) { v.tc = 0; copia({ s: v.s, foglio: v.k.foglio, pos: v.s.gruppo.position }, 0xd8efe6); }
  }
}
// scossa della telecamera, in pixel dello schermo: breve, e mai per chi ha chiesto al dispositivo meno movimento
let scossaForza = 0, scossaT = 0; const calmo = matchMedia('(prefers-reduced-motion:reduce)');
function scossa(px) { if (calmo.matches) return; scossaForza = Math.max(scossaForza * Math.max(0, 1 - scossaT / 0.32), px); scossaT = 0; }
function lampo(k, colore = 0xffffff, forza = 0.85, d = 0.2) { const c = new THREE.Color(colore), u = k.m.uniforms.lampo.value; u.set(c.r, c.g, c.b, forza); k.lampo = { forza, d, t: 0 }; }
const raggio = new THREE.Raycaster();
function luceIn(p) { raggio.set(v3(p.x, p.y + 26, p.z), VERSO_SOLE); raggio.far = 600; return raggio.intersectObject(arena).length ? 0 : 1; }
function muoviPedina(k, dt, t) {
  if (!k.s.gruppo.visible) return; let anim = 'attesa';
  if (k.s.alza || pianta.acqua(k.r, k.c)) k.s.alza += ((pianta.acqua(k.r, k.c) ? -6 : 0) - k.s.alza) * Math.min(1, dt * 14); if (Math.abs(k.s.alza) < 0.05) k.s.alza = 0; // in acqua i piedi vanno sotto il pelo
  if (k.azione?.nome === 'alzati' && k.via.length) k.azione = null; // si stava rialzando e parte: corre subito
  if (k.azione && !k.via.length) { azioneSprite(k, dt); return luceSprite(k, dt); }
  if (k.via.length) {
    k.tp += dt; let v = k.via[0];
    while (v && k.tp >= v.t) { k.tp -= v.t; k.pos.copy(v.a); k.r = v.r; k.c = v.c; if (pianta.acqua(k.r, k.c)) { suona('guado', { ogni: 0.12 }); fx.anello(k.pos, 0x9fe6ff, { da: 10, a: 30, d: 0.7, forza: 0.35 }); fx.scintille(k.pos.clone().setY(k.pos.y + 4), [0xbfeeee, 0x5fb3bd], 7, 46, 3); } else if (v.anim === 'corsa' && !v.scia) suona({ mastodonte: 'passoPesante', crisalide: 'passoPesante', riavvolgitore: 'passoRobot', 'colosso-innestato': 'passoPesante', 'valzer-corazzato': 'passoPesante' }[k.info.id] || 'passo', { ogni: 0.09 }); k.via.shift(); v = k.via[0]; }
    if (v) { const f = k.tp / v.t; k.pos.lerpVectors(v.da, v.a, f); k.pos.y = quota(v, f); k.dir = v.dir; anim = v.anim; if (v.scia) fx.scia(k.pos, v.scia); if (v.copia && (k.tCopia = (k.tCopia || 0) + dt) > (st.qualita === 'alta' ? 0.05 : 0.09)) { k.tCopia = 0; copia(k, v.copia); } } else { mostraPercorso(null); const f = k.arrivo; k.arrivo = null; f?.(); }
  }
  if (k.piantato && anim === 'attesa' && !k.via.length) { const j = lato(k); mostraFrame(k, k.info.abilita[j].at(-1), j); return luceSprite(k, dt); } // Zampe a terra, Contrappunto, Occhio vigile: resta in posa
  const j = lato(k), lista = (k.info[anim] || k.info.corsa)[j], v0 = k.via[0], n = Math.floor(t * (anim === 'corsa' ? 11 : 5)) % lista.length; mostraFrame(k, lista[anim === 'abilita' ? Math.min(4, lista.length - 1) : v0?.indietro ? lista.length - 1 - n : n], j); luceSprite(k, dt);
}
// direzione dello sprite: quella del mondo, vista dalla telecamera
function lato(k) {
  const az = vista.az, destra = k.dir[0] * Math.cos(az) - k.dir[1] * Math.sin(az), verso = k.dir[0] * Math.sin(az) + k.dir[1] * Math.cos(az);
  return (Math.round(Math.atan2(destra, verso) / (Math.PI / 4) + 1e-4) + 8) % 8;
}
function mostraFrame(k, i, j) { const chiave = j * 100 + i; if (chiave !== k.ultimo) { fotogramma(k.s, i, j, foglioInfo.colonne, foglioInfo.righe); k.ultimo = chiave; const muove = k.via.length > 0 || (st.qualita === 'alta' && !!k.azione); if (muove || k.muoveva) render.shadowMap.needsUpdate = true; k.muoveva = muove; } } // le ombre si rifanno (tutta l'arena, costa) solo per chi si muove, più una volta quando si ferma: non per il respiro di chi sta fermo
// animazioni che si fanno una volta: attacco, colpo, ko (resta sull'ultimo frame), vittoria (si ripete)
function azioneSprite(k, dt) {
  if (k.sola) { mostraFrame(k, k.info.volo[0] + lato(k), 8); return; } // Odile è in volo: Ambrus la aspetta a braccia tese
  const a = k.azione, sud = a.nome === 'ko' || a.nome === 'vittoria', j = sud ? 8 : lato(k), lista = sud ? k.info[a.nome] : k.info[a.nome][j]; a.t += dt * a.fps / Math.max(0.35, motore.velocita);
  let i = Math.floor(a.t); if (a.nome === 'vittoria') { const giro = lista.length + 8; i %= giro; } else if (i >= lista.length) { const f = a.fine; a.fine = null; if (a.nome !== 'ko') k.azione = null; f?.(); }
  if (a.colpo && i >= Math.min(5, lista.length - 2)) { const f = a.colpo; a.colpo = null; f(); }
  mostraFrame(k, lista[Math.min(i, lista.length - 1)], j);
}
function anima(k, nome, { fps = 12, colpo = null, da = 0 } = {}) { return new Promise((fine) => { k.azione = { nome, t: da, fps, colpo, fine }; }); } // da: il frame da cui si comincia
// la punta della canna del campione com'è disegnata adesso, per chi ce l'ha misurata (bocca in campioni.json; boccaSparo se spara in ginocchio): il raggio parte proprio da lì, da ogni lato.
// Lo sprite è disegnato dritto sullo schermo (VERT_SPRITE): si prende quel punto e lo si riporta, lungo lo sguardo della telecamera, sul piano verticale del campione
function canna(k) {
  const b = (k.azione?.nome === 'sparo' ? k.info.boccaSparo : k.info.bocca)?.[lato(k)]; if (!b) return null; cam.updateMatrixWorld();
  const occhio = v3(0, 0, 0).setFromMatrixPosition(cam.matrixWorld), su = v3(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1).normalize(), n = v3(Math.sin(vista.az), 0, Math.cos(vista.az));
  const base = k.pos.clone().addScaledVector(n, k.s.avanti).setY(k.pos.y + k.s.alza / cosI()), d = base.clone().add(v3(Math.cos(vista.az) * b[0], 0, -Math.sin(vista.az) * b[0])).addScaledVector(su, b[1]).sub(occhio);
  return occhio.addScaledVector(d, base.sub(occhio).dot(n) / d.dot(n));
}
function luceSprite(k, dt) {
  if (k.lampo) { const l = k.lampo; l.t += dt; const f = Math.min(1, l.t / l.d); k.m.uniforms.lampo.value.w = l.forza * (1 - f); if (f === 1) k.lampo = null; }
  k.s.gruppo.position.copy(k.pos); k.ombra.position.copy(k.pos); k.ombra.scale.y = 1.2; k.anello.position.set(k.pos.x, k.pos.y + 1, k.pos.z);
  if (!k.lucePos || k.lucePos.distanceToSquared(k.pos) > 9) { k.lucePos = k.pos.clone(); k.luceMeta = luceIn(k.pos); }
  k.luce += (k.luceMeta - k.luce) * Math.min(1, dt * 10); k.m.uniforms.luce.value.setScalar((val.ombra + (1.06 - val.ombra) * k.luce) * (k.spento ? 0.5 : 1) * (1 - 0.22 * buio));
}

// ---------- effetti sull'immagine finale ----------
function creaPost() {
  const rt = (tipo = THREE.HalfFloatType, extra = {}) => new THREE.WebGLRenderTarget(4, 4, { type: tipo, depthBuffer: false, ...extra });
  const p = { a: rt(THREE.HalfFloatType, { depthBuffer: true, samples: 4 }), m1: rt(), m2: rt(), q1: rt(), q2: rt(), o1: rt(), o2: rt() };
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const V = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', mk = (f, u) => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: 'varying vec2 vUv;' + f, uniforms: u, depthTest: false, depthWrite: false });
  p.luci = mk('uniform sampler2D t; uniform vec2 d; void main(){ vec3 s=vec3(0.); for(int x=0;x<2;x++) for(int y=0;y<2;y++){ vec3 c=min(texture2D(t,vUv+(vec2(x,y)-.5)*d).rgb,vec3(6.)); float m=max(c.r,max(c.g,c.b)); s+=c*smoothstep(.75,1.5,m); } gl_FragColor=vec4(s*.25,1.); }', { t: { value: null }, d: { value: new THREE.Vector2() } });
  p.sfoca = mk('uniform sampler2D t; uniform vec2 d; void main(){ vec4 c=texture2D(t,vUv)*.227; c+=(texture2D(t,vUv+d*1.385)+texture2D(t,vUv-d*1.385))*.316; c+=(texture2D(t,vUv+d*3.231)+texture2D(t,vUv-d*3.231))*.0703; gl_FragColor=c; }', { t: { value: null }, d: { value: new THREE.Vector2() } });
  p.unisci = mk(`uniform sampler2D a,m,q,o; uniform float bag,sfo; void main(){ float y=abs(vUv.y-.5)*2.; float s=smoothstep(.55,1.05,y)*sfo; vec3 c=mix(texture2D(a,vUv).rgb,texture2D(m,vUv).rgb,min(1.,s*1.6));
    c+=(texture2D(q,vUv).rgb*.75+texture2D(o,vUv).rgb*.9)*bag; vec2 v=vUv-.5; c*=1.-dot(v,v)*.45; gl_FragColor=vec4(c,1.); #include <colorspace_fragment>
    }`.replace('#include', '\n#include'), { a: { value: p.a.texture }, m: { value: p.m2.texture }, q: { value: p.q1.texture }, o: { value: p.o2.texture }, bag: { value: 1 }, sfo: { value: 1 } });
  p.mesh = new THREE.Mesh(tri, p.luci); p.mesh.frustumCulled = false; p.sc = new THREE.Scene().add(p.mesh); p.cam = new THREE.Camera();
  p.misura = (w, h) => { p.a.setSize(w, h); for (const [k, d] of [['m', 2], ['q', 4], ['o', 12]]) for (const n of [1, 2]) p[k + n].setSize(Math.max(1, w / d | 0), Math.max(1, h / d | 0)); p.w = w; p.h = h; };
  const giro = (materiale, da, verso, dx, dy) => { p.mesh.material = materiale; if (da) { materiale.uniforms.t.value = da.texture; materiale.uniforms.d.value.set(dx, dy); } render.setRenderTarget(verso); render.render(p.sc, p.cam); };
  p.fai = () => {
    render.setRenderTarget(p.a); render.render(scena, cam);
    if (val.sfocatura > 0) { const k = Math.max(1, p.h / 1100); giro(p.sfoca, p.a, p.m1, 1.3 * k / p.m1.width, 0); giro(p.sfoca, p.m1, p.m2, 0, 1.3 * k / p.m1.height); }
    giro(p.luci, p.a, p.q1, 2 / p.w, 2 / p.h); giro(p.sfoca, p.q1, p.q2, 1.34 / p.q1.width, 0); giro(p.sfoca, p.q2, p.q1, 0, 1.34 / p.q1.height); // 1,34 nei due versi: un alone tondo, grande in tutto come prima
    giro(p.sfoca, p.q1, p.o1, 1 / p.o1.width, 0); giro(p.sfoca, p.o1, p.o2, 0, 1 / p.o1.height); giro(p.sfoca, p.o2, p.o1, 2 / p.o1.width, 0); giro(p.sfoca, p.o1, p.o2, 0, 2 / p.o1.height);
    p.unisci.uniforms.bag.value = val.bagliore; p.unisci.uniforms.sfo.value = val.sfocatura; giro(p.unisci, null, null);
  };
  return p;
}

// ---------- telecamera ----------
const largo = () => innerWidth, altoF = () => innerHeight;
function zoomIniziale() { return Math.max(0.55, Math.min(1.6, Math.min(largo() / 620, altoF() / 520))); }
function misura() {
  const px = Math.min(devicePixelRatio || 1, st.qualita === 'alta' ? 2 : 1.25); render.setPixelRatio(px); render.setSize(largo(), altoF(), false);
  cam.aspect = largo() / altoF(); cam.updateProjectionMatrix(); post.misura(Math.round(largo() * px), Math.round(altoF() * px));
}
// telefono in orizzontale a partita cominciata: comandi a sinistra e arena a destra (regole .disteso in index.html). La lezione e le scelte prima della partita hanno il riquadro largo
const telefonoDisteso = () => !!(st.gioco && altoF() <= 480 && largo() >= 600 && gioco?.partita && !gioco.lezione && !/^(scelta|sponsor)$/.test(gioco.partita.fase));
// quanto è alto il riquadro in basso, per centrare l'arena sopra. Col mouse conta quello a riposo: se contassero anche i dadi che compaiono passando su un nemico,
// l'arena scivolerebbe sotto il puntatore fermo e il clic finirebbe su un altro esagono. Durante la partita può solo crescere, così non si muove a ogni turno
const riposo = { chiave: '', alto: 0 };
function altoBasso() {
  const h = $('basso').offsetHeight; if (!mouse.usa || !gioco?.partita) { riposo.chiave = ''; return h; }
  const f = gioco.partita.fase, chiave = `${largo()}x${altoF()}/${/^(scelta|sponsor|schieramento|fine)$/.test(f) ? f : 'gioco'}`; if (chiave !== riposo.chiave) Object.assign(riposo, { chiave, alto: gioco.indicando ? 0 : h });
  if (!gioco.indicando) riposo.alto = Math.max(riposo.alto, h); return riposo.alto || h;
}
function mettiCam() {
  const i = val.inclina * Math.PI / 180, d = altoF() / (2 * Math.tan(10 * Math.PI / 180) * vista.zoom), o = Math.cos(i) * d;
  // in partita il centro dell'inquadratura sta nella parte libera, sopra il pannello
  // (telefono in orizzontale: a destra del riquadro, fino ai pulsanti della vista; il campione sta un po' sotto la metà, sopra di lui serve posto per la figura)
  const lato = telefonoDisteso(), giu = lato ? -14 : st.gioco ? (altoBasso() - 60) / 2 : 0, fianco = lato ? ($('comando').getBoundingClientRect().right + $('vista').getBoundingClientRect().left - largo()) / 2 : 0;
  if (document.body.classList.contains('disteso') !== lato) document.body.classList.toggle('disteso', lato);
  vista.giu = (vista.giu || 0) + (giu - (vista.giu || 0)) * 0.12; vista.fianco = (vista.fianco || 0) + (fianco - (vista.fianco || 0)) * 0.12;
  const q = scossaT < 0.32 ? scossaForza * (1 - scossaT / 0.32) ** 2 * Math.min(1.4, Math.max(0.7, vista.zoom)) : 0, sx = Math.sin(scossaT * 95) * q, sy = Math.cos(scossaT * 77) * q * 0.8;
  if (Math.abs(vista.giu) > 0.5 || Math.abs(vista.fianco) > 0.5 || q) cam.setViewOffset(largo(), altoF(), sx - vista.fianco, vista.giu + sy, largo(), altoF()); else cam.clearViewOffset();
  cam.near = Math.max(50, d - 1800); cam.far = d + 17000; cam.updateProjectionMatrix();
  cam.position.set(vista.x + Math.sin(vista.az) * o, 16 + Math.sin(i) * d, vista.z + Math.cos(vista.az) * o); cam.lookAt(vista.x, 16, vista.z); dintorni.guarda(vista.az, val.inclina);
}
const LIM = 560;
function sposta(dx, dy) { // trascinamento in pixel dello schermo
  const z = vista.zoom, a = vista.az, sx = -dx / z, sy = -dy / z / Math.sin(val.inclina * Math.PI / 180);
  vista.xA = THREE.MathUtils.clamp(vista.xA + Math.cos(a) * sx + Math.sin(a) * sy, -LIM, LIM); vista.zA = THREE.MathUtils.clamp(vista.zA - Math.sin(a) * sx + Math.cos(a) * sy, -LIM, LIM);
}
function gira(k) { vista.azA += k * Math.PI / 3; vista.girando = 1; }
function ingrandisci(f) { vista.zoomA = THREE.MathUtils.clamp(vista.zoomA * f, 0.3, 5); }
function proietta(x, y, z) { const p = v3(x, y, z).project(cam); return [(p.x + 1) / 2 * largo(), (1 - p.y) / 2 * altoF()]; }

// ---------- ciclo ----------
let prima = 0, fermo = false, contaDiretta = 0, lento = { n: 0, t: 0 }, festa = 0;
function ciclo(ms) { if (fermo) return; requestAnimationFrame(ciclo); if (ms - prima < 9.5) return; /* schermi a 120 Hz: un fotogramma sì e uno no, 60 regolari invece di 120 a scatti, e il dispositivo scalda meno */ const dt = Math.min(0.1, (ms - prima) / 1000 || 0.016); velocita(ms - prima); if (ms - prima < 1000 && !document.hidden) tempi[nTempi++ % tempi.length] = ms - prima; prima = ms; if (!document.hidden) disegna(ms / 1000, dt); }
// quanto va fluido il gioco negli ultimi 1200 fotogrammi (circa 20 secondi): si legge in «Regola», «Luci e telecamera», e finisce in «Copia i valori»
const tempi = new Float32Array(1200); let nTempi = 0;
function fluidita() { const l = tempi.slice(0, Math.min(nTempi, tempi.length)).sort(); if (!l.length) return ''; const somma = l.reduce((a, b) => a + b, 0); return T`Fluidità: ${Math.round(1000 * l.length / somma)} fotogrammi al secondo, i più lenti ${Math.round(l[Math.floor(l.length * 0.99)])} ms, qualità ${st.qualita === 'alta' ? T`Alta` : T`Bassa`}`; }
function velocita(ms) { // se il dispositivo non ce la fa, passa da solo alla qualità bassa (una volta)
  if (st.scelta || st.qualita === 'bassa' || document.hidden || ms > 1000) return; lento.n++; lento.t += ms;
  if (lento.n === 90) { if (lento.t / 90 > 42) { st.qualita = 'bassa'; st.lento = true; applica(); misura(); avviso(T`Passato alla qualità bassa: più fluida su questo dispositivo. Si cambia da «Regola»`); } lento = { n: 0, t: 0 }; }
}
function disegna(t, dt = 0.016) {
  uni.uTempo.value = t; uni.uAz.value = vista.az; const k = 1 - Math.exp(-dt * 9);
  if (vista.girando) { // le tribune svaniscono, si gira, ricompaiono dal lato giusto
    const d = vista.azA - vista.az; vista.az += Math.abs(d) < 0.004 ? d : d * k; const resta = Math.abs(vista.azA - vista.az);
    uni.uVelo.value = 0; tribune.forEach((s) => { s.gruppo.visible = false; }); riflettori.forEach((o) => { o.s.gruppo.visible = false; }); fasci.visible = false;
    if (resta < 0.05) { vista.girando = 0; vista.az = vista.azA; orienta(); fasci.visible = buio < 0.5; }
  } else uni.uVelo.value = Math.min(1, uni.uVelo.value + dt * 3);
  vista.zoom += (vista.zoomA - vista.zoom) * k; vista.x += (vista.xA - vista.x) * Math.min(1, k * 2); vista.z += (vista.zA - vista.z) * Math.min(1, k * 2);
  for (const k of pedine) muoviPedina(k, dt, t);
  if (buio !== buioMeta) { buio = Math.abs(buioMeta - buio) < 0.02 ? buioMeta : buio + (buioMeta - buio) * Math.min(1, dt * 7); luciScena(); }
  passoConsegne(dt); passoVoli(dt); passoCopie(dt); scossaT += dt; gioco?.aggiorna(t); opere.passo(dt, t); fx.passo(dt, cam);
  const bx = Math.sin(vista.az), bz = Math.cos(vista.az), sy = 1 / cosI();
  for (const s of sprite) { s.gruppo.rotation.y = vista.az; s.gruppo.scale.y = sy; s.m.position.y = s.alza; for (const m of s.gruppo.children) if (m !== s.m && s.pedina) { m.position.z = s.avanti; m.position.y = s.alza; } s.m.position.z = s.avanti; }
  const fr = Math.floor(t / 0.15);
  for (const n of nodi) {
    const chi = pedine.find((p) => p.r === n.r && p.c === n.c && !p.via.length && p.s.gruppo.visible), meta = chi ? chi.info.altezza - 8 : 0; n.alto += (meta - n.alto) * k;
    n.s.alza = 6 + Math.round(n.alto) + Math.round(Math.sin(t / 2.1 * Math.PI * 2 + n.i) * 2); n.s.m.position.y = n.s.alza; fotogramma(n.s, n.spento ? 0 : (fr + n.i * 2) % 7, 0, 7, 1); if (!n.spento) passoNodus(n, chi, dt, t);
  }
  for (const b of bandiere) passoBandiera(b, dt, t);
  const g = t * 0.13; { const x = Math.cos(g) * 330, z = Math.sin(g) * 270; let su = 128; for (let r = 0; r < 16; r++) for (let c = 0; c < 16; c++) if (pianta.lv[r][c] > 1) { const [a, b] = G.centro(r, c); if (Math.hypot(a - x, b - z) < 120) su = Math.max(su, pianta.lv[r][c] * G.ALTO + 92); } // sopra torri e passerelle vola più alto, così non passa dentro chi ci sta sopra
    quotaDrone += (su - quotaDrone) * Math.min(1, dt * 1.6); drone.gruppo.position.set(x, quotaDrone + Math.sin(t * 1.3) * 4, z); }
  uni.uInsegna.value = Math.sin(t * 1.7) > 0.992 || G.caso(Math.floor(t * 14)) > 0.985 ? 0.45 : 1; uni.uInsegna.value *= 1 - 0.85 * buio;
  festa = Math.max(0, festa - dt); uni.uFesta.value = Math.min(1, festa * 1.5);
  // schermi: 6 secondi di logo, 6 di diretta, con una tendina a scatti
  const f = t % 12, m = f < 6 ? (f < 0.5 && t > 6 ? 1 - f * 2 : 0) : Math.min(1, (f - 6) * 2); uni.uMix.value = Math.floor(m * 8) / 8;
  if (Math.floor(t * 8) !== contaDiretta) { contaDiretta = Math.floor(t * 8); if (m < 1) disegnaLogo(t); if (m > 0 && contaDiretta % 2 === 0) diretta(t); }
  mettiCam(); comandiPC(dt);
  if (st.qualita === 'alta') post.fai(); else { render.setRenderTarget(null); render.render(scena, cam); }
  gioco?.segni();
}
// i Nodus già assorbiti in questo round restano spenti: cristallo scuro e fermo, niente anello, bagliore e luce
function spegniNodi(celle) {
  for (const n of nodi) { const via = celle.has(n.r * 16 + n.c); if (n.spento === via) continue; n.spento = via; n.s.m.material = via ? mat.nodusSpento : mat.nodus; n.an.visible = n.alone.visible = !via; n.luce.userData.spenta = via; n.onda = 0; } luciScena();
}
// ---------- bandiera del Mercato dei Canali: piantata a terra, o sulla schiena di chi la porta ----------
function creaBandiera() {
  const an = new THREE.Mesh(new THREE.RingGeometry(17, 21, 6, 1, Math.PI / 6), mat.anelloBandiera); an.rotation.x = -Math.PI / 2; an.renderOrder = 2;
  const b = { p: [], c: [], i: [] }; aggiungiAlone(b, v3(0, 0, 0), v3(46, 0, 0), v3(0, 0, 46), GHIACCIO, 0.34); const alone = new THREE.Mesh(geoAloni(b), mat.alone); alone.renderOrder = 2; gruppo.add(an, alone);
  const s = creaSprite(mat.bandiera, 64, 64, 62, 9, true); s.gruppo.visible = an.visible = alone.visible = false; return { s, an, alone, k: -1, ped: null, da: null, f: 1, onda: 0, su: 0 };
}
const dovEBandiera = (b) => (b.ped ? b.ped.pos : motore.centro(b.k));
// dove si trova la bandiera n: un esagono a terra (k), un campione (ped), o da nessuna parte. vola: ci arriva con un arco
function mettiBandiera(n, { k = -1, ped = null, vola = false } = {}) {
  const b = bandiere[n]; if (!b || (b.k === k && b.ped === ped)) return; const prima = b.s.gruppo.visible && vola ? b.s.gruppo.position.clone().setY(b.s.gruppo.position.y + b.su) : null; Object.assign(b, { k, ped, da: prima, f: prima ? 0 : 1, onda: 0 });
}
function passoBandiera(b, dt, t) {
  const c = b.k >= 0 || !!b.ped?.s.gruppo.visible; b.s.gruppo.visible = c; b.an.visible = b.alone.visible = c && !b.ped && b.f >= 1; if (!c) return;
  const qui = dovEBandiera(b), chi = b.ped || pedine.find((q) => q.r * 16 + q.c === b.k && !q.via.length && q.s.gruppo.visible), alto = b.ped ? b.ped.info.altezza * 0.5 + b.ped.s.alza : chi ? chi.info.altezza * 0.5 : 0; // con un campione sopra si alza, così si vede sempre
  if (b.f < 1) b.f = Math.min(1, b.f + dt * 2.4); b.su += (alto - b.su) * (b.f < 1 ? 1 : Math.min(1, dt * 14)); const g = b.s.gruppo.position; g.copy(qui); if (b.f < 1) { g.lerpVectors(b.da, v3(qui.x, qui.y + alto, qui.z), b.f); g.y += Math.sin(b.f * Math.PI) * 46 - b.su; }
  b.s.alza = Math.round(b.su); b.s.avanti = b.ped || chi ? 7.5 : 9; b.s.m.position.x = b.ped || chi ? 15 : 12; fotogramma(b.s, Math.floor(t * 8) % 9, 0, 9, 1);
  if (b.an.visible) { const y = 1 + 0.06 * Math.sin(t * 3); b.an.position.set(qui.x, qui.y + 0.9, qui.z); b.alone.position.set(qui.x, qui.y + 1.1, qui.z); b.an.scale.set(y, y, 1); b.onda -= dt; if (b.onda <= 0) { b.onda = 2.6; fx.anello(qui, GHIACCIO, { da: 20, a: 60, d: 1.2, forza: 0.6 }); } }
}
// Nodus Resonans: onde viola che si allargano a terra e scintille che salgono; con un campione sopra «risuona», più in fretta
function passoNodus(n, chi, dt, t) {
  const g = 1 + 0.07 * Math.sin(t * (chi ? 6 : 2.6) + n.i); n.an.scale.set(g, g, 1); n.onda -= dt; n.vapore -= dt;
  if (n.onda <= 0) { n.onda = chi ? 1.5 : 3.4; fx.anello(v3(n.x, n.y, n.z), VIOLA, { da: 18, a: chi ? 58 : 44, d: 1.3, forza: chi ? 0.8 : 0.5 }); }
  if (n.vapore <= 0) { n.vapore = (chi ? 0.22 : 0.5) * (st.qualita === 'alta' ? 1 : 2); const a = Math.random() * Math.PI * 2, r = 10 + Math.random() * 14; fx.sbuffo(v3(n.x + Math.cos(a) * r, n.y + 4 + Math.random() * 10, n.z + Math.sin(a) * r), Math.random() < 0.6 ? VIOLA : 0xd9b8ff); }
}
function diretta(t) { // la telecamera del drone riprende il campione
  const c = campione?.pos || v3(0, 32, 0), a = vista.az + Math.sin(t * 0.25) * 0.5, d = 300, i = 0.45, nascondi = [];
  camDiretta.position.set(c.x + Math.sin(a) * d * Math.cos(i), c.y + 44 + Math.sin(i) * d, c.z + Math.cos(a) * d * Math.cos(i)); camDiretta.lookAt(c.x, c.y + 44, c.z);
  gruppo.traverse((o) => { if (o.name === 'schermo') { o.visible = false; nascondi.push(o); } }); drone.gruppo.visible = false;
  render.setRenderTarget(rtDiretta); render.render(scena, camDiretta); render.setRenderTarget(null); nascondi.forEach((o) => { o.visible = true; }); drone.gruppo.visible = true;
}

// ---------- interfaccia ----------
const NOMI = { cassa: T`cassa`, muretto: T`muretto blindato`, distributore: T`distributore`, vetrata: T`vetrata olografica`, maxischermo: T`maxischermo`, scala: T`scala`, nodus: 'Nodus Resonans', bandiera: T`posto della bandiera`, zona: T`zona`, schieramento: T`schieramento` };
const NOMI_MERCATO = { cassa: T`cassa di merce`, muretto: T`parapetto di pietra`, distributore: T`bancarella` }, nomeDi = (k) => (pianta.mappa.luogo === 'mercato-dei-canali' && NOMI_MERCATO[k]) || NOMI[k];
const TERRENI = { banchina: T`banchina`, acqua: T`acqua, 1 di movimento in più`, 'passerella-legno': T`passerella di legno`, piazza: T`piazza`, pontile: T`pontile`, 'ponte-alto': T`ponte alto`, altana: T`altana`, 'pista-led': T`pista LED`, tetto: T`tetto`, palco: T`palco`, pedana: T`pedana`, passerella: T`passerella`, 'tetto-insegna': T`tetto dell'insegna` };
// il riquadro in alto: sopra l'avviso, sotto la frase della telecronaca. La frase aspetta l'avviso dello stesso momento ed esce con lui; se non c'è, esce da sola
let tAvviso, attesaVoce = '', voceFino = 0;
function avviso(s) { const v = $('avVoce'); $('avTesto').textContent = s; $('avTesto').hidden = !s; if (attesaVoce) { v.textContent = T`«${attesaVoce}»`; voceFino = performance.now() + 2600; } else if (performance.now() > voceFino) v.textContent = ''; attesaVoce = ''; $('avviso').classList.add('su'); clearTimeout(tAvviso); tAvviso = setTimeout(() => { $('avviso').classList.remove('su'); voceFino = 0; }, v.textContent ? 4400 : 3200); }
const zitto = () => { clearTimeout(tAvviso); $('avviso').classList.remove('su'); }; // il riquadro in alto lascia il posto al consiglio
const voce = Object.assign((s) => { attesaVoce = s; }, { fine: () => { if (attesaVoce) avviso(''); } });
function applica() {
  uni.uFattori.value = [1, +val.l1, +val.l2, +val.l3, 1, +val.coperchio]; uni.uLed.value = val.led;
  // calibrazione: un pavimento di livello 0 in piena luce ha esattamente il colore del disegno
  ambiente.color.set(0xeef2ff); luciScena();
  const alta = st.qualita === 'alta'; uni.uFine.value = alta ? 1 : 0; const mis = alta ? 2048 : 1024; if (sole.shadow.mapSize.x !== mis) { sole.shadow.mapSize.set(mis, mis); if (sole.shadow.map) { sole.shadow.map.dispose(); sole.shadow.map = null; } }
  luciPunto.forEach((l) => { l.visible = alta; }); if (mat.struttura) mat.struttura.uniforms.luce.value.setScalar(0.95);
  render.shadowMap.needsUpdate = true; orienta(); $('qualita').value = st.qualita; salva();
  // bagliore e sfocatura esistono solo in qualità alta: in bassa i cursori si spengono e lo dicono
  for (const k of ['bagliore', 'sfocatura']) { const e = $('v-' + k); if (!e) continue; e.disabled = !alta; $('o-' + k).textContent = alta ? virgola(val[k]) : T`solo in qualità alta`; }
}
function interfaccia() {
  $('campioni').innerHTML = elencoCampioni.map((c) => `<button data-id="${c.id}" title="${c.nome}, ${D(c.ruolo)}" aria-label="${c.nome}, ${D(c.ruolo)}"><i style="background-image:url(${M.dato(`dati/ritratti/${c.id}.png`)})"></i></button>`).join('');
  const segna = () => { document.querySelectorAll('#campioni button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === st.campione)); $('chi').textContent = `${campione.info.nome}, ${D(campione.info.ruolo)}`; };
  const scegli = async (id) => { await cambiaCampione(id); mettiCampione(); segna(); salva(); };
  $('campioni').onclick = (e) => { const b = e.target.closest('button'); if (b) scegli(b.dataset.id); }; segna();
  const altro = (k) => { const n = elencoCampioni.length, i = elencoCampioni.findIndex((c) => c.id === st.campione); scegli(elencoCampioni[(i + k + n) % n].id); };
  $('sx').onclick = () => gira(1); $('dx').onclick = () => gira(-1); $('piu').onclick = () => ingrandisci(1.3); $('meno').onclick = () => ingrandisci(1 / 1.3);
  $('zoom').onclick = () => { const l = [1, 2, 3]; vista.zoomA = l.find((v) => v > vista.zoomA + 0.02) || 1; };
  $('centra').onclick = () => { if (campione) inquadra(campione.pos.x, campione.pos.z); };
  const pannello = (a = !$('pannello').classList.contains('aperto')) => { $('pannello').classList.toggle('aperto', a); $('apri').setAttribute('aria-expanded', a); };
  $('apri').onclick = () => pannello();
  $('chiudi').onclick = () => pannello(false);
  $('voci').innerHTML = VOCI.map(([k, n, a, b, s]) => `<label for="v-${k}"><span>${n}</span><output id="o-${k}"></output><input id="v-${k}" type="range" min="${a}" max="${b}" step="${s}"></label>`).join('');
  const mostra = () => VOCI.forEach(([k]) => { $('v-' + k).value = val[k]; $('o-' + k).textContent = virgola(val[k]); });
  $('voci').oninput = (e) => { const k = e.target.id.slice(2); val[k] = +e.target.value; mostra(); applica(); }; mostra();
  $('riparti').onclick = () => { Object.assign(val, BASE); mostra(); applica(); avviso(T`Valori di partenza rimessi`); };
  $('copia').onclick = async () => { const s = T`Studio Zenit, valori scelti: ` + VOCI.map(([k, n]) => `${n} ${virgola(val[k])}`).join('; ') + '. ' + fluidita(); try { await navigator.clipboard.writeText(s); avviso(T`Valori copiati`); } catch { $('testo').hidden = false; $('testo').value = s; $('testo').select(); } };
  // suoni e musica: la stessa scelta nel menu e in «Regola», ricordata sul dispositivo; M spegne tutti e due e li riaccende come prima
  let prima = volume() === 'spenti' ? 'medi' : volume(); const manopole = document.querySelectorAll('.suoni select'), mostraVolume = () => manopole.forEach((s) => { s.value = volume(); }), suoni = (v) => { if (v !== 'spenti') prima = v; cambiaVolume(v); mostraVolume(); setTimeout(() => suona('dadiFermi', { fisso: true }), 60); };
  manopole.forEach((s) => { s.innerHTML = Object.entries(VOLUMI).map(([k, [n]]) => `<option value="${k}">${D(n)}</option>`).join(''); s.onchange = () => suoni(s.value); }); mostraVolume();
  const dischi = document.querySelectorAll('.musica select'), mostraMusica = () => dischi.forEach((s) => { s.value = volumeMusica(); }), musica = (v) => { cambiaMusica(v); mostraMusica(); }; let primaMusica = 'media';
  dischi.forEach((s) => { s.innerHTML = Object.entries(VOLUMI_MUSICA).map(([k, [n]]) => `<option value="${k}">${D(n)}</option>`).join(''); s.onchange = () => musica(s.value); }); mostraMusica();
  const muto = () => { const zitto = volume() === 'spenti' && volumeMusica() === 'spenta'; if (zitto) { suoni(prima); musica(primaMusica); } else { primaMusica = volumeMusica(); const era = volume(); suoni('spenti'); prima = era; musica('spenta'); } avviso(zitto ? T`Suoni e musica come prima` : T`Suoni e musica spenti`); };
  document.addEventListener('click', (e) => { const b = e.target.closest?.('button'); if (b && !b.disabled) suona('tasto'); }, true);
  $('voce').value = telecronaca() ? 'accesa' : 'spenta'; $('voce').onchange = (e) => { cambiaTelecronaca(e.target.value === 'accesa'); if (!telecronaca()) $('avVoce').textContent = ''; };
  $('stato').onchange = (e) => /* solo in prova libera */ { st.stato = e.target.value; monta(pianta.mappa); };
  $('qualita').onchange = (e) => { st.qualita = e.target.value; st.scelta = true; applica(); misura(); };
  $('caso').onclick = () => { st.seme = 1 + Math.floor(Math.random() * 99999); monta(globalThis.HyperiumArene.generaArena(st.seme)); $('quale').textContent = T`Arena casuale, seme ${st.seme}`; };
  $('mercato').onclick = () => { st.seme = 1 + Math.floor(Math.random() * 99999); monta(globalThis.HyperiumArene.generaArena(100000 + st.seme)); $('quale').textContent = T`Mercato dei Canali, seme ${st.seme}`; };
  $('serata').onclick = () => { st.seme = 0; monta(dati.mappa); $('quale').textContent = T`Prima serata (tutorial)`; };
  const esulta = (c) => { uni.uSquadra.value.set(c); festa = 3; suona('boato', { ogni: 1 }); }; $('festaA').onclick = () => esulta(BLU); $('festaB').onclick = () => esulta(ROSSO);

  const tela = $('tela'), dita = new Map(); let pizzico = 0, destro = null, premuto = null;
  // un clic o un tocco: conta quanto ci si è allontanati dal punto premuto, non la strada fatta, così una mano che trema non diventa un trascinamento. Se è veloce si perdona di più
  const FERMO = { mouse: 14, dito: 12, svelto: 22, tempo: 250 };
  const premi = (e) => ({ x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t: e.timeStamp, lontano: 0, trascina: false });
  // muove il tasto o il dito premuto; quando diventa un trascinamento sposta la vista, senza perdere la strada già fatta
  function segui(d, e, fermo) {
    d.lontano = Math.max(d.lontano, Math.hypot(e.clientX - d.x0, e.clientY - d.y0)); if (!d.trascina && d.lontano > (e.timeStamp - d.t < FERMO.tempo ? FERMO.svelto : fermo)) d.trascina = true;
    if (d.trascina) { sposta(e.clientX - d.x, e.clientY - d.y); d.x = e.clientX; d.y = e.clientY; }
  }
  tela.oncontextmenu = (e) => e.preventDefault();
  tela.addEventListener('touchend', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false }); // dopo un tocco il browser manda anche un clic: se intanto il riquadro in basso si è alzato, premerebbe un pulsante comparso sotto il dito
  tela.onpointerleave = () => { mouse.su = false; };
  // il mouse è a parte dalle dita: un palmo sullo schermo non gli toglie il clic. Conta quali tasti sono giù adesso (buttons), perché con due tasti insieme il browser manda un solo pointerdown e un solo pointerup
  function topo(e) {
    mouse.usa = true;
    const via = e.type === 'pointercancel', sinistro = !via && (e.buttons & 5) > 0, giu = !via && (e.buttons & 2) > 0; if (e.type === 'pointerdown') tela.setPointerCapture(e.pointerId);
    if (!giu) destro = null; else if (destro === null) destro = e.clientX; else if (!premuto && Math.abs(e.clientX - destro) > 90) { gira(e.clientX > destro ? -1 : 1); destro = e.clientX; } // tasto destro: trascina per girare a scatti
    if (sinistro && !premuto) premuto = premi(e); else if (sinistro) segui(premuto, e, FERMO.mouse);
    else if (premuto) { const d = premuto; premuto = null; if (!via && !d.trascina) tocca(d.x0, d.y0, true); } // vale il punto premuto: è l'esagono che era illuminato
    if (e.type === 'pointermove' && !sinistro && !giu) { mouse.su = true; mouse.x = e.clientX; mouse.y = e.clientY; mouse.nuovo = true; } else mouse.su = false;
  }
  tela.onpointerdown = (e) => {
    if (e.pointerType === 'mouse') return topo(e); mouse.su = mouse.usa = false; if (e.button > 0) return; if (e.isPrimary) dita.clear(); // il primo dito che si appoggia: quelli rimasti segnati non ci sono più
    tela.setPointerCapture(e.pointerId); dita.set(e.pointerId, premi(e)); if (dita.size > 1) for (const d of dita.values()) d.trascina = true; pizzico = 0;
  };
  tela.onpointermove = (e) => {
    if (e.pointerType === 'mouse') return topo(e); const p = dita.get(e.pointerId); if (!p) return; if (dita.size === 1) return segui(p, e, FERMO.dito);
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; const [a, b] = [...dita.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pizzico) { ingrandisci(d / pizzico); vista.zoom = vista.zoomA; } pizzico = d; sposta(dx / 2, dy / 2);
  };
  const su = (e) => { if (e.pointerType === 'mouse') return topo(e); const d = dita.get(e.pointerId); if (!d) return; const solo = dita.size === 1; dita.delete(e.pointerId); pizzico = 0; if (solo && !d.trascina && e.type === 'pointerup') tocca(d.x0, d.y0); }; tela.onpointerup = su; tela.onpointercancel = su; tela.onlostpointercapture = (e) => { if (e.pointerType !== 'mouse') dita.delete(e.pointerId); };
  tela.addEventListener('wheel', (e) => { e.preventDefault(); const a = vista.zoomA; ingrandisci(Math.exp(-e.deltaY * (e.deltaMode ? 0.04 : 0.0014))); const f = 1 - a / vista.zoomA; sposta(-(e.clientX - largo() / 2) * f * vista.zoom / a, -(e.clientY - altoF() / 2) * f * vista.zoom / a); mouse.nuovo = true; }, { passive: false });
  const TASTI = { q: () => gira(1), e: () => gira(-1), '+': () => ingrandisci(1.3), '=': () => ingrandisci(1.3), '-': () => ingrandisci(1 / 1.3), 1: () => { vista.zoomA = 1; }, 2: () => { vista.zoomA = 2; }, 3: () => { vista.zoomA = 3; },
    c: () => $('centra').click(), r: () => pannello(), m: muto, n: () => altro(1), b: () => altro(-1), h: () => document.body.classList.toggle('pulito'), f: schermoIntero, escape: () => { pannello(false); document.body.classList.remove('pulito'); } };
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || /SELECT|TEXTAREA/.test(e.target.tagName) || e.target.type === 'text' || !$('rete').hidden || !$('stagione').hidden) return; const k = e.key.toLowerCase();
    if (/^arrow/.test(k) && e.target.tagName === 'INPUT') return; // le frecce muovono il cursore della regolazione
    if (/^(arrow(left|right|up|down)|[wasd])$/.test(k)) { premuti.add(k); e.preventDefault(); } else if (TASTI[k] && !e.repeat) { TASTI[k](); e.preventDefault(); }
  });
  addEventListener('keyup', (e) => premuti.delete(e.key.toLowerCase())); addEventListener('blur', () => premuti.clear());
  if (document.fullscreenEnabled) $('intero').onclick = schermoIntero; else $('intero').hidden = true;
  setInterval(() => { if ($('luciTelecamera').open && $('pannello').classList.contains('aperto')) $('fluido').textContent = fluidita(); }, 1000);
  setInterval(() => { $('zoom').textContent = virgola(vista.zoom.toFixed(1)) + '×'; }, 200);
}
// ---------- mouse e tastiera (PC) ----------
const mouse = { usa: false, su: false, nuovo: false, x: 0, y: 0, k: -2 }, premuti = new Set(); let segnoMouse;
function schermoIntero() { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); p?.catch(() => avviso(T`Schermo intero non permesso qui`)); }
const descrivi = (r, c) => { const t = pianta.tipi(r, c).map((k) => (G.BLOCCA[k] && !pianta.restaFissa(r, c) ? (k === 'vetrata' ? T`vetrata rotta` : T`macerie, 1 di movimento in più`) : nomeDi(k) + (G.RESISTENZA[k] ? T` (resistenza ${pianta.restaFissa(r, c)} su ${G.RESISTENZA[k]})` : ''))); const a = pianta.aggiunte.get(r * 16 + c); if (a) t.push(T`${{ siepe: T`siepe di neon`, guscio: T`guscio vuoto` }[a.tipo] || T`blocco di schiuma`} (resistenza ${pianta.resta(r, c)} su ${G.RESISTENZA[a.tipo]})`); return T`Riga ${r}, colonna ${c}: ${TERRENI[pianta.mappa.terreno[r][c]]}, livello ${pianta.livello(r, c)}${t.length ? ', ' + t.join(', ') : ''}`; };
function comandiPC(dt) {
  const t = (...l) => l.some((k) => premuti.has(k)) ? 1 : 0, dx = t('a', 'arrowleft') - t('d', 'arrowright'), dy = t('w', 'arrowup') - t('s', 'arrowdown'); if (dx || dy) { sposta(dx * 620 * dt, dy * 620 * dt); mouse.nuovo = true; }
  if (mouse.su && !mouse.nuovo && !(campione?.via.length) && mouse.fermo) return; // niente da ricalcolare
  const p = mouse.su ? cellaIn(mouse.x, mouse.y) : null, k = p ? p[0] * 16 + p[1] : -1, da = campione ? campione.r * 16 + campione.c : -1, chiave = `${k}/${da}/${campione?.via.length > 0}/${pianta.seme}/${pianta.stato}`;
  mouse.fermo = Math.abs(vista.zoomA - vista.zoom) + Math.abs(vista.xA - vista.x) + Math.abs(vista.zA - vista.z) < 0.01 && !vista.girando; mouse.nuovo = false;
  if (st.gioco) { gioco.punta(p, mouse.su ? pedinaIn(mouse.x, mouse.y) : null); return; }
  if (chiave === mouse.chiave) return; mouse.chiave = chiave;
  if (segnoMouse) { scena.remove(segnoMouse); segnoMouse.geometry.dispose(); segnoMouse.material.dispose(); segnoMouse = null; }
  if (!p) { $('sotto').textContent = ''; return; }
  const costo = pianta.bloccato(...p) ? undefined : pianta.percorsi(campione.r, campione.c).costo.get(k);
  segnoMouse = new THREE.Mesh(G.contorno(pianta, [p], 2, 5), M.materialeLuce(costo === undefined ? 0x8494ad : 0xffffff, 0.75)); segnoMouse.renderOrder = 2; scena.add(segnoMouse);
  $('sotto').textContent = descrivi(...p) + (costo === undefined ? T`. Non raggiungibile` : costo ? T`. Costo ${costo}` : '');
}
// il campione disegnato sotto il dito: riquadro stretto intorno alla figura, il più vicino a chi guarda
function pedinaIn(x, y) {
  let meglio = null; for (const k of pedine) { if (!k.s.gruppo.visible) continue; const [px, py] = proietta(k.pos.x, k.pos.y, k.pos.z), z = vista.zoom, h = k.info.altezza; if (Math.abs(x - px) < Math.max((k.info.mezzo || 17) * z, 14) && y < py + 8 * z && y > py - (h - 6) * z && (!meglio || py > meglio.py)) meglio = { k, py }; }
  return meglio?.k || null;
}
function cellaIn(x, y) {
  raggio.setFromCamera(new THREE.Vector2(x / largo() * 2 - 1, 1 - y / altoF() * 2), cam); raggio.far = Infinity;
  const h = raggio.intersectObjects([arena, ...opere.blocchi()], false)[0], k = h ? h.object.userData.cella ?? arena.geometry.celle[h.faceIndex] : -1; return k >= 0 ? [Math.floor(k / 16), k % 16] : null;
}
function tocca(x, y, mouse = false) {
  const p = cellaIn(x, y); if (st.gioco) return gioco.tocca(p, pedinaIn(x, y), mouse); if (!p) return; const [r, c] = p; avviso(`${descrivi(r, c)}. ${vai(r, c)}`);
}

traduciPagina(); $('gLingua').value = lingua; $('gLingua').onchange = (e) => cambiaLingua(e.target.value);
$('riprova').onclick = () => location.reload();
function inquadra(x, z) { vista.xA = THREE.MathUtils.clamp(x, -LIM, LIM); vista.zA = THREE.MathUtils.clamp(z, -LIM, LIM); }
const luci = {}; // evidenziazioni: nome -> mesh
function evidenzia(nome, celle, colore, { riga = 0.9, fondo = 0.16, spesso = 3, dentro = 3 } = {}) {
  for (const m of luci[nome] || []) { scena.remove(m); m.geometry.dispose(); m.material.dispose(); } luci[nome] = [];
  if (!celle?.length) return; const l = celle.map((k) => [Math.floor(k / 16), k % 16]);
  if (riga) luci[nome].push(new THREE.Mesh(G.contorno(pianta, l, spesso, dentro), M.materialeLuce(colore, riga))); if (fondo) luci[nome].push(new THREE.Mesh(G.riempimento(pianta, l, 3), M.materialeLuce(colore, fondo)));
  for (const m of luci[nome]) { m.renderOrder = 2; m.position.y = 0.3; scena.add(m); }
}
// di quanto è girata una copertura: solo muretti, vetrate e maxischermi seguono la linea della pianta
const giro = (r, c, tipo) => (tipo === 'muretto' || tipo === 'vetrata' || tipo === 'maxischermo' ? pianta.angolo({ r, c, tipo }) : 0);
// tratto di un colpo dentro una forma vista dall'alto, da 0 a 1, o null: ogni lato è [distanza del punto di partenza, quanto cambia fino all'arrivo, mezza misura]
function tratto(lati) {
  let t0 = 0, t1 = 1;
  for (const [q, v, m] of lati) { if (Math.abs(v) < 1e-6) { if (Math.abs(q) >= m) return null; continue; } const g = (-m - q) / v, h = (m - q) / v; t0 = Math.max(t0, Math.min(g, h)); t1 = Math.min(t1, Math.max(g, h)); }
  return t0 < t1 ? [t0, t1] : null;
}
const VERSI = [0, 1, 2].map((i) => [Math.cos(i * Math.PI / 3), Math.sin(i * Math.PI / 3)]); // i tre versi dei lati di un esagono
const ARCO_MASSIMO = 150;
// da dove esce un colpo che va da `petto` verso `a`: dalla punta dell'arma (24 pixel più avanti, o `canna` se è misurata). Con un riparo o un gradino proprio davanti all'arma parte dal corpo, così ha lo spazio per scavalcarlo
function uscita(petto, a, canna = null) {
  const d = a.clone().sub(petto).setY(0), l = d.length() || 1; d.divideScalar(l); const p = canna || petto.clone().addScaledVector(d, 24);
  for (let i = 0; i <= 40 && i < l - 60; i += 5) if (cima(p.x + d.x * i, p.z + d.z * i) > p.y - 3) return petto.clone(); return p;
}
// di quanto deve alzarsi un colpo da `da` ad `a` per scavalcare le coperture e gli spigoli che trova sulla linea: 0 se passa già
// conta la forma vera di esagoni e coperture, un po' più larga: il colpo dev'essere sopra la cima dove ci entra e dove ne esce
function arco(da, a) {
  const dx = a.x - da.x, dz = a.z - da.z, l2 = dx * dx + dz * dz; let alza = 0; if (l2 < 1) return 0;
  for (let r = 0; r < 16; r++) for (let c = 0; c < 16; c++) {
    const [x, z] = G.centro(r, c), ox = da.x - x, oz = da.z - z, f = -(ox * dx + oz * dz) / l2; if (Math.hypot(ox, oz) < 30 || Math.hypot(ox + dx * f, oz + dz * f) > 40) continue;
    const pav = pianta.y(r, c), meta = Math.hypot(x - a.x, z - a.z) < 30; if (meta && a.y < pav) continue; // l'esagono del bersaglio: conta solo il suo bordo, se sta più in alto
    const tipo = !meta && pianta.resta(r, c) > 0 ? pianta.copertura(r, c) : null, [w, h, p] = G.INGOMBRO[tipo] || [0, 0, 0], sopra = [[pav, tratto(VERSI.map(([u, v]) => [ox * u + oz * v, dx * u + dz * v, 33]))]];
    if (h) { const an = giro(r, c, tipo), co = Math.cos(an), si = Math.sin(an); sopra.push([pav + h, tratto([[ox * co - oz * si, dx * co - dz * si, w / 2 + 3], [ox * si + oz * co, dx * si + dz * co, p / 2 + 3]])]); }
    for (const [cima, t] of sopra) for (const g of t || []) if (g > 0.02 && g < 0.98) alza = Math.max(alza, (cima + 5 - da.y - (a.y - da.y) * g) / curva(g, Math.sqrt(l2)));
  } return Math.min(alza, ARCO_MASSIMO);
}
// il punto della copertura in k dove si ferma un colpo che arriva da `da`: sulla faccia da quella parte, a 7 decimi dell'altezza
function facciata(k, da) {
  const r = Math.floor(k / 16), c = k % 16, tipo = pianta.copertura(r, c), [x, z] = G.centro(r, c), [w, h, p] = G.INGOMBRO[tipo], dx = da.x - x, dz = da.z - z, l = Math.hypot(dx, dz) || 1;
  const ang = giro(r, c, tipo), u = Math.abs(dx * Math.cos(ang) - dz * Math.sin(ang)) / l, v = Math.abs(dx * Math.sin(ang) + dz * Math.cos(ang)) / l, fuori = Math.min(w / 2 / (u || 1e-6), p / 2 / (v || 1e-6)) + 3;
  return v3(x + dx / l * fuori, pianta.y(r, c) + (h ? h * 0.7 : -10), z + dz / l * fuori);
}
// quello che la partita può usare
const motore = { $, st, vista, COLORI: { A: BLU, B: ROSSO }, get pianta() { return pianta; }, get serata() { return dati.mappa; }, get campioni() { return elencoCampioni; }, get pedine() { return pedine; }, foto: (id) => M.dato(`dati/ritratti/${id}.png`),
  scossa, lampo, spegniNodi, mettiBandiera, daBandiera: (n) => dovEBandiera(bandiere[n]).clone(), monta: (m) => { st.stato = 'intatte'; $('stato').value = 'intatte'; monta(m); }, creaPedina, togliPedina, mostraPedina, anima, canna, spingi, volta, rovina, incrina, consegna, buio: (si) => { buioMeta = si ? 1 : 0; velo(!!si); }, centro: (k) => { const r = Math.floor(k / 16), c = k % 16, [x, z] = G.centro(r, c); return v3(x, pianta.y(r, c), z); }, get fx() { return fx; }, arco, uscita, ARCO_MASSIMO, facciata, posa, percorri, salta, vola, sincronizza: (p) => { if (opere.aggiorna(p)) { assesta(); pedine.forEach((k) => { k.lucePos = null; }); render.shadowMap.needsUpdate = true; } }, haAbilita: (k) => !!k.info.abilita, get opere() { return opere; }, evidenzia, coloraZona, inquadra, voce, zitto, gira: (az) => { vista.azA = az; vista.girando = 1; }, avviso, descrivi, proietta, velocita: 1,
  primoPiano: (k) => { campione = k; }, esulta: (sq) => { uni.uSquadra.value.set(sq === 'A' ? BLU : ROSSO); festa = 3; },
  async provaLibera() { st.gioco = false; pedine.slice().forEach(togliPedina); campione = null; monta(dati.mappa); await cambiaCampione(st.campione); mettiCampione(); } };

avvia().catch((e) => { if (e.message === 'senza3D') { $('carica').remove(); $('guida').hidden = false; return; } console.error(e); $('errore').textContent = T`La prova non si avvia su questo dispositivo. ` + e.message; });
