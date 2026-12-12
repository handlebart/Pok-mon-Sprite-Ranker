# Karten = Stationen: antippen = bearbeiten (auch Form-Karte, ohne den Short zu wechseln), ＋ = hinzufügen, gedrückt halten + ziehen = Reihenfolge
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def wait(pg):
    await pg.wait_for_timeout(250)
    for t in range(300):
        if 'Variante' in await pg.inner_text('#shiny-status') and not await pg.evaluate("()=>document.getElementById('shiny-reset').disabled"):return await pg.inner_text('#shiny-status')
        await pg.wait_for_timeout(250)
    return await pg.inner_text('#shiny-status')
bunt="()=>{const b=[...document.querySelectorAll('#shinyView button')].find(x=>x.textContent.includes('Bunt'));b.click();}"
cards="()=>[...document.querySelectorAll('#shiny-cards .cs-card[data-i]')].map(c=>(c.classList.contains('on')?'▶ ':'')+c.querySelector('b').textContent+(c.querySelector('small').textContent?' ['+c.querySelector('small').textContent+']':''))"
async def tap(pg,i):
    await pg.evaluate("(i)=>{const c=document.querySelectorAll('#shiny-cards .cs-card[data-i]')[i];const b=c.getBoundingClientRect();c.scrollIntoView({block:'center'});}",i)
    el=(await pg.query_selector_all('#shiny-cards .cs-card[data-i]'))[i];bb=await el.bounding_box()
    await pg.mouse.move(bb['x']+bb['width']/2,bb['y']+bb['height']/2);await pg.mouse.down();await pg.wait_for_timeout(80);await pg.mouse.up();await wait(pg)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1500});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:105,src:'art'}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg)
        print('Start:',await pg.evaluate(cards))
        await tap(pg,2);print('Artwork angetippt:',await pg.evaluate(cards))
        await tap(pg,1);print('Shiny angetippt (nur Hinweis):',await pg.inner_text('#shiny-status'))
        # ＋ Alola Knogga Custom·3D → wird gleich bearbeitet, der Short bleibt Knogga
        await pg.click('#shiny-cAdd');await pg.select_option('#shiny-stxF','10115');await pg.select_option('#shiny-stxR','custom|art');await pg.click('#shiny-stxGo');await wait(pg)
        print('nach ＋ Alola:',await pg.evaluate(cards))
        print('bearbeitet:',await pg.evaluate("()=>document.querySelector('#shinyView .cs-title .n').textContent"),'| Form-Auswahl zeigt Short:',await pg.evaluate("()=>document.getElementById('shiny-form').value"))
        await pg.evaluate(bunt);await pg.wait_for_timeout(1500)
        # ＋ Pixel Kristall mit neuer Variante
        await pg.click('#shiny-cAdd');await pg.select_option('#shiny-stxF','0');await pg.select_option('#shiny-stxR','custom|px');await pg.select_option('#shiny-stxP','cr')
        print('Varianten-Auswahl:',await pg.evaluate("()=>[...document.querySelectorAll('#shiny-stxV option')].map(o=>o.textContent)"))
        await pg.select_option('#shiny-stxV','n');await pg.click('#shiny-stxGo');await wait(pg)
        await pg.evaluate(bunt);await pg.wait_for_timeout(1500)
        print('nach ＋ Kristall:',await pg.evaluate(cards))
        # zurück auf die Artwork-Karte: andere Karten bleiben, wie sie sind
        await tap(pg,2);print('Artwork wieder:',await pg.evaluate(cards))
        # gedrückt halten + ziehen: letzte Karte an Position 1
        els=await pg.query_selector_all('#shiny-cards .cs-card[data-i]');await els[-1].scroll_into_view_if_needed();a=await els[-1].bounding_box();t=await els[0].bounding_box()
        await pg.mouse.move(a['x']+a['width']/2,a['y']+a['height']/2);await pg.mouse.down();await pg.wait_for_timeout(500)
        for k in range(1,13):await pg.mouse.move(a['x']+a['width']/2+(t['x']+t['width']*0.25-a['x']-a['width']/2)*k/12,a['y']+a['height']/2+(t['y']+t['height']/2-a['y']-a['height']/2)*k/12);await pg.wait_for_timeout(30)
        await pg.mouse.up();await wait(pg);print('nach Ziehen:',await pg.evaluate(cards))
        await pg.wait_for_timeout(2500);await pg.locator('#shiny-cards').screenshot(path=SHOTS+'/cards1.png')
        for i in range(12):
            if await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
            await pg.evaluate("()=>document.getElementById('shiny-next').click()")
            for t_ in range(80):
                await pg.wait_for_timeout(200)
                if not await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
        await pg.wait_for_timeout(1500);await pg.locator('#shinyView .hbw-stage').screenshot(path=SHOTS+'/cards1_end.png')
        print('Schritt:',await pg.inner_text('#shiny-stepInfo'),'| Status:',await pg.inner_text('#shiny-status'))
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg)
        print('nach Neuladen:',await pg.evaluate(cards))
        print('Fehler:',e);await b.close()
asyncio.run(main())
