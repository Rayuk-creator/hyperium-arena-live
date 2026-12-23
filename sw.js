// Fa funzionare il gioco anche senza internet. Prima si prova sempre la rete, così una versione nuova arriva subito e non serve cambiare niente qui;
// se la rete non c'è si usa la copia tenuta sul dispositivo. Le altre app dello stesso sito hanno copie con altri nomi: non si toccano.
const COPIA = 'hyperium-arena-live';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
const intero = (r) => r && r.ok && r.type === 'basic' && !r.redirected;
self.addEventListener('message', (e) => {
  if (!Array.isArray(e.data?.tieni)) return;
  e.waitUntil(caches.open(COPIA).then((c) => Promise.all(e.data.tieni.map(async (u) => { try { if (!u.startsWith(self.registration.scope) || await c.match(u)) return; const r = await fetch(u); if (intero(r)) await c.put(u, r); } catch { /* si riprova alla prossima apertura */ } }))));
});
let senzaRete = false; // deciso all'apertura della pagina: così i file vengono tutti dalla rete o tutti dalla copia, mai metà e metà
const entro = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('lenta')), ms))]);
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return;
  const pagina = e.request.mode === 'navigate', chiave = pagina ? self.registration.scope : u.origin + u.pathname;
  e.respondWith((async () => {
    const c = await caches.open(COPIA), copia = await c.match(chiave);
    if (senzaRete && !pagina && copia) return copia;
    try {
      const chiede = fetch(e.request, { cache: 'no-cache' }), r = await (pagina && copia ? entro(chiede, 5000) : chiede); if (pagina) senzaRete = false; if (intero(r)) e.waitUntil(c.put(chiave, r.clone())); return r;
    } catch (err) { if (!copia) throw err; if (pagina) senzaRete = true; return copia; }
  })());
});
