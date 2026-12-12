# v550: Preset aus dem Speicher muss genauso aussehen wie beim Bearbeiten (Artwork-Merkmale f gespeichert) + Shiny-Ladefehler: Warnung, danach wieder richtig.
# Hooks in cs.js nach `  let AC=null,MG=null;`: window.__P=()=>P;window.__M=()=>MAIN;window.__cv=()=>cv;window.__med=async()=>{const o={};for(const[k,v]of media)o[k]=await v.then(x=>({s:!!x.s,miss:x.miss,pair:x.pair})).catch(e=>'err');return o;};
# Bilder: HB_SHOTS/mMain0.png (vorher) und mMain.png (nach Neuladen + Ladefehler) müssen gleich sein.
import asyncio,sys,os,json,hashlib
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'cards1.py')).read().split('async def main')[0].split('from playwright.async_api import async_playwright')[1])
per="(id)=>{const s=JSON.parse(localStorage.getItem('hbw-shiny'));const q=s.per[id];if(!q)return null;return JSON.stringify({F:q.F,g:q.g.length,gm:q.g.map(g=>g.m[0]),t:q.vars.map(v=>v.t),S:Object.fromEntries(Object.entries(q.S||{}).map(([k,v])=>[k,v.F])),cur:q.cur})}"
async def thumbs(pg):
    return await pg.evaluate("()=>[...document.querySelectorAll('#shiny-cards .cs-card[data-i]')].map(c=>{const v=c.querySelector('canvas');if(!v)return '-';const d=v.getContext('2d').getImageData(0,0,v.width,v.height).data;let h=0;for(let i=0;i<d.length;i+=7)h=(h*31+d[i])|0;return h;})")
async def dump(pg,i,fn):
    import base64
    u=await pg.evaluate("(i)=>document.querySelectorAll('#shiny-cards .cs-card[data-i]')[i].querySelector('canvas').toDataURL()",i)
    open(''+SHOTS+'/'+fn,'wb').write(base64.b64decode(u.split(',')[1]))
async def run(pg):
    for i in range(14):
        if await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
        await pg.evaluate("()=>document.getElementById('shiny-next').click()")
        for t_ in range(80):
            await pg.wait_for_timeout(200)
            if not await pg.evaluate("()=>document.getElementById('shiny-next').disabled"):break
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1500});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg)
        st={'n':0,'fail':False}
        async def shy(r):
            u=r.request.url
            if '10048' in u and 'shiny' in u:
                st['n']+=1
                if st['fail']:await r.abort();return
            await r.continue_()
        await pg.route('**/*10048*',shy)
        await pg.goto('file://'+OUT)
        await pg.evaluate("(n)=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:229,src:'art'}))}",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg)
        await pg.evaluate(bunt);await pg.wait_for_timeout(1200)
        await pg.click('#shiny-cAdd');await pg.select_option('#shiny-stxF','10048');await pg.select_option('#shiny-stxR','custom|art');await pg.click('#shiny-stxGo');await wait(pg)
        await pg.evaluate(bunt);await pg.wait_for_timeout(1500)
        print('Karten',await pg.evaluate(cards))
        a=await pg.evaluate(per,10048);print('Mega gespeichert',a)
        await pg.wait_for_timeout(2500);t0=await thumbs(pg);print('thumbs',t0);await dump(pg,5,'mA.png')
        import base64
        u=await pg.evaluate("()=>{const f=__M().r.frames[0];const c=document.createElement('canvas');c.width=f.width;c.height=f.height;c.getContext('2d').drawImage(f,0,0);return c.toDataURL()}")
        open(''+SHOTS+'/mMain0.png','wb').write(base64.b64decode(u.split(',')[1]))
        # andere Karte bearbeiten: Hundemon 3D
        L=await pg.evaluate(cards);i3=[k for k,c in enumerate(L) if '3D' in c][0]
        st['fail']=True
        await tap(pg,i3);await pg.evaluate(bunt);await pg.wait_for_timeout(2500)
        print('nach 3D',await pg.evaluate(per,10048)==a);await pg.wait_for_timeout(2500);await dump(pg,5,'mB.png')
        await run(pg);print('Schritt',await pg.inner_text('#shiny-stepInfo'))
        b2=await pg.evaluate(per,10048);print('nach Ablauf gleich:',b2==a)
        if b2!=a:print(b2)
        await pg.wait_for_timeout(2500);t1=await thumbs(pg);print('thumbs',t1)
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')");await wait(pg);await pg.wait_for_timeout(3000)
        print('media fail',await pg.evaluate('()=>__med()'));await dump(pg,5,'mB.png');print('Status nach Neuladen:',await pg.inner_text('#shiny-status'))
        st['fail']=False
        L=await pg.evaluate(cards);await tap(pg,[k for k,c in enumerate(L) if 'Mega' in c][0]);await pg.wait_for_timeout(3000);await dump(pg,5,'mC.png')
        import base64
        u=await pg.evaluate("()=>{const f=__M().r.frames[0];const c=document.createElement('canvas');c.width=f.width;c.height=f.height;c.getContext('2d').drawImage(f,0,0);return c.toDataURL()}")
        open(''+SHOTS+'/mMain.png','wb').write(base64.b64decode(u.split(',')[1]))
        print('media',await pg.evaluate('()=>__med()'))
        print('nach Netz wieder da + Antippen:',await pg.inner_text('#shiny-status'))
        print('nach Neuladen gleich:',await pg.evaluate(per,10048)==a,'thumbs',await thumbs(pg))
        print('Fehler',e);await b.close()
asyncio.run(main())
