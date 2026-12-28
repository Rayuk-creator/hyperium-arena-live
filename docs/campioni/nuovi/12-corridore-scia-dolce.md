# Dulcie Marr, «la Scia Dolce»

> Nome, frase e abilità confermati dall'utente il 28 dicembre 2026 («Va tutto benissimo»). Regole, computer e prove fatti: in `NUOVI`, src/regole/campioni.js, quindi nel gioco non si vede ancora. Aspetto: 8 direzioni fatte dall'utente in PixelLab il 28 dicembre 2026 con la seconda descrizione, gli stivali gli piacciono così come sono; ritocco di Claude sulla schiena.

- **Ruolo:** Corridore (il secondo, con Ren Kasuda)
- **Concept di riferimento:** una ragazza in tuta imbottita a tema dolciumi, con stivali enormi e tubi di scarico che sbuffano, da un'immagine di un altro artista scelta dall'utente (non salvata nel repository). Restano solo le idee generali: dolci, stivali fuori misura, vapore. Il disegno del gioco sarà originale.
- **Sponsor di provenienza:** Confetta (inventato), fabbrica di dolci che consegna a domicilio con stivali a vapore di zucchero. Dulcie era la fattorina più veloce della città.
- **Frase di presentazione dello show:** «Consegna garantita: se la vedete, è già passata!»

## Statistiche

| Passo | Guardia | Integrità | Vis |
|---|---|---|---|
| 5 | 2 | 8 | 3 |

Un po' più lenta di Ren, ma l'imbottitura la protegge meglio.

## Attacco: Stivalata

- **Dadi:** 3
- **Gittata:** 1 (mischia)
- **Effetto, Rincorsa:** 1 dado in più se in questa attivazione ha già usato Muovi. È il contrario della Mira ferma di Reel-9. Conta solo l'azione Muovi, non la Scia né la Consegna; non vale in Reazione.

## Abilità base: Scia di vapore

- **Costo:** 1 azione, una volta per attivazione
- **Effetto:** si muove fino a 3 esagoni. Quelli che lascia si riempiono di vapore fino alla sua prossima attivazione: i colpi da lontano che li attraversano tirano 1 dado d'attacco in meno, per tutti.
- Provoca Reazioni come un Muovi: a scappare è più bravo Ren.
- **Precisazioni (Claude, da rivedere giocando):**
  - vale come un Muovi più corto: stesse regole per salire, cadere, acqua, Zampe a terra di Tibor e Occhio vigile di Ysolde;
  - il vapore conta anche se ci sta dentro chi tira o chi è il bersaglio, e anche contro le coperture; in mischia no; più nuvole non si sommano;
  - se la linea corre sul bordo tra due esagoni, conta solo se tutti e due hanno il vapore;
  - non ferma la vista; sparisce se Dulcie va K.O.; la Schiuma ignifuga di Thessa lo toglie dagli esagoni che copre.

## Abilità tecnomagica: Consegna espressa

- **Costo:** 1 azione + 2 Vis, una volta per attivazione
- **Effetto:** si muove fino a 4 esagoni e porta con sé un alleato che le sta accanto; lui arriva nell'ultimo esagono che lei ha attraversato, quindi accanto a lei. Nessuno dei due provoca Reazioni.
- Se uno dei due porta la bandiera vale il Passo −1, come per le altre abilità di movimento.
- **Precisazioni (Claude, da rivedere giocando):**
  - con più alleati accanto si sceglie chi; a 1 livello di differenza al massimo; vale anche per chi ha già giocato;
  - lui non spende niente e può ancora attivarsi; se è Radicato resta Radicato;
  - si sale 1 livello per volta, come con Muovi; se lei salta giù valgono le normali regole di caduta, lui non si fa male;
  - se porta la bandiera e finisce nel suo schieramento, la consegna; in una Fioritura nemica diventa Radicato.

## Differenze da Ren

