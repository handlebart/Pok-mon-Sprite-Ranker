"""v651 Szenario-Team: Thumbnail (YouTube/TikTok, hell/dunkel, Karten auf-/zudecken, Texte je Szenario, 2–6 Karten). Netz nötig (Artworks), HB_BANGERS für die Schrift."""
import asyncio,sys,os,base64,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);e=[];pg.on('pageerror',lambda x:e.append(str(x)));pg.on('dialog',lambda d:asyncio.ensure_future(d.accept()));await setup(pg);J=pg.evaluate
        async def auf():
            await pg.goto('file://'+OUT);await J("n=>localStorage.setItem('deNames',JSON.stringify(n))",names());FT=os.environ.get('HB_BANGERS')
            if FT:await pg.add_style_tag(content="@font-face{font-family:'Bangers';src:url(data:font/ttf;base64,"+base64.b64encode(open(FT,'rb').read()).decode()+")}")
            await J("()=>showMainAppView('szenario')");await pg.wait_for_timeout(1000)
        async def bild(js,n):
            old=await J("()=>document.getElementById('szenario-thImg').src");await J(js)
            await pg.wait_for_function("(o)=>{const i=document.getElementById('szenario-thImg');return i.src!==o&&!i.hidden&&i.complete&&i.naturalHeight===1920&&!document.getElementById('szenario-thGo').disabled}",arg=old,timeout=30000)
            d=await J("async()=>{const b=await(await fetch(document.getElementById('szenario-thImg').src)).blob();return await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(b)})}")
            open(os.path.join(SHOTS,f'szth_{n}.png'),'wb').write(base64.b64decode(d));return d
        go="()=>document.getElementById('szenario-thGo').click()";fm=lambda x:"()=>document.querySelector('#szenario-thF [data-x=%s]').click()"%x
        st=lambda:J("()=>JSON.parse(localStorage.getItem('hbw-szenario'))");k=lambda i:"()=>document.querySelectorAll('#szenario-thC button')[%d].click()"%i
        inp=lambda i,t:J("([i,t])=>{const e=document.getElementById('szenario-'+i);e.value=t;e.dispatchEvent(new Event('input'))}",[i,t])
        await auf();yt=await bild(go,'yt');assert await bild(fm('tt'),'tt')!=yt;assert (await st())['th'].get('f')=='tt'
        assert await bild(fm('yt'),'yt2')==yt;assert 'f' not in (await st())['th']
        assert await bild(k(1),'auf')!=yt;assert (await st())['list'][0]['roles'][1]['tv']==1;assert await bild(k(1),'zu')==yt
        await J("()=>{const s=document.getElementById('szenario-thBg');s.value='l'}");await bild("()=>document.getElementById('szenario-thBg').onchange()",'hell');await J("()=>{const s=document.getElementById('szenario-thBg');s.value='d';s.onchange()}");await pg.wait_for_timeout(1500)
        await pg.locator('#szenario-thF').scroll_into_view_if_needed();await pg.screenshot(path=os.path.join(SHOTS,'szth_ui.png'))
        # eigener Text bleibt beim Szenario; anderes Szenario hat seinen eigenen, altes Bild verschwindet
        await inp('thB','Überlebst du?');await J("()=>{const s=document.getElementById('szenario-tpl');s.value='zombie';s.onchange()}")
        assert await J("()=>[document.getElementById('szenario-thB').value,document.getElementById('szenario-thA').value,document.getElementById('szenario-thImg').hidden]")==['Wen nimmst du mit?','Zombie-Apokalypse',True]
        await bild(go,'zombie')
        await inp('t','Eine Woche allein im Dschungel');await bild(go,'lang')
        for n in(5,4,3,2):
            await J("()=>[...document.querySelectorAll('#szenario-roles .rm')].pop().click()");await bild(go,f'n{n}')
        await auf();await J("()=>document.querySelector('#szenario-list .sz-pc').click()");assert await J("()=>document.getElementById('szenario-thB').value")=='Überlebst du?'
        assert not e,e;print('ok');await b.close()
asyncio.run(main())
