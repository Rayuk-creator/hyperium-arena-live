# Ysolde Kray, «l'Occhio Cremisi»

> **In riserva (20 dicembre 2026):** sostituita come Cecchino del lancio da [Reel-9, «il Riavvolgitore»](../03-cecchino-riavvolgitore.md). Scheda tenuta per un aggiornamento; sprite mai generati.

- **Ruolo:** Cecchino
- **Concept di riferimento:** guerriera dai capelli rossi, con lo scettro con l'occhio e lo spadone
- **Sponsor di provenienza:** Iridal Optics (inventato), fabbrica di lenti caricate di Vis. Lo scettro è un loro prototipo: l'«occhio» in cima è una lente che concentra la Vis in un raggio.
- **Frase di presentazione dello show:** «Se vedete un lampo rosso sui tetti, è già troppo tardi!»

> Nome e frase sono proposte, da confermare. I dettagli dell'aspetto vanno controllati sull'immagine di riferimento.

## Statistiche

| Passo | Guardia | Integrità | Vis |
|---|---|---|---|
| 4 | 1 | 7 | 4 |

Ha una Vis massima di 4 (gli altri campioni fatti finora ne hanno 3) perché la sua abilità tecnomagica costa 3.

## Attacco 1: Scettro ottico

- **Dadi:** 4
- **Gittata:** 8
- **Mira ferma:** se in questa attivazione non ha ancora usato l'azione Muovi, tira 1 dado in più.
- **Limite:** non si può usare se c'è un nemico in un esagono adiacente.

## Attacco 2: Spadone

- **Dadi:** 3
- **Gittata:** 1 (mischia)
- **Effetto:** quando lo usa come Reazione, non perde il dado (tira 3 dadi invece di 2).

## Abilità base: Marchio di luce

- **Costo:** 1 azione, una volta per attivazione
- **Effetto:** sceglie un nemico in linea di vista entro 8 esagoni. Fino alla fine del round, le coperture danno a quel nemico 1 dado di difesa in meno (una cassa non gli dà niente, un muretto blindato solo +1).

## Abilità tecnomagica: Colpo dell'Occhio

- **Costo:** 1 azione + 3 Vis, una volta per attivazione
- **Effetto:** attacca con lo Scettro ottico tirando 6 dadi, con gittata 12. Non riceve il bonus di Mira ferma. Vetrate e pannelli olografici sulla linea di tiro si rompono e non danno difesa. L'attacco conta come uno dei 2 attacchi dell'attivazione.
- **Ritmo:** parte con 1 Vis e ne guadagna 1 per attivazione, quindi il primo Colpo dell'Occhio arriva alla seconda attivazione, poi circa ogni 3 (prima se chiude le attivazioni su un Nodus Resonans).

## Conti (calcolati con le regole dei dadi del documento di design)

Danno medio per attacco, tra parentesi la probabilità di fare almeno 1 danno.

| Attacco | Dadi | Guardia 0 | Guardia 1 | Guardia 2 | Guardia 3 |
|---|---|---|---|---|---|
| Scettro, dopo essersi mossa | 4 | 2,00 (94%) | 1,58 (84%) | 1,22 (72%) | 0,94 (60%) |
| Scettro con Mira ferma | 5 | 2,50 (97%) | 2,05 (91%) | 1,65 (82%) | 1,31 (72%) |
| Colpo dell'Occhio | 6 | 3,00 (98%) | 2,53 (95%) | 2,10 (89%) | 1,72 (81%) |
| Colpo dell'Occhio dall'alto | 7 | 3,50 (99%) | 3,02 (97%) | 2,57 (93%) | 2,16 (87%) |
| Spadone (anche in Reazione) | 3 | 1,50 (88%) | 1,12 (73%) | 0,83 (58%) | 0,61 (46%) |

- **Contro il Corridore (Guardia 0, Integrità 6):** due colpi con Mira ferma fanno in media 5 danni: quasi un K.O. in una sola attivazione.
- **Contro il Lupo Rovente (Guardia 1, Integrità 9):** circa 2–3 attivazioni. Se il Lupo è dietro una cassa (Guardia 1 + 1 = 2), il Marchio di luce gli toglie il dado della copertura.
- **Contro il Mastodonte (Guardia 3, Integrità 12):** 1,31 danni a colpo con Mira ferma: con lui conviene contendere le zone, non sparargli.
- **Per lei:** con Integrità 7 e Guardia 1, il Lupo Rovente le fa in media 2,16 danni a colpo, quindi la mette K.O. in circa 2 attivazioni, in una se usa il Fendente rovente. Deve stare in alto e lontano; lo Spadone in Reazione è la sua ultima difesa.

## Sprite PixelLab

**Impostazioni:** le stesse degli altri campioni: 80 × 80, 8 direzioni, vista dall'alto bassa (low top-down), contorno scuro, ombreggiatura media, dettaglio alto.

```
slender red-haired woman marksman, cyberpunk arena champion, long crimson braid, light armor of crimson and black plates over a dark bodysuit, silver shoulder guard on one side, small yellow glowing monocle visor over one eye, long silver scepter-rifle held low in both hands with a large round optical lens at the tip glowing yellow like an eye, slim greatsword sheathed diagonally across her back, short torn crimson cape, calm alert stance, HD-2D pixel art
```

Lo spadone sta sulla schiena, così in mano c'è una sola arma ed è più difficile che PixelLab mescoli le armi tra le direzioni (come era successo con le asce del Lupo Rovente).

### Animazioni

PixelLab accetta solo numeri pari e aggiunge da solo la posa di partenza: impostando 4, 6 e 8 escono 5, 7 e 9 frame.

- **Attesa** (4 frame, 8 direzioni):
  `calm breathing ready stance, scepter-rifle held low in both hands, the yellow lens pulses softly, cape sways, keeps original colors`
- **Corsa** (6 frame, 8 direzioni):
  `light fast run, scepter-rifle held low across the body, braid and cape flowing, keeps original colors`
- **Attacco – Scettro ottico** (8 frame, 8 direzioni):
  `raises the scepter-rifle to chest height and fires, small yellow flash only at the lens tip, slight recoil, returns to ready stance, keeps original colors`
- **Attacco – Spadone** (8 frame, 8 direzioni, facoltativa):
  `draws the greatsword from her back and makes one quick horizontal slash at chest height, small spark only at the impact, keeps original colors`
- **Colpo subito** (4 frame, 8 direzioni):
  `takes a hit, flinches back one step, recovers to ready stance, keeps original colors`
- **K.O.** (6 frame, solo sud):
  `falls to her knees defeated, head bowed, scepter-rifle on the ground, the lens goes dark`
- **Vittoria** (6 frame, solo sud):
  `plants the scepter-rifle upright beside her and raises her free fist to the crowd, keeps original colors`

Il raggio dello Scettro ottico e il Colpo dell'Occhio non vanno nello sprite: li disegna il motore 3D (raggio giallo dalla lente al bersaglio), così restano uguali in tutte le direzioni. Se l'Attacco – Spadone esce confuso, nel gioco si può usare l'Attacco con lo scettro anche in mischia, con un lampo diverso.

Il colore della squadra non va nello sprite: è un anello luminoso sotto i piedi disegnato dal motore 3D.
