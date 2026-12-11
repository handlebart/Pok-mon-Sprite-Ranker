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
        b=await p.chromium.launch(**LAUNCH,); pg=await b.new_page(viewport={'width':430,'height':1400})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:249,src:'art'}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg)
        col=lambda:pg.evaluate("()=>[...document.querySelectorAll('#shiny-sw .cs-swI span:nth-child(2)')].map(x=>x.style.background).join('|')")
        await pg.evaluate("()=>document.getElementById('shiny-dW').click()");await pg.wait_for_timeout(500)
        a=await col()
        await pg.evaluate("()=>document.querySelectorAll('#shiny-sw .cs-swI')[0].click()");await pg.evaluate("()=>document.getElementById('shiny-split').click()");await pg.wait_for_timeout(400)
        n1=await pg.evaluate("()=>document.querySelectorAll('#shiny-sw .cs-swI').length")
        await pg.evaluate("()=>document.getElementById('shiny-kGo').click()");await wait(pg);await pg.wait_for_timeout(500)
        n2=await pg.evaluate("()=>document.querySelectorAll('#shiny-sw .cs-swI').length");b2=await col()
        print('vor',n1,'nach',n2,'Farben zurückgesetzt:',a!=b2, e)
        await b.close()
asyncio.run(main())
