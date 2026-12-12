# 👁 Augen als Farbkreis bei 3D (v560, Nutzer: Knogga 3D – Augen bekamen keine Kreise): Augenweiß + Iris antippen, Ablauf mit Farbanteilen →
# Custom·3D hat 2 Extra-Kreise (weiß, Iris-Braun). Hooks (vorübergehend nach "  let AC=null,MG=null;\n", EINE Zeile):
# window.__P=()=>P;window.__M=()=>MAIN;window.__col=(cols)=>{const t=ED().t;cols.forEach((c,i)=>{if(c)t[i]=c;});rendered.clear();changed();};window.__gl=()=>{const r=MAIN.r,L=r.live,o=[];for(const d of [0,1]){const c=GL.render(L.n.front,L.s&&L.s.k===L.n.k?L.s.front:null,L.n.ver,Object.assign({},r.par,{dn:d}),eyeLive(L,r.par));o.push(c.toDataURL());}return o;};window.__cl=(px,py)=>{const r=MAIN.r,b=MAIN.box,cv0=document.querySelector('.cs-main canvas'),rc=cv0.getBoundingClientRect(),k=cv0.width/rc.width;return[rc.left+((px-r.bx)*b.sc+b.dx)/k,rc.top+((py-r.by)*b.sc+b.dy)/k];};window.__fr=()=>MAIN.r.live.n.front.toDataURL();window.__eyl=()=>{const L=MAIN.r.live,em=eyeLive(L,MAIN.r.par);return{k:L.n.k,em:em&&{x:em.x,y:em.y,w:em.w,h:em.h,n:em.d.reduce((a,v)=>a+(v?1:0),0)}};};window.__J=()=>J;window.__SC=s=>surfCounts(s);
import asyncio,sys
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1000});await setup(pg);e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await pg.goto('file://'+OUT)
        await pg.evaluate("([n])=>{localStorage.clear();localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:105,src:'3d',pal:true,palL:'arc'}))}",[names()])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        for t in range(400):
            if 'Variante' in await pg.inner_text('#shiny-status'):break
            await pg.wait_for_timeout(250)
        await pg.evaluate("()=>{const F=__P().S['3d'].F;__col(F.map((f,i)=>[[0.6,0.22,0.12],[0.7,-0.2,0.15]][i%2]));}");await pg.wait_for_timeout(1000)
        await pg.evaluate("()=>document.getElementById('shiny-eye').click()");await pg.wait_for_timeout(800)
        await pg.evaluate("()=>document.querySelector('.cs-main').scrollIntoView()")
        for (x,y) in [(297,155),(281,162)]:
            X,Y=await pg.evaluate("([x,y])=>__cl(x,y)",[x,y]);await pg.mouse.move(X,Y);await pg.mouse.down();await pg.wait_for_timeout(80);await pg.mouse.up();await pg.wait_for_timeout(500)
        await pg.evaluate("()=>document.getElementById('shiny-eye').click()");await pg.wait_for_timeout(800)
        print('ey',await pg.evaluate("()=>__P().S['3d'].ey"))
        c=await pg.evaluate("async()=>{const c=await __SC('3d');return c?{c:[...c],eye:c.eye}:null}");print('surfCounts 3d',c)
        await pg.evaluate("()=>document.getElementById('shiny-reset').click()");await pg.wait_for_timeout(500)
        for i in range(10):
            if await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
            await pg.evaluate("()=>document.getElementById('shiny-next').click()")
            for t_ in range(80):
                await pg.wait_for_timeout(200)
                if not await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
            await pg.wait_for_timeout(600)
        N=await pg.evaluate("()=>__J().nodes.map(n=>[n.name,n.src,n.role,!!n.cnt,(n.pal||[]).map(p=>[p.col,+p.s.toFixed(4)])])");print(N)
        d=[x for x in N if x[1]=='3d' and x[2]=='custom'][0][4];ok=any(c=='rgb(245,242,240)' or c.startswith('rgb(24') for c,_ in d[2:]) and len(d)>=4
        print('OK' if ok and not e else 'FEHLER',e);await b.close();sys.exit(0 if ok and not e else 1)
asyncio.run(main())
