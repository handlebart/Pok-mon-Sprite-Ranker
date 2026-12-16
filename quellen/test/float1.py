"""v590: Großansicht – ■/✕ liegen nie auf der Bühne (iPhone hoch: Reihe oben, iPad quer: rechts daneben). Aufruf: python3 float1.py"""
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH)
        for nm,vp in [('iphone',(390,844)),('iphone-se',(375,667)),('ipad-quer',(1180,820)),('ipad-hoch',(820,1180))]:
            pg=await b.new_page(viewport={'width':vp[0],'height':vp[1]});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
            await setup(pg);await pg.goto('file://'+OUT)
            await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art'}))}",names())
            await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await pg.wait_for_timeout(1500)
            # Großansicht über das Grundgerüst öffnen (Knopf liegt im Clip-Feld, das erst mit Clip sichtbar ist)
            await pg.evaluate("()=>document.querySelector('#shiny-cRec').click()");await pg.wait_for_timeout(500)
            q=await pg.evaluate("""()=>{const v=document.querySelector('#shinyView'),s=v.querySelector('.hbw-stage').getBoundingClientRect(),f=v.querySelector('.hbw-float').getBoundingClientRect();
              const ov=!(f.right<=s.left||f.left>=s.right||f.bottom<=s.top||f.top>=s.bottom);
              return {stage:[s.left,s.top,s.width,s.height].map(Math.round),float:[f.left,f.top,f.width,f.height].map(Math.round),ov,top:v.classList.contains('hbw-flTop'),r:s.width/s.height}}""")
            print(nm,q);await pg.screenshot(path=os.path.join(SHOTS,'float1-'+nm+'.png'))
            assert not q['ov'] and abs(q['r']-9/16)<0.01 and (q['stage'][2]>vp[0]*0.8 or q['stage'][3]>vp[1]*0.8) and not e,e
            await pg.close()
        await b.close()
asyncio.run(main())
