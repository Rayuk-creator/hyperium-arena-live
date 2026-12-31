# Ambrus e Odile Fenn, «il Valzer Corazzato»

> 31 dicembre 2026. CONFERMATI dall'utente («va benissimo»): animali, nome, frase, abilità, e una coppia che è un campione solo su un esagono. Chiesto da lui: un altro Stratega, da un'immagine di riferimento, «Loro sono una coppia e così deve essere». Regole, computer, prove ed equilibrio FATTI sul ramo `coppia`, in `NUOVI` di `src/regole/campioni.js`: nel gioco non si vede ancora. Dopo le misure Claude ha cambiato due valori, da dire all'utente: Integrità 10 invece di 9 e ordini fino a 6 esagoni invece di 3 e 4.

- **Ruolo:** Stratega (il secondo, con Ordan-13). Al massimo 1 Stratega per squadra: è già così in `quantiRuolo`.
- **Una coppia, un campione solo:** due figure sullo stesso esagono, con un'Integrità sola, un'attivazione sola e un solo posto in squadra. Nelle zone contano 1, come tutti. Vanno K.O. insieme e insieme rientrano.
- **Concept di riferimento:** una coppia di cavalieri-animali in armatura, uno enorme e largo, l'altra alta e sottile, da un'immagine di un gioco di altri autori scelta dall'utente (non salvata nel repository). Resta solo l'idea generale: due guerrieri opposti che stanno sempre insieme. Animali, colori, armature e storia sono nostri.
- **Chi sono:** marito e moglie, campioni di ballo da sala. Lui è la tartaruga, lei la gru: in Giappone sono la coppia portafortuna, simbolo di lunga vita, e si trovano insieme anche ai matrimoni.
- **Sponsor di provenienza:** Millepassi (inventato), fabbrica di armature da ballo: ricordano i passi e tengono il tempo da sole. Ambrus e Odile le collaudavano; hanno scoperto che i passi si possono insegnare anche a una squadra.
- **Frase di presentazione dello show:** «Mille serate insieme, e non si sono mai pestati i piedi!»
- **Nome nel gioco:** «Ambrus e Odile», in inglese «Ambrus & Odile».

## Statistiche

| Passo | Guardia | Integrità | Vis |
|---|---|---|---|
| 4 | 2 | 10 | 3 |

## Attacco: Presa volante

- **Dadi:** 3
- **Gittata:** 2, la più corta tra le armi da lontano. Come per le altre, si arriva fino al doppio (4) con 1 dado in meno.
- **Come si vede:** lui la lancia, lei colpisce con un calcio e torna tra le sue braccia.
- **Effetto:** nessuno, come per Ordan: la loro forza sono gli ordini.
- **Punto debole:** non è un'arma da mischia, quindi non possono reagire a chi si avvicina e non prendono i dadi di Accerchiato.

## Abilità base: Passo a due

- **Costo:** 1 azione, una volta per attivazione
- **Effetto:** due alleati diversi, in vista entro 6 esagoni, si muovono subito di 1 esagono a testa. Vale anche per chi ha già giocato in questo round. Se ce n'è uno solo, si muove solo lui.
- **Il secondo ordine** non costa niente e resta pronto fino a fine attivazione: in mezzo la coppia può muoversi, attaccare o altro.
- **Precisazioni:** le stesse dell'Impulso di Ordan (Reazioni, salite, cadute, acqua, bandiera). Con 1 esagono soltanto non si salgono gradini e non si entra in acqua o macerie. Se il primo alleato va K.O. per una Reazione, il secondo ordine resta. Se chi porta la bandiera non riesce a sganciarsi, con il primo ordine si perde l'azione ma si può riprovare, con il secondo si perde solo l'ordine.

## Abilità tecnomagica: Cambio di dama

- **Costo:** 1 azione + 2 Vis, una volta per attivazione
- **Effetto:** due alleati, tutti e due in vista entro 6 esagoni da loro, si scambiano di posto. La coppia resta ferma. Nessuno provoca Reazioni.
- **Precisazioni:**
  - i due alleati devono essere al massimo a 4 esagoni l'uno dall'altro, 3 se uno porta la bandiera, come nel Cambio della guardia. Senza questo limite la bandiera potrebbe fare 8 esagoni in un colpo;
  - per tutto il resto (cadute, Radicato, Fioritura, bandiera consegnata) come il Cambio della guardia.

