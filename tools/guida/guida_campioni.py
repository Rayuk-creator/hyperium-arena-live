# Guida PDF dei campioni, in italiano, per chi gioca. Statistiche, armi e costi arrivano da src/regole/campioni.js; i testi delle abilità sono qui sotto (TESTI) e vanno
# aggiornati quando cambia una regola. Se un campione del gioco non ha il testo, si ferma.
# Uso: python3 tools/guida/guida_campioni.py docs/guida/Guida-campioni-Hyperium.pdf      (servono node, Pillow e google-chrome)
import base64, io, json, os, subprocess, sys, tempfile
from PIL import Image
QUI = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); USCITA = os.path.abspath(sys.argv[1])
C = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', f"import {{CAMPIONI, NUOVI}} from '{QUI}/src/regole/campioni.js'; console.log(JSON.stringify([CAMPIONI, NUOVI]))"]))
C, NUOVI = C; C = {**C, **NUOVI}  # quelli in preparazione ci sono, segnati «in arrivo»

# soprannome, in una riga, effetto dell'arma, abilità base, tecnomagica, come usarlo, attenzione
TESTI = {
 'mastodonte': dict(sop='il Mastodonte', riga='Tiene il posto e spinge via chi si avvicina',
  arma='Se passa almeno un critico, spinge il bersaglio di 1 esagono. Se cade da un bordo si fa male.',
  base='Fino alla sua prossima attivazione, gli alleati accanto a lui hanno <b>1 dado di difesa in più</b> contro i colpi da lontano. Non vale per lui.',
  tecno='Corre fino a <b>3 esagoni in linea retta</b> e colpisce con la mazza a <b>4 dadi</b>. Sfonda casse, vetrate, distributori, siepi e schiuma; muretti e maxischermi lo fermano. Conta come uno dei 2 attacchi.',
  usa=['Mettilo in una zona e finisci con Guardia: difende con 4 dadi ed è difficile mandarlo via.', 'Tieni accanto a lui i campioni fragili quando usi il Muro di zanne.', 'La Carica può far guadagnare Hype due volte: con i critici e rompendo una copertura con un nemico dietro.'],
  occhio='È lento: se ti girano intorno non li raggiunge. Radicato si muove di 1 solo esagono.'),
 'lupo-rovente': dict(sop='il Lupo Rovente', riga='Salta addosso e fa più danni di tutti',
  arma='Ogni critico che passa fa <b>2 danni</b> invece di 1.',
  base='Si muove fino a <b>3 esagoni</b>, salendo o scendendo di 1 livello senza costo in più e senza danni. <b>Non provoca Reazioni.</b>',
  tecno='Un attacco con le asce a <b>5 dadi</b>. Ignora il dado in più dell\'azione Guardia. Conta come uno dei 2 attacchi.',
  usa=['Balzo per arrivare accanto, Fendente, poi un colpo normale: sono 3 azioni e 2 attacchi.', 'Scegli bersagli con Guardia 1: Reel-9, Vesna, Nerine, Ren.', 'È uno dei migliori per l\'Hype: con 5 dadi contro Guardia 1 passa un critico 53 volte su 100.'],
  occhio='Ha Guardia 1. Se resta in mezzo ai nemici dopo il colpo, di solito paga caro.'),
 'riavvolgitore': dict(sop='il Riavvolgitore', riga='Esce, spara e torna al riparo',
  arma='<b>Mira ferma:</b> 1 dado in più se in questa attivazione non ha usato Muovi. Non spara con un nemico accanto: in quel caso usa il Calcio, che in Reazione non perde il dado.',
  base='Sceglie un nemico in vista entro <b>8 esagoni</b>. Fino a fine round le coperture gli danno <b>1 dado di difesa in meno</b>: una cassa non gli serve più a niente.',
  tecno='Torna subito dove ha cominciato l\'attivazione. <b>Non costa azioni</b>, solo Vis, ma prende il posto di uno dei 2 attacchi. Funziona anche dopo aver finito le azioni.',
  usa=['Fermo e in alto tira 6 dadi: è il modo più semplice per fare critici e Hype.', 'Esci, spara e usa Riavvolgi per tornare dietro la copertura.', 'Registra chi si nasconde, poi colpiscilo anche con gli altri.'],
  occhio='Ha solo 7 di Integrità. Se una Lama gli arriva accanto, usa Riavvolgi o allontanati.'),
 'vedova-di-seta': dict(sop='la Vedova di Seta', riga='Tira i nemici fuori posto e sale dappertutto',
  arma='Se fa danno tira il bersaglio di <b>1 esagono</b> verso di lei, <b>2</b> se passa un critico. Mai in salita; se cade da un bordo si fa male.',
  base='Si muove fino a <b>3 esagoni</b> e può salire fino a <b>2 livelli</b> senza scale. Scendere non fa danni. <b>Non provoca Reazioni.</b>',
  tecno='Mette un doppione in un esagono libero e in vista entro <b>4 esagoni</b>. Il primo attacco contro di lei va a vuoto: Vesna si scambia di posto con il doppione. Dura fino alla sua prossima attivazione.',
  usa=['Sali con il Filo d\'ascesa e colpisci dall\'alto: 4 dadi invece di 3.', 'Togli un nemico da una zona, o tiralo vicino alle tue Lame.', 'Metti il doppione dove ti andrebbe bene finire: è lì che ricompare.'],
  occhio='Il doppione salva da un attacco solo. Se porta la bandiera, con lo scambio la lascia a terra.'),
 'serra-viva': dict(sop='la Serra Viva', riga='Rallenta chi deve arrivare da qualche parte',
  arma='Se fa danno, il bersaglio diventa <b>Radicato</b>: ogni Muovi vale 2 esagoni in meno.',
  base='Fa crescere una siepe in un esagono libero e in vista entro <b>3 esagoni</b>. Ripara come una cassa (<b>1 dado di difesa</b>), blocca il passaggio, resistenza 2. Al massimo 2 siepi.',
  tecno='Sceglie un esagono in vista entro <b>5</b>: quello e i 6 intorno fioriscono fino alla sua prossima attivazione. I nemici dentro, chi ci entra e chi ci finisce l\'attivazione diventano <b>Radicati</b>.',
  usa=['Usala contro Ren, Varek e chi porta la bandiera: sono quelli a cui il movimento serve di più.', 'Chiudi un passaggio stretto o un ponte con una siepe.', 'È l\'unica con 4 Vis al massimo: carica può fare due Fioriture di fila.'],
  occhio='Da sola fa pochi danni. Ha Guardia 1: falle crescere una siepe davanti.'),
 'lanterna-palude': dict(sop='la Lanterna della Palude', riga='Cura la squadra e ripara le coperture',
  arma='Nessun effetto in più. Si può usare anche contro un nemico accanto.',
  base='Un alleato accanto, o lei stessa, recupera <b>2 Integrità</b> e non è più Radicato. Oppure ripara di 2 una copertura accanto non ancora rotta.',
  tecno='Manda il drone in un esagono in vista entro <b>4</b>. Gli alleati lì e nei 6 esagoni intorno recuperano subito <b>1 Integrità</b>. Finché il drone resta, chi finisce lì la propria attivazione ne recupera un\'altra.',
  usa=['Il Gel costa solo 1 azione e niente Vis: usalo a ogni attivazione se qualcuno è ferito.', 'Falla giocare prima dei compagni feriti: poi finiscono l\'attivazione nel vapore.', 'Cura chi rischia il K.O.: togli all\'avversario 1 punto e 2 Hype.'],
  occhio='Deve stare accanto a chi cura, quindi vicino alla mischia. Non ha armi da mischia e non fa Reazioni.'),
 'campana-di-schiuma': dict(sop='la Campana di Schiuma', riga='Crea gradini e spegne gli effetti nemici',
  arma='Se passa almeno un critico, spinge il bersaglio di 1 esagono.',
  base='Crea un blocco in un esagono libero e in vista entro <b>3 esagoni</b>. È un <b>gradino</b> alto 1 livello e ripara come una cassa. Resistenza 3. Al massimo 2 blocchi.',
  tecno='Copre un esagono in vista entro <b>4</b> e i 6 intorno fino alla sua prossima attivazione. Toglie agli alleati Radicato e Registrato, spegne le abilità nemiche rimaste in campo, e lì dentro i nemici <b>non possono usare tecnomagiche</b>.',
  usa=['Metti un blocco e fai salire un compagno che spara: 1 dado in più contro chi sta sotto.', 'Tieni la Schiuma ignifuga per Nerine, Vesna, Ysolde e Ilka: toglie il doppione, e spegne Fioritura, Occhio vigile e drone se ne copre il centro.', 'Al Mercato un blocco nell\'acqua fa da ponte.'],
  occhio='I blocchi li possono usare anche i nemici.'),
 'controcorrente': dict(sop='il Controcorrente', riga='Arriva prima di tutti, colpisce e scappa',
  arma='Se fa danno, dopo può spostarsi di <b>1 esagono gratis</b>, senza provocare Reazioni.',
  base='Si muove fino a <b>4 esagoni</b> passando <b>attraverso i nemici</b>, macerie e acqua. Non sale di livello. <b>Non provoca Reazioni.</b>',
  tecno='Salta in un esagono libero entro <b>2</b>, a <b>qualsiasi livello</b>, sopra coperture e campioni. Niente danni da caduta e niente Reazioni.',
  usa=['È il migliore per la bandiera: Passo 6 e la Scivolata per uscire dalla folla.', 'Colpisci e usa il passo gratis per staccarti.', 'Con Muovi, Muovi e Scivolata fa fino a 16 esagoni in un\'attivazione.'],
  occhio='Ha Guardia 1. Se Nerine lo rende Radicato, il suo Muovi scende da 6 a 4 esagoni e la Scivolata da 4 a 2.'),
 'crisalide': dict(sop='la Crisalide', riga='Trattiene i nemici e lascia una copertura',
  arma='In Reazione <b>non perde il dado</b>: ne tira 3 invece di 2.',
  base='Fino alla sua prossima attivazione non può essere spinto né tirato, e ai nemici accanto a lui <b>andarsene costa 1 di movimento in più</b>.',
  tecno='Si libera di Radicato e Registrato, si sposta fino a <b>2 esagoni</b> senza Reazioni e lascia dov\'era un <b>guscio</b> che ripara come una cassa. Uno alla volta. Con la bandiera 1 esagono.',
  usa=['Fallo giocare tardi: finché non si attiva, chi gli entra accanto rischia una Reazione a 3 dadi.', 'Se nella zona siete uno contro uno nessuno prende il punto: per vincerla porta un compagno.', 'Usa la Muta per lasciare un riparo a un compagno.'],
  occhio='Guardia 2, non 3 come Okoro: da lontano si colpisce meglio.'),
 'cicala': dict(sop='la Cicala d\'Argento', riga='Cerca chi è solo e punisce chi lo attacca',
  arma='<b>Solista:</b> 1 dado in più se accanto al bersaglio non c\'è nessun altro campione, né amico né nemico.',
  base='Va in Guardia, e il <b>primo nemico che lo attacca in mischia riceve subito un colpo</b>. Dura fino alla sua prossima attivazione. Non si somma con l\'azione Guardia.',
  tecno='Un taglio in linea retta lungo <b>3 esagoni</b>: attacca <b>tutti i nemici sulla linea</b> con 3 dadi a testa. Conta come un attacco solo.',
  usa=['Attacca chi si è staccato dal gruppo: 4 dadi.', 'Chiudi l\'attivazione con il Contrappunto quando resti accanto a un nemico.', 'Un Acuto su due nemici sono due tiri: doppia occasione di critici e Hype.'],
  occhio='Contro squadre unite perde il Solista, e il Contrappunto non risponde ai colpi da lontano.'),
 'occhio-cremisi': dict(sop='l\'Occhio Cremisi', riga='Colpisce dietro i ripari e sorveglia i passaggi',
  arma='<b>A fuoco:</b> 1 dado in più se il bersaglio è ad almeno 5 esagoni.',
  base='Il raggio <b>piega una volta</b> e colpisce anche chi è dietro un riparo o un maxischermo: 3 dadi, strada di 8 esagoni in tutto, e il bersaglio tira <b>1 dado di difesa in meno</b>. Conta come uno dei 2 attacchi.',
  tecno='Sorveglia un esagono in vista entro <b>8</b> e i 6 intorno. Il primo nemico che ci entra o ci si muove riceve un colpo, con <b>1 dado di difesa in meno</b>. Dura fino alla sua prossima attivazione.',
  usa=['Stai lontana: da 5 esagoni in su tira 4 dadi anche dopo un Muovi.', 'Metti l\'Occhio vigile su un ponte, in piazza o all\'ingresso di una zona.', 'La Rifrazione costa solo 1 azione: usala contro chi si nasconde.'],
  occhio='È lenta e da vicino è debole. Chi si muove con Balzo, Scivolata, Salto o Filo d\'ascesa non fa scattare l\'Occhio.'),
 'scia-dolce': dict(sop='la Scia Dolce', riga='Porta i compagni dove servono e copre la strada',
  arma='<b>Rincorsa:</b> 1 dado in più se in questa attivazione ha già usato Muovi. Non vale in Reazione.',
  base='Si muove fino a <b>3 esagoni</b> e lascia vapore dove è passata, fino alla sua prossima attivazione. I colpi da lontano che lo toccano tirano <b>1 dado in meno</b>, per tutti. Provoca Reazioni.',
  tecno='Si muove fino a <b>4 esagoni</b> portando con sé <b>un alleato accanto</b>, che arriva accanto a lei. <b>Nessuno dei due provoca Reazioni.</b> Con la bandiera, sua o di lui, 1 esagono in meno.',
  usa=['Porta Okoro o Tibor in una zona: da soli ci mettono di più.', 'Muovi, poi due Stivalate: colpisce a 4 dadi.', 'Al Mercato porta verso casa chi ha la bandiera.', 'Passa davanti ai compagni con la Scia quando i nemici sparano da lontano.'],
  occhio='Il vapore disturba anche i tuoi che sparano. La Consegna serve solo se ha un compagno accanto.'),
 'colosso-innestato': dict(sop='il Colosso Innestato', riga='Muove i compagni e prende il loro posto',
  arma='Nessun effetto in più: la sua forza sono gli ordini.',
  base='Un <b>alleato in vista entro 3 esagoni</b> si muove subito fino a <b>2 esagoni</b>, senza spendere niente, anche se ha già giocato. Provoca Reazioni come un Muovi. Con la bandiera 1 esagono.',
  tecno='Si <b>scambia di posto</b> con un alleato in vista entro <b>4 esagoni</b>, 3 se uno dei due ha la bandiera. <b>Nessuno dei due provoca Reazioni</b>, e un alleato circondato se ne va senza tirare.',
  usa=['Usa l\'Impulso su chi ha già giocato: è un movimento in regalo.', 'Con il Cambio togli dai guai un compagno ferito e metti lui al suo posto.', 'Al Mercato avvicina a casa chi ha la bandiera.'],
  occhio='Da solo vale poco: gli ordini vogliono compagni vicini e in vista.'),
 'valzer-corazzato': dict(sop='il Valzer Corazzato', riga='Due figure, un campione solo: dirigono la squadra da lontano',
  arma='Ambrus lancia Odile, che colpisce e torna. Non possono reagire.',
  base='<b>Due alleati diversi</b>, in vista entro <b>6 esagoni</b>, si muovono subito di <b>1 esagono</b> a testa, anche se hanno già giocato. Il secondo ordine non costa niente e si può dare più tardi nella stessa attivazione. Provoca Reazioni.',
  tecno='<b>Due alleati</b> in vista entro 6 esagoni <b>si scambiano di posto</b>; tra loro al massimo 4 esagoni, 3 con la bandiera. <b>Niente Reazioni</b>, e chi è circondato se ne va senza tirare.',
  usa=['Falli giocare dopo i compagni: gli ordini valgono anche per chi ha già giocato.', 'Porta due compagni dentro una zona, o via dal tiro.', 'Con il Cambio metti un compagno sano al posto di un ferito.'],
  occhio='Con 1 esagono non si salgono gradini né si entra in acqua o macerie. Un compagno solo in vista vale metà.'),
}
manca = [i for i in C if i not in TESTI]
if manca: sys.exit(f'Mancano i testi di: {manca}')

