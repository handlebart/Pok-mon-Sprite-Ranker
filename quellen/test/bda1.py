"""v604 💧 Liquid-Bogen (Format-Abzeichen, Art „Liquid-Bogen“): Liquid kommt von links, Original → Shiny → Custom-Silhouette im Bogen
über dem Kopf, nur eine Station sichtbar, zum Wechsel fertig. Aufruf: python3 bda1.py <video.webm ≥ 30 s> [Wechsel-Sekunde]"""
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
VID=sys.argv[1];SW=float(sys.argv[2]) if len(sys.argv)>2 else 5.0
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport={'width':430,'height':1400})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        clips={os.path.basename(VID):{'fx':'cut','sw':SW,'out':None,'ts':[SW,SW+3,SW+6]}}
        await pg.evaluate("([n,c])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:68,src:'art',clips:c}))}",[names(),clips])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        await pg.wait_for_function("()=>!document.getElementById('shiny-reset').disabled",timeout=120000);await pg.wait_for_timeout(800)
        await pg.set_input_files('#shiny-cFile',VID);await pg.wait_for_timeout(800)
        F=[]
        await pg.evaluate("()=>{const c=document.getElementById('shiny-bd');c.checked=true;c.onchange()}")
        await pg.click('#shiny-bdA [data-x="1"]');await pg.wait_for_timeout(2500)
        if not await pg.evaluate("()=>document.querySelector('#shinyView .cs-badge').classList.contains('arc')"):F.append('Klasse arc fehlt')
        st=await pg.query_selector('#shinyView .hbw-stage')
        await pg.click('#shiny-cRec');await pg.wait_for_timeout(1500)
        # Takt prüfen: welche Phase wann (Pixel der Zeichenfläche in drei Bereichen links/oben/rechts)
        probe="""()=>{const c0=document.querySelector('#shinyView .cs-bda-cv'),st=document.querySelector('#shinyView .hbw-stage'),W=st.offsetWidth,H=st.offsetHeight,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
          x.drawImage(c0,0,parseFloat(c0.style.top)||0,W,c0.offsetHeight);const f=(x0,y0,w,h)=>{const d=x.getImageData(x0*W,y0*H,w*W,h*H).data;let n=0;for(let i=3;i<d.length;i+=16)if(d[i]>100)n++;return n;};
          return [f(0,0.18,0.34,0.2),f(0.34,0.06,0.32,0.2),f(0.66,0.18,0.34,0.2)]}"""
        for k,t in enumerate([0.05,0.3,0.6,1.2,1.9,2.4,3.2,3.9,4.6,SW-0.05]):
            await pg.evaluate(f"()=>{{document.querySelector('#shinyView .hbw-clip').currentTime={t}}}");await pg.wait_for_timeout(350)
            r=await pg.evaluate(probe);print(f't={t:4.2f} links/oben/rechts',r)
            await st.screenshot(path=SHOTS+f'/bda_{k}.png')
            if t>=SW-0.1 and not(r[2]>20 and r[0]<5 and r[1]<5):F.append(f'zum Wechsel nicht nur Custom: {r}')
        await pg.evaluate("()=>[...document.querySelectorAll('#shinyView .hbw-float button')].find(b=>!['play','stop'].includes(b.dataset.f)).click()");await pg.wait_for_timeout(800)
        await pg.click('#shiny-bdArr');await pg.wait_for_timeout(600)
        r=await pg.evaluate(probe);print('Anordnen',r)
        if min(r)<20:F.append('Anordnen zeigt nicht alle drei')
        bb=await pg.eval_on_selector('#shinyView .cs-bda','e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width]}')
        await pg.mouse.move(bb[0],bb[1]);await pg.mouse.down();await pg.mouse.move(bb[0]+30,bb[1]+50,steps=6);await pg.mouse.up()
        # v606: ganz nach oben ziehen – Zeichenfläche darf nicht gestreckt werden (Stil-Höhe = Pixelhöhe / dpr)
        st2=await pg.eval_on_selector('#shinyView .cs-bda','e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}')
        for dy in (-60,-120,-200,-120):
            await pg.mouse.move(*st2);await pg.mouse.down();await pg.mouse.move(st2[0],st2[1]+dy,steps=5);await pg.mouse.up();await pg.wait_for_timeout(150)
            q=await pg.evaluate("()=>{const c=document.querySelector('#shinyView .cs-bda-cv');return [c.height,c.offsetHeight,c.width,c.offsetWidth]}")
            if abs(q[0]/q[1]-q[2]/q[3])>0.02:F.append(f'Fläche gestreckt bei {dy}: {q}')
            st2=await pg.eval_on_selector('#shinyView .cs-bda','e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}')
        await pg.click('#shiny-bdRst');await pg.wait_for_timeout(200)
        bb=await pg.eval_on_selector('#shinyView .cs-bda','e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width]}')
        await pg.mouse.move(bb[0],bb[1]);await pg.mouse.down();await pg.mouse.move(bb[0]+30,bb[1]+50,steps=6);await pg.mouse.up()
        await pg.fill('#shiny-bdSz','80');await pg.dispatch_event('#shiny-bdSz','input');await pg.wait_for_timeout(300)
        await st.screenshot(path=SHOTS+'/bda_arr.png')
        lay=await pg.evaluate("()=>JSON.parse(localStorage.getItem('hbw-shiny')).bdLay");print('Lage',lay)
        if not lay or 'as' not in lay or abs(lay['as']['s']-0.8)>0.01:F.append('Lage nicht gespeichert')
        await pg.click('#shiny-bdOk');await pg.wait_for_timeout(300)
        # Probe: läuft flüssig? Bilder pro Sekunde der Zeichenschleife
        await pg.click('#shiny-cPlay');await pg.evaluate("()=>{window.__n=0;const f=()=>{window.__n++;if(window.__n<100000)requestAnimationFrame(f)};requestAnimationFrame(f)}")
        await pg.wait_for_timeout(int(SW*1000)+800)
        on=await pg.evaluate("()=>document.querySelector('#shinyView .cs-badge').classList.contains('on')")
        if on:F.append('nach Wechsel noch sichtbar')
        print('Fehler:',F+e)
        await b.close()
asyncio.run(main())