## Differenze da Ordan

| | Ordan-13 | Ambrus e Odile |
|---|---|---|
| Ordine di movimento | un alleato entro 3 esagoni, si muove di 2 | due alleati entro 6 esagoni, si muovono di 1 a testa |
| Scambio | lui con un alleato entro 4 | due alleati tra loro, entro 6 dalla coppia |
| Attacco | mischia, può reagire | fino a 2 esagoni (4 con 1 dado in meno), non può reagire |
| Dove sta | in mezzo, prende il posto dei compagni | un passo indietro, dirige |
| Punto debole | da solo vale poco | con un compagno solo in vista perde mezza abilità base e tutto lo scambio |

## Equilibrio (31 dicembre 2026)

Partite tra computer Difficile, stessi semi con e senza di loro, 250 per riga. Incertezza circa ±8 punti sulle vittorie di ogni riga, ±4 sulla media.

| Misura | Vincono | Danni con / senza | K.O. con / senza | Punti con / senza |
|---|---|---|---|---|
| Studio Zenit, scelta a turno | 48% | 70,9 / 72,5 | 6,19 / 6,47 | 16,3 / 16,7 |
| Studio Zenit, squadre a caso | 40% | 69,1 / 70,0 | 6,05 / 6,28 | 16,1 / 16,4 |
| Mercato, scelta a turno | 49% | 71,1 / 71,5 | 6,42 / 6,34 | 13,8 / 13,6 |
| Mercato, squadre a caso | 48% | 68,4 / 69,7 | 6,08 / 6,36 | 12,8 / 13,3 |

