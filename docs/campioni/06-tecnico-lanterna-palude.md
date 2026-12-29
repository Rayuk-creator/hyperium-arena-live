# Ilka Moor, «la Lanterna della Palude»

- **Ruolo:** Tecnico
- **Concept di riferimento:** guaritrice della palude, da un'immagine di un altro artista (@conceptonaut, «The Salamander»). Del riferimento restano solo le idee generali: una guaritrice robusta della palude, un grosso contenitore di vetro pieno di rimedio verde sulla schiena e una lanterna che sparge vapore curativo. Il disegno del gioco è originale: niente bastone, niente maschera e niente sfera gigante. La lanterna diventa un drone, il rimedio un gel che si spara con una lancia a spruzzo collegata al serbatoio.
- **Sponsor di provenienza:** Mirevita (inventato), clinica biotecnologica costruita sulle paludi fuori città, che distilla un gel curativo dalle alghe cariche di Vis. Ilka raccoglieva le alghe nei canali; ora rimette in piedi i campioni in diretta. Il serbatoio sulla schiena è collegato con un tubo alla lancia a gel; il drone-lanterna riposa in un supporto sulla spallina dello zaino.
- **Frase di presentazione dello show:** «Fango, vapore e un sorriso: la palude rimette tutti in piedi!»

> Nome e frase sono proposte, da confermare.

## Statistiche

| Passo | Guardia | Integrità | Vis |
|---|---|---|---|
| 4 | 2 | 8 | 3 |

Il profilo è quello del Tecnico nel documento di design. Come ogni Tecnico, quando hackera una console tira 4 dadi invece di 3 (69% invece di 50%).

## Attacco: Lancia a gel

- **Dadi:** 3
- **Gittata:** 4
- **Effetto:** nessuno. Si può usare anche contro un nemico adiacente.

## Abilità base: Gel curativo

- **Costo:** 1 azione, una volta per attivazione
- **Effetto:** sceglie una di queste due cose:
  - **Cura:** un alleato adiacente, o lei stessa, recupera 2 Integrità (non oltre il massimo) e perde lo stato Radicato, se ce l'ha.
  - Vale a 1 livello di differenza al massimo, come la mischia (corretto il 29 dicembre 2026): da una torre non si cura chi sta a terra.
  - **Riparazione:** una copertura adiacente recupera 2 punti di resistenza (non oltre la resistenza di partenza). Vale anche per le Siepi di neon della Serra Viva. Le macerie non si riparano: una copertura rotta resta rotta.

## Abilità tecnomagica: Lanterna di vapore

- **Costo:** 1 azione + 2 Vis, una volta per attivazione
- **Effetto:** manda il drone-lanterna in un esagono entro 4 esagoni, in linea di vista. Il drone resta lì fino all'inizio della sua prossima attivazione e sparge vapore medico su quell'esagono e sui 6 intorno (7 in tutto, sullo stesso livello).
  - Subito: ogni alleato dentro l'area, lei compresa, recupera 1 Integrità.
  - Finché il drone resta: un alleato che finisce la propria attivazione dentro l'area recupera 1 Integrità.
  - Non oltre il massimo di Integrità. I nemici non sono toccati.
- Il drone non blocca né il passaggio né la linea di vista, non occupa l'esagono e non si può attaccare. Sparisce se Ilka va K.O.

## Conti (calcolati con le regole dei dadi del documento di design)

Danno medio per attacco; tra parentesi la probabilità di fare almeno 1 danno.

| Attacco | Dadi | Guardia 0 | Guardia 1 | Guardia 2 | Guardia 3 |
|---|---|---|---|---|---|
| Lancia a gel | 3 | 1,50 (88%) | 1,12 (73%) | 0,83 (58%) | 0,61 (46%) |
| Lancia a gel dall'alto | 4 | 2,00 (94%) | 1,58 (84%) | 1,22 (72%) | 0,94 (60%) |

- **Il suo lavoro non è il danno:** tiene in piedi la squadra e prende le console. Il Gel curativo ridà 2 Integrità a ogni attivazione: più di quanto un colpo medio di quasi tutti i campioni toglie a un bersaglio con Guardia 1.
- **Cura nella partita:** in 5 attivazioni il Gel ridà fino a 10 Integrità. La Lanterna di vapore, usata 2–3 volte, ridà di solito 2–4 Integrità ogni volta (1 subito a 2 alleati vicini, più 1 a chi finisce l'attivazione nell'area).
- **Console:** con 2 azioni Interagisci nella stessa attivazione prende una console almeno una volta nel 90% dei casi (contro il 75% degli altri campioni).
- **Coperture:** con la Riparazione rimette in sesto una cassa colpita (resistenza 3) o una Siepe di neon (resistenza 2) prima che si rompa.
- **Con la Serra Viva:** ripara le siepi e toglie lo stato Radicato agli alleati se l'avversario ha anche lui la Serra.
- **Per lei:** con Guardia 2 e Integrità 8 resiste un po' più degli Arcanisti. Il Lupo Rovente le fa in media 1,20 danni a colpo (2,30 con il Fendente rovente), Reel-9 con Mira ferma 1,65, il Mastodonte 0,83 (1,22 con la Carica).
- **Vis:** parte con 1 e ne guadagna 1 all'inizio di ogni attivazione, quindi alla prima attivazione ha già 2 Vis e può usare subito la Lanterna. Dopo torna a 0, quindi la riusa un'attivazione sì e una no (prima, terza e quinta), più spesso se finisce le attivazioni su un Nodus Resonans.

