// Misura la musica di src/motore/musica.js in Chrome: volume percepito, picchi, buchi, tempo di preparazione. Salva anche i WAV, per ascoltarla.
// Uso: PLAYWRIGHT=/percorso/node_modules/playwright CHROME=/usr/bin/google-chrome node tools/motore/misura_musica.mjs CARTELLA     (serve ffmpeg)
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { createRequire } from 'node:module';
const FUORI = process.argv[2]; if (!FUORI) throw new Error('Manca la cartella dei WAV'); fs.mkdirSync(FUORI, { recursive: true });
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright'), DA = new URL('../../src/motore/', import.meta.url);
const sito = http.createServer((q, r) => { const f = path.basename(q.url); r.setHeader('content-type', /\.js$/.test(f) ? 'text/javascript' : 'text/html'); r.end(/\.js$/.test(f) ? fs.readFileSync(new URL(f, DA)) : '<!doctype html>'); }).listen(0);
const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] }), p = await b.newPage(); p.on('pageerror', (e) => { console.error(e); process.exitCode = 1; }); await p.goto(`http://localhost:${sito.address().port}/`);
const PEZZI = [['menu', 0, 76], ['partita', 0, 68], ['partita', 1, 68], ['partita', 2, 68], ['partita', 3, 64], ['vittoria', 0, 50], ['calma', 0, 50]], tab = {}; let male = 0;
for (const [nome, forza, s] of PEZZI) {
  const x = await p.evaluate(async ([nome, forza, s]) => {
    const m = await import('/musica.js'), a = performance.now(), S = await m.preparaTema(nome), pronto = performance.now() - a, N = 44100, c = new OfflineAudioContext(2, N * s, N), g = c.createGain(); g.gain.value = m.LIVELLO; g.connect(c.destination);
    const q = m.sequencer(c, g, nome, S, 0.05); q.avanti(s, forza); const { suonati, bpm } = q.stato, y = await c.startRendering(), L = y.getChannelData(0), R = y.getChannelData(1); let picco = 0, rotti = 0, muto = 0, piu = 0; const W = N / 10;
    for (let i = 0; i < L.length; i += W) { let e = 0; for (let j = i; j < i + W && j < L.length; j++) { const v = Math.max(Math.abs(L[j]), Math.abs(R[j])); if (!(v >= 0)) rotti++; if (v > picco) picco = v; e += L[j] ** 2; } if (Math.sqrt(e / W) < 1e-4 && i > N / 5) { muto++; piu = Math.max(piu, muto); } else muto = 0; }
    const u = new Int16Array(L.length * 2); for (let i = 0; i < L.length; i++) { u[2 * i] = Math.max(-1, Math.min(1, L[i])) * 32767; u[2 * i + 1] = Math.max(-1, Math.min(1, R[i])) * 32767; } let t = ''; const o = new Uint8Array(u.buffer); for (let i = 0; i < o.length; i += 32768) t += String.fromCharCode(...o.subarray(i, i + 32768)); return { pronto, picco, rotti, buco: piu / 10, suonati, bpm, dati: btoa(t) };
  }, [nome, forza, s]);
  const f = path.join(FUORI, nome === 'partita' ? `partita-${forza}.wav` : `${nome}.wav`), d = Buffer.from(x.dati, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(176400, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); fs.writeFileSync(f, Buffer.concat([h, d]));
  const lufs = (filtro) => +[...spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', filtro + 'ebur128', '-f', 'null', '-']).stderr.toString().matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop()?.[1], tutto = lufs(''), telefono = lufs('highpass=f=300,highpass=f=300,');
  tab[path.basename(f, '.wav')] = { LUFS: tutto, 'LUFS dal telefono': telefono, picco: +x.picco.toFixed(2), 'buco s': x.buco, rotti: x.rotti, 'note al secondo': +(x.suonati / s).toFixed(1), bpm: x.bpm, 'pronto in ms': Math.round(x.pronto) }; if (x.rotti || x.buco > 0.6 || x.picco > 0.6) male++;
}
await b.close(); sito.close(); console.table(tab); console.log(male ? `Da sistemare: ${male}` : 'Musica a posto'); if (male) process.exitCode = 1;
