# v551: „Stelle abtrennen“ am Artwork nimmt den ganzen umrandeten Bereich (Knogga: Kopf, Knochen, Bauch).
# Hooks in cs.js nach `  let AC=null,MG=null;`: window.__P=()=>P;window.__M=()=>MAIN;window.__cv=()=>cv;window.__smap=… (siehe Testkopf in eye1.py / smap)
# Aufruf: python3 cut5.py [id] [x,y ...] → Flächen-Karte HB_SHOTS/cut5.png, nach Neuladen cut5b.png (muss gleich sein)
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
from PIL import Image
ID=int(sys.argv[1]) if len(sys.argv)>1 else 105
PTS=[tuple(map(int,a.split(','))) for a in sys.argv[2:]] or [(159,187),(159,62),(299,187),(209,332)]
COL=[(230,25,75),(60,180,75),(255,225,25),(0,130,200),(245,130,48),(145,30,180),(70,240,240),(240,50,230),(210,245,60),(250,190,212),(0,128,128),(220,190,255),(170,110,40),(255,250,200),(128,0,0),(170,255,195)]
async def wait(pg):
    for t in range(300):
        if 'Variante' in await pg.inner_text('#shiny-status'):return
        await pg.wait_for_timeout(250)
async def tap(pg,x,y):
    xy=await pg.evaluate("""([x,y])=>{const r=__M().r,b=__M().box,cv=__cv(),rc=cv.getBoundingClientRect(),k=cv.width/rc.width;
      return[rc.left+(b.dx+(x-r.bx)*b.sc)/k,rc.top+(b.dy+(y-r.by)*b.sc)/k];}""",[x,y])
    await pg.mouse.move(*xy);await pg.mouse.down();await pg.wait_for_timeout(80);await pg.mouse.up();await pg.wait_for_timeout(1200)
async def smap(pg,fn):
    r=await pg.evaluate("()=>__smap()");W,H=r['W'],r['H'];im=Image.new('RGB',(W,H));px=im.load()
    for j,s in enumerate(r['s']):
        if s>=0:px[j%W,j//W]=COL[s%16]
    im.save(os.path.join(SHOTS,fn));return r['F'],r['s']
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1400});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("([n,id])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id,src:'art'}))}",[names(),ID])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg);await pg.wait_for_timeout(1500)
        F0,_=await smap(pg,'cut5_0.png');print('vorher',len(F0),'Flächen')
        for x,y in PTS:
            await tap(pg,x,y)   # Fläche wählen (öffnet Bearbeiten)
            await pg.evaluate("()=>document.getElementById('shiny-cut').click()");await tap(pg,x,y)
            print((x,y),await pg.inner_text('#shiny-status'))
        F1,s1=await smap(pg,'cut5.png');print('nachher',len(F1),'Flächen')
        await pg.evaluate("()=>{const P=__P(),v=P.vars[P.cur],C=[[0.6,0.15,0],[0.6,-0.12,0.1],[0.6,0,-0.15],[0.7,0.1,0.12],[0.6,0.1,-0.12],[0.75,-0.05,0.14],[0.5,0.12,0.06],[0.65,-0.1,-0.06]];P.F.forEach((f,i)=>{v.t[i]=C[i%C.length];});__chg();}");await pg.wait_for_timeout(2500)
        import base64;u=await pg.evaluate("()=>{const f=__M().r.frames[0];const c=document.createElement('canvas');c.width=f.width;c.height=f.height;c.getContext('2d').drawImage(f,0,0);return c.toDataURL()}");open(os.path.join(SHOTS,'cut5_col.png'),'wb').write(base64.b64decode(u.split(',')[1]))
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg);await pg.wait_for_timeout(1500)
        F2,s2=await smap(pg,'cut5b.png');print('nach Neuladen gleich:',s1==s2,len(F2))
        print('Fehler',e);await b.close()
asyncio.run(main())
