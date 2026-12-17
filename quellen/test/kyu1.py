# Kyurem-Flächen (v596): frische Erkennung je Quelle über PARTS, 3D Schwarz/Weiß nicht mehr vertauscht.
# Hook (vorübergehend in cs.js nach "  let AC=null,MG=null;\n"):  window.__P=()=>P;
# Aufruf: python3 kyu1.py
import asyncio
from common import *
from playwright.async_api import async_playwright
EXP={(646,'art'):5,(646,'px'):4,(646,'3d'):4,(10022,'3d'):5,(10023,'3d'):6,(10022,'art'):4,(10023,'art'):5}
async def main():
    bad=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH)
        for (i,src),n in EXP.items():
            pg=await b.new_page(viewport={'width':430,'height':1000});await setup(pg)
            urls=[];pg.on('request',lambda r:urls.append(r.url) if 'scarlet-violet' in r.url else None)
            await pg.goto('file://'+OUT)
            await pg.evaluate("([n,id,src])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id,src}))}",[names(),i,src])
            await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
            for t in range(400):
                if 'Variante' in await pg.inner_text('#shiny-status'):break
                await pg.wait_for_timeout(250)
            r=await pg.evaluate("src=>{const X=src==='art'?{F:__P().Fa}:__P().S[src];return X.F.length}",src)
            sv=sorted(set(u.split('/')[-1] for u in urls))
            print(i,src,r,sv,flush=True)
            if r!=n:bad.append((i,src,r))
            if src=='3d' and i in(10022,10023) and sv and str(20045-i)+'.webp' not in sv:bad.append((i,'swap',sv))
            await pg.screenshot(path=f'{SHOTS}/kyu1_{i}_{src}.png');await pg.close()
        await b.close()
    print('Fehler:',bad)
asyncio.run(main())
