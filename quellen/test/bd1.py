"""Format-Abzeichen über dem Clip (v598/v599): Titel + Kreis Original → Shiny → Custom, solange das Kamerabild zu sehen ist,
läuft einmal durch und ist zum Wechsel (getippte Zeit) bei Custom. Aufruf: python3 bd1.py <video.webm ≥ 30 s> [Wechsel-Sekunde]"""
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
VID=sys.argv[1];SW=float(sys.argv[2]) if len(sys.argv)>2 else 3.0
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport={'width':430,'height':1400})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        clips={os.path.basename(VID):{'fx':'cut','sw':SW,'out':None,'ts':[SW,SW+3,SW+6]}}
        await pg.evaluate("([n,c])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art',clips:c,dv613:1}))}",[names(),clips])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        await pg.wait_for_function("()=>!document.getElementById('shiny-reset').disabled",timeout=120000);await pg.wait_for_timeout(800)
        on=lambda:pg.evaluate("()=>document.querySelector('#shinyView .cs-badge').classList.contains('on')")
        await pg.set_input_files('#shiny-cFile',VID);await pg.wait_for_timeout(800)
        F=[]
        await pg.evaluate("()=>{const c=document.getElementById('shiny-bd');c.checked=true;c.onchange()}")
        if await on():F.append('Abzeichen vor dem Start')
        st=await pg.query_selector('#shinyView .hbw-stage')
        # Vorlauf: erster Durchlauf bereitet die Stationen vor (Chromium ohne GPU hängt dabei ~1,5 s, auch ohne Abzeichen)
        await pg.click('#shiny-cPlay');await pg.wait_for_timeout(int(SW*1000)+1500);await pg.click('#shiny-reset');await pg.wait_for_timeout(1500)
        for mode in ('sil','col'):
            await pg.click(f'#shiny-bdM [data-x="{mode}"]');await pg.wait_for_timeout(300)
            await pg.evaluate("()=>{window.__bd=[];const v=document.querySelector('#shinyView .hbw-clip'),f=()=>{window.__bd.push([+v.currentTime.toFixed(2),v.classList.contains('off'),document.querySelector('#shinyView .cs-badge').classList.contains('on'),document.querySelector('#shinyView .cs-bdl').textContent]);if(!v.classList.contains('off')||window.__bd.length<3)requestAnimationFrame(f);};requestAnimationFrame(f);}")
            await pg.click('#shiny-cPlay');await pg.wait_for_timeout(int(SW*1000)+1500)
            seq=await pg.evaluate("()=>window.__bd")
            labs=[x[3] for x in seq if x[2]];order=[l for i,l in enumerate(labs) if i==0 or l!=labs[i-1]]
            last=[x for x in seq if x[2]][-1]
            print(mode,'Folge:',order,'| zuletzt bei',last[0],'s:',last[3],'| aus bei',seq[-1][0])
            want=['ORIGINAL','SHINY','CUSTOM ?' if mode=='sil' else 'CUSTOM']
            if order!=want:F.append(f'{mode}: Folge {order}')
            cs=[x[0] for x in seq if x[2] and x[3]==want[2]]
            if not cs or cs[0]>SW-0.3:F.append(f'{mode}: Custom zu spät ({cs[:1]})')
            if seq[-1][2]:F.append(f'{mode}: Abzeichen nach Wechsel noch da')
            await pg.click('#shiny-reset');await pg.wait_for_timeout(1500)
        # Standbilder je Phase (Großansicht, Clip-Zeit von Hand gesetzt)
        await pg.click('#shiny-cRec');await pg.wait_for_timeout(1500)
        for k,t in enumerate([0.3,SW*0.45,SW*0.95]):
            await pg.evaluate(f"()=>{{document.querySelector('#shinyView .hbw-clip').currentTime={t}}}");await pg.wait_for_timeout(500);await st.screenshot(path=SHOTS+f'/bd_{k}.png')
        # Lage: links, geneigt, Titel deckungsgleich mit dem Bühnen-Titel
        tb=await pg.evaluate("()=>{const r=e=>e.getBoundingClientRect();const a=r(document.querySelector('#shinyView .cs-badge .cs-title .n')),b=r(document.querySelector('#shinyView .hbw-layer .cs-title .n')),s=r(document.querySelector('#shinyView .hbw-stage')),q=document.querySelector('#shinyView .cs-bdc'),c=r(q),cx=(c.left+c.right)/2,rr=q.offsetWidth/2;return [a.x-b.x,a.y-b.y,(cx-rr-s.left)/s.width,(cx+rr-s.left)/s.width,getComputedStyle(document.querySelector('#shinyView .cs-bdr')).transform]}")
        print('Titel-Versatz, Kreis links/rechts (Anteil Breite), Drehung:',tb)
        if await pg.evaluate("()=>getComputedStyle(document.querySelector('#shinyView .cs-badge .cs-title')).display!=='none'"):F.append('Überschrift über dem Clip sichtbar')
        if tb[2]<0.08 or tb[3]>0.3:F.append('Abzeichen reicht zu weit in die Mitte')
        # ✥ Anordnen: Standbild des Clips, ziehen, Größe, Fertig
        await pg.evaluate("()=>[...document.querySelectorAll('#shinyView .hbw-float button')].find(b=>!['play','stop'].includes(b.dataset.f)).click()");await pg.wait_for_timeout(800)
        await pg.click('#shiny-bdArr');await pg.wait_for_timeout(600)
        vv=await pg.evaluate("()=>{const v=document.querySelector('#shinyView .hbw-clip');return [v.hidden,v.classList.contains('off'),+v.currentTime.toFixed(2),document.querySelector('#shinyView .cs-badge').classList.contains('on')]}")
        print('Anordnen: Video versteckt/aus/Zeit, Abzeichen an:',vv)
        if vv[0] or vv[1] or not vv[3]:F.append('Anordnen zeigt kein Standbild mit Abzeichen')
        bb=await pg.eval_on_selector('#shinyView .cs-bdc','e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}')
        await pg.mouse.move(*bb);await pg.mouse.down();await pg.mouse.move(bb[0]+60,bb[1]+40,steps=6);await pg.mouse.up()
        bb2=await pg.eval_on_selector('#shinyView .cs-bdc','e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width]}')
        await pg.fill('#shiny-bdSz','140');await pg.dispatch_event('#shiny-bdSz','input')
        await st.screenshot(path=SHOTS+'/bd_arr.png')
        lay=await pg.evaluate("()=>JSON.parse(localStorage.getItem('hbw-shiny')).bdLay")
        print('Lage vorher/nachher:',bb,bb2,lay)
        if not lay or abs(lay['s']['s']-1.4)>0.01 or abs(bb2[0]-bb[0]-60)>3 or abs(bb2[1]-bb[1]-40)>3:F.append('Verschieben/Größe falsch')
        bb2=await pg.eval_on_selector('#shinyView .cs-bdc','e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width]}')
        await pg.click('#shiny-bdOk');await pg.wait_for_timeout(300)
        if not await pg.evaluate("()=>document.querySelector('#shinyView .hbw-clip').hidden") or await on():F.append('nach Fertig noch sichtbar')
        await pg.click('#shiny-cPlay');await pg.wait_for_timeout(700)
        bb3=await pg.eval_on_selector('#shinyView .cs-bdc','e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}')
        if abs(bb3[0]-bb2[0])>2 or abs(bb3[1]-bb2[1])>2:F.append('Probe nutzt die Lage nicht')
        print('Fehler:',F+e)
        await b.close()
asyncio.run(main())
