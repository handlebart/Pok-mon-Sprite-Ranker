# ✨ Sprenkel glätten (v555, 3D): frisch erkanntes 3D hat dn=1 + Schalter sichtbar; aus/an bleibt nach Neuladen; Preset ohne dn bleibt aus.
# Hook (vorübergehend in cs.js nach "  let AC=null,MG=null;\n"):  window.__P=()=>P;
import asyncio,sys,json
from common import *
from playwright.async_api import async_playwright
async def ready(pg):
    for t in range(400):
        if 'Variante' in await pg.inner_text('#shiny-status'):break
        await pg.wait_for_timeout(250)
    await pg.wait_for_timeout(600)
async def main():
    err=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1000});await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("([n])=>{localStorage.clear();localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:780,src:'3d'}))}",[names()])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await ready(pg)
        st=lambda:pg.evaluate("()=>({dn:__P().S['3d'].dn,vis:!document.getElementById('shiny-dnW').hidden,chk:document.getElementById('shiny-dn').checked})")
        a=await st();print('frisch',a)
        if not(a['dn']==1 and a['vis'] and a['chk']):err.append('frisch nicht an')
        await pg.evaluate("()=>{const c=document.getElementById('shiny-dn');c.checked=false;c.dispatchEvent(new Event('change'));}");await pg.wait_for_timeout(700)
        sv=await pg.evaluate("()=>JSON.parse(localStorage.getItem('hbw-shiny')).per[780].S['3d'].dn");print('gespeichert nach aus:',sv)
        if sv:err.append('aus nicht gespeichert')
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await ready(pg)
        a=await st();print('nach Neuladen',a)
        if a['dn'] or a['chk']:err.append('aus nicht erhalten')
        # Artwork: Schalter unsichtbar
        await b.close()
    print('Fehler:',err)
asyncio.run(main())
