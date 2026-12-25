# Tibor Hask, «la Crisalide»

> Nome, frase, abilità e spada sola confermati dall'utente il 25 dicembre 2026. Le regole sono pronte nel ramo `campioni-nuovi` (`NUOVI` in `src/regole/campioni.js`); nel gioco si vedrà quando avrà gli sprite.

- **Ruolo:** Bastione (il secondo, con Okoro Varr)
- **Concept di riferimento:** vecchio spadaccino in un'armatura da bruco, da un'immagine di un altro artista (non salvata nel repository). Restano solo le idee generali: un guerriero anziano, un'armatura viva a segmenti, una spada enorme. Il disegno del gioco è originale.
- **Sponsor di provenienza:** Exuvia (inventato), laboratorio che coltiva corazze vive: crescono addosso a chi le porta e ogni tanto fanno la muta. Tibor porta la prima mai riuscita, da quarant'anni.
- **Frase di presentazione dello show:** «Ha cambiato pelle cento volte, e nessuno ha mai visto cosa c'è sotto!»

## Statistiche

| Passo | Guardia | Integrità | Vis |
|---|---|---|---|
| 3 | 2 | 12 | 3 |

Un dado di Guardia in meno di Okoro: protegge il posto, non è un muro. Come tutti i Bastioni conta 2 nelle zone solo in Guardia.

## Attacco: Spadone

- **Dadi:** 3
- **Gittata:** 1 (mischia)
- **Effetto:** quando lo usa come Reazione non perde il dado (tira 3 dadi invece di 2).

## Abilità base: Zampe a terra

- **Costo:** 1 azione, una volta per attivazione
- **Effetto:** fino alla sua prossima attivazione le zampe della corazza si piantano nel pavimento:
  - non può essere spinto né tirato;
  - per i nemici, uscire da un esagono adiacente a lui costa 1 di movimento in più.
- **Precisazioni (Claude, da rivedere giocando):** il costo vale per Muovi e per la Carica del Mastodonte, non per le altre abilità di movimento (come per le Reazioni); solo a 1 livello di differenza al massimo; più esagoni accanto si pagano uno per uno; con un Muovi intero un esagono si fa sempre, anche da Radicato.

## Abilità tecnomagica: Muta

- **Costo:** 1 azione + 2 Vis, una volta per attivazione
- **Effetto:** esce dalla corazza vecchia e si sposta fino a 2 esagoni, senza provocare Reazioni e senza salire di livello. Prima di muoversi si libera di Radicato e Registrazione.
- **Guscio vuoto:** nell'esagono di partenza resta il guscio, che vale come una cassa (+1 dado di difesa, resistenza 3). Uno alla volta: il nuovo fa sparire il vecchio. Non resta su Nodus, scale e blocchi di schiuma: lì si sposta soltanto. Rotto sparisce, senza macerie, e resta in campo anche se Tibor va K.O.
- **Scendendo** valgono le normali regole di caduta.

## Differenze da Okoro

| | Okoro | Tibor |
|---|---|---|
| Guardia | 3 | 2 |
| Con i nemici | li spinge via | li trattiene vicino |
| Con gli alleati | li ripara dai colpi da lontano | lascia una copertura dove serve |
| Movimento | Carica, per attaccare | Muta, per liberarsi e spostarsi |
| Punto debole | lento, si aggira | si colpisce da lontano |

## Conti (dalla tabella «Danno atteso» del documento di design)

- **Spadone, anche in Reazione:** contro Guardia 1 fa 1,12 danni medi (73% di farne almeno 1), contro Guardia 2 0,83 (58%), contro Guardia 3 0,61 (46%).
- **Per lui:** un attacco da 4 dadi gli fa 1,22 danni medi (72%), contro 0,94 (60%) di Okoro; in Guardia anche lui scende a 0,94.
- **Vis:** ne ha 2 già alla prima attivazione, quindi può usare la Muta alla prima, alla terza e alla quinta.

## Da decidere e provare

- Niente power creep: danni, K.O. e punti a partita non devono salire (docs/design.md, «Ruoli»).
- Da guardare: la zona tenuta insieme da Okoro e Tibor nella stessa squadra, e il guscio che chiude un passaggio stretto.

## Sprite PixelLab (dal 14 gennaio 2027)

**Impostazioni:** le stesse degli altri campioni: 80 × 80, 8 direzioni, vista dall'alto bassa (low top-down), contorno scuro, ombreggiatura media, dettaglio alto.

Diverso dal riferimento: una spada sola e d'acciaio scuro (non due verdi e luminose), testa scoperta con la barba grigia intrecciata (niente cupola luminosa, codino e occhiali), nessun bruco dietro, spuntoni di rame corti, verde bottiglia e ardesia. Diverso dagli altri campioni: niente avorio e zanne (Okoro), niente zampe sui fianchi (Vesna: le «zampe» sono gli artigli di rame degli stivali), niente casco a bolla (Thessa), niente verde menta (Ilka), niente viola (Nodus); il giallo solo nelle piccole luci sui fianchi, che sono la Vis.

```
broad-shouldered old swordsman, cyberpunk arena champion, weathered tanned face, bald head with a long braided grey beard, bulky living armor inspired by a caterpillar, thick overlapping rounded segments in dark bottle green and slate grey, high segmented collar behind the neck, short blunt copper spines along the shoulders, small round glowing yellow spots in a row along the ribs, heavy dark boots with copper claws, one huge plain dark steel greatsword held low in both hands with the tip near the ground, wide steady stance, HD-2D pixel art
```

La spada resta sotto l'altezza della testa. Prompt mandati all'utente il 25 dicembre 2026: prima solo il personaggio, da controllare, poi le animazioni.

### Animazioni

- **Attesa** (4 frame, 8 direzioni):
  `slow heavy breathing idle, the armor segments rise and settle, greatsword held low in both hands, keeps original colors`
- **Corsa** (6 frame, 8 direzioni):
  `heavy armored run, steady powerful strides, greatsword held low at his side, braided beard swinging, keeps original colors`
- **Attacco – Spadone** (8 frame, 8 direzioni):
  `wide horizontal greatsword slash at chest height, small white spark only at the impact, then returns to ready stance, keeps original colors`
- **Colpo subito** (4 frame, 8 direzioni):
  `takes a hit, flinches back one step behind the armored shoulder, recovers to ready stance, keeps original colors`
- **K.O.** (6 frame, solo sud):
  `collapses: drops to both knees, then falls forward flat onto the ground and lies face down, greatsword on the ground beside him, keeps original colors`
- **Vittoria** (6 frame, solo sud):
  `plants the greatsword tip on the ground in front of him, rests both hands on the hilt and gives a slow proud nod, no flash, keeps original colors`
- **Zampe a terra** (4 frame, 8 direzioni, facoltativa):
  `stomps and braces in a wide low stance, knees bent, greatsword held low in both hands, keeps original colors`

La Muta usa la Corsa.

### Oggetto: guscio vuoto (una direzione, 64 × 64, low top-down, sfondo trasparente)

```
single empty shed shell of a giant armored caterpillar, hollow rounded husk of thick overlapping segments in dark bottle green and slate grey, split open along the top, short blunt copper spines, wide oval shape wider than tall, symmetrical, full object visible, no creature inside, no face, no eyes, no legs, no glow, no ground, no shadow, no text, no red, no orange, no yellow, no purple, HD-2D pixel art
```
