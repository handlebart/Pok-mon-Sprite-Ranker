#!/usr/bin/env python3
"""Flächen-Karten für Custom-Shiny (csmask.js, seit v646) packen und prüfen.
Eine Karte sagt je Pixel, zu welchem Körperteil er gehört – für Bilder, bei denen die Farbe allein das nicht hergibt (Palkia).
Aufruf:  python3 csmask.py <ordner>     (Ordner mit <id>_<art|3d>.npz: m = [Bild,y,x] uint8, x/y = Lage im Originalbild; Angaben zu den Teilen unten in META)
         python3 csmask.py --entpacken <ordner>   (csmask.js zurück in .npz, zum Nachbessern)
Werte: 0 = durchsichtig, 1…n = Körperteil (Reihenfolge wie `teile`), mit `mix` zusätzlich 8…14 = Verlauf zwischen zwei Teilen (1/8…7/8).
Packung: jedes Bild XOR mit dem vorigen, Läufe zu 2 Byte (4 Bit Wert, 12 Bit Länge), deflate, base64."""
import sys,os,json,zlib,base64
import numpy as np
H=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(H,'csmask.js')
# ol = Umrisse (kein Farbkreis), au = Auge (geschütztes Detail), mix = Verlauf von Teil → Teil
META={'484|art':dict(teile=['Körper','Streifen','Dunkelgrau','Helm & Krallen','Perle','Maul','Auge','Linien'],ol=[8],au=[7]),
 '484|3d':dict(teile=['Körper','Streifen','Dunkelgrau','Helm & Krallen','Perle','Auge','Augen-Schwarz'],ol=[7],au=[6]),
 '10246|art':dict(teile=['Körper','Streifen','Spitzen & Hufe','Perlen','Auge','Linien'],ol=[6],au=[5],mix=[1,3]),
 '10246|3d':dict(teile=['Körper','Streifen','Spitzen & Hufe','Perlen','Auge','Augen-Schwarz'],ol=[6],au=[5],mix=[1,3])}
def rle(a):
    a=a.ravel();c=np.flatnonzero(np.diff(a))+1;o=bytearray()
    for s,e in zip(np.r_[0,c],np.r_[c,a.size]):
        n=int(e-s);v=int(a[s])
        while n>0:m=min(n,4095);o+=bytes([v<<4|m>>8,m&255]);n-=m
    return bytes(o)
def pack(M):
    X=M.copy();X[1:]^=M[:-1];c=zlib.compressobj(9,zlib.DEFLATED,-15);return base64.b64encode(c.compress(b''.join(rle(f) for f in X))+c.flush()).decode()
def unpack(q):
    b=zlib.decompress(base64.b64decode(q['d']),-15);a=np.frombuffer(b,np.uint8).reshape(-1,2);n=(a[:,0].astype(int)&15)<<8|a[:,1]
    M=np.repeat(a[:,0]>>4,n).reshape(q['n'],q['h'],q['w']).copy()
    for f in range(1,q['n']):M[f]^=M[f-1]
    return M
def load():
    s=open(OUT,encoding='utf-8').read();return json.loads(s[s.index('{'):s.rindex('}')+1])
if __name__=='__main__':
    if sys.argv[1]=='--entpacken':
        for k,q in load().items():np.savez_compressed(os.path.join(sys.argv[2],k.replace('|','_')+'.npz'),m=unpack(q),x=q['x'],y=q['y'])
        sys.exit()
    R={}
    for k,m in META.items():
        z=np.load(os.path.join(sys.argv[1],k.replace('|','_')+'.npz'));M=z['m'].astype(np.uint8);assert M.max()<=14
        R[k]=dict(m,x=int(z['x']),y=int(z['y']),w=M.shape[2],h=M.shape[1],n=M.shape[0],W=int(z['W']) if 'W' in z else 0,d=pack(M));assert (unpack(R[k])==M).all();print(k,M.shape,len(R[k]['d']))
    open(OUT,'w',encoding='utf-8').write('/* Flächen-Karten für Custom-Shiny (seit v646) – erzeugt mit hbw/csmask.py, nicht von Hand ändern */\nwindow.CS_MASK='+json.dumps(R,ensure_ascii=False,separators=(',',':'))+';\n')
