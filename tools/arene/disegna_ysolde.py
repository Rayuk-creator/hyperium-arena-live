"""Vista sud di Ysolde Kray (tiratrice scelta), 80 x 80, disegnata a parti dal codice (dietro -> davanti).

Uso: python3 tools/arene/disegna_ysolde.py assets/sprites/occhio-cremisi/riferimento-sud.png
"""
import sys
import numpy as np, cv2
from PIL import Image
N=80; S=16
img=np.zeros((N,N,4),np.uint8)
def h(c): return tuple(int(c[i:i+2],16) for i in (1,3,5))
K=h('#05060a')
G=[h(c) for c in ('#12141b','#1f222c','#30343f','#454b59','#626a7b','#8790a0')]     # grafite
R=[h(c) for c in ('#33080f','#5c0d1a','#8f1727','#bd2a36','#e2605c')]               # cremisi
C=[h(c) for c in ('#250810','#46101a','#6b1a22','#922a2b','#b8443a','#d96f57')]     # capelli
A=[h(c) for c in ('#23283a','#47506a','#74809d','#a5b3ca','#d3deea','#f6fbff')]     # argento
P=[h(c) for c in ('#7c4038','#b06f5d','#d99c85','#f0c4aa','#fde0cb')]               # pelle
L=[h(c) for c in ('#1c1619','#30262a','#493b3d','#675455','#8a7470')]               # cuoio
def poly(p):
    m=np.zeros((N*S,N*S),np.uint8)
    cv2.fillPoly(m,[np.round(np.array(p,float)*S).astype(np.int32)],255)
    return cv2.resize(m,(N,N),interpolation=cv2.INTER_AREA)>=128
def disc(x,y,r):
    yy,xx=np.mgrid[0:N,0:N]+.5
    return (xx-x)**2+(yy-y)**2<=r*r
def linea(p,w):
    m=np.zeros((N*S,N*S),np.uint8)
    q=np.round(np.array(p,float)*S).astype(np.int32)
    cv2.polylines(m,[q],False,255,int(w*S))
    return cv2.resize(m,(N,N),interpolation=cv2.INTER_AREA)>=128
def riga(p):                       # linea di 1 pixel
    m=np.zeros((N,N),np.uint8)
    for a,b in zip(p[:-1],p[1:]): cv2.line(m,tuple(map(int,a)),tuple(map(int,b)),255,1,cv2.LINE_8)
    return m>0
CROCE=np.array([[0,1,0],[1,1,1],[0,1,0]],np.uint8)
def gonfia(m): return cv2.dilate(m.astype(np.uint8),CROCE)>0
def col(m,c): img[m]=(*c,255)
def parte(m,base,ombre=(),contorno=K):
    if contorno is not None: col(gonfia(m)&~m,contorno)
    col(m,base)
    for s,c in ombre: col(s&m,c)
def px(x,y,c): img[y,x]=(*c,255)