def png(i, dove='south', x=6):
    s = Image.open(f'{QUI}/dati/campioni/{i}.png').convert('RGBA').crop((7, 14, 97, 104)) if i == 'valzer-corazzato' else Image.open(f'{QUI}/assets/sprites/{i}/Idle/rotations/{dove}.png').convert('RGBA'); # Ambrus e Odile: il foglio con i due uniti
    s = s.resize((s.width * x, s.height * x), 0); b = io.BytesIO(); s.save(b, 'PNG'); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
font = lambda p: base64.b64encode(open(f'{QUI}/lib/chakra-petch/chakra-petch-{p}.woff2', 'rb').read()).decode()
dove = lambda w: 'mischia' if w['gittata'] == 1 else f"gittata {w['gittata']}"
costo = lambda t: f"{t['costo']} Vis, nessuna azione" if t.get('libera') else f"1 azione e {t['costo']} Vis"
ordine = sorted(C, key=lambda i: ['Bastione', 'Lama', 'Cecchino', 'Arcanista', 'Tecnico', 'Corridore', 'Stratega'].index(C[i]['ruolo'])); PRIMA = 5
_r = [C[i]['nome'].split(' ')[0] for i in ordine if any(w['gittata'] == 1 for w in C[i]['armi'])]; REAGISCE = ', '.join(_r[:-1]) + ' e ' + _r[-1]  # chi ha un'arma da mischia: dalle regole, così un campione nuovo non si dimentica

