"""v611 ❓ Frage ab Sekunde 0 über dem Kamera-Clip: ploppt bei Clip-Zeit 0 auf (Wusch), verschwindet mit dem Wechsel, Text je Short, Höhe.
Aufruf: python3 hq1.py <video.webm ≥ 10 s> [Wechsel-Sekunde]   (HB_BANGERS=<Bangers.ttf> bindet die Schrift lokal ein)"""
import asyncio,sys,os,base64
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
VID=sys.argv[1];SW=float(sys.argv[2]) if len(sys.argv)>2 else 3.0
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport={'width':430,'height':1400})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        # Wusch zählen: Rausch-Quellen (createBufferSource) mit Zeit
        await pg.add_init_script("(()=>{const o=AudioContext.prototype.createBufferSource;AudioContext.prototype.createBufferSource=function(){(window.__nz=window.__nz||[]).push(performance.now());return o.call(this);};})()")
        await setup(pg);await pg.goto('file://'+OUT)
        clips={os.path.basename(VID):{'fx':'cut','sw':SW,'out':None,'ts':[SW,SW+3,SW+6]}}
        await pg.evaluate("([n,c])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art',sOn:true,clips:c}))}",[names(),clips])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        FT=os.environ.get('HB_BANGERS')
        if FT:await pg.add_style_tag(content="@font-face{font-family:'Bangers';src:url(data:font/ttf;base64,"+base64.b64encode(open(FT,'rb').read()).decode()+")}")
        await pg.wait_for_function("()=>!document.getElementById('shiny-reset').disabled",timeout=120000);await pg.wait_for_timeout(800)
        F=[];on=lambda:pg.evaluate("()=>document.querySelector('#shinyView .cs-hq').classList.contains('on')")
        await pg.set_input_files('#shiny-cFile',VID);await pg.wait_for_timeout(800)
        if await on():F.append('Frage ohne Schalter sichtbar')
        await pg.evaluate("()=>{const c=document.getElementById('shiny-hq');c.checked=true;c.onchange()}");await pg.wait_for_timeout(300)
        txt=await pg.inner_text('#shinyView .cs-hqi span');print('Standardtext:',txt)
        if txt.upper()!='BRAUCHT DIESES POKÉMON EIN NEUES SHINY?':F.append('Standardtext')
        if not await on():F.append('keine Vorschau beim Einschalten')
        await pg.wait_for_timeout(2300)
        if await on():F.append('Vorschau bleibt stehen')
        st=await pg.query_selector('#shinyView .hbw-stage')
        # Vorlauf (Chromium ohne GPU hängt beim ersten Durchlauf)
        await pg.click('#shiny-cPlay');await pg.wait_for_timeout(int(SW*1000)+1500);await pg.click('#shiny-reset');await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{window.__nz=[];window.__hq=[];const v=document.querySelector('#shinyView .hbw-clip'),i=document.querySelector('#shinyView .cs-hqi'),f=()=>{window.__hq.push([+v.currentTime.toFixed(2),v.classList.contains('off'),document.querySelector('#shinyView .cs-hq').classList.contains('on'),+getComputedStyle(i).opacity,performance.now()]);if(!v.classList.contains('off')||window.__hq.length<3)requestAnimationFrame(f);};requestAnimationFrame(f);}")
        await pg.click('#shiny-cPlay');await pg.wait_for_timeout(int(SW*1000)+1200)
        seq=await pg.evaluate("()=>window.__hq");nz=await pg.evaluate("()=>window.__nz")
        t0=next(x[4] for x in seq if x[0]>0)
        snd=[round((t-t0)/1000,2) for t in nz]
        vis=[x for x in seq if x[2]]
        full=next((x[0] for x in vis if x[3]>0.99 and x[0]>0),None)
        print('erste Clip-Zeit sichtbar:',vis[0][0] if vis else None,'| voll ab',full,'s | Rausch-Quellen (s ab Start):',snd[:6],'| am Ende sichtbar:',seq[-1][2],'bei',seq[-1][0])
        if not vis or vis[0][0]>0.1:F.append('nicht ab Sekunde 0 da')
        if full is None or full>0.7:F.append(f'zu spät voll sichtbar ({full})')
        if len([s for s in snd if -0.2<s<0.5])<3:F.append('kein Wusch beim Start')
        if seq[-1][2]:F.append('Frage nach Wechsel noch da')
        await pg.click('#shiny-reset');await pg.wait_for_timeout(1500)
        # zweiter Start: wieder Wusch
        await pg.evaluate("()=>{window.__nz=[]}");await pg.click('#shiny-cPlay');await pg.wait_for_timeout(700)
        n2=await pg.evaluate("()=>window.__nz.length");print('Rausch-Quellen 2. Start:',n2)
        if n2<3:F.append('kein Wusch beim 2. Start')
        await pg.click('#shiny-reset');await pg.wait_for_timeout(1500)
        # eigener Text + Höhe, Standbilder in der Großansicht
        await pg.fill('#shiny-hqT','Ist das das beste Shiny?');await pg.dispatch_event('#shiny-hqT','input')
        await pg.click('#shiny-cRec');await pg.wait_for_timeout(1500)
        for k,t in enumerate([0.15,0.3,1.0]):
            await pg.evaluate(f"()=>{{document.querySelector('#shinyView .hbw-clip').currentTime={t}}}");await pg.wait_for_timeout(400);await st.screenshot(path=SHOTS+f'/hq_{k}.png')
        y1=await pg.eval_on_selector('#shinyView .cs-hqi','e=>e.getBoundingClientRect().top')
        await pg.evaluate("()=>{const r=document.getElementById('shiny-hqY');r.value=40;r.oninput()}");await pg.wait_for_timeout(300)
        y2=await pg.eval_on_selector('#shinyView .cs-hqi','e=>e.getBoundingClientRect().top');await st.screenshot(path=SHOTS+'/hq_y40.png')
        sv=await pg.evaluate("()=>{const s=JSON.parse(localStorage.getItem('hbw-shiny'));return [s.hq,s.hqT,s.hqY]}");print('gespeichert:',sv,'| Höhe',round(y1),'→',round(y2))
        if y2<=y1+50:F.append('Höhe wirkt nicht')
        if not sv[1] or sv[1].get('6')!='Ist das das beste Shiny?':F.append('Text nicht je Short gespeichert')
        if (await pg.inner_text('#shinyView .cs-hqi span')).upper()!='IST DAS DAS BESTE SHINY?':F.append('eigener Text nicht angezeigt')
        w=await pg.evaluate("()=>{const r=document.querySelector('#shinyView .cs-hqi').getBoundingClientRect(),s=document.querySelector('#shinyView .hbw-stage').getBoundingClientRect();return [(r.left-s.left)/s.width,(r.right-s.left)/s.width]}")
        print('Breite (Anteil):',[round(x,3) for x in w])
        if w[0]<0.05 or w[1]>0.95:F.append('Frage ragt aus dem Seitenrand')
        print('Fehler:',e);print('FEHLER' if F or e else 'OK',F)
asyncio.run(main())
