# v594/v595 (Regler Teilung): 🖼 Thumbnail – Station wählen, Kante nach Übergang (Liquid / Pixelwolke), Bild 1080×1920. Aufruf: python3 th1.py
import asyncio,sys,os,base64
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1400})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art',trans:'liquid'}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        FT=os.environ.get('HB_BANGERS')   # optional: Bangers.ttf lokal einbinden (Google Fonts ist im Test nicht erreichbar)
        if FT:await pg.add_style_tag(content="@font-face{font-family:'Bangers';src:url(data:font/ttf;base64,"+base64.b64encode(open(FT,'rb').read()).decode()+")}")
        for t in range(200):
            if 'Variante' in await pg.inner_text('#shiny-status'):break
            await pg.wait_for_timeout(250)
        opts=await pg.evaluate("()=>[...document.querySelectorAll('#shiny-thSt option')].map(o=>(o.selected?'*':'')+o.textContent)");print('Stationen:',opts)
        assert any(o.startswith('*Custom') for o in opts)
        async def make(label,trans,fn):
            await pg.evaluate("(t)=>document.querySelector('#shiny-trans [data-t=\"'+t+'\"]').click()",trans);await pg.wait_for_timeout(300)
            await pg.evaluate("(l)=>{const s=document.getElementById('shiny-thSt');s.value=[...s.options].find(o=>o.textContent===l).value;s.onchange();}",label)
            await pg.evaluate("()=>document.getElementById('shiny-thGo').click()")
            for t in range(200):
                await pg.wait_for_timeout(200);i=await pg.inner_text('#shiny-thInfo')
                if i.startswith('Fertig') or 'nicht' in i:break
            print(label,trans,'→',i)
            d=await pg.evaluate("async()=>{const r=await fetch(document.getElementById('shiny-thImg').src);const b=await r.blob();return await new Promise(res=>{const f=new FileReader();f.onload=()=>res(f.result);f.readAsDataURL(b);});}")
            open(os.path.join(SHOTS,fn),'wb').write(base64.b64decode(d.split(',')[1]))
            assert i.startswith('Fertig')
        await make('Custom · Artwork','liquid','th_art_liq.png')
        await make('Custom · 3D','cloud','th_3d_cloud.png')
        await make('Original','liquid','th_orig_liq.png')
        # v595: Teilung – Regler schieben, Vorschau folgt, Wert je Station gemerkt
        await make('Custom · Artwork','liquid','th_art_50.png')
        for v in (30,72):
            await pg.evaluate("(v)=>{const r=document.getElementById('shiny-thPos');r.value=v;r.oninput();}",v)
            for t in range(50):
                await pg.wait_for_timeout(200);i=await pg.inner_text('#shiny-thInfo')
                if f'Teilung {v} %' in i:break
            print('Regler',v,'→',i);assert f'Teilung {v} %' in i
            d=await pg.evaluate("async()=>{const r=await fetch(document.getElementById('shiny-thImg').src);const b=await r.blob();return await new Promise(res=>{const f=new FileReader();f.onload=()=>res(f.result);f.readAsDataURL(b);});}")
            open(os.path.join(SHOTS,f'th_art_{v}.png'),'wb').write(base64.b64decode(d.split(',')[1]))
        print('gespeichert:',await pg.evaluate("()=>JSON.parse(localStorage.getItem('hbw-shiny')).thPos"))
        await pg.evaluate("(l)=>{const s=document.getElementById('shiny-thSt');s.value=[...s.options].find(o=>o.textContent===l).value;s.onchange();}",'Custom · 3D')
        v3=await pg.evaluate("()=>document.getElementById('shiny-thPos').value");print('3D-Station Regler:',v3);assert v3=='50'
        await pg.evaluate("(l)=>{const s=document.getElementById('shiny-thSt');s.value=[...s.options].find(o=>o.textContent===l).value;s.onchange();}",'Custom · Artwork')
        va=await pg.evaluate("()=>document.getElementById('shiny-thPos').value");print('Artwork-Station Regler:',va);assert va=='72'
        # v643: TikTok-Format – Umschalten zeichnet sofort neu, gemerkt, zurück auf YouTube = Schrift oben gleich (die flüssige Kante hängt von der Uhr ab)
        G="async()=>{const r=await fetch(document.getElementById('shiny-thImg').src);const b=await r.blob();return await new Promise(res=>{const f=new FileReader();f.onload=()=>res(f.result);f.readAsDataURL(b);});}"
        top=lambda d:pg.evaluate("async(d)=>{const i=new Image();i.src=d;await i.decode();const c=document.createElement('canvas');c.width=1080;c.height=460;const x=c.getContext('2d');x.drawImage(i,0,0);return c.toDataURL();}",d)
        async def fmt(x):
            old=await pg.evaluate("()=>document.getElementById('shiny-thImg').src")
            await pg.evaluate("(x)=>document.querySelector('#shiny-thF [data-x=\"'+x+'\"]').click()",x)
            await pg.wait_for_function("(o)=>document.getElementById('shiny-thImg').src!==o",arg=old);return await pg.evaluate(G)
        yt=await pg.evaluate(G);tt=await fmt('tt');assert 'TikTok' in await pg.inner_text('#shiny-thInfo') and tt!=yt
        open(os.path.join(SHOTS,'th_tiktok.png'),'wb').write(base64.b64decode(tt.split(',')[1]))
        g=lambda:pg.evaluate("()=>JSON.parse(localStorage.getItem('hbw-shiny')).thF")
        assert await g()=='tt';await make('Custom · 3D','cloud','th_tiktok_cloud.png')
        await make('Custom · Artwork','liquid','th_tiktok2.png');y2=await fmt('yt');assert await top(y2)==await top(yt)!=await top(tt);assert await g() is None;print('TikTok ok')
        print('Fehler:',e);assert not e;await b.close()
asyncio.run(main())
