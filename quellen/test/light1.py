# Heller Hintergrund (v568): Bühnen von Custom-Shiny, Zeitreise, Quiz mit bg='light' – Screenshots + Prüfung, dass das helle Muster gezeichnet wird
import asyncio,sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1400})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art',bg:'light',pal:true}));localStorage.setItem('hbw-zeitreise',JSON.stringify({id:6,bg:'light'}));localStorage.setItem('hbw-kq',JSON.stringify({bg:'light'}))}",names())
        await pg.reload();await pg.wait_for_timeout(300)
        # Custom-Shiny
        await pg.evaluate("()=>showMainAppView('shiny')")
        for t in range(200):
            if 'Variante' in await pg.inner_text('#shiny-status'):break
            await pg.wait_for_timeout(250)
        st=pg.locator('#shinyView .hbw-stage')
        print('cs Klasse hell:',await st.evaluate("s=>s.classList.contains('hbw-light')"),'Hintergrund-Auswahl:',await pg.input_value('#shiny-bgSel'))
        await pg.wait_for_timeout(500);await st.screenshot(path=os.path.join(SHOTS,'light_cs0.png'))
        k=0
        for i in range(8):
            if await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
            await pg.evaluate("()=>document.getElementById('shiny-next').click()")
            for t in range(200):
                await pg.wait_for_timeout(150)
                if not await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
            await pg.wait_for_timeout(600);k+=1;await st.screenshot(path=os.path.join(SHOTS,f'light_cs{k}.png'))
        px=await st.evaluate("s=>{const c=s.querySelector('.hbw-bg canvas');if(!c){const h=s.querySelector('.hbw-bg');return 'css '+h.style.backgroundColor+' '+h.style.backgroundImage.slice(0,60).length+' '+(h.style.backgroundImage.includes(window.MU_PAT_SRC_L.slice(-40))?'hell':'dunkel')}const d=c.getContext('2d').getImageData(2,2,1,1).data;return [...d].slice(0,3)}")
        print('cs Muster-Pixel oben links:',px)
        # Zurück zu dunkel: Auswahl wechseln
        await pg.evaluate("()=>{const x=document.getElementById('shiny-bgSel');x.value='loop';x.onchange()}");await pg.wait_for_timeout(300)
        px2=await st.evaluate("s=>{const c=s.querySelector('.hbw-bg canvas');if(!c){const h=s.querySelector('.hbw-bg');return 'css '+h.style.backgroundColor+' '+h.style.backgroundImage.slice(0,60).length+' '+(h.style.backgroundImage.includes(window.MU_PAT_SRC_L.slice(-40))?'hell':'dunkel')}const d=c.getContext('2d').getImageData(2,2,1,1).data;return [...d].slice(0,3)}")
        print('nach Umschalten auf dunkel:',px2,'Klasse hell:',await st.evaluate("s=>s.classList.contains('hbw-light')"))
        await st.screenshot(path=os.path.join(SHOTS,'light_csDark.png'))
        print(e);await b.close()
asyncio.run(main())
