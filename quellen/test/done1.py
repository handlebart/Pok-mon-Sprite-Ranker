# v551: gespeicherten Short als fertig markieren (○/✓), grün hervorgehoben, bleibt nach Neuladen, kommt beim Export mit
import asyncio,sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def wait(pg):
    for t in range(300):
        if 'Variante' in await pg.inner_text('#shiny-status'):return
        await pg.wait_for_timeout(250)
ROWS="()=>[...document.querySelectorAll('#shiny-preList .cs-preI')].map(e=>e.querySelector('b').textContent+(e.classList.contains('done')?' ✓':'')+' ['+getComputedStyle(e).borderColor+']')"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1400});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art'}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg)
        await pg.evaluate("()=>document.getElementById('shiny-dW').click()");await pg.wait_for_timeout(800)
        await pg.fill('#shiny-q','Gengar');await pg.evaluate("()=>document.getElementById('shiny-load').click()");await wait(pg)
        await pg.evaluate("()=>document.getElementById('shiny-dW').click()");await pg.wait_for_timeout(800)
        print('Liste',await pg.evaluate(ROWS))
        await pg.evaluate("()=>[...document.querySelectorAll('#shiny-preList .cs-preI')].find(e=>e.textContent.includes('Glurak')).querySelector('.dn').click()");await pg.wait_for_timeout(300)
        print('nach ✓ Glurak',await pg.evaluate(ROWS),'| aktuell noch Gengar:',await pg.evaluate("()=>document.querySelector('#shinyView .cs-title .n').textContent"))
        print('Hinweis:',await pg.evaluate("()=>document.querySelector('#shiny-preList p.hint').textContent"))
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg)
        print('nach Neuladen',await pg.evaluate(ROWS))
        print('done gespeichert',await pg.evaluate("()=>JSON.stringify(JSON.parse(localStorage.getItem('hbw-shiny')).done)"))
        await pg.locator('#shiny-preList').screenshot(path=SHOTS+'/done1.png')
        await pg.evaluate("()=>[...document.querySelectorAll('#shiny-preList .cs-preI')].find(e=>e.textContent.includes('Glurak')).querySelector('.dn').click()");await pg.wait_for_timeout(300)
        print('wieder offen',await pg.evaluate(ROWS))
        print('Fehler',e);await b.close()
asyncio.run(main())
