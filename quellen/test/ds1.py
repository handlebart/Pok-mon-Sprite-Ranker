"""v642 ◐ Direkt enthüllen / Direktstart: Original ploppt heraus, Tipp 2 wischt das Shiny, Tipp 3 das erste Custom herein (gleicher Platz), danach Liquid wie immer.
Geprüft: Schritte, Lage, Abzeichen aus, Frage ab Sekunde 0 (v652), Mini-Kreise erst mit dem ersten Custom, Clip-Lauf, Warnung bei anderer Quelle, Schalter aus = wie vorher, nach Neuladen gemerkt.
Aufruf: python3 ds1.py <video.webm ≥ 14 s> [cam 0|1] [sammeln 0|1] [liquid|cloud] [pal 0|1]"""
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
A=sys.argv[2:]+['']*4;VID=sys.argv[1];CAM=A[0]!='0';COL=A[1]!='0';TR=A[2] or 'liquid';PAL_=A[3]=='1'
IDLE="()=>!document.getElementById('shiny-reset').disabled"
RDY="()=>/^Bereit –/.test(document.getElementById('shiny-stepInfo').textContent)&&!document.getElementById('shiny-reset').disabled"
LAB="()=>document.querySelector('#shinyView .cs-lab').textContent"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport={'width':430,'height':1400})
        e=[];F=[];pg.on('pageerror',lambda x:e.append(str(x)));pg.on('console',lambda m:e.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else None)
        await setup(pg);await pg.goto('file://'+OUT)
        S={'id':6,'src':'art','dv613':1,'hq':1,'bd':1,'bdA':2,'palL':'arc','pal':PAL_,'trans':TR,'fxN':True,**({'cam':1} if CAM else {}),**({'col':1} if COL else {}),'clips':{os.path.basename(VID):{'fx':'mon','sw':1,'out':None,'ts':[1,2.6,4.2,6.5,9.5]+([] if COL else [12.5])}}}
        await pg.evaluate("([n,s])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify(s))}",[names(),S])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await pg.wait_for_function(RDY,timeout=180000)
        await pg.evaluate("()=>{const b=[...document.querySelectorAll('#shinyView button')].find(x=>x.textContent.includes('Bunt'));b&&b.click();}");await pg.wait_for_timeout(2000)
        st=pg.locator('#shinyView .hbw-stage');tag=f'ds_{int(CAM)}{int(COL)}_{TR}_{int(PAL_)}';info=lambda:pg.inner_text('#shiny-stepInfo')
        await pg.wait_for_function(RDY,timeout=90000);n0=await info();print('aus:',n0)
        # andere Quelle davor → Warnung
        await cmenu(pg,'Custom · Pixel','dr');h=await pg.inner_text('#shiny-cMenu');print(h.split('\n')[-1])
        if '⚠' not in h:F.append('Warnung fehlt')
        await cmenu(pg,'Custom · Pixel','dr');await cmenu(pg,'Custom · Pixel','x')
        await cmenu(pg,'Original','wp');await cmenu(pg,'Original','x');await cmenu(pg,'Custom · Artwork','dr');h=await pg.inner_text('#shiny-cMenu');print(h.split('\n')[-1])
        if 'Direktstart' not in h:F.append('Hinweis Direktstart fehlt')
        await pg.locator('#shiny-cards').screenshot(path=SHOTS+f'/{tag}_karten.png');await cmenu(pg,'Custom · Artwork','x')
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await pg.wait_for_function(RDY,timeout=180000)
        N=5 if COL else 6;i1=await info();print('an:',i1)
        if f'{N} Schritte' not in i1:F.append('Schrittzahl')
        labs=[]
        for i in range(N):
            await pg.evaluate("()=>document.getElementById('shiny-next').click()")
            if i in(1,2):await pg.wait_for_timeout(330);await st.screenshot(path=SHOTS+f'/{tag}_{i}m.png')
            await pg.wait_for_function(IDLE,timeout=60000);await pg.wait_for_timeout(900);labs.append(await pg.evaluate(LAB));await st.screenshot(path=SHOTS+f'/{tag}_{i}.png')
        print(labs,await info())
        if labs[0]!='Original' or 'Shiny' not in labs[1] or 'Artwork' not in labs[2] or 'Pixel' not in labs[3] or '3D' not in labs[4]:F.append('Reihenfolge')
        # Clip-Lauf
        await pg.click('#shiny-reset');await pg.wait_for_function(RDY,timeout=60000);await pg.set_input_files('#shiny-cFile',VID);await pg.wait_for_timeout(1500)
        w=[x for x in (await pg.inner_text('#shiny-cList')).split('\n') if '⚠' in x];print('Warnungen',w)
        await pg.evaluate("()=>document.getElementById('shiny-cPlay').click()")
        for t in(.6,1.25,1.5,2.4,3.1,4,4.75,6.2,8.9,12):
            await pg.wait_for_function("t=>document.querySelector('#shinyView .hbw-clip').currentTime>=t",arg=t,timeout=60000)
            q=await pg.evaluate("()=>({c:document.querySelector('#shinyView .hbw-clip').currentTime,q:document.querySelector('.cs-hq').classList.contains('on'),b:document.querySelector('.cs-badge').classList.contains('on'),l:document.querySelector('#shinyView .cs-lab').textContent})")
            await st.screenshot(path=SHOTS+f'/{tag}_clip{t}.png');print(t,q)
            if q['b']:F.append(f'{t}: Abzeichen sichtbar')
            sw=4.2 if CAM else 1   # c = echte Clip-Zeit (t kann unter Last überholt sein)
            if not sw-.05<q['c']<sw+.75 and q['q']!=(q['c']<sw):F.append(f'{t}: Frage {q["q"]}')   # v652: ab Sekunde 0; Im Bild bleiben → bis zum ersten Custom (4,2 s), sonst bis zum Wechsel (1 s)
        await pg.evaluate("()=>document.getElementById('shiny-cPlay').click()");await pg.wait_for_timeout(800);await pg.wait_for_function(IDLE,timeout=60000)
        for _ in range(20):   # Zurück wirkt nicht, solange der letzte Schritt noch läuft → nochmal tippen
            await pg.evaluate("()=>document.getElementById('shiny-reset').click()");await pg.wait_for_timeout(1500)
            if (await info()).startswith('Bereit'):break
        await pg.wait_for_function(RDY,timeout=60000);await pg.wait_for_timeout(500)
        # wieder aus = wie am Anfang
        await cmenu(pg,'Custom · Artwork','dr');await cmenu(pg,'Custom · Artwork','x');await cmenu(pg,'Original','wp');await cmenu(pg,'Original','x');await pg.wait_for_function(RDY,timeout=60000)
        if await info()!=n0:F.append('Schalter aus: '+await info())
        await pg.evaluate("()=>document.getElementById('shiny-cPlay').click()");await pg.wait_for_timeout(500)
        if not await pg.evaluate("()=>document.querySelector('.cs-hq').classList.contains('on')"):F.append('Frage fehlt ohne Direktstart')
        print('Fehler:',e,F);print('FEHLER' if e or F else 'OK');await b.close();sys.exit(1 if e or F else 0)
asyncio.run(main())
