# 👁 Augen antippen (v549): Mega-Hundemon-Artwork, Auge antippen → bleibt original; nochmal antippen → frei; gespeichert im Preset.
# Braucht Hooks in cs.js: nach `  let AC=null,MG=null;` → `window.__P=()=>P;window.__M=()=>MAIN;window.__cv=()=>cv;`
# Aufruf: python3 eye1.py [id] [src] [x,y ...]   (x,y = Bildpunkte im Original-Bild; ohne Angabe nur Bild + Lage ausgeben)
import asyncio,sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
ID=int(sys.argv[1]) if len(sys.argv)>1 else 10048
SRC=sys.argv[2] if len(sys.argv)>2 else 'art'
PTS=[tuple(map(int,a.split(','))) for a in sys.argv[3:]]
async def wait(pg):
    for t in range(300):
        if 'Variante' in await pg.inner_text('#shiny-status') or 'Farbflächen' in await pg.inner_text('#shiny-status'):return
        await pg.wait_for_timeout(250)
async def tap(pg,x,y):
    xy=await pg.evaluate("""([x,y])=>{const r=__M().r,b=__M().box,cv=__cv(),rc=cv.getBoundingClientRect(),k=cv.width/rc.width;
      return[rc.left+(b.dx+(x-r.bx)*b.sc)/k,rc.top+(b.dy+(y-r.by)*b.sc)/k];}""",[x,y])
    await pg.mouse.move(*xy);await pg.mouse.down();await pg.wait_for_timeout(80);await pg.mouse.up();await pg.wait_for_timeout(900)
async def pix(pg,x,y):
    return await pg.evaluate("""([x,y])=>{const r=__M().r,f=r.frames[0];const c=f.getContext?f:null;if(!c)return null;return[...c.getContext('2d').getImageData(x,y,1,1).data];}""",[x,y])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH); pg=await b.new_page(viewport={'width':430,'height':1400},device_scale_factor=2)
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("([n,id,src])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id,src}))}",[names(),ID,SRC])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg);await pg.wait_for_timeout(1500)
        info=await pg.evaluate("()=>{const r=__M().r;return{W:r.W,H:r.H,bx:r.bx,by:r.by,bw:r.bw,bh:r.bh,live:!!r.live}}");print(info)
        m=await pg.query_selector('#shinyView .cs-main');await m.screenshot(path=os.path.join(SHOTS,'eye0.png'))
        import base64;u=await pg.evaluate("()=>{const f=__M().r.frames[0];const c=document.createElement('canvas');c.width=f.width;c.height=f.height;c.getContext('2d').drawImage(f,0,0);return c.toDataURL()}")
        open(os.path.join(SHOTS,'frame0.png'),'wb').write(base64.b64decode(u.split(',')[1]))
        if PTS:
            await pg.evaluate("()=>{const d=document.querySelector('#shiny-dW');d.click();}");await pg.wait_for_timeout(1200)
            before=[await pix(pg,x,y) for x,y in PTS];print('vorher (bunt)',before)
            await pg.evaluate("()=>document.querySelector('#shiny-eye').click()")
            for x,y in PTS:await tap(pg,x,y);print(await pg.inner_text('#shiny-status'))
            await pg.evaluate("()=>document.querySelector('#shiny-eye').click()");await pg.wait_for_timeout(1200)
            print('ey',await pg.evaluate("()=>JSON.stringify(__P().ey||(__P().S[ '%s' ]||{}).ey)"%SRC))
            after=[await pix(pg,x,y) for x,y in PTS];print('nachher',after);await pg.wait_for_timeout(2500);print('nachher+2,5s',[await pix(pg,x,y) for x,y in PTS])
            print('Bereiche [Pixel,x0,x1,y0,y1]',await pg.evaluate("()=>__eyeInfo(%s)"%json.dumps(PTS)))
            await m.screenshot(path=os.path.join(SHOTS,'eye1.png'))
            print('je Frame (Pixel je Auge)',await pg.evaluate("()=>__eyeFr()"))
            per=await pg.evaluate("(id)=>{const s=JSON.parse(localStorage.getItem('hbw-shiny'));const q=s.per[id];return JSON.stringify(q.ey||Object.fromEntries(Object.entries(q.S||{}).map(([k,v])=>[k,v.ey])))}",ID);print('gespeichert',per)
            # Neu laden → Augen bleiben
            await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg);await pg.wait_for_timeout(1500)
            print('nach Neuladen',[await pix(pg,x,y) for x,y in PTS],await pg.evaluate("()=>__eyeInfo(%s)"%json.dumps(PTS)))
            # Freigeben: 👁 + nochmal tippen auf erstes Auge
            await pg.evaluate("()=>document.querySelector('#shiny-eye').click()");await tap(pg,*PTS[0]);print(await pg.inner_text('#shiny-status'))
            await pg.evaluate("()=>document.querySelector('#shiny-eye').click()");await pg.wait_for_timeout(1200)
            print('nach Freigeben',[await pix(pg,x,y) for x,y in PTS],'eyeX sichtbar',await pg.evaluate("()=>!document.querySelector('#shiny-eyeX').hidden"))
            m=await pg.query_selector('#shinyView .cs-main');await m.screenshot(path=os.path.join(SHOTS,'eye2.png'))
        print('Fehler',e);await b.close()
asyncio.run(main())
