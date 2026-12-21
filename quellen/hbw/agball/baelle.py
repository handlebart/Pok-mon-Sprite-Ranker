#!/usr/bin/env python3
"""Zeichnet die Urteils-Bälle für das geplante Tool „Angeklagt“ (1024 px, transparent).
Aufruf: python3 baelle.py   -> frei.png, bewaehrung.png, knast.png, hochsicherheit.png
Der Knastball ist vom Nutzer abgenommen – nicht verändern. Braucht numpy + Pillow."""
import os
import numpy as np
from PIL import Image,ImageDraw
HERE=os.path.dirname(os.path.abspath(__file__))
N=2048;R=880;INK='22242a'
y,x=np.mgrid[0:N,0:N];X=(x-N/2+.5)/R;Y=-(y-N/2+.5)/R;r2=X*X+Y*Y;m=r2<1
Z=np.sqrt(np.clip(1-r2,0,1));rad=np.radians
def rot(ax,a,p):
    c,s=np.cos(a),np.sin(a);X,Y,Z=p
    return {'x':(X,c*Y-s*Z,s*Y+c*Z),'y':(c*X+s*Z,Y,-s*X+c*Z),'z':(c*X-s*Y,s*X+c*Y,Z)}[ax]
# leicht von oben und nach links gedreht wie die offiziellen Artworks
P=rot('z',rad(7),(X,Y,Z));P=rot('x',rad(-14),P);P=rot('y',rad(17),P)
px,py,pz=P;lat=np.degrees(np.arcsin(np.clip(py,-1,1)));lon=np.degrees(np.arctan2(px,pz))
d=np.degrees(np.arccos(np.clip(pz,-1,1)));u=np.degrees(px);v=np.degrees(py)
C=lambda h:np.array([int(h[i:i+2],16) for i in(0,2,4)],float)
img=None
def put(k,h):img[k]=C(h)
def start(unten,oben):
    global img
    img=np.zeros((N,N,3));put(lat<0,unten);put(lat>=0,oben)
def band(f,niete=None):
    put(abs(lat)<8.5,INK);put(abs(lat)<5.6,f)
    if niete:
        for L in range(-170,190,20):
            q=np.hypot((lon-L)*np.cos(np.radians(lat)),lat);put(q<2.6,INK);put(q<1.8,niete)
def knopf(ring,innen='eef1f4'):
    put(d<21,INK);put(d<18,ring);put(d<13.2,INK);put(d<11.6,innen)
def decal(draw,h):
    """Zeichen auf dem Knopf: draw(ImageDraw) in 480er-Feld = ±12 Grad, passt sich der Kugel an"""
    t=Image.new('L',(480,480));draw(ImageDraw.Draw(t));t=np.array(t)
    i=np.clip((u+12)*20,0,479).astype(int);j=np.clip((12-v)*20,0,479).astype(int);put((d<11.6)&(t[j,i]>0),h)
