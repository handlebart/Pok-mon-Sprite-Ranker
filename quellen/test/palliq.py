# Farbanteile + Liquid: ein Teil der Farbe fließt in die Kreise der nächsten Station (Momentaufnahmen während des Übergangs)
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1500});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art',pal:true,palL:'line',sOn:false,stn:{px:false,'3d':false,orig:true,shiny:true}}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        for t in range(200):
            if 'Variante' in await pg.inner_text('#shiny-status'):break
            await pg.wait_for_timeout(250)
        nx="()=>document.getElementById('shiny-next').click()"
        await pg.evaluate(nx);await pg.wait_for_timeout(2500)
        await pg.evaluate(nx);await pg.wait_for_timeout(3800)
        await pg.evaluate(nx)
        for i,ms in enumerate((150,250,300,300,300,400)):
            await pg.wait_for_timeout(ms);await pg.locator('#shinyView .hbw-stage').screenshot(path=SHOTS+f'/palliq_{i}.png')
        print('Fehler:',e);await b.close()
asyncio.run(main())
