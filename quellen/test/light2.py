# Heller Hintergrund (v568) am iPad-Format (Canvas-Weg): Zeitreise + Ringe
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
PX="s=>{const c=s.querySelector('canvas.muLoopCv');if(!c)return 'kein canvas';const d=c.getContext('2d').getImageData(3,3,1,1).data;return [...d].slice(0,3)}"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':1024,'height':1366})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-zeitreise',JSON.stringify({id:6,bg:'light'}));localStorage.setItem('pring-bg-shorts','loopL')}",names())
        await pg.reload();await pg.wait_for_timeout(300)
        await pg.evaluate("()=>showMainAppView('zeitreise')")
        for t in range(120):
            if 'Bereit' in await pg.inner_text('#zeitreise-status'):break
            await pg.wait_for_timeout(500)
        st=pg.locator('#zeitreiseView .hbw-stage');await pg.wait_for_timeout(800)
        a=await st.evaluate(PX);print('zr hell:',a);assert a[0]>230,a
        await st.screenshot(path=os.path.join(SHOTS,'light_zr0.png'))
        await pg.evaluate("()=>{const x=document.getElementById('zeitreise-bgSel');x.value='still';x.onchange()}");await pg.wait_for_timeout(400)
        a=await st.evaluate(PX);print('zr dunkel:',a);assert a[0]<60,a
        await pg.evaluate("()=>{const x=document.getElementById('zeitreise-bgSel');x.value='lightStill';x.onchange()}");await pg.wait_for_timeout(400)
        a=await st.evaluate(PX);print('zr hell still:',a);assert a[0]>230,a
        await pg.evaluate("()=>showMainAppView('pokemonRinge')");await pg.wait_for_timeout(800)
        w=pg.locator('#pringWrap')
        print('Ringe Auswahl:',await pg.evaluate("()=>document.getElementById('pringBg').value"),await w.evaluate("w=>w.className"))
        await pg.evaluate("()=>{const x=document.getElementById('pringBg');x.value='loopL';x.dispatchEvent(new Event('change'))}");await pg.wait_for_timeout(600)
        a=await w.evaluate(PX);print('Ringe hell:',a);assert a[0]>230,a
        await w.screenshot(path=os.path.join(SHOTS,'light_ring.png'))
        await pg.evaluate("()=>{const x=document.getElementById('pringBg');x.value='loop';x.dispatchEvent(new Event('change'))}");await pg.wait_for_timeout(600)
        a=await w.evaluate(PX);print('Ringe dunkel:',a);assert a[0]<60,a
        assert not e,e;print('ok');await b.close()
asyncio.run(main())
