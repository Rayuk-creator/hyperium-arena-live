# Cicala – stato degli sprite (25 dicembre 2026: personaggio fermo approvato, mancano le animazioni)

Terzo tentativo del personaggio (storia nella scheda, `docs/campioni/nuovi/10-lama-cicala.md`). PixelLab, Character creator → Create from Reference → v3, partendo da `riferimento-sud.png`, la vista sud ritoccata da Claude: la rotazione sud è identica, pixel per pixel.

- **Rotazioni:** 80 × 80, 8 direzioni, tutte giuste e coerenti (capelli, orecchie, spallacci, falde, spada nella mano destra e sotto la testa). Nessun pixel semitrasparente, zero viola, nessun pezzo staccato.
- **Nord-est:** la lama è nascosta dal corpo, si vede solo l'elsa. **Nord:** ne spunta la punta a sinistra. Va bene così, come per Tibor.
- **Piccolezze:** a nord-ovest 2 pixel marroni sul bordo dei capelli e del braccio; a sud la spada non ha la guardia a croce che c'è nelle altre direzioni. A grandezza di gioco non si notano.

| Animazione | Frame in PixelLab | Direzioni | Stato |
|---|---|---|---|
| Attesa | 4 | 8 | da fare |
| Corsa | 6 | 8 | da fare |
| Attacco – Lama cantante | 8 | 8 | da fare |
| Colpo subito | 4 | 8 | da fare |
| K.O. | 6 | sud | da fare |
| Vittoria | 6 | sud | da fare |
| Contrappunto | 4 | 8 | facoltativa |

Quando arrivano: aggiungere la cartella a `CAMPIONI` in `tools/motore/prepara_dati.py` e le regole per riconoscere «quick lunge» (attacco), «slow elegant stage bow» (vittoria) e «turns sideways» (abilità).
