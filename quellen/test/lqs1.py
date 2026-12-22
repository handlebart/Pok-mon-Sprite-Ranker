# v620: Tempo des Liquid-Übergangs (Normal / Schnell / Turbo) je Short. Misst die Dauer der Übergänge, prüft Speichern, Schätzung und andere Shorts.
# Aufruf: python3 lqs1.py [0|1|2] [pal 0|1]
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
Q=int(sys.argv[1]) if len(sys.argv)>1 else 2;PAL=sys.argv[2:]==['1']
SOLL=[2.71,1.5,0.9][Q]
async def ready(pg):
    for t in range(200):
        if 'Variante' in await pg.inner_text('#shiny-status') and not await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):return
        await pg.wait_for_timeout(250)
ON="()=>+document.querySelector('#shiny-lqS button.on').dataset.q"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1500});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("([n,pal])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art',pal,palL:'arc',sOn:true,stn:{px:false,'3d':false,orig:true,shiny:true}}))}",[names(),PAL])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await ready(pg)
        assert await pg.evaluate(ON)==0
        d0=await pg.inner_text('#shiny-durInfo')
        await pg.evaluate(f"()=>document.querySelector('#shiny-lqS button[data-q=\"{Q}\"]').click()");await pg.wait_for_timeout(200)
        print('Dauer vorher:',d0,'| jetzt:',await pg.inner_text('#shiny-durInfo'))
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await ready(pg)
        assert await pg.evaluate(ON)==Q,'nicht gespeichert'
        await pg.locator('#shiny-transBar').scroll_into_view_if_needed();await pg.screenshot(path=SHOTS+'/lqs_ui.png')
        run="""()=>new Promise(r=>{const n=document.getElementById('shiny-next'),t0=performance.now();n.click();(function f(){if(!n.disabled||document.getElementById('shiny-stepInfo').textContent.startsWith('3/')&&!document.getElementById('shiny-reset').disabled)r((performance.now()-t0)/1000);else setTimeout(f,10);})();})"""
        await pg.wait_for_timeout(5000)   # Vorschaubilder/3D nach dem Laden abwarten (blockiert im Container ~1,3 s)
        print('Schritt 1:',await pg.evaluate(run))
        ts=[await pg.evaluate(run) for _ in range(2)]
        print('Übergänge:',ts,'soll',SOLL)
        for t in ts:assert SOLL-0.05<t<SOLL+0.6,t
        # Bilder während des Übergangs
        await pg.evaluate("()=>document.getElementById('shiny-reset').click()");await pg.wait_for_timeout(500);await ready(pg)
        await pg.evaluate(run);await pg.evaluate("()=>document.querySelector('#shinyView .hbw-stage').scrollIntoView()")
        await pg.evaluate("""()=>{window.__F=[];const c=[...document.querySelectorAll('#shinyView .hbw-stage canvas')].sort((a,b)=>b.width*b.height-a.width*a.height)[0],t0=performance.now();document.getElementById('shiny-next').click();
          (function f(){const t=performance.now()-t0;const o=document.createElement('canvas');o.width=220;o.height=391;const x=o.getContext('2d');x.fillStyle='#223';x.fillRect(0,0,220,391);x.drawImage(c,0,0,220,391);window.__F.push([t,o]);if(t<3200)requestAnimationFrame(f);})();}""")
        await pg.wait_for_timeout(3900)
        import base64
        r=await pg.evaluate("""s=>{const F=window.__F,o=document.createElement('canvas');o.width=220*8;o.height=391;const x=o.getContext('2d');for(let i=0;i<8;i++){const t=s*1000*(i+.5)/7.5;const f=F.reduce((a,b)=>Math.abs(b[0]-t)<Math.abs(a[0]-t)?b:a);x.drawImage(f[1],i*220,0);x.fillStyle='#fff';x.fillText(Math.round(f[0])+' ms',i*220+6,14);}return [F.filter(f=>f[0]<s*1000).length,o.toDataURL()];}""",SOLL)
        print('Bilder im Übergang:',r[0]);open(SHOTS+f'/lqs_{Q}.png','wb').write(base64.b64decode(r[1].split(',')[1]))
        # anderer Short bleibt Normal
        await pg.fill('#shiny-q','Gengar');await pg.evaluate("()=>document.getElementById('shiny-load').click()")
        for t in range(200):
            if 'Gengar' in await pg.inner_text('#shiny-status'):break
            await pg.wait_for_timeout(250)
        print('Status:',await pg.inner_text('#shiny-status'),'| Tempo:',await pg.evaluate(ON));assert 'Gengar' in await pg.inner_text('#shiny-status') and await pg.evaluate(ON)==0
        print('Fehler:',e);assert not e;await b.close()
asyncio.run(main())
