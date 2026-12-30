# Colosso Innestato (Ordan-13) – stato degli sprite (30 dicembre 2026: personaggio approvato, mancano le animazioni)

Fatto dall'utente in PixelLab con la terza descrizione della scheda. «Così mi piace un sacco e non cambierei nulla»: il disegno non si tocca. Non ancora nel gioco.

- **8 direzioni:** controllate una per una. Est e ovest giusti, nessun pixel semitrasparente, niente giallo (Vis) o viola (Nodus).
- **Misura 84 × 84**, non 80 × 80 come gli altri 12. Il personaggio è alto 81 pixel, gli altri 74–78: è un colosso, va bene così. Le spine arrivano alla prima riga in alto, ma il contorno è intero: non è tagliato niente.
- **Quando arrivano le animazioni:** `tools/motore/prepara_dati.py` dà per scontati 80 × 80 per le rotazioni e celle da 112. Usare la misura vera per calcolare `piede` e `altezza`; se i frame sono più grandi di 112, ritagliarli al centro dopo aver controllato che non si perda niente (soprattutto il pugno teso).

| Animazione | Frame | Direzioni | Stato |
|---|---|---|---|
| Attesa | 4 | 8 | da fare |
| Corsa | 6 | 8 | da fare |
| Attacco – Pugno a pistone | 8 | 8 | da fare |
| Colpo subito | 4 | 8 | da fare |
| K.O. | 6 | sud | da fare |
| Vittoria | 6 | sud | da fare |
| Impulso (facoltativa) | 4 | 8 | da fare |