| | Ren | Dulcie |
|---|---|---|
| Come corre | da solo, in mezzo ai nemici e sui tetti | porta con sé un compagno |
| Contro chi spara | scappa | copre la strada con il vapore |
| Punto debole | fragile | la Scia provoca Reazioni; senza compagni vicini perde la Consegna |

Nessun altro campione sposta un alleato: con lei Okoro o Tibor possono arrivare prima dove servono.

## Aspetto

**Prima prova dell'utente in PixelLab (28 dicembre 2026), SCARTATA: «Non mi piace. Preferisco lo stile dell'immagine».** Era una fattorina normale: piumino, casco da moto, zaino a cassa enorme, stivali piccoli. Parole da non usare più: delivery, padded, quilted, jacket, backpack, helmet with goggles.

**Che cosa gli piace del riferimento:** la sagoma. Figura alta e sottile, corazza lucida e tonda, stivali giganteschi, avambracci enormi, tubi grossi che sbuffano, serbatoi di vetro.

**Che cosa è nostro:** casco da pilota con visiera curva (non la boccia di vetro: Thessa), strisce crema e cioccolato (non bianche e rosse: Ren), capelli cioccolato (niente giallo: Vis), serbatoi pieni di caramelle rosa, mani vuote, niente decorazioni di Natale. Rosa caldo, mai verso il viola (Nodus).

## Sprite PixelLab

**Impostazioni:** le stesse degli altri campioni: 80 × 80, 8 direzioni, vista dall'alto bassa (low top-down), contorno scuro, ombreggiatura media, dettaglio alto. I disegni li ha chiesti l'utente il 28 dicembre 2026, prima del 14 gennaio.

### Descrizione (seconda, 28 dicembre 2026)

```
tall slim adult woman pilot with very long legs, gigantic rounded glossy pink armored boots from the knees to the floor, each boot wider than her waist, round glass tank full of pink candy pearls on the outer side of each boot, big rounded glossy pink forearm gauntlets with cream gloves, tight dark brown bodysuit on thin arms and thighs, short rounded glossy pink chest armor with a high wide collar, rounded retro pilot helmet with a wide clear curved visor showing her face, chocolate-brown bob hair, two thick curved exhaust pipes with cream and chocolate stripes on her back, empty hands, confident stance
```

Fatta dall'utente al primo colpo: sprite in [`assets/sprites/scia-dolce/`](../../../assets/sprites/scia-dolce/), controllo in [`STATO.md`](../../../assets/sprites/scia-dolce/STATO.md). Le animazioni si fanno sullo stesso personaggio di PixelLab, senza importarlo di nuovo: la macchia sulla schiena la toglie Claude da ogni zip. Il vapore lo disegna il motore: non nominarlo nei prompt.

### Animazioni (una alla volta)

Date all'utente il 28 dicembre 2026, tutte insieme, con il consiglio di cominciare da Attesa e Corsa.

- **Attesa** (4 frame, 8 direzioni):
  `calm confident breathing idle, chest rises and settles, arms relaxed at her sides, both boots planted on the ground, keeps original colors`
- **Corsa** (6 frame, 8 direzioni):
  `full run cycle, long powerful strides, knees lifting high, legs alternating, each big boot leaves the ground in turn, arms pumping low, body leaning slightly forward, keeps original colors`
- **Attacco – Stivalata** (8 frame, 8 direzioni):
  `strong forward kick with her right boot at waist height, left boot planted on the ground, arms held low for balance, then the right boot comes back down to calm stance, keeps original colors`
- **Colpo subito** (4 frame, 8 direzioni):
  `takes a hit, flinches back one step, recovers to calm stance, arms stay low, keeps original colors`
- **K.O.** (6 frame, solo sud):
  `falls to both knees, then collapses forward and lies still face down on the ground, keeps original colors`
- **Vittoria** (6 frame, solo sud):
  `stomps her right boot on the ground, left hand on her hip, raises her right hand beside her face to greet the crowd, left boot planted, keeps original colors`

La Scia e la Consegna usano la Corsa.