V=[h(c) for c in ('#16303f','#2f617c','#6fb0c8','#c8ecf4')]                         # vetro freddo
yy,xx=np.mgrid[0:N,0:N]+.5
CX=36
# ---------- bavero alto dietro la testa e falde posteriori
parte(poly([(24,20),(25.5,10),(29,8),(43,8),(46.5,10),(48,20)]),G[1],[(poly([(27.6,20),(28.6,11),(43.4,11),(44.4,20)]),R[0]),(poly([(24,20),(25.5,10),(27,9),(26,20)]),G[3])])
parte(poly([(27,40),(45,40),(52,69),(47,72),(41,66),(31,66),(25,72),(20,69)]),R[0],[(poly([(28,40),(44,40),(45,58),(27,58)]),G[0])])
# ---------- gambe
def gamba(x0,x1,x2,seg):
    m=poly([(x0-4,40),(x0+4,40),(x1+3.4,57),(x1-3.4,57)])
    parte(m,G[1],[(poly([(x0-2.4,40),(x0+.4,40),(x1+.6,57),(x1-2,57)]),G[2]),(poly([(x0-1.8,44),(x0-.6,44),(x1-.6,54),(x1-1.6,54)]),G[3])])
    # stivale corazzato
    f=lambda a,b:(a,b) if seg<0 else (-a,b)
    st=poly([(x1-3.2,55),(x1+3.2,55),(x1+3.4,62),(x2+2.8,71)]+[(x2+dx,dy) for dx,dy in ((2.8,78),(-2.8,78))]+[(x2-2.8,71),(x1-3.4,62)])
    st|=poly([(x2,71.5),(x2+f(-3,0)[0],72.5),(x2+f(-5.4,0)[0],76),(x2+f(-5.4,0)[0],78),(x2,78)])
    parte(st,G[2],[(poly([(x1+1,55),(x1+5,55),(x2+7,79),(x2+1,79)]),G[1]),(poly([(0,77),(80,77),(80,79),(0,79)]),G[0])])
    # schiniere d'argento
    sc=poly([(x1-2.4,62),(x1+1.6,62),(x2+1.2,71.4),(x2-.4,73),(x2-2.2,71.4)])
    parte(sc,G[4],[(poly([(x1-3,61),(x1-1.2,61),(x2-1.2,73),(x2-3,73)]),A[3]),(poly([(x1+.6,61),(x1+3,61),(x2+3,74),(x2+.2,74)]),G[2])],G[0])
    col(riga([(int(x1-3),66),(int(x1+3),66)])&sc,A[0])
    # punta
    t=poly([(x2+f(-1,0)[0],74),(x2+f(-5.6,0)[0],75),(x2+f(-5.6,0)[0],77),(x2+f(-1,0)[0],77)])&st
    col(t,G[4]); col(t&poly([(0,74),(80,74),(80,75.2),(0,75.2)]),A[3])
    # ginocchiera tonda, da chi spara in ginocchio
    parte(disc(x1,58.5,3.3),A[2],[(disc(x1-.9,57.6,2.2),A[4]),(disc(x1-.4,58.2,.9),A[1])])
    px(int(x1-1.6),56,A[5])
gamba(32.4,30.4,28.6,-1)
gamba(40,43,45.4,1)
# fondina sulla coscia
q=poly([(41,46),(46.6,45),(47.6,53),(43,54)]); parte(q,L[2],[(poly([(41,46),(43,46),(44.4,54),(43,54)]),L[3])]); px(44,48,A[4])
# ---------- falde davanti, tagliate in punta
def falda(p,luci,led):
    m=poly(p); parte(m,G[2],luci)
    for a,b,c in led: col(linea(a,b)&m,c)
    return m
falda([(26.6,38),(31.6,39),(30,48),(26.6,58),(23,70),(17.4,66),(20,54),(23.6,45)],
  [(poly([(25,41),(27.4,41),(21.6,60),(19,68),(16,66),(20,53)]),G[3]),(poly([(24.6,45),(25.8,45),(20.8,59),(19.4,62)]),G[4]),(poly([(28.4,41),(30,41),(25.4,57),(22.4,69),(20.6,68),(24,56)]),G[1])],
  [([(31.4,39),(29.8,48),(26.4,58),(23,69.6)],2.4,R[1]),([(31,39),(29.5,48),(26.1,58),(22.8,69)],1.1,R[3]),([(23,70),(17.4,66)],2,R[1])])
falda([(41,39),(46,38),(49,45),(53,54),(56,66),(50,71),(46.6,58),(42.6,48)],
  [(poly([(46,41),(48,41),(54,56),(57,67),(54.4,68.6),(51,56)]),G[1]),(poly([(43.6,42),(45,42),(50,57),(52.4,69),(51,69),(48,58)]),G[3])],
  [([(41.2,39),(42.8,48),(46.8,58),(50,70.6)],2.4,R[1]),([(41.6,39),(43.2,48),(47.1,58),(50.2,70)],1.1,R[2]),([(50,71),(56,66)],2,R[0])])
