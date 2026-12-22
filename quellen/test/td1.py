# Team-Duell (v623): python3 td1.py two|one|full|edit <links.webm ≥ 14 s> <rechts.webm ≥ 12 s>
# two/one/full: Clips laden, Pokémon eintragen, mittippen, Zeiten + Clip-Wechsel prüfen, Probe mit Screenshots, nach Neuladen alles noch da.
# edit: Bedienung (Duell neu/löschen, Reihenfolge, Abbrechen behält alte Zeiten, Anordnen, automatischer Ablauf ohne Clip).
# HB_BANGERS = Bangers.woff2, HB_SPRITES = Ordner mit Artworks <Nr>.png
import asyncio,sys,os,base64
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
import common
from playwright.async_api import async_playwright
MODE,A,B2=sys.argv[1:4]
common.NAMES.update({84:'Dodu',475:'Galagladi',181:'Ampharos',448:'Lucario'})
V="()=>{const v=[...document.querySelectorAll('#duellView video')];return{t:v.map(x=>+x.currentTime.toFixed(2)),run:v.map(x=>!x.paused&&!x.ended),k:document.getElementById('duell-tap').textContent,step:document.getElementById('duell-stepInfo').textContent,on:document.querySelectorAll('#duellView .td-team i.on').length,big:document.querySelectorAll('#duellView .td-pick .im').length,st:document.getElementById('duell-status').textContent}}"
SV="()=>JSON.parse(localStorage.getItem('hbw-duell'))"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1500});e=[]
        pg.on('pageerror',lambda x:e.append(str(x)));pg.on('console',lambda m:e.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else None)
        await setup(pg)
        async def art(r):
            f=os.path.join(os.environ.get('HB_SPRITES',''),r.request.url.split('/')[-1])
            if os.path.exists(f):await r.fulfill(path=f,headers={'access-control-allow-origin':'*'})
            else:await r.fulfill(status=404)
        await pg.route('**/official-artwork/*.png',art)
        await pg.goto('file://'+OUT);await pg.evaluate("n=>localStorage.setItem('deNames',JSON.stringify(n))",names())
        async def openT():
            await pg.reload();await pg.wait_for_timeout(300);f=os.environ.get('HB_BANGERS')
            if f:await pg.evaluate("async d=>{const f=new FontFace('Bangers','url(data:font/woff2;base64,'+d+')');await f.load();document.fonts.add(f)}",base64.b64encode(open(f,'rb').read()).decode())
            await pg.evaluate("()=>showMainAppView('duell')");await pg.wait_for_timeout(900)
        clk=lambda i:pg.evaluate("i=>document.getElementById('duell-'+i).click()",i)
        seg=lambda i,v:pg.evaluate("([i,v])=>document.querySelector('#duell-'+i+' button[data-v=\"'+v+'\"]').click()",[i,v])
        st=pg.locator('#duellView .hbw-stage')
        shot=lambda n:st.screenshot(path=os.path.join(SHOTS,f'td_{MODE}_{n}.png'))
        await openT()
        async def fill():
            for s,k,n,w,g in[(0,0,'Dodu','hält Wache',0),(0,1,'Galagladi','beschützt alle',0),(0,2,'Ampharos','macht Licht',0),(1,0,'Lucario','spürt alles',0),(1,1,'Relaxo','blockiert die Tür',1),(1,2,'Gengar','liebt die Dunkelheit',0)]:
                r=f'#duell-pk .td-row[data-s="{s}"][data-k="{k}"] '
                await pg.fill(r+'.pp',n);await pg.dispatch_event(r+'.pp','change');await pg.fill(r+'.pw',w)
                if g:await pg.check(r+'.ps')
        await pg.evaluate("()=>document.querySelector('#duell-snd').click()")
        if MODE=='edit':
            await fill();await shot('idle')
            await pg.select_option('#duell-tpl','2');await pg.wait_for_timeout(200);d=await pg.evaluate(SV);assert len(d['list'])==2 and d['cur']==1 and d['list'][1]['q']=='Wer kommt davon?'
            await pg.evaluate("()=>document.querySelector('#duell-list button').click()");await pg.wait_for_timeout(200)
            await pg.click('#duell-pk .td-row[data-s="0"][data-k="2"] .up');d=await pg.evaluate(SV);assert [x['p'] for x in d['list'][0]['p'][0]]==[84,181,475]
            await pg.fill('#duell-pk .td-row[data-s="0"][data-k="0"] .pp','Quatsch');await pg.dispatch_event('#duell-pk .td-row[data-s="0"][data-k="0"] .pp','change');assert 'nicht gefunden' in (await pg.evaluate(V))['st']
            await clk('tap');assert 'beide Clips' in (await pg.evaluate(V))['st']   # ohne Clips kein Start
            # Schlussfrage/erste Wahl fügen Wechsel ein
            async def seq():return (await pg.evaluate("()=>document.getElementById('duell-stepInfo').textContent"))
            assert '13 Schritte' in await seq(),await seq()
            await pg.select_option('#duell-last','0');assert '14 Schritte' in await seq();await pg.select_option('#duell-first','1');assert '14 Schritte' in await seq(),await seq()
            await pg.select_option('#duell-first','0');await pg.select_option('#duell-last','-1')
            await pg.set_input_files('#duell-f0',A);await pg.set_input_files('#duell-f1',B2);await pg.wait_for_timeout(700)
            async def run(n):
                await clk('tap');await pg.wait_for_timeout(1900)
                for i in range(n):await clk('tap');await pg.wait_for_timeout(260)
            await run(12);a=await pg.evaluate(V);assert 'Fertig' in a['k'],a
            await clk('tap');await pg.wait_for_timeout(400);t0=(await pg.evaluate(SV))['list'][0]['ts'];assert len(t0)==12,t0
            await run(3);await clk('play');await pg.wait_for_timeout(1500);a=await pg.evaluate(V);t1=(await pg.evaluate(SV))['list'][0]['ts'];print(a);assert t1==t0 and a['t'][0]<.2 and a['t'][1]<.2
            await run(2);await clk('reset');await pg.wait_for_timeout(1500);a=await pg.evaluate(V);assert not any(a['run']) and (await pg.evaluate(SV))['list'][0]['ts']==t0
            await pg.click('#duell-times button[data-k="p00"][data-d="0.5"]');assert abs((await pg.evaluate(SV))['list'][0]['ts']['p00']-t0['p00']-.5)<.11
            for s in('head','fin'):
                if s=='head':await clk('arr')
                await pg.click(f'#duell-arrSel button[data-k="{s}"]');await pg.wait_for_timeout(300);await shot('arr_'+s)
            await pg.click('#duell-arrSel button[data-k="p1"]');q=await pg.locator('#duellView .td-pick.r').bounding_box();x,y=q['x']+q['width']/2,q['y']+q['height']/2
            await pg.mouse.move(x,y);await pg.mouse.down();await pg.mouse.move(x-30,y+40,steps=5);await pg.mouse.up();l=(await pg.evaluate(SV))['lay'];print(l);assert l['p1']['x']<-5 and l['p1']['y']>3
            await clk('arrR');assert 'p1' not in (await pg.evaluate(SV))['lay'];await clk('arr')
            await pg.evaluate("()=>{const i=document.getElementById('duell-autoSec');i.value=0.1;i.onchange()}");await clk('auto');await pg.wait_for_timeout(16500);a=await pg.evaluate(V);assert 'Fertig' in a['step'],a;await shot('auto_end')
            await clk('reset');await pg.wait_for_timeout(500);pg.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
            await pg.click('#duell-del');await pg.wait_for_timeout(200);assert len((await pg.evaluate(SV))['list'])==1
        else:
            two=MODE!='one';n=12 if two else 7
            if not two:await seg('two',0)
            if MODE=='full':await seg('view','full')
            await pg.set_input_files('#duell-f0',A)
            if two:await pg.set_input_files('#duell-f1',B2)
            await pg.wait_for_timeout(700);await fill()   # Pokémon nach dem Clip
            await clk('tap');await pg.wait_for_timeout(120);await shot('0vs');await pg.wait_for_timeout(1900);prev=None
            for i in range(n):
                lab=(await pg.evaluate(V))['k'];await clk('tap');await pg.wait_for_timeout(120);a=await pg.evaluate(V)
                if two:assert sum(a['run'])==1,a
                if 'Wechsel' in lab:assert a['run']!=prev,(lab,a)
                prev=a['run'];await pg.wait_for_timeout(1000)
            a=await pg.evaluate(V);print(a);assert 'Fertig' in a['k'] and a['on']==6
            await clk('tap');await pg.wait_for_timeout(700);ts=(await pg.evaluate(SV))['list'][0]['ts'];print(ts);assert len(ts)==n
            await clk('rec');await pg.wait_for_timeout(500);await shot('big')
            await pg.evaluate("()=>document.querySelector('#duellView .hbw-float button').click()")
            t0=asyncio.get_event_loop().time();seen=set();i=0
            while asyncio.get_event_loop().time()-t0<30:
                a=await pg.evaluate(V);s=a['step'].split(' –')[0]
                if s not in seen and s.startswith(('Schritt','Fertig')):seen.add(s);await pg.wait_for_timeout(850);await shot(f'p{i:02d}');i+=1
                if s.startswith('Fertig'):await pg.wait_for_timeout(1300);await shot('ende');break
                await pg.wait_for_timeout(60)
            a=await pg.evaluate(V);print(len(seen),a);assert len(seen)>=n and 'Fertig' in a['step']
            # Schritte liefen an den getippten Stellen: Clips stehen am Ende nicht vor der letzten Zeit
            assert a['t'][0]>=max(v for k,v in ts.items() if k in('p00','p01','p02'))-.05
            await openT();d=(await pg.evaluate(SV))['list'][0];assert d['ts']==ts and d['p'][1][1]=={'p':143,'w':'blockiert die Tür','st':1}
        print('Fehler:',e);assert not e;await b.close();print('OK',MODE)
asyncio.run(main())
