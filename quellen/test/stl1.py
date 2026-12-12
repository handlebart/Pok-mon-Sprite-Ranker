# Stationen-Liste: Form-Stationen hinzufügen (Artwork + 3D), per Ziehen umsortieren, Ablauf bis zum Überblick
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def wait(pg,txt):
    for t in range(240):
        st=await pg.inner_text('#shiny-status')
        if txt in st and 'Variante' in st:return st
        await pg.wait_for_timeout(250)
    return await pg.inner_text('#shiny-status')
rows="()=>[...document.querySelectorAll('#shiny-stl .cs-stR')].map(r=>(r.querySelector('input').checked?'☑ ':'☐ ')+r.querySelector('label').textContent.trim())"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1500});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:10115,src:'art',pal:true}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");print(await wait(pg,'Knogga'))
        await pg.evaluate("()=>{const b=[...document.querySelectorAll('#shinyView button')].find(x=>x.textContent.includes('Bunt'));b.click();}");await pg.wait_for_timeout(800)
        print('Preset Alola gespeichert:',await pg.evaluate("()=>!!JSON.parse(localStorage.getItem('hbw-shiny')).per[10115]"))
        await pg.select_option('#shiny-form','105');print(await wait(pg,'105'))
        print('Form-Kandidaten:',await pg.evaluate("()=>[...document.querySelectorAll('#shiny-stxF option')].map(o=>o.textContent)"))
        await pg.evaluate("()=>{const b=document.getElementById('shiny-stxBar');if(b.hidden)document.getElementById('shiny-cAdd').click();}");await pg.select_option('#shiny-stxF','10115');await pg.select_option('#shiny-stxR','custom|art');await pg.click('#shiny-stxGo');await wait(pg,'105')
        await pg.evaluate("()=>{const b=document.getElementById('shiny-stxBar');if(b.hidden)document.getElementById('shiny-cAdd').click();}");await pg.select_option('#shiny-stxF','10115');await pg.select_option('#shiny-stxR','custom|3d');await pg.click('#shiny-stxGo');await wait(pg,'105')
        print('Liste:',await pg.evaluate(rows))
        # Pixel-Station ausschalten, letzte Station (Alola 3D) per Ziehen an Position 2
        await pg.evaluate("()=>{const r=[...document.querySelectorAll('#shiny-stl .cs-stR')].find(r=>r.textContent.includes('Pixel'));const c=r.querySelector('input');c.checked=false;c.onchange({target:c});}");await wait(pg,'105')
        await pg.wait_for_function("()=>!document.getElementById('shiny-reset').disabled",timeout=60000);await pg.wait_for_timeout(500);await pg.evaluate("()=>document.getElementById('shiny-stl').scrollIntoView({block:'center'})");hs=await pg.query_selector_all('#shiny-stl .cs-stR .h');a=await hs[-1].bounding_box();t=await hs[1].bounding_box()
        await pg.mouse.move(a['x']+a['width']/2,a['y']+a['height']/2);await pg.mouse.down()
        for k in range(1,11):await pg.mouse.move(a['x']+a['width']/2,a['y']+(t['y']-a['y'])*k/10+2);await pg.wait_for_timeout(30)
        await pg.mouse.up();await wait(pg,'105')
        print('nach Ziehen:',await pg.evaluate(rows))
        for i in range(10):
            if await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
            await pg.evaluate("()=>document.getElementById('shiny-next').click()")
            for t_ in range(80):
                await pg.wait_for_timeout(200)
                if not await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
        await pg.wait_for_timeout(1500);await pg.locator('#shinyView .hbw-stage').screenshot(path=SHOTS+'/stl_end.png')
        print('Schritt:',await pg.inner_text('#shiny-stepInfo'))
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg,'105')
        print('nach Neuladen:',await pg.evaluate(rows))
        await pg.fill('#shiny-q','1');await pg.click('#shiny-load');await wait(pg,'1')
        print('Bisasam (Grund-Reihenfolge übernommen, keine Form-Stationen):',await pg.evaluate(rows))
        print('Fehler:',e);await b.close()
asyncio.run(main())
