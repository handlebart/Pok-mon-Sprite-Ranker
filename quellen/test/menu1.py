# Karten-Menü ⋯ am iPhone (v548): Antippen von ⋯ (auch knapp daneben) öffnet das Menü, nicht die Karte; Karte antippen bearbeitet weiter
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);ctx=await b.new_context(**p.devices['iPhone 13']);pg=await ctx.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art'}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        for t in range(400):
            if 'Variante' in await pg.inner_text('#shiny-status'):break
            await pg.wait_for_timeout(250)
        await pg.evaluate("()=>document.getElementById('shiny-cards').scrollIntoView({block:'center'})");await pg.wait_for_timeout(300)
        st="()=>({menu:!document.getElementById('shiny-cMenu').hidden,mo:[...document.querySelectorAll('#shiny-cards .cs-card.mo')].map(c=>c.querySelector('b').textContent),on:[...document.querySelectorAll('#shiny-cards .cs-card.on')].map(c=>c.querySelector('b').textContent)})"
        async def tapAt(sel_i,dx,dy,mn=False):
            cs=await pg.query_selector_all('#shiny-cards .cs-card[data-i]');el=cs[sel_i]
            t=await el.query_selector('.mn') if mn else el;await t.scroll_into_view_if_needed();await pg.wait_for_timeout(300);bb=await t.bounding_box()
            await pg.touchscreen.tap(bb['x']+bb['width']/2+dx,bb['y']+bb['height']/2+dy);await pg.wait_for_timeout(700)
        print('Start:',await pg.evaluate(st))
        await tapAt(0,0,0,True);r=await pg.evaluate(st);print('⋯ auf Karte 1:',r);assert r['menu'] and r['mo']
        await tapAt(0,0,0,True);r=await pg.evaluate(st);print('⋯ nochmal (zu):',r);assert not r['menu']
        await tapAt(3,-8,9,True);r=await pg.evaluate(st);print('knapp neben ⋯ auf Karte 4:',r);assert r['menu'] and r['mo']
        await pg.screenshot(path=os.path.join(SHOTS,'menu1.png'))
        await tapAt(2,0,10);await pg.wait_for_timeout(1500);r=await pg.evaluate(st);print('Karte 3 Mitte:',r);assert r['on'] and 'Custom' in r['on'][0]
        print('Fehler:',e);assert not e;await b.close()
asyncio.run(main())
