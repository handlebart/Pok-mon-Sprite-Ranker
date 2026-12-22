"""v621 Angeklagt: Pixel-Sprites (Gen 5, ab #650 von Fans) auf der Bühne, Artwork nur in der Akte. Rückfall: GIF fehlt → Standbild → Artwork.
Aufruf: python3 agpx.py (Netz nötig)"""
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
SRC="s=>[...document.querySelectorAll('#angeklagtView '+s+' .ag-pk img')].map(i=>[i.getAttribute('src').split('/pokemon/')[1],i.complete&&i.naturalWidth>0,Math.round(i.getBoundingClientRect().width)])"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH)
        async def lauf(ids,name,block=None,frei=False):
            pg=await b.new_page(viewport={'width':430,'height':1500},device_scale_factor=2);e=[];pg.on('pageerror',lambda x:e.append(str(x)));await setup(pg)
            if block:await pg.route(block,lambda r:r.fulfill(status=404,body=''))
            await pg.goto('file://'+OUT)
            await pg.evaluate("([ids,f])=>{const k='hbw-angeklagt',S=JSON.parse(localStorage.getItem(k)||'{}');S.list=[{t:'Test',f:'Wer bricht aus?',c:ids.map(p=>({p,d:'Diebstahl',b:{t:'Es stiehlt nachts Beeren.',m:[1]},e:'Schild',s:'5 Jahre',k:f?'frei':'knast',x:{t:'',m:[]},xe:''}))}];S.cur=0;localStorage.setItem(k,JSON.stringify(S));}",[ids,frei])
            await pg.reload();await pg.evaluate("()=>showMainAppView('angeklagt')");await pg.wait_for_timeout(3000)
            st=pg.locator('#angeklagtView .hbw-stage');shot=lambda n:st.screenshot(path=os.path.join(SHOTS,f'agpx_{name}_{n}.png'))
            async def step(warten=True):
                await pg.evaluate("()=>document.getElementById('angeklagt-next').click()")
                while warten and await pg.evaluate("()=>document.getElementById('angeklagt-next').disabled&&!document.getElementById('angeklagt-stepInfo').textContent.includes('Fertig')"):await pg.wait_for_timeout(60)
            r=await pg.evaluate(SRC,'.ag-pks');await shot('0');print(name,'Bühne',r);res=[r]
            await step();await shot('1');await step();a=await pg.evaluate(SRC,'.foto');await shot('2');print(name,'Akte',a);res.append(a)
            assert all('official-artwork' in x[0] and x[1] for x in a)
            if frei:
                await step();await step();await step(False);g=[]
                for _ in range(60):
                    g=await pg.evaluate(SRC,'.ag-fx')
                    if g and '/black-white/' in g[0][0]:break
                    await pg.wait_for_timeout(50)
                await pg.wait_for_timeout(450);await shot('frei');print(name,'Freispruch',g);assert '/black-white/' in g[0][0]
            assert not e,e;await pg.close();return res
        A=await asyncio.gather(lauf([702,130,94],'trio'),lauf([959,716],'duo'),lauf([425],'solo',frei=True),lauf([94],'ohne',block='**/generation-v/**'))
        assert all('animated' in x[0] and x[1] for x in A[0][0]);assert 'animated' in A[1][0][0][0] and A[1][0][1][0].endswith('black-white/716.png');assert 'official-artwork' in A[3][0][0][0]
        print('ok');await b.close()
asyncio.run(main())
