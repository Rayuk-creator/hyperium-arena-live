# Okoro Varr, «il Mastodonte»

- **Ruolo:** Bastione
- **Concept di riferimento:** guerriero delle zanne
- **Sponsor di provenienza:** BioForge (inventato), laboratorio che coltiva creature sintetiche. Le sue piastre sono ossa e zanne di quelle creature, rinforzate con la Vis.
- **Frase di presentazione dello show:** «Undici stagioni, e nessuno l'ha mai spostato da una zona!»

> Nome e frase sono proposte, da confermare.

## Statistiche

| Passo | Guardia | Integrità | Vis |
|---|---|---|---|
| 3 | 3 | 12 | 3 |

Come tutti i Bastioni, in una zona conta come 2 campioni finché è in Guardia, altrimenti come 1 (deciso il 22 dicembre 2026: prima contava sempre 2 e vinceva il 74% delle partite tra computer).

Equilibrio (25 dicembre 2026): Mazza d'urto da 4 a 3 dadi, e la Carica ne tira 1 in più (4, come prima). Vinceva il 58% delle partite tra computer e faceva più danni di quasi tutti, pur essendo un difensore. Togliergli Integrità non cambiava niente: va K.O. una volta ogni 100 partite.

## Attacco: Mazza d'urto

- **Dadi:** 3
- **Gittata:** 1 (mischia)
- **Effetto:** se almeno un critico non viene annullato, il bersaglio viene spinto di 1 esagono lontano dal Mastodonte. Se finisce giù da un bordo, valgono le normali regole di caduta (1 danno per ogni livello oltre il primo).

## Abilità base: Muro di zanne

- **Costo:** 1 azione, una volta per attivazione
- **Effetto:** fino alla sua prossima attivazione, gli alleati adiacenti, a 1 livello di differenza al massimo, hanno +1 dado di difesa contro gli attacchi a distanza. Vale anche contro la Rifrazione di Ysolde, comunque pieghi il raggio.

## Abilità tecnomagica: Carica del Mastodonte

- **Costo:** 1 azione + 2 Vis, una volta per attivazione
- **Effetto:** si muove fino a 3 esagoni in linea retta, poi attacca con la Mazza d'urto tirando 1 dado in più (4 in tutto). L'attacco conta come uno dei 2 attacchi dell'attivazione. Sfonda vetrate, casse, distributori, siepi di neon e blocchi di schiuma che trova sulla linea, senza spendere movimento in più, e può fermarsi dove stavano; muretti e maxischermi lo fermano (cambiato il 22 dicembre 2026).

## Conti (dalla tabella «Danno atteso» del documento di design)

- **Contro Guardia 1 (Lama):** 1,12 danni medi, 73% di probabilità di fare almeno 1 danno (con la Carica 1,58 e 84%); circa 7 colpi per un K.O. È un difensore, non uno che elimina gli avversari.
- **Contro Guardia 3 (altro Bastione):** 0,61 danni medi (46%); con la Carica 0,94 (60%).
- **Per lui:** con 12 di Integrità e 4 dadi quando usa l'azione Guardia, è il campione più difficile da mettere K.O.
- **Vis:** parte con 1 e ne guadagna 1 a ogni attivazione, quindi può usare la Carica circa un'attivazione sì e una no, più spesso se si ferma su un Nodus Resonans acceso.

## Sprite PixelLab

**Impostazioni consigliate:** 80 × 80 (misura proposta, da confermare), 8 direzioni, vista dall'alto bassa (low top-down), contorno scuro, ombreggiatura media, dettaglio alto.

```
hulking dark-skinned gladiator, cyberpunk arena champion, heavy armor of ivory bio-ceramic plates grown from lab creatures, two huge curved tusks rising from the shoulder guards, beast-skull helmet with a glowing yellow visor slit, brass trim engraved with circuit patterns, dark scale-mail underneath, black synthetic fur and feather mantle, torn crimson cape, heavy shock mace with a tusk-shaped head and a glowing yellow energy coil, faint yellow energy veins in the armor, wide steady stance, HD-2D pixel art
```

Rotazioni e prime animazioni generate il 20 dicembre 2026: [`assets/sprites/mastodonte/`](../../assets/sprites/mastodonte/). Lo stato di ogni animazione è in [`STATO.md`](../../assets/sprites/mastodonte/STATO.md). La vista ovest si ottiene specchiando l'est.

### Animazioni

- **Attesa:** respira lento, il nucleo giallo della mazza pulsa.
- **Corsa:** passo pesante, il mantello ondeggia.
- **Attacco:** colpo dall'alto con la mazza, lampo giallo all'impatto.
- **Colpo subito:** arretra mettendosi di spalla, così le zanne parano.
- **K.O.:** cade in ginocchio e il visore si spegne.
- **Vittoria:** alza la mazza verso il pubblico.

Il colore della squadra non va nello sprite: è un anello luminoso sotto i piedi disegnato dal motore 3D, così lo stesso sprite vale per tutte e due le squadre.
