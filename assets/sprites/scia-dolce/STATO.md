# Scia Dolce (Dulcie Marr) – stato degli sprite (28 dicembre 2026: 8 direzioni fatte dall'utente, ritoccate da Claude; animazioni da fare)

- `Idle/rotations/`: 8 direzioni, 80 × 80, dalla seconda descrizione della scheda. Nessun pixel semitrasparente o staccato, un pezzo solo, niente giallo né viola. Est guarda a destra, ovest a sinistra.
- L'utente: «Gli stivali mi piacciono così come sono». Non ingrandirli.
- Prima prova (fattorina con piumino e zaino) scartata dall'utente, non salvata.

## Ritocchi (`tools/arene/rifinisci_dulcie.py CARTELLA_DELLO_ZIP/Idle assets/sprites/scia-dolce/Idle`)

- **Nord, nord-est, nord-ovest:** sulla schiena c'era una macchia bianca e nera che sembrava un occhio, diversa in ogni vista (a nord-est anche verde). Ora la corazza è rosa liscia.
- **Sud-ovest:** 4 pixel malva riportati al rosa scuro.

La macchia c'è ancora nel personaggio di PixelLab: va tolta in ogni animazione, frame per frame. A ogni zip confrontare il frame 0 con `Idle/rotations/` e controllare che est e ovest non siano scambiati (con Ysolde lo erano).

| Animazione | Frame | Direzioni | Stato |
|---|---|---|---|
| Attesa | 4 | 8 | da fare |
| Corsa | 6 | 8 | da fare |
| Attacco – Stivalata | 8 | 8 | da fare |
| Colpo subito | 4 | 8 | da fare |
| K.O. | 6 | sud | da fare |
| Vittoria | 6 | sud | da fare |
