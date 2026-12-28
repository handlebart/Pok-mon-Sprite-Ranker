"""v645 Angeklagt: Thumbnail im TikTok-Format (Trio + einzelnes Pokémon), Umschalten zeichnet neu, gemerkt, YouTube danach pixelgleich. Netz nötig, HB_BANGERS für die Schrift."""
import asyncio,sys,os,base64
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)));await setup(pg)
        async def auf():
            await pg.goto('file://'+OUT);FT=os.environ.get('HB_BANGERS')
            if FT:await pg.add_style_tag(content="@font-face{font-family:'Bangers';src:url(data:font/ttf;base64,"+base64.b64encode(open(FT,'rb').read()).decode()+")}")
            await pg.evaluate("()=>showMainAppView('angeklagt')");await pg.wait_for_timeout(1500)
        async def bild(js,n):   # Aktion, dann auf ein neues Bild warten
            old=await pg.evaluate("()=>document.getElementById('angeklagt-thImg').src");await pg.evaluate(js)
            await pg.wait_for_function("(o)=>{const i=document.getElementById('angeklagt-thImg');return i.src!==o&&!i.hidden&&i.complete&&i.naturalHeight===1920&&!document.getElementById('angeklagt-thGo').disabled}",arg=old,timeout=30000)
            d=await pg.evaluate("async()=>{const b=await(await fetch(document.getElementById('angeklagt-thImg').src)).blob();return await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(b)})}")
            open(os.path.join(SHOTS,f'agtt_{n}.png'),'wb').write(base64.b64decode(d));return d
        go="()=>document.getElementById('angeklagt-thGo').click()";fm=lambda x:"()=>document.querySelector('#angeklagt-thF [data-x=%s]').click()"%x
        info=lambda:pg.inner_text('#angeklagt-thInfo');f=lambda:pg.evaluate("()=>(JSON.parse(localStorage.getItem('hbw-angeklagt')).th||{}).f")
        await auf();yt=await bild(go,'yt');tt=await bild(fm('tt'),'tt');assert tt!=yt and 'TikTok' in await info() and await f()=='tt'
        assert await bild(fm('yt'),'yt2')==yt;assert await f() is None
        # zweimal schnell umschalten: am Ende gilt die letzte Wahl
        await pg.evaluate("()=>{for(const x of ['tt','yt','tt'])document.querySelector('#angeklagt-thF [data-x='+x+']').click()}")
        await pg.wait_for_function("()=>document.getElementById('angeklagt-thInfo').textContent.includes('TikTok')",timeout=30000)
        await pg.evaluate("()=>{const m=document.getElementById('angeklagt-thM');m.value='0';m.onchange()}");await bild(go,'tt_solo')
        await pg.locator('#angeklagt-thF').scroll_into_view_if_needed();await pg.screenshot(path=os.path.join(SHOTS,'agtt_ui.png'))
        await auf();assert await pg.evaluate("()=>document.querySelector('#angeklagt-thF .on').dataset.x")=='tt'
        assert not e,e;print('ok');await b.close()
asyncio.run(main())
