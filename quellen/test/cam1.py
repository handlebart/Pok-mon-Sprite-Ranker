"""v626 🎥 „Im Bild bleiben“: der Clip läuft nach dem Wechsel hinter den Stationen weiter (kleiner + tiefer, Überblick als Raster unter dem Gesicht).
Geprüft: Clip unter der Ebene sichtbar, läuft weiter, Ring in der sicheren Zone, kein Titel, Standbild am Clipende, Option aus = wie vorher.
Aufruf: python3 cam1.py <video.webm ~26 s> [pal 0|1] [mon|cut] [liquid|cloud] [sammeln 0|1]"""
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
VID=sys.argv[1];PAL_=len(sys.argv)>2 and sys.argv[2]=='1';FX=sys.argv[3] if len(sys.argv)>3 else 'mon';TR=sys.argv[4] if len(sys.argv)>4 else 'liquid';COL=len(sys.argv)>5 and sys.argv[5]=='1'
Q="""()=>{const v=document.querySelector('#shinyView .hbw-clip'),l=document.querySelector('#shinyView .hbw-layer'),st=document.querySelector('#shinyView .hbw-stage'),t=document.querySelector('#shinyView .hbw-layer>.cs-title'),c=getComputedStyle(v);
 return {t:+v.currentTime.toFixed(2),off:v.classList.contains('off'),hid:v.hidden,op:c.opacity,z:c.zIndex,lz:getComputedStyle(l).zIndex,bg:getComputedStyle(st.querySelector('.hbw-bgHost')).visibility,title:getComputedStyle(t).opacity,still:!!st.querySelector('.hbw-still'),lab:document.querySelector('#shinyView .cs-lab').textContent}}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport={'width':430,'height':900})
        e=[];F=[];pg.on('pageerror',lambda x:e.append(str(x)));pg.on('console',lambda m:e.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else None)
        await setup(pg);await pg.goto('file://'+OUT)
        ts=[4,8,12,16,20,24]
        await pg.evaluate("([n,c,pal,tr,col])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art',dv613:1,hq:1,bd:1,bdA:2,cam:1,pal:pal,palL:'arc',fxN:true,trans:tr,clips:c,...(col?{col:1}:{})}))}",[names(),{os.path.basename(VID):{'fx':FX,'sw':4,'out':None,'ts':ts}},PAL_,TR,COL])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        await pg.wait_for_function("()=>!document.getElementById('shiny-reset').disabled",timeout=180000);await pg.wait_for_timeout(800)
        await pg.evaluate("()=>{const b=[...document.querySelectorAll('#shinyView button')].find(x=>x.textContent.includes('Bunt'));b&&b.click();}");await pg.wait_for_timeout(2500)
        await pg.wait_for_function("()=>/^Bereit/.test(document.getElementById('shiny-stepInfo').textContent)&&!document.getElementById('shiny-reset').disabled",timeout=60000)   # erst wenn alle Bilder vorbereitet sind
        n=await pg.evaluate("()=>document.getElementById('shiny-stepInfo').textContent");print(n)
        await pg.set_input_files('#shiny-cFile',VID);await pg.wait_for_timeout(1500)
        st=pg.locator('#shinyView .hbw-stage');tag=f"cam_{FX}_{TR}_{int(PAL_)}{int(COL)}"
        # Einstellen ohne laufenden Clip: Standbild + erste Station
        await pg.evaluate("()=>{const r=document.getElementById('shiny-camY');r.value=62;r.dispatchEvent(new Event('input'));}");await pg.wait_for_timeout(2500)
        q=await pg.evaluate(Q);print('Einstellen',q);await st.screenshot(path=SHOTS+f'/{tag}_set.png')
        if q['hid'] or q['op']!='1' or q['z']!='0':F.append('Standbild beim Einstellen fehlt')
        await pg.click('#shiny-reset');await pg.wait_for_timeout(2500)
        q=await pg.evaluate(Q)
        if not q['hid']:F.append('Clip nach Zurücksetzen noch da')
        await pg.click('#shiny-cRec');await pg.wait_for_timeout(1200);await pg.click('#shinyView .hbw-float [data-f="play"]')
        last=0
        for k,t in enumerate([2,5,7.5,9.3,11,15,19,24.5,29]):
            await pg.wait_for_function("(t)=>{const v=document.querySelector('#shinyView .hbw-clip');return v.currentTime>=t||t>26&&document.querySelector('#shinyView .hbw-float [data-f=play]');}",arg=t,timeout=60000)
            if t>26:await pg.wait_for_timeout(1500)
            q=await pg.evaluate(Q);print(k,t,q);await st.screenshot(path=SHOTS+f'/{tag}_{k}.png')
            if t==2 and (q['off'] or q['z']!='30'):F.append('vor dem Wechsel falsch')
            if 5<t<26 and (not q['off'] or q['op']!='1' or q['z']!='0' or q['lz']!='1' or q['title']!='0' or q['bg']!='hidden'):F.append(f'{t}: Clip nicht unter der Bühne')
            if t>26 and not q['still']:F.append('kein Standbild am Ende')
        # erneuter Start: Standbild weg, Kamera oben
        await pg.click('#shinyView .hbw-float [data-f="play"]');await pg.wait_for_timeout(700);q=await pg.evaluate(Q);print('neu',q)
        if q['still'] or q['off']:F.append('Neustart falsch')
        await pg.click('#shinyView .hbw-float [data-f="x"]');await pg.wait_for_timeout(1500)
        # Option aus: wie vorher
        await pg.wait_for_function("()=>!document.getElementById('shiny-next').disabled",timeout=60000)
        await pg.evaluate("()=>document.getElementById('shiny-cam').click()");await pg.wait_for_timeout(3000);await pg.evaluate("()=>document.getElementById('shiny-next').click()");await pg.wait_for_timeout(2500)
        q=await pg.evaluate(Q);print('aus',q);await st.screenshot(path=SHOTS+f'/{tag}_off.png')
        if not q['hid'] or q['title']!='1' or q['lz']!='auto' or q['bg']!='visible':F.append('Option aus: nicht wie vorher')
        print('Fehler:',e,F);print('FEHLER' if e or F else 'OK');await b.close();sys.exit(1 if e or F else 0)
asyncio.run(main())
