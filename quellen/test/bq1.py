"""v612 ❓ Silhouetten-Kreis (Format-Abzeichen Art 3) + Frage ab Sekunde 0: Kreis mit verpixelter Silhouette + „?“ über dem Clip,
entpixelt bis zum Wechsel; beim Wechsel „🔥 Pokémon“ springt die erste Station aus dem Kreis und färbt sich ein.
Aufruf: python3 bq1.py <video.webm ≥ 10 s> [Wechsel-Sekunde]   (HB_BANGERS=<Bangers.ttf>)"""
import asyncio,sys,os,base64
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
VID=sys.argv[1];SW=float(sys.argv[2]) if len(sys.argv)>2 else 3.0
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport={'width':430,'height':1400})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        clips={os.path.basename(VID):{'fx':'mon','sw':SW,'out':None,'ts':[SW,SW+3,SW+6]}}
        await pg.evaluate("([n,c])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art',sOn:true,bd:1,bdA:2,hq:1,clips:c}))}",[names(),clips])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        FT=os.environ.get('HB_BANGERS')
        if FT:await pg.add_style_tag(content="@font-face{font-family:'Bangers';src:url(data:font/ttf;base64,"+base64.b64encode(open(FT,'rb').read()).decode()+")}")
        await pg.wait_for_function("()=>!document.getElementById('shiny-reset').disabled",timeout=120000);await pg.wait_for_timeout(800)
        await pg.set_input_files('#shiny-cFile',VID);await pg.wait_for_timeout(1500)
        F=[];st=await pg.query_selector('#shinyView .hbw-stage')
        ui=await pg.evaluate("()=>[document.querySelector('#shiny-bdA [data-x=\"2\"]').classList.contains('on'),document.getElementById('shiny-bdM').hidden,document.querySelector('#shinyView .cs-hqi span').textContent]")
        print('Auswahl Silhouette aktiv, Art-Knöpfe versteckt, Text:',ui)
        if not ui[0] or not ui[1]:F.append('Auswahl falsch')
        if ui[2]!='Braucht dieses Pokémon ein neues Shiny?':F.append('Standardtext')
        # Vorlauf
        await pg.click('#shiny-cPlay');await pg.wait_for_timeout(int(SW*1000)+2500);await pg.click('#shiny-reset');await pg.wait_for_timeout(1500)
        # Probe: Sichtbarkeit Kreis + Flug mitschreiben
        await pg.evaluate("""()=>{window.__q=[];const v=document.querySelector('#shinyView .hbw-clip'),q=document.querySelector('#shinyView .cs-bdq'),bd=document.querySelector('#shinyView .cs-badge');
          const f=()=>{const r=q.getBoundingClientRect();window.__q.push([+v.currentTime.toFixed(2),v.classList.contains('off'),bd.classList.contains('on')&&getComputedStyle(q).display!=='none'&&q.style.visibility!=='hidden',!!document.querySelector('#shinyView .cs-intro'),r.width]);if(window.__q.length<600)requestAnimationFrame(f);};requestAnimationFrame(f);}""")
        await pg.click('#shiny-cPlay');shots=[]
        for k in range(40):
            await pg.wait_for_timeout(120)
            fly=await pg.evaluate("()=>!!document.querySelector('#shinyView .cs-intro')")
            if fly and len(shots)<4:await st.screenshot(path=SHOTS+f'/bq_fly{len(shots)}.png');shots.append(k)
            if k*120>SW*1000+2500:break
        seq=await pg.evaluate("()=>window.__q")
        vis=[x for x in seq if x[2]];fl=[x for x in seq if x[3]]
        print('Kreis sichtbar von',vis[0][0] if vis else None,'bis',vis[-1][0] if vis else None,'| Flug Bilder',len(fl),'ab Clip',fl[0][0] if fl else None,'| Kreis während Flug sichtbar:',any(x[2] for x in fl),'| Breite',round(vis[0][4]) if vis else None,'| Flug-Screenshots',len(shots))
        if not vis or vis[0][0]>0.1:F.append('Kreis nicht ab Sekunde 0')
        if not fl:F.append('kein Pokémon-Flug')
        if any(x[2] for x in fl):F.append('Kreis bleibt während des Flugs')
        if seq[-1][2]:F.append('Kreis nach Wechsel noch da')
        await pg.click('#shiny-reset');await pg.wait_for_timeout(1500)
        # Standbilder (Großansicht): grob → fein
        await pg.click('#shiny-cRec');await pg.wait_for_timeout(1500)
        for k,t in enumerate([0.2,SW*0.5,SW*0.97]):
            await pg.evaluate(f"()=>{{document.querySelector('#shinyView .hbw-clip').currentTime={t}}}");await pg.wait_for_timeout(500);await st.screenshot(path=SHOTS+f'/bq_{k}.png')
        print('Fehler:',e);print('FEHLER' if F or e else 'OK',F)
asyncio.run(main())
