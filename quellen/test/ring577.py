# v577 Ringe Shorts: Kader startet leer, Mittelkreis/Ladebalken erst mit Pokémon/Ringen, eigene Short-Stichpunkte, Schatten am Zoom-Bild
import asyncio,sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
CLIP=sys.argv[1] if len(sys.argv)>1 else None
KADER=[{'id':i,'name':NAMES.get(i,'P%d'%i),'ring':k%4} for k,i in enumerate([1,4,6,7,25,94])]
KADER[4]['notes']=['Video-Punkt']
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport={'width':1024,'height':1366})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)));pg.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("([n,k])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('presets',JSON.stringify({Test:k}));localStorage.setItem('pring-format','shorts');localStorage.setItem('pring-load',JSON.stringify({on:true,mode:'team'}))}",[names(),KADER])
        await pg.reload();await pg.wait_for_timeout(300)
        await pg.evaluate("()=>showMainAppView('pokemonRinge')");await pg.wait_for_timeout(800)
        J=lambda s:pg.evaluate(s)
        if CLIP:await pg.set_input_files('#pringClipF',CLIP);await pg.wait_for_timeout(500)
        await J("()=>{const s=document.getElementById('pringPSel');s.value='Test';document.getElementById('pringPLoad').click()}");await pg.wait_for_timeout(1000)
        ST="()=>({vis:[...document.querySelectorAll('#pringScene canvas')].filter(x=>x.style.display!=='none').length,mid:getComputedStyle(document.getElementById('pringMid')).opacity,load:getComputedStyle(document.getElementById('pringLoad')).opacity})"
        a=await J(ST);print('nach Laden',a);assert a['vis']==0 and a['mid']=='0' and a['load']=='0',a
        await J("()=>document.getElementById('pringAllBack').click()");await pg.wait_for_timeout(1200)
        a=await J(ST);print('Alle in den Kreis',a);assert a['vis']==6 and a['mid']=='1' and a['load']=='0',a
        await J("()=>document.getElementById('pringAllOut').click()");await pg.wait_for_timeout(900)
        a=await J(ST);print('Alle raus',a);assert a['vis']==0 and a['mid']=='0',a
        await J("()=>document.getElementById('pringAllSeq').click()");await pg.wait_for_timeout(250)
        a=await J(ST);print('nacheinander (Anfang)',a);assert a['mid']!='0',a
        await pg.wait_for_timeout(4000)
        await J("()=>document.getElementById('pringRingPlus').click()");await pg.wait_for_timeout(1200)
        a=await J(ST);print('Ring 1',a);assert a['vis']==6 and a['load']=='1',a
        for i in range(3):await J("()=>document.getElementById('pringRingPlus').click()")
        await J("()=>document.getElementById('pringAllSend').click()");await pg.wait_for_timeout(1800)
        # Short-Stichpunkte für Pikachu
        card="[...document.querySelectorAll('#pringList .card')].find(c=>c.querySelector('.nhead b').textContent==='Pikachu')"
        await J("()=>{const c="+card+";c.querySelector('[data-a=ntog]').click()}")
        t=await J("()=>{const c="+card+";return [...c.querySelectorAll('.ntab button')].map(b=>b.textContent+(b.classList.contains('on')?'*':''))}");print('Reiter',t);assert t[1].startswith('▯ Short') and t[1].endswith('*'),t
        for txt in ['Short-Eins','Short-Zwei']:
            await J("()=>{const c="+card+";c.querySelector('.nadd').click()}")
            await pg.evaluate("(v)=>{const c="+card+";const i=[...c.querySelectorAll('.nrow input')].pop();i.value=v;i.oninput()}",txt)
        cnt=await J("()=>"+card+".querySelector('.ntog span').textContent");assert cnt=='2',cnt
        await J("()=>{document.getElementById('pringPName').value='Test';document.getElementById('pringPSave').click()}");print('Status',await J("()=>document.getElementById('pringStatus').textContent"))
        pr=json.loads(await J("()=>localStorage.getItem('presets')"))['Test'][4];print('Preset',pr);assert pr['notesS']==['Short-Eins','Short-Zwei'] and pr['notes']==['Video-Punkt'],pr
        await J("()=>"+card+".querySelector('[data-a=zoom]').click()")
        for k in range(60):
            if await J("()=>!document.getElementById('pringZoomEnd').hidden||!document.getElementById('pringZNext').hidden"):break
            await pg.wait_for_timeout(200)
        zt=await J("()=>document.getElementById('pringZText').textContent");print('Zoom-Text Short',zt);assert 'Short-Eins' in zt and 'Video' not in zt,zt
        await J("()=>{for(let i=0;i<3;i++)document.getElementById('pringZNext').click()}");await pg.wait_for_timeout(300)
        await J("()=>document.getElementById('pringZoomEnd').click()")
        if CLIP:
            f='(weg)'
            for k in range(60):
                f=await J("()=>{const z=document.querySelector('#pringScene .zoomart');return z?getComputedStyle(z).filter:'(weg)'}")
                if f!='(weg)':break
                await pg.wait_for_timeout(50)
            print('beim Rauszoomen',f);assert 'drop-shadow' in f,f
        await pg.wait_for_timeout(3500)
        # Video: Video-Stichpunkte, Kader wie bisher voll
        await J("()=>document.querySelector('#pringFmt [data-f=video]').click()");await pg.wait_for_timeout(500)
        await J("()=>{const s=document.getElementById('pringPSel');s.value='Test';document.getElementById('pringPLoad').click()}");await pg.wait_for_timeout(800)
        a=await J(ST);print('Video geladen',a);assert a['vis']==6 and a['mid']=='1' and a['load']=='1',a
        for i in range(4):await J("()=>document.getElementById('pringRingPlus').click()")
        await J("()=>document.getElementById('pringAllSend').click()");await pg.wait_for_timeout(1800)
        await J("()=>"+card+".querySelector('[data-a=zoom]').click()")
        for k in range(60):
            if await J("()=>!document.getElementById('pringZoomEnd').hidden||!document.getElementById('pringZNext').hidden"):break
            await pg.wait_for_timeout(200)
        zt=await J("()=>document.getElementById('pringZText').textContent");print('Zoom-Text Video',zt);assert 'Video-Punkt' in zt and 'Short' not in zt,zt
        assert not e,e;print('ok');await b.close()
asyncio.run(main())
