# Flächenanteile (%) im Farbfeld kommen aus echten Pixeln: auch wenn eine Gruppe eine falsche (aufgeblähte) Zählung hat, bleiben die % richtig
import asyncio,sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def wait(pg):
    for t in range(300):
        if 'Variante' in await pg.inner_text('#shiny-status'):return
        await pg.wait_for_timeout(250)
async def pct(pg):
    await pg.wait_for_timeout(1500)
    return await pg.evaluate("()=>[...document.querySelectorAll('#shiny-sw .cs-swI small')].map(x=>x.textContent.replace(/.*· /,''))")
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1400});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art'}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg)
        a=await pct(pg);print('Anteile:',a)
        await pg.evaluate("()=>document.querySelectorAll('#shiny-sw .cs-swI')[0].click()");await pg.wait_for_timeout(300)
        await pg.evaluate("()=>{const r=document.querySelector('#shiny-recent button');if(r)r.click();}");await pg.wait_for_timeout(800)
        print('gespeichert:',await pg.evaluate("()=>Object.keys(JSON.parse(localStorage.getItem('hbw-shiny')).per||{})"))
        # Zählung einer kleinen Gruppe künstlich aufblähen (so wie früher beim Abtrennen)
        await pg.evaluate("()=>{const s=JSON.parse(localStorage.getItem('hbw-shiny'));const g=s.per[6].g;let k=0;g.forEach((x,i)=>{if(x.n<g[k].n)k=i;});g[k].n*=60;localStorage.setItem('hbw-shiny',JSON.stringify(s));}")
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg)
        b2=await pct(pg);print('mit falscher Zählung:',b2,'gleich' if sorted(a)==sorted(b2) else 'ANDERS')
        print('Fehler:',e);await b.close()
asyncio.run(main())
