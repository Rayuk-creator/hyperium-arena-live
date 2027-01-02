// Effetti di combattimento: scintille e schegge (quadratini di pixel), colpi a distanza, linea di mira.
import * as THREE from 'three';
import * as M from './materiali.js';
import { LENTE, lente as disegnaLente, stella } from './lente.js';
const v3 = (x, y, z) => new THREE.Vector3(x, y, z), QUANTE = 420;
// come viaggia il colpo di ogni campione a distanza: raggio (linea), getto (spruzzo continuo), seme (a parabola)
const COLPI = {
  riavvolgitore: { tipo: 'raggio', colore: 0xfff1cf, spesso: 2, va: 0.05, resta: 0.12 }, 'vedova-di-seta': { tipo: 'raggio', colore: 0xf2f4ff, spesso: 1.2, va: 0.16, resta: 0.34 },
  'serra-viva': { tipo: 'seme', colore: 0x9fe6ff, va: 0.34 }, 'lanterna-palude': { tipo: 'getto', colore: 0x7dffc4, va: 0.26 }, 'campana-di-schiuma': { tipo: 'getto', colore: 0xd3f1ff, va: 0.24 },
  acuto: { tipo: 'raggio', colore: 0xdfe9f5, spesso: 3.4, va: 0.14, resta: 0.34 }, // il taglio di suono di Leander
  'occhio-cremisi': { tipo: 'raggio', colore: 0xffffff, spesso: 2, va: 0.045, resta: 0.3, alone: [0xff6a78, 7, 0.42] }, // la luce di Ysolde: bianca, con un alone cremisi (colore, spessore, forza)
};
export const IMPATTO = { mastodonte: [0xfff3b8, 0xffffff], 'lupo-rovente': [0xffa24a, 0xffd9a0], riavvolgitore: [0xfff1cf, 0xffffff], 'vedova-di-seta': [0xffffff, 0xcfd6ff], 'serra-viva': [0x9fe6ff, 0xffffff], 'lanterna-palude': [0x7dffc4, 0xd8ffee], 'campana-di-schiuma': [0xd3f1ff, 0xffffff], controcorrente: [0xffffff, 0xffc9c4], crisalide: [0xe8f1fa, 0xa9bccb], cicala: [0xffffff, 0xc9d6e4], 'scia-dolce': [0xffa9cb, 0xfff3e6, 0xffffff], 'occhio-cremisi': [0xffffff, 0xffb3b8, 0xc93a48], 'colosso-innestato': [0xffffff, 0x9ff0ff, 0x4fb4d8], 'valzer-corazzato': [0xf4f2e4, 0x5cb8b0, 0xffffff] };
export const VIS = [0xffe27a, 0xfff6cf];
export const SCHEGGE = { vetrata: [0x3ee0d0, 0xbdfdf6, 0xffffff], cassa: [0xb9c2d0, 0x3a4152, 0x7d879a], distributore: [0xf0f4fa, 0x46506a, 0xb9c2d0], muretto: [0x6b7488, 0x434b5e, 0x9aa3b5], siepe: [0x2f7d5e, 0x1f5c4c, 0x9fe6ff], schiuma: [0xffffff, 0xd3e8f3, 0xa9c9dc], guscio: [0x7f9c74, 0xc6d8b8, 0x3f5a4a] };

// forma dei colpi che scavalcano un ostacolo: salgono subito, restano alti, scendono sul bersaglio. f da 0 a 1
// l: quanto è lungo il colpo visto dall'alto. Più è lungo, più sale e scende in fretta ai due capi, così anche da lontano passa sopra a quello che sta proprio davanti al bersaglio
export const curva = (f, l = 0) => 1 - Math.abs(2 * f - 1) ** Math.max(4, l / 60);
const inPiano = (da, a) => Math.hypot(a.x - da.x, a.z - da.z), lungo = (da, a, alza, f) => { const p = da.clone().lerp(a, f); p.y += alza * curva(f, inPiano(da, a)); return p; };
// il raggio è fatto di pezzi dritti: di più se è lungo, e più corti ai due capi, dove l'arco piega
export const pezziRaggio = (da, a, alza) => (alza ? Math.max(14, Math.ceil(inPiano(da, a) / 36)) : 1), nodo = (x) => 0.5 - 0.5 * Math.cos(Math.PI * x);

