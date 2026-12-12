# Sen-Long (#780) 3D: grüne Mähne/Hals getrennt vom weißen Körper (v552).
# Hook (vorübergehend in cs.js nach "  let AC=null,MG=null;\n"):  window.__P=()=>P;
# Aufruf: python3 sen1.py  → erwartet: Gruppen 1 (Grün) und 0 (Weiß) in verschiedenen Flächen
import asyncio,sys
from common import *
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1000});await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("([n])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:780,src:'3d'}))}",[names()])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        for t in range(400):
            if 'Variante' in await pg.inner_text('#shiny-status'):break
            await pg.wait_for_timeout(250)
        r=await pg.evaluate("""()=>{const X=__P().S['3d'],g=X.g,F=X.F;const sf=i=>F.findIndex(f=>f.gi.includes(i));
          const gr=g.map((x,i)=>i).filter(i=>Math.hypot(g[i].f[0],g[i].f[1])>0.8&&g[i].f[0]<-0.5),wh=g.map((x,i)=>i).filter(i=>Math.hypot(g[i].f[0],g[i].f[1])<0.45&&g[i].m[0]>0.65);
          return{F:F.map(f=>f.gi),gr:gr.map(sf),wh:wh.map(sf)};}""")
        print(r);err=[] if not set(r['gr'])&set(r['wh']) else ['Grün und Weiß in einer Fläche']
        print('Fehler:',err);await b.close()
asyncio.run(main())