- **Niente power creep:** in media danni −1%, K.O. −3%, punti −2%. Vincono il 46%, e il 47% in altre 640 partite con loro sempre in campo (`misura_campione.mjs`): nella fascia bassa del gruppo. Ordan sugli stessi semi 51%.
- **Ordini fino a 6 esagoni:** con 3 e 4, i valori della proposta, nella partita tra computer c'erano due alleati a portata del Passo a due solo in 1 attivazione su 5, e il Cambio di dama era possibile in 1 su 4. Con 6 si sale a circa 1 su 2 e 2 su 5. Un numero solo per tutte e due le abilità, facile da ricordare.
- **Integrità 10 invece di 9:** 640 partite per parte, dal 46% al 47%, dentro l'incertezza; K.O. subiti da 0,56 a 0,42 a partita. È la stessa di Ordan.
- **Provati e scartati** (320 partite l'uno, tutti tra il 45% e il 49%, nessun miglioramento visibile): Passo 5, gittata 3, Passo a due di 2 esagoni.
- **Il Cambio di dama il computer lo usa poco:** circa 1 volta ogni 8 partite. Un giocatore può farne di più: portare via un ferito mettendo al suo posto un compagno sano senza lasciare la zona, o avvicinare la bandiera a casa.

## Alternativa scartata: due pedine su due esagoni

Sarebbero cinque pedine contro quattro: più zone occupate, più Accerchiato, più bersagli per le cure. Vorrebbe dire rifare zone, bandiera, K.O., computer e online, con il rischio di power creep. Si riprende solo se l'utente la vuole.

## Aspetto

- **Ambrus, la tartaruga:** largo e basso, corazza a cupola sulla schiena con poche piastre grandi, ottanio scuro laccato con bordi avorio, elmo tondo con il becco smussato, mani grandi e vuote. Colletto a farfalla d'avorio, come uno smoking.
- **Odile, la gru:** altissima e sottile, i colori al contrario: avorio con bordi ottanio, collo e gambe neri, elmo stretto con un lungo becco a punta, due piastre lunghe a forma di piuma dietro la vita, come le code di un frac. Mani vuote.
- **Perché ottanio e avorio:** nessun campione ha questa coppia di colori. Giallo (Vis) e viola (Nodus) sono riservati.
- **Da non riprendere mai dal riferimento:** cinghiale, lepre, muso sulla pancia, pennacchi e mantello rossi, lancia, armatura color ottone. Le zanne sono già di Okoro.
- **Come sono venuti:** volti veri al posto degli elmi chiusi, tartaruga verde e gru con la testa rossa. Dettagli e ritocchi in `assets/sprites/valzer-corazzato/STATO.md`.

## Sprite PixelLab

**Due personaggi separati**, uniti da Claude in un foglio solo. In un disegno unico PixelLab dovrebbe tenere due corpi al posto giusto in 8 direzioni e in ogni animazione: rischioso. Separati, ogni direzione si controlla e si specchia da sola, e quando si girano Claude mette davanti quello giusto.

- **Figure ferme FATTE dall'utente il 31 dicembre 2026** e unite con `tools/arene/coppia.py`: stanno nella cella di 112 pixel in tutte e 8 le direzioni. Da ricontrollare con le animazioni, soprattutto la Presa volante.
- **Costo:** 1 azione, una volta per attivazione
- **Effetto:** due alleati diversi, in vista entro 6 esagoni, si muovono subito di 1 esagono a testa. Vale anche per chi ha già giocato in questo round. Se ce n'è uno solo, si muove solo lui.
- **Il secondo ordine** non costa niente e resta pronto fino a fine attivazione: in mezzo la coppia può muoversi, attaccare o altro.
- **Precisazioni:** le stesse dell'Impulso di Ordan (Reazioni, salite, cadute, acqua, bandiera). Con 1 esagono soltanto non si salgono gradini e non si entra in acqua o macerie. Se il primo alleato va K.O. per una Reazione, il secondo ordine resta. Se chi porta la bandiera non riesce a sganciarsi, con il primo ordine si perde l'azione ma si può riprovare, con il secondo si perde solo l'ordine.

## Abilità tecnomagica: Cambio di dama

- **Costo:** 1 azione + 2 Vis, una volta per attivazione
- **Effetto:** due alleati, tutti e due in vista entro 6 esagoni da loro, si scambiano di posto. La coppia resta ferma. Nessuno provoca Reazioni.
- **Precisazioni:**
  - i due alleati devono essere al massimo a 4 esagoni l'uno dall'altro, 3 se uno porta la bandiera, come nel Cambio della guardia. Senza questo limite la bandiera potrebbe fare 8 esagoni in un colpo;
  - per tutto il resto (cadute, Radicato, Fioritura, bandiera consegnata) come il Cambio della guardia.

## Differenze da Ordan

| | Ordan-13 | Ambrus e Odile |
|---|---|---|
| Ordine di movimento | un alleato entro 3 esagoni, si muove di 2 | due alleati entro 6 esagoni, si muovono di 1 a testa |
| Scambio | lui con un alleato entro 4 | due alleati tra loro, entro 6 dalla coppia |
| Attacco | mischia, può reagire | fino a 2 esagoni (4 con 1 dado in meno), non può reagire |
| Dove sta | in mezzo, prende il posto dei compagni | un passo indietro, dirige |
| Punto debole | da solo vale poco | con un compagno solo in vista perde mezza abilità base e tutto lo scambio |

## Equilibrio (31 dicembre 2026)

Partite tra computer Difficile, stessi semi con e senza di loro, 250 per riga. Incertezza circa ±8 punti sulle vittorie di ogni riga, ±4 sulla media.

| Misura | Vincono | Danni con / senza | K.O. con / senza | Punti con / senza |
|---|---|---|---|---|
| Studio Zenit, scelta a turno | 48% | 70,9 / 72,5 | 6,19 / 6,47 | 16,3 / 16,7 |
| Studio Zenit, squadre a caso | 40% | 69,1 / 70,0 | 6,05 / 6,28 | 16,1 / 16,4 |
| Mercato, scelta a turno | 49% | 71,1 / 71,5 | 6,42 / 6,34 | 13,8 / 13,6 |
| Mercato, squadre a caso | 48% | 68,4 / 69,7 | 6,08 / 6,36 | 12,8 / 13,3 |

- **Niente power creep:** in media danni −1%, K.O. −3%, punti −2%. Vincono il 46%, e il 47% in altre 640 partite con loro sempre in campo (`misura_campione.mjs`): nella fascia bassa del gruppo. Ordan sugli stessi semi 51%.
- **Ordini fino a 6 esagoni:** con 3 e 4, i valori della proposta, nella partita tra computer c'erano due alleati a portata del Passo a due solo in 1 attivazione su 5, e il Cambio di dama era possibile in 1 su 4. Con 6 si sale a circa 1 su 2 e 2 su 5. Un numero solo per tutte e due le abilità, facile da ricordare.
- **Integrità 10 invece di 9:** 640 partite per parte, dal 46% al 47%, dentro l'incertezza; K.O. subiti da 0,56 a 0,42 a partita. È la stessa di Ordan.
- **Provati e scartati** (320 partite l'uno, tutti tra il 45% e il 49%, nessun miglioramento visibile): Passo 5, gittata 3, Passo a due di 2 esagoni.
- **Il Cambio di dama il computer lo usa poco:** circa 1 volta ogni 8 partite. Un giocatore può farne di più: portare via un ferito mettendo al suo posto un compagno sano senza lasciare la zona, o avvicinare la bandiera a casa.

## Alternativa scartata: due pedine su due esagoni

Sarebbero cinque pedine contro quattro: più zone occupate, più Accerchiato, più bersagli per le cure. Vorrebbe dire rifare zone, bandiera, K.O., computer e online, con il rischio di power creep. Si riprende solo se l'utente la vuole.

## Aspetto

- **Ambrus, la tartaruga:** largo e basso, corazza a cupola sulla schiena con poche piastre grandi, ottanio scuro laccato con bordi avorio, elmo tondo con il becco smussato, mani grandi e vuote. Colletto a farfalla d'avorio, come uno smoking.
- **Odile, la gru:** altissima e sottile, i colori al contrario: avorio con bordi ottanio, collo e gambe neri, elmo stretto con un lungo becco a punta, due piastre lunghe a forma di piuma dietro la vita, come le code di un frac. Mani vuote.
- **Perché ottanio e avorio:** nessun campione ha questa coppia di colori. Giallo (Vis) e viola (Nodus) sono riservati.
- **Da non riprendere mai dal riferimento:** cinghiale, lepre, muso sulla pancia, pennacchi e mantello rossi, lancia, armatura color ottone. Le zanne sono già di Okoro.
- **Come sono venuti:** volti veri al posto degli elmi chiusi, tartaruga verde e gru con la testa rossa. Dettagli e ritocchi in `assets/sprites/valzer-corazzato/STATO.md`.

## Sprite PixelLab

**Due personaggi separati**, uniti da Claude in un foglio solo. In un disegno unico PixelLab dovrebbe tenere due corpi al posto giusto in 8 direzioni e in ogni animazione: rischioso. Separati, ogni direzione si controlla e si specchia da sola, e quando si girano Claude mette davanti quello giusto.

- **Prova d'ingombro (31 dicembre 2026)** con due campioni già fatti come segnaposto: da fermi stanno nella cella di 112 pixel del gioco, in tutte e 8 le direzioni. Strumento: `python3 tools/arene/prova_coppia.py mastodonte cicala USCITA.png`. Da ricontrollare con le animazioni, soprattutto la Presa volante.
- **Costo:** circa il doppio di un campione normale, perché le animazioni si fanno per tutti e due. Perciò prima solo le due figure ferme, poi si guardano insieme, poi le animazioni.
- **Impostazioni:** le stesse degli altri campioni: 80 × 80, 8 direzioni, vista dall'alto bassa (low top-down), contorno scuro, ombreggiatura media, dettaglio alto.

### Descrizione di Ambrus

```
massive wide stocky armored knight inspired by a tortoise, full suit of smooth dark teal lacquered plate armor with ivory edges, huge rounded dome shell armor on his back made of a few large smooth plates, small round closed helmet with a blunt beak-shaped front and two small white glowing eye slits, ivory bow-tie shaped collar plate, very broad rounded shoulders, big thick forearms with ivory gloves, short heavy legs with wide round metal boots, empty hands, proud upright ballroom dancer posture
```

### Descrizione di Odile

```
very tall extremely slender armored woman knight inspired by a crane bird, full suit of smooth ivory plate armor with thin dark teal edges, long slim black armored neck, narrow closed helmet with one long thin pointed beak and two small white glowing eye slits, tiny waist, two long narrow ivory feather-shaped plates hanging behind her hips like the tails of a tailcoat, very long thin black armored legs with small pointed metal shoes, thin arms with dark teal gloves, empty hands, elegant upright ballroom dancer posture
```

### Animazioni

Si fanno sugli stessi due personaggi di PixelLab, senza importarli di nuovo. Prima Attesa e Corsa, tutti e due. **Stesso numero di frame per lui e per lei.**

- **Attesa** (4 frame, 8 direzioni)
  - Ambrus: `slow calm breathing idle, chest and shoulders rise and settle, arms hang still at his sides, both feet planted, shell stays rigid, keeps original colors`
  - Odile: `calm elegant breathing idle, chest rises and settles, arms relaxed at her sides, both feet planted, head and beak steady, keeps original colors`
- **Corsa** (6 frame, 8 direzioni)
  - Ambrus: `heavy steady run cycle, short legs alternating, big arms swinging close to the body, body upright, shell stays rigid, keeps original colors`
  - Odile: `light graceful run cycle, long legs alternating with long strides, arms close to the body, head and beak steady, keeps original colors`
- **Attacco – Presa volante** (8 frame, 8 direzioni)
  - Ambrus: `bends his knees, then swings both open hands forward and up in one strong throwing motion, holds the pose with arms extended, then returns to calm stance, both feet planted, shell stays rigid, keeps original colors`
  - Odile: `small jump, then one long flying kick forward with her right leg fully extended at waist height, then lands on both feet and returns to calm stance, arms low, small white spark only at the impact, keeps original colors`
- **Colpo subito** (4 frame, 8 direzioni)
  - Ambrus: `takes a hit, flinches back one step, recovers to calm stance, arms stay low, shell stays rigid, keeps original colors`
  - Odile: `takes a hit, flinches back one step, recovers to calm stance, arms stay low, keeps original colors`
- **K.O.** (6 frame, solo sud)
  - Ambrus: `falls to both knees, then collapses forward and lies still face down on the ground, shell on top, keeps original colors`
  - Odile: `falls to both knees, then collapses sideways and lies still on the ground, keeps original colors`
- **Vittoria** (6 frame, solo sud)
  - Ambrus: `places his right hand on his chest and makes one deep formal bow, then stands tall again, left arm stays low, shell stays rigid, keeps original colors`
  - Odile: `makes one elegant curtsy bending her knees, then stands tall and raises her right hand beside her head, left arm stays low, keeps original colors`
- **Ordine** (4 frame, 8 direzioni, facoltativa, solo Odile; per Ambrus si usa l'Attesa): `raises her left hand open in front of her chest to give an order, holds the pose, then lowers it, right arm stays low, both feet planted, keeps original colors`

## A che punto siamo

1. FATTO sul ramo `coppia`: regole, computer, prove (`prova_nuovi.mjs`, `prova_fisica.mjs`), equilibrio, nomi e messaggi in inglese. NON unirlo a main: cambia l'impronta delle regole.
2. FATTO: figure ferme in PixelLab, controllate, ritoccate e unite. DA APPROVARE dall'utente.
3. Animazioni, dopo il sì alle figure: prompt pronti qui sopra, le fa l'utente quando vuole.
4. Quando ci sono gli sprite, spostare la coppia da `NUOVI` a `CAMPIONI` e fare lo schermo:
   - `src/motore/gioco.js`: testi delle due abilità, `ordine()` e `apri` anche per `valzer`; pulsante della base anche con le azioni finite, se `puoSecondo()`; scelta in due tocchi per `dama` (primo alleato, poi secondo); messaggi, suono e gesto;
   - `src/motore/prova.js`: modo `valzer` in `MODI`, come `impulso`; `tools/motore/prova_movimenti.py`: aggiungere `valzer`;
   - `src/motore/consiglio.js` (`valzer`, `dama`; nel `cambio` si guarda chi si scambia), `telecronaca.js`, `suoni.js`, `inglese.js`, guida PDF;
   - `tools/motore/prepara_dati.py`: unire i due personaggi in un foglio solo.
5. Pagina privata da provare. Si pubblica solo su sua richiesta: scheda in `docs/campioni/`, README, itch.io, zip.
