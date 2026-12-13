# 3D-Klumpen (v562, Nutzer: Kappalores #272 3D = eine Fläche 98 %): Farbton-Regel nur, wenn eine Fläche ≥ 90 % ist.
# Erwartet (v563 + Galar-Arktos #10169): Kappalores, Bisasam, Galar-Arktos größte Fläche < 90 %; Knogga #105 / Sen-Long #780 unverändert (8+7 / 5+5+2+1+1). Gorgasonn #864 (v565, STRICT3): Schale+Sockel 6, Äste+Körper 9, Augen 1.
# Hook (vorübergehend in cs.js nach "  let AC=null,MG=null;\n"):  window.__P=()=>P;
# Aufruf: python3 klumpen3d.py
import asyncio
from common import *
from playwright.async_api import async_playwright
FIX={105:'8+7',780:'5+5+2+1+1',25:'4+3+3+1+1+1',864:'6+9+1'}   # Pikachu: Backen jetzt eigene Fläche, Gelb bleibt groß (94 %)
async def main():
    bad=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH)
        for i in [272,1,10169,25,105,780,864]:
            pg=await b.new_page(viewport={'width':430,'height':1000});await setup(pg);await pg.goto('file://'+OUT)
            await pg.evaluate("([n,id])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id,src:'3d'}))}",[names(),i])
            await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
            for t in range(400):
                if 'Variante' in await pg.inner_text('#shiny-status'):break
                await pg.wait_for_timeout(250)
            r=await pg.evaluate("()=>{const X=__P().S['3d'];const n=X.F.map(f=>f.gi.reduce((a,k)=>a+X.g[k].n,0)),t=n.reduce((a,b)=>a+b,0);return [X.F.map(f=>f.gi.length).join('+'),Math.max(...n)/t]}")
            print(i,r,flush=True)
            if i in FIX:
                if r[0]!=FIX[i]:bad.append((i,r))
            elif r[1]>=0.9:bad.append((i,r))
            await pg.close()
        await b.close()
    print('Fehler:',bad)
asyncio.run(main())
