"""Auslese v661: Überschrift + Intro ab Clip-Start, Intro vor dem Übergang fertig (kurz/lang), Abbrechen/Stopp/Zurück setzen Clip und Bühne auf Anfang.
iOS-Fehler wird nachgestellt: currentTime lässt sich nach dem ersten Abspielen nicht mehr zurücksetzen (nur neu laden hilft).
Aufruf: python3 au2.py <video.webm ≥ 20 s>"""
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
MONS=[{'id':1,'name':'Bisasam','c':0},{'id':4,'name':'Glumanda','c':1},{'id':7,'name':'Schiggy','c':2},{'id':25,'name':'Pikachu','c':3}]
ST="""()=>{const v=document.getElementById('au-clip'),s=document.getElementById('au-stage'),b=document.getElementById('au-brand'),c=getComputedStyle(b);
 return {t:v.currentTime,paused:v.paused,clip:s.classList.contains('clip'),brand:c.display!=='none'&&+c.opacity>.9,sil:document.querySelectorAll('#au-intro .isil').length,
 tiles:document.querySelectorAll('#au-tiles .tile').length,st:document.getElementById('au-taState').textContent,rec:document.getElementById('au-taRec').textContent}}"""
TK="()=>JSON.parse(localStorage.getItem('auslese-folgen')).Test.takt||null"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport={'width':1180,'height':820})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg)
        if os.environ.get('HB_BANGERS'):
            import base64;f=base64.b64encode(open(os.environ['HB_BANGERS'],'rb').read()).decode()
            await pg.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='@font-face{font-family:Bangers;src:url(data:font/woff2;base64,%s)}';document.head.appendChild(s)})"%f)
        await pg.add_init_script("""{const d=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'currentTime');
          Object.defineProperty(HTMLMediaElement.prototype,'currentTime',{configurable:true,get(){return d.get.call(this)},set(x){if(x<d.get.call(this)&&d.get.call(this)>.3)return;d.set.call(this,x)}})}""")
        await pg.goto('file://'+OUT)
        await pg.evaluate("([n,m])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('auslese-folgen',JSON.stringify({Test:{mons:m,texts:{}}}));"
                          "localStorage.setItem('auslese-countdown',JSON.stringify({on:false,speed:'1000',intro:true}))}",[names(),MONS])
        await pg.reload();await pg.evaluate("()=>{showMainAppView('auslese');document.getElementById('au-gSel').value='Test';document.getElementById('au-gLoad').click();}")
        await pg.set_input_files('#au-taClipF',sys.argv[1]);await pg.wait_for_timeout(4000)
        S=lambda:pg.evaluate(ST)
        async def at(t):
            while (await S())['t']<t:await pg.wait_for_timeout(15)
        async def atStart(w):
            for _ in range(300):
                s=await S()
                if s['paused'] and s['t']<.1 and s['clip'] and s['brand'] and not s['sil'] and not s['tiles'] and s['rec']=='● Mittippen' and not await pg.is_disabled('#au-taRec'):print('  auf Anfang nach',w,'|',s['st']);return
                await pg.wait_for_timeout(20)
            raise AssertionError((w,s))
        # 1) mitten im Intro abbrechen, sofort neu
        await pg.click('#au-taRec');await at(1.2);s=await S();assert s['brand'] and s['sil']>0,s
        await pg.screenshot(path=SHOTS+'/au2_intro.png')
        await pg.click('#au-taRec');await atStart('Abbrechen im Intro');assert await pg.evaluate(TK) is None
        # 2) früher Übergang (2 s): Intro bricht ab; nach Runde 1 „Zurück auf Anfang“
        await pg.click('#au-taRec');await pg.wait_for_timeout(200);assert (await S())['t']<.8
        await at(2);await pg.click('#au-next');await pg.wait_for_timeout(700);s=await S();assert not s['brand'],s
        await at(6);await pg.click('#au-taTap');await pg.wait_for_timeout(300);await pg.click('#au-reset');await atStart('Zurück auf Anfang')
        # 3) Stopp behält Tipps
        await pg.click('#au-taRec');await at(9);await pg.click('#au-taTap');await at(13);await pg.click('#au-taTap');await pg.wait_for_timeout(200);await pg.click('#au-taStop');await atStart('Stopp')
        tk=await pg.evaluate(TK);print('Takt',tk['ev']);assert tk['ev'][0]==0 and len(tk['ev'])==3 and abs(tk['ev'][1]-9000)<300
        # 4) Abspielen mit Übergang bei 9 / 2,5 s: Intro gestreckt / gestaucht, vorher fertig
        for tr in (9000,2500):
            await pg.evaluate("x=>{const g=JSON.parse(localStorage.getItem('auslese-folgen'));g.Test.takt.ev=[0,x,x+4500];localStorage.setItem('auslese-folgen',JSON.stringify(g));document.getElementById('au-gLoad').click()}",tr)
            await pg.wait_for_timeout(500);await pg.click('#au-taPlay');last=None
            while True:
                s=await S()
                if s['sil']==1 and last is None:last=s['t']
                if not s['brand']:gone=s['t'];break
                await pg.wait_for_timeout(15)
            d=(await pg.evaluate("()=>window.auTaGet().dur"))[0]
            print('  Übergang',tr,'| letzte Silhouette ab',last,'| Intro-Dauer',d,'| Überschrift weg',round(gone,2))
            assert last and last<tr/1000 and d<tr-200 and tr/1000<=gone<tr/1000+.5
            if tr==9000:assert d>8000
            if tr==9000:await pg.click('#au-taStop');await atStart('Stopp beim Abspielen')
            else:
                for _ in range(400):
                    s=await S()
                    if 'Fertig' in s['st']:break
                    await pg.wait_for_timeout(50)
                print('  Ende:',s['st']);assert 'Fertig – alles' in s['st'],s
        # 5) neuer Anlauf abgebrochen: alter Takt bleibt
        await pg.click('#au-taRec');await pg.wait_for_timeout(1000);s=await S();print('  Neustart bei laufendem Clip:',s['st']);
        if s['rec'].startswith('✕'):await pg.click('#au-taRec')
        await atStart('Abbrechen');assert (await pg.evaluate(TK))['ev'][1]==2500
        # 6) von Hand: Start, im Intro „Weiter“
        await pg.click('#au-next');await pg.wait_for_timeout(1000);assert (await S())['sil']>0;await pg.click('#au-next');await pg.wait_for_timeout(4500);s=await S();assert s['tiles']==4,s
        await pg.click('#au-reset');await atStart('Zurück (Hand)')
        print('Fehler:',e);assert not e;await b.close();print('OK')
asyncio.run(main())
