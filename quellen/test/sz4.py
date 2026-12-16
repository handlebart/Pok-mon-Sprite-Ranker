# v583: Übergang Mitte-Karte → Stapel ohne Flackern: jedes Bild (requestAnimationFrame) mitschreiben, ob die landende Karte
# entweder noch groß oder schon klein voll sichtbar ist (vorher: kleine Karte blendete 0,2 s ein → halb durchsichtig).
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1500})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("n=>localStorage.setItem('deNames',JSON.stringify(n))",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('szenario')");await pg.wait_for_timeout(1200)
        bad=0
        for k in range(4):
            await pg.evaluate("""()=>{window.__f=[];const L=document.querySelector('#szenarioView .hbw-layer');
              const f=()=>{const big=L.querySelectorAll('.sz-fan .sz-c').length,mini=[...L.querySelectorAll('.sz-stk .sz-c')],last=mini[mini.length-1];
                const vis=last?getComputedStyle(last).visibility+'/'+getComputedStyle(last).opacity:'-';window.__f.push(big+' '+mini.length+' '+vis);if(window.__f.length<200)requestAnimationFrame(f);};requestAnimationFrame(f);}""")
            await pg.evaluate("()=>document.getElementById('szenario-next').click()");await pg.wait_for_timeout(1800)
            fr=await pg.evaluate("()=>window.__f")
            half=[x for x in fr if x.endswith('/0') or (x.split()[2] not in ('-','visible/1','hidden/1'))]
            print('Schritt',k+1,'Bilder',len(fr),'halb sichtbar:',len(half),sorted(set(fr))[:6])
            bad+=len(half)
        print('Fehler:',e);assert not e and bad==0;await b.close()
asyncio.run(main())
