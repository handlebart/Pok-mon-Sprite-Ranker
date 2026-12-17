"""Format-Abzeichen über dem Clip (v598): Titel + Kreis Original → Shiny → Custom, solange das Kamerabild zu sehen ist.
Aufruf: python3 bd1.py <video.webm>"""
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
VID=sys.argv[1]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport={'width':430,'height':1400})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art'}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        await pg.wait_for_function("()=>!document.getElementById('shiny-reset').disabled",timeout=120000);await pg.wait_for_timeout(800)
        on=lambda:pg.evaluate("()=>document.querySelector('#shinyView .cs-badge').classList.contains('on')")
        await pg.set_input_files('#shiny-cFile',VID);await pg.wait_for_timeout(800)
        F=[]
        if await on():F.append('Abzeichen an, obwohl Schalter aus')
        await pg.evaluate("()=>{const g=document.getElementById('shiny-bd').closest('.grp');if(g&&g.classList.contains('fold'))g.querySelector('h3,.gh,summary,*').click()}")
        await pg.evaluate("()=>{const c=document.getElementById('shiny-bd');c.checked=true;c.onchange()}")
        if await on():F.append('Abzeichen vor dem Start')
        await pg.click('#shiny-cTap');await pg.wait_for_timeout(2500)
        if not await on():F.append('Abzeichen fehlt bei Kamerabild')
        st=await pg.query_selector('#shinyView .hbw-stage')
        labs=[]
        for k in range(6):
            labs.append(await pg.inner_text('#shinyView .cs-bdl'));await st.screenshot(path=SHOTS+f'/bd_sil_{k}.png');await pg.wait_for_timeout(650)
        print('Beschriftungen (Silhouette):',labs)
        if not {'ORIGINAL','SHINY','CUSTOM ?'}<=set(labs):F.append('nicht alle drei Phasen')
        await pg.click('#shiny-bdM [data-x="col"]');await pg.wait_for_timeout(500)
        if await on():pass
        await pg.wait_for_timeout(1500);labs=[]
        for k in range(6):
            labs.append(await pg.inner_text('#shinyView .cs-bdl'));await st.screenshot(path=SHOTS+f'/bd_col_{k}.png');await pg.wait_for_timeout(650)
        print('Beschriftungen (Farbe):',labs)
        if 'CUSTOM' not in labs:F.append('Custom-Farbe fehlt')
        # Wechsel per Mittippen (Schnitt): Abzeichen weg, Bühnen-Titel an gleicher Stelle
        tb=await pg.evaluate("()=>{const r=e=>e.getBoundingClientRect();const a=r(document.querySelector('#shinyView .cs-badge .cs-title .n')),b=r(document.querySelector('#shinyView .hbw-layer .cs-title .n'));return [a.x,a.y,a.width,b.x,b.y,b.width]}")
        print('Titel Abzeichen/Bühne:',tb)
        if max(abs(tb[i]-tb[i+3]) for i in range(3))>0.5:F.append('Titel nicht deckungsgleich')
        print('Knopf:',await pg.inner_text('#shiny-cTap'),await pg.evaluate("()=>document.querySelector('#shinyView .hbw-clip').currentTime"))
        await pg.click('#shiny-cTap');seq=[]
        for k in range(30):
            seq.append(await pg.evaluate("()=>[document.querySelector('#shinyView .hbw-clip').classList.contains('off'),document.querySelector('#shinyView .cs-badge').classList.contains('on')]"));await pg.wait_for_timeout(100)
        print('[Kamera aus, Abzeichen an] je 0,1 s:',seq)
        if any(a==b for a,b in seq):F.append('Abzeichen nicht genau mit dem Kamerabild')
        if await on():F.append('Abzeichen nach Wechsel noch da')
        await st.screenshot(path=SHOTS+'/bd_after.png')
        print('Fehler:',F+e)
        await b.close()
asyncio.run(main())
