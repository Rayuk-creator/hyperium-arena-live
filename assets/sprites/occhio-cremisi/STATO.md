# Occhio Cremisi (Ysolde Kray) – stato degli sprite (26 dicembre 2026: 8 direzioni approvate dall'utente; attesa approvata dall'utente)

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

Importate le 8 direzioni in PixelLab con Create from Reference → v3 (una casella per direzione): identiche pixel per pixel, ma con **est e ovest scambiati** (anche sud-est con sud-ovest e nord-est con nord-ovest). `tools/arene/rifinisci_ysolde.py ZIP/Idle Idle scambia` le rimette a posto. Per le prossime animazioni è consigliato un personaggio importato di nuovo con le caselle giuste: East deve guardare a destra; in quel caso si toglie «scambia».

Lo script riporta ogni pixel ai colori del personaggio fermo e toglie i pixel staccati fuori dal contorno.

| Animazione | Frame | Direzioni | Stato |
|---|---|---|---|
| Attesa (`calm_watchful_…`) | 5 | 8 | OK, si usano 0, 1, 2, 1 (SOLO in `prepara_dati.py`). Dal frame 3 la treccia vola, a sud-ovest si accendono due occhi rossi, a ovest l'occhio sparisce, a sud-est esce una scia dal mirino. Ritocchi: occhio azzurro a ovest nei frame 1 e 2; stivali fermi a nord-est |
| Corsa, Attacco, Colpo subito, K.O., Vittoria | – | – | da fare, prompt nella scheda |
