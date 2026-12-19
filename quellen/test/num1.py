# v610: 🔢 Nummern im Überblick (S.fxN) – Abzeichen 1…n von unten nach oben; aus = keine Nummern
# Aufruf: python3 num1.py [0|1] [pal 0|1]
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
ON=(sys.argv[1]!='0') if len(sys.argv)>1 else True;PAL=(sys.argv[2]!='0') if len(sys.argv)>2 else True
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1400})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("([n,on,pal])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art',trans:'cloud',pal,fxN:on,stl:{6:[{k:'orig',on:true},{k:'shiny',on:true},{k:'art',on:true},{k:'px',on:true,side:1},{k:'3d',on:true}]}}))}",[names(),ON,PAL])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        for t in range(200):
            if 'Variante' in await pg.inner_text('#shiny-status'):break
            await pg.wait_for_timeout(250)
        print('Schalter:',await pg.evaluate("()=>document.getElementById('shiny-fxN').checked"))
        st=pg.locator('#shinyView .hbw-stage')
        for i in range(8):
            if await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
            await pg.evaluate("()=>document.getElementById('shiny-next').click()")
            for t in range(300):
                await pg.wait_for_timeout(100)
                if not await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
            print(i,await pg.inner_text('#shiny-stepInfo'))
        await pg.wait_for_timeout(500);await st.screenshot(path=os.path.join(SHOTS,f'num_{int(ON)}_{int(PAL)}_mid.png'))
        await pg.wait_for_timeout(1500);await st.screenshot(path=os.path.join(SHOTS,f'num_{int(ON)}_{int(PAL)}_fin.png'))
        print('Fehler:',e);assert not e;await b.close()
asyncio.run(main())
