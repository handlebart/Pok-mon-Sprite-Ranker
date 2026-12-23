"""v627 🫧 Überblick „sammelt sich“: „?“-Kreise ab der ersten Station, Klecks je Custom-Station → Mini-Bild, letzte Station + Nummern von selbst, kein Schritt „Überblick“.
Aufruf: python3 col1.py [cam 0|1] [liquid|cloud] [video 0|1] [pal 0|1]"""
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
A=sys.argv[1:]+['']*4;CAM=A[0]=='1';TR=A[1] or 'liquid';VI=A[2]=='1';PL=A[3]=='1'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1400})
        e=[];F=[];pg.on('pageerror',lambda x:e.append(str(x)));pg.on('console',lambda m:e.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else None)
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("([n,o])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify(Object.assign({id:6,src:'art',dv613:1,palL:'arc'},o)))}",[names(),{**({'cam':1} if CAM else {}),'trans':TR,'fmt':'video' if VI else 'shorts','pal':PL}])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        await pg.wait_for_function("()=>!document.getElementById('shiny-next').disabled",timeout=180000);await pg.wait_for_timeout(500)
        await pg.evaluate("()=>{const b=[...document.querySelectorAll('#shinyView button')].find(x=>x.textContent.includes('Bunt'));b&&b.click();}");await pg.wait_for_timeout(2000)
        await pg.evaluate("()=>document.querySelector('#shiny-col [data-c=\"1\"]').click()");await pg.wait_for_timeout(500)
        idle="()=>!document.getElementById('shiny-reset').disabled";await pg.wait_for_function(idle,timeout=120000)
        info=await pg.inner_text('#shiny-stepInfo');print(info)
        if '5 Schritte' not in info:F.append('Schrittzahl (5 ohne Überblick erwartet)')
        st=pg.locator('#shinyView .hbw-stage');tag=f'col_{int(CAM)}_{TR}_{int(VI)}_{int(PL)}'
        for i in range(5):
            await pg.evaluate("()=>document.getElementById('shiny-next').click()")
            if i==3:await pg.wait_for_timeout(300);await st.screenshot(path=SHOTS+f'/{tag}_{i}a.png');await pg.wait_for_timeout(250);await st.screenshot(path=SHOTS+f'/{tag}_{i}b.png')
            await pg.wait_for_function(idle,timeout=60000);await pg.wait_for_timeout(700);await st.screenshot(path=SHOTS+f'/{tag}_{i}z.png')
        info=await pg.inner_text('#shiny-stepInfo');print(info)
        if 'Fertig (5/5)' not in info:F.append('nicht fertig')
        # Anordnen: ziehen, gespeichert, Standard
        await pg.evaluate("()=>document.getElementById('shiny-colArr').click()");await pg.wait_for_timeout(400);r=await st.bounding_box()
        await pg.mouse.move(r['x']+50,r['y']+100);await pg.mouse.down();await pg.mouse.move(r['x']+50+r['width']*.1,r['y']+100+r['height']*.05,steps=4);await pg.mouse.up()
        L=await pg.evaluate("()=>JSON.parse(localStorage.getItem('hbw-shiny')).colLay");print('Lage',L);v=list((L or {}).values())
        if not v or abs(v[0]['x']-10)>.6 or abs(v[0]['y']-5)>.6:F.append('Ziehen')
        await pg.evaluate("()=>document.getElementById('shiny-colR').click()")
        if await pg.evaluate("()=>JSON.parse(localStorage.getItem('hbw-shiny')).colLay"):F.append('Standard')
        await pg.evaluate("()=>document.getElementById('shiny-colOk').click()")
        # zurück auf „Am Ende“
        await pg.evaluate("()=>document.querySelector('#shiny-col [data-c=\"0\"]').click()");await pg.wait_for_timeout(500);await pg.wait_for_function(idle,timeout=120000);info=await pg.inner_text('#shiny-stepInfo');print(info)
        if '6 Schritte' not in info:F.append('Am Ende: 6 Schritte erwartet')
        await pg.evaluate("()=>{const h=document.getElementById('shiny-hq');if(!h.checked)h.click();h.click();}")
        K="()=>{const s=JSON.parse(localStorage.getItem('hbw-shiny'));return [s.col,s.hq,Object.keys(s.per||{}).length]}";k0=await pg.evaluate(K);await pg.reload();await pg.wait_for_timeout(1500);k=await pg.evaluate(K);print('nach Neuladen (col, hq, Presets):',k0,k)
        if k[0] or k[1] or k[2]<1:F.append('Ausgeschaltetes kommt nach dem Neuladen zurück')
        print('Fehler:',e,F);print('FEHLER' if e or F else 'OK');await b.close();sys.exit(1 if e or F else 0)
asyncio.run(main())
