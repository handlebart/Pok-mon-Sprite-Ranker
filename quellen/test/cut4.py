import asyncio,sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def wait(pg):
    for t in range(300):
        if 'Variante' in await pg.inner_text('#shiny-status'):return
        await pg.wait_for_timeout(250)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,); pg=await b.new_page(viewport={'width':430,'height':1400},device_scale_factor=2)
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art'}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg);await pg.wait_for_timeout(500)
        r=await pg.evaluate("()=>window.__cutq(0.48,0.66)");print('Bauch,neu,Pixel',r);await wait(pg)
        if r[1]>=0:
            await pg.evaluate("(a)=>window.__col(a[0],a[1])",[r[0],[0.5,0.15,25]]);await pg.wait_for_timeout(300)
            await pg.evaluate("(a)=>window.__col(a[0],a[1])",[r[1],[0.6,0.15,260]]);await pg.wait_for_timeout(1500)
            m=await pg.query_selector('#shinyView .cs-main')
            for k in range(3):await m.screenshot(path=os.path.join(SHOTS,f'c{k}.png'));await pg.wait_for_timeout(500)
        print(e);await b.close()
asyncio.run(main())
