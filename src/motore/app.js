// Il gioco come app: si installa e si apre anche senza internet. Quello che serve lo tiene sw.js, nella cartella principale.
// Solo dal sito (o in prova sul PC): dentro itch.io, nella pagina su Claude e nel file unico resta una pagina normale.
export function preparaApp($, altri) {
  if (!('serviceWorker' in navigator) || !(/\.github\.io$/.test(location.hostname) || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) || window.top !== window) return;
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then((r) => { // la pagina dice quali file ha usato: sono quelli da tenere
    const qui = new URL('./', location.href).href, usati = performance.getEntriesByType('resource').map((x) => x.name.split(/[?#]/)[0]).filter((u) => u.startsWith(qui) && !u.endsWith('/sw.js'));
    const file = ['./', 'manifest.webmanifest', 'icone/icona-192.png', 'icone/icona-512.png', 'lib/chakra-petch/chakra-petch-500.woff2', 'lib/chakra-petch/chakra-petch-700.woff2', ...altri].map((x) => new URL(x, qui).href); r.active.postMessage({ tieni: [...new Set([...file, ...usati])] });
  }).catch(() => { /* senza app il gioco funziona lo stesso */ });
  let invito = null; const b = $('gInstalla');
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); invito = e; b.hidden = false; }); addEventListener('appinstalled', () => { b.hidden = true; });
  b.onclick = async () => { if (!invito) return; invito.prompt(); await invito.userChoice; invito = null; b.hidden = true; };
}
