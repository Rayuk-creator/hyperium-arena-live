// Texture e materiali: pixel nitidi a qualunque zoom, luci, ologrammi, schermi.
import * as THREE from 'three';

// Nella versione in un solo file i dati sono già dentro la pagina (globalThis.DATI)
export const dato = (url) => globalThis.DATI?.[url] ?? url;
export const immagine = (url) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Immagine non caricata: ' + url)); i.src = dato(url); });
export function pixel(img, x = 0, y = 0, w = img.width, h = img.height) {
  const t = document.createElement('canvas'); t.width = w; t.height = h;
  const g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(img, -x, -y); return g.getImageData(0, 0, w, h);
}
// Pixel nitidi con il bordo ammorbidito di un solo pixel dello schermo: niente tremolio quando la vista si muove
const NITIDO = /* glsl */`
vec2 nitido(vec2 uv, vec2 mis){ vec2 p=uv*mis, s=floor(p+.5), d=max(fwidth(p),vec2(1e-5)); return (s+clamp((p-s)/d,-.5,.5))/mis; }
`;

export function textureArena(img, dati) {
  const [w, h] = dati.cella, n = dati.strati, tutto = pixel(img).data, W = img.width, out = new Uint8Array(w * h * 4 * n);
  for (let s = 0; s < n; s++) {
    const x0 = (s % dati.colonne) * w, y0 = Math.floor(s / dati.colonne) * h;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const a = ((y0 + y) * W + x0 + x) * 4, b = (s * w * h + y * w + x) * 4, r = tutto[a], g = tutto[a + 1], bl = tutto[a + 2];
      out[b] = r; out[b + 1] = g; out[b + 2] = bl;
      out[b + 3] = g > r * 1.5 && bl > r * 1.4 && g > 80 ? 255 : 0; // maschera dei pixel ciano accesi
    }
  }
  const t = new THREE.DataArrayTexture(out, w, h, n);
  t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true; t.grezzi = out;
  return t;
}

// Acqua dei canali: onde che si deformano a vicenda, increspature chiare, luci della città che si allungano verso chi guarda, schiuma lungo le rive.
// I toni vanno a gradini con un retino, così resta pixel art. p: punto del mondo; b: 0 al centro dell'esagono, 1 sul bordo (0 fuori dal campo); riva: 1 se da quel lato c'è terra
const ACQUA = /* glsl */`
float semeA(vec2 p){ p=fract(p*vec2(.1031,.1137)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(semeA(i),semeA(i+vec2(1.,0.)),f.x),mix(semeA(i+vec2(0.,1.)),semeA(i+1.),f.x),f.y); }
vec3 acqua(vec2 p, float b, float riva){
  float lontano=smoothstep(1.1,3.2,fwidth(p.x)+fwidth(p.y)); vec2 q=floor(p)+4096.; float t=floor(uTempo*10.)/10.;
  vec2 v=vec2(sin(uAz),cos(uAz)), g=vec2(dot(q,vec2(v.y,-v.x)),dot(q,v)); // g: di traverso e in profondità, per chi guarda
  float n1=vn(q*.017+vec2(t*.11,t*.05)), n2=vn(q*.041+vec2(-t*.13,t*.10)+n1*1.6);
  float cr=1.-abs(2.*vn(g*vec2(.050,.105)+vec2(t*.16,t*.22)+n2*1.5)-1.), cs=uFine>.5?1.-abs(2.*vn(g*vec2(.071,.150)-vec2(t*.20,-t*.13)+n1*1.9+7.)-1.):n2; // in qualità Bassa uno strato in meno e niente luci specchiate
  float h=n1*.42+n2*.30+cr*cs*.42; float ret=mod(q.x+q.y*2.,4.)/4.-.375; // retino 4 x 2
  h=floor(h*7.+ret*(1.-lontano)*.9)/7.;
  vec3 c=mix(vec3(.0016,.0125,.0200),vec3(.0062,.0440,.0600),smoothstep(.12,.58,h)); c=mix(c,vec3(.0170,.0950,.1150),smoothstep(.55,.95,h));
  c+=vec3(.10,.27,.28)*step(.90,cr)*step(.62,cs)*mix(1.,.16,lontano)*(.4+n2); // cresta che prende luce
  if(uFine>.5){ float col=semeA(vec2(floor((g.x+(vn(vec2(g.x*.03,g.y*.13+t*.7))-.5)*15.)/6.),floor(g.y/210.)+3.)), lungo=fract(g.y/210.); // luci della città specchiate, spezzate dalle onde
  c+=mix(vec3(.05,.30,.29),vec3(.20,.27,.30),step(.965,col))*step(.90,col)*smoothstep(0.,.3,lungo)*smoothstep(1.,.5,lungo)*smoothstep(.42,.72,vn(vec2(g.x*.10+n2*3.,g.y*.27+t*.9)))*mix(.34,.2,lontano); }
  if(riva>.5){ float s=b+(n2-.5)*.13+sin(t*1.4+n1*9.)*.022; c=mix(c,c*.45,smoothstep(.62,.9,b)*.75); c=mix(c,vec3(.20,.36,.37),step(.955,s)*.75); c=mix(c,vec3(.05,.16,.17),step(.89,s)*step(s,.915)*.6); } // ombra della sponda, schiuma
  else c=mix(c,c+vec3(.024,.078,.084),step(.95,b)); // filo dell'esagono, per contare i passi
  float d=length(p*vec2(1.,1.15)); return mix(c,vec3(.0018,.0030,.0070),smoothstep(560.,1500.,d)); }
`;

