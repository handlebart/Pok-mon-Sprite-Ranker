# Gruppen: Reihenfolge nach Arbeitsablauf, Ton + Bühne anfangs zu, Einklappen wird gemerkt (v540)
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
G="()=>[...document.querySelectorAll('#shinyView .hbw-ctrl .grp')].map(g=>(g.classList.contains('fold')?'▸ ':'▾ ')+(g.dataset.t||'(Kopf)'))"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':390,'height':1800},device_scale_factor=2);e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art'}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        await pg.wait_for_function("()=>!document.getElementById('shiny-reset').disabled",timeout=120000);await pg.wait_for_timeout(800)
        print('Start:',await pg.evaluate(G))
        await pg.click('#shinyView .grp[data-t="Pokémon"] h2');await pg.click('#shinyView .grp[data-t="Ton"] h2')
        print('nach Tippen:',await pg.evaluate(G))
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await pg.wait_for_timeout(1500)
        print('nach Neuladen:',await pg.evaluate(G))
        await pg.click('#shinyView .grp[data-t="Pokémon"] h2')
        await pg.evaluate("()=>{const t=document.querySelector('#shinyView .grp[data-t=\"Ton\"] h2');t.click();}");await pg.wait_for_timeout(300);await pg.evaluate("()=>document.querySelector('#shinyView .grp[data-t=\"Short\"]').scrollIntoView()");await pg.screenshot(path=SHOTS+'/fold1.png')
        print('Fehler:',e);await b.close()
asyncio.run(main())
