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
// deciso all'apertura della pagina: così i file vengono tutti dalla rete o tutti dalla copia, mai metà e metà. Dopo qualche decina di secondi senza lavoro il browser spegne questo
// programma e dimentica le variabili: perciò la decisione è scritta anche nella copia (SEGNO), e null vuol dire «appena riacceso, da rileggere»
let senzaRete = null; const SEGNO = './senza-rete';
const decidi = async (c, si) => { if (senzaRete === si) return; senzaRete = si; try { if (si) await c.put(SEGNO, new Response('')); else await c.delete(SEGNO); } catch { /* memoria piena: vale finché il programma resta acceso */ } };
const entro = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('lenta')), ms))]);
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return;
  const pagina = e.request.mode === 'navigate', chiave = pagina ? self.registration.scope : u.origin + u.pathname;
  e.respondWith((async () => {
    const c = await caches.open(COPIA), copia = await c.match(chiave);
    // il lavoro che continua dopo la risposta. Qualche browser vecchio non accetta waitUntil dopo un'attesa: non deve costare la risposta buona appena arrivata
    const intanto = (p) => { p = p.catch(() => { /* memoria piena: si riprova la prossima volta */ }); try { e.waitUntil(p); } catch { /* si salva lo stesso */ } };
    if (senzaRete === null && !pagina) { const x = !!(await c.match(SEGNO)); senzaRete ??= x; }
    if (senzaRete && !pagina && copia) return copia;
    try {
      const chiede = fetch(e.request, { cache: 'no-cache' }), r = await (pagina && copia ? entro(chiede, 5000) : chiede); if (pagina) intanto(decidi(c, false)); if (intero(r)) intanto(c.put(chiave, r.clone())); return r;
    } catch (err) { if (!copia) throw err; if (pagina) intanto(decidi(c, true)); return copia; }
  })());
});