export function materialeArena(tex, uni) {
  const m = new THREE.MeshLambertMaterial();
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni, { uTex: { value: tex } });
    s.vertexShader = 'attribute vec3 aUv; attribute vec3 aDati; varying vec3 vUvS; flat varying vec3 vDati;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvUvS=aUv; vDati=aDati;');
    s.fragmentShader = 'precision highp sampler2DArray; uniform sampler2DArray uTex; uniform float uFattori[6]; uniform float uLed, uInsegna, uTempo, uAz, uFine; varying vec3 vUvS; flat varying vec3 vDati; float gLed;\n' + NITIDO + ACQUA + s.fragmentShader
      .replace('#include <map_fragment>', /* glsl */`
        vec4 tx = textureGrad(uTex, vec3(nitido(vUvS.xy, vec2(64.,96.)), floor(vUvS.z+.5)), dFdx(vUvS.xy), dFdy(vUvS.xy));
        gLed = tx.a;
        // il fattore del livello non tocca i LED ciano
        if (vDati.x > 5.5) { gLed = 0.; diffuseColor.rgb = acqua(vUvS.xy * vec2(64.,96.), vUvS.z, vDati.z) * vDati.y; }
        else { float fat = mix(uFattori[int(vDati.x+.5)], 1., gLed);
        diffuseColor.rgb = tx.rgb * pow(fat, 2.2) * vDati.y; }`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += tx.rgb * gLed * vDati.y * (vDati.z > 5. ? uInsegna * vDati.z * .17 : vDati.z * uLed);');
  };
  return m;
}

const VERT = 'varying vec2 vUv; varying vec3 vMondo; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vMondo=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }';
// Cartello: disegnato dritto e a proporzioni vere sullo schermo in ogni punto dell'inquadratura,
// ma con la profondità di un cartello verticale, così passa davanti e dietro agli oggetti nel punto giusto
const VERT_SPRITE = `varying vec2 vUv; varying vec3 vMondo; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vMondo=w.xyz;
  vec3 su=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]), p=modelMatrix[3].xyz+modelMatrix[0].xyz*position.x+su*position.y;
  vec4 v=projectionMatrix*viewMatrix*w; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); gl_Position.z=v.z/v.w*gl_Position.w; }`;
const FINE = '\n#include <colorspace_fragment>\n';
const base = (o) => new THREE.ShaderMaterial({ vertexShader: VERT, ...o });
export function textura(img) {
  const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t;
}

// Sprite: colore del disegno per la luce del punto in cui sta; contorni netti
export const materialeSprite = (tex, w, h, extra = {}) => base({ vertexShader: VERT_SPRITE,
  uniforms: { map: { value: tex }, mis: { value: new THREE.Vector2(w, h) }, luce: { value: new THREE.Color(1, 1, 1) }, lampo: { value: new THREE.Vector4(1, 1, 1, 0) } }, // lampo: colore e forza del lampo quando il campione viene colpito, curato o si carica di Vis
  fragmentShader: `uniform sampler2D map; uniform vec2 mis; uniform vec3 luce; uniform vec4 lampo; varying vec2 vUv; ${NITIDO}
    void main(){ vec4 c=texture2D(map,nitido(vUv,mis)); if(c.a<.5) discard; gl_FragColor=vec4(mix(c.rgb/c.a*luce,lampo.rgb,lampo.a),1.); ${FINE} }`, side: THREE.DoubleSide, ...extra });
