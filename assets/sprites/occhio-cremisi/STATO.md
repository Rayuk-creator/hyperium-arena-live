# Occhio Cremisi (Ysolde Kray) – stato degli sprite (26 dicembre 2026: 8 direzioni approvate dall'utente; attesa approvata dall'utente; corsa ritoccata e approvata dall'utente; attacco ritoccato e approvato dall'utente; colpo subito ritoccato e approvato dall'utente; K.O. ritoccato e approvato dall'utente; vittoria ritoccata e approvata dall'utente; Occhio vigile montato da Claude, da vedere dall'utente; montata nel gioco)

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
| Attacco (`raises_the_rifle_to_her_shoulder`) | 9 | 8 | **Ritoccato** (sotto), approvato dall'utente; ordine dei frame in SOLO, `prepara_dati.py` |
| Colpo subito (`takes_a_hit_flinches_back_one_step`) | 5 | 8 | **Ritoccato** (sotto), approvato dall'utente; ordine 1, 2, 3, 4, 0 in SOLO |
| K.O. (`drops_the_rifle_falls_to_both_knees`) | 7 | sud | **Ritoccato** (sotto), approvato dall'utente |
| Vittoria (`lowers_the_rifle_butt_to_the_ground`) | 8 | sud | **Ritoccata** (sotto), approvata dall'utente; FRAME e SOLO in `prepara_dati.py`, saluta tre volte |
| Occhio vigile (`goes_down_on_one_knee_and_stays_there_aiming`) | 7 | 8 | **Rimontato** (sotto): 0–3 si inginocchia, 4 posa in cui resta, 5–6 rinculo dello sparo |

### Ritocchi della corsa (`rifinisci_ysolde.py CARTELLA_DELLO_ZIP Idle scambia`)

Lo zip della corsa ha le direzioni in cima, senza `rotations/`, con tele da 104, 108 e 112 pixel: il personaggio è sempre al centro. Il frame 0 è uguale alla posa approvata in tutte le direzioni.

- **Tutte le direzioni meno l'est, frame 1–6:** la testa è rigida ma PixelLab la ridisegna (occhio spento a sud nel frame 1, occhio azzurro perso a sud-ovest, antenna e lente che cambiano). Ripresa dalla posa ferma, spostata dove l'ha messa il frame.
- **Est:** da frame 2 una mano si staccava e il fucile girava all'indietro. Si usa l'ovest specchiato, con la lente cremisi sull'occhio. Se succede anche nelle prossime animazioni, stesso metodo.
- **Sud-est:** la lente cremisi in fondo al mirino del fucile spariva: rimessa.
- **Nord-est:** nel frame 2 spariva la canna del fucile: rimessa dietro al cappotto. Tolti due pixel rosa (frame 4 e 5).
- **Passi:** in tutte le direzioni le gambe si alternano. Nessun pixel staccato o semitrasparente, niente giallo né viola.

### Ritocchi dell'attacco (`rifinisci_ysolde.py CARTELLA_DELLO_ZIP Idle scambia raises_the_rifle_to_her_shoulder`)

Anche in questo zip est e ovest sono scambiati («scambia») e il frame 0 è uguale alla posa approvata in tutte le direzioni.

- **Sud-ovest:** PixelLab le faceva puntare il fucile a destra, cioè dalla parte sbagliata, con macchie bianche sulla treccia. Si usa il sud-est specchiato, senza lente e con l'occhio sinistro azzurro. Da ferma è di fronte, mentre mira si gira di profilo.
- **Ovest:** il fucile diventava una pinza e nel frame 4 c'era un raggio bianco. Si usa l'est specchiato, con l'occhio azzurro.
- **Sud-est:** tolta la scia bianca davanti alla canna (frame 1–3) e tre pixel marroni (frame 5).
- **Nord-est:** calcio e mirino da marroni a grigi. Il fucile passava da sinistra a destra in un frame solo: ora si comincia dai frame 8 e 7, dove è già a destra.
- **Nord-ovest:** nel frame 8 il fucile è ancora alto: si finisce con 2, 1, 0.
- **Testa:** ripresa dalla posa ferma come nella corsa; mentre mira solo la parte non coperta dal fucile.
- **Rinculo:** PixelLab non lo faceva. Nel frame 5 il busto arretra di 2 pixel, nel 6 di 1; le gambe restano ferme. Lo sparo parte sul sesto frame dell'elenco, che è il 5.
- **Limite:** a sud il fucile punta a destra e a nord in alto a sinistra, non verso chi guarda o di spalle. Il raggio lo disegna il motore.
- **Raggio:** parte dalla punta della canna, misurata da `prepara_dati.py` in ogni direzione sul frame dello sparo (`bocca` in `campioni.json`).

### Ritocchi del colpo subito (`rifinisci_ysolde.py CARTELLA_DELLO_ZIP Idle scambia takes_a_hit_flinches_back_one_step`)

Est e ovest ancora scambiati («scambia»); frame 0 uguale alla posa approvata in tutte le direzioni.

