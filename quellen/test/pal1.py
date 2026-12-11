# Farbanteil-Äste im Custom-Shiny: Ablauf durchspielen (Shorts + Video), Screenshots je Station + Überblick
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
ID=int(sys.argv[1]) if len(sys.argv)>1 else 6
LAY=sys.argv[2] if len(sys.argv)>2 else 'line'
async def wait(pg):
    for t in range(300):
        if 'Variante' in await pg.inner_text('#shiny-status'):return
        await pg.wait_for_timeout(250)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH)
        for fmt,vp in (('shorts',{'width':430,'height':1500}),('video',{'width':1100,'height':1300})):
            pg=await b.new_page(viewport=vp);e=[];pg.on('pageerror',lambda x:e.append(str(x)))
            await setup(pg);await pg.goto('file://'+OUT)
            await pg.evaluate("([n,id,f,lay])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id,src:'art',pal:true,palL:lay,fmt:f,stn:{px:false,'3d':false}}))}",[names(),ID,fmt,LAY])
            await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg)
            print(fmt,'Schalter an:',await pg.evaluate("()=>document.getElementById('shiny-pal').checked"))
            st=await pg.query_selector('#shiny-stage') or await pg.query_selector('.hbw-stage')
            for i in range(8):
                lab=await pg.inner_text('#shiny-stepInfo')
                if await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
                await pg.evaluate("()=>document.getElementById('shiny-next').click()")
                for t in range(60):
                    await pg.wait_for_timeout(200)
                    if not await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
                await pg.wait_for_timeout(1400)
                await pg.locator('#shinyView .hbw-stage').screenshot(path=SHOTS+f'/pal_{LAY}_{fmt}_{i}.png')
                if 'Überblick' in lab or 'Ende' in await pg.inner_text('#shiny-stepInfo'):pass
            print(fmt,'Fehler:',e);await pg.close()
        await b.close()
asyncio.run(main())
