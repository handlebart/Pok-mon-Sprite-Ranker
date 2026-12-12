# ◌ Umrandung (v554): als Umrandung markierte Fläche bekommt keinen Farbkreis; Markierung bleibt nach Neuladen.
# Hook (vorübergehend in cs.js nach "  let AC=null,MG=null;\n"):
#   window.__P=()=>P;window.__pal=()=>palSurf({src:'art',role:'custom'}).map(o=>o.col+' '+(o.s*100).toFixed(1));
# Aufruf: python3 sil1.py [id=229]
import asyncio,sys
from common import *
from playwright.async_api import async_playwright
ID=int(sys.argv[1]) if len(sys.argv)>1 else 229
async def ready(pg):
    for t in range(400):
        if 'Variante' in await pg.inner_text('#shiny-status'):break
        await pg.wait_for_timeout(250)
    await pg.wait_for_timeout(800)
async def main():
    err=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1000});await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("([n,id])=>{localStorage.clear();localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id,src:'art',pal:true}))}",[names(),ID])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await ready(pg)
        # zweitgrößte Fläche (hat sicher einen Kreis)
        k=await pg.evaluate("()=>{const F=__P().F;return F.map((f,i)=>[f.n,i]).sort((a,b)=>b[0]-a[0])[1][1];}")
        a=await pg.evaluate("()=>__pal()");print('vorher',len(a),a)
        await pg.evaluate("(k)=>document.querySelectorAll('#shiny-sw .cs-swI')[k].click()",k);await pg.wait_for_timeout(200)
        await pg.click('#shiny-sil');await pg.wait_for_timeout(400)
        b2=await pg.evaluate("()=>__pal()");print('markiert',len(b2),b2,await pg.inner_text('#shiny-sil'))
        sw=await pg.evaluate("(k)=>document.querySelectorAll('#shiny-sw .cs-swI')[k].innerText",k);print('Feld:',sw)
        if len(b2)!=len(a)-1:err.append('Kreis nicht weg')
        if '◌' not in sw:err.append('Feld ohne ◌')
        await pg.wait_for_timeout(500);await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await ready(pg)
        c=await pg.evaluate("()=>__pal()");print('nach Neuladen',len(c))
        if c!=b2:err.append('nach Neuladen anders')
        await pg.evaluate("(k)=>document.querySelectorAll('#shiny-sw .cs-swI')[k].click()",k);await pg.wait_for_timeout(200)
        await pg.click('#shiny-sil');await pg.wait_for_timeout(400)
        d=await pg.evaluate("()=>__pal()");print('aufgehoben',len(d))
        if d!=a:err.append('Aufheben stellt nicht wieder her')
        await b.close()
    print('Fehler:',err)
asyncio.run(main())
