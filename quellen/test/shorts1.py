# Gespeicherte Shorts (v538): Formen, die nur als Station in einem Short stecken, erscheinen unter ihrem Short; Löschen nimmt sie mit; Export trägt Stationen
import asyncio,sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
items="()=>[...document.querySelectorAll('#shiny-preList .cs-preI')].map(e=>e.innerText.replace(/\\n/g,' | '))"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1500});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art'}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        await pg.wait_for_function("()=>!document.getElementById('shiny-reset').disabled",timeout=120000)
        await pg.evaluate("()=>{const b=[...document.querySelectorAll('#shinyView button')].find(x=>x.textContent.includes('Bunt'));b.click();}");await pg.wait_for_timeout(1500)
        # Glurak-Short mit Mega X + Y als Stationen, dazu ein eigener Bisasam-Short und ein eigenständiger Mega-Glurak-Y-Short-Kandidat (nur Preset, nicht in Stationen)
        await pg.evaluate("""()=>{const s=JSON.parse(localStorage.getItem('hbw-shiny')),g=s.per[6];
          s.per[10034]=Object.assign({},g,{t0:Date.now()+1});s.per[10035]=Object.assign({},g,{t0:Date.now()+2});s.per[1]=Object.assign({},g,{t0:Date.now()+3});
          s.stl={6:[{k:'orig',on:1},{k:'shiny',on:1},{k:'art',on:1},{f:10035,r:'custom',s:'art',on:1,side:1},{f:10034,r:'custom',s:'art',on:1,side:1},{k:'px',on:0},{k:'3d',on:1}]};
          localStorage.setItem('hbw-shiny',JSON.stringify(s));}""")
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        await pg.wait_for_function("()=>!document.getElementById('shiny-reset').disabled",timeout=120000);await pg.wait_for_timeout(500)
        print('Liste:',await pg.evaluate(items))
        await pg.locator('#shiny-preList').screenshot(path=SHOTS+'/shorts1.png')
        print('Karten:',await pg.evaluate(CROWS))
        # Glurak-Short löschen (2× tippen)
        x=pg.locator('#shiny-preList .cs-preI[data-id="6"] .x');await x.click();await x.click();await pg.wait_for_timeout(300)
        print('nach Löschen:',await pg.evaluate(items),'per:',await pg.evaluate("()=>Object.keys(JSON.parse(localStorage.getItem('hbw-shiny')).per)"),'stl:',await pg.evaluate("()=>Object.keys(JSON.parse(localStorage.getItem('hbw-shiny')).stl||{})"))
        print('Fehler:',e);await b.close()
asyncio.run(main())
