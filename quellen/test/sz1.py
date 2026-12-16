# v579/v580: Szenario-Team (Fächer): Demo-Szenario (Einsame Insel), alle Schritte durchgehen, Screenshots je Schritt
# Aufruf: python3 sz1.py [video.webm]   (mit Clip: Clip liegt unter den Einblendungen, Probe-Lauf)
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
CLIP=sys.argv[1] if len(sys.argv)>1 else None
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1500})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)));pg.on('console',lambda m:m.type=='error' and 'Failed to load resource' not in m.text and e.append(m.text))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("n=>localStorage.setItem('deNames',JSON.stringify(n))",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('szenario')");await pg.wait_for_timeout(1200)
        st=pg.locator('#szenarioView .hbw-stage')
        await st.screenshot(path=os.path.join(SHOTS,'sz_prev.png'))
        r=await pg.evaluate("()=>{const s=document.querySelector('#szenarioView .hbw-stage').getBoundingClientRect(),c=document.querySelector('#szenarioView .sz-grid').getBoundingClientRect();return [(c.left-s.left)/s.width,(c.right-s.left)/s.width,(c.top-s.top)/s.height,(c.bottom-s.top)/s.height]}")
        print('Raster Vorschau l/r/o/u:',[round(x,3) for x in r]);assert r[1]<=0.83 and r[3]<=0.83
        print('Schritte:',await pg.inner_text('#szenario-stepInfo'))
        k=0
        while not await pg.evaluate("()=>document.getElementById('szenario-next').disabled"):
            await pg.evaluate("()=>document.getElementById('szenario-next').click()")
            for t in range(100):
                await pg.wait_for_timeout(100)
                if not await pg.evaluate("()=>document.getElementById('szenario-next').disabled") or 'Fertig' in await pg.inner_text('#szenario-stepInfo'):break
            await pg.wait_for_timeout(300);await st.screenshot(path=os.path.join(SHOTS,f'sz_{k:02d}.png'));k+=1
            c=await pg.evaluate("()=>{const s=document.querySelector('#szenarioView .hbw-stage').getBoundingClientRect(),e=document.querySelector('#szenarioView .sz-fan .sz-c');if(!e)return null;const c=e.getBoundingClientRect();return [(c.left-s.left)/s.width,(c.right-s.left)/s.width,(c.top-s.top)/s.height,(c.bottom-s.top)/s.height]}")
            if c and 'Fertig' not in await pg.inner_text('#szenario-stepInfo'):assert c[1]<=0.83 and c[3]<=0.82,c
            print(k,await pg.inner_text('#szenario-stepInfo'))
            if 'Fertig' in await pg.inner_text('#szenario-stepInfo'):
                await pg.wait_for_timeout(1400);await st.screenshot(path=os.path.join(SHOTS,'sz_fan.png'));await pg.wait_for_timeout(1900);await st.screenshot(path=os.path.join(SHOTS,'sz_cnt.png'));await pg.wait_for_timeout(2500);await st.screenshot(path=os.path.join(SHOTS,'sz_end.png'));break
        print('Raster-Karten:',await pg.evaluate("()=>document.querySelectorAll('#szenarioView .sz-grid .sz-c').length"),'Stapel:',await pg.evaluate("()=>document.querySelectorAll('#szenarioView .sz-stk .sz-c').length"),
              'Stempel:',await pg.evaluate("()=>document.querySelector('#szenarioView .sz-stamp').className+' '+document.querySelector('#szenarioView .sz-stamp b').textContent"))
        assert await pg.evaluate("()=>document.querySelector('#szenarioView .sz-stamp b').textContent")=='? %'
        # Karte rechts nicht unter den YouTube-Knöpfen (rechte 17 %)
        r=await pg.evaluate("()=>{const s=document.querySelector('#szenarioView .hbw-stage').getBoundingClientRect(),c=document.querySelector('#szenarioView .sz-grid').getBoundingClientRect();return [(c.left-s.left)/s.width,(c.right-s.left)/s.width,(c.top-s.top)/s.height,(c.bottom-s.top)/s.height]}")
        print('Raster Ende l/r/o/u:',[round(x,3) for x in r]);assert r[1]<=0.83 and r[3]<=0.83
        if CLIP:
            await pg.set_input_files('#szenario-cFile',CLIP);await pg.wait_for_timeout(800)
            await pg.evaluate("()=>document.getElementById('szenario-cPlay').click()");await pg.wait_for_timeout(600)
            print('Clip läuft, Ebene versteckt:',await pg.evaluate("()=>[!document.querySelector('#szenarioView .hbw-clip').paused,document.querySelector('#szenarioView .hbw-layer').classList.contains('hbw-hide')]"))
            await st.screenshot(path=os.path.join(SHOTS,'sz_clip0.png'))
        print('Fehler:',e);assert not e;await b.close()
asyncio.run(main())