# stemma dello sponsor sulla falda: diaframma freddo
parte(disc(52,60.5,2.1),V[1],[(disc(52,60.5,1),V[3])],G[0])
# ---------- busto: tuta scura e corazza
bu=poly([(26.6,17.5),(32,16),(40,16),(45.4,17.5),(46.6,22),(44.6,30),(43.4,35),(45.4,41),(26.6,41),(28.6,35),(27.4,30),(25.4,22)])
parte(bu,G[1],[(poly([(29,29),(43,29),(42.6,38),(29.4,38)]),G[0])])
for y in (31,33,35): col(riga([(31,y),(35,y+1),(40,y)])&bu,G[2])                 # addome a fasce
# piastre del petto
p1=poly([(29,19),(35.2,20),(35.2,27),(32,29.4),(28.6,27)]); parte(p1,G[4],[(poly([(28,18),(33,19),(31,25),(28,27)]),G[5]),(poly([(33,26),(36,24),(36,30),(30,30)]),G[3])])
p2=poly([(36.8,20),(43,19),(43.4,27),(40,29.4),(36.8,27)]); parte(p2,G[3],[(poly([(36,19),(40,19),(39,25),(36,26)]),G[4]),(poly([(41,24),(44,22),(44,30),(38,30)]),G[2])])
# cappotto aperto ai lati
l1=poly([(25.4,18),(29,16.6),(29.6,24),(28.4,31),(30.4,41),(26,41),(28,34),(26.4,28)]); parte(l1,G[3],[(poly([(27.6,24),(30,24),(31,41),(28.6,41)]),G[2])]); col(riga([(29,18),(29,26),(28,31),(29,36),(30,40)])&l1,R[3])
l2=poly([(43,16.6),(46.6,18),(46,27),(44.4,34),(46.6,41),(42,41),(43.6,33),(43,25)]); parte(l2,G[2],[(poly([(45,20),(47,20),(46,34),(47,41),(45,41)]),G[1])]); col(riga([(43,18),(43,26),(43,33),(42,40)])&l2,R[2])
# tracolla con le lenti di ricambio al posto dei colpi
tr=fas=linea([(29.4,18),(43.4,35)],3); tr&=gonfia(bu); parte(tr,L[1],[(linea([(30.2,17.6),(44.2,34.6)],1),L[2])])
for i,(x,y) in enumerate(((34.5,24.5),(38.5,29.5))):
    parte(disc(x,y,1.5),V[1],[(disc(x-.5,y-.5,.8),V[3])],K)
# cintura con tasche
ci=poly([(28,36.4),(44,36.4),(45.2,40),(26.8,40)]); parte(ci,L[2],[(poly([(26,36),(46,36),(46,37.2),(26,37.2)]),L[3])])
for x in (30,40.4):
    parte(poly([(x-1.8,37),(x+1.8,37),(x+1.8,41.4),(x-1.8,41.4)]),L[2],[(poly([(x-2,37),(x+2,37),(x+2,38.4),(x-2,38.4)]),L[4])])
