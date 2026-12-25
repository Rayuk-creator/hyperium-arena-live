# Tibor Hask, «la Crisalide»

> **PROPOSTA del 25 dicembre 2026, da confermare:** nome, frase, numeri e abilità. Non è ancora nel gioco; numeri non provati nelle partite tra computer. Disegni PixelLab dal 14 gennaio 2027.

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

## Abilità tecnomagica: Muta

- **Costo:** 1 azione + 2 Vis, una volta per attivazione
- **Effetto:** esce dalla corazza vecchia e si sposta fino a 2 esagoni, senza provocare Reazioni e senza salire di livello. Prima di muoversi si libera di Radicato e Registrazione.
- **Guscio vuoto:** nell'esagono di partenza resta il guscio, che vale come una cassa (+1 dado di difesa, resistenza 3). Uno alla volta: il nuovo fa sparire il vecchio. Non resta su Nodus e scale: lì si sposta soltanto.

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

Diverso dal riferimento: una spada sola e d'acciaio scuro (non due verdi e luminose), testa scoperta con la barba grigia intrecciata (niente cupola luminosa, codino e occhiali), nessun bruco dietro, spuntoni di rame corti, verde bottiglia e ardesia. Diverso dagli altri campioni: niente avorio e zanne (Okoro), niente casco a bolla (Thessa), niente verde menta (Ilka), niente viola (Nodus); il giallo solo nelle piccole luci sui fianchi, che sono la Vis.

```
broad-shouldered old swordsman, cyberpunk arena champion, weathered face, bald head with a long braided grey beard, living caterpillar-inspired armor of thick overlapping rounded segments in dark bottle green and slate grey, high segmented collar behind the neck, short blunt copper spines along the shoulders, small round glowing yellow spots in a row along the ribs, four short folded armored insect legs at the hips, heavy dark boots, one huge plain dark steel greatsword held low in both hands with the tip near the ground, wide steady stance, HD-2D pixel art
```

La spada resta sotto l'altezza della testa. Il guscio vuoto è un oggetto a parte (una direzione). Le animazioni si scrivono dopo l'approvazione della scheda.
