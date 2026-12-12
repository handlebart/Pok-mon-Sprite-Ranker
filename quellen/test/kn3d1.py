# Alola-Knogga (#10115) 3D: Stirn-Symbol eigene Fläche, nicht beim Schädel (v553) – mit mehreren Start-Werten (am iPhone wich die Erkennung ab).
# Hooks (vorübergehend in cs.js):
#   nach "  let AC=null,MG=null;\n":  window.__P=()=>P;
#   in ensureSrc "Q.id*7919+(isPx(src)?3:5))" → "Q.id*7919+(isPx(src)?3:5)+(+localStorage.getItem('seedOff')||0))"
# Aufruf: python3 kn3d1.py [anzahl=8]   (v552: 4 von 8 falsch, v553: 0)
import asyncio,sys
from common import *
from playwright.async_api import async_playwright
async def main():
    n=int(sys.argv[1]) if len(sys.argv)>1 else 8;bad=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1000});await setup(pg);await pg.goto('file://'+OUT)
        for k in range(n):
            await pg.evaluate("([nm,k])=>{localStorage.clear();localStorage.setItem('seedOff',String(k*13));localStorage.setItem('deNames',JSON.stringify(nm));localStorage.setItem('hbw-shiny',JSON.stringify({id:10115,src:'3d'}))}",[names(),k])
            await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
            for t in range(400):
                if 'Variante' in await pg.inner_text('#shiny-status'):break
                await pg.wait_for_timeout(250)
            # Symbol: im Normal getönt (> 0,75), im Shiny grau (< 0,25), dunkel; Schädel: hell, farblos
            r=await pg.evaluate("""()=>{const X=__P().S['3d'],g=X.g,nv=x=>Math.hypot(x.f[0],x.f[1]),sv=x=>Math.hypot(x.f[2],x.f[3]),sf=i=>X.F.findIndex(f=>f.gi.includes(i));
              const sym=g.map((x,i)=>i).filter(i=>nv(g[i])>0.75&&sv(g[i])<0.25&&g[i].m[0]<0.6),sk=g.map((x,i)=>i).filter(i=>nv(g[i])<0.2&&g[i].m[0]>0.85);
              return{sym:sym.map(sf),sk:sk.map(sf)};}""")
            hit=bool(set(r['sym'])&set(r['sk']));print(k,r,'FALSCH' if hit else 'ok',flush=True)
            if hit:bad.append(k)
        await b.close()
    print('Fehler:',[f'Start-Wert {k}: Symbol beim Schädel' for k in bad])
asyncio.run(main())
