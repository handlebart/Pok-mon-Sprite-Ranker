# v550: zwei 3D-Modelle (Sen-Long + Mega-Sen-Long) laufen beide weiter – beim Bearbeiten und im Ablauf.
# Hooks in cs.js nach `  let AC=null,MG=null;`: window.__P=()=>P;window.__M=()=>MAIN;window.__live=()=>[...slots].filter(s=>s.r&&s.r.live).map(s=>(s===MAIN?'MAIN:':'J:')+s.r.live.n.k);
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'cards1.py')).read().split('async def main')[0].split('from playwright.async_api import async_playwright')[1])
async def moving(pg,what):   # mehrfach messen (75 Bilder = genau 2,5 s – ein einzelner Vergleich nach 2,5 s sah fälschlich „steht“)
    v=[]
    for k in range(6):v.append(await pg.evaluate("()=>__live()"));await pg.wait_for_timeout(370)
    ok=all(len({tuple(x)[j] for x in v})>1 for j in range(len(v[0])))
    print(what,v[0],'→',v[-1],'läuft' if ok else 'STEHT')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1500});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:780,src:'3d'}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg);await pg.wait_for_timeout(1500)
        await moving(pg,'Sen-Long 3D')
        await pg.click('#shiny-cAdd');await pg.select_option('#shiny-stxF','10302');await pg.select_option('#shiny-stxR','custom|3d');await pg.click('#shiny-stxGo');await wait(pg);await pg.wait_for_timeout(2000)
        await moving(pg,'Mega 3D bearbeiten')
        L=await pg.evaluate(cards);i=[k for k,c in enumerate(L) if '3D' in c and 'Mega' not in c][0];await tap(pg,i);await pg.wait_for_timeout(3000)
        await moving(pg,'zurück Sen-Long 3D')
        await pg.wait_for_timeout(2000);await moving(pg,'Sen-Long 3D (später)')
        for k in range(14):
            if await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
            await pg.evaluate("()=>document.getElementById('shiny-next').click()")
            for t_ in range(80):
                await pg.wait_for_timeout(200)
                if not await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
        await moving(pg,'Ablauf Überblick')
        print('Fehler',e);await b.close()
asyncio.run(main())
