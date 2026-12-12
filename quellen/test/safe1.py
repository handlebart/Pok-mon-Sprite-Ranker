# Shorts-Randbereiche (v557): Stationsname bleibt ≥ 5 % vom Rand und neben der Buttons-Zone (rechts 17 %, 42–82 % Höhe).
# Ablauf mit Farbanteilen (Mega-Sen-Long #10302, lange Namen); Screenshots je Station mit eingeblendeten Zonen in shots/safe1_<anordnung>_<i>.png.
# Aufruf: python3 safe1.py [id=10302] [arc|line|grape|twig]
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
ID=int(sys.argv[1]) if len(sys.argv)>1 else 10302;LAY=sys.argv[2] if len(sys.argv)>2 else 'arc'
async def main():
    err=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1500});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("([n,id,l])=>{localStorage.clear();localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id,src:'art',pal:true,palL:l}))}",[names(),ID,LAY])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        for t in range(400):
            if 'Variante' in await pg.inner_text('#shiny-status'):break
            await pg.wait_for_timeout(250)
        await pg.evaluate("()=>{const c=document.getElementById('shiny-safe');if(!c.checked){c.checked=true;c.dispatchEvent(new Event('change'));}}")
        await pg.evaluate("()=>{const b=[...document.querySelectorAll('#shinyView button')].find(x=>x.textContent.includes('Bunt'));b&&b.click();}");await pg.wait_for_timeout(1500)
        for i in range(10):
            if await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
            await pg.evaluate("()=>document.getElementById('shiny-next').click()")
            for t_ in range(80):
                await pg.wait_for_timeout(200)
                if not await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
            await pg.wait_for_timeout(1200)
            await pg.locator('#shinyView .hbw-stage').screenshot(path=SHOTS+f'/safe1_{LAY}_{i}.png')
            r=await pg.evaluate("""()=>{const s=document.querySelector('#shinyView .hbw-stage').getBoundingClientRect(),l=document.querySelector('#shinyView .cs-lab');
              if(getComputedStyle(l).visibility==='hidden'||!l.textContent)return null;const t=l.firstChild.getBoundingClientRect();
              return{t:l.textContent,x0:(t.left-s.left)/s.width,x1:(t.right-s.left)/s.width,y0:(t.top-s.top)/s.height,y1:(t.bottom-s.top)/s.height}}""")
            print(i,r)
            if r:
                rm=0.83 if r['y1']>0.42 and r['y0']<0.82 else 0.95
                if r['x0']<0.045 or r['x1']>rm+0.005:err.append(f"{r['t']}: {r['x0']:.3f}–{r['x1']:.3f}")
        print('Fehler:',err+e);await b.close();sys.exit(1 if err or e else 0)
asyncio.run(main())