parte(poly([(33.6,36.6),(37.4,36.6),(37.4,40),(33.6,40)]),A[3],[(poly([(33,36),(38,36),(38,37.4),(33,37.4)]),A[5])]); px(35,38,R[3])
# ---------- braccio a destra di chi guarda: teso in avanti sulla canna
b=poly([(43.6,18),(48,18.4),(51,22),(53,30),(53.4,38),(52.4,46),(47.4,46),(47.8,37),(46.4,28)])
parte(b,G[2],[(poly([(45,18),(48,18),(50.6,22),(52,30),(49.4,31),(47,24)]),G[3]),(poly([(51.4,26),(54,28),(54,47),(50.8,47),(51.4,38)]),G[1])])
for y in (24,27): col(riga([(46,y+1),(51,y-1)])&b,G[0])
sp=poly([(43.4,17.6),(47,16),(51,18.4),(52,23),(48,24.6),(45,22)]); parte(sp,A[2],[(poly([(43,17),(48,15),(50,19),(46,21)]),A[4]),(poly([(50.6,19),(54,22),(50,25),(48,24)]),A[1])]); col(riga([(45,21),(51,19)])&sp,A[0])
br=poly([(47.4,34.4),(54,33.6),(54,43.6),(47.6,44)]); parte(br,G[3],[(poly([(47,34),(49.2,34),(49.4,45),(47,45)]),G[4]),(poly([(52,33),(55,33),(55,45),(52,45)]),G[1]),(poly([(46,33),(55,33),(55,35),(46,35.4)]),A[3]),(poly([(46,42),(55,42),(55,45),(46,45)]),A[2])]); col(riga([(51,37),(51,40)]),R[3])
# ---------- braccio a sinistra di chi guarda: omero
b=poly([(21,19),(28,19),(27,28),(23.4,35.6),(16.6,34),(17.6,27)])
parte(b,G[2],[(poly([(17,24),(21.4,22),(20.6,36),(15,35)]),G[3]),(poly([(25,22),(29,22),(27,30),(23,37),(22.4,34)]),G[1])])
# ---------- FUCILE OTTICO: disegnato dritto, poi inclinato 2 a 1
F=np.zeros((N,N,4),np.uint8)
def r(x0,y0,x1,y1,c): F[y0+20:y1+21,x0:x1+1]=(*c,255)
# calcio
r(0,8,1,16,A[4]); r(1,8,1,16,A[2]); r(2,9,9,11,G[4]); r(2,11,9,15,G[3]); r(2,15,9,15,G[1]); r(4,12,7,13,K); r(3,9,9,9,G[5])
# castello
r(10,8,27,14,A[3]); r(10,8,27,8,A[5]); r(10,9,27,9,A[4]); r(10,13,27,14,A[1]); r(13,10,13,14,A[0]); r(20,8,20,14,A[0]); r(26,8,26,14,A[0])
r(15,11,18,11,R[3]); r(15,12,18,12,R[1]); r(22,11,24,12,V[1]); r(22,11,22,11,V[3])
r(14,15,17,19,G[2]); r(14,15,14,19,G[3])                       # impugnatura
r(21,15,26,18,G[2]); r(21,15,26,15,G[4]); r(22,16,25,18,V[1]); r(22,16,23,16,V[2]); r(21,19,26,19,G[0])   # caricatore a lenti
# mirino
r(14,6,15,7,G[1]); r(22,6,23,7,G[1]); r(11,2,24,5,G[3]); r(11,2,24,2,G[5]); r(11,5,24,5,G[1]); r(17,1,19,1,A[3]); r(17,2,19,5,A[2])
r(25,1,27,6,A[3]); r(25,1,27,1,A[5]); r(26,2,27,5,R[2]); r(26,2,26,3,R[4]); r(9,2,10,5,A[2]); r(9,2,10,2,A[4])
# astina e banco ottico: due guide e tre anelli con la lente
r(28,9,40,14,G[2]); r(28,9,40,9,G[4]); r(28,14,40,14,G[0])
for x in (30,33,36,39): r(x,11,x,12,K)
r(41,10,57,13,A[2]); r(41,10,57,10,A[4]); r(41,13,57,13,A[0])          # canna
r(44,11,55,11,R[2]); r(44,12,55,12,R[0])                                # finestra con il raggio spento
for x in (42,47,52): r(x,9,x+1,14,A[3]); r(x,9,x+1,9,A[5]); r(x,13,x+1,14,A[1]); r(x+1,10,x+1,12,V[2])
r(41,16,52,16,G[3]); r(41,17,52,17,G[1]); r(41,15,42,17,G[2]); r(52,15,53,17,G[4])   # bipiede chiuso
r(55,8,62,15,G[2]); r(55,8,62,9,G[4]); r(55,14,62,15,G[1]); r(55,8,55,15,A[3]); r(57,11,60,11,K); r(57,12,60,12,G[4])   # volata
FX,FY=10,28
g=np.zeros_like(F)
for x in range(N):
    if x+FX<N:
        c=F[20:,x]; k=np.arange(60)+FY-8+x//2; ok=(k>=0)&(k<N); g[k[ok],x+FX]=c[:60][ok]
mm=g[...,3]>0
col(gonfia(mm)&~mm,K); img[mm]=g[mm]
# volata: lente cremisi piccola, di tre quarti
cx,cy=71.5,62.5
an=((xx-cx)/3.95)**2+((yy-cy)/4.75)**2<=1; d=((xx-cx)*.6+(yy-cy)*.8)
parte(an,G[4],[(d<-2,A[4]),(d>1.4,G[3]),(d>3,G[2])])
le=((xx-cx)/2.7)**2+((yy-cy)/3.7)**2<=1; col(le,R[2]); col(le&(d>.6),R[1]); col(le&(d>2),R[0])
px(71,61,P[4]); px(72,61,R[4]); px(71,62,R[4])
# ---------- avambraccio a sinistra di chi guarda, sopra il calcio
f=poly([(16.6,33),(22,31.6),(26.4,36),(29.2,41),(25.4,44.4),(20,40)])
parte(f,G[2],[(poly([(16,33),(21,31.6),(27,39),(25,42)]),G[3]),(poly([(18.4,34),(20,33.4),(24,38),(23,39)]),G[4]),(poly([(18,38),(26,44),(24,46),(17,40)]),G[1])])
q=poly([(22.6,41.8),(27,37),(29.4,41),(25.4,44.4)]); parte(q,A[3],[(poly([(23,40),(26,37),(28,39),(24.6,42.6)]),A[4]),(poly([(24,44),(29,40),(30,42),(25.4,46)]),A[1])])
def mano(cx,cy):
    m=poly([(cx-3,cy-1.4),(cx-1.4,cy-3),(cx+1.6,cy-3),(cx+3.2,cy-1.2),(cx+3,cy+1.8),(cx+1.2,cy+3),(cx-1.8,cy+3),(cx-3,cy+1.2)])
    parte(m,L[1],[(poly([(cx-4,cy-4),(cx+3,cy-4),(cx+2,cy-1.4),(cx-4,cy+.4)]),L[3])])
    for d in (-1.4,.6): X,Y=int(cx+d),int(cy+1-d*.5); px(X,Y,L[0]); px(X,Y+1,P[2])
    px(int(cx+2.2),int(cy+1),P[2])
