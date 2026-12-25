# Occhio Cremisi (Ysolde Kray) – stato degli sprite (26 dicembre 2026: vista sud approvata, in attesa delle 8 direzioni)

- `prova-pixellab/`: le 8 direzioni create dall'utente in PixelLab con la descrizione del fucile (80 × 80, nessun pixel semitrasparente, niente giallo né viola). Tenute come base.
- `riferimento-sud.png`: la vista sud di quella prova, ritoccata da `tools/arene/ritocca_ysolde_sud.py` (cosce coperte dai pantaloni in grafite, lente cremisi in fondo al mirino del fucile, lente sull'occhio più accesa). Serve per Create from Reference → v3.

## Controllo delle 8 direzioni della prova

| Direzione | Giudizio |
|---|---|
| Sud, sud-est, nord, nord-ovest | OK |
| Nord-est | OK, qualche pixel marrone staccato a destra della cuffia |
| Ovest | OK, manca l'antenna (piccolezza) |
| Est | **Da rifare:** la testa è girata di spalle, il viso non si vede, e il fucile punta a terra |
| Sud-ovest | **Da rifare:** la treccia sparisce, la lente sull'occhio è quasi spenta |

Strisce di pelle sulle cosce a sud, sud-est, sud-ovest e ovest. Nessuna lente cremisi sul fucile in nessuna direzione.

Se anche nella prossima generazione l'est è sbagliato, si ricava specchiando l'ovest, cambiando l'occhio azzurro con la lente cremisi e togliendo l'antenna: in quel caso le animazioni a est non si generano.
