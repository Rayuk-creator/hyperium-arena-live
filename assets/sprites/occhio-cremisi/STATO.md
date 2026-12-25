# Occhio Cremisi (Ysolde Kray) – stato degli sprite (26 dicembre 2026: 8 direzioni approvate dall'utente; animazioni da fare)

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

## Come fare le animazioni

1. Create from Reference → v3 ha una casella per ogni direzione (confermato dall'utente): si crea un personaggio nuovo riempiendole tutte e 8 con `Idle/rotations/`. Secondo la documentazione di PixelLab per le IA (MCP), con tutte le direzioni fornite il personaggio viene solo importato: niente di generato, 0,25 generazioni. Sul sito il costo va letto prima di confermare.
2. Controllare che le 8 rotazioni del nuovo zip siano identiche a `Idle/rotations/`.
3. Un'animazione alla volta, cominciando dall'attesa; prompt nella scheda.
4. Riserva, se l'importazione ridisegna le direzioni: animare i due personaggi già creati (prova 2 per sud, sud-est, ovest e sud-ovest; prova 1 per nord-est, nord e nord-ovest; est dall'ovest specchiato).
