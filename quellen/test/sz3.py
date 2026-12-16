# v582: Szenario-Team – (1) Stapel nach erneutem Durchlauf sichtbar (Fehler: Klasse „gone“ blieb hängen),
# (2) ✥ Anordnen: Stapel per Finger verschieben + Größe, gespeichert, Ablauf nutzt die Lage, (3) Szenario-Karten laden.
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
STG="()=>{const s=document.querySelector('#szenarioView .hbw-stage').getBoundingClientRect();return s}"
def frac(sel):return "()=>{const s=document.querySelector('#szenarioView .hbw-stage').getBoundingClientRect(),c=document.querySelector('#szenarioView "+sel+"').getBoundingClientRect();return [(c.left-s.left)/s.width,(c.right-s.left)/s.width,(c.top-s.top)/s.height,(c.bottom-s.top)/s.height].map(x=>Math.round(x*1000)/1000)}"
async def steps(pg,n):
    for k in range(n):
        await pg.evaluate("()=>document.getElementById('szenario-next').click()")
        for t in range(120):
            await pg.wait_for_timeout(100)
            if not await pg.evaluate("()=>document.getElementById('szenario-next').disabled"):break
        await pg.wait_for_timeout(200)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':1500})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("n=>localStorage.setItem('deNames',JSON.stringify(n))",names())
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('szenario')");await pg.wait_for_timeout(1200)
        st=pg.locator('#szenarioView .hbw-stage')
        await steps(pg,14);await pg.wait_for_timeout(5500)
        print('Ende, Stapel-Klasse:',await pg.evaluate("()=>document.querySelector('#szenarioView .sz-stk').className"))
        # (1) zurück + erneut: Stapel muss sichtbar sein
        await pg.evaluate("()=>document.getElementById('szenario-reset').click()");await pg.wait_for_timeout(800)
        await steps(pg,4)
        op=await pg.evaluate("()=>getComputedStyle(document.querySelector('#szenarioView .sz-stk')).opacity");n=await pg.evaluate("()=>document.querySelectorAll('#szenarioView .sz-stk .sz-c').length")
        print('2. Durchlauf: Stapel-Deckkraft',op,'Karten',n);assert float(op)>0.9 and n==2
        await st.screenshot(path=os.path.join(SHOTS,'sz3_run2.png'))
        await pg.evaluate("()=>document.getElementById('szenario-reset').click()");await pg.wait_for_timeout(800)
        # (2) Anordnen
        await pg.evaluate("()=>{const g=document.getElementById('szenario-arr').closest('.grp');if(g&&g.classList.contains('fold'))g.querySelector('h3,.gh,summary,.grpH')?.click();document.getElementById('szenario-arr').click()}")
        await pg.wait_for_timeout(400);await st.screenshot(path=os.path.join(SHOTS,'sz3_arr0.png'))
        for k in ['.sz-fan','.sz-stk','.sz-stamp','.sz-grid']:print('Grundlage',k,await pg.evaluate(frac(k)))
        await pg.evaluate("()=>document.querySelector('#szenario-arrSel button[data-k=stk]').click()")
        s=await pg.evaluate("()=>{const r=document.querySelector('#szenarioView .sz-stk').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}")
        R=await pg.evaluate("()=>{const r=document.querySelector('#szenarioView .hbw-stage').getBoundingClientRect();return [r.width,r.height]}")
        await pg.mouse.move(s[0],s[1]);await pg.mouse.down();await pg.mouse.move(s[0]+R[0]*0.5,s[1]-R[1]*0.3,steps=8);await pg.mouse.up()
        await pg.evaluate("()=>{const e=document.getElementById('szenario-arrS');e.value=70;e.oninput()}")
        bb=await pg.evaluate(frac('.sz-stk'));print('Stapel verschoben:',bb)
        lay=await pg.evaluate("()=>JSON.parse(localStorage.getItem('hbw-szenario')).lay");print('gespeichert:',lay)
        assert lay['stk']['x']>40 and lay['stk']['y']<-20 and abs(lay['stk']['s']-0.7)<1e-6
        await st.screenshot(path=os.path.join(SHOTS,'sz3_arr1.png'))
        await pg.evaluate("()=>document.getElementById('szenario-arr').click()");await pg.wait_for_timeout(300)
        await steps(pg,4);r=await pg.evaluate("()=>{const s=document.querySelector('#szenarioView .hbw-stage').getBoundingClientRect(),c=document.querySelector('#szenarioView .sz-stk .sz-c:last-child').getBoundingClientRect();return [(c.left+c.width/2-s.left)/s.width,(c.top+c.height/2-s.top)/s.height]}")
        print('Karte landet im verschobenen Stapel bei',r);assert r[0]>0.5 and r[1]<0.5
        await st.screenshot(path=os.path.join(SHOTS,'sz3_run3.png'))
        await pg.evaluate("()=>document.getElementById('szenario-reset').click()");await pg.wait_for_timeout(800)
        # (3) Szenario-Karten
        await pg.evaluate("()=>{const s=document.getElementById('szenario-tpl');s.value='zombie';s.onchange()}");await pg.wait_for_timeout(300)
        n=await pg.evaluate("()=>document.querySelectorAll('#szenarioView .sz-pc').length");print('Szenario-Karten:',n);assert n==2
        await pg.evaluate("()=>document.querySelectorAll('#szenarioView .sz-pc')[0].click()");await pg.wait_for_timeout(300)
        t=await pg.evaluate("()=>[document.getElementById('szenario-t').value,document.querySelector('#szenarioView .sz-pc.on b').textContent]");print('geladen:',t);assert t==['Einsame Insel','Einsame Insel']
        await pg.locator('#szenario-list').screenshot(path=os.path.join(SHOTS,'sz3_list.png'))
        print('Fehler:',e);assert not e;await b.close()
asyncio.run(main())
