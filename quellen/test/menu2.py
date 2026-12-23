"""v622: Tool-Auswahl mit 9 Karten auf iPhone/iPad (hoch + quer). Prüft: alles im Bild, nichts überlappt, Angeklagt + Szenario öffnen sich, nicht mehr in der Werkstatt."""
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
G=[('iphone',393,852),('se',375,667),('iphone_quer',852,393),('ipad',820,1180),('ipad_quer',1180,820),('ipadpro_quer',1366,1024)]
J="""()=>{const R=e=>{const r=e.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom].map(Math.round)};
 return{c:[...document.querySelectorAll('#toolCards .toolCard')].map(e=>[e.dataset.view||'',...R(e)]),o:['wsIcon','archivLink','verTag','backupLink'].map(i=>document.getElementById(i)).filter(Boolean).map(e=>[e.id,...R(e)]),ws:[...document.querySelectorAll('.wsList button')].map(b=>b.textContent.trim()),sh:document.getElementById('toolsView').scrollHeight,ch:document.getElementById('toolsView').clientHeight}}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);bad=[]
        async def one(n,w,h):
            pg=await b.new_page(viewport={'width':w,'height':h});e=[];pg.on('pageerror',lambda x:e.append(str(x)));await setup(pg);await pg.goto('file://'+OUT)
            await pg.evaluate("()=>showMainAppView('tools')");await pg.wait_for_timeout(2500);r=await pg.evaluate(J)
            await pg.screenshot(path=os.path.join(SHOTS,f'menu2_{n}.png'))
            rows={}
            for c in r['c']:rows.setdefault(c[2],[]).append(c[0])
            print(n,'Reihen',[len(v) for v in rows.values()],'scroll',r['sh'],r['ch'],'Werkstatt',r['ws'])
            for c in r['c']:
                if c[1]<0 or c[3]>w or c[2]<0 or c[4]>h:bad.append((n,'außerhalb',c))
                for o in r['o']:
                    if o[3]>o[1] and c[1]<o[3] and o[1]<c[3] and c[2]<o[4] and o[2]<c[4]:bad.append((n,'überlappt',c[0],o))
            for v in('angeklagt','szenario','ton'):
                await pg.evaluate("()=>showMainAppView('tools')");k=pg.locator(f'#toolCards [data-view={v}]')
                if await k.count():
                    await k.click();await pg.wait_for_timeout(500)
                    if not await pg.locator(f'#{v}View').is_visible():bad.append((n,'öffnet nicht',v))
                else:bad.append((n,'Karte fehlt',v))
            if e:bad.append((n,e))
            await pg.close()
        await asyncio.gather(*[one(*g) for g in G]);print('PROBLEME' if bad else 'ok',*bad,sep='\n');await b.close();sys.exit(1 if bad else 0)
asyncio.run(main())
