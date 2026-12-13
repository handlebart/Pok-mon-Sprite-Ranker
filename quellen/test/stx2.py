# v564: ＋ Anderes Pokémon als Station (Bisasam-Short + Bisaflor) und 🎬 gedreht → Archiv (Presets bleiben, ↩ holt zurück, nach Neuladen gleich)
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
items="()=>[...document.querySelectorAll('#shiny-preList .cs-preI')].map(e=>e.innerText.replace(/\\n/g,' | '))"
cards="()=>[...document.querySelectorAll('#shiny-cards .cs-card[data-i]')].map(c=>c.querySelector('b').textContent+' '+c.querySelector('small').textContent)"
async def wait(pg):
    await pg.wait_for_timeout(250)
    for t in range(300):
        if 'Variante' in await pg.inner_text('#shiny-status') and not await pg.evaluate("()=>document.getElementById('shiny-reset').disabled"):return
        await pg.wait_for_timeout(200)
async def main():
    bad=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1500});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:1,src:'art'}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg)
        await pg.click('#shiny-cAdd');await pg.select_option('#shiny-stxF','q')
        if await pg.is_hidden('#shiny-stxQW'):bad.append('Namensfeld nicht sichtbar')
        await pg.fill('#shiny-stxQ',names()[2][1]);await pg.click('#shiny-stxQGo')
        v=await pg.eval_on_selector('#shiny-stxF','e=>e.value');print('Auswahl',v)
        if v!='3':bad.append(('Auswahl',v))
        await pg.select_option('#shiny-stxR','custom|art');await pg.click('#shiny-stxGo');await wait(pg)
        await pg.wait_for_timeout(1500);await wait(pg)
        c=await pg.evaluate(cards);print('Karten',c)
        if not any(names()[2][1] in x for x in c):bad.append(('Karten',c))
        await pg.click('#shiny-cAdd');o=await pg.evaluate("()=>[...document.querySelectorAll('#shiny-stxF option')].map(x=>x.value)");print('Auswahl danach',o)
        if '3' not in o:bad.append(('Bisaflor fehlt in Auswahl',o))
        await pg.click('#shiny-stxX')
        L=await pg.evaluate(items);print('Liste',L)
        if not(len(L)==1 and 'Bisasam' in L[0] and names()[2][1] in L[0]):bad.append(('Liste',L))
        await pg.click('#shiny-preList .cs-preI[data-id="1"] .sh');await pg.wait_for_timeout(300)
        L=await pg.evaluate(items);print('nach 🎬',L,await pg.inner_text('#shiny-preList'))
        if L:bad.append(('nicht archiviert',L))
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg)
        per=await pg.evaluate("()=>{const s=JSON.parse(localStorage.getItem('hbw-shiny'));return [Object.keys(s.per),(s.stl[1]||[]).map(o=>o.f||0)]}");print('per/stl',per)
        if not('3' in per[0] and 3 in per[1]):bad.append(('Presets/Stationen weg',per))   # Bisasam selbst hat kein Preset, solange nicht eingefärbt
        await pg.click('#shiny-preList .cs-archT');L=await pg.evaluate(items);print('Archiv offen',L)
        if not(len(L)==1 and '🎬' in L[0] and '↩' in L[0]):bad.append(('Archiv',L))
        await pg.locator('#shiny-preList').screenshot(path=SHOTS+'/stx2.png')
        await pg.click('#shiny-preList .cs-preI[data-id="1"] .un');await pg.wait_for_timeout(300)
        L=await pg.evaluate(items);print('nach ↩',L);await pg.locator('#shiny-preList').screenshot(path=SHOTS+'/stx2b.png')
        if not(len(L)==1 and '↩' not in L[0]):bad.append(('zurück',L))
        await b.close()
    print('Fehler:',bad,e)
asyncio.run(main())
