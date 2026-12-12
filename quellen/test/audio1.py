# Ton-Wächter (v544): pausierter AudioContext wird beim Tippen fortgesetzt; nach Hintergrund/Sperre wird er verworfen
# und beim nächsten Ton frisch angelegt (Custom-Shiny, Zeitreise, Kategorie-Quiz).
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
HIDE="""(h)=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h});document.dispatchEvent(new Event('visibilitychange'));}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport={'width':430,'height':1000})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await pg.add_init_script("""(()=>{const O=window.AudioContext;window.__acs=[];window.AudioContext=class extends O{constructor(...a){super(...a);window.__acs.push(this);}};})()""")
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art',sOn:true}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await pg.wait_for_timeout(2500)
        st="()=>window.__acs.map(c=>c.state+(c.__dead?'†':''))"
        await pg.mouse.click(200,300);await pg.wait_for_timeout(400);print('nach 1. Tipp:',await pg.evaluate(st),'| registriert:',await pg.evaluate("()=>HBW.audioCount()"))
        # iOS-Unterbrechung nachstellen: Kontext pausiert → nächster Tipp setzt fort, kein neuer
        await pg.evaluate("()=>window.__acs.at(-1).suspend()");await pg.wait_for_timeout(200);print('pausiert:',await pg.evaluate(st))
        await pg.mouse.click(200,300);await pg.wait_for_timeout(1300);r=await pg.evaluate(st);print('nach Tipp:',r);assert r[-1]=='running' and len(r)==1
        # Hintergrund 1 s → verworfen; nächster Tipp legt frischen an
        await pg.evaluate(HIDE,True);await pg.wait_for_timeout(1000);await pg.evaluate(HIDE,False);await pg.wait_for_timeout(200)
        r=await pg.evaluate(st);print('nach Hintergrund:',r);assert r[0].startswith('closed') and r[0].endswith('†')
        await pg.mouse.click(200,300);await pg.wait_for_timeout(400);r=await pg.evaluate(st);print('nach Tipp:',r);assert len(r)==2 and r[-1]=='running'
        # Ton spielt auf dem neuen Kontext (Probe ▶ eines Klangs)
        await pg.evaluate("()=>{const d=document.getElementById('shiny-sndMore');d.closest('.grp').classList.remove('fold');d.open=true;}")
        t0=await pg.evaluate("()=>window.__acs.at(-1).currentTime")
        await pg.evaluate("()=>document.querySelector('#shiny-sndMore button').click()");await pg.wait_for_timeout(500)
        print('neuer Kontext läuft:',await pg.evaluate("(t)=>window.__acs.at(-1).currentTime>t",t0),'| Kontexte offen:',await pg.evaluate("()=>window.__acs.filter(c=>c.state!=='closed').length"))
        print('Fehler:',e);assert not e
        await b.close()
asyncio.run(main())
