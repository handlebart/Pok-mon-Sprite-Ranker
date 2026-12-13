# Sprite-Zeitreise: Generationen-Modus (Pixelwolke, ein Schritt je Generation).
# Braucht einen Test-Hook in hbw/zr.js (nur für die Test-Ausgabe, danach git checkout):
#   vor "  T.flow({\n    count,estimate," einsetzen:  "  window.__ZT=T;window.__ZTR=()=>TR;\n"
# Prüft: Schritte = Artwork + je Generation eine + Finale; jeder Schritt deckt alle Knoten seiner Generation auf; keine Fehler.
import asyncio,sys,json
from common import *
from playwright.async_api import async_playwright
SP={"id":6,"name":"charizard","varieties":[{"is_default":True,"pokemon":{"name":"charizard","url":"https://pokeapi.co/api/v2/pokemon/6/"}},
  {"is_default":False,"pokemon":{"name":"charizard-mega-x","url":"https://pokeapi.co/api/v2/pokemon/10034/"}},{"is_default":False,"pokemon":{"name":"charizard-mega-y","url":"https://pokeapi.co/api/v2/pokemon/10035/"}},
  {"is_default":False,"pokemon":{"name":"charizard-gmax","url":"https://pokeapi.co/api/v2/pokemon/10196/"}}],"evolution_chain":{"url":"https://pokeapi.co/api/v2/evolution-chain/2/"},"names":[{"language":{"name":"de"},"name":"Glurak"}]}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1400});await setup(pg)
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        async def sp(r):await r.fulfill(status=200,content_type='application/json',body=json.dumps(SP))
        await pg.route('**/pokemon-species/6/',sp);await pg.route('**/pokemon-species/6',sp)
        await pg.goto('file://'+os.path.abspath(OUT))
        await pg.evaluate("n=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-zeitreise',JSON.stringify({id:6,view:'cloud',gm:true,fmt:'shorts',xgen:true}))}",names())
        await pg.reload();await pg.wait_for_timeout(500);await pg.evaluate("()=>showMainAppView('zeitreise')")
        async def ready():
            for t in range(160):
                s=await pg.inner_text('#zeitreise-status')
                if 'Bereit' in s:return s
                await pg.wait_for_timeout(500)
            raise Exception('nicht bereit: '+s)
        await ready();await pg.click('#zeitreise-all');await pg.wait_for_timeout(500);await pg.evaluate("()=>__ZT.reset()");await ready();await pg.wait_for_timeout(800)
        n=await pg.evaluate("()=>__ZT.steps.count()");labs=await pg.evaluate("n=>[...Array(n)].map((_,i)=>__ZT.steps.label(i))",n)
        for l in labs:print(' ',l[:120])
        gens=[l for l in labs if l.startswith('Gen ')]
        assert len(gens)==9,len(gens)
        assert labs[0].startswith('Offizielles') and labs[-1].startswith('Finale'),labs
        st=await pg.evaluate_handle("()=>__ZT.stage")
        for k in range(n):
            await pg.evaluate("()=>{__ZT.next();}")
            for t in range(300):
                if not await pg.evaluate("()=>__ZT.busy"):break
                await pg.wait_for_timeout(100)
            if labs[k].startswith('Gen '):
                g=int(labs[k].split(':')[0][4:])
                miss=await pg.evaluate("g=>__ZTR().nodes.filter(n=>n.gen===g&&!n.coin&&!n.shown).map(n=>n.a.name)",g)
                assert not miss,(g,miss)
                await st.screenshot(path=os.path.join(SHOTS,f'zrgen_{g}.png'))
        fin=await pg.evaluate("()=>[...document.querySelectorAll('.zr-finLab')].map(d=>d.textContent)")
        print('Finale',fin);assert any('Champions' in t for t in fin),fin
        assert not errs,errs
        print('OK',n,'Schritte')
        await b.close()
asyncio.run(main())