- **Sud:** nei frame 1 e 2 usciva una fiammata dalla canna. Tolta, e rimessa la canna della posa ferma. Lente del mirino di nuovo cremisi.
- **Nord:** tolta una scintilla arancione (frame 3).
- **Sud-est:** nei frame 3 e 4 un braccio si staccava dal fucile. Si torna indietro con i frame 2 e 1.
- **Est:** ovest specchiato, con la lente, come nella corsa.
- **Testa:** ripresa dalla posa ferma, come nella corsa.
- **Contraccolpo:** quello di PixelLab si vedeva poco. Il corpo va indietro di 3, 2 e 1 pixel nei frame 1, 2 e 3, sempre meno verso le ginocchia; piedi fermi.
- **Prompt:** con «no flash» e «no beam» PixelLab ha disegnato fiammate e raggi, senza quelle parole nominate forse no. Tolte dal prompt del K.O.: nessuna fiammata e nessun raggio. Tenerle fuori anche dalla vittoria.

### Ritocchi del K.O. (`rifinisci_ysolde.py CARTELLA_DELLO_ZIP Idle scambia drops_the_rifle_falls_to_both_knees`)

Solo sud, 7 frame da 112 pixel; frame 0 uguale alla posa approvata. I numeri qui sotto sono quelli dello zip.

- **Fine:** PixelLab la lasciava sdraiata a testa alta e a occhi aperti, come se mirasse. Nel frame 6 ora ha l'occhio chiuso e il mirino spento; dopo c'è un frame nuovo con la testa a terra (quella ferma girata di un quarto), su cui l'animazione si ferma.
- **Frame 1:** tolto, quasi uguale allo 0. Così i frame restano 7, quanti ne prende il foglio: 0, 2, 3, 4, 5, 6 e quello nuovo.
- **Frame 5:** la treccia si apriva in tre punte; ora è quella del frame 3, che ricade.
- **Frame 6:** gli stivali sparivano: rimessi, dal frame 5. Punta della treccia riattaccata.
- **Testa:** ripresa dalla posa ferma, come nella corsa.
- **Fucile:** non lo lascia cadere come chiesto nel prompt, ci finisce sopra. Tenuto così, come Reel-9.

### Ritocchi della vittoria (`rifinisci_ysolde.py CARTELLA_DELLO_ZIP Idle scambia lowers_the_rifle_butt_to_the_ground`)

Solo sud, zip da 9 frame (l'utente ne ha chiesti 8) da 112 pixel; frame 0 uguale alla posa approvata. I numeri qui sotto sono quelli dello zip. Nessuna fiammata.

- **Gesto:** invece di poggiare il fucile a terra lo alza con la destra, canna in su, e saluta con la sinistra. Tenuto così: si legge bene e la canna resta all'altezza della testa.
- **Frame 1:** tolto, quasi uguale allo 0 e con il viso sbagliato.
- **Frame 3:** il fucile si rompeva in due pezzi con due canne. Rifatto dal frame 4: fucile coricato davanti alle gambe, braccio sinistro e treccia del frame 3.
- **Fucile (frame 4–8):** finiva sotto la mano: aggiunto il calcio. Rimessa la lente cremisi sul mirino.
- **Treccia (frame 5–8):** spariva dietro alla spalla; torna quella del frame 4, con la punta che spunta sempre sotto al gomito.
- **Testa:** ripresa dalla posa ferma (l'occhio azzurro andava e veniva); bocca aperta nei frame 6 e 8, quando agita la mano.
- **Fibbia:** da qui si vede la cintura, con una fibbia bianca e cremisi che nella posa ferma sta dietro al fucile.

### Occhio vigile (`tools/arene/occhio_vigile_ysolde.py CARTELLA_DELLO_ZIP Idle`)

Zip da 5 frame, direzioni in cima, est e ovest ancora scambiati; frame 0 uguale alla posa approvata in tutte le direzioni. PixelLab la faceva inginocchiare davvero **solo a ovest e a nord-ovest** (nello zip `east` e `north-east`): nelle altre restava in piedi. A sud-ovest puntava dalla parte sbagliata, con una fiammata; a nord-est il fucile era girato a sinistra; a est una scintilla gialla. Per non spendere altri crediti la posa è montata con pezzi già disegnati:

- **Busto, testa e fucile:** quelli dell'Attacco approvato (frame 3 e 4), abbassati di 8–11 pixel. Così la canna è la stessa quando mira in piedi e in ginocchio.
- **Est, sud-est, ovest, sud-ovest:** gambe e cappotto dell'ovest dello zip (specchiati a destra).
- **Nord-ovest:** dallo zip, è venuto bene.
- **Sud:** ginocchio a terra e stivale dal K.O. (frame 3), l'altra gamba piantata dall'Attacco.
- **Nord e nord-est:** il cappotto si accorcia (righe tolte qua e là, senza scalini) e tocca terra; dietro spunta la suola dello stivale, disegnata dallo script.
- **Treccia:** nell'ultimo frame torna quella della posa ferma, che pende: resta così per tutto il turno dell'avversario. A nord è quella dello zip.
- **Rinculo:** due frame in più, il busto arretra di 2 e poi di 1 pixel, ginocchio e piedi fermi.
- **Nel gioco:** `abilita` (si inginocchia e resta), `sparo` (spara in ginocchio e si rialza), `alzati` (smette di sorvegliare senza aver sparato), `boccaSparo` (punta della canna in ginocchio), tutto in `campioni.json`.