## Sprite PixelLab

**Impostazioni:** le stesse degli altri campioni: 80 × 80, 8 direzioni, vista dall'alto bassa (low top-down), contorno scuro, ombreggiatura media, dettaglio alto.

Scelte del disegno: niente viola (riservato ai Nodus Resonans) e niente giallo acceso (è il colore della Vis); il gel curativo è verde menta, per non confondersi con il ciano e il bianco dei fiori della Serra Viva. Nessuna croce sul bracciale: il simbolo medico è una goccia con una foglia. Prima prova (21 dicembre 2026) scartata: sembrava un uomo tozzo con la maschera antigas sul viso, tutto oliva; ora è una donna con il viso scoperto, il cappuccio abbassato e la giacca terracotta (non verde acqua, che è il colore della Serra Viva). Il drone-lanterna non è nello sprite (sulla spallina c'è solo il supporto vuoto): è un oggetto a parte, disegnato e mosso dal motore 3D.

```
middle-aged swamp healer woman of a cyberpunk arena show, broad-shouldered, average height, warm brown skin, kind face clearly visible with a gentle smile, thick dark braid over her left shoulder with small brass beads, hood pulled down on her back, round brass goggles on her forehead, short terracotta-orange oilskin jacket with rolled-up sleeves, dark olive-green rubber waders with patches, white armband with a green drop-and-leaf symbol, large rounded glass-and-brass backpack tank full of glowing mint-green healing gel, coiled rubber hose from the tank to a short brass spray wand with a mint-green nozzle in her right hand held at hip height, empty round brass cradle on her left shoulder strap, muddy brown boots, calm caring stance, HD-2D pixel art
```

L'arma è la lancia a gel (una lancia a spruzzo d'ottone) nella mano destra, tenuta all'altezza dei fianchi. Nessuna arma sopra la testa. Il colpo in volo, il vapore e il drone-lanterna li disegna il motore 3D.

### Animazioni

PixelLab accetta solo numeri pari e aggiunge da solo la posa di partenza: impostando 4, 6 e 8 escono 5, 7 e 9 frame.

- **Attesa** (4 frame, 8 direzioni):
  `calm idle, breathing softly, the green gel in the backpack tank glows gently, the braid sways slightly, keeps original colors`
- **Corsa** (6 frame, 8 direzioni):
  `steady run, leaning forward, spray wand held low at her side, braid swinging, keeps original colors`
- **Attacco – Lancia a gel** (8 frame, 8 direzioni):
  `raises the brass spray wand forward at chest height and sprays a short jet, small recoil, small green splash only at the nozzle, then lowers the arm, keeps original colors`
- **Colpo subito** (4 frame, 8 direzioni):
  `takes a hit, flinches back one step, recovers to calm stance, keeps original colors`
- **K.O.** (6 frame, solo sud):
  `drops to her knees and slumps forward, the gel tank stops glowing`
- **Vittoria** (6 frame, solo sud):
  `holds the spray wand at her hip and waves to the crowd with her left hand at shoulder height, then gives a small nod, no flash, keeps original colors`
- **Gel curativo** (6 frame, 8 direzioni, facoltativa):
  `bends forward and points the spray wand down at waist height, a small green drop at the nozzle, then straightens up, keeps original colors`

La Lanterna di vapore usa l'animazione del Gel curativo (o l'attacco, se il Gel non viene bene): il drone che vola via e il vapore li disegna il motore 3D. Il colore della squadra non va nello sprite: è un anello luminoso sotto i piedi disegnato dal motore 3D.

**Stato:** sprite, animazioni e drone completi (21 dicembre 2026); controllo frame per frame in [assets/sprites/lanterna-palude/STATO.md](../../assets/sprites/lanterna-palude/STATO.md).

### Oggetto: drone-lanterna

32 × 32, una sola direzione perché è rotondo; il motore 3D lo fa ondeggiare in aria e aggiunge il vapore. Prompt usato (seconda versione, la prima sembrava un insetto d'ottone):

```
big round glass globe on top glowing mint green, four small spinning propeller rings
```