export function creaEffetti(scena) {
  const pezzi = [], linee = [], semi = [], m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide }), QUANTE), t = new THREE.Matrix4(), scala = v3(1, 1, 1), col = new THREE.Color();
  m.setColorAt(0, col); m.count = 0; m.frustumCulled = false; m.renderOrder = 6; scena.add(m);
  const pezzo = (p, v, vita, lato, colore, peso = 260) => { if (pezzi.length >= QUANTE) pezzi.shift(); pezzi.push({ p, v, vita, tutta: vita, lato, colore, peso }); };
  function scintille(p, colori, n = 14, forza = 90, lato = 3, peso = 260) {
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, f = forza * (0.35 + Math.random() * 0.65); pezzo(p.clone().add(v3((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8)), v3(Math.cos(a) * f, f * (0.3 + Math.random()), Math.sin(a) * f), 0.3 + Math.random() * 0.35, lato * (0.7 + Math.random() * 0.8), colori[i % colori.length], peso); }
  }
  const sbuffo = (p, colore) => pezzo(p, v3(0, 16, 0), 1.1, 5, colore, 0); // vapore che sale piano
  const scia = (p, colore) => { for (let i = 0; i < 2; i++) pezzo(p.clone().add(v3((Math.random() - 0.5) * 16, 10 + Math.random() * 46, (Math.random() - 0.5) * 16)), v3(0, 4, 0), 0.35, 4, i ? colore : 0xffffff, 0); };
  // anello di scintille che si allarga a terra
  const onda = (p, colori, n = 26, forza = 120) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; pezzo(p.clone(), v3(Math.cos(a) * forza, 8, Math.sin(a) * forza), 0.4, 4, colori[i % colori.length], 0); } };
  const PEZZO = new THREE.BoxGeometry(1, 1, 1); // uno per tutti: raggi e linea di mira ne usano decine, e la mira si rifà a ogni esagono indicato
  const barra = (colore, spesso, extra = {}) => { const b = new THREE.Mesh(PEZZO, new THREE.MeshBasicMaterial({ color: colore, transparent: true, depthWrite: false, ...extra })); b.userData.spesso = spesso; b.renderOrder = 6; scena.add(b); return b; };
  function stendi(b, da, a) { const l = da.distanceTo(a); b.position.copy(da).lerp(a, 0.5); b.lookAt(a); b.scale.set(b.userData.spesso, b.userData.spesso, Math.max(0.1, l)); }
  const via = (b) => { scena.remove(b); b.material.dispose(); };
  // il colpo parte da `da` e arriva in `a`: la promessa si chiude all'impatto. alza: di quanto si alza per scavalcare gli ostacoli
  function colpo(id, da, a, alza = 0) {
    const c = COLPI[id]; if (!c) return Promise.resolve();
    return new Promise((arriva) => { if (c.tipo === 'raggio') { const l = Array.from({ length: pezziRaggio(da, a, alza) }, () => { const b = barra(c.colore, c.spesso); b.material.color.multiplyScalar(1.6); return b; }); linee.push({ l, da, a, alza, c, t: 0, arriva }); if (c.alone) linee.push({ l: l.map(() => { const b = barra(c.alone[0], c.alone[1], { blending: THREE.AdditiveBlending, opacity: c.alone[2] }); b.userData.forza = c.alone[2]; return b; }), da, a, alza, c, t: 0 }); } else semi.push({ da, a, alza, c, t: 0, arriva }); });
  }
  // effetti a tempo: ognuno è una mesh con la sua durata e una funzione che la muove, f da 0 a 1
  const tempi = [], ESAGONO = new THREE.RingGeometry(0.84, 1, 6, 1, Math.PI / 6).rotateX(-Math.PI / 2);
  const aTempo = (mesh, d, muovi, { t = 0, geo = false } = {}) => { mesh.visible = false; mesh.renderOrder = 6; scena.add(mesh); tempi.push({ mesh, d, muovi, t: -t, geo }); };
  // esagono di luce a terra che si allarga (da < a) o si stringe (da > a)
  function anello(p, colore, { da = 12, a = 90, d = 0.5, t = 0, forza = 0.95 } = {}) { const x = new THREE.Mesh(ESAGONO, M.materialeLuce(colore, forza, { blending: THREE.AdditiveBlending })); x.position.copy(p).setY(p.y + 3); aTempo(x, d, (f) => { const e = 1 - (1 - f) ** 2.4; x.scale.setScalar(Math.max(0.1, da + (a - da) * e)); x.material.opacity = forza * (a > da ? 1 - f : Math.min(1, f * 4) * (1 - f * f)); }, { t }); }
  function fascio(p, colore, { largo = 60, alto = 170, d = 0.8, t = 0, forza = 0.9 } = {}) { const x = new THREE.Mesh(new THREE.PlaneGeometry(largo, alto).translate(0, alto / 2, 0), M.materialeFascio(colore, largo, alto)); x.position.copy(p); aTempo(x, d, (f, cam) => { const e = cam.matrixWorld.elements; x.rotation.y = Math.atan2(e[8], e[10]); x.scale.set(1 - f * 0.45, Math.min(1, f * 6), 1); x.material.uniforms.forza.value = forza * Math.min(1, f * 8) * (1 - f) ** 1.2; }, { t, geo: true }); }
  function falce(p, colore, { lato = 130, d = 0.34, specchia = false, gira = 0 } = {}) { const x = new THREE.Mesh(new THREE.PlaneGeometry(lato, lato), M.materialeFalce(colore)); x.position.copy(p); aTempo(x, d, (f, cam) => { x.quaternion.copy(cam.quaternion); x.rotateZ(gira); x.scale.x = specchia ? -1 : 1; x.material.uniforms.giro.value = f; }, { geo: true }); }
  // petali, fiocchi o gocce: salgono piano e ricadono ondeggiando
  function pioggia(p, colori, n = 14, { largo = 28, su = 60, peso = 70, lato = 4, vita = 1.1 } = {}) { for (let i = 0; i < n; i++) pezzo(p.clone().add(v3((Math.random() - 0.5) * largo * 2, Math.random() * 6, (Math.random() - 0.5) * largo * 2)), v3((Math.random() - 0.5) * 34, su * (0.6 + Math.random() * 0.7), (Math.random() - 0.5) * 34), vita * (0.7 + Math.random() * 0.5), lato * (0.7 + Math.random() * 0.6), colori[i % colori.length], peso); }
  // lampo a stella, a pixel: la canna che spara, la lente attraversata
  const tStella = stella(); function bagliore(p, lato = 34, d = 0.16) { const x = new THREE.Mesh(new THREE.PlaneGeometry(lato, lato), new THREE.MeshBasicMaterial({ map: tStella, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending })); x.position.copy(p); aTempo(x, d, (f, cam) => { x.quaternion.copy(cam.quaternion); x.scale.setScalar(0.6 + 0.6 * f); x.material.opacity = 1 - f * f; }, { geo: true }); }
  // la lente sospesa della Rifrazione: resta finché non la si toglie
  const lenti = [], tLente = disegnaLente(); function lente(p) {
    const x = new THREE.Mesh(new THREE.PlaneGeometry(LENTE, LENTE), new THREE.MeshBasicMaterial({ map: tLente, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })), l = { x, p: p.clone(), t: 0, via: -1 }; x.position.copy(p); x.renderOrder = 5; scena.add(x); lenti.push(l);
    return { togli: () => { if (l.via < 0) l.via = l.t; }, subito: () => { l.via = -9; } };
  }
  function passoLenti(dt, cam) { for (let i = lenti.length - 1; i >= 0; i--) { const l = lenti[i]; l.t += dt; const fuori = l.via === -1 ? 0 : (l.t - l.via) / 0.25; if (fuori >= 1) { scena.remove(l.x); l.x.geometry.dispose(); l.x.material.dispose(); lenti.splice(i, 1); continue; } l.x.quaternion.copy(cam.quaternion); l.x.position.copy(l.p).setY(l.p.y + Math.sin(l.t * 2.6) * 1.5); const s = Math.min(1, l.t * 5) * (1 - fuori); l.x.scale.set(Math.max(0.02, s), Math.max(0.02, s), 1); } }
  let mira = [];
  // piega: { p, alza } il punto in cui il raggio della Rifrazione cambia strada, e di quanto si alza nel secondo tratto
  function linea(da, a, colore, alza = 0, piega = null) { mira.forEach(via); mira = []; if (!da) return; if (piega) { tratteggia(da, piega.p, colore, alza); tratteggia(piega.p, a, colore, piega.alza); } else tratteggia(da, a, colore, alza); }
  function tratteggia(da, a, colore, alza) { const n = Math.max(2, Math.round(da.distanceTo(a) / 14)); for (let i = 0; i < n; i++) { const b = barra(colore, 1.8, { depthTest: false, opacity: 0.85 }); stendi(b, lungo(da, a, alza, (i + 0.2) / n), lungo(da, a, alza, (i + 0.75) / n)); mira.push(b); } }
  function passo(dt, cam) {
    passoLenti(dt, cam);
    for (let i = linee.length - 1; i >= 0; i--) { const l = linee[i]; l.t += dt; const f = Math.min(1, l.t / l.c.va); l.l.forEach((b, i) => { const n = l.l.length, x = nodo(i / n), y = Math.min(f, nodo((i + 1) / n)); b.visible = y > x; if (b.visible) stendi(b, lungo(l.da, l.a, l.alza, x), lungo(l.da, l.a, l.alza, y)); }); if (f === 1 && l.arriva) { l.arriva(); l.arriva = null; } const r = (l.t - l.c.va) / l.c.resta; if (r > 0) l.l.forEach((b) => { b.material.opacity = Math.max(0, 1 - r) * (b.userData.forza || 1); }); if (r >= 1) { l.l.forEach(via); linee.splice(i, 1); } }
    for (let i = semi.length - 1; i >= 0; i--) {
      const s = semi[i]; s.t += dt; const f = Math.min(1, s.t / s.c.va), p = s.da.clone().lerp(s.a, f), dir = s.a.clone().sub(s.da);
      if (s.c.tipo === 'seme') { p.y += Math.max(Math.sin(f * Math.PI) * 26, s.alza * curva(f, inPiano(s.da, s.a))); pezzo(p, v3(0, 0, 0), 0.05, 7, 0xffffff, 0); pezzo(p.clone(), v3(0, 6, 0), 0.22, 4, s.c.colore, 0); }
      else if (s.alza) for (let n = 0; n < 4; n++) { const o = v3((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 12); pezzo(s.da.clone(), v3(0, 0, 0), s.c.va, 3 + Math.random() * 3, n ? s.c.colore : 0xffffff, 0); pezzi.at(-1).lungo = (g) => lungo(s.da, s.a, s.alza, g).addScaledVector(o, g); }
      else for (let n = 0; n < 4; n++) pezzo(s.da.clone(), dir.clone().divideScalar(s.c.va).add(v3((Math.random() - 0.5) * 34, (Math.random() - 0.5) * 34 + 12, (Math.random() - 0.5) * 34)), s.c.va, 3 + Math.random() * 3, n ? s.c.colore : 0xffffff, 90);
      if (f === 1) { s.arriva(); semi.splice(i, 1); }
    }
    for (let i = tempi.length - 1; i >= 0; i--) { const x = tempi[i]; x.t += dt; if (x.t < 0) continue; const f = x.t / x.d; if (f >= 1) { scena.remove(x.mesh); if (x.geo) x.mesh.geometry.dispose(); x.mesh.material.dispose(); tempi.splice(i, 1); continue; } x.mesh.visible = true; x.muovi(f, cam); }
    for (let i = pezzi.length - 1; i >= 0; i--) { const p = pezzi[i]; p.vita -= dt; if (p.vita <= 0) { pezzi.splice(i, 1); continue; } if (p.lungo) { p.p.copy(p.lungo(1 - p.vita / p.tutta)); continue; } p.v.y -= p.peso * dt; p.p.addScaledVector(p.v, dt); }
    m.count = pezzi.length; if (!pezzi.length) return;
    pezzi.forEach((p, i) => { const l = p.lato * Math.min(1, p.vita / p.tutta * 2); scala.set(l, l, 1); t.compose(p.p, cam.quaternion, scala); m.setMatrixAt(i, t); m.setColorAt(i, col.set(p.colore)); }); m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true;
  }
  return { passo, scintille, sbuffo, scia, onda, anello, fascio, falce, pioggia, bagliore, lente, colpo, linea, spegni: () => linea(null) };
}
