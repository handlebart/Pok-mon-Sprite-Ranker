# v578: Vorher/Nachher-Wischer zählt in die „Pause nach jedem Schritt“. Automatisch abspielen, Abstände der Schritt-Starts messen.
# Aufruf: python3 wp578.py [liquid|cloud] [Pause s] [Zieldauer s]
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
TR=sys.argv[1] if len(sys.argv)>1 else 'liquid';PS=float(sys.argv[2]) if len(sys.argv)>2 else 1.4;TG=float(sys.argv[3]) if len(sys.argv)>3 else 0
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1400})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("([n,tr,ps,tg])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art',trans:tr,autoSec:ps,target:tg}));}",[names(),TR,PS,TG])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        for t in range(200):
            if 'Variante' in await pg.inner_text('#shiny-status'):break
            await pg.wait_for_timeout(250)
        await cmenu(pg,'3D','wp');await cmenu(pg,'3D','x')
        await pg.evaluate("()=>{if(document.getElementById('shiny-target').value!='"+str(TG)+"'){const t=document.getElementById('shiny-target');t.value="+str(TG)+";t.dispatchEvent(new Event('input'));t.dispatchEvent(new Event('change'));}}")
        await pg.wait_for_timeout(300)
        print('Pause:',await pg.evaluate("()=>document.getElementById('shiny-autoSec').value"),'|',await pg.inner_text('#shiny-durInfo'))
        await pg.evaluate("""()=>{window.__T=[];const si=document.getElementById('shiny-stepInfo');let l=si.textContent;
          new MutationObserver(()=>{if(si.textContent!==l){l=si.textContent;window.__T.push([performance.now(),l]);}}).observe(si,{childList:true,characterData:true,subtree:true});
          document.getElementById('shiny-auto').click();}""")
        for t in range(600):
            await pg.wait_for_timeout(200)
            if await pg.evaluate("()=>document.getElementById('shiny-auto').textContent.startsWith('▶')"):break
        T=await pg.evaluate("()=>window.__T")
        t0=T[0][0]
        for t,l in T:print(f'{(t-t0)/1000:6.2f}s',l)
        print(await pg.inner_text('#shiny-durInfo'))
        print('Fehler:',e);assert not e;await b.close()
asyncio.run(main())
