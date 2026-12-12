# Pixel-Station darf keine Original-Frames enthalten, wenn Form-Stationen (andere P) parallel vorbereitet werden (v535)
# braucht Test-Hooks in cs.js (nur in out.html bauen, danach git checkout):
#   nach 'const rendered=new Map();'  →  window.__rend=()=>rendered;
#   vor  '  async function jNodes(){' →  window.__race=async()=>{[...rendered.keys()].forEach(k=>{if(k.includes('|px|custom'))rendered.delete(k);});const Q=await buildP(10034),v=V();const r=render(6,'px','custom',v);await HBW.sleep(0);await withP(Q,()=>HBW.sleep(400));await r;};
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
stl=[{'k':'orig','on':1},{'k':'shiny','on':1},{'k':'px','on':1},{'f':10035,'r':'custom','s':'art','on':1,'side':1},{'f':10034,'r':'custom','s':'art','on':1,'side':1},{'k':'art','on':1}]
chk="""()=>{const R=window.__rend(),out=[];const o=[...R.entries()].find(([k])=>k.startsWith('6|px|orig'));
 for(const[k,r] of R){if(!k.startsWith('6|px|custom'))continue;let same=0;r.frames.forEach((c,i)=>{const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
  const oc=o&&o[1].frames[i];const b=oc?(oc.getContext?oc.getContext('2d').getImageData(0,0,c.width,c.height).data:oc.data):null;if(!b)return;let d=0;for(let j=0;j<a.length;j+=4)if(a[j+3]>0&&(Math.abs(a[j]-b[j])+Math.abs(a[j+1]-b[j+1])+Math.abs(a[j+2]-b[j+2]))>30)d++;if(d<20)same++;});
  out.push([k.slice(0,40),r.frames.length,same]);}return out;}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1500});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("([n,stl])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'px',pal:true,stl:{6:stl}}))}",[names(),stl])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        for t in range(300):
            if 'Variante' in await pg.inner_text('#shiny-status'):break
            await pg.wait_for_timeout(250)
        await pg.evaluate("()=>{const b=[...document.querySelectorAll('#shinyView button')].find(x=>x.textContent.includes('Bunt'));b.click();}")
        await pg.wait_for_function("()=>!document.getElementById('shiny-reset').disabled",timeout=120000);await pg.wait_for_timeout(3000)
        await pg.evaluate("()=>document.getElementById('shiny-next').click()");await pg.wait_for_timeout(1500)
        print('px custom [key, frames, frames==Original]:',await pg.evaluate(chk))
        # erzwungene Überschneidung: Pixel neu rendern, während eine Form-Vorbereitung P umstellt
        await pg.evaluate("()=>window.__race()");await pg.wait_for_timeout(500)
        print('nach Überschneidung:',await pg.evaluate(chk))
        for i in range(8):
            await pg.evaluate("()=>document.getElementById('shiny-next').click()");await pg.wait_for_timeout(1300)
            for t_ in range(80):
                await pg.wait_for_timeout(200)
                if not await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
        await pg.wait_for_timeout(2500);await (await pg.query_selector('#shinyView .hbw-stage')).screenshot(path=SHOTS+'/flick1_ueberblick.png')
        print('Fehler:',e)
        await b.close()
asyncio.run(main())
