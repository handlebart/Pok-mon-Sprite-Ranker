# v570: Varianten-Buchstabe auf der Bühne nur, wenn dasselbe Pokémon mit derselben Quelle in anderer Variante im Short steckt.
# Braucht Hook nur in out.html (nach dem Bauen per Python ersetzen): vor "  function stName(o,stage){" -> "  window.__stS=()=>stlGet().filter(o=>o.on).map(o=>stStage(o));"
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def wait(pg,t):
    for i in range(300):
        s=await pg.inner_text('#shiny-status')
        if 'Variante' in s and not 'lädt' in s:return
        await pg.wait_for_timeout(250)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1500});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art'}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg,'')
        await pg.click('#shiny-vAdd');await wait(pg,'')   # Variante B
        add=lambda r,v:pg.evaluate("([r,v])=>{const b=document.getElementById('shiny-stxBar');if(b.hidden)document.getElementById('shiny-cAdd').click();const F=document.getElementById('shiny-stxF');F.value='0';F.onchange&&F.onchange();const R=document.getElementById('shiny-stxR');R.value=r;R.onchange&&R.onchange();const V=document.getElementById('shiny-stxV');V.value=v;V.onchange&&V.onchange();document.getElementById('shiny-stxGo').click();}",[r,v])
        # zusätzliche Artwork-Station Variante A -> Grund-Artwork (B) + Artwork A: beide brauchen Buchstaben
        await add('custom|art','0');await wait(pg,'');await pg.wait_for_timeout(800)
        a=await pg.evaluate("()=>__stS()");print('Bühne:',a)
        art=[x for x in a if 'Artwork' in x];d3=[x for x in a if '3D' in x]
        assert len(art)==2 and all(x.endswith((' A',' B')) for x in art),art
        assert d3 and not any(x.endswith((' A',' B')) for x in d3),d3
        # zweite 3D-Station andere Variante -> beide 3D mit Buchstaben
        await add('custom|3d','1');await wait(pg,'');await pg.wait_for_timeout(800)
        a2=await pg.evaluate("()=>__stS()");print('Bühne mit 2× 3D:',a2)
        d3=[x for x in a2 if '3D' in x];assert sorted(x[-1] for x in d3)==['A','B'],d3
        print('Fehler:',e);assert not e;await b.close()
asyncio.run(main())
