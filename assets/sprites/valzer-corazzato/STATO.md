# Valzer Corazzato (Ambrus e Odile) – stato degli sprite (31 dicembre 2026: figure ferme e unione APPROVATE dall'utente, «mi piacciono un sacco»; animazioni in corso)

Due personaggi PixelLab separati, fatti dall'utente al primo colpo con le descrizioni della scheda: 80 × 80, 8 direzioni, low top-down. Li unisce `tools/arene/coppia.py`.

| | Ambrus (`ambrus/`) | Odile (`odile/`) |
|---|---|---|
| Direzioni | 8 su 8 giuste, est e ovest compresi | 8 su 8 giuste, est e ovest compresi |
| Pixel semitrasparenti | nessuno | nessuno |
| Ritocchi | nessuno: è il file di PixelLab | gambe, vedi sotto |

- **Diversi dalla descrizione, e va bene così:** PixelLab ha fatto i volti veri al posto degli elmi chiusi (tartaruga verde, gru con la testa rossa come quella giapponese) e una coda di piume bianche a Odile. Si capisce subito chi sono.
- **Volto di Ambrus:** provato color sabbia al posto del verde: sembrava un uomo o una scimmia. Resta verde. Con elmo, armatura a piastre e farfallino non ricorda tartarughe famose.
- **Gambe di Odile, ritoccate** (`coppia.py ritocca`): PixelLab fa nera la gamba più lontana, e a ogni direzione cambia quale; ora è avorio in ombra. A nord ne aveva una sola: ora sono due. Da rifare su ogni animazione, frame per frame: nei calci la gamba si alza, quindi la zona da ritoccare cambia.
- **Unione:** lei sta sempre dalla parte in cui guardano e un po' più vicina alla telecamera, così non finisce mai dietro il guscio. Insieme sono larghi da 76 a 86 pixel e alti da 76 a 82; tra Leander e Okoro su esagoni vicini si distinguono bene. Anteprima: `python3 tools/arene/coppia.py anteprima USCITA.png`.

A ogni zip di animazioni: confrontare il frame 0 con `Idle/rotations/` (per Odile con quelle dello zip originale, prima del ritocco), controllare est e ovest, frame per frame. Ambrus e Odile devono avere lo stesso numero di frame per ogni animazione.
