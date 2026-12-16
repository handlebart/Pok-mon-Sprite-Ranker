"""v589: Clip endet vor dem letzten Schritt (Überblick). Mittippen: nächster Schritt bekommt das Clipende; Probe: Schritt am Clipende läuft noch;
„⤓ Clipende“ setzt einen Schritt ohne Zeit aufs Ende. Aufruf: python3 clipend1.py <kurzes video.webm (~8 s)>"""
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
VID=sys.argv[1]
async def wait(pg):
    for t in range(300):
        if 'Variante' in await pg.inner_text('#shiny-status'):return
        await pg.wait_for_timeout(250)
clips="()=>Object.values(JSON.parse(localStorage.getItem('hbw-shiny')).clips||{})[0]||null"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport={'width':1180,'height':820})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art'}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg)
        await pg.set_input_files('#shiny-cFile',VID);await pg.wait_for_timeout(800)
        N=await pg.evaluate("()=>document.querySelectorAll('#shiny-cList .hbw-crow').length")-2
        dur=await pg.evaluate("()=>document.querySelector('#shinyView .hbw-clip').duration");print('Schritte',N,'Clip',dur)
        # 1) mittippen: Wechsel + alle bis auf den letzten, dann Clip auslaufen lassen
        await pg.click('#shiny-cTap')
        for k in range(N):
            await pg.wait_for_timeout(int(dur*1000/(N+2)));await pg.click('#shiny-cTap')
        await pg.wait_for_timeout(int(dur*1000)+6000)
        D=await pg.evaluate(clips);print('Zeiten:',D['sw'],D['ts'])
        assert len(D['ts'])==N and D['ts'][N-1] is not None and abs(D['ts'][N-1]-dur)<0.1
        info=await pg.inner_text('#shiny-stepInfo');print('nach Mittippen:',info);assert str(N) in info
        # 2) Probe: letzter Schritt läuft am Clipende
        await pg.click('#shiny-cPlay');await pg.wait_for_timeout(int(dur*1000)+1000)
        for k in range(160):
            if 'Probe' in await pg.inner_text('#shiny-cPlay'):break
            await pg.wait_for_timeout(250)
        print('Probe fertig nach Clipende +',round(k*0.25+1,1),'s')
        info=await pg.inner_text('#shiny-stepInfo');print('nach Probe:',info,'| Knopf:',await pg.inner_text('#shiny-cPlay'))
        assert str(N) in info and 'Probe' in await pg.inner_text('#shiny-cPlay')
        # 3) letzter ohne Zeit → ⤓ Clipende
        await pg.evaluate("()=>{const s=JSON.parse(localStorage.getItem('hbw-shiny'));const c=Object.values(s.clips)[0];c.ts[c.ts.length-1]=null;localStorage.setItem('hbw-shiny',JSON.stringify(s))}")
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg)
        await pg.set_input_files('#shiny-cFile',VID);await pg.wait_for_timeout(800)
        await pg.click('#shiny-cList button[data-end]');D=await pg.evaluate(clips);print('⤓ Clipende:',D['ts'][N-1]);assert abs(D['ts'][N-1]-dur)<0.1
        await pg.screenshot(path=os.path.join(SHOTS,'clipend1.png'))
        print('Fehler',e);assert not e
        await b.close()
asyncio.run(main())
