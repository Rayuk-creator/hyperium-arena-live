# Tibor Hask, «la Crisalide»

> Nome, frase, abilità e spada sola confermati dall'utente il 25 dicembre 2026. Nel gioco dal 25 dicembre 2026: regole in `src/regole/`, sprite in `assets/sprites/crisalide/`.

- **Ruolo:** Bastione (il secondo, con Okoro Varr)
- **Concept di riferimento:** vecchio spadaccino in un'armatura da bruco, da un'immagine di un altro artista (non salvata nel repository). Restano solo le idee generali: un guerriero anziano, un'armatura viva a segmenti, una spada enorme. Il disegno del gioco è originale.
- **Sponsor di provenienza:** Exuvia (inventato), laboratorio che coltiva corazze vive: crescono addosso a chi le porta e ogni tanto fanno la muta. Tibor porta la prima mai riuscita, da quarant'anni.
- **Frase di presentazione dello show:** «Ha cambiato pelle cento volte, e nessuno ha mai visto cosa c'è sotto!»

## Statistiche

| Passo | Guardia | Integrità | Vis |
|---|---|---|---|
| 4 | 2 | 12 | 3 |

Passo 4 dal 30 dicembre 2026 (prima 3): motivi e misure in fondo, «Dopo le zone contese».

Un dado di Guardia in meno di Okoro: protegge il posto, non è un muro. Nelle zone conta 1, come tutti (dal 30 dicembre 2026).

## Attacco: Spadone

- **Dadi:** 3
- **Gittata:** 1 (mischia)
- **Effetto:** quando lo usa come Reazione non perde il dado (tira 3 dadi invece di 2).

## Abilità base: Zampe a terra

- **Costo:** 1 azione, una volta per attivazione
- **Effetto:** fino alla sua prossima attivazione le zampe della corazza si piantano nel pavimento:
  - non può essere spinto né tirato;
  - per i nemici, uscire da un esagono adiacente a lui costa 1 di movimento in più;
  - la Schiuma ignifuga di Thessa la spegne (dal 29 dicembre 2026).
- **Precisazioni (Claude, da rivedere giocando):** il costo vale per Muovi e per la Carica del Mastodonte, non per le altre abilità di movimento (come per le Reazioni); solo a 1 livello di differenza al massimo; più esagoni accanto si pagano uno per uno; con un Muovi intero un esagono si fa sempre, anche da Radicato.

## Abilità tecnomagica: Muta

- **Costo:** 1 azione + 2 Vis, una volta per attivazione
- **Effetto:** esce dalla corazza vecchia e si sposta fino a 2 esagoni, senza provocare Reazioni e senza salire di livello. Prima di muoversi si libera di Radicato e Registrazione.
- **Guscio vuoto:** nell'esagono di partenza resta il guscio, che vale come una cassa (+1 dado di difesa, resistenza 3). Uno alla volta: il nuovo fa sparire il vecchio. Non resta su Nodus, scale e blocchi di schiuma: lì si sposta soltanto. Rotto sparisce, senza macerie, e resta in campo anche se Tibor va K.O.
- **Scendendo** valgono le normali regole di caduta.
- **Con la bandiera** si sposta di 1 esagono, come tutte le abilità di movimento (corretto il 1 gennaio 2027: prima ne faceva 2).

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

## Prove del 25 dicembre 2026 (partite tra computer Difficile, squadre a caso)

- **900 partite con Tibor, 900 senza:** Tibor vince il 52%, fa 4 danni a partita (il più basso di tutti) e va K.O. 0,1 volte. Niente power creep: a partita danni da 73,2 a 67,3, K.O. da 6,6 a 5,9, punti da 17,6 a 17,0.
- **Con al massimo 1 Bastione per squadra (900 partite):** Tibor vince il 46%, con 4 danni a partita e 0,1 K.O. subiti; tutti tra il 45% e il 56%.
- **Con Okoro nella stessa squadra (1000 partite, prima del limite):** la squadra che li ha tutti e due vince il 60% (324 casi, incertezza ±5); uno contro l'altro vince Okoro 57 a 41 (454 casi). Tenere insieme due Bastioni è troppo forte: proposta di Claude, da confermare, al massimo 1 Bastione per squadra.
- Il computer usa Zampe a terra 0,4 volte e Muta 0,35 volte a partita.
- Prove: `node tools/regole/prova_nuovi.mjs 40`; `node tools/regole/torneo.mjs 1 451`.

## Nel gioco

