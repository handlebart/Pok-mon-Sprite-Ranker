# v617: hinzugefügte Station über Menü ⋯ „✕ Entfernen“ löschen (war seit v591 wirkungslos – Kommentar verschluckte den Zweig)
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
rows=CROWS
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1500});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:105,src:'art'}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg,'105')
        n0=len(await pg.evaluate(rows))
        await pg.evaluate("()=>{const b=document.getElementById('shiny-stxBar');if(b.hidden)document.getElementById('shiny-cAdd').click();}");await pg.select_option('#shiny-stxF','10115');await pg.select_option('#shiny-stxR','custom|art');await pg.click('#shiny-stxGo');await wait(pg,'105')
        L1=await pg.evaluate(rows);print('nach Hinzufügen:',L1)
        assert len(L1)==n0+1,(n0,L1)
        await cmenu(pg,'Alola','del');await wait(pg,'105')
        L2=await pg.evaluate(rows);print('nach Entfernen:',L2)
        assert len(L2)==n0 and not any('Alola' in str(r) for r in L2),L2
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg,'105')
        L3=await pg.evaluate(rows);print('nach Neuladen:',L3);assert len(L3)==n0,L3
        print('Fehler:',e);assert not e;print('OK');await b.close()
asyncio.run(main())