def scheda(n, i):
    c, t = C[i], TESTI[i]; armi = ' '.join(f"<h3>{w['nome']} <em>{w['dadi']} dadi, {dove(w)}</em></h3>" for w in c['armi'])
    return f'''<section class="camp"><header><img src="{png(i)}" alt=""><div><p class="ruolo">{c['ruolo']}{' · in arrivo' if i in NUOVI else ''}</p><h2>{c['nome']}</h2><p class="sop">«{t['sop']}»</p><p class="riga">{t['riga']}</p></div></header>
<dl>{''.join(f'<div><dt>{a}</dt><dd>{c[b]}</dd></div>' for a, b in [('Passo','passo'),('Guardia','guardia'),('Integrità','integrita'),('Vis massima','vis')])}</dl>
<div class="corpo"><div class="voce"><p class="tipo">Attacco</p><div>{armi}<p>{t['arma']}</p></div></div>
<div class="voce"><p class="tipo">Abilità base</p><div><h3>{c['base']['nome']} <em>1 azione</em></h3><p>{t['base']}</p></div></div>
<div class="voce vis"><p class="tipo">Tecno&shy;magica</p><div><h3>{c['tecno']['nome']} <em>{costo(c['tecno'])}</em></h3><p>{t['tecno']}</p></div></div>
<h4>Come usarlo bene</h4><ul>{''.join(f'<li>{x}</li>' for x in t['usa'])}</ul><p class="occhio"><b>Attento:</b> {t['occhio']}</p></div><footer>{n}</footer></section>'''.replace('Come usarlo bene', 'Come usarla bene' if i in ('vedova-di-seta','serra-viva','lanterna-palude','campana-di-schiuma','occhio-cremisi','scia-dolce') else 'Come usarli bene' if i == 'valzer-corazzato' else 'Come usarlo bene')

