#!/usr/bin/env python3
"""Erzeugt agdata.js für „Angeklagt“: die vier Urteils-Bälle als WebP, je Unterteil (u, mit Öffnung) und Deckel (d), damit sie sich öffnen lassen,
dazu die Schreibmaschinen-Schrift „Special Elite“ (Apache-Lizenz 2.0). Aufruf: python3 agdata.py <special-elite.woff2>
Alle Bilder: gleiche Fläche, Kugel-Durchmesser = 66,7 % der Breite."""
import sys,os,io,base64
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+'/agball')
import baelle as b,numpy as np
from baelle import *
OUTPX=560;W=2640
def scr(la,lo):
    la,lo=rad(la),rad(lo);p=(np.cos(la)*np.sin(lo),np.sin(la),np.cos(la)*np.cos(lo))
    p=rot('y',rad(-17),p);p=rot('x',rad(14),p);p=rot('z',rad(-7),p);return W/2+p[0]*R,W/2-p[1]*R
pts=[scr(8,L) for L in range(0,360,3)];cx=sum(q[0] for q in pts)/len(pts);cy=sum(q[1] for q in pts)/len(pts)
# Masken auf der großen Fläche
def big(k):
    a=np.zeros((W,W),'uint8');o=(W-N)//2;a[o:o+N,o:o+N]=k*255;return a
TOP=big((lat>7)&(d>=21)&m);KUG=big(m)
def b64(im):
    f=io.BytesIO();im.resize((OUTPX,OUTPX),Image.LANCZOS).save(f,'WEBP',quality=84,method=6);return 'data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode()
out=[]
for key,n in(('frei','frei'),('bew','bewaehrung'),('knast','knast'),('hoch','hochsicherheit')):
    im=Image.open(f'{H}/agball/{n}.png').convert('RGBA');w=2700 if n=='frei' else N
    im=im.resize((w,w),Image.LANCZOS);g=Image.new('RGBA',(W,W));g.paste(im,((W-w)//2,(W-w)//2));A=np.array(g)
    lid=A.copy();lid[...,3]=np.minimum(A[...,3],TOP)
    rest=A.copy();rest[...,3]=np.where(TOP>0,0,A[...,3])
    u=Image.new('RGBA',(W,W));D=ImageDraw.Draw(u)
    D.polygon(pts,fill='#15171d');D.line(pts+pts[:2],fill='#'+INK,width=40)
    D.polygon([(cx+(x-cx)*.88,cy+(y-cy)*.8) for x,y in pts],fill='#fff3b0')
    u.alpha_composite(Image.fromarray(rest))
    out.append(f'{key}:{{u:"{b64(u)}",d:"{b64(Image.fromarray(lid))}"}}')
f=base64.b64encode(open(sys.argv[1],'rb').read()).decode()
open(H+'/agdata.js','w').write('/* Angeklagt: Urteils-Bälle + Schrift, erzeugt von agdata.py – nicht von Hand ändern */\nwindow.AG_BALLS={'+',\n'.join(out)+'};\nwindow.AG_FONT="data:font/woff2;base64,'+f+'";\n')
