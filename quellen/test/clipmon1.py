"""Clip-Wechsel „🔥 Pokémon“ (v539): erste Station fliegt groß herein, deckt die Bühne ab (dann Kamerabild aus), landet im Kreis.
Aufruf: python3 clipmon1.py <video.webm> [art|px|3d]"""
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
VID=sys.argv[1];SRC=sys.argv[2] if len(sys.argv)>2 else 'art'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport={'width':430,'height':1400})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        stl={'6':[{'k':SRC if SRC!='art' else 'orig','on':1},{'k':'shiny','on':1},{'k':'art','on':1}]} if SRC!='art' else {}
        await pg.evaluate("([n,stl])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art',stl}))}",[names(),stl])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        await pg.wait_for_function("()=>!document.getElementById('shiny-reset').disabled",timeout=120000);await pg.wait_for_timeout(800)
        await pg.set_input_files('#shiny-cFile',VID);await pg.wait_for_timeout(800)
        print('Knopf Pokémon sichtbar:',await pg.evaluate("()=>!document.querySelector('#shiny-cFx [data-x=\"mon\"]').hidden"))
        await pg.click('#shiny-cFx [data-x="mon"]')
        await pg.click('#shiny-cTap');await pg.wait_for_timeout(1500)
        await pg.wait_for_function("()=>!document.getElementById('shiny-reset').disabled",timeout=60000)
        print('Knopf vor Wechsel:',await pg.inner_text('#shiny-cTap'))
        await pg.click('#shiny-cTap')   # Wechsel = Pokémon fliegt rein
        st=await pg.query_selector('#shinyView .hbw-stage');seen=[]
        for k in range(14):
            v=await pg.evaluate("()=>{const v=document.querySelector('#shinyView .hbw-clip'),c=document.querySelector('#shinyView .cs-intro');return [v.classList.contains('off'),!!c]}")
            seen.append(v)
            if k in (2,4,6,9):await st.screenshot(path=SHOTS+f'/clipmon_{SRC}_{k}.png')
            await pg.wait_for_timeout(90)
        print('[Kamera aus, Pokémon-Ebene] je ~0,1 s:',seen)
        print('Knopf danach:',await pg.inner_text('#shiny-cTap'))
        await pg.wait_for_timeout(1500);await pg.click('#shiny-cTap');await pg.wait_for_timeout(2500);await pg.click('#shiny-cTap');await pg.wait_for_timeout(3000)
        for k in range(4):
            if 'Fertig' in await pg.inner_text('#shiny-cTap') or 'mittippen' in await pg.inner_text('#shiny-cTap'):break
            await pg.click('#shiny-cTap');await pg.wait_for_timeout(500)
        if 'Fertig' in await pg.inner_text('#shiny-cPlay'):await pg.click('#shiny-cPlay');await pg.wait_for_timeout(300)   # seit v543: ■ Fertig speichert
        D=list((await pg.evaluate("()=>JSON.parse(localStorage.getItem('hbw-shiny')).clips")).values())[0];print('Zeiten:',D)
        # Probe
        await pg.wait_for_timeout(500);await pg.click('#shiny-cPlay');await pg.wait_for_timeout(int(D['sw']*1000)+150)
        seen=[]
        for k in range(14):
            seen.append(await pg.evaluate("()=>{const v=document.querySelector('#shinyView .hbw-clip'),c=document.querySelector('#shinyView .cs-intro');return [v.classList.contains('off'),!!c]}"));await pg.wait_for_timeout(90)
        print('Probe:',seen)
        await pg.wait_for_timeout(1500);await st.screenshot(path=SHOTS+f'/clipmon_{SRC}_end.png')
        print('Fehler:',e);await b.close()
asyncio.run(main())
