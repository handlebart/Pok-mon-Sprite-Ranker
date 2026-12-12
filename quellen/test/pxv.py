import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def wait(pg):
    for t in range(300):
        if 'Variante' in await pg.inner_text('#shiny-status'):return
        await pg.wait_for_timeout(250)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,); pg=await b.new_page(viewport={'width':430,'height':1500})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'px'}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg)
        n=lambda:pg.evaluate("()=>document.querySelectorAll('#shiny-sw .cs-swI').length")
        print('anim Flächen',await n())
        await pg.click('#shiny-alt');await pg.wait_for_timeout(1500)
        print('Optionen',await pg.evaluate("()=>[...document.querySelectorAll('.cs-pxvO b')].map(x=>x.textContent)"))
        el=await pg.query_selector('#shiny-cards');await pg.evaluate("()=>document.getElementById('shiny-pxv').scrollIntoView()")
        await (await pg.query_selector('.cs-cards')).screenshot(path=os.path.join(SHOTS,'p0.png'))
        await (await pg.query_selector('#shiny-pxv')).screenshot(path=os.path.join(SHOTS,'p1.png'))
        await pg.click('.cs-pxvO[data-k="pt"]');await wait(pg);await pg.wait_for_timeout(800)
        print('Platin Flächen',await n(),await pg.inner_text('#shiny-status'))
        await pg.evaluate("()=>document.getElementById('shiny-dH').click()");await pg.wait_for_timeout(800)
        await pg.screenshot(path=os.path.join(SHOTS,'p2.png'),clip={'x':0,'y':0,'width':430,'height':1100})
        # reload persistence
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg);await pg.wait_for_timeout(800)
        print('nach Reload:',await pg.inner_text('#shiny-cards .cs-card[data-i="3"] small'))
        # back to anim
        await pg.click('#shiny-alt');await pg.wait_for_timeout(500);await pg.click('.cs-pxvO[data-k="a"]');await wait(pg)
        print('zurück:',await pg.inner_text('#shiny-cards .cs-card[data-i="3"] small'),await n(), e)
        await b.close()
asyncio.run(main())