- **Spadone:** la falciata color acciaio la disegna il motore, uguale da ogni lato; gli sprite fanno solo il gesto.
- **Zampe a terra:** le zampe si piantano (onda, scossa, suono) e Tibor resta accovacciato, con «Piantato» sotto la barra, finché dura. Se qualcuno prova a spostarlo compare «Non si sposta».
- **Muta:** la corazza si apre e il guscio resta mentre lui ne esce di corsa. Il guscio ha la versione rovinata (dal primo danno), schegge e suoni suoi.

## Sprite PixelLab

**Impostazioni:** le stesse degli altri campioni: 80 × 80, 8 direzioni, vista dall'alto bassa (low top-down), contorno scuro, ombreggiatura media, dettaglio alto.

Diverso dal riferimento: una spada sola d'acciaio (non due verdi e luminose), maschera da bruco scura con due file di occhietti gialli e barba grigia (niente cupola luminosa, codino, occhiali e volto scoperto), guscio ad anelli sulla schiena con spuntoni di rame corti, nessun bruco dietro. Diverso dagli altri campioni: niente avorio e zanne (Okoro), niente zampe sui fianchi (Vesna), niente casco a bolla (Thessa), niente verde menta (Ilka), niente viola (Nodus).

Personaggio approvato dall'utente il 25 dicembre 2026, al terzo tentativo: [`assets/sprites/crisalide/`](../../assets/sprites/crisalide/), stato in [`STATO.md`](../../assets/sprites/crisalide/STATO.md). Il prompt usato è in `metadata.json`.

### Animazioni

PixelLab accetta solo numeri pari e aggiunge da solo la posa di partenza.

- **Attesa** (4 frame, 8 direzioni):
  `slow heavy breathing idle, chest and shoulders rise and settle, rigid shell on his back keeps its shape, greatsword held low, keeps original colors`
- **Corsa** (6 frame, 8 direzioni):
  `heavy armored run, steady powerful strides, greatsword held low at his side, beard swinging, rigid shell on his back keeps its shape, keeps original colors`
- **Attacco – Spadone** (8 frame, 8 direzioni):
  `wide horizontal greatsword slash at chest height, small white spark only at the impact, then returns to ready stance, rigid shell on his back keeps its shape, keeps original colors`
- **Colpo subito** (4 frame, 8 direzioni):
  `takes a hit, flinches back one step, recovers to ready stance, mask stays on, keeps original colors`
- **K.O.** (6 frame, solo sud):
  `drops the greatsword, falls to his knees, then collapses forward and lies still face down under his shell, mask stays on, keeps original colors`
- **Vittoria** (6 frame, solo sud):
  `keeps the greatsword low in his right hand, pounds his chest twice with his left fist, then stands tall and proud, mask stays on, no flash, keeps original colors`
- **Zampe a terra** (4 frame, 8 direzioni, facoltativa):
  `stomps one foot, then sinks into a low wide crouch with both feet planted and head tucked down, holds still like a rock, greatsword stays low in his right hand, no jump, no dust, keeps original colors`

La Muta usa la Corsa. Il guscio vuoto è ricavato dalla schiena di Tibor (vedi STATO.md): non serve generarlo.

## Dopo le zone contese (30 dicembre 2026)

Da quando un Bastione in Guardia non vale più 2 nelle zone, Tibor allo Studio Zenit scende dal 46% al 41% di vittorie (1200 partite, squadre a caso) ed è il più debole. Ritocchi provati, 300 partite l'uno, metà Studio Zenit e metà Mercato, incertezza circa ±6 punti (`MOD=… node tools/regole/misura_campione.mjs crisalide 1 76`):

| Prova | Vince | Danni a partita, Zenit / Mercato | Punti a partita, Zenit / Mercato |
|---|---|---|---|
| Com'è oggi | 40% | 66,9 / 66,5 | 16,2 / 13,2 |
| Integrità 13 | 41% | 67,0 / 66,6 | 16,2 / 13,2 |
| Guardia 3 | 38% | 66,4 / 66,2 | 15,9 / 13,2 |
| **Passo 4** | **49%** | 68,5 / 68,7 | 15,8 / 12,5 |

Resistere di più non serve, arrivare prima sì. **Passo 4 APPLICATO il 30 dicembre 2026** («Fai anche Tibor»). Riprovato su numeri più grandi:

| Misura | Passo 3 | Passo 4 |
|---|---|---|
| Vittorie, Studio Zenit, squadre a caso (1200 partite) | 41% | 50% |
| Vittorie, lui sempre in campo, metà Mercato (700 partite) | 42% | 51% |
| Danni a partita, Studio Zenit | 70,0 | 70,5 |
| K.O. a partita, Studio Zenit | 6,18 | 6,28 |
| Punti a partita, Studio Zenit | 16,4 | 16,5 |

Okoro resta più forte (circa 53%). Voto del computer nella scelta (`FORZA`) da 45 a 49.
