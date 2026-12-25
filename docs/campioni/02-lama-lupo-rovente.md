# Varek Sund, «il Lupo Rovente»

- **Ruolo:** Lama
- **Concept di riferimento:** barbaro dell'ascia, reso più magro e agile (il riferimento è massiccio come un Bastione)
- **Sponsor di provenienza:** Thermacore (inventato), fonderia di armi termiche. La sua ascia scalda il filo della lama fino a farlo diventare arancione.
- **Frase di presentazione dello show:** «Quando l'ascia si accende, conviene essere già dall'altra parte dell'arena!»

> Nome e frase sono proposte, da confermare.

## Statistiche

| Passo | Guardia | Integrità | Vis |
|---|---|---|---|
| 5 | 1 | 8 | 3 |

Equilibrio (22 dicembre 2026): Integrità da 9 a 8, Asce termiche da 4 a 3 dadi. Vinceva il 69% delle partite tra computer.

## Attacco: Asce termiche

- **Dadi:** 3
- **Gittata:** 1 (mischia)
- **Effetto:** ogni critico non annullato fa 2 danni invece di 1.

## Abilità base: Balzo del lupo

- **Costo:** 1 azione, una volta per attivazione
- **Effetto:** si muove fino a 3 esagoni. Può salire o scendere di 1 livello senza costo in più e senza danni, e durante il balzo non provoca Reazioni.

## Abilità tecnomagica: Fendente rovente

- **Costo:** 1 azione + 2 Vis, una volta per attivazione
- **Effetto:** attacca con le Asce termiche tirando 2 dadi in più (5 in tutto). L'attacco conta come uno dei 2 attacchi dell'attivazione. Ignora il dado di difesa in più dell'azione Guardia (cambiato il 22 dicembre 2026).

## Conti (calcolati con le regole dei dadi del documento di design)

Danno medio per attacco, tra parentesi la probabilità di fare almeno 1 danno.

| Attacco | Guardia 0 | Guardia 1 | Guardia 2 | Guardia 3 |
|---|---|---|---|---|
| Asce termiche (3 dadi, critico = 2) | 2,00 (88%) | 1,55 (73%) | 1,20 (58%) | 0,93 (46%) |
| Fendente rovente (5 dadi, critico = 2) | 3,33 (97%) | 2,78 (91%) | 2,30 (82%) | 1,88 (72%) |

- **Contro il Corridore (Guardia 1, Integrità 8):** con 2 colpi d'ascia fa in media 3,1 danni, con ascia e Fendente 4,3: servono circa 2 attivazioni.
- **Contro il Cecchino (Guardia 1, Integrità 7):** circa 2 attivazioni; in una sola, con ascia e Fendente, nel 16% dei casi.
- **Contro il Mastodonte (Guardia 3, Integrità 12):** servono 5–6 attivazioni. Il Lama non è fatto per sfondare i Bastioni.
- **Per lui:** con Guardia 1 e Integrità 8, un Mastodonte gli fa in media 1,12 danni a colpo (1,58 con la Carica), quindi deve colpire e allontanarsi.

## Sprite PixelLab

**Impostazioni:** le stesse del Mastodonte: 80 × 80, 8 direzioni, vista dall'alto bassa (low top-down).

```
lean athletic barbarian duelist, cyberpunk arena champion, wolf-head helmet of dark gunmetal plates with a glowing orange visor slit, black synthetic fur collar, light armor: one gunmetal shoulder guard, clawed bracers, plated greaves, bare wiry torso with leather straps and a small red gem chest clasp, crimson waist cloth, dual wielding two one-handed axes with red grips and orange-hot glowing blade edges, small embers, crouched ready stance, HD-2D pixel art
```

Sprite generati il 20 dicembre 2026: [`assets/sprites/lupo-rovente/`](../../assets/sprites/lupo-rovente/), stato in [`STATO.md`](../../assets/sprites/lupo-rovente/STATO.md). Arma scelta: due asce a una mano.

### Animazioni

Testi già corretti con quello che abbiamo imparato dal Mastodonte: effetti piccoli, colori originali, arma sotto la testa. PixelLab accetta solo numeri pari e aggiunge da solo la posa di partenza: impostando 4, 6 e 8 escono 5, 7 e 9 frame, come nelle animazioni del Mastodonte.

- **Attesa** (4 frame in PixelLab, 8 direzioni):
  `light bouncing ready stance, axe held low in both hands, embers drift from the hot blade, keeps original colors`
- **Corsa** (6 frame in PixelLab, 8 direzioni):
  `fast agile run, leaning forward, axe held low to the side, fur collar bouncing, keeps original colors`
- **Attacco – Asce termiche** (8 frame in PixelLab, 8 direzioni):
  `quick diagonal axe slash at chest height, small orange spark only at the impact, armor and cloth keep their original colors`
- **Colpo subito** (4 frame in PixelLab, 8 direzioni):
  `takes a hit, flinches back one step, recovers to ready stance`
- **K.O.** (6 frame in PixelLab, solo sud):
  `falls to his knees defeated, head bowed, axe on the ground`
- **Vittoria** (6 frame in PixelLab, solo sud):
  `spins the axe once at his side and howls at the crowd, keeps original colors`
- **Balzo del lupo** (6 frame in PixelLab, 8 direzioni, facoltativa):
  `short low forward leap, lands in a crouch, keeps original colors`
