# 🪄 Stelle abtrennen bei 3D + ✨ Lichtkante glätten (v557): Knogga #105 3D hat 2 Flächen (Schädel+Knochen, Bauch+Körper). Knochen und Bauch
# antippen → 4 Flächen, Anteile im Farbfeld stimmen (v559, vorher < 0,1 %), in jedem Bild eigene Farbe (Knochen rosa, Bauch blau), nach Neuladen gleich; Schalter Lichtkante gespeichert.
# Aufruf: python3 cut3d1.py   (Standard Knogga, Tipps 136,334 Knochen / 261,314 Bauch im 3D-Bild)
# Hook (vorübergehend in cs.js nach "  let AC=null,MG=null;\n", in EINER Zeile):
# window.__P=()=>P;window.__M=()=>MAIN;window.__col=(cols)=>{const t=ED().t;cols.forEach((c,i)=>{if(c)t[i]=c;});rendered.clear();changed();};window.__gl=()=>{const r=MAIN.r,L=r.live,o=[];for(const d of [0,1]){const c=GL.render(L.n.front,L.s&&L.s.k===L.n.k?L.s.front:null,L.n.ver,Object.assign({},r.par,{dn:d}),eyeLive(L,r.par));o.push(c.toDataURL());}return o;};window.__cl=(px,py)=>{const r=MAIN.r,b=MAIN.box,cv0=document.querySelector('.cs-main canvas'),rc=cv0.getBoundingClientRect(),k=cv0.width/rc.width;return[rc.left+((px-r.bx)*b.sc+b.dx)/k,rc.top+((py-r.by)*b.sc+b.dy)/k];};window.__fr=()=>MAIN.r.live.n.front.toDataURL();window.__eyl=()=>{const L=MAIN.r.live,em=eyeLive(L,MAIN.r.par);return{k:L.n.k,em:em&&{x:em.x,y:em.y,w:em.w,h:em.h,n:em.d.reduce((a,v)=>a+(v?1:0),0)}};};
import asyncio,sys,io,base64,os
from common import *
from playwright.async_api import async_playwright
from PIL import Image
import numpy as np
DI=1
import os
EK=True
def dec(u):return base64.b64decode(u.split(',')[1])
async def main():
    ID=105;PR=os.path.join(SHOTS,'cut3d');taps=[(136,334),(261,314)];err=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1000});await setup(pg);e=[]
        pg.on('pageerror',lambda x:e.append(str(x)));pg.on('console',lambda m:print('CON',m.text) if m.type in('error','warning') else None)
        await pg.goto('file://'+OUT)
        await pg.evaluate("([n,id])=>{localStorage.clear();localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id,src:'3d'}))}",[names(),ID])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        for t in range(400):
            if 'Variante' in await pg.inner_text('#shiny-status'):break
            await pg.wait_for_timeout(250)
        col="()=>{const F=__P().S['3d'].F;const h=[[0.6,0.22,0.12],[0.7,-0.2,0.15],[0.5,0,-0.25],[0.85,0.2,-0.1],[0.65,0.25,-0.15],[0.8,0.05,0.18]];__col(F.map((f,i)=>h[i%h.length]));return F.length}"
        print('Flächen',await pg.evaluate(col));await pg.wait_for_timeout(1000)
        for (x,y) in taps:
            await pg.evaluate("()=>document.getElementById('shiny-cut').click()");await pg.wait_for_timeout(600)
            await pg.evaluate("()=>document.querySelector('.cs-main').scrollIntoView()")
            if (x,y)==taps[0]:open(PR+'_frz.png','wb').write(dec(await pg.evaluate("()=>__fr()")))
            X,Y=await pg.evaluate("([x,y])=>__cl(x,y)",[x,y])
            await pg.mouse.move(X,Y);await pg.mouse.down();await pg.wait_for_timeout(80);await pg.mouse.up();await pg.wait_for_timeout(700)
            print(' ',await pg.inner_text('#shiny-status'))
        nF=await pg.evaluate(col);print('Flächen jetzt',nF,await pg.evaluate("()=>__P().S['3d'].g.filter(g=>g.r3).map(g=>g.r3)"));await pg.wait_for_timeout(800)
        if len(sys.argv)>99 or EK:
            await pg.evaluate("()=>{const c=document.getElementById('shiny-ek');c.checked=true;c.dispatchEvent(new Event('change'));}");await pg.wait_for_timeout(800);print('ek',await pg.evaluate("()=>__P().S['3d'].ek"))
        if nF!=4:err.append('nicht 4 Flächen')
        await pg.wait_for_timeout(1500);sw=await pg.evaluate("()=>[...document.querySelectorAll('#shiny-sw .cs-swI')].map(b=>b.textContent)");print('Farbfeld:',sw)
        import re;pc=[float(m.group(1).replace(',','.')) for t in sw for m in [re.search(r'([\d,]+)\s*%',t)] if m]
        if len(pc)<4 or sorted(pc)[0]<3:err.append('Anteile der Stellen falsch (v559: Knochen ~5 %, Bauch ~25 %)')
        ims=[]
        for i in range(6):
            o=await pg.evaluate("()=>__gl()");ims.append(Image.open(io.BytesIO(dec(o[DI]))));a=np.asarray(ims[-1].convert('RGB')).astype(int);cr,cg,cb=a[...,0],a[...,1],a[...,2]
            pink=int(((cr>200)&(cb>150)&(cg<190)).sum());blue=int(((cb>cr+60)&(cb>cg+60)).sum());print('  Bild',i,'Knochen',pink,'Bauch',blue)
            if pink<1500 or blue<12000:err.append('Bild %d: Stelle nicht verfolgt'%i)
            await pg.wait_for_timeout(400)
        bb=ims[0].getbbox();w=bb[2]-bb[0];out=Image.new('RGBA',(w*6,bb[3]-bb[1]))
        for i,im in enumerate(ims):out.paste(im.crop(bb),(i*w,0))
        out.save(PR+'_seq.png')
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        for t in range(400):
            if 'Variante' in await pg.inner_text('#shiny-status'):break
            await pg.wait_for_timeout(250)
        n3=await pg.evaluate("()=>__P().S['3d'].g.filter(g=>g.r3).length");ek=await pg.evaluate("()=>__P().S['3d'].ek")
        if n3!=2:err.append('nach Neuladen %d Stellen'%n3)
        if not ek:err.append('Lichtkante nicht gespeichert')
        print('nach Neuladen ek:',await pg.evaluate("()=>[__P().S['3d'].ek,document.getElementById('shiny-ek').checked]"),'r3:',await pg.evaluate("()=>__P().S['3d'].g.filter(g=>g.r3).length"),'Flächen',await pg.evaluate("()=>__P().S['3d'].F.length"))
        err+=e;print('OK' if not err else 'FEHLER: '+'; '.join(err));await b.close();sys.exit(1 if err else 0)
asyncio.run(main())
