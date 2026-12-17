# v591: Original ◐ Shiny in einer Station – Menü ⋯ der Original-Karte „◐ Mit Shiny“ blendet die Shiny-Station aus,
# Station landet als Original, Wischer zeigt das Shiny, danach Shiny; Überblick halb/halb. Aufruf: python3 os1.py [liquid|cloud] [art|px|3d]
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
TR=next((a for a in sys.argv if a in('liquid','cloud')),'liquid');SRC=next((a for a in sys.argv if a in('art','px','3d')),'art')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1400})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("([n,tr])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art',trans:tr,pal:true,bg:'loop'}))}",[names(),TR])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        for t in range(200):
            if 'Variante' in await pg.inner_text('#shiny-status'):break
            await pg.wait_for_timeout(250)
        on="()=>[...document.querySelectorAll('#shiny-cards .cs-card[data-i]')].map(c=>c.querySelector('b').textContent+(c.classList.contains('off')?' (aus)':'')+(c.querySelector('.wpm')?' ◐':''))"
        print('vorher:',await pg.evaluate(on))
        await cmenu(pg,'Original','wp');await cmenu(pg,'Original','x')
        kk=await pg.evaluate(on);print('nachher:',kk)
        assert any('◐' in x and 'Original' in x for x in kk) and any(x.startswith('Shiny') and '(aus)' in x for x in kk)
        if SRC!='art':   # Original/Shiny-Quelle umstellen (freie Station über Speicher)
            await pg.evaluate("(s)=>{const S=JSON.parse(localStorage.getItem('hbw-shiny'));S.stl[6][0]={r:'orig',s,on:true,wp:1};localStorage.setItem('hbw-shiny',JSON.stringify(S));}",SRC)
            await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
            for t in range(200):
                if 'Variante' in await pg.inner_text('#shiny-status'):break
                await pg.wait_for_timeout(250)
            print('Karten:',await pg.evaluate(on))
        print('Schritte-Info:',await pg.inner_text('#shiny-stepInfo'))
        st=pg.locator('#shinyView .hbw-stage')
        for i in range(8):
            if await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
            await pg.evaluate("()=>document.getElementById('shiny-next').click()");t0=await pg.evaluate("()=>performance.now()")
            if i==0:
                for ms in (750,1000,1150,1400,1800,2600):
                    now=await pg.evaluate("()=>performance.now()");w=t0+ms-now
                    if w>0:await pg.wait_for_timeout(w)
                    await st.screenshot(path=os.path.join(SHOTS,f'os_{SRC}_{ms}.png'))
                    print(ms,'Name:',await pg.evaluate("()=>document.querySelector('#shinyView .cs-lab').textContent"),'Kante:',await pg.evaluate("()=>window.__os&&window.__os()"))
            for t in range(300):
                await pg.wait_for_timeout(100)
                if not await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
            print(i,await pg.inner_text('#shiny-stepInfo'),f'{(await pg.evaluate("()=>performance.now()")-t0)/1000:.1f}s')
        await pg.wait_for_timeout(800);await st.screenshot(path=os.path.join(SHOTS,f'os_{SRC}_fin.png'))
        print('Fehler:',e);assert not e;await b.close()
asyncio.run(main())
