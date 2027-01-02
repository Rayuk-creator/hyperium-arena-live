# Valzer Corazzato (Ambrus e Odile) – stato degli sprite (31 dicembre 2026: figure ferme e unione APPROVATE dall'utente, «mi piacciono un sacco»; 1 gennaio 2027: Attesa, Corsa, Attacco, Colpo subito, K.O. e Vittoria APPROVATI, «vanno benissimo»: non toccarli; Ordine controllato, ritoccato e mostrato in movimento, DA APPROVARE. Le animazioni ci sono TUTTE)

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

**Nel gioco dal 1 gennaio 2027:** `tools/motore/prepara_dati.py` unisce i due in un foglio solo, `dati/campioni/valzer-corazzato.png`, con `unita()` e `da_solo()` di `coppia.py`. In fondo, nella riga del sud, lui da solo con le braccia tese e lei da sola nel calcio, 8 direzioni l'uno: servono quando Odile vola fino al bersaglio.

## Animazioni

| Animazione | Frame | Ambrus | Odile |
|---|---|---|---|
| Attesa | 5, 8 direzioni | OK, nessun ritocco | **Ritoccata** in tutte le direzioni |
| Corsa | 7, 8 direzioni (il ciclo parte dal frame 1) | OK. **Ritoccata** a sud (6 frame) e a sud-est (frame 3) | **Ritoccata** in tutte le direzioni |
| Attacco (Presa volante) | 9, 8 direzioni, colpisce al frame 5 | OK, nessun ritocco | **Ritoccata**; a ovest, sud-ovest e nord-est è specchiata |
| Colpo subito | 5, 8 direzioni | OK; ordine cambiato a est, sud-est e nord-est | **Ritoccata**; ordine cambiato a sud e sud-est |
| K.O. | 7, solo sud | OK, a terra sulle mani come Ordan | OK, a terra su un fianco |
| Vittoria | 7, solo sud | OK, mano sul petto (l'inchino è appena accennato) | **Ritoccata** |
| Ordine (abilità) | 5, 8 direzioni | non c'è: usa i 5 frame dell'Attesa | **Ritoccata** in tutte le direzioni |

Zip del 31 dicembre 2026: est e ovest giusti, frame 0 identico alle figure ferme in tutte le direzioni, nessun pixel semitrasparente, fogli da 104 a 112. Tutti i ritocchi li rifa' `python3 tools/arene/coppia.py animazioni CARTELLA_AMBRUS CARTELLA_ODILE`.

- **Attesa di Odile:** PixelLab le scambiava le gambe mentre respirava (a est e a ovest compariva anche una macchia nera sulla gonna). Piedi, e davanti anche le cosce, restano quelli della figura ferma; si muovono busto, testa, braccia e orlo. I 5 file sono già in ordine 0 1 2 1 0 (sud-est 0 1 1 1 0, a nord i 5 originali).
- **Attesa nel gioco:** avanti e indietro, `[0, 1, 2, 3, 4, 3, 2, 1]`: Ambrus fa un respiro, Odile due.
- **Corsa di Odile:** la gamba nera è avorio in ombra, frame per frame. A nord PixelLab ne disegnava una sola: ora sono due, quelle della figura ferma, e si alzano a turno; nei frame 5 e 6 la testa è quella del frame 2, perché si girava e perdeva pezzi.
- **Corsa di Ambrus a sud:** i piedi non si alzavano mai; ora ginocchio e stivale salgono prima da una parte e poi dall'altra. A sud-est, frame 3, la suola nera è blu scuro.
- **Calcio di Odile** (zip del 1 gennaio 2027, stessi controlli, tutto giusto): a ovest, sud-ovest e nord-est quasi non si vedeva, quindi si specchia quello di est, sud-est e nord-ovest. A sud, verso chi guarda, era solo un passo: nei frame 4 e 5 il piede arriva in primo piano, disegnato da noi (`SUOLA`), e l'occhio, che diventava una fascia bianca, torna quello della figura ferma. A est, frame 3, tolta una terza gamba; a sud-est il frame 3 è una copia del 6, perché la gamba era una macchia nera.
- **Lancio:** nei frame 3-6 dell'attacco `unita()` alza Odile da 3 a 8 pixel (`ALZA`): Ambrus la lancia e lei si stacca da terra.
- **Colpo subito:** PixelLab spesso non tornava alla posa di partenza (Odile a sud girava la testa dall'altra parte): si riusano i frame in un altro ordine, `ORDINE`. I file nel repository sono già in ordine.
- **Vittoria di Odile:** la riverenza quasi non si vedeva, ora scende da 3 a 6 pixel; dal frame 3 il corpo è specchiato, perché il pugno alzato spariva davanti alla corazza di Ambrus. La testa resta girata verso di lui.
- **Ordine di Odile** (zip del 1 gennaio 2027, con le sole 8 cartelle delle direzioni: per rifare i ritocchi vanno messe in `Idle/animations/extends_her_left_arm_…/` dentro la cartella di Odile; non è in `metadata.json`). A est e a nord-est il gesto non si vedeva: specchiati ovest e nord-ovest. A sud stringeva i pugni al petto: si usa il braccio alzato della Vittoria. A nord tolte le scintille attorno alla testa, e il corpo è specchiato perché il braccio non sparisca davanti al guscio. Gambe ferme a sud, sud-est, sud-ovest e nord. I file sono già in ordine; `unita("ordine", …)` mette Ambrus in Attesa.
- **Insieme:** stanno sempre nella cella di 112: almeno 8 pixel di margine in attesa e corsa, 1 nell'attacco (la punta del calcio a est e a ovest). Per rivederli: `coppia.py movimento USCITA.gif attesa` (o `corsa`, `attacco`, `colpo`, `ordine`, `ko`, `vittoria`) e `coppia.py fogli CARTELLA`.

A ogni zip di animazioni: confrontare il frame 0 con `Idle/rotations/` (per Odile con quelle dello zip originale, prima del ritocco), controllare est e ovest, frame per frame. Ambrus e Odile devono avere lo stesso numero di frame per ogni animazione.
