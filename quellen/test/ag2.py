"""v634 Angeklagt: Einzelfall/Trio, mehrere Beweise. Aufruf: python3 ag2.py (HB_BANGERS, HB_SPRITES wie ag1.py)
Alter Speicherstand ohne n/b2 bleibt gleich; Einzelfall aus „Vorgemerkte Fälle“ bringt 3 Beweise; Ablauf mit Urteil am Schluss; Beweise per 📖 zu-/abwählen, sortieren, entfernen; Trio ↔ Einzelfall verliert nichts; Neuladen."""
import asyncio,sys,os,json,base64
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
SP=os.environ.get('HB_SPRITES');FT=os.environ.get('HB_BANGERS')
FLAV=[('red','Es stiehlt Beeren.'),('sun','Es raubt nachts Eier.'),('moon','Es verschleppt Kinder.'),('sword','Es hilft gern.'),('x','Es brennt Dörfer nieder.')]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1500},device_scale_factor=1.5)
        e=[];pg.on('pageerror',lambda x:e.append(str(x)));pg.on('dialog',lambda d:asyncio.ensure_future(d.accept()));await setup(pg)
        async def spec(r):await r.fulfill(status=200,content_type='application/json',body=json.dumps({'flavor_text_entries':[{'flavor_text':t,'language':{'name':'de'},'version':{'name':v}} for v,t in FLAV]}))
        await pg.route('**/pokemon-species/**',spec)
        if SP:
            async def art(r):
                f=os.path.join(SP,r.request.url.split('/')[-1])
                await (r.fulfill(status=200,path=f,headers={'access-control-allow-origin':'*'}) if os.path.exists(f) else r.fulfill(status=404,body=''))
            await pg.route('**/official-artwork/*.png',art)
        J=pg.evaluate
        async def go():
            await pg.goto('file://'+OUT)
            if FT:await pg.add_style_tag(content="@font-face{font-family:'Bangers';src:url(data:font/woff2;base64,"+base64.b64encode(open(FT,'rb').read()).decode()+")}")
            await J("()=>showMainAppView('angeklagt')");await pg.wait_for_timeout(1200)
        st=pg.locator('#angeklagtView .hbw-stage');shot=lambda n:st.screenshot(path=os.path.join(SHOTS,f'ag2_{n}.png'))
        info=lambda:J("()=>document.getElementById('angeklagt-stepInfo').textContent")
        P=lambda:J("()=>{const s=JSON.parse(localStorage.getItem('hbw-angeklagt'));return s.list[s.cur]}")
        click=lambda s:J("s=>document.querySelector(s).click()",s)
        async def step():
            await click('#angeklagt-next')
            for _ in range(200):
                await pg.wait_for_timeout(50)
                if not await J("()=>document.getElementById('angeklagt-reset').disabled"):break
            return await info()
        # Alter Speicherstand (Format vor v634)
        old={'list':[{'t':'Alt','q':'Diese # Pokémon gehören ins Gefängnis','f':'Welches Urteil war falsch?','c':[{'p':i,'d':'Mord','b':{'t':'Es raubt Leben.','m':[1]},'e':'Rot','s':'1 Jahr','k':'knast','x':{'t':'','m':[]},'xe':''} for i in(94,130,702)]}],'cur':0,'lay':{},'snd':True,'rv':False,'ti':True,'px':False,'th':{}}
        await pg.goto('file://'+OUT);await J("o=>localStorage.setItem('hbw-angeklagt',JSON.stringify(o))",old);await go()
        assert '15 Schritte' in await info(),await info()
        await click('#angeklagt-n [data-n="1"]');await pg.wait_for_timeout(300);s=await P();print(s['n'],s['q'],'|',s['f'],await info())
        assert s['q'].startswith('Gehört') and len([c for c in s['c'] if c['p']])==3 and '7 Schritte' in await info()
        assert await J("()=>document.querySelectorAll('#angeklagt-cs .ag-case').length")==1
        await click('#angeklagt-n [data-n="3"]');await pg.wait_for_timeout(300);s=await P();assert s==old['list'][0],s;assert '15 Schritte' in await info();print('Trio ↔ Einzelfall ohne Verlust')
        # Einzelfall aus der Liste
        await click('#angeklagt-new1');await J("()=>{const s=document.querySelector('#angeklagt-cs .lb');s.value='94';s.onchange({target:s})}");await pg.wait_for_timeout(500)
        s=await P();assert len(s['c'][0]['b2'])==2 and s['c'][0]['b2'][1]['t'].startswith('Gengar raubt');assert '9 Schritte' in await info(),await info()
        await shot('start');L=[]
        for k in range(1,10):
            i=await step();L.append(await J("k=>1",k))
            on=await J("()=>[...document.querySelectorAll('#angeklagtView .ag-f .pap')].map(p=>(p.classList.contains('on')?1:0)+(p.classList.contains('op')?1:0)).join('')")
            if k in(3,4,5):
                await shot(f'{k}a');await pg.wait_for_timeout(1300)
                assert await J("n=>[...document.querySelectorAll('#angeklagtView .ag-f .pap:not(.x)')].slice(0,n).every(p=>p.classList.contains('op'))",k-2)
                assert not await J("()=>document.querySelector('#angeklagtView .ag-f').classList.contains('st')")
            await shot(str(k));print(k,i,on);q=await J("()=>document.querySelector('#angeklagtView .ag-ti span').textContent");assert q==('War das Urteil gerecht?' if k in(6,7,8) else 'Gehört dieses Pokémon ins Gefängnis?'),(k,q)   # Frage kommt mit der Strafe (v648)
        assert 'Fertig' in i;await click('#angeklagt-reset');await pg.wait_for_timeout(500)
        # Ausbruch: Überschrift kommt schon im Blitz zurück (v647), eigener Satz steht bis nach der Landung, Ende = Überschrift
        T="()=>document.querySelector('#angeklagtView .ag-ti span').textContent"
        for o in('','Wer hat das Gitter offen gelassen?!'):
            await J("o=>{const i=document.getElementById('angeklagt-o');i.value=o;i.oninput()}",o)
            for k in range(8):await step()
            await click('#angeklagt-next');await pg.wait_for_timeout(900);t=await J(T);print('Ausbruch:',t);assert t==o if o else t.startswith('Gehört');await shot('out'+('2' if o else '1'))
            await pg.wait_for_timeout(2500);assert (await J(T)).startswith('Gehört');await click('#angeklagt-reset');await pg.wait_for_timeout(500)
        # Entwarnung: Mimigma mit Entlastung + schnell weitertippen
        await J("()=>{const s=document.querySelector('#angeklagt-cs .lb');s.value='425';s.onchange({target:s})}");await pg.wait_for_timeout(400)
        for k in range(6):i=await step()
        await pg.wait_for_timeout(300);await shot('exo');print(i)
        for k in range(20):
            if 'Fertig' in i:break
            i=await step()
        await click('#angeklagt-reset');await pg.wait_for_timeout(500)
        # Editor: Beweise über 📖
        await J("()=>{const q=document.querySelector('#angeklagt-cs .pq');q.value='Tauros';q.oninput();document.querySelector('#angeklagt-cs .pr button').click()}");await click('#angeklagt-cs .dx');await pg.wait_for_timeout(400)
        B=lambda:J("()=>{const s=JSON.parse(localStorage.getItem('hbw-angeklagt')),c=s.list[s.cur].c[0];return [c.b.t+'/'+c.e].concat((c.b2||[]).map(b=>b.t+'/'+b.e))}")
        dx=lambda j,w='b':J("([j,w])=>document.querySelectorAll('#angeklagt-cs .db button[data-w='+w+']')[j].click()",[j,w])
        for j in range(4):await dx(j)
        x=await B();print(x);assert len(x)==3
        await pg.locator('#angeklagt-cs').screenshot(path=os.path.join(SHOTS,'ag2_editor.png'))
        await dx(1);y=await B();assert y==[x[0],x[2]];await dx(4,'x')
        await J("()=>document.querySelectorAll('#angeklagt-cs .ag-pf')[1].querySelector('.ag-w button').click()")
        assert (await P())['c'][0]['b2'][0]['m']==[0]
        await J("()=>document.querySelectorAll('#angeklagt-cs .ag-pf')[1].querySelector('.pu').click()");z=await B();assert z==y[::-1] and (await P())['c'][0]['b']['m']==[0]
        await click('#angeklagt-cs .pa');await J("()=>{const t=document.querySelectorAll('#angeklagt-cs textarea.b')[2];t.value='Eigener Text';t.oninput();t.onchange()}");assert (await B())[2]=='Eigener Text/'
        await J("()=>document.querySelectorAll('#angeklagt-cs .ag-pf')[0].querySelector('.px').click()");assert (await B())[0]==z[1]
        assert await J("()=>{const c=document.querySelector('.ag-case');return c.scrollWidth-c.clientWidth}")<=0
        a=await P();await go();assert a==await P() and await J("()=>document.querySelectorAll('#angeklagt-cs .ag-pf').length")==2;print('nach Neuladen gleich',await info())
        # eigener Tipp zum Aufdecken
        await J("()=>{const r=document.getElementById('angeklagt-rv');r.checked=true;r.onchange()}");await J("()=>document.querySelectorAll('#angeklagt-cs .ag-pf')[1].querySelector('.ag-w button').click()");await pg.wait_for_timeout(200);print('Aufdecken per Tipp:',await info())
        # Längste Texte passen aufs Blatt
        bad=await J("""async()=>{const o=[],s=document.querySelector('#angeklagt-cs .lb'),ids=[...s.options].map(x=>x.value).filter(Boolean);for(const v of ids){const q=document.querySelector('#angeklagt-cs .lb');q.value=v;q.onchange({target:q});await new Promise(r=>setTimeout(r,110));
          const n=document.querySelectorAll('#angeklagt-cs .ag-pf').length;for(let k=0;k<n;k++){const t=document.querySelectorAll('#angeklagt-cs textarea.b')[k];t.oninput();await new Promise(r=>setTimeout(r,90));const p=document.querySelector('#angeklagtView .pap.p'+k),m=p&&p.querySelector('p'),sm=p&&p.querySelector('small');
            if(!p||!p.classList.contains('op')||m.offsetTop+m.offsetHeight>sm.offsetTop+2||m.scrollWidth>m.clientWidth+2)o.push(v+':'+k);}}return [ids.length,o]}""");print('Fälle, Überlauf:',bad);assert bad[0]==53 and not bad[1]
        assert not e,e;await b.close();print('OK')
asyncio.run(main())
