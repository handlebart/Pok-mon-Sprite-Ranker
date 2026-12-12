# 👁 Augen als Farbkreis (v558): Mega-Hundemon-Artwork (#10048), beide Augen antippen, Farbanteile an → die Custom-Station hat 1–2 Kreise (Augenweiß, Iris)
# in Augenfarbe (Original), Original/Shiny-Stationen nicht; ohne Augen kein Extra-Kreis. Screenshot shots/eyepal1.png.
# Hooks (vorübergehend in cs.js nach "  let AC=null,MG=null;\n"):  window.__P=()=>P;window.__M=()=>MAIN;window.__cv=()=>cv;window.__J=()=>J;
# Aufruf: python3 eyepal1.py [id=10048] [x,y …]
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
ID=int(sys.argv[1]) if len(sys.argv)>1 else 10048;PTS=[tuple(map(int,a.split(','))) for a in sys.argv[2:]] or [(252,151),(278,152)]
async def ready(pg):
    for t in range(300):
        if 'Variante' in await pg.inner_text('#shiny-status'):return
        await pg.wait_for_timeout(250)
async def tap(pg,x,y):
    xy=await pg.evaluate("""([x,y])=>{const r=__M().r,b=__M().box,cv=__cv(),rc=cv.getBoundingClientRect(),k=cv.width/rc.width;
      return[rc.left+(b.dx+(x-r.bx)*b.sc)/k,rc.top+(b.dy+(y-r.by)*b.sc)/k];}""",[x,y])
    await pg.mouse.move(*xy);await pg.mouse.down();await pg.wait_for_timeout(80);await pg.mouse.up();await pg.wait_for_timeout(900)
async def run(pg):
    await pg.evaluate("()=>{const b=[...document.querySelectorAll('#shinyView button')].find(x=>x.textContent.includes('Bunt'));b&&b.click();}");await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>document.getElementById('shiny-reset').click()");await pg.wait_for_timeout(500)
    for i in range(10):
        if await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
        await pg.evaluate("()=>document.getElementById('shiny-next').click()")
        for t_ in range(80):
            await pg.wait_for_timeout(200)
            if not await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
        await pg.wait_for_timeout(900)
        if 'Custom · Artwork' in await pg.evaluate("()=>document.querySelector('#shinyView .cs-lab').textContent"):break
    await pg.wait_for_timeout(800)
    return await pg.evaluate("()=>__J().nodes.map(n=>[n.name,(n.pal||[]).map(p=>[p.col,+p.s.toFixed(4)])])")
async def main():
    err=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1500});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("([n,id])=>{localStorage.clear();localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id,src:'art',pal:true,palL:'arc'}))}",[names(),ID])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await ready(pg)
        a=await run(pg);print('ohne Augen:',a)
        await pg.evaluate("()=>document.getElementById('shiny-reset').click()");await pg.wait_for_timeout(800)
        await pg.evaluate("()=>document.getElementById('shiny-eye').click()");await pg.wait_for_timeout(600)
        for x,y in PTS:await tap(pg,x,y)
        await pg.evaluate("()=>document.getElementById('shiny-eye').click()");await pg.wait_for_timeout(600)
        print('ey',await pg.evaluate("()=>(__P().ey||[]).length"))
        c=await run(pg);print('mit Augen:',c)
        await pg.locator('#shinyView .hbw-stage').screenshot(path=SHOTS+'/eyepal1.png')
        ca=dict(a);cc=dict(c);k=[x for x in cc if 'Custom' in x][0];o=[x for x in cc if x.startswith('Original')]
        if not 1<=len(cc[k])-len(ca[k])<=2:err.append(f'Custom: {len(ca[k])} → {len(cc[k])} Kreise, erwartet +1…2 (Weiß, Iris)')
        if o and len(cc[o[0]])!=len(ca[o[0]]):err.append('Original-Station hat sich geändert')
        print('Fehler:',err+e);await b.close();sys.exit(1 if err or e else 0)
asyncio.run(main())
