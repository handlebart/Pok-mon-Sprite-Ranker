# Espinodon-Flächen (v618): frische Erkennung je Quelle über PARTS (#998 Artwork + 3D, Mega #10325 3D).
# Hook (vorübergehend in cs.js nach "  let AC=null,MG=null;\n"):  window.__P=()=>P;
# Aufruf: python3 esp1.py
import asyncio
from common import *
from playwright.async_api import async_playwright
# erwartete Flächen-Anteile (%), Reihenfolge nach Größe: Artwork Körper/Eis/Flosse innen|Linien/Krallen, 3D Körper/Eis/Flosse innen/Krallen/Auge, Mega + Kristall-Zacken
EXP={(998,'art'):[54,31.5,6,6,2.5],(998,'3d'):[55,37,5.8,1.7,0.3],(10325,'3d'):[41.5,34.5,11.3,10.7,1.7,0.2]}
async def main():
    bad=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH)
        for (i,src),ex in EXP.items():
            pg=await b.new_page(viewport={'width':430,'height':1000});await setup(pg);await pg.goto('file://'+OUT)
            await pg.evaluate("([n,id,src])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id,src}))}",[names(),i,src])
            await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
            for t in range(600):
                if 'Variante' in await pg.inner_text('#shiny-status'):break
                await pg.wait_for_timeout(250)
            r=await pg.evaluate("src=>{const P=__P(),X=src==='art'?{g:P.g,F:P.Fa}:P.S[src];const t=X.g.reduce((a,g)=>a+g.n,0);return X.F.map(f=>+(100*f.n/t).toFixed(1))}",src)
            print(i,src,r,flush=True)
            if len(r)!=len(ex) or any(abs(a-b)>2 for a,b in zip(r,ex)):bad.append((i,src,r))
            await pg.close()
        await b.close()
    print('Fehler:',bad)
asyncio.run(main())
