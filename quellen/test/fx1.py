# v571: Effekte ◐ Wischer / 🌈 Holo / 💥 Ruck – Ablauf mit allen drei an, Screenshots während Wischer und Holo, Prüfung ohne Fehler.
# v572: Wischer je Station (Menü ⋯ „◐ Vorher/Nachher“), Aussehen S.fxWs = rb | liq | line
# Aufruf: python3 fx1.py [liquid|cloud] [light] [rb|liq|line]
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
TR=sys.argv[1] if len(sys.argv)>1 else 'liquid';BG='light' if 'light' in sys.argv else 'loop';WS=next((a for a in sys.argv if a in('rb','liq','line')),'rb')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1400})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("([n,tr,bg,ws])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art',trans:tr,pal:true,fxWs:ws,fxH:true,fxP:true,bg,stl:{6:[{k:'orig',on:true},{k:'shiny',on:true},{k:'art',on:true,wp:1},{k:'px',on:true},{k:'3d',on:true}]}}))}",[names(),TR,BG,WS])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        for t in range(200):
            if 'Variante' in await pg.inner_text('#shiny-status'):break
            await pg.wait_for_timeout(250)
        print('Schalter:',await pg.evaluate("()=>[document.getElementById('shiny-fxWs').value,...['fxH','fxP'].map(k=>document.getElementById('shiny-'+k).checked)]"))
        await cmenu(pg,'3D','wp');await cmenu(pg,'3D','x')   # Wischer am 3D über das Menü einschalten
        print('Karten mit ◐:',await pg.evaluate("()=>[...document.querySelectorAll('#shiny-cards .cs-card')].filter(c=>c.querySelector('.wpm')).map(c=>c.querySelector('b').textContent+' '+c.querySelector('small').textContent)"))
        print('Stationen:',await pg.evaluate("()=>JSON.parse(localStorage.getItem('hbw-shiny')).stl[6]"))
        st=pg.locator('#shinyView .hbw-stage');k=0
        for i in range(8):
            if await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
            await pg.evaluate("()=>document.getElementById('shiny-next').click()")
            t0=await pg.evaluate("()=>performance.now()")
            # Momentaufnahmen während des Schritts
            for ms in (2900 if TR=='liquid' else 2350, 3500 if TR=='liquid' else 2950):
                now=await pg.evaluate("()=>performance.now()");w=t0+ms-now
                if w>0:await pg.wait_for_timeout(w)
                await st.screenshot(path=os.path.join(SHOTS,f'fx_{TR}_{WS}_{i}_{ms}.png'))
            for t in range(300):
                await pg.wait_for_timeout(100)
                if not await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
            dt=await pg.evaluate("()=>performance.now()")-t0;print(i,await pg.inner_text('#shiny-stepInfo'),f'{dt/1000:.1f}s')
        await pg.wait_for_timeout(500);await st.screenshot(path=os.path.join(SHOTS,f'fx_{TR}_{WS}_fin.png'))
        print('Fehler:',e);assert not e;await b.close()
asyncio.run(main())
