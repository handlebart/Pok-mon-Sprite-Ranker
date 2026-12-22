"""v622 Angeklagt: Auswahl Pixel-Sprite/Artwork für Bühne und Thumbnail (gemerkt nach Neuladen), Akte immer Artwork; alter Speicherstand ohne px = Pixel. Netz nötig."""
import asyncio,sys,os,base64
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1500});e=[];pg.on('pageerror',lambda x:e.append(str(x)));await setup(pg)
        src=lambda s:pg.evaluate("s=>[...document.querySelectorAll('#angeklagtView '+s+' .ag-pk img')].map(i=>i.src.includes('/black-white/')?'px':'art')",s)
        sv=lambda i,v:pg.evaluate("([i,v])=>{const e=document.getElementById('angeklagt-'+i);e.value=v;e.dispatchEvent(new Event('change'));}",[i,v])
        async def auf():
            await pg.goto('file://'+OUT);await pg.evaluate("()=>showMainAppView('angeklagt')");await pg.wait_for_timeout(2500)
        async def th(n):
            await pg.evaluate("()=>{const i=document.getElementById('angeklagt-thImg');i.hidden=true;document.getElementById('angeklagt-thGo').click();}")
            await pg.wait_for_function("()=>{const i=document.getElementById('angeklagt-thImg');return !i.hidden&&i.complete&&i.naturalWidth}",timeout=20000)
            d=await pg.evaluate("async()=>{const i=document.getElementById('angeklagt-thImg'),c=document.createElement('canvas');c.width=540;c.height=960;c.getContext('2d').drawImage(i,0,0,540,960);return c.toDataURL().split(',')[1]}")
            open(os.path.join(SHOTS,f'agpx2_{n}.png'),'wb').write(base64.b64decode(d));return d
        await auf();assert await src('.ag-pks')==['px']*3
        assert await pg.locator('#angeklagtView .wsTag').count()==0
        a=await th('art');await sv('thPx','1');x=await th('px');assert a!=x
        await sv('px','0');await pg.wait_for_timeout(600);assert await src('.ag-pks')==['art']*3
        await auf();assert await src('.ag-pks')==['art']*3;assert await pg.evaluate("()=>[document.getElementById('angeklagt-px').value,document.getElementById('angeklagt-thPx').value].join()")=='0,1'
        await sv('px','1');await pg.wait_for_timeout(600);assert await src('.ag-pks')==['px']*3
        for _ in range(2):
            await pg.evaluate("()=>document.getElementById('angeklagt-next').click()");await pg.wait_for_timeout(2200)
        assert await src('.foto')==['art']
        await sv('px','0');assert await pg.evaluate("()=>document.getElementById('angeklagt-px').value")=='1','im Ablauf gesperrt'
        assert not e,e;print('ok');await b.close()
asyncio.run(main())
