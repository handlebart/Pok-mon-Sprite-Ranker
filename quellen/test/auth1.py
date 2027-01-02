"""Auslese v664: 🖼 Thumbnail (Auswahl dabei/✗/weg, YouTube/TikTok, hell/dunkel, Texte je Folge, nach Neuladen gleich). Aufruf: python3 auth1.py (HB_BANGERS)"""
import asyncio,sys,os,json,base64
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
MONS=[{'id':i,'name':n,'c':c} for i,n,c in ((1,'Bisasam',0),(4,'Glumanda',1),(7,'Schiggy',2),(25,'Pikachu',3),(94,'Gengar',0),(6,'Glurak',1),(133,'Evoli',2),(143,'Relaxo',0),(150,'Mewtu',3),(151,'Mew',1),(249,'Lugia',2))]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg)
        if os.environ.get('HB_BANGERS'):
            f=base64.b64encode(open(os.environ['HB_BANGERS'],'rb').read()).decode()
            await pg.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='@font-face{font-family:Bangers;src:url(data:font/woff2;base64,%s)}';document.head.appendChild(s)})"%f)
        await pg.goto('file://'+OUT)
        await pg.evaluate("([n,m])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('auslese-folgen',JSON.stringify({Test:{mons:m,texts:{}},Klein:{mons:m.slice(0,4),texts:{}}}))}",[names(),MONS])
        async def op(n='Test'):
            await pg.evaluate("(n)=>{showMainAppView('auslese');document.getElementById('au-gSel').value=n;document.getElementById('au-gLoad').click();}",n);await pg.wait_for_timeout(500)
        ch=lambda:pg.evaluate("()=>[...document.querySelectorAll('#au-thChips button')].map(b=>b.className||'-').join(' ')")
        async def done():
            await pg.wait_for_timeout(1500);t=await pg.inner_text('#au-thInfo');assert 'Fertig' in t,t
        async def save(n):
            d=await pg.evaluate("async()=>{const i=document.getElementById('au-thImg');if(i.naturalWidth!==1080||i.naturalHeight!==1920)return '';const b=await(await fetch(i.src)).blob();return await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)})}")
            assert d;open(f'{SHOTS}/auth_{n}.png','wb').write(base64.b64decode(d.split(',')[1]));return d
        await pg.reload();await op();c0=await ch();print(c0);assert c0=='x on on on x on on on on - -',c0
        await pg.click('#au-thGo');await done();yt=await save('yt')
        await pg.locator('#au-thChips button').nth(9).click();assert 'Höchstens 9' in await pg.inner_text('#au-thInfo') and await ch()==c0
        await pg.click('#au-thF [data-x=tt]');await done();assert await save('tt')!=yt
        await pg.click('#au-thF [data-x=yt]');await done();assert await save('yt')==yt
        bt=pg.locator('#au-thChips button');await bt.nth(1).click();await bt.nth(1).click();await bt.nth(9).click();await pg.fill('#au-thT','Nur Starter');await pg.select_option('#au-thBg','l');await done();await save('hell')
        c1=await ch();assert c1=='x - on on x on on on on on -',c1
        await pg.locator('#au-thF').scroll_into_view_if_needed();await pg.screenshot(path=SHOTS+'/auth_ui.png')
        await op('Klein');assert await ch()=='x on on on' and await pg.input_value('#au-thT')=='';await pg.select_option('#au-thBg','d');await done();await save('klein')
        await pg.reload();await op();assert await ch()==c1 and await pg.input_value('#au-thT')=='Nur Starter'
        assert not e,e;await b.close();print('OK')
asyncio.run(main())
