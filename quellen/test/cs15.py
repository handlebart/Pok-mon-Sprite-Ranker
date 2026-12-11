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
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art'}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg)
        n=lambda:pg.evaluate("()=>document.querySelectorAll('#shiny-sw .cs-swI').length")
        col=lambda:pg.evaluate("()=>[...document.querySelectorAll('#shiny-sw .cs-swI span:nth-child(2)')].map(x=>x.style.background).join('|')")
        src=lambda s:pg.evaluate("(s)=>document.querySelector('#shiny-src [data-s=\"'+s+'\"]').click()",s)
        await pg.evaluate("()=>{const c=document.getElementById('shiny-sep');c.checked=true;c.onchange()}");await wait(pg)
        await src('3d');await wait(pg);print('3D Flächen',await n())
        await pg.evaluate("()=>document.querySelectorAll('#shiny-sw .cs-swI')[0].click()");await pg.evaluate("()=>document.getElementById('shiny-split').click()");await pg.wait_for_timeout(500)
        d3=await n();d3c=await col();print('3D nach Trennen',d3)
        await src('art');await wait(pg);a=await n();print('Artwork Flächen',a)
        await pg.evaluate("()=>document.querySelectorAll('#shiny-sw .cs-swI')[1].click()");await pg.evaluate("()=>document.getElementById('shiny-split').click()");await pg.wait_for_timeout(500)
        print('Artwork nach Trennen',await n())
        await pg.evaluate("()=>document.getElementById('shiny-kGo').click()");await wait(pg);print('Artwork nach Neu erkennen',await n())
        await src('3d');await wait(pg);print('3D unverändert:',await n()==d3 and await col()==d3c)
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg)
        await src('3d');await wait(pg);print('3D nach Neuladen gleich:',await n()==d3 and await col()==d3c)
        await pg.evaluate("()=>document.getElementById('shiny-kGo').click()");await wait(pg);print('3D nach Neu erkennen',await n())
        print(e);await b.close()
asyncio.run(main())
