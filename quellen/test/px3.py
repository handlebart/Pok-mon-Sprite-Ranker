# Mehrere Pixel-Sprites in einem Short: jedes Sprite behält eigene Flächen + Farben (px / px:<k>), Stationen mit Sprite-Wahl
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def wait(pg):
    await pg.wait_for_timeout(300)
    for t in range(300):
        if 'Variante' in await pg.inner_text('#shiny-status'):return await pg.inner_text('#shiny-status')
        await pg.wait_for_timeout(250)
bunt="()=>{const b=[...document.querySelectorAll('#shinyView button')].find(x=>x.textContent.includes('Bunt'));b.click();}"
ts="()=>{const p=JSON.parse(localStorage.getItem('hbw-shiny')).per[6];return {S:Object.keys(p.S||{}),ts:Object.fromEntries(Object.entries(p.vars[0].ts||{}).map(([k,v])=>[k,(v||[]).filter(x=>x).length])),first:JSON.stringify(((p.vars[0].ts||{}).px||[])[0]||null)}}"
rows="()=>[...document.querySelectorAll('#shiny-stl .cs-stR')].map(r=>(r.querySelector('input').checked?'☑ ':'☐ ')+r.querySelector('label').textContent.trim())"
async def pick(pg,k):
    await pg.click('#shiny-alt');await pg.wait_for_timeout(600);await pg.click(f'.cs-pxvO[data-k="{k}"]');await wait(pg);await pg.wait_for_timeout(500)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1500});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'px'}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg)
        await pg.evaluate(bunt);await pg.wait_for_timeout(800);a1=await pg.evaluate(ts);print('anim:',a1)
        await pick(pg,'cr');await pg.evaluate(bunt);await pg.wait_for_timeout(800);c1=await pg.evaluate(ts);print('Kristall:',c1)
        await pick(pg,'pt');await pg.evaluate(bunt);await pg.wait_for_timeout(800);print('Platin:',await pg.evaluate(ts))
        await pick(pg,'cr');c2=await pg.evaluate(ts);print('zurück Kristall, Farben gleich:',c2['first']==c1['first'],c2)
        await pick(pg,'a');a2=await pg.evaluate(ts);print('zurück animiert, Farben gleich:',a2['first']==a1['first'])
        # Stationen: nur Original + drei Pixel-Sprites
        await pg.evaluate("()=>{[...document.querySelectorAll('#shiny-stl .cs-stR')].forEach(r=>{if(!/Original/.test(r.textContent)){const c=r.querySelector('input');if(c.checked){c.checked=false;c.onchange({target:c});}}})}");await wait(pg)
        for k in ['cr','pt','a']:
            await pg.evaluate("()=>{const b=document.getElementById('shiny-stxBar');if(b.hidden)document.getElementById('shiny-cAdd').click();}");await pg.select_option('#shiny-stxF','0');await pg.select_option('#shiny-stxR','custom|px');await pg.select_option('#shiny-stxP',k);await pg.click('#shiny-stxGo');await wait(pg)
        print('Liste:',await pg.evaluate(rows));print('Status:',await pg.inner_text('#shiny-status'))
        for i in range(10):
            if await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
            await pg.evaluate("()=>document.getElementById('shiny-next').click()")
            for t_ in range(80):
                await pg.wait_for_timeout(200)
                if not await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
        await pg.wait_for_timeout(1500);await pg.locator('#shinyView .hbw-stage').screenshot(path=SHOTS+'/px3_end.png')
        print('Schritt:',await pg.inner_text('#shiny-stepInfo'));print('Fehler:',e);await b.close()
asyncio.run(main())
