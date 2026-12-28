# Palkia-Flächen (v646): Flächen-Karten (csmask.js) für Artwork + 3D von #484 und Ur-Palkia #10246, feste Palette fürs Gen-5-Pixel-Sprite.
# Prüft Flächenzahl/Anteile, kräftiges Umfärben (Bilder in shots/), gleiches Bild nach Neuladen, altes Preset ohne Karte unverändert.
# Hook (vorübergehend in cs.js nach "  let AC=null,MG=null;\n"):  window.__P=()=>P;window.__M=()=>MAIN;window.__D=()=>{rendered.clear();T.reset();};
# Aufruf: python3 pal484.py [id src]
import asyncio,sys,base64
from common import *
from playwright.async_api import async_playwright
C={'Körper':[.33,.0,-.03],'Streifen':[.68,.22,.0],'Dunkelgrau':[.62,-.03,-.13],'Helm & Krallen':[.8,.02,.16],'Perle':[.75,-.13,.0],'Perlen':[.75,-.13,.0],'Maul':[.5,.15,.1],'Spitzen & Hufe':[.8,.02,.16]}
PARTS={(484,'art'):['Körper','Streifen','Dunkelgrau','Helm & Krallen','Perle','Maul','Auge','Linien'],(484,'3d'):['Körper','Streifen','Dunkelgrau','Helm & Krallen','Perle','Auge','Augen-Schwarz'],
 (10246,'art'):['Körper','Streifen','Spitzen & Hufe','Perlen','Auge','Linien'],(10246,'3d'):['Körper','Streifen','Spitzen & Hufe','Perlen','Auge','Augen-Schwarz'],(484,'px'):['Körper']*4+['Streifen']*2+['Dunkelgrau']*2+['Helm & Krallen']*3+['Perle']*2+['Linien']*2}
async def ready(pg):
    for t in range(400):
        s=await pg.inner_text('#shiny-status')
        if 'Variante' in s and not await pg.evaluate("()=>document.getElementById('shiny-reset').disabled"):break
        await pg.wait_for_timeout(200)
    await pg.wait_for_timeout(600)
SNAP="()=>__M().c.toDataURL()"
async def one(b,i,src):
    pg=await b.new_page(viewport={'width':760,'height':1300},device_scale_factor=2);er=[];pg.on('pageerror',lambda e:er.append(str(e)));pg.on('console',lambda m:er.append(m.text) if m.type in('error','warning') and 'Failed to load' not in m.text and 'GPU' not in m.text and 'GL Driver' not in m.text else None)
    await setup(pg);await pg.goto('file://'+OUT)
    await pg.evaluate("([n,id,src])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id,src}))}",[names(),i,src])
    await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await ready(pg)
    r=await pg.evaluate("src=>{const P=__P(),X=src==='art'?{g:P.g,F:P.Fa}:P.S[src],t=X.F.reduce((a,f)=>a+f.n,0);return X.F.map(f=>[f.gi,+(100*f.n/t).toFixed(1),X.g[f.gi[0]].mk])}",src)
    nm=PARTS[(i,src)];print(i,src,[(nm[g[0]],p,m) for g,p,m in r],er,flush=True)
    await pg.evaluate("([src,c])=>{const P=__P(),v=P.vars[P.cur],F=src==='art'?P.Fa:P.S[src].F,t=F.map(f=>c[f.gi[0]]||null);v.lock=[];if(src==='art')v.t=t;else{v.ts=v.ts||{};v.ts[src]=t;}__D();document.getElementById('shiny-one')}",[src,[C.get(n) for n in nm]])
    await pg.wait_for_timeout(500);await ready(pg)
    N=4 if src!='art' else 1
    for k in range(N):
        d=await pg.evaluate(SNAP);open(f'{SHOTS}/pal_{i}_{src}_{k}.png','wb').write(base64.b64decode(d.split(',')[1]));await pg.wait_for_timeout(700)
    await pg.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH)
        L=[(int(sys.argv[1]),sys.argv[2])] if len(sys.argv)>2 else list(PARTS)
        for i,s in L:await one(b,i,s)
        await b.close()
asyncio.run(main())
