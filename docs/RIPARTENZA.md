# Ripartenza – Hyperium: Arena Live

Frase da incollare in una nuova chat per riprendere il lavoro:

```
Riprendiamo Hyperium: Arena Live. Collega il repository Rayuk-creator/hyperium-arena-live e leggi docs/arene/studio-zenit.md, assets/arene/studio-zenit/STATO.md (sezioni Coperture, Maxischermo, Scala, Insegna gigante, Nodus Resonans, Decorazioni, Siepe di neon, Schiuma indurita e Prova nel motore) e docs/arene/prompt-pixellab.md (Famiglie 9 e 10; 3–8 solo se servono). Apri docs/design.md, le schede in docs/campioni/ e gli STATO.md di assets/sprites/ solo quando servono, così la chat resta leggera.

Dove siamo (23 dicembre 2026):
- Gli 8 campioni del lancio sono tutti pronti (schede, sprite, animazioni): Okoro Varr, Varek Sund, Reel-9, Vesna Thale, Nerine Valk, Ilka Moor, Thessa Mord, Ren Kasuda. La guerriera rossa (Occhio Cremisi) è in riserva.
- Prima arena: Studio Zenit. Strutture 3D con texture pixel PixelLab; sprite solo campioni, Nucleo, Nodus, droni ed effetti. Esagoni larghi 64 pixel, un livello alto 32. Arene casuali simmetriche con seme (src/arene/generatore.js); pianta fissa «Prima serata» per il tutorial. Giallo (Vis) e viola (Nodus) riservati, niente rosso o arancione nelle texture.
- Finiti: terreno, macerie e tutte le coperture (cassa, muretto, distributore con un danneggiato per ogni intatto, vetrata 60 × 48 con 4 facce intatte e una incrinata per il lampo di rottura di 0,3 secondi; la vetrata resta a resistenza 1).
- Maxischermo (60 × 80, prompt 4a): finito, facce 2-1 e 1-3 approvate e salvate. Il colore #10172a è solo dello schermo: è la maschera su cui il motore anima logo e diretta.
- Scala (32 × 64, prompt 5a): finita, facce 1-2 e 3-1 approvate e salvate.
- Insegna gigante (36 × 93, prompt 6a): finita, faccia 2-1 con ZENIT in verticale approvata e salvata.
- Nodus Resonans (oggetto 48 × 48, una direzione): finito, cristallo e attesa di 7 frame in assets/arene/studio-zenit/nodus/. Quando un campione è sull'esagono il cristallo si alza sopra la sua testa.
- Drone-telecamera (oggetto 32 × 32, una direzione, prompt 8a): finito e approvato, senza animazione, in assets/arene/studio-zenit/decorazioni/drone-telecamera/.
- Riflettore (oggetto 64 × 64, una direzione, prompt 8b): finito, rifinito e approvato, in assets/arene/studio-zenit/decorazioni/riflettore/. Sta fuori dagli esagoni, solo sui bordi lontani dalla telecamera, specchiato a destra.
- Tribune olografiche (96 × 96, prompt 8c): finite e approvate, in assets/arene/studio-zenit/decorazioni/tribune/ (struttura e tre file di pubblico in PNG separati; il pubblico prende il colore della squadra che segna).
- La grafica dello Studio Zenit è completa.
- Prima prova nel motore: fatta (index.html, src/motore/, dati/ generati da tools/motore/prepara_dati.py; Three.js in lib/three/). «Prima serata» in 3D con texture vere, telecamera a 3/4 con rotazione di 60° e zoom, 8 campioni a scelta che si muovono sugli esagoni, pannello «Regola» per luci e luminosità. Pagina pubblicata: https://claude.ai/artifact/2ZQgeWZ5tEPJeG575YhoHX (per aggiornarla: ripubblicare gli stessi file sullo stesso indirizzo)
- Decisi e applicati dopo la prova: muretto 64 × 20 × 40, distributore 40 × 24 × 60 con vetrina sui due lati, ZENIT a lettere strette. Da PC: mouse, tastiera e file unico (tools/motore/file_unico.py).
- Valori di luci e telecamera confermati (STATO.md, «Prova nel motore»); cursori controllati. Fluidità ottima su smartphone, buona sul tablet Lenovo in qualità Bassa, ora ricordata tra una partita e l'altra (qualche piccolo scatto, cosa da poco); Galaxy Tab S2 da provare. Valori di partenza riconfermati per tutti i dispositivi (40° e LED 0,6).
- Primo turno giocabile: fatto. Menu (contro il computer, in due, prova libera), schieramento a turno, 3 azioni (Muovi, Guardia, fine), cadute, Vis e Nodus, zone, 5 round. Regole senza grafica in src/regole/ (pianta, campioni, partita, computer), presentazione in src/motore/gioco.js, motore in src/motore/prova.js. Prova: node tools/regole/prova_partite.mjs 300.
- Regole di movimento confermate (22 dicembre 2026): si passa attraverso gli alleati ma non i nemici, squadre a caso per ora, salti da K.O. non proposti.
- Dadi e attacchi: fatti. Linea di vista, armi degli 8 campioni con i loro effetti (spinta, trazione, Radicato, critico doppio, Mira ferma, passo gratis di Ren), coperture che si rompono, K.O. e rientro, anteprima con probabilità, dadi animati, computer che attacca. File nuovi: src/regole/dadi.js, src/motore/tiro.js, src/motore/effetti.js.
- Regole d'attacco confermate (22 dicembre 2026): colpire apposta una copertura, muretto che non ferma la vista, mischia fino a 1 livello di differenza, macerie a 1 di movimento in più. Dettagli in docs/design.md, «Attacchi: precisazioni».
- Reazione e abilità: fatte tutte e 16 (8 base, 8 tecnomagiche), con comandi, effetti e computer che le usa. File nuovi: src/regole/abilita.js, src/motore/scena.js. Confermati: reagisce solo chi ha un'arma da mischia, scambio automatico del doppione. Altre scelte da confermare in docs/design.md, «Reazione e abilità: precisazioni».
- Fluidità confermata dall'utente (22 dicembre 2026). Provati e promossi: Hype (richiesta di ritiro e azione in più) e i quattro sponsor.
- Deciso e fatto: la Carica sfonda le coperture sulla linea (non muretti e maxischermi), il Fendente ignora il dado dell'azione Guardia.
- Fiori e schiuma a terra sono disegnati dal codice: si possono rifare in PixelLab.
- Hype completo: fatto. Guadagno (critici, dall'alto di 2 livelli, K.O., copertura rotta con un avversario dietro) e spesa (2: ritirare fino a 2 dadi; 3: un'azione in più). Il colpo di scena dello sponsor (4) è nella voce «Sponsor». Scelte minori da confermare in docs/design.md, «Hype: precisazioni».
- Computer più furbo: spende l'Hype, valuta meglio il pericolo, finisce i feriti, Ren si attiva dopo gli altri. Contro quello di prima vince circa 57-60 partite su 100. Usa ancora pochissimo Salto della cascata e Scivolata: provato un piano «entra, colpisci, torna indietro», non rende.
- Equilibrio: Varek Integrità 8 e asce a 3 dadi; Ren Guardia 1, Integrità 8, lame a 4 dadi; Nerine Integrità 9 e Fioritura a 2 Vis; Vesna Integrità 9. Deciso dall'utente: un Bastione conta 2 nelle zone solo in Guardia. In 720 partite tra computer tutti vincono tra il 43% (Nerine) e il 54% (Varek); Reel-9 46%.
- L'utente ha provato il gioco: il lancio dei dadi automatico va bene; l'attacco non deve partire da solo. Fatto: toccare un nemico mostra solo il colpo, che parte con «Attacca» (o Invio); la Carica si ferma davanti al nemico e aspetta «Attacca». Vale anche per i colpi da lontano.
- Strumenti: node tools/regole/prova_partite.mjs 400 (regole e numeri), node tools/regole/torneo.mjs 1 201 (equilibrio, o confronto tra due computer).
- Il computer non colpisce apposta le coperture.
- Sponsor: fatti (22 dicembre 2026). Zefirax (casse dai droni), Noctelia (blackout oltre 3 esagoni), Frizzalume (1 Integrità e 1 Vis a tutti), Tutelior (un avversario vale 2 punti). Si scelgono prima dello schieramento, mai lo stesso per le due squadre (deciso dall'utente). Regole in src/regole/sponsor.js, dettagli in docs/design.md, «Sponsor e colpi di scena». Tra il 48% e il 53% di vittorie in 720 partite tra computer. I marchi sono disegnati dal codice: si possono rifare in PixelLab.
- Scelta della squadra: a turno, un campione a testa (deciso dall'utente dopo la prova, al posto di 1-2-2-2-1); dal menu anche a caso. Chi comincia ogni round è automatico (deciso dall'utente): il round 1 lo apre chi ha schierato per secondo, poi ci si alterna. Chi prende il primo campione vince il 57% tra computer (55% con l'ordine di prima: differenza dentro l'incertezza). Prova: SCELTA=si node tools/regole/torneo.mjs 1 361.
- Livelli di difficoltà: fatti (22 dicembre 2026), Facile, Normale (di partenza) e Difficile, dal menu. Valori in LIVELLI, src/regole/computer.js; dettagli in docs/design.md, «Livelli di difficoltà del computer». Confronto: LIVELLI=normale,difficile node tools/regole/torneo.mjs 1 151.
- Riavvolgi di Reel-9: 2 Vis, senza azione, ma prende il posto di uno dei 2 attacchi (prima era troppo forte). Il computer lo usa poco.
- Risposte dell'utente (22 dicembre 2026): Riavvolgi di Reel-9 va benissimo; round automatici e alternati vanno benissimo; al momento non cambierebbe altro. Facile e Normale provati: difficoltà equilibrata, non si tocca (23 dicembre 2026).
- Suoni: fatti (22 dicembre 2026), creati dal codice in src/motore/suoni.js, dettagli in docs/design.md, «Suoni». Aspetto che l'utente li ascolti e dica quali cambiare. Volumi: node tools/motore/misura_suoni.mjs --scrivi.
- Effetti visivi: fatti (23 dicembre 2026), dettagli in docs/design.md, «Effetti visivi». Aspetto il giudizio dell'utente e la fluidità sul Lenovo (qualità Bassa).
- Partita online: fatta (22 dicembre 2026), provata con due browser sullo stesso computer (partita intera, pagine ricaricate a metà, rivincita, abbandono), da provare su due dispositivi veri. Menu «Online», codice di 5 lettere o link. File nuovi: src/rete/incontro.js (protocollo), src/rete/filo.js (PeerJS), src/motore/online.js (schermate), lib/peerjs/. Dettagli in docs/design.md, «Partita online». Prova: node tools/rete/prova_online.mjs 100.
- Dopo ogni modifica a src/regole/, al generatore, alla pianta «Prima serata» o a incontro.js: node tools/rete/versione.mjs (altrimenti prova_online si ferma).
- L'online non funziona dalla pagina su Claude (blocca i collegamenti esterni): serve un sito. GitHub Pages è attivo (22 dicembre 2026): https://rayuk-creator.github.io/hyperium-arena-live/ ; si aggiorna da solo a ogni push su main. Il link è in cima al README, come per Smokestack Symphony.
- Online provato dall'utente su Lenovo e smartphone (22 dicembre 2026): funziona. Chiamata in arrivo e internet che si stacca provati solo simulandoli, si ricollega da solo; dal vero restano da provare.
- Nodus Resonans: la regola resta com'è, 1 Vis a chi ci finisce l'attivazione (deciso dall'utente il 23 dicembre 2026).
- Fatti il 23 dicembre 2026, da provare dall'utente: lezione guidata «Impara a giocare», app installabile e gioco senza rete, inglese in tutto il gioco, effetti dei Nodus. Dettagli in docs/design.md, «Lezione guidata, app e lingua».
- Dopo ogni testo aggiunto o cambiato: node tools/lingua/controlla.mjs (testi nuovi tra T`…`, traduzione in src/motore/inglese.js). Dopo ogni modifica alle regole o alla lezione: node tools/regole/prova_lezione.mjs.
- Nome dello show deciso dall'utente (23 dicembre 2026): Vis-à-Vis, già su maxischermi, menu e lezione.
- Deciso dall'utente: più avanti il gioco va su itch.io (per questo serve l'inglese). Manca lo zip per itch.io con i soli file che servono al gioco.
- Cosa rimane:
  1. Risposte dell'utente: applausi e suoni, scossa, effetti delle abilità, fluidità sul Lenovo, scelta con un campione a testa, online con una chiamata vera o senza internet; scelte minori di «Reazione e abilità: precisazioni»; e ora lezione, app, inglese, Nodus.
  2. PixelLab: siepe, schiuma e marchi degli sponsor, prompt in docs/arene/prompt-pixellab.md (Famiglie 9 e 10), uno alla volta. Siepe finita: 9a intatta e 9b rovinata approvate e nel gioco dal 23 dicembre 2026 (STATO.md «Siepe di neon»). Schiuma: 9c intatta approvata e nel gioco dal 23 dicembre 2026 (STATO.md «Schiuma indurita»). Prossima: 9d, schiuma rovinata, con «Create S-XL image (Pro)» 64 × 64 senza «No background» e assets/arene/studio-zenit/schiuma/schiuma.png come riferimento; poi va resa ripetibile e messa al posto delle crepe disegnate da tramaBolle in src/motore/scena.js.
  3. Gli altri 3 scenari (Furto in diretta, Segnale disturbato, Gran finale): mancano Nucleo, console, portali, campi di forza, piattaforme mobili e ascensori, sia regole sia grafica.
  4. Facoltativi: musica, campioni di riserva.

Metodo per le facce: «Create S-XL image (Pro)», una faccia alla volta, minimo 40 pixel per lato, No background spento, immagine di stile della stessa misura (lato-1-1.png ingrandito a pixel più vicino, in coperture/riferimenti-stile/) copiando solo contorno e ombreggiatura. PixelLab lascia spesso trasparenti le parti scure o bianche: si riempiono o si ricostruiscono. Le trame geometriche regolari le disegna uno script con i colori di PixelLab. Le texture si usano a grandezza vera quando si può. Ti mando l'immagine in chat: controllala cella per cella, mostrami l'anteprima, e dopo la mia approvazione salva i PNG, aggiorna STATO.md e fai commit e push.

Metodo per gli oggetti (Nodus, droni, decorazioni): oggetto PixelLab a una direzione, low top-down, contorno scuro, ombreggiatura media, dettaglio alto, sfondo trasparente; prima fermo, poi l'animazione solo se serve. Movimento, bagliore e ombra li fa il motore. Ti mando lo zip: controllalo, mostrami l'anteprima sul terreno accanto a un campione, anche a grandezza vera. Niente forme che ricordano film o giochi famosi.

Regole per gli sprite dei campioni in PixelLab: 80 × 80, 8 direzioni, low top-down; direzioni sbagliate si ricavano specchiando l'opposta; effetti piccoli solo all'impatto, "keeps original colors", arma sotto la testa; K.O. e Vittoria solo verso sud; frame: attesa 4, corsa 6, attacco 8, colpo subito 4, K.O. 6, vittoria 6; controllo frame per frame, tutto salvato nel repository con STATO.md aggiornato; riferimenti di altri artisti reinterpretati in disegni originali e non salvati.

Per la prova nel motore leggi anche la sezione Tecnica di docs/design.md e tutto STATO.md dello Studio Zenit (regole per il motore).

Continuiamo da «Cosa rimane».
```
