# Leander Sisk, «la Cicala d'Argento»

> Nome, frase, abilità, aspetto e limite di 1 Lama per squadra confermati dall'utente il 25 dicembre 2026. Nel gioco dal 25 dicembre 2026: regole in `src/regole/`, sprite in `assets/sprites/cicala/`.

- **Ruolo:** Lama (la seconda, con Varek Sund)
- **Concept di riferimento:** spadaccino elegante ispirato a una cicala d'argento, da un'immagine di un altro artista scelta dall'utente (non salvata nel repository). Restano solo le idee generali: la cicala, l'argento, uno schermidore elegante con una lama particolare. Il disegno del gioco è originale.
- **Sponsor di provenienza:** Cymbalia (inventato), liuteria di lame vibranti. Le loro spade sono accordate come diapason: tagliano quando cantano.
- **Storia:** come certe cicale, che restano sottoterra per diciassette anni prima di cantare. Leander ha accordato la sua lama per diciassette anni prima di salire sul palco.
- **Frase di presentazione dello show:** «Diciassette anni di silenzio… e adesso canta la lama!»

## Statistiche

| Passo | Guardia | Integrità | Vis |
|---|---|---|---|
| 5 | 2 | 8 | 3 |

Un dado di Guardia in più di Varek: è uno schermidore, para. In cambio fa meno danni.

## Attacco: Lama cantante

- **Dadi:** 3
- **Gittata:** 1 (mischia)
- **Effetto, Solista:** 1 dado in più se accanto al bersaglio non c'è nessun altro campione, né amico né nemico, a 1 livello di differenza al massimo. Vale anche in Reazione.
- **Conseguenza:** da solo contro uno tira 4 dadi. Con un alleato accanto al bersaglio perde il Solista ma prende l'Accerchiato: restano 4. Contro chi ha un compagno vicino ne tira 3.

## Abilità base: Contrappunto

- **Costo:** 1 azione, una volta per attivazione
- **Effetto:** va in Guardia (1 dado di difesa in più) fino alla sua prossima attivazione, e il primo nemico che lo attacca in mischia riceve subito la risposta: un attacco con la Lama cantante.
- **Precisazioni (Claude, da rivedere giocando):**
  - risponde dopo il colpo, anche se è stato ferito, ma non se è andato K.O. o se il colpo lo ha spinto via: in quel caso la risposta resta pronta;
  - risponde anche se si è già attivato, e non perde l'azione come con la Reazione;
  - i colpi da lontano non la fanno scattare; la Carica e il Fendente sì;
  - non si somma all'azione Guardia;
  - la Schiuma ignifuga di Thessa spegne la risposta, non la Guardia (dal 29 dicembre 2026).

## Abilità tecnomagica: Acuto

- **Costo:** 1 azione + 2 Vis, una volta per attivazione
- **Effetto:** la lama lancia un taglio di suono in linea retta, lungo 3 esagoni. Attacca **tutti** i nemici sulla linea, dal più vicino, con 3 dadi a testa. Conta come uno solo dei 2 attacchi dell'attivazione.
- **Precisazioni (Claude, da rivedere giocando):**
  - vista, altezza e coperture valgono come per i colpi da lontano; un campione in mezzo fa da copertura leggera a chi gli sta dietro;
  - gli alleati sulla linea non si fanno male; un maxischermo ferma il taglio;
  - niente Solista; la Risonanza vale solo per il primo bersaglio.

## Differenze dagli altri campioni da mischia

| Campione | Come combatte |
|---|---|
| Varek | salta addosso e fa più danni di tutti in un colpo solo |
| Ren | colpisce e scappa |
| Okoro | spinge via |
| Tibor | trattiene e punisce chi gli si avvicina |
| **Leander** | cerca chi è rimasto solo, punisce chi lo **attacca**, e colpisce più nemici in fila: nessun altro lo fa |

**Punto debole:** le squadre che restano unite gli tolgono il Solista, e da lontano il Contrappunto non serve.

