# 👁 Augen antippen bei 3D (v556): Knogga #105, Bild einfrieren, Augenweiß + Iris antippen → 2 Einträge,
# in jedem Bild Maske gefunden, ≥ 85 % des Augenweiß in der Maske bleibt original, nach Neuladen noch da.
# Aufruf: python3 eye3d1.py [id] [weiß_x,weiß_y,iris_x,iris_y]  (Pixel im 3D-Bild; Standard Knogga 297,155,281,162)
# Hook (vorübergehend in cs.js nach "  let AC=null,MG=null;\n", in EINER Zeile):
# window.__P=()=>P;window.__M=()=>MAIN;window.__col=(cols)=>{const t=ED().t;cols.forEach((c,i)=>{if(c)t[i]=c;});rendered.clear();changed();};window.__gl=()=>{const r=MAIN.r,L=r.live,o=[];for(const d of [0,1]){const c=GL.render(L.n.front,L.s&&L.s.k===L.n.k?L.s.front:null,L.n.ver,Object.assign({},r.par,{dn:d}),eyeLive(L,r.par));o.push(c.toDataURL());}return o;};window.__cl=(px,py)=>{const r=MAIN.r,b=MAIN.box,cv0=document.querySelector('.cs-main canvas'),rc=cv0.getBoundingClientRect(),k=cv0.width/rc.width;return[rc.left+((px-r.bx)*b.sc+b.dx)/k,rc.top+((py-r.by)*b.sc+b.dy)/k];};window.__fr=()=>MAIN.r.live.n.front.toDataURL();window.__eyl=()=>{const L=MAIN.r.live,em=eyeLive(L,MAIN.r.par);return{k:L.n.k,em:em&&{x:em.x,y:em.y,w:em.w,h:em.h,n:em.d.reduce((a,v)=>a+(v?1:0),0)}};};
import asyncio,sys,io,base64,os
from common import *
from playwright.async_api import async_playwright
from PIL import Image
import numpy as np
def labimg(png):
  im=np.asarray(Image.open(io.BytesIO(png)).convert('RGBA')).astype(float)/255
  lin=lambda c:np.where(c<=0.04045,c/12.92,((c+0.055)/1.055)**2.4)
  r,g,b=lin(im[...,0]),lin(im[...,1]),lin(im[...,2])
  l=np.cbrt(0.4122214708*r+0.5363325363*g+0.0514459929*b);m=np.cbrt(0.2119034982*r+0.6806995451*g+0.1073969566*b);s=np.cbrt(0.0883024619*r+0.2817188376*g+0.6299787005*b)
  return 0.2104542553*l+0.7936177850*m-0.0040720468*s,1.9779984951*l-2.4285922050*m+0.4505937099*s,0.0259040371*l+0.7827717662*m-0.8086757660*s,im[...,3]
def dec(u):return base64.b64decode(u.split(',')[1])
async def main():
    ID=int(sys.argv[1]) if len(sys.argv)>1 else 105;err=[];CO=sys.argv[2] if len(sys.argv)>2 else '297,155,281,162';PR=os.path.join(SHOTS,'eye3d_%d'%ID)
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1000});await setup(pg)
        pg.on('pageerror',lambda e:print('ERR',e))
        await pg.goto('file://'+OUT)
        await pg.evaluate("([n,id])=>{localStorage.clear();localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id,src:'3d'}))}",[names(),ID])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        for t in range(400):
            if 'Variante' in await pg.inner_text('#shiny-status'):break
            await pg.wait_for_timeout(250)
        await pg.evaluate("()=>{const F=__P().F;const h=[[0.6,0.22,0.12],[0.93,-0.07,0.19],[0.7,-0.2,0.15],[0.5,0,-0.25],[0.65,0.25,-0.15]];__col(F.map((f,i)=>h[i%h.length]));}")
        await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>document.getElementById('shiny-eye').scrollIntoView()");await pg.click('#shiny-eye');await pg.wait_for_timeout(800)
        await pg.evaluate("()=>document.querySelector('.cs-main').scrollIntoView()")
        k1=await pg.evaluate("()=>__M().r.live.n.k");await pg.wait_for_timeout(500);k2=await pg.evaluate("()=>__M().r.live.n.k");print('eingefroren:',k1==k2)
        fr=dec(await pg.evaluate("()=>__fr()"));open(PR+'_frz.png','wb').write(fr);L,A,B,al=labimg(fr);C=np.hypot(A,B);H,W=L.shape
        ys,xs=np.nonzero(al>0.5);top=ys.min()+(ys.max()-ys.min())*0.45
        ys,xs=np.nonzero(al>0.5);top=ys.min()+(ys.max()-ys.min())*0.45
        sx,sy,cx,cy=map(int,CO.split(','))
        print('Iris',cx,cy,'Weiß',sx,sy)
        for (x,y) in [(sx,sy),(cx,cy)]:
            X,Y=await pg.evaluate("([x,y])=>__cl(x,y)",[int(x),int(y)])
            await pg.mouse.move(X,Y);await pg.mouse.down();await pg.wait_for_timeout(80);await pg.mouse.up();await pg.wait_for_timeout(500)
            print('  ',await pg.inner_text('#shiny-status'))
        ey=await pg.evaluate("()=>__P().S['3d'].ey");print('ey',ey)
        if not ey or len(ey)<2:err.append('Augen nicht gemerkt')
        await pg.click('#shiny-eye');await pg.wait_for_timeout(1500)
        res=[]
        for i in range(6):
            o=await pg.evaluate("()=>__gl()");Lo,Ao,Bo,alo=labimg(dec(await pg.evaluate("()=>__fr()")));Lc,Ac,Bc,alc=labimg(dec(o[0]))
            # Augenweiß im Original: L>0.97 & farblos, oberer Bereich
            e=(await pg.evaluate('()=>__eyl()'))['em'];m=np.zeros_like(Lo,dtype=bool)
            if e:m[e['y']:e['y']+e['h'],e['x']:e['x']+e['w']]=True
            m&=(Lo>0.95)&(np.hypot(Ao,Bo)<0.03)&(alo>0.9)
            ok=(np.abs(Lc-Lo)<0.03)&(np.hypot(Ac-Ao,Bc-Bo)<0.02)
            res.append((int(m.sum()),int((m&ok).sum())));print('   ',await pg.evaluate('()=>__eyl()'))
            await pg.wait_for_timeout(330)
        print('Weiß-Pixel / davon original je Bild:',res)
        if any(m==0 for m,o in res):err.append('Maske fehlt in einem Bild')
        if any(o<0.85*m for m,o in res if m):err.append('Augenweiß nicht original')
        if not await pg.evaluate("()=>__M().freeze===false||!__M().freeze"):err.append('bleibt eingefroren')
        o=await pg.evaluate("()=>__gl()");open(PR+'_on.png','wb').write(dec(o[0]))
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        for t in range(400):
            if 'Variante' in await pg.inner_text('#shiny-status'):break
            await pg.wait_for_timeout(250)
        n=len(await pg.evaluate("()=>(__P().S['3d'].ey||[])"));print('nach Neuladen ey:',n)
        if n<2:err.append('nach Neuladen weg')
        await b.close()
    print('OK' if not err else 'FEHLER: '+'; '.join(err));sys.exit(1 if err else 0)
asyncio.run(main())
