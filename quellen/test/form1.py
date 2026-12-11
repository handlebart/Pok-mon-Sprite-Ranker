# Sonderformen in Custom-Shiny: Form-Auswahl erscheint bei Arten mit Formen, Mega/Regionalform lädt und läuft durch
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
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1500});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art',pal:true,stn:{px:false}}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");print(await wait(pg,'Glurak'))
        print('Formen:',await pg.evaluate("()=>document.getElementById('shiny-formBar').hidden?'versteckt':[...document.querySelectorAll('#shiny-form option')].map(o=>o.textContent).join(' | ')"))
        for fid,name in ((10034,'Mega-Glurak X'),(10196,'Gigadynamax-Glurak')):
            await pg.select_option('#shiny-form',str(fid));print(await wait(pg,name))
        await pg.fill('#shiny-q','Alola Raichu');await pg.click('#shiny-load');print(await wait(pg,'Alola Raichu'))
        print('Titel:',await pg.inner_text('#shinyView .cs-title'),'| Suchfeld:',await pg.input_value('#shiny-q'),'| Form gewählt:',await pg.input_value('#shiny-form'))
        await pg.fill('#shiny-q','52');await pg.click('#shiny-load');await wait(pg,'52')
        await pg.select_option('#shiny-form','10161');print(await wait(pg,'Galar Mauzi'))
        for i in range(6):
            if await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
            await pg.evaluate("()=>document.getElementById('shiny-next').click()")
            for t in range(60):
                await pg.wait_for_timeout(200)
                if not await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
        await pg.wait_for_timeout(1500);await pg.locator('#shinyView .hbw-stage').screenshot(path=SHOTS+'/form_galar.png')
        await pg.select_option('#shiny-form','52');print(await wait(pg,'52'),'| Form-Leiste:',await pg.evaluate("()=>document.getElementById('shiny-formBar').hidden"))
        await pg.fill('#shiny-q','1');await pg.click('#shiny-load');await wait(pg,'1')
        print('Bisasam Form-Leiste versteckt:',await pg.evaluate("()=>document.getElementById('shiny-formBar').hidden"))
        print('Presets:',await pg.evaluate("()=>Object.keys(JSON.parse(localStorage.getItem('hbw-shiny')).per)"))
        print('Fehler:',e);await b.close()
asyncio.run(main())
