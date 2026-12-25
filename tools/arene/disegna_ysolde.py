"""Vista sud di Ysolde Kray, 80 x 80, disegnata a parti dal codice (dietro -> davanti).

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

# ---------- interno del cappotto, dietro le gambe
parte(poly([(31,42),(49,42),(54,69),(26,69)]),G[0],[(poly([(26,66),(54,66),(54,70),(26,70)]),R[0])])
# ---------- gambe e stivali
def gamba(x0,x1,x2,seg):            # x0 anca, x1 ginocchio, x2 caviglia
    m=poly([(x0-3.8,42),(x0+3.8,42),(x1+3.2,58),(x1-3.2,58)])
    parte(m,G[1],[(poly([(x0-2,42),(x0+.6,42),(x1+.4,58),(x1-1.6,58)]),G[2]),(poly([(x0+2,42),(x0+4,42),(x1+4,58),(x1+1.8,58)]),G[0])])
    a,b=(-.4,2.4) if seg>0 else (2.4,-.4)
    st=poly([(x1-3.5,55),(x1+3.5,55),(x1+3.2,60),(x2+2.6,71),(x2+2.6+b*.4,73.6),(x2+3+b,76.6),(x2+2.6+b,78),(x2-2.6-a,78),(x2-3-a,76.6),(x2-2.6-a*.4,73.6),(x2-2.6,71),(x1-3.2,60)])
    parte(st,L[2],[(poly([(x1+1.2,55),(x1+5,55),(x2+8,80),(x2+1.4,80)]),L[1]),
                   (poly([(x1-2.4,58),(x1-.8,58),(x2-.4,71),(x2-1.6,71)]),L[3]),
                   (poly([(x1-5,55),(x1+5,55),(x1+5,57),(x1-5,57)]),L[3]),
                   (poly([(x2-5-a*.3,74),(x2-1,73),(x2,75.4),(x2-5,76)]),L[3]),
                   (poly([(x2-8,77),(x2+8,77),(x2+8,79),(x2-8,79)]),L[0])])
    col(riga([(x1-4,57),(x1+3,57)])&st,L[0]); px(int(x1-2),56,L[4]); px(int(x1-1),56,L[4])
    xm=(x1+x2)/2
    for y,x in ((63,x1*.6+x2*.4),(71,x2)):
        col(riga([(int(x)-4,y),(int(x)+4,y)])&st,L[0]); px(int(x)-1,y,A[4]); px(int(x),y,A[2])
gamba(36.4,34.6,33,-1)
gamba(43.6,45.4,47,1)
# ---------- falde del cappotto
fs=poly([(29,40),(39.5,40),(38,48),(34,58),(29.5,71),(24,72),(18.5,69.5),(22,58),(26,47)])
parte(fs,G[2],[(poly([(26,44),(29,44),(24,60),(21,71),(17,71),(21,57)]),G[3]),
               (poly([(29,42),(30.2,42),(22.5,62),(20.5,69),(19.6,69)]),G[4]),
               (poly([(32.4,41),(34.2,41),(27.5,62),(25.5,72),(23,72),(26,60)]),G[1]),
               (poly([(35.6,41),(37,41),(30.5,60),(28,68),(27,68)]),G[3])])
fd=poly([(40.5,40),(51,40),(54,47),(58,58),(61.5,69.5),(56,72),(50.5,71),(46,58),(42,48)])
parte(fd,G[2],[(poly([(51,44),(54,44),(62,60),(63,72),(58,72),(55,58)]),G[1]),
               (poly([(45.4,41),(47,41),(53.5,60),(56,72),(53.4,72),(51,60)]),G[1]),
               (poly([(42.6,41),(44,41),(50,59),(52.6,68),(51.4,68)]),G[3]),
               (poly([(48.4,42),(49.4,42),(56,61),(58.4,69),(57.2,69)]),G[3])])
# bordo cremisi: apertura e orlo
def bordo(m,p,c1,c2):
    b=linea(p,2.2)&m; col(b,c1); col(riga([(int(round(x)),int(round(y))) for x,y in p])&m,c2)
bordo(fs,[(39,41),(37.4,48),(33.4,58),(29,70.4)],R[2],R[3])
bordo(fd,[(41,41),(42.4,48),(46.4,58),(51,70.4)],R[2],R[1])
bordo(fs,[(29,70.6),(24,71.4),(19,69.2)],R[2],R[2])
bordo(fd,[(51,70.6),(56,71.4),(61,69.2)],R[1],R[1])
# ---------- braccio a destra di chi guarda (la sua sinistra): omero
bd=poly([(47,17.4),(51.4,18),(54.4,21),(57,28),(58.6,33),(57.6,37),(53,37),(51,31),(48.6,25)])
parte(bd,G[2],[(poly([(48,17),(52,18),(54.6,22),(57,29),(54.6,30.4),(51,23)]),G[3]),
               (poly([(50.4,18.6),(52,19),(54.4,23.4),(53,24)]),G[4]),
               (poly([(51,30),(54,31),(57,38),(52,38)]),G[1])])
# ---------- busto
bu=poly([(31,17),(36,16),(44,16),(48,17),(50,20),(49.4,26),(47.4,32),(47,36.6),(49.6,42),(30.4,42),(33,36.6),(32.6,32),(30.6,26),(30,20)])
parte(bu,G[2],[(poly([(29,18),(34,17),(36.6,25),(35.6,28.4),(31,28)]),G[3]),
               (poly([(31.4,20),(34,19),(35,24),(33,26)]),G[4]),
               (poly([(43,19),(46,19),(47.6,24),(45,27),(43,26)]),G[3]),
               (poly([(29,27),(33,29),(38,28.4),(38,30.4),(33,31.4),(30,30)]),G[1]),
               (poly([(42,28.4),(46,29.4),(50,27),(49,31),(46,31.4),(42,30.4)]),G[1]),
               (poly([(34.4,32),(36.4,32),(36,38),(34,38)]),G[3]),
               (poly([(45,31),(48,31),(49,42),(44.6,42)]),G[1])])
# chiusura: riga cremisi e bottoni d'argento
col(riga([(39,18),(39,37)]),R[2]); col(riga([(40,18),(40,37)]),K)
col(riga([(39,19),(39,25)]),R[3])
for y in (22,27,32): px(36,y,A[4]); px(36,y+1,A[1])
# cintura
ci=poly([(32.4,36.8),(47.6,36.8),(48.8,40.2),(31.2,40.2)])
parte(ci,L[2],[(poly([(29,37),(51,37),(51,38),(29,38)]),L[3]),(poly([(45,37),(51,37),(51,41),(45,41)]),L[1])])
fi=poly([(37,36.4),(42,36.4),(42,41),(37,41)])
parte(fi,A[3],[(poly([(37,36),(43,36),(43,38),(37,38)]),A[5]),(poly([(41,38),(43,38),(43,41),(41,41)]),A[2])])
col(poly([(38,38),(41,38),(41,40),(38,40)]),K)
# ---------- braccio a sinistra di chi guarda (la sua destra)
bs1=poly([(25,20),(31,20),(30.4,28),(27.4,37),(25.6,40.6),(20.4,38.6),(22,30)])
parte(bs1,G[2],[(poly([(21,24),(25.4,24),(24,38),(19,39)]),G[3]),(poly([(23.4,28),(24.6,28),(23,36),(21.8,36)]),G[4]),
                (poly([(28.4,24),(32,24),(31,32),(27,41),(25.4,39)]),G[1])])
bs2=poly([(21.2,37.6),(24,37),(27,40),(30.4,48),(28,52),(24.6,51),(21.2,43.6)])
parte(bs2,G[2],[(poly([(19,37),(22.8,37),(26.4,48),(24,51)]),G[3]),(poly([(26,39),(29,41),(32,49),(29,51),(27.6,47)]),G[1])])
ps=poly([(23.6,46.6),(28.8,44.6),(30.6,48.8),(25.6,51.4)])
parte(ps,A[3],[(poly([(23,46),(26,45),(28,50),(25,52)]),A[5]),(poly([(28,44),(31,44),(32,49),(29.6,50)]),A[1])])
# avambraccio destro in scorcio
av=poly([(53,33),(58.4,33),(58.4,37),(55,42),(50.6,41),(50.6,37)])
parte(av,G[2],[(poly([(52,33),(56,33),(54,40),(50,40)]),G[3]),(poly([(57,33),(60,33),(60,40),(55,43),(55.6,38)]),G[1])])
ps=poly([(50.6,36.4),(56.4,37.8),(55.4,41.4),(49.8,40)])
parte(ps,A[3],[(poly([(50,36),(53,37),(52,41),(49,41)]),A[5]),(poly([(55,37),(58,37),(58,42),(54.2,42)]),A[1])])
# ---------- scettro: pendenza 2 a 1, gradini tutti uguali
X0,X1=12,62
def asse(x): return 62-(x-X0)//2
m=np.zeros((N,N),bool)
for x in range(X0,X1+1): m[asse(x)-1:asse(x)+2,x]=True
parte(m,A[3])
for x in range(X0,X1+1): px(x,asse(x)-1,A[5]); px(x,asse(x)+1,A[1])
for xa in (18,40):              # anelli
    q=np.zeros((N,N),bool)
    for x in (xa,xa+1,xa+2): q[asse(x)-2:asse(x)+3,x]=True
    parte(q,A[2])
    for x in (xa,xa+1,xa+2): px(x,asse(x)-2,A[4]); px(x,asse(x)-1,A[4]); px(x,asse(x)+2,A[0])
pu=disc(10.5,62.5,2.6)                 # pomolo tondo, non una punta
parte(pu,A[2],[(disc(9.8,62.2,1.7),A[4]),(disc(12.6,65.2,1.9),A[0])]); px(9,61,A[5])
# ---------- mani
def mano(cx,cy):
    m=poly([(cx-3.2,cy-1.4),(cx-1.4,cy-3),(cx+1.6,cy-3.2),(cx+3.2,cy-1.4),(cx+3,cy+1.8),(cx+1.2,cy+3.2),(cx-1.8,cy+3),(cx-3.2,cy+1.2)])
    parte(m,L[2],[(poly([(cx-4,cy-4),(cx+3,cy-4),(cx+2,cy-1.4),(cx-4,cy)]),L[4]),(poly([(cx-4,cy),(cx+2,cy-1.4),(cx+2,cy),(cx-4,cy+1.4)]),L[3]),(poly([(cx+1.4,cy+1),(cx+4,cy-1),(cx+4,cy+4),(cx-2,cy+4)]),L[1])])
    for d in (-1.4,.6):
        X,Y=int(cx+d),int(cy+1-d*.5); px(X,Y,L[0]); px(X,Y+1,L[0])
mano(28.4,53.6)
mano(51.4,42.4)
# ---------- testa dello scettro: anello e lente
cx,cy=68,33.5
sp=poly([(58.6,38.4),(60.4,34.4),(64,33),(68,40),(64.6,41.6),(60.4,41.4)]); parte(sp,A[2],[(poly([(58,39),(60,34),(64,33),(64,36.4),(60.6,38.6)]),A[4]),(poly([(60,41),(66,38.6),(68,42),(60,42)]),A[1])])
an=disc(cx,cy,7.1)
yy,xx=np.mgrid[0:N,0:N]+.5
d=((xx-cx)*.6+(yy-cy)*.8)
parte(an,A[3],[(d<-2.5,A[5]),((d>1.5),A[2]),(d>4.6,A[1])])
le=disc(cx,cy,5.3); col(disc(cx,cy,5.3),R[0])
le=disc(cx,cy,4.6)
col(le,R[2]); col(le&(d>.9),R[1]); col(le&(d>3.2),R[0])

for x,y,c in ((65,31,P[4]),(66,30,P[4]),(65,32,R[4]),(67,30,R[3]),(66,31,R[3]),(70,36,R[2]),(71,35,R[2])): px(x,y,c)
# ---------- spallina: ventaglio di 5 stecche d'argento, una lente piccola in punta a ciascuna
V=[h(c) for c in ('#1d3a4d','#3b6b85','#86bccf')]            # vetro freddo delle lenti piccole
fx,fy,NB=29.,22.,5; a0,a1=162.,278.                          # gradi, 180 = sinistra, 270 = alto
ang=np.degrees(np.arctan2(yy-fy,xx-fx))%360; rag=np.hypot(xx-fx,yy-fy)
u=(ang-a0)/(a1-a0)*NB; k=np.floor(u); f=u-k
vent=(u>=0)&(u<NB)&(rag<13.6-2.2*np.abs(f-.5)*2)
parte(vent,A[3],[(f<.42,A[4]),(f>.74,A[2]),(rag<8,A[2]),((rag<8)&(f<.42),A[3])])
for i in range(1,NB):
    t=np.radians(a0+(a1-a0)*i/NB)
    col(riga([(int(fx+4*np.cos(t)),int(fy+4*np.sin(t))),(int(np.floor(fx+12.6*np.cos(t))),int(np.floor(fy+12.6*np.sin(t))))])&vent,A[0])
for i in range(NB):
    t=np.radians(a0+(a1-a0)*(i+.5)/NB); X,Y=int(round(fx+10.6*np.cos(t)))-1,int(round(fy+10.6*np.sin(t)))-1
    px(X,Y,V[2]); px(X+1,Y,V[1]); px(X,Y+1,V[1]); px(X+1,Y+1,V[0])
sm=poly([(22.4,24.6),(22.6,20),(25.4,16.6),(29.4,15.8),(32.6,17.4),(33,21),(31,24.4),(28.4,25.6),(25,25.8)])
parte(sm,A[3],[(poly([(22,25),(22,19),(25,15),(30,15),(28,19),(25,21),(24,25)]),A[4]),
               (poly([(24.6,19),(27,17),(29.4,17),(26,20)]),A[5]),
               (poly([(31,16),(34,17),(34,22),(31,25),(27,27),(26,25.6),(30,23)]),A[2]),
               (poly([(32.4,18),(35,20),(32,25),(27,27),(28,25.4),(31.4,23)]),A[1])])
col(riga([(23,23),(26,24),(30,22),(32,19)])&sm,A[1])
# ---------- capelli dietro e collo
parte(poly([(36,8),(47,8),(47.6,14),(46.6,17.4),(37,17),(36,13)]),C[1])
parte(poly([(37.4,13),(42.6,13),(43,19),(37,19)]),P[1],[(poly([(37,13),(43,13),(43,16),(37,16)]),P[0])],None)
# bavero alto
c1=poly([(34,14.4),(36.4,15),(39.6,20.4),(38,22),(33,18.6)]); parte(c1,G[3],[(poly([(33,14),(35.2,14),(36.6,20),(33,19)]),G[4])]); bordo(c1,[(36,15),(39.2,20.6)],R[2],R[3])
c2=poly([(46,14.4),(43.6,15),(40.4,20.4),(42,22),(47,18.6)]); parte(c2,G[2],[(poly([(45,14),(47,14),(47,19),(44.6,20)]),G[1])]); bordo(c2,[(44,15),(40.8,20.6)],R[2],R[2])
# ---------- testa: griglia a mano
T=dict(zip('123456',C)); T.update(zip('dcba@',P)); T.update({'K':K,'e':h('#f4efe9'),'i':h('#3f6a63'),'w':h('#34101a'),'m':h('#9c3a3d'),'n':h('#c4675c')})
testa="""
....KKKKKKK....
..KK3441554KK..
.K34451665443K.
K3445146655443K
K3454316655543K
K345431aa55643K
K34432aabb5543K
K3431aaaabb543K
K342wwbabwwc32K
K331eibabiec32K
K321baaabbbc32K
.K2KbaacbbbcK2K
.K2KcbnmmbcK22K
..K.KcbbbcKK22K
.....KcccK.K22K
""".strip('\n').split('\n')
for y,r in enumerate(testa):
    r=r.replace(' ','')
    assert len(r)==15,(y,len(r),r)
    for x,c in enumerate(r):
        if c!='.': px(x+33,y+1,T[c])
# ---------- treccia, davanti alla sua spalla sinistra
tr="""
..KKK...
.K443K..
K45432K.
K44322K.
KK3221KK
.K2K334K
.K34454K
K344432K
K454322K
K433221K
KK3221KK
.K2K334K
.K34454K
K344432K
K454322K
K433221K
KK3221KK
.K2K334K
.K34454K
K344432K
K454322K
KK3221K.
.KRRQK..
.K443K..
K45432K.
K44322K.
.K432K..
.K32K...
..KK....
""".strip('\n').split('\n')
T.update({'R':L[4],'Q':L[2]})
for y,r in enumerate(tr):
    for x,c in enumerate(r):
        if c!='.': px(x+43,y+14,T[c])
px(43,37,K); px(29,42,G[2])         # pixel isolati
out=sys.argv[1] if len(sys.argv)>1 else 'ysolde.png'
I=Image.fromarray(img); I.save(out)
o=img[img[...,3]>0]; print(I.getbbox(),'colori',len(np.unique(o,axis=0)),'alfa',np.unique(img[...,3]))
