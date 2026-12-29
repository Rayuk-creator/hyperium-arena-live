# Reel-9, «il Riavvolgitore»

- **Ruolo:** Cecchino
- **Concept di riferimento:** robot retro a tema audio e cassette (idea presa da un'immagine di un altro artista; il disegno è nuovo e originale)
- **Sponsor di provenienza:** Vintavox (inventato), vecchia casa di registrazione che ha trasformato i suoi automi da studio in campioni dell'arena. Reel-9 registrava le puntate dello show; ora le «riavvolge».
- **Frase di presentazione dello show:** «Ha già visto come finisce questa puntata. E la riavvolge quando vuole!»

> Nome e frase sono proposte, da confermare.

## Statistiche

| Passo | Guardia | Integrità | Vis |
|---|---|---|---|
| 4 | 1 | 7 | 3 |

## Attacco 1: Fucile a bobina

- **Dadi:** 4
- **Gittata:** 8
- **Mira ferma:** se in questa attivazione non ha ancora usato l'azione Muovi, tira 1 dado in più.
- **Limite:** non si può usare se c'è un nemico in un esagono adiacente, a 1 livello di differenza al massimo. Chi sta ai piedi della torre non può colpirlo in mischia e non gli impedisce di sparare (corretto il 29 dicembre 2026).

## Attacco 2: Calcio del fucile

- **Dadi:** 3
- **Gittata:** 1 (mischia)
- **Effetto:** quando lo usa come Reazione, non perde il dado (tira 3 dadi invece di 2).

## Abilità base: Registrazione

- **Costo:** 1 azione, una volta per attivazione
- **Effetto:** sceglie un nemico in linea di vista entro 8 esagoni e lo «registra». Fino alla fine del round, le coperture danno a quel nemico 1 dado di difesa in meno (una cassa non gli dà niente, un muretto blindato solo +1).

## Abilità tecnomagica: Riavvolgi

- **Costo:** 2 Vis, nessuna azione, ma prende il posto di uno dei 2 attacchi; una volta per attivazione, anche dopo aver finito le azioni (cambiato il 22 dicembre 2026: con due attacchi e ritorno era troppo forte nella prova dell'utente)
- **Effetto:** torna nell'esagono (e al livello) in cui ha iniziato l'attivazione. Non provoca Reazioni, non subisce danni da caduta e non passa per gli esagoni in mezzo. Se l'esagono di partenza è occupato, non si può usare.
- **A cosa serve:** esce dalla copertura, spara e torna al riparo; oppure scende a hackerare una console e ritorna sul tetto. Parte con 1 Vis e ne guadagna 1 per attivazione, quindi può riavvolgere dalla seconda attivazione in poi, circa un'attivazione sì e una no.

## Conti (calcolati con le regole dei dadi del documento di design)

Danno medio per attacco, tra parentesi la probabilità di fare almeno 1 danno.

| Attacco | Dadi | Guardia 0 | Guardia 1 | Guardia 2 | Guardia 3 |
|---|---|---|---|---|---|
| Fucile, dopo essersi mosso | 4 | 2,00 (94%) | 1,58 (84%) | 1,22 (72%) | 0,94 (60%) |
| Fucile con Mira ferma | 5 | 2,50 (97%) | 2,05 (91%) | 1,65 (82%) | 1,31 (72%) |
| Fucile con Mira ferma, dall'alto | 6 | 3,00 (98%) | 2,53 (95%) | 2,10 (89%) | 1,72 (81%) |
| Calcio del fucile (anche in Reazione) | 3 | 1,50 (88%) | 1,12 (73%) | 0,83 (58%) | 0,61 (46%) |

- **Contro il Corridore (Guardia 1, Integrità 8):** due colpi con Mira ferma fanno in media 4,1 danni: circa 2 attivazioni.
- **Contro il Lupo Rovente (Guardia 1, Integrità 8):** circa 2 attivazioni. Se il Lupo è dietro una cassa (Guardia 1 + 1 = 2), la Registrazione gli toglie il dado della copertura.
- **Contro il Mastodonte (Guardia 3, Integrità 12):** 1,31 danni a colpo con Mira ferma: con lui conviene contendere le zone, non sparargli.
- **Per lui:** con Integrità 7 e Guardia 1, il Lupo Rovente gli fa in media 1,55 danni a colpo, quindi lo mette K.O. in 2–3 attivazioni. Riavvolgi è la sua via di fuga: se il Lupo arriva adiacente, Reel-9 torna dove aveva iniziato senza subire Reazioni.

## Sprite PixelLab

**Impostazioni:** le stesse degli altri campioni: 80 × 80, 8 direzioni, vista dall'alto bassa (low top-down), contorno scuro, ombreggiatura media, dettaglio alto.

```
lanky retro-futuristic automaton sniper, cyberpunk arena champion, boxy head shaped like a small reel-to-reel tape recorder with two tape reels behind a glass window as eyes, the right reel glowing yellow, cream and teal enamel body panels with orange trim, slim jointed metal limbs, thick coiled black audio cable along the spine, small analog VU meter dial on the chest, long slim rifle with a round tape-reel magazine, held low in both hands, calm alert stance, HD-2D pixel art
```

Il fucile è l'unica arma in mano: niente seconda arma, così PixelLab non ha niente da mescolare tra le direzioni.

Sprite generati il 20 dicembre 2026: [`assets/sprites/riavvolgitore/`](../../assets/sprites/riavvolgitore/), stato in [`STATO.md`](../../assets/sprites/riavvolgitore/STATO.md).

### Animazioni

PixelLab accetta solo numeri pari e aggiunge da solo la posa di partenza: impostando 4, 6 e 8 escono 5, 7 e 9 frame.

- **Attesa** (4 frame, 8 direzioni):
  `calm idle, rifle held low in both hands, the tape reels in the head spin slowly, the yellow reel glows softly, keeps original colors`
- **Corsa** (6 frame, 8 direzioni):
  `light fast mechanical run, rifle held low across the body, audio cable swaying, keeps original colors`
- **Attacco – Fucile a bobina** (8 frame, 8 direzioni):
  `raises the rifle to chest height and fires, small yellow flash only at the muzzle, slight recoil, returns to ready stance, keeps original colors`
- **Attacco – Calcio del fucile** (6 frame, 8 direzioni, facoltativa):
  `quick forward jab with the rifle stock at chest height, small spark only at the impact, keeps original colors`
- **Colpo subito** (4 frame, 8 direzioni):
  `takes a hit, flinches back one step, recovers to ready stance, keeps original colors`
- **K.O.** (6 frame, solo sud):
  `collapses to his knees, head drooping, the reels stop spinning and the yellow light goes dark, rifle on the ground`
- **Vittoria** (6 frame, solo sud), testo corretto dopo il primo export:
  `lowers the rifle to his side and bows deeply to the crowd, upper body bending forward, then straightens up, no flash, keeps original colors`

Riavvolgi non ha un'animazione sua: nel gioco si fa scorrere al contrario la Corsa, con una scia gialla disegnata dal motore 3D. Anche il colpo del fucile (proiettile o raggio giallo) lo disegna il motore.

Il colore della squadra non va nello sprite: è un anello luminoso sotto i piedi disegnato dal motore 3D.