def ss(a,b,t):t=np.clip((t-a)/(b-a),0,1);return t*t*(3-2*t)
def fertig(name,hinten=None,min_sh=.60,leucht=None):
    global img
    l=np.array([-.45,.62,.64]);l/=np.linalg.norm(l);dif=X*l[0]+Y*l[1]+Z*l[2]
    sh=min_sh+(1-min_sh)*(.55*ss(.02,.10,dif)+.45*ss(.40,.52,dif))
    roh=img.copy();img*=np.stack([sh,sh+(1-sh)*.03,sh+(1-sh)*.16],-1)
    if leucht is not None:img[leucht]=roh[leucht]
    hx,hy=X+.40,Y-.56;c,s=np.cos(.62),np.sin(.62);hl=((c*hx+s*hy)/.17)**2+((-s*hx+c*hy)/.105)**2<1
    img[hl]=img[hl]*.08+255*.92
    img[r2>.945]=C(INK)
    b=Image.fromarray(np.dstack([np.clip(img,0,255).astype('uint8'),(m*255).astype('uint8')]))
    if hinten:
        w=2700;g=Image.new('RGBA',(w,w));hinten(ImageDraw.Draw(g),w/2);g.alpha_composite(b,((w-N)//2,)*2);b=g
    b.resize((1024,1024),Image.LANCZOS).save(os.path.join(HERE,name+'.png'),optimize=True)

# ---- Knastball (abgenommen) ----
def streifen(k=True):
    for a,b in((18,31),(44,57),(70,91)):put((lat>a)&(lat<b)&k,'2b2d35')
def knast():
    start('aab2bc','f4f1e8');streifen();band('5b626e','c9d0d8');knopf('ff7a1a')
    put((d<20)&(np.hypot(u,v-2)<3.7),INK);put((d<20)&(v<1)&(v>-7)&(abs(u)<1.2+(1-v)*.22),INK)
    fertig('knast')

# ---- Freispruchball ----
def fluegel(D,c):
    # drei Federn je Seite, von hinten nach vorn
    for s in(-1,1):
        for (wx,wy,L,B,w) in((760,-250,560,150,-58),(800,-90,500,135,-34),(800,60,400,115,-10)):
            a=np.radians(w);t=np.linspace(0,1,60)
            br=B*np.sin(np.pi*t**.95)**.55
            top=[(k*L,-b) for k,b in zip(t,br)];bot=[(k*L,b*.75) for k,b in zip(t,br)][::-1]
            for ex,col in((26,'#'+INK),(0,'#ffffff')):
                pts=[]
                for (qx,qy) in top+bot:
                    qx=(qx-L/2)*(1+2*ex/L)+L/2;qy=qy*(1+ex/B)
                    pts.append((c+s*(wx+qx*np.cos(a)-qy*np.sin(a)),c+wy+qx*np.sin(a)+qy*np.cos(a)))
                D.polygon(pts,fill=col)
            tip=[(c+s*(wx+k*L*np.cos(a)),c+wy+k*L*np.sin(a)) for k in(.3,.72)]
            D.line(tip,fill='#c9d3ea',width=20)
def waage(D):
    D.line((240,110,240,360),fill=255,width=26);D.line((165,368,315,368),fill=255,width=30)
    D.line((105,150,375,150),fill=255,width=24);D.ellipse((216,84,264,132),fill=255)
    for q in(110,370):
        D.line((q,150,q-52,262),fill=255,width=11);D.line((q,150,q+52,262),fill=255,width=11)
        D.pieslice((q-64,200,q+64,318),0,180,fill=255)
def frei():
    start('dbe4f7','ffffff')
    put((lat>24)&(lat<28),'f2b81f');put((lat>31)&(lat<32.6),'f2b81f')
    band('f2b81f');knopf('ffd54a');decal(waage,'b57a00')
    fertig('frei',fluegel,.74)

# ---- Bewährungsball ----
def offen(D):
    D.rounded_rectangle((130,225,350,395),26,fill=255)
    D.arc((195,65,385,265),180,360,fill=255,width=36);D.line((213,165,213,235),fill=255,width=36)
def bewaehrung():
    start('c3cad3','ffffff');k=lon<34
    put((lat>0)&k,'f4f1e8');streifen(k|(lat>84));put((lat>8)&(lat<84)&(abs(lon-34)*np.cos(rad(lat))<1.3),INK)
    band('2f343d')
    for L in range(-170,190,12):put((abs(lat)<2)&(abs(lon-L)<2.2),'59616d')
    # Sender der Fußfessel mit Lämpchen
    q=np.maximum(abs(lon-52)/14,abs(lat)/11.5);put(q<1,INK);put(np.maximum(abs(lon-52)/11.6,abs(lat)/9)<1,'69727f')
    e=np.hypot((lon-52),lat);put(e<6.6,INK);led=e<5;put(led,'3dff7c');put(np.hypot(lon-50.6,lat-1.5)<1.4,'e6ffee')
    knopf('2fc466');decal(offen,INK)
    fertig('bewaehrung',leucht=led)

# ---- Hochsicherheitsball ----
def hochsicherheit():
    start('4b5361','15171d')
    for L in range(-180,180,24):
        q=abs(lon-L-12)*np.cos(rad(lat));k=lat>0
        put(k&(q<4.9),INK);put(k&(q<3.5),'98a3b2');put(k&(q<3.5)&(lon-L-12<-1.2/np.cos(rad(np.clip(lat,0,80)))),'c6ced9')
    put((lat>33)&(lat<43),INK);put((lat>35)&(lat<41),'98a3b2')
    put(lat>66,INK);put(lat>69,'6b7584')
    band('343a45','e0342b')
    # Kette schräg um die untere Hälfte
    a=rad(16);cx,cy=np.cos(a)*px-np.sin(a)*py,np.sin(a)*px+np.cos(a)*py
    T=np.degrees(np.arcsin(np.clip(cy,-1,1)))+30;S=np.degrees(np.arctan2(cx,pz))*np.cos(rad(30))
    def glied(s,t,l,b):return np.hypot(np.maximum(abs(s)-(l-b),0),t)-b
    per=28
    s0=(S+90)%per-per/2;g=glied(s0,T,12.6,8.4);vorn=lat<-8.5
    put(vorn&(g<0)&(g>-6),INK);put(vorn&(g<-1.1)&(g>-4.9),'d5dbe4')
    s1=(S+90+per/2)%per-per/2;g=glied(s1,T,8.6,3.3);put(vorn&(g<0),INK);put(vorn&(g<-1.1),'aab3c0')
    # rotes Warnlicht
    knopf('5d6674','ff2a1f');li=d<11.6
    g=np.clip(1-np.hypot(u+2.5,v-3)/11,0,1)[...,None];img[li]=(img*(1-g*.75)+np.array([255,214,170.])*g*.75)[li]
    fertig('hochsicherheit',leucht=li)
if __name__=='__main__':
    for f in(frei,bewaehrung,knast,hochsicherheit):f()
