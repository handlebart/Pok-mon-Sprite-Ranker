# Farbkreise-Ton: nur wenn die Kreise von selbst aufploppen (Liquid: nur erste Station; Pixelwolke: jede Station), nicht im Überblick
# braucht Test-Hook in cs.js am Anfang von playEv: (window.__ev=window.__ev||[]).push(k);
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
TR=sys.argv[1] if len(sys.argv)>1 else 'liquid'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1500});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("([n,tr])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art',pal:true,trans:tr,sOn:true}))}",[names(),TR])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        for t in range(300):
            if 'Variante' in await pg.inner_text('#shiny-status'):break
            await pg.wait_for_timeout(250)
        print('Ton-Zeile sichtbar:',await pg.evaluate("()=>!document.querySelector('.cs-sndR[data-k=\"pal\"]').hidden"))
        await pg.wait_for_function("()=>!document.getElementById('shiny-reset').disabled",timeout=120000);await pg.wait_for_timeout(1000)
        for i in range(8):
            await pg.evaluate("()=>{window.__ev=[];document.getElementById('shiny-next').click()}");await pg.wait_for_timeout(1300)
            for t_ in range(80):
                await pg.wait_for_timeout(200)
                if not await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
            await pg.wait_for_timeout(1200)
            ev=await pg.evaluate("()=>window.__ev");st=await pg.inner_text('#shiny-stepInfo');print(i,ev,'|',st[:30])
            if 'Fertig' in st:break
        print('Fehler:',e)
        await b.close()
asyncio.run(main())
