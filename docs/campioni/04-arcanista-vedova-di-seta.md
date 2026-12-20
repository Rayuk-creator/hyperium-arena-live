# Vesna Thale, «la Vedova di Seta»

- **Ruolo:** Arcanista
- **Concept di riferimento:** dama ragno
- **Sponsor di provenienza:** Filamenta (inventato), azienda di fibre intelligenti caricate di Vis. Vesna era il volto delle loro pubblicità; ora è la diva dello show. I fili che lancia e le zampe meccaniche sulla schiena sono prototipi Filamenta, e i suoi piccoli droni proiettano il doppione olografico.
- **Frase di presentazione dello show:** «Sorridete, siete già nella sua tela!»

> Nome e frase sono proposte, da confermare. L'aspetto (e quindi il prompt PixelLab) è **provvisorio**: va controllato sull'immagine di riferimento.

## Statistiche

| Passo | Guardia | Integrità | Vis |
|---|---|---|---|
| 4 | 1 | 8 | 3 |

## Attacco: Filo uncinato

- **Dadi:** 3
- **Gittata:** 6
- **Effetto:** se fa almeno 1 danno, il bersaglio viene tirato di 1 esagono verso la Vedova; di 2 esagoni se almeno un critico non viene annullato. Se l'esagono in cui dovrebbe finire è occupato, bloccato (muro, copertura, campo di forza) o più alto di quello del bersaglio, il bersaglio si ferma prima: la trazione non fa mai salire di livello. Se viene tirato giù da un bordo, valgono le normali regole di caduta (1 danno per ogni livello oltre il primo).
- Si può usare anche contro un nemico adiacente (in quel caso non c'è trazione).

## Abilità base: Filo d'ascesa

- **Costo:** 1 azione, una volta per attivazione
- **Effetto:** si muove fino a 3 esagoni e può salire fino a 2 livelli senza scale, rampe o costo in più. Scendere durante il Filo d'ascesa non fa danni da caduta. Non provoca Reazioni.
- Differenza con il Balzo del lupo: il Lupo cambia 1 livello, la Vedova arriva sui tetti.

## Abilità tecnomagica: Doppione in scena

- **Costo:** 1 azione + 2 Vis, una volta per attivazione
- **Effetto:** i suoi droni proiettano un doppione olografico in un esagono libero entro 4 esagoni, in linea di vista. Il doppione resta fino all'inizio della sua prossima attivazione:
  - occupa l'esagono e blocca il passaggio dei nemici (non la linea di vista, non dà copertura);
  - non conta per il controllo delle zone e non può essere attaccato;
  - **Scambio:** una volta, quando un nemico dichiara un attacco contro la Vedova, prima del tiro lei si scambia di posto con il doppione. L'attacco va a vuoto (conta comunque come attacco usato dal nemico) e il doppione sparisce.
- Il doppione sparisce anche se la Vedova va K.O.

## Conti (calcolati con le regole dei dadi del documento di design)

Danno medio per attacco; tra parentesi la probabilità di fare almeno 1 danno (= di tirare il bersaglio di almeno 1 esagono) e, dopo la barra, la probabilità di un critico non annullato (= trazione di 2 esagoni).

| Attacco | Dadi | Guardia 0 | Guardia 1 | Guardia 2 | Guardia 3 |
|---|---|---|---|---|---|
| Filo uncinato | 3 | 1,50 (88% / 42%) | 1,12 (73% / 36%) | 0,83 (58% / 31%) | 0,61 (46% / 27%) |
| Filo uncinato dall'alto | 4 | 2,00 (94% / 52%) | 1,58 (84% / 45%) | 1,22 (72% / 40%) | 0,94 (60% / 35%) |

- **Il suo lavoro non è il danno:** con 2 Fili uncinati può togliere un avversario da una zona, staccarlo dal Nucleo o portarlo nella gittata di un alleato. Contro il Mastodonte (Guardia 3) lo tira fuori da una zona nel 46% dei casi a colpo, il 71% con due colpi.
- **Bordi:** un nemico sul bordo di una passerella (livello 2), tirato verso la Vedova che sta più in basso dall'altra parte del vuoto, cade di 2 livelli e prende 1 danno in più. Al contrario, dall'alto (dopo un Filo d'ascesa) tira 4 dadi invece di 3.
- **Contro il Corridore (Guardia 0, Integrità 6):** può strappargli il Nucleo di mano solo mandandolo K.O., ma con il Filo lo allontana dalla porta di trasmissione di 1–2 esagoni nell'88% dei casi.
- **Per lei:** con Guardia 1 e Integrità 8, il Lupo Rovente le fa in media 2,16 danni a colpo (circa 2 attivazioni per il K.O.) e Reel-9 con Mira ferma 2,05. Lo Scambio del Doppione le fa saltare un attacco intero, per esempio il Fendente rovente.
- **Vis:** parte con 1 e ne guadagna 1 a ogni attivazione, quindi il Doppione arriva dalla seconda attivazione, poi circa un'attivazione sì e una no.

## Sprite PixelLab

**Impostazioni:** le stesse degli altri campioni: 80 × 80, 8 direzioni, vista dall'alto bassa (low top-down), contorno scuro, ombreggiatura media, dettaglio alto.

Prompt **provvisorio**, da correggere sull'immagine di riferimento:

```
slender elegant woman, cyberpunk arena show diva, sleek black bodysuit with thin silver web-pattern lines, short dark bob haircut, black half-mask with a cluster of small glowing yellow eyes, four slim black mechanical spider legs folded up behind her shoulders from a small backpack, silver thread-spool gauntlet on the right wrist, short asymmetric black skirt with silver trim, high heeled boots, empty hands, poised confident stance, HD-2D pixel art
```

Niente arma in mano: l'attacco è un filo che parte dal guanto, e il filo lo disegna il motore 3D. Così PixelLab non ha niente da mescolare tra le direzioni. Le zampe meccaniche restano piegate dietro le spalle, sotto l'altezza della testa.

### Animazioni

PixelLab accetta solo numeri pari e aggiunge da solo la posa di partenza: impostando 4, 6 e 8 escono 5, 7 e 9 frame.

- **Attesa** (4 frame, 8 direzioni):
  `elegant idle, weight shifting slightly, the mechanical spider legs twitch softly behind her shoulders, keeps original colors`
- **Corsa** (6 frame, 8 direzioni):
  `light graceful run, leaning forward, spider legs folded behind her back, keeps original colors`
- **Attacco – Filo uncinato** (8 frame, 8 direzioni):
  `flicks her right hand forward at chest height, then pulls it back toward herself, small yellow spark only at the gauntlet, spider legs stay folded, keeps original colors`
- **Colpo subito** (4 frame, 8 direzioni):
  `takes a hit, flinches back one step, recovers to poised stance, keeps original colors`
- **K.O.** (6 frame, solo sud):
  `sinks to her knees defeated, head bowed, the spider legs droop to the ground and the yellow eyes go dark`
- **Vittoria** (6 frame, solo sud):
  `takes a graceful theatrical bow to the crowd, one arm extended to the side, spider legs open slightly behind her, keeps original colors`
- **Filo d'ascesa** (6 frame, 8 direzioni, facoltativa):
  `short high leap upward, the spider legs push off the ground, lands softly in a crouch, keeps original colors`

Il filo dell'attacco (linea gialla dal guanto al bersaglio) e il Doppione in scena non vanno nello sprite: il doppione è lo stesso sprite reso semitrasparente con un tremolio olografico dal motore 3D. Se il Filo d'ascesa esce confuso, si fa come il Balzo del lupo: corsa più un arco di salto disegnato dal codice.

Il colore della squadra non va nello sprite: è un anello luminoso sotto i piedi disegnato dal motore 3D.
