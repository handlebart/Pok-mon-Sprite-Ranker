"""v615 Ringe: 🖼 Thumbnail im Kanal-Stil (Teamer mit gewählten Pokémon, übrige Felder „?“). Aufruf: python3 rth1.py  (HB_BANGERS für die Schrift)"""
import asyncio,sys,os,json,base64
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
KADER=[{'id':i,'name':NAMES.get(i,'P%d'%i),'ring':k%4} for k,i in enumerate([1,4,6,7,25,94,249])]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':1024,'height':1366})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)));pg.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
        await setup(pg)
        TY={1:['grass','poison'],4:['fire'],6:['fire','flying'],7:['water'],25:['electric'],94:['ghost','poison'],249:['psychic','flying']}
        async def route(r):
            i=int(r.request.url.rstrip('/').split('/')[-1]);await r.fulfill(status=200,content_type='application/json',body=json.dumps({"id":i,"types":[{"slot":k+1,"type":{"name":t}} for k,t in enumerate(TY.get(i,['normal']))]}))
        await pg.route('**/api/v2/pokemon/*',route)
        await pg.goto('file://'+OUT)
        FT=os.environ.get('HB_BANGERS')
        await pg.evaluate("([n,k])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('presets',JSON.stringify({Schwertkämpfer:k}));localStorage.setItem('pring-format','shorts');}",[names(),KADER])
        await pg.reload();await pg.wait_for_timeout(300)
        if FT:await pg.add_style_tag(content="@font-face{font-family:'Bangers';src:url(data:font/ttf;base64,"+base64.b64encode(open(FT,'rb').read()).decode()+")}")
        await pg.evaluate("()=>showMainAppView('pokemonRinge')");await pg.wait_for_timeout(800)
        J=lambda s:pg.evaluate(s)
        await J("()=>{const s=document.getElementById('pringPSel');s.value='Schwertkämpfer';document.getElementById('pringPLoad').click()}");await pg.wait_for_timeout(1000)
        ch=await J("()=>[...document.querySelectorAll('#pringThChips button')].map(b=>b.className)");print('Chips',ch);assert len(ch)==7 and ch[:2]==['on','on'] and ch[2]==''
        await J("()=>{const b=[...document.querySelectorAll('#pringThChips button')];b[0].click();b[4].click();b[2].click()}")   # Bisasam raus, Pikachu + Glurak dazu
        await J("()=>{const t=document.getElementById('pringThT');t.value='Nur legendäre Schwertkämpfer';t.oninput()}")
        await J("()=>document.getElementById('pringThGo').click()")
        for _ in range(60):
            if 'Fertig' in await J("()=>document.getElementById('pringThInfo').textContent"):break
            await pg.wait_for_timeout(250)
        info=await J("()=>document.getElementById('pringThInfo').textContent");print(info);assert '3/6' in info
        st=json.loads(await J("()=>localStorage.getItem('pring-thumb')"));print('gemerkt',st);assert st['Schwertkämpfer']['sel']==[4,25,6]
        async def save(fn):
            d=await J("async()=>{const r=await fetch(document.getElementById('pringThImg').src);const b=await r.blob();return await new Promise(res=>{const f=new FileReader();f.onload=()=>res(f.result);f.readAsDataURL(b);});}")
            open(fn,'wb').write(base64.b64decode(d.split(',')[1]));
        os.makedirs(SHOTS,exist_ok=True);await save(SHOTS+'/rth_shorts.png')
        sz=await J("()=>{const i=document.getElementById('pringThImg');return [i.naturalWidth,i.naturalHeight]}");print('Größe',sz);assert sz==[1080,1920]
        # v644 TikTok: Umschalten zeichnet neu, gemerkt; ein- und zweizeiliges Thema; zurück = pixelgleich
        G="async()=>{const b=await(await fetch(document.getElementById('pringThImg').src)).blob();const h=await crypto.subtle.digest('SHA-256',await b.arrayBuffer());return [...new Uint8Array(h)].join();}"
        async def fmt(x,w):
            await J("()=>document.querySelector('#pringThF [data-x=%s]').click()"%x)
            await pg.wait_for_function("(w)=>document.getElementById('pringThInfo').textContent.includes(w)",arg=w);await pg.wait_for_timeout(300)
        async def thema(t):
            old=await J("()=>document.getElementById('pringThImg').src")
            await pg.evaluate("(v)=>{const t=document.getElementById('pringThT');t.value=v;t.oninput()}",t)
            await pg.wait_for_function("(o)=>document.getElementById('pringThImg').src!==o",arg=old);await pg.wait_for_timeout(300)
        await pg.wait_for_timeout(900);yt=await J(G);await fmt('tt','TikTok');await save(SHOTS+'/rth_tt2.png');assert await J(G)!=yt
        assert await J("()=>localStorage.getItem('pring-thumb-f')")=='tt'
        await thema('Asterix');await save(SHOTS+'/rth_tt1.png')
        await J("()=>document.querySelector('#pringFmt [data-f=video]').click()");await pg.wait_for_timeout(500)
        assert await J("()=>document.getElementById('pringThImg').naturalHeight")==1920   # auch bei Bühne 16:9 hochkant
        await J("()=>document.querySelector('#pringFmt [data-f=shorts]').click()");await pg.wait_for_timeout(500)
        await thema('Nur legendäre Schwertkämpfer');await fmt('yt','Shorts');assert await J(G)==yt;print('TikTok ok')
        # neu laden: Auswahl bleibt
        await pg.reload();await pg.wait_for_timeout(300)
        if FT:await pg.add_style_tag(content="@font-face{font-family:'Bangers';src:url(data:font/ttf;base64,"+base64.b64encode(open(FT,'rb').read()).decode()+")}")
        await pg.evaluate("()=>showMainAppView('pokemonRinge')");await pg.wait_for_timeout(500)
        await J("()=>{const s=document.getElementById('pringPSel');s.value='Schwertkämpfer';document.getElementById('pringPLoad').click()}");await pg.wait_for_timeout(800)
        ch=await J("()=>[...document.querySelectorAll('#pringThChips button')].map(b=>b.textContent)");print('nach Neuladen',ch);assert ch[1]=='1' and ch[4]=='2' and ch[2]=='3'
        # Video-Format, heller Hintergrund
        await J("()=>document.querySelector('#pringFmt [data-f=video]').click()");await pg.wait_for_timeout(400)
        await J("()=>{const s=document.getElementById('pringThBg');s.value='l';s.onchange()}")
        await J("()=>document.getElementById('pringThGo').click()")
        for _ in range(60):
            if '16:9' in await J("()=>document.getElementById('pringThInfo').textContent"):break
            await pg.wait_for_timeout(250)
        sz=await J("()=>{const i=document.getElementById('pringThImg');return [i.naturalWidth,i.naturalHeight]}");print('Video',sz);assert sz==[1920,1080]
        await save(SHOTS+'/rth_video.png')
        print('Fehler',e);assert not e;await b.close();print('OK')
asyncio.run(main())
