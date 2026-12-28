"""🫧 Überblick „sammelt sich“ (v627–v629): „?“-Kreise ab der ersten Station, jeder füllt sich gleichzeitig mit seiner Custom-Station (animiertes Mini-Bild); Nummern stehen seit v641 von Anfang an an den Kreisen, kein eigener Schritt mehr.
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
        if '5 Schritte' not in info:F.append('Schrittzahl (5 Stationen erwartet)')
        st=pg.locator('#shinyView .hbw-stage');tag=f'col_{int(CAM)}_{TR}_{int(VI)}_{int(PL)}'
        for i in range(5):
            await pg.evaluate("()=>document.getElementById('shiny-next').click()")
            if i==2:await pg.wait_for_timeout(300);await st.screenshot(path=SHOTS+f'/{tag}_{i}a.png');await pg.wait_for_timeout(250);await st.screenshot(path=SHOTS+f'/{tag}_{i}b.png')
            await pg.wait_for_function(idle,timeout=60000);await pg.wait_for_timeout(700);await st.screenshot(path=SHOTS+f'/{tag}_{i}z.png')
        info=await pg.inner_text('#shiny-stepInfo');print(info)
        if 'Fertig (5/5)' not in info:F.append('nicht fertig')
        # Mini-Bilder laufen weiter (Pixel + 3D animiert, Artwork steht): Ausschnitte über 1,5 s vergleichen
        G="()=>{const c=[...document.querySelectorAll('#shinyView canvas')].filter(c=>c.width===Math.round(document.querySelector('#shinyView .hbw-stage').clientWidth*Math.min(devicePixelRatio,2))&&getComputedStyle(c).display!=='none'&&c.closest('.hbw-layer')).pop(),x=c.getContext('2d'),W=c.width,H=c.height,B=%s;return B.map(([a,b,d])=>{const q=x.getImageData(a*W-d*W/2,b*H-d*W/2,d*W,d*W).data;let h=0;for(let i=0;i<q.length;i+=4)h=(h*31+q[i]+q[i+1]*3+q[i+2]*7)|0;return h;});}"
        if not VI:
            B='[-1,0,1].map(i=>[%s,%s,%s])'%(('0.5+i*0.268','0.15+0.1*W/H','0.11') if CAM else ('0.46+i*0.1425','0.2','0.07'));hs=[]
            for _ in range(6):hs.append(await pg.evaluate(G%B));await pg.wait_for_timeout(250)
            mv=[len({h[i] for h in hs}) for i in range(3)];print('Bilder je Kreis (Artwork, Pixel, 3D):',mv)
            if mv[0]!=1 or mv[1]<2 or mv[2]<2:F.append('Animation in den Kreisen')
        # Anordnen: ziehen, gespeichert, Standard
        await pg.evaluate("()=>document.getElementById('shiny-colArr').click()");await pg.wait_for_timeout(400);r=await st.bounding_box()
        await pg.mouse.move(r['x']+50,r['y']+100);await pg.mouse.down();await pg.mouse.move(r['x']+50+r['width']*.1,r['y']+100+r['height']*.05,steps=4);await pg.mouse.up()
        L=await pg.evaluate("()=>JSON.parse(localStorage.getItem('hbw-shiny')).colLay");print('Lage',L);v=list((L or {}).values())
        if not v or abs(v[0]['x']-10)>.6 or abs(v[0]['y']-5)>.6:F.append('Ziehen')
        await pg.evaluate("()=>document.getElementById('shiny-colR').click()")
        if await pg.evaluate("()=>JSON.parse(localStorage.getItem('hbw-shiny')).colLay"):F.append('Standard')
        await pg.evaluate("()=>document.getElementById('shiny-colOk').click()")
        # Waagerecht/Senkrecht nur bei „Im Bild bleiben“, eigene Lage je Richtung
        h=await pg.evaluate("()=>document.getElementById('shiny-colV').hidden")
        if h!=(not CAM or VI):F.append('Knopf Waagerecht/Senkrecht')
        if CAM and not VI:
            await pg.evaluate("()=>document.querySelector('#shiny-colV [data-v=\"1\"]').click()");await pg.wait_for_timeout(400);await st.screenshot(path=SHOTS+f'/{tag}_senk.png')
            if await pg.evaluate("()=>JSON.parse(localStorage.getItem('hbw-shiny')).colV")!=1:F.append('Senkrecht')
            await pg.evaluate("()=>document.querySelector('#shiny-colV [data-v=\"0\"]').click()")
            if await pg.evaluate("()=>JSON.parse(localStorage.getItem('hbw-shiny')).colV"):F.append('Waagerecht')
        # zurück auf „Am Ende“
        await pg.evaluate("()=>document.querySelector('#shiny-col [data-c=\"0\"]').click()");await pg.wait_for_timeout(500);await pg.wait_for_function(idle,timeout=120000);info=await pg.inner_text('#shiny-stepInfo');print(info)
        if '6 Schritte' not in info:F.append('Am Ende: 6 Schritte erwartet')
        await pg.evaluate("()=>{const h=document.getElementById('shiny-hq');if(!h.checked)h.click();h.click();}")
        K="()=>{const s=JSON.parse(localStorage.getItem('hbw-shiny'));return [s.col,s.hq,Object.keys(s.per||{}).length]}";k0=await pg.evaluate(K);await pg.reload();await pg.wait_for_timeout(1500);k=await pg.evaluate(K);print('nach Neuladen (col, hq, Presets):',k0,k)
        if k[0] or k[1] or k[2]<1:F.append('Ausgeschaltetes kommt nach dem Neuladen zurück')
        print('Fehler:',e,F);print('FEHLER' if e or F else 'OK');await b.close();sys.exit(1 if e or F else 0)
asyncio.run(main())