// Copia del campione che resta indietro e svanisce, a righe
export const materialeFantasma = (tex, w, h, colore) => base({ vertexShader: VERT_SPRITE,
  uniforms: { map: { value: tex }, mis: { value: new THREE.Vector2(w, h) }, colore: { value: new THREE.Color(colore) }, forza: { value: 0.6 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  fragmentShader: `uniform sampler2D map; uniform vec2 mis; uniform vec3 colore; uniform float forza; varying vec2 vUv;
    void main(){ vec2 p=floor(vUv*mis); vec4 c=texture2D(map,(p+.5)/mis); if(c.a<.5) discard; float l=dot(c.rgb,vec3(.3,.6,.1)); gl_FragColor=vec4(colore*(.45+l),forza*(mod(p.y,2.)<.5?.55:1.)); ${FINE} }` });
// Colonna di luce, a gradini di pixel: piena in basso, svanisce in alto e ai lati. forza da 0 a 1
export const materialeFascio = (colore, largo, alto) => base({ uniforms: { colore: { value: new THREE.Color(colore) }, forza: { value: 0 }, mis: { value: new THREE.Vector2(largo / 3, alto / 3) } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  fragmentShader: `uniform vec3 colore; uniform float forza; uniform vec2 mis; varying vec2 vUv;
    void main(){ vec2 p=(floor(vUv*mis)+.5)/mis; float x=clamp(1.-abs(p.x-.5)*2.,.001,1.), r=step(.35,fract(sin(floor(p.x*mis.x)*91.7)*437.5)); float a=floor(pow(x,1.3)*clamp(1.-p.y,0.,1.)*(.6+.4*r)*6.+.5)/6.; gl_FragColor=vec4(mix(colore,vec3(1.),x*x*.45),a*forza); ${FINE} }` });
// Falce del fendente: un arco che si apre e si consuma, a pixel. giro da 0 a 1
export const materialeFalce = (colore) => base({ uniforms: { colore: { value: new THREE.Color(colore) }, giro: { value: 0 } }, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide,
  fragmentShader: `uniform vec3 colore; uniform float giro; varying vec2 vUv;
    void main(){ vec2 p=(floor(vUv*44.)+.5)/44.*2.-1.; float r=length(p), a=(atan(p.y,p.x)+2.6)/5.2; float testa=min(1.,giro*2.2), coda=max(0.,giro*2.2-1.05); if(a<coda||a>testa) discard;
      float w=.34*sin(3.1416*clamp((a-coda)/max(.01,testa-coda),0.,1.)); float d=abs(r-.76); if(d>w*.5) discard; float c=1.-d/(w*.5); gl_FragColor=vec4(c>.55?vec3(1.):c>.25?mix(colore,vec3(1.),.45):colore,1.); ${FINE} }` });
// Sagoma del campione dietro un ostacolo
export const materialeSagoma = (tex, w, h, colore) => base({ vertexShader: VERT_SPRITE,
  uniforms: { map: { value: tex }, mis: { value: new THREE.Vector2(w, h) }, colore: { value: new THREE.Color(colore) } }, transparent: true, depthWrite: false, depthFunc: THREE.GreaterDepth, side: THREE.DoubleSide,
  fragmentShader: `uniform sampler2D map; uniform vec2 mis; uniform vec3 colore; varying vec2 vUv; ${NITIDO}
    void main(){ if(texture2D(map,nitido(vUv,mis)).a<.5) discard; gl_FragColor=vec4(colore,.42); ${FINE} }` });

// Doppione olografico: lo sprite in ciano chiaro, a righe, con un tremolio a scatti
export const materialeOlogramma = (tex, w, h, uni) => base({ vertexShader: VERT_SPRITE,
  uniforms: { map: { value: tex }, mis: { value: new THREE.Vector2(w, h) }, ...uni }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  fragmentShader: `uniform sampler2D map; uniform vec2 mis; uniform float uTempo; varying vec2 vUv;
    void main(){ vec2 p=floor(vUv*mis); float f=floor(uTempo*9.); p.x+=step(.86,fract(sin(floor(p.y/5.)*12.9+f*7.1)*437.5))*(mod(f,2.)*4.-2.);
      vec4 c=texture2D(map,(p+.5)/mis); if(c.a<.5) discard; float l=dot(c.rgb,vec3(.3,.6,.1));
      gl_FragColor=vec4(mix(c.rgb,vec3(.35,1.,.95)*(l*1.5+.12),.62)*1.15,(mod(p.y,2.)<.5?.5:.82)*(.92+.08*sin(uTempo*31.))); ${FINE} }` });

// Vetrata: la trasparenza viene dalla luminosità del disegno, la cornice resta piena
export function texturaVetrata(img) {
  const d = pixel(img), w = d.width, h = d.height;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, l = 0.299 * d.data[i] + 0.587 * d.data[i + 1] + 0.114 * d.data[i + 2];
    if (x < 3 || y < 3 || x >= w - 3 || y >= h - 3) continue;
    d.data[i + 3] = 255 * Math.min(1, 0.27 + Math.max(0, l - 32) / 100 * 0.61);
  }
  const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(d, 0, 0);
  const t = textura(c); t.magFilter = t.minFilter = THREE.NearestFilter; return t;
}
export const materialeVetrata = (tex, uni) => base({
  uniforms: { map: { value: tex }, ...uni }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  fragmentShader: `uniform sampler2D map; uniform float uTempo; varying vec2 vUv; varying vec3 vMondo;
    void main(){ vec4 c=texture2D(map,vUv); float cornice=step(.99,c.a); float y=floor(vUv.y*48.);
      float riga=step(abs(y-mod(floor(uTempo*9.)+floor(vMondo.x*.02)*17.,96.)),1.); // riga di disturbo che scende a scatti
      float ret=mix(.86,1.,mod(y,2.)); vec3 k=c.rgb*mix(1.45*ret+riga*.8,1.,cornice);
      gl_FragColor=vec4(k,mix(min(1.,c.a*ret+riga*.12),1.,cornice)); ${FINE} }` });

// Pubblico delle tribune: ologramma con righe, sfarfallio e salti; prende il colore della squadra che segna
export const materialePubblico = (tex, fila, uni) => base({ vertexShader: VERT_SPRITE,
  uniforms: { map: { value: tex }, fila: { value: fila }, ...uni }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  fragmentShader: `uniform sampler2D map; uniform float uTempo, fila, uFesta, uVelo; uniform vec3 uSquadra; varying vec2 vUv; varying vec3 vMondo;
    void main(){ vec2 p=floor(vec2(vUv.x,1.-vUv.y)*96.); float f=floor(uTempo*(4.+uFesta*5.))+fila*3.;
      float salto=floor(mod(f*.37+fila*.4,1.)*(1.+uFesta*2.)); if(fila>2.5){ if(p.y>63.) discard; p.y=min(p.y+salto,63.); } else p.y+=salto;
      vec4 c=texture2D(map,vec2((p.x+.5)/96.,1.-(p.y+.5)/96.)); if(c.a<.5) discard;
      float l=dot(c.rgb,vec3(.3,.6,.1)); vec3 k=mix(c.rgb*1.5,uSquadra*(l*4.5),uFesta);
      float a=(mod(p.y,2.)<.5?.62:.9)*(.93+.07*sin(uTempo*23.+fila)); gl_FragColor=vec4(k,a*uVelo); ${FINE} }` });

// Maxischermo: logo dello show o diretta, solo sui pixel della maschera
export const materialeSchermo = (maschera, uni) => base({
  uniforms: { maschera: { value: maschera }, ...uni }, transparent: true,
  fragmentShader: `uniform sampler2D maschera, uLogo, uDiretta; uniform float uMix, uTempo, uSchermo; varying vec2 vUv;
    void main(){ vec2 p=floor(vec2(vUv.x,1.-vUv.y)*vec2(60.,80.)); if(texture2D(maschera,(p+.5)/vec2(60.,80.)).r<.5) discard;
      vec2 q=(p-vec2(6.,5.)+.5)/vec2(48.,56.); vec3 l=texture2D(uLogo,vec2(q.x,1.-q.y)).rgb, d=texture2D(uDiretta,vec2(q.x,1.-q.y)).rgb*1.35;
      float m=step(q.y,uMix); vec3 c=mix(l,d,m);
      c*=mod(p.y,2.)<.5?.82:1.; c+=vec3(.01,.05,.05)*step(abs(p.y-mod(floor(uTempo*14.),90.)),.5);
      gl_FragColor=vec4(c*uSchermo,1.); ${FINE} }` });

export const materialeLuce = (colore, opacita, extra = {}) => new THREE.MeshBasicMaterial({ color: colore, transparent: true, opacity: opacita, depthWrite: false, side: THREE.DoubleSide, ...extra });
// Alone morbido (bagliore del Nodus, luce degli schermi a terra, fascio dei riflettori): sfuma con il colore dei vertici
export const materialeAlone = () => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });

export const materialeCitta = () => new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vP, vN; varying float vS; void main(){ vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vP=w.xyz; vN=normal; vS=fract(sin(instanceMatrix[3].x*12.98+instanceMatrix[3].z*78.2)*437.5); gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `varying vec3 vP, vN; varying float vS; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }
    void main(){ vec3 c=vec3(.0065,.0095,.021)*(1.+vN.x*.35); if(abs(vN.y)<.5){ float u=abs(vN.x)>.5?vP.z:vP.x; vec2 q=vec2(u/13.,vP.y/19.), i=floor(q), f=fract(q);
        float a=h(i+vS*91.); float on=step(.8,a)*step(.25,f.x)*step(f.x,.75)*step(.3,f.y)*step(f.y,.72);
        c+=on*mix(vec3(.02,.16,.17),vec3(.09,.12,.2),step(.93,a))*(.5+vS); } else c*=1.5;
      float n=clamp((vP.y+1100.)/950.,0.,1.); c=mix(vec3(.0035,.005,.012),c,n); gl_FragColor=vec4(c,1.); ${FINE} }` });
