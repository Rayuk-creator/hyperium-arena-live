# Bandiera olografica – stato

**Finita** (28 dicembre 2026). Oggetto PixelLab a una direzione, 64 × 64, disegnato e animato dall'utente.

| File | Che cos'è |
|---|---|
| `rotations/bandiera.png` | disegno fermo, scelto da Claude tra i due dell'utente: tre pieghe nette e contorno scuro |
| `animazione/frame_000…008.png` | telo al vento, 9 frame, usati senza ritocchi |
| `sorgenti/` | i tre zip di PixelLab: scelta, scartata (tante grinze, a grandezza vera sembra stropicciata), animata |

**Controlli:** sfondo trasparente senza mezze trasparenze; asta ferma in tutti i frame; stessa altezza e stesso piede (riga 62); solo bianco ghiaccio, ciano e grigio; niente colori riservati. Il passaggio dall'ultimo frame al primo è un po' più marcato degli altri: a 8 frame al secondo sembra un colpo di vento.

Nel gioco: `python3 tools/motore/prepara_dati.py` crea `dati/bandiera.png`; la mostra `passoBandiera` in `src/motore/prova.js`.

Prompt del disegno:

```
single futuristic hologram flag, one thin straight vertical dark gunmetal pole with a small round glowing cyan emitter at the top and a short pointed metal tip at the bottom, one wide rectangular flag made of solid light waving to the right, icy white fabric with bright cyan edges and a few thin horizontal scan lines, soft folds, plain cloth with no symbol, full object visible, centered, no hand, no person, no base, no ground, no shadow, no text, no logo, no red, no orange, no yellow, no purple, no green, HD-2D pixel art
```

Prompt dell'animazione:

```
the flag cloth ripples gently in the wind, the folds travel slowly from the pole toward the free end, the pole stays perfectly still and does not move or bend, the cloth stays attached to the pole, same size and same position in every frame, seamless loop, keeps original colors
```
