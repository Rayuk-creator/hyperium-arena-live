# Crisalide – stato degli sprite (25 dicembre 2026: personaggio approvato, animazioni da fare)

Export PixelLab: rotazioni 80 × 80, approvate dall'utente («ora sì che mi piace»). Nello zip la cartella si chiama `massive_old_champion`, qui rinominata `Idle` come per gli altri campioni.

Terzo tentativo: il primo sembrava un cavaliere medievale, il secondo aveva la faccia umana e un guscio che sembrava stoffa. PixelLab ha tenuto corpo, spada e pose del secondo cambiando testa e guscio.

Controllato: 8 direzioni giuste (**ovest compreso**), maschera uguale in tutte e senza pelle, occhietti gialli visibili anche a grandezza vera (di fronte, di lato e di tre quarti; da nord giustamente no), guscio rigido ad anelli con spuntoni di rame, spada nella mano destra e sotto la testa, nessun pixel semitrasparente, zero viola. A nord la lama è nascosta dal corpo e si vede solo il pomo.

| Animazione | Frame | Direzioni | Stato |
|---|---|---|---|
| Attesa, Corsa, Attacco, Colpo subito, K.O., Vittoria, Zampe a terra | – | – | Da fare: prompt in `docs/campioni/nuovi/bastione-crisalide.md` |

## Guscio vuoto della Muta

`guscio/guscio.png`, 64 × 64: ricavato dalla schiena di Tibor (vista nord) con `tools/arene/ricava_guscio.py`, senza PixelLab. Schiarito, così non si scambia per Tibor di spalle, e con la spaccatura in alto. Largo 42 e alto 63 pixel. Da approvare; la versione rovinata si fa quando entra nel motore.
