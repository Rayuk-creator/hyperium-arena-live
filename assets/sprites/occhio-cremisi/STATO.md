# Occhio Cremisi (Ysolde Kray) – stato degli sprite (26 dicembre 2026: 8 direzioni approvate dall'utente; attesa approvata dall'utente; corsa ritoccata e approvata dall'utente)

- `riferimento-sud.png`: vista sud approvata dall'utente (prova 1 ritoccata da `tools/arene/ritocca_ysolde_sud.py`).
- `prova-pixellab-1/`: prima prova dell'utente con il fucile, dalla sola descrizione.
- `prova-pixellab-2/`: Create from Reference → v3 con la vista sud approvata. Sud identico pixel per pixel.
- `Idle/rotations/`: le 8 direzioni definitive, composte da `tools/arene/componi_ysolde.py PROVA1 PROVA2 USCITA`. 80 × 80, nessun pixel semitrasparente, un pezzo solo, niente giallo né viola.

## Controllo della prova 2 e scelte

| Direzione | Prova 2 | Definitiva |
|---|---|---|
| Sud, sud-est | OK | prova 2 |
| Est | viso nascosto, due trecce, fucile quasi invisibile | ovest della prova 2 specchiato, con la lente cremisi |
| Nord-est, nord, nord-ovest | **due trecce** | prova 1 (una treccia), con la lente cremisi sul mirino |
| Ovest | lente anche sull'occhio sinistro | prova 2 con l'occhio sinistro azzurro |
| Sud-ovest | due occhi rossi, senza treccia | corpo della prova 2, testa della prova 1, treccia dell'ovest dietro al corpo |

## Animazioni

Importate le 8 direzioni in PixelLab con Create from Reference → v3 (una casella per direzione): identiche pixel per pixel, ma con **est e ovest scambiati** (anche sud-est con sud-ovest e nord-est con nord-ovest). `tools/arene/rifinisci_ysolde.py ZIP/Idle Idle scambia` le rimette a posto. Per le prossime animazioni è consigliato un personaggio importato di nuovo con le caselle giuste: East deve guardare a destra; in quel caso si toglie «scambia». L'utente lo ha importato di nuovo, ma nello zip della corsa sono **ancora scambiati**: la cartella `east` guarda a sinistra. Quindi «scambia» resta. Per ogni zip nuovo confrontare il frame 0 con `rotations/`.

Lo script riporta ogni pixel ai colori del personaggio fermo e toglie i pixel staccati fuori dal contorno.

| Animazione | Frame | Direzioni | Stato |
|---|---|---|---|
| Attesa (`calm_watchful_…`) | 5 | 8 | OK, si usano 0, 1, 2, 1 (SOLO in `prepara_dati.py`). Dal frame 3 la treccia vola, a sud-ovest si accendono due occhi rossi, a ovest l'occhio sparisce, a sud-est esce una scia dal mirino. Ritocchi: occhio azzurro a ovest nei frame 1 e 2; stivali fermi a nord-est |
| Corsa (`full_run_cycle_…`) | 7 | 8 | **Ritoccata** (sotto), approvata dall'utente; si usano i frame 1–6 (il 0 è la posa ferma) |
| Attacco, Colpo subito, K.O., Vittoria | – | – | da fare, prompt nella scheda |

### Ritocchi della corsa (`rifinisci_ysolde.py CARTELLA_DELLO_ZIP Idle scambia`)

Lo zip della corsa ha le direzioni in cima, senza `rotations/`, con tele da 104, 108 e 112 pixel: il personaggio è sempre al centro. Il frame 0 è uguale alla posa approvata in tutte le direzioni.

- **Tutte le direzioni meno l'est, frame 1–6:** la testa è rigida ma PixelLab la ridisegna (occhio spento a sud nel frame 1, occhio azzurro perso a sud-ovest, antenna e lente che cambiano). Ripresa dalla posa ferma, spostata dove l'ha messa il frame.
- **Est:** da frame 2 una mano si staccava e il fucile girava all'indietro. Si usa l'ovest specchiato, con la lente cremisi sull'occhio. Se succede anche nelle prossime animazioni, stesso metodo.
- **Sud-est:** la lente cremisi in fondo al mirino del fucile spariva: rimessa.
- **Nord-est:** nel frame 2 spariva la canna del fucile: rimessa dietro al cappotto. Tolti due pixel rosa (frame 4 e 5).
- **Passi:** in tutte le direzioni le gambe si alternano. Nessun pixel staccato o semitrasparente, niente giallo né viola.
