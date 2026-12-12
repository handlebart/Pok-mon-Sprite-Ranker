# Ladekreis auf den Karten: erscheint beim Aufbau, ist weg, sobald alle Vorschaubilder gezeichnet sind
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1200},device_scale_factor=2);e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art'}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        seen=0
        for t in range(240):
            n=await pg.evaluate("()=>document.querySelectorAll('#shiny-cards .cs-card.ld').length")
            if n and not seen:
                seen=n;el=await pg.query_selector('#shiny-cards');await el.screenshot(path=SHOTS+'/ld1_laden.png')
            if seen and n==0:break
            await pg.wait_for_timeout(250)
        print('Ladekreise gesehen:',seen,'| übrig:',n,'nach',t*0.25,'s')
        await pg.wait_for_timeout(500);el=await pg.query_selector('#shiny-cards');await el.screenshot(path=SHOTS+'/ld1_fertig.png')
        print('Fehler:',e);await b.close()
asyncio.run(main())