tab = ''.join(f"<tr><td><img src='{png(i,x=2)}'></td><td><b>{C[i]['nome']}</b><br><span>{C[i]['ruolo']}{', in arrivo' if i in NUOVI else ''}</span></td><td>{C[i]['passo']}</td><td>{C[i]['guardia']}</td><td>{C[i]['integrita']}</td><td>{C[i]['armi'][0]['dadi']}</td><td>{'1' if C[i]['armi'][0]['gittata']==1 else C[i]['armi'][0]['gittata']}</td><td class='p'>{PRIMA+n}</td></tr>" for n, i in enumerate(ordine))
html = f'''<!doctype html><html lang="it"><meta charset="utf-8"><title>Hyperium: Arena Live, guida ai campioni</title><style>
@font-face{{font-family:CP;font-weight:500;src:url(data:font/woff2;base64,{font(500)})}}@font-face{{font-family:CP;font-weight:700;src:url(data:font/woff2;base64,{font(700)})}}
@page{{size:148mm 210mm;margin:0}}*{{box-sizing:border-box;margin:0;padding:0}}body{{font:500 10.5pt/1.38 CP;color:#131a2e;-webkit-print-color-adjust:exact}}
section{{width:148.4mm;height:210mm;position:relative;overflow:hidden;break-after:page;background:#fff}}section:last-child{{break-after:auto}}footer{{position:absolute;right:10mm;bottom:6mm;font-size:9pt;color:#5a6785}}
h1{{font-size:34pt;line-height:1.02}}h2{{font-size:24pt;line-height:1.05}}h3{{font-size:12pt;line-height:1.25}}h3 em{{font-style:normal;font-weight:500;font-size:9.5pt;color:#4a5775;white-space:nowrap;margin-left:1.5mm}}
.cop{{background:#0b1120;color:#e6edf7;padding:16mm 10mm}}.cop p{{color:#b6c4db;font-size:13pt;margin-top:4mm}}.fila{{display:grid;grid-template-columns:repeat(4,1fr);gap:2mm 1mm;margin-top:8mm}}.fila div{{text-align:center;font-size:8.5pt;font-weight:700}}.fila img{{width:27mm;display:block;margin:0 auto 1mm;image-rendering:pixelated}}
.testo{{padding:12mm 11mm}}.testo h2{{margin-bottom:4mm}}.testo h4{{font-size:12.5pt;margin:4.5mm 0 1.2mm}}.testo p+p{{margin-top:2mm}}ul{{padding-left:4.5mm}}li{{margin-top:1.1mm}}li::marker{{color:#0b8c80}}
.fitta{{padding-top:9mm}}.fitta h2{{margin-bottom:2mm}}.fitta h4{{margin-top:3.2mm}}.fitta td,.fitta th{{padding-top:.65mm;padding-bottom:.65mm}}.fitta li{{margin-top:.6mm}}table{{width:100%;border-collapse:collapse;margin-top:2mm}}td,th{{border-bottom:.25mm solid #d3dae8;padding:1.1mm 1.2mm;text-align:left;vertical-align:middle}}th{{font-size:9pt;color:#4a5775}}td.n,th.n{{text-align:right;white-space:nowrap}}
.elenco td:nth-child(n+3),.elenco th:nth-child(n+3){{text-align:center}}.elenco img{{width:10.4mm;display:block;image-rendering:pixelated}}.elenco td{{padding:.25mm 1mm;line-height:1.22}}.elenco span{{color:#4a5775;font-size:9pt}}.elenco .p{{color:#0b776d;font-weight:700}}
.camp header{{background:#0b1120;color:#e6edf7;height:58mm;display:grid;grid-template-columns:56mm 1fr;align-items:center;padding:0 9mm 0 5mm}}.camp header img{{width:54mm;image-rendering:pixelated}}.ruolo{{color:#3ee0d0;font-weight:700;font-size:11pt}}.sop{{font-size:12.5pt;color:#b6c4db;margin-top:1mm}}.riga{{margin-top:3mm;font-size:11pt;line-height:1.3}}
dl{{display:grid;grid-template-columns:repeat(4,1fr);background:#e8edf6}}dl div{{text-align:center;padding:1.8mm 0}}dt{{font-size:9pt;color:#4a5775}}dd{{font-weight:700;font-size:16pt;line-height:1.1}}
.corpo{{padding:3.5mm 10mm 0}}.voce{{display:grid;grid-template-columns:19mm 1fr;gap:3mm;padding:2.3mm 0;border-bottom:.25mm solid #d3dae8}}.tipo{{font-size:9pt;font-weight:700;line-height:1.25;color:#0b776d;padding-top:.7mm;hyphens:manual}}.vis .tipo{{color:#8a5f00}}
.corpo h4{{font-size:11.5pt;margin-top:3mm}}.occhio{{margin-top:2.2mm}}
</style><body>
<section class="cop"><h1>Hyperium<br>Arena Live</h1><p>Guida ai campioni: chi sono, cosa fanno le loro abilità e come guadagnare Hype</p><div class="fila">{''.join(f'<div><img src="{png(i)}">{C[i]["nome"]}</div>' for i in ordine)}</div></section>
<section class="testo"><h2>Le regole in breve</h2>
<h4 style="margin-top:0">Ogni attivazione: 3 azioni</h4><p>Muovi, Attacca (al massimo 2 volte), abilità base, abilità tecnomagica, Guardia. Ogni abilità si usa una volta per attivazione.</p>
<h4>I dadi</h4><table><tr><th>Esce</th><th>Se attacchi</th><th>Se difendi</th></tr><tr><td>1, 2, 3</td><td>Niente</td><td>Niente</td></tr><tr><td>4, 5</td><td>1 danno</td><td>Annulla un 4 o un 5</td></tr><tr><td><b>6</b></td><td><b>Critico:</b> 1 danno</td><td>Annulla un critico, o un 4 o 5</td></tr></table><p style="margin-top:1.5mm">Un critico si ferma solo con un 6.</p>
<h4>Dadi in più per chi attacca</h4><ul><li>Sei più in alto del bersaglio: 1 dado.</li><li>In mischia, 1 dado per ogni altro tuo campione accanto al bersaglio, fino a 2.</li><li>Ti sei fermato su un cristallo viola (Nodus): 1 Vis e 1 dado al prossimo attacco.</li><li>Oltre la gittata, fino al doppio: 1 dado in meno.</li></ul>
<h4>Dadi in più per chi difende</h4><ul><li>Guardia: 1 dado fino alla prossima attivazione.</li><li>Copertura subito davanti: 1 dado, 2 se è un muretto.</li></ul>
<h4>Vis e Reazione</h4><p>Ogni campione parte con 1 Vis e ne prende 1 quando si attiva: già alla prima attivazione può usare la tecnomagica.</p><p><b>Reazione:</b> se un nemico ti entra accanto e non hai ancora giocato, puoi colpirlo con 1 dado in meno. Poi avrai 2 azioni invece di 3. Possono farlo {REAGISCE}.</p><footer>2</footer></section>
<section class="testo fitta"><h2>Come guadagnare Hype</h2>
<table><tr><th>Cosa fai</th><th class="n">Hype</th></tr><tr><td>Ogni critico (6) che l'avversario non annulla</td><td class="n"><b>+1</b></td></tr><tr><td>Mandi K.O. un avversario</td><td class="n"><b>+2</b></td></tr><tr><td>Attacchi da almeno 2 livelli più in alto, anche se manchi</td><td class="n"><b>+1</b></td></tr><tr><td>Rompi una copertura con un nemico subito dietro</td><td class="n"><b>+1</b></td></tr></table>
<p style="margin-top:3mm">In 300 partite tra computer a Normale ogni squadra ne guadagna circa 20 a partita: <b>due terzi dai critici, quasi tutto il resto dai K.O.</b> Quindi servono più attacchi, con più dadi, contro chi si difende con meno dadi.</p>
<h4>Quante volte passa almeno un critico, su 100 attacchi</h4><table><tr><th>Dadi di chi attacca</th><th class="n">1 dado in difesa</th><th class="n">2 dadi</th><th class="n">3 dadi</th></tr><tr><td>3</td><td class="n">36</td><td class="n">31</td><td class="n">27</td></tr><tr><td>4</td><td class="n">45</td><td class="n">40</td><td class="n">35</td></tr><tr><td>5</td><td class="n">53</td><td class="n">47</td><td class="n">42</td></tr><tr><td>6</td><td class="n">60</td><td class="n">54</td><td class="n">48</td></tr></table>
<h4>In pratica</h4><ul><li>Fai <b>2 attacchi</b> ogni volta che puoi.</li><li>Prima di colpire cerca un dado in più: un gradino, un compagno accanto al bersaglio, un Nodus.</li><li>Finisci i feriti: un K.O. vale 1 punto e 2 Hype.</li><li>I critici contano anche in Reazione. Non contano contro le coperture.</li></ul>
<h4>Come spenderlo</h4><table><tr><td>Ritirare fino a 2 dadi, in attacco o in difesa</td><td class="n"><b>2</b></td></tr><tr><td>Un'azione in più, una volta per attivazione</td><td class="n"><b>3</b></td></tr><tr><td>Il colpo di scena dello sponsor, una volta a partita</td><td class="n"><b>4</b></td></tr></table><p style="margin-top:2mm">Il massimo è 10: quello in più si perde, quindi non tenerlo da parte.</p><footer>3</footer></section>
<section class="testo"><h2>Tutti a confronto</h2><table class="elenco"><tr><th></th><th>Campione</th><th>Passo</th><th>Guardia</th><th>Integrità</th><th>Dadi</th><th>Gittata</th><th>Pagina</th></tr>{tab}</table><p style="margin-top:2.5mm;font-size:9.5pt">Dadi e gittata sono quelli dell'arma principale; gittata 1 vuol dire mischia.{' «In arrivo»: nel gioco non si può ancora scegliere.' if NUOVI else ''}</p><footer>4</footer></section>
{''.join(scheda(PRIMA+n, i) for n, i in enumerate(ordine))}
<section class="testo fitta"><h2>Parole e sponsor</h2>
<h4 style="margin-top:0">Che cosa vuol dire</h4><ul><li><b>Accanto:</b> nell'esagono vicino, a 1 livello di differenza al massimo.</li><li><b>Radicato:</b> ogni Muovi e ogni abilità di movimento vale 2 esagoni in meno (almeno 1). Finisce con la prossima attivazione di chi lo subisce.</li><li><b>Registrato:</b> le coperture danno 1 dado in meno, fino a fine round.</li><li><b>Risonanza:</b> 1 dado in più al prossimo attacco, presa da un Nodus.</li><li><b>In vista:</b> nessun maxischermo o piano più alto in mezzo. Le coperture normali non bloccano la vista.</li><li><b>Resistenza:</b> quanti danni regge una copertura prima di rompersi.</li></ul>
<h4>K.O. e rientro</h4><p>Un K.O. dà 1 punto e 2 Hype all'avversario. A fine round il campione rientra con l'Integrità piena e 1 Vis.</p>
<h4>I quattro sponsor (4 Hype, una volta a partita)</h4><table><tr><td><b>Zefirax</b></td><td>Cala fino a 3 casse entro 2 esagoni da un punto a scelta.</td></tr><tr><td><b>Noctelia</b></td><td>Fino a fine round nessuno colpisce oltre 3 esagoni, nemmeno tu.</td></tr><tr><td><b>Fizzalume</b></td><td>I tuoi campioni in campo recuperano 1 Integrità e 1 Vis e non sono più Radicati.</td></tr><tr><td><b>Tutelior</b></td><td>Scegli un avversario: se va K.O. entro fine round vale 2 punti.</td></tr></table>
<h4>Come si fanno punti</h4><ul><li><b>Studio Zenit:</b> 1 punto a fine round per ogni zona in cui hai più campioni degli avversari. In parità non segna nessuno.</li><li><b>Mercato dei Canali:</b> 3 punti se porti la bandiera nel tuo schieramento. Prenderla o passarla costa 1 azione; chi la porta ha Passo 1 in meno. <b>Con 2 o più avversari accanto deve sganciarsi:</b> dadi pari al suo Passo, un 4, 5 o 6 per avversario. Se no perde l'azione, se sì fa 1 esagono per azione.</li><li><b>K.O.:</b> 1 punto. Chi arriva a 15 vince subito.</li></ul><footer>{PRIMA+len(ordine)}</footer></section></body></html>'''
with tempfile.TemporaryDirectory() as d:
    f = os.path.join(d, 'g.html'); open(f, 'w', encoding='utf8').write(html)
    subprocess.run(['google-chrome', '--headless=new', '--no-sandbox', '--disable-gpu', '--no-pdf-header-footer', f'--user-data-dir={d}/c', f'--print-to-pdf={USCITA}', 'file://' + f], check=True, capture_output=True, timeout=120)
print(USCITA, os.path.getsize(USCITA) // 1024, 'KB,', len(ordine), 'campioni')