## Conti (dalla tabella «Danno atteso» del documento di design)

| Attacco | Dadi | Guardia 0 | Guardia 1 | Guardia 2 | Guardia 3 |
|---|---|---|---|---|---|
| Lama cantante, Acuto (a testa) | 3 | 1,50 (88%) | 1,12 (73%) | 0,83 (58%) | 0,61 (46%) |
| Lama cantante con Solista | 4 | 2,00 (94%) | 1,58 (84%) | 1,22 (72%) | 0,94 (60%) |

- **Confronto con Varek:** le Asce termiche fanno 1,55 danni medi contro Guardia 1, il Fendente 2,78. Leander non ha un colpo così.
- **Per lui:** un attacco da 4 dadi gli fa 1,22 danni medi (72%), 0,94 (60%) quando è in Contrappunto.
- **Vis:** ne ha 2 già alla prima attivazione, quindi può usare l'Acuto alla prima, alla terza e alla quinta, più spesso con i Nodus.

## Prove del 25 dicembre 2026 (partite tra computer Difficile, squadre scelte a turno)

- **1000 partite, al massimo 1 Lama per squadra:** Leander vince il 49%, con 9,3 danni e 0,8 K.O. subiti a partita (Varek 51%, 13,7 e 1,3). Tutti tra il 46% (Ren) e il 54% (Okoro). Chi prende il primo campione vince il 54%.
- **Niente power creep:** a partita danni 70,6, K.O. 6,4, punti 17,4; con 9 campioni, misurati allo stesso modo su 500 partite, 71,1, 6,4 e 17,5.
- **Varek e Leander nella stessa squadra:** vincono 368 partite su 600, il 61% (incertezza ±4). È lo stesso caso di Okoro e Tibor (60%), quindi la regola è la stessa, confermata dall'utente: al massimo 1 Lama per squadra (`quantiRuolo` in `src/regole/campioni.js`).
- **Provati e scartati** (360–600 partite l'uno): Guardia 1 e Integrità 8 (39–42%, 1,6 K.O. subiti), Integrità 9 (46%), Integrità 10 (49%, ma più danni a partita: 72,7), Contrappunto senza Guardia (il computer lo usava 0,4 volte a partita).
- **Squadre a caso** (1200 partite, dal menu «A caso»): differenze più larghe, perché quasi sempre Okoro sta contro Tibor e Varek contro Leander: Okoro 59%, Varek 57%, Ilka 54%, Thessa 52%, Nerine, Vesna e Ren 48%, Leander 46%, Reel-9 45%, Tibor 42% (±3). A partita danni 67,6, K.O. 6,0, punti 16,9.
- **Quanto si usano:** Solista in metà dei colpi; Contrappunto 1 volta a partita, con risposta in circa 1 caso su 6, perché il computer evita di attaccarlo; Acuto 1,1 volte a partita, con almeno 2 bersagli in circa 1 caso su 4.
- Prova: `node tools/regole/prova_nuovi.mjs 40`; equilibrio: `SCELTA=si node tools/regole/torneo.mjs 1 501`.

## Nel gioco

- **Lama cantante:** un taglio d'argento e una nota di diapason. **Contrappunto:** alza la spada e resta «In posa» sotto la barra finché dura; quando risponde compare «Contrappunto!». **Acuto:** prima di confermare si accendono la linea e tutti i bersagli, con la probabilità di ognuno; poi un raggio d'argento per bersaglio, dal più vicino, con un tiro ciascuno (si può ritirare con l'Hype).
- Suoni nuovi: `arma-cicala`, `acuto`, `contrappunto`. In inglese: Singing Blade, Counterpoint, High Note, «En garde».
- Il computer lo sceglie nel 72% delle partite a Facile e Normale e nell'85% a Difficile.

## Sprite PixelLab

**Impostazioni:** le stesse degli altri campioni: 80 × 80, 8 direzioni, vista dall'alto bassa (low top-down), contorno scuro, ombreggiatura media, dettaglio alto.

**Primo tentativo scartato dall'utente (25 dicembre 2026):** mezza maschera, capelli corti e ali rigide. PixelLab ha aperto le ali come quelle di una fatina e il personaggio sembrava un ragazzo in costume da supereroe. L'utente vuole la caratteristica elfica del riferimento. Nel prompt non si scrivono più «insect», «wings», «mask» e «fencer».

**Secondo tentativo (25 dicembre 2026):** elfo con treccia e cappotto argento. Meglio, ma la treccia è diventata una corda che gira intorno al braccio, di fronte i capelli sembravano corti, le orecchie quasi non si vedevano e l'insieme era un cavaliere medievale. Niente animazioni da qui.

**Terzo aspetto, approvato dall'utente:** Claude ha ritoccato a mano la vista sud del secondo tentativo: [`assets/sprites/cicala/riferimento-sud.png`](../../assets/sprites/cicala/riferimento-sud.png), 80 × 80, sfondo trasparente. Capelli lunghi sciolti sul petto, orecchie lunghe, viso pallido, giacca e stivali in grigio caldo come il corpo di una cicala, argento su spalle, bracciali e falde venate; via la corda, la cinghia e il marrone.

**Come farne 8 direzioni in PixelLab:** Character creator → Create from Reference → v3, con l'immagine nella casella South. Fatto il 25 dicembre 2026, 8 direzioni giuste al primo colpo ([`STATO.md`](../../assets/sprites/cicala/STATO.md)). Descrizione usata:

```
tall mature male elf swordsman, long pointed elf ears, long straight silver-white hair falling loose over the chest and down the back, warm grey closed jacket and trousers, silver shoulder plates and bracers, long silver coat skirt with thin dark veins, one long straight silver sword in his right hand
```

**Diverso dal riferimento:** giacca chiusa fino al collo invece del petto nudo, falde ai polpacci invece dello strascico, niente fascia larga, mantella e nappe, spada d'acciaio tenuta bassa e senza luce azzurra. Grigio caldo e non nero anche per non ricordare spadaccini famosi di altri giochi.

**Diverso dagli altri campioni:** l'unico elfo, argento e grigio caldo. Niente azzurro (Nerine), menta (Ilka), rosso (Ren, Varek, Vesna), giallo (Vis) o viola (Nodus).

### Animazioni

PixelLab accetta solo numeri pari e aggiunge da solo la posa di partenza. Nell'attacco niente scintilla: con Tibor PixelLab ne aveva fatto lampi su tutto il corpo, l'effetto lo disegna il motore.

- **Attesa** (4 frame, 8 direzioni):
  `calm poised breathing idle, chest rises and settles, long hair and coat skirt sway very slightly, sword held low, keeps original colors`
- **Corsa** (6 frame, 8 direzioni):
  `light fast run, upright and graceful, sword held low at his side, long hair and coat skirt trail behind, keeps original colors`
- **Attacco – Lama cantante** (8 frame, 8 direzioni):
  `quick lunge with a straight sword thrust at chest height, then steps back to calm stance, long hair and coat skirt follow the movement, no flash, no glow, keeps original colors`
- **Colpo subito** (4 frame, 8 direzioni):
  `takes a hit, flinches back one step, recovers to calm stance, keeps original colors`
- **K.O.** (6 frame, solo sud):
  `drops the sword, falls to both knees, then collapses forward and lies still face down, keeps original colors`
- **Vittoria** (6 frame, solo sud):
  `slow elegant stage bow with left hand on his chest and sword held low to the side, then stands upright, no flash, keeps original colors`
- **Contrappunto** (4 frame, 8 direzioni, facoltativa):
  `turns sideways into a sword guard stance, raises the sword diagonally in front of his chest below the head, holds still, no glow, keeps original colors`

L'Acuto usa l'Attacco: l'onda la disegna il motore.
