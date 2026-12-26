"""v619 Angeklagt. Aufruf: python3 ag1.py flow|edit|clip [video.webm ≥ 36 s]
flow: alle Schritte mit Screenshots, Lage frei von den YouTube-Zonen, Ende = erstes Bild. edit: neuer Prozess, Pokémon suchen, Pokédex, Schwärzen, Ball, Neuladen, Freispruch, Anordnen, Thumbnail.
clip: Pokémon ab Sekunde 0 sichtbar, Mittippen, Probe. HB_BANGERS = Schriftdatei, HB_SPRITES = Ordner mit <Nr>.png (offizielle Artworks), sonst Netz."""
import asyncio,sys,os,json,base64
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
MODE=sys.argv[1] if len(sys.argv)>1 else 'flow';CLIP=sys.argv[2] if len(sys.argv)>2 else None
SP=os.environ.get('HB_SPRITES');FT=os.environ.get('HB_BANGERS')
FLAV=[('red','Ein harm- loses Test-Pokémon.'),('sun','Es stiehlt nachts Beeren und\nver\u00ad\nsteckt sie.'),('moon','Es stiehlt nachts Beeren und versteckt sie.'),('sword','Es hilft gern.')]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1500},device_scale_factor=1.5)
        e=[];pg.on('pageerror',lambda x:e.append(str(x)));pg.on('console',lambda m:m.type=='error' and 'Failed to load resource' not in m.text and e.append(m.text))
        pg.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
        await setup(pg)
        async def spec(r):await r.fulfill(status=200,content_type='application/json',body=json.dumps({'flavor_text_entries':[{'flavor_text':t,'language':{'name':'de'},'version':{'name':v}} for v,t in FLAV]+[{'flavor_text':'english','language':{'name':'en'},'version':{'name':'x'}}]}))
        await pg.route('**/pokemon-species/**',spec)
        if SP:
            async def art(r):
                f=os.path.join(SP,r.request.url.split('/')[-1])
                await (r.fulfill(status=200,path=f,headers={'access-control-allow-origin':'*'}) if os.path.exists(f) else r.fulfill(status=404,body=''))
            await pg.route('**/official-artwork/*.png',art)
        async def font():
            if FT:await pg.add_style_tag(content="@font-face{font-family:'Bangers';src:url(data:font/woff2;base64,"+base64.b64encode(open(FT,'rb').read()).decode()+")}")
        J=pg.evaluate
        async def go():
            await pg.goto('file://'+OUT);await font();await J("()=>showMainAppView('angeklagt')");await pg.wait_for_timeout(1500)
        await go();st=pg.locator('#angeklagtView .hbw-stage')
        shot=lambda n:st.screenshot(path=os.path.join(SHOTS,f'ag_{n}.png'))
        info=lambda:J("()=>document.getElementById('angeklagt-stepInfo').textContent")
        BOX="s=>{const r=document.querySelector('#angeklagtView .hbw-stage').getBoundingClientRect(),c=document.querySelector('#angeklagtView '+s).getBoundingClientRect();return [(c.left-r.left)/r.width,(c.right-r.left)/r.width,(c.top-r.top)/r.height,(c.bottom-r.top)/r.height].map(x=>+x.toFixed(3))}"
        async def step():
            await J("()=>document.getElementById('angeklagt-next').click()")
            for _ in range(200):
                await pg.wait_for_timeout(50)
                i=await info()
                if 'Fertig' in i or not await J("()=>document.getElementById('angeklagt-next').disabled"):return i
            raise SystemExit('Schritt hängt: '+i)
        VIS="()=>['.ag-pks','.ag-bs','.ag-bars','.ag-labs','.ag-ak'].map(s=>getComputedStyle(document.querySelector('#angeklagtView '+s)).visibility==='visible'?1:0).join('')"
        if MODE=='flow':
            print(await info());assert '15 Schritte' in await info();await shot('00');v0=await J(VIS);assert v0=='10000',v0
            for s in('.ag-cage','.ag-ak'):
                r=await J(BOX,s);print(s,r);assert r[0]>=.07 and r[1]<=.831 and r[3]<=.822 and r[2]>=.5
            for k in range(1,16):
                if k==5:   # im Flug fotografieren
                    await J("()=>document.getElementById('angeklagt-next').click()")
                    for q in range(9):await pg.wait_for_timeout(230);await shot(f'05_{q}')
                    for _ in range(100):
                        if not await J("()=>document.getElementById('angeklagt-next').disabled"):break
                        await pg.wait_for_timeout(60)
                    i=await info()
                elif k==15:
                    await J("()=>document.getElementById('angeklagt-next').click()")
                    for q in range(8):await pg.wait_for_timeout(200);await shot(f'15_{q}')
                    for _ in range(100):
                        i=await info()
                        if 'Fertig' in i:break
                        await pg.wait_for_timeout(60)
                    await pg.wait_for_timeout(300)
                else:i=await step()
                if k==3:
                    assert not await J("()=>document.querySelector('#angeklagtView .pap.p0').classList.contains('op')");await shot('03a');await pg.wait_for_timeout(1500);assert await J("()=>document.querySelector('#angeklagtView .pap.p0').classList.contains('op')")
                await pg.wait_for_timeout(200);await shot(f'{k:02d}');print(k,i,await J(VIS))
                if k in(5,9,13):assert await J("()=>document.querySelectorAll('#angeklagtView .ag-row .ag-b').length")==(k-1)//4
            assert await J(VIS)==v0;print('Text im Zettel passt, Ende = Anfang')
            d=await J("()=>document.getElementById('angeklagt-durInfo').textContent");print(d)
        if MODE=='edit':
            await J("()=>document.getElementById('angeklagt-new').click()");await pg.wait_for_timeout(300);await shot('leer');assert 'Noch nichts' in await info()
            async def pick(i,t):
                await J("([i,t])=>{const q=document.querySelectorAll('#angeklagt-cs .ag-case')[i].querySelector('.pq');q.value=t;q.oninput()}",[i,t])
                n=await J("i=>[...document.querySelectorAll('#angeklagt-cs .ag-case')[i].querySelectorAll('.pr button')].map(b=>b.textContent)",i);print('Suche',t,n[:4])
                await J("i=>document.querySelectorAll('#angeklagt-cs .ag-case')[i].querySelector('.pr button').click()",i);await pg.wait_for_timeout(200)
            await pick(0,'Tauros');await pick(1,'#384')
            C="i=>JSON.parse(localStorage.getItem('hbw-angeklagt')).list[1].c[i]"
            assert (await J(C,0))['p']==128 and (await J(C,1))['p']==384
            await J("()=>document.querySelector('#angeklagt-cs .dx').click()");await pg.wait_for_timeout(500)
            dx=await J("()=>[...document.querySelectorAll('#angeklagt-cs .db .ag-dx')].map(d=>d.querySelector('p').textContent+' | '+d.querySelector('small').textContent)");print(dx)
            assert len(dx)==3 and 'Sonne, Mond' in dx[0] and dx[0].startswith('🚨') and any('harmloses' in x for x in dx)
            await pg.locator('#angeklagt-cs').screenshot(path=os.path.join(SHOTS,'ag_editor.png'))
            await J("()=>document.querySelector('#angeklagt-cs .db button').click()");await pg.wait_for_timeout(200)
            await J("()=>{const w=document.querySelectorAll('#angeklagt-cs .ag-w button');w[1].click();w[3].click()}")
            await J("()=>{const t=document.querySelector('#angeklagt-cs textarea.b');t.value='Achtung '+t.value;t.oninput();t.onchange()}")
            await J("()=>{const c=document.querySelector('#angeklagt-cs .ag-case');const d=c.querySelector('.d:not(img)');d.value='Beerendiebstahl mit Fluchtwagen';d.oninput();c.querySelector('.s').value='';c.querySelector('.s').oninput();c.querySelector('.ag-bk [data-k=frei]').click()}")
            c=await J(C,0);print(c);assert c['b']['m']==[2,4] and c['k']=='frei' and c['e']=='Mond'
            await J("()=>{const s=document.querySelectorAll('#angeklagt-cs .lb')[2];s.value='425';s.onchange({target:s})}");await pg.wait_for_timeout(500);await shot('dreft')
            assert (await J(C,2))['x']['t'].startswith('Es versucht')
            old=await J("()=>JSON.stringify(JSON.parse(localStorage.getItem('hbw-angeklagt')).list)")
            await go();assert old==await J("()=>JSON.stringify(JSON.parse(localStorage.getItem('hbw-angeklagt')).list)");print('nach Neuladen gleich')
            ov=await J("()=>document.querySelector('.ag-case').scrollWidth-document.querySelector('.ag-case').clientWidth");assert ov<=0,ov
            print(await info())
            while True:
                i=await step()
                if 'als Nächstes: Akte: Rayquaza' in i:await shot('frei_row')
                if 'als Nächstes: Freispruchball: Tauros' in i:
                    await shot('frei_st');await J("()=>document.getElementById('angeklagt-next').click()")
                    for q in range(10):await pg.wait_for_timeout(260);await shot(f'frei_{q}')
                    for _ in range(60):
                        if not await J("()=>document.getElementById('angeklagt-next').disabled"):break
                        await pg.wait_for_timeout(60)
                if 'Entlastung' in i.split('als')[0] or 'Strafe: Freispruch' in i:await shot('exo')
                if 'als Nächstes: Ausbruch' in i:await shot('ask2')
                if 'Fertig' in i:break
            for _ in range(80):   # letzter Schritt läuft noch, wenn schon „Fertig“ dasteht
                if not await J("()=>document.getElementById('angeklagt-reset').disabled"):break
                await pg.wait_for_timeout(60)
            await J("()=>document.getElementById('angeklagt-reset').click()");await pg.wait_for_timeout(500)
            # Anordnen
            await J("()=>document.getElementById('angeklagt-arr').click()");await pg.wait_for_timeout(300);await pg.evaluate("()=>document.querySelector('#angeklagtView .hbw-stage').scrollIntoView()")
            print(await info(),await J("()=>[document.getElementById('angeklagtView').className,[...document.querySelectorAll('#angeklagt-arrSel .on')].map(b=>b.textContent)]"));assert await J("()=>document.getElementById('angeklagtView').classList.contains('ag-arr')")
            a=await J(BOX,'.ag-ak');bx=await st.bounding_box();x=bx['x']+bx['width']*.4;y=bx['y']+bx['height']*.7
            await pg.mouse.move(x,y);await pg.mouse.down();await pg.mouse.move(x,y-bx['height']*.1,steps=5);await pg.mouse.up();z=await J(BOX,'.ag-ak');print('Anordnen',a,z);assert abs(a[2]-z[2]-.1)<.01
            await shot('arr');await J("()=>document.getElementById('angeklagt-arrR').click()");await J("()=>document.getElementById('angeklagt-arr').click()")
            # Thumbnail
            async def th(fn):
                await J("()=>{document.getElementById('angeklagt-thInfo').textContent='';document.getElementById('angeklagt-thGo').click()}")
                for _ in range(60):
                    if (await J("()=>document.getElementById('angeklagt-thInfo').textContent")).startswith(('Fertig','Thumb')):break
                    await pg.wait_for_timeout(150)
                t=await J("()=>document.getElementById('angeklagt-thInfo').textContent");print(t);assert 'Fertig' in t
                d=await J("async()=>{const r=await fetch(document.getElementById('angeklagt-thImg').src);const b=await r.blob();return await new Promise(res=>{const f=new FileReader();f.onload=()=>res(f.result);f.readAsDataURL(b)})}");open(os.path.join(SHOTS,fn),'wb').write(base64.b64decode(d.split(',')[1]))
            await J("()=>document.querySelector('#angeklagt-list [data-i=\"0\"]').click()");await pg.wait_for_timeout(300);await th('ag_th3.png')
            await J("()=>{const m=document.getElementById('angeklagt-thM');m.value='2';m.onchange();const g=document.getElementById('angeklagt-thBg');g.value='l';g.onchange()}");await th('ag_th1.png')
        if MODE=='clip':
            await pg.set_input_files('#angeklagt-cFile',CLIP);await pg.wait_for_timeout(700)
            S="()=>{const v=document.querySelector('#angeklagtView .hbw-clip');return {vid:!v.hidden&&!v.paused,t:+v.currentTime.toFixed(1),hide:document.querySelector('#angeklagtView .hbw-layer').classList.contains('hbw-hide'),step:document.getElementById('angeklagt-stepInfo').textContent}}"
            tap=lambda:J("()=>document.getElementById('angeklagt-cTap').click()")
            await tap();await pg.wait_for_timeout(700);a=await J(S);print(a);assert a['vid'] and not a['hide'] and await J(VIS)=='10000'   # Sekunde 0: Pokémon da
            await shot('clip0')
            for k in range(15):await tap();await pg.wait_for_timeout(3400 if k in(4,8,12) else 1450)
            await pg.wait_for_timeout(1500);a=await J(S);print(a);assert 'Fertig' in a['step'] and await J(VIS)=='10000'
            await J("()=>document.getElementById('angeklagt-cPlay').click()");await pg.wait_for_timeout(300)
            ts=await J("()=>Object.values(JSON.parse(localStorage.getItem('hbw-angeklagt')).clips)[0]");print(ts);assert len(ts['ts'])==15
            await J("()=>document.getElementById('angeklagt-cPlay').click()");await pg.wait_for_timeout(500);a=await J(S);print('Probe',a);assert a['vid'] and not a['hide'] and a['t']<1.5
            await pg.wait_for_timeout(int((ts['ts'][5]+1)*1000)-int(a['t']*1000));a=await J(S);print(a);assert 'Schritt 6/15' in a['step'];await shot('clip1')
            await pg.wait_for_timeout(int((ts['ts'][14]-a['t']+3.2)*1000));a=await J(S);print(a);assert 'Fertig' in a['step']
        print('Fehler',e);assert not e;await b.close();print('OK',MODE)
asyncio.run(main())
