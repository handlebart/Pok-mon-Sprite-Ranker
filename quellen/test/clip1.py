"""Clip-Einstieg (HBW, hier in Custom-Shiny): Clip laden, Zeiten mittippen, Probe abspielen, Großansicht.
Aufruf: python3 clip1.py <video.webm>   (Chromium im Container spielt kein MP4 – Testvideo als WebM)"""
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
VID=sys.argv[1]
async def wait(pg):
    for t in range(300):
        if 'Variante' in await pg.inner_text('#shiny-status'):return
        await pg.wait_for_timeout(250)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport={'width':1180,'height':820})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art'}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg)
        await pg.set_input_files('#shiny-cFile',VID);await pg.wait_for_timeout(800)
        n=await pg.evaluate("()=>HBW_T_shiny_count()") if False else None
        await pg.click('#shiny-cTap')            # Mittippen startet
        await pg.wait_for_timeout(1500);await pg.click('#shiny-cTap')   # Wechsel
        for k in range(12):
            lab=await pg.inner_text('#shiny-cTap')
            if 'JETZT' not in lab:break
            await pg.wait_for_timeout(900);await pg.click('#shiny-cTap')
        lab=await pg.inner_text('#shiny-cTap');print('nach Schritten:',lab)
        await pg.wait_for_timeout(800);await pg.click('#shiny-cTap')   # zurück zur Kamera
        await pg.wait_for_timeout(500);await pg.click('#shiny-cTap')   # fertig
        st=await pg.evaluate("()=>JSON.parse(localStorage.getItem('hbw-shiny')).clips")
        D=list(st.values())[0];print('Zeiten:',D)
        assert D['sw'] and len(D['ts'])>=3 and all(x is not None for x in D['ts']) and D['out'],'Zeiten fehlen'
        rows=await pg.eval_on_selector_all('#shiny-cList .hbw-crow','e=>e.length');print('Zeilen:',rows)
        stage=await pg.query_selector('#shinyView .hbw-stage')
        # Probe
        await pg.click('#shiny-cPlay');await pg.wait_for_timeout(700)
        cam=await pg.eval_on_selector('#shinyView .hbw-clip','v=>!v.hidden&&!v.classList.contains("off")');print('Anfang Kamera:',cam)
        await stage.screenshot(path=os.path.join(SHOTS,'clip_cam.png'))
        await pg.wait_for_timeout(D['ts'][1]*1000-700+300)
        off=await pg.eval_on_selector('#shinyView .hbw-clip','v=>v.classList.contains("off")');print('Bühne sichtbar:',off)
        await stage.screenshot(path=os.path.join(SHOTS,'clip_stage.png'))
        await pg.wait_for_timeout((D['out']-D['ts'][1])*1000+400)
        idx=await pg.inner_text('#shiny-stepInfo');back=await pg.eval_on_selector('#shinyView .hbw-clip','v=>!v.classList.contains("off")')
        print('Ende:',idx,'| Kamera wieder:',back)
        assert cam and off and back,'Wechsel stimmt nicht'
        await pg.click('#shiny-cPlay')
        # Großansicht
        await pg.click('#shiny-cRec');await pg.wait_for_timeout(400)
        await pg.screenshot(path=os.path.join(SHOTS,'clip_big.png'))
        await pg.click('#shinyView .hbw-float [data-f="play"]');await pg.wait_for_timeout(D['ts'][0]*1000+600)
        await pg.screenshot(path=os.path.join(SHOTS,'clip_big2.png'))
        await pg.click('#shinyView .hbw-float [data-f="x"]');await pg.wait_for_timeout(300)
        big=await pg.evaluate("()=>document.getElementById('shinyView').classList.contains('hbw-big')");print('Großansicht zu:',not big)
        print('Fehler',e);assert not e and not big
        await b.close()
asyncio.run(main())
