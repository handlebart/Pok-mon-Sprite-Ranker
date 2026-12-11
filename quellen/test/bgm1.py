# Musik-Einstellung (S.bgm) und Bühnen-Hintergrund (bg) dürfen sich nicht mehr überschreiben; alter Stand mit bg:'loop' darf keinen Fehler werfen
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1400});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art',bg:'loop',sOn:true}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        for t in range(200):
            if 'Variante' in await pg.inner_text('#shiny-status'):break
            await pg.wait_for_timeout(250)
        print('Status:',(await pg.inner_text('#shiny-status'))[:80])
        await pg.evaluate("()=>{const s=document.getElementById('shiny-bg');s.value='lofi';s.onchange();}")
        await pg.evaluate("()=>{const s=document.getElementById('shiny-bgSel');s.value='dark';s.dispatchEvent(new Event('change'));}")
        await pg.evaluate("()=>document.getElementById('shiny-next').click()");await pg.wait_for_timeout(1500)
        st=await pg.evaluate("()=>JSON.parse(localStorage.getItem('hbw-shiny'))")
        print('bg (Bühne):',st.get('bg'),' bgm (Musik):',st.get('bgm'))
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await pg.wait_for_timeout(2500)
        print('nach Neuladen: Bühne',await pg.evaluate("()=>document.getElementById('shiny-bgSel').value"),' Musik',await pg.evaluate("()=>document.getElementById('shiny-bg').value"))
        print('Fehler:',e);await b.close()
asyncio.run(main())