mano(28,44.8); mano(49.6,46)
# ---------- spallina: diaframma fotografico
sx,sy=21,20.5
parte(disc(sx,sy,7),A[2],[(((xx-sx)*.6+(yy-sy)*.8)<-1.6,A[4]),(((xx-sx)*.6+(yy-sy)*.8)>3,A[1])])
q=disc(sx,sy,5.4); an=np.degrees(np.arctan2(yy-sy,xx-sx)); rg=np.hypot(xx-sx,yy-sy)
sp=((an+rg*13)%60)/60
col(q,G[3]); col(q&(sp<.35),G[5]); col(q&(sp>.72),G[1]); col(disc(sx,sy,2.5),K); col(disc(sx,sy,1.9),V[1]); px(20,19,V[3]); px(21,21,V[0]); px(20,20,V[2])
# ---------- collo e bavero davanti
parte(poly([(32.6,13),(39.4,13),(40,18),(36,20),(32,18)]),G[1],[(poly([(33,15),(36,17),(39,15),(39,16.4),(36,18.4),(33,16.4)]),G[3])])
c1=poly([(25.6,12),(28.6,13),(33.4,19.6),(30.4,21.6),(25.6,18.4)]); parte(c1,G[3],[(poly([(25,12),(27,12),(30,20),(25,18)]),G[4])]); col(riga([(28,13),(32,19)]),R[3])
c2=poly([(46.4,12),(43.4,13),(38.6,19.6),(41.6,21.6),(46.4,18.4)]); parte(c2,G[2],[(poly([(45,12),(47,12),(47,19),(43,21)]),G[1])]); col(riga([(43,13),(39,19)]),R[2])
# ---------- testa
T=dict(zip('123456',C)); T.update(zip('dcba@',P)); T.update({'K':K,'e':h('#f4efe9'),'i':h('#3f8f93'),'w':h('#34101a'),'m':h('#9c3a3d'),'n':h('#c4675c'),
  'S':A[4],'s':A[2],'t':A[0],'W':A[5],'R':R[3],'r':R[2],'q':R[1],'H':P[4],'G':G[3],'g':G[1],'v':V[2],'u':V[1]})
testa="""
.....KKKKKKK......
...KK3455443KKK...
..K344561554433K..
.K34456155443332K.
.K34461a54433332K.
K3444SSSs1ab44332K
KGG3SRRrqswwb4332K
KGvtSRHrqsiebc432K
KGutSrrrqsabbc332K
KGGtSrqqqtbbbc322K
.KK2tssstcbbbc322K
..K22bbbnmmbbcK32K
..K2KcbbbbbcKK332K
...KKKKcbbbcKKK32K
......KKcccKK.K32K
""".strip('\n').split('\n')
for y,rr in enumerate(testa):
    for x,c in enumerate(rr):
        if c!='.': px(x+28,y+1,T[c])
# antenna della cuffia
col(riga([(28,2),(28,8)]),K); col(riga([(29,1),(29,7)]),A[2]); px(29,1,R[3]); px(30,2,K); px(29,0,K); px(30,1,K); px(28,1,K)
# ---------- treccia con anelli e cavo, sulla sua spalla sinistra
tr="""
K22344K
K23445K
K34454K
K44321K
KSSSssK
K22344K
K23445K
K34454K
K44321K
K33211K
KSSSssK
K22344K
K23445K
K34454K
K44321K
KSSSssK
.K343K.
.K443K.
.K432K.
..K2K..
..KRK..
...K...
""".strip('\n').split('\n')
for y,rr in enumerate(tr):
    for x,c in enumerate(rr):
        if c!='.': px(x+41,y+14,T[c])
out=sys.argv[1] if len(sys.argv)>1 else 'c1.png'
I=Image.fromarray(img); I.save(out)
o=img[img[...,3]>0]; print(I.getbbox(),'colori',len(np.unique(o,axis=0)),'alfa',np.unique(img[...,3]))
