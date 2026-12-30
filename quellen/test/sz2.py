# v653: 19 Schritte, Tipps alle 1,1 s, Schriftzug ab Sekunde 0 (Ebene nicht mehr versteckt), alte Zeiten werden einmalig weggelegt. v579: Szenario-Team mit Kamera-Clip: mittippen (Start nach 1 s, dann alle 1,8 s ein Schritt; v581: 8 Schritte, keine Kandidaten mehr), Probe abspielen,
# prüfen: Clip die ganze Zeit sichtbar unter den Einblendungen, Einblendungen erst ab dem 1. Tipp, alle Schritte laufen.
# Aufruf: python3 sz2.py <video.webm>  (≥ 25 s). v580: nach dem letzten Tipp 6 s warten (Ende mit Auffächern + Zählen ~5 s)
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
CLIP=sys.argv[1]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1500})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("n=>localStorage.setItem('deNames',JSON.stringify(n))",names())
        await pg.evaluate("()=>localStorage.setItem('hbw-szenario',JSON.stringify({clips:{'alt.mov':{fx:'cut',sw:1,ts:[1,2]}}}))")
        await pg.reload();await pg.wait_for_timeout(300);o=await pg.evaluate("()=>JSON.parse(localStorage.getItem('hbw-szenario'))");assert 'clips' not in o and 'alt.mov' in o['clips652'],o;await pg.evaluate("()=>showMainAppView('szenario')");await pg.wait_for_timeout(1000)
        await pg.set_input_files('#szenario-cFile',CLIP);await pg.wait_for_timeout(800)
        st=pg.locator('#szenarioView .hbw-stage')
        S="()=>{const v=document.querySelector('#szenarioView .hbw-clip'),l=document.querySelector('#szenarioView .hbw-layer');return {vid:!v.hidden&&!v.paused,t:+v.currentTime.toFixed(1),hide:l.classList.contains('hbw-hide'),ti:+getComputedStyle(document.querySelector('#szenarioView .sz-ti')).opacity,step:document.getElementById('szenario-stepInfo').textContent}}"
        n=await pg.evaluate("()=>document.getElementById('szenario-stepInfo').textContent");print(n)
        await pg.evaluate("()=>document.getElementById('szenario-cTap').click()")   # Mittippen starten
        await pg.wait_for_timeout(1000);await pg.evaluate("()=>document.getElementById('szenario-cTap').click()")   # 1. Tipp = Karte
        for i in range(18):
            await pg.wait_for_timeout(1100);await pg.evaluate("()=>document.getElementById('szenario-cTap').click()")
        await pg.wait_for_timeout(6000);print('nach Tippen:',await pg.inner_text('#szenario-cTap'))
        await pg.evaluate("()=>document.getElementById('szenario-cPlay').click()")   # ■ Fertig
        await pg.wait_for_timeout(500)
        print('Zeiten:',await pg.evaluate("()=>JSON.parse(localStorage.getItem('hbw-szenario')).clips"))
        await pg.evaluate("()=>document.getElementById('szenario-cPlay').click()")   # ▶ Probe
        await pg.wait_for_timeout(500);a=await pg.evaluate(S);print('Probe 0,5 s:',a);assert a['vid'] and not a['hide'] and a['ti']==1
        await st.screenshot(path=os.path.join(SHOTS,'sz2_0.png'))
        await pg.wait_for_timeout(4300);a=await pg.evaluate(S);print('Probe 4,8 s:',a);assert a['vid'] and a['ti']==0 and '/19' in a['step']
        await st.screenshot(path=os.path.join(SHOTS,'sz2_1.png'))
        await pg.wait_for_timeout(22000);a=await pg.evaluate(S);print('Probe 27 s:',a);assert 'Fertig' in a['step']
        await pg.wait_for_timeout(1500);await st.screenshot(path=os.path.join(SHOTS,'sz2_2.png'))
        print('Fehler:',e);assert not e;await b.close()
asyncio.run(main())
