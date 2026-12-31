# Valzer Corazzato (Ambrus e Odile) – stato degli sprite (31 dicembre 2026: figure ferme e unione APPROVATE dall'utente, «mi piacciono un sacco»; Attesa e Corsa controllate, ritoccate e mostrate in movimento, DA APPROVARE)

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

## Animazioni

| Animazione | Frame | Ambrus | Odile |
|---|---|---|---|
| Attesa | 5, 8 direzioni | OK, nessun ritocco | **Ritoccata** in tutte le direzioni |
| Corsa | 7, 8 direzioni (il ciclo parte dal frame 1) | OK. **Ritoccata** a sud (6 frame) e a sud-est (frame 3) | **Ritoccata** in tutte le direzioni |

Zip del 31 dicembre 2026: est e ovest giusti, frame 0 identico alle figure ferme in tutte le direzioni, nessun pixel semitrasparente, fogli da 104 a 112. Tutti i ritocchi li rifa' `python3 tools/arene/coppia.py animazioni CARTELLA_AMBRUS CARTELLA_ODILE`.

- **Attesa di Odile:** PixelLab le scambiava le gambe mentre respirava (a est e a ovest compariva anche una macchia nera sulla gonna). Piedi, e davanti anche le cosce, restano quelli della figura ferma; si muovono busto, testa, braccia e orlo. I 5 file sono già in ordine 0 1 2 1 0 (sud-est 0 1 1 1 0, a nord i 5 originali).
- **Attesa nel gioco:** avanti e indietro, `[0, 1, 2, 3, 4, 3, 2, 1]`: Ambrus fa un respiro, Odile due.
- **Corsa di Odile:** la gamba nera è avorio in ombra, frame per frame. A nord PixelLab ne disegnava una sola: ora sono due, quelle della figura ferma, e si alzano a turno; nei frame 5 e 6 la testa è quella del frame 2, perché si girava e perdeva pezzi.
- **Corsa di Ambrus a sud:** i piedi non si alzavano mai; ora ginocchio e stivale salgono prima da una parte e poi dall'altra. A sud-est, frame 3, la suola nera è blu scuro.
- **Insieme:** stanno sempre nella cella di 112, con almeno 8 pixel di margine. Per rivederli: `coppia.py movimento USCITA.gif attesa` (o `corsa`) e `coppia.py fogli CARTELLA`.

A ogni zip di animazioni: confrontare il frame 0 con `Idle/rotations/` (per Odile con quelle dello zip originale, prima del ritocco), controllare est e ovest, frame per frame. Ambrus e Odile devono avere lo stesso numero di frame per ogni animazione.
