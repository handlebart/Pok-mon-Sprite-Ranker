import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,); pg=await b.new_page(viewport={'width':430,'height':1400},device_scale_factor=2)
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:%s,src:'art',pxv:{%s:'%s'}}))}"%(sys.argv[1],sys.argv[1],sys.argv[2]),names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        for t in range(300):
            if 'Variante' in await pg.inner_text('#shiny-status'):break
            await pg.wait_for_timeout(250)
        await pg.evaluate("()=>document.querySelectorAll('#shiny-sw .cs-swI')[0].click()");await pg.wait_for_timeout(300)
        w=await pg.query_selector('#shiny-ed');await w.screenshot(path=os.path.join(SHOTS,'wheel.png'))
        st=await pg.query_selector('#shinyView .hbw-stage');k=0
        times=[[900],[300,600,900,1200,1500,1800,2100,2800],[2800],[2800],[1600]]
        for step in range(5):
            await pg.evaluate("()=>document.getElementById('shiny-next').click()")
            last=0
            for tm in times[step]:
                await pg.wait_for_timeout(tm-last);last=tm;await st.screenshot(path=os.path.join(SHOTS,f'j{k}.png'));k+=1
            for t in range(100):
                if await pg.evaluate("()=>!document.getElementById('shiny-next').disabled||document.getElementById('shiny-stepInfo').textContent.startsWith('Fertig')"): break
                await pg.wait_for_timeout(100)
        print(k,e);await b.close()
asyncio.run(main())
