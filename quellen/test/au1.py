"""Auslese: Kamera-Clip statt Magenta (v573). Clip laden, mit Intro + Countdown „einzeln mittippen“ mittippen,
dann abspielen: Schritte synchron zur Clip-Zeit, Countdown-Zahlen zu den getippten Zeiten, Clip sichtbar bis zum Schnurrbart.
Aufruf: python3 au1.py <video.webm>   (Video ≥ 30 s; Chromium im Container spielt kein MP4)"""
import asyncio,sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
VID=sys.argv[1]
MONS=[{'id':1,'name':'Bisasam','c':0},{'id':4,'name':'Glumanda','c':1},{'id':7,'name':'Schiggy','c':2},{'id':25,'name':'Pikachu','c':3}]
# Seit v661 startet das Intro mit dem Clip (Zeit 0), getippt wird ab dem Übergang.
# Schritte: Intro, Start, je Runde Überschrift, 3, 2, 1, Regel, Rausfliegen  = 2 + 3*6 = 20
TIMES=[0,6.5]+[x for r in range(3) for x in (11.5+r*5.5,12.7+r*5.5,13.5+r*5.5,14.1+r*5.5,14.9+r*5.5,16.1+r*5.5)]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport={'width':1180,'height':820})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("([n,m])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('auslese-entwurf',JSON.stringify({mons:m,texts:{}}));"
                          "localStorage.setItem('auslese-folgen',JSON.stringify({Test:{mons:m,texts:{}}}));localStorage.setItem('auslese-countdown',JSON.stringify({on:true,speed:'tap',intro:true}))}",[names(),MONS])
        await pg.reload();await pg.wait_for_timeout(300)
        await pg.evaluate("()=>{showMainAppView('auslese');document.getElementById('au-gSel').value='Test';document.getElementById('au-gLoad').click();}")
        await pg.wait_for_timeout(800)
        # Magenta-Reste weg
        assert await pg.evaluate("()=>!document.getElementById('au-introPanel')&&![...document.querySelectorAll('#au-modes button')].some(b=>b.dataset.m==='intro')"),'Intro-Aufnahme noch da'
        assert await pg.evaluate("()=>document.getElementById('au-stage').classList.contains('clip')&&document.getElementById('au-stage').classList.contains('noclip')"),'Ruhebild ohne Clip'
        await pg.set_input_files('#au-taClipF',VID);await pg.wait_for_timeout(800)
        info=await pg.inner_text('#au-taClipInfo');print('Clip:',info);assert '0:30' in info,info
        await pg.screenshot(path=SHOTS+'/au1_idle.png')
        # ---- Mittippen ----
        await pg.click('#au-taRec');t0=await pg.evaluate("()=>performance.now()")
        for i,t in enumerate(TIMES):
            if i==0:continue
            while True:
                ct=await pg.evaluate("()=>document.getElementById('au-clip').currentTime")
                if ct>=t:break
                await pg.wait_for_timeout(20)
            await pg.click('#au-taTap')
            if i==3:
                await pg.wait_for_timeout(250);cd=await pg.evaluate("()=>[document.getElementById('au-cd').textContent,getComputedStyle(document.getElementById('au-cd')).opacity]")
                print('Countdown beim Mittippen (3):',cd);assert cd[0]=='3' and float(cd[1])>.9,cd
        await pg.wait_for_timeout(3500)
        tk=await pg.evaluate("()=>JSON.parse(localStorage.getItem('auslese-folgen')).Test.takt")
        print('Takt:',len(tk['ev']),'Schritte',tk['cdSpeed'],tk['clip'],[round(x/1000,2) for x in tk['ev']][:8])
        assert len(tk['ev'])==20 and tk['cdSpeed']=='tap' and tk['clip']=='clip.webm'
        d=[abs(a/1000-b) for a,b in zip(tk['ev'],TIMES)];assert max(d)<0.25,d
        # ---- Abspielen ----
        await pg.click('#au-reset');await pg.wait_for_timeout(600)
        await pg.click('#au-taPlay')
        log=[];seen=set()
        for k in range(3000):
            r=await pg.evaluate("()=>{const v=document.getElementById('au-clip'),st=document.getElementById('au-stage');return [v.currentTime,v.paused,st.classList.contains('clip'),document.getElementById('au-cd').textContent,+getComputedStyle(document.getElementById('au-cd')).opacity,document.querySelectorAll('#au-intro .isil').length,document.getElementById('au-taState').textContent]}")
            ct,paused,clipv,cdt,cdo,sil,stt=r
            if cdt and cdo>.5 and (round(ct),cdt) not in seen:
                seen.add((round(ct),cdt));log.append((round(ct,2),cdt))
            if 2.3<ct<3.2 and not any(x=='sil' for x in seen):seen.add('sil');print('t=2,5: Clip sichtbar',clipv,'Silhouetten',sil);assert clipv and sil>0;await pg.screenshot(path=SHOTS+'/au1_intro.png')
            if 13.1<ct<13.4 and 'cd2' not in seen:seen.add('cd2');await pg.screenshot(path=SHOTS+'/au1_cd2.png')
            if 9.6<ct<10.2 and 'post' not in seen:seen.add('post');print('t=10: Clip sichtbar',clipv,'(soll False)');assert not clipv and not paused
            if 'Fertig' in stt:print(stt);break
            await pg.wait_for_timeout(30)
        firsts={}
        for ct,n in log:
            firsts.setdefault(n,[]).append(ct)
        print('Countdown-Zahlen (Clip-Zeit):',log,stt)
        # Zahl n der Runde r erscheint ab der getippten Zeit
        for r in range(3):
            for j,n in enumerate('321'):
                want=TIMES[2+r*6+1+j];got=[c for c in firsts.get(n,[]) if want-0.3<c<want+0.6]
                assert got,(r,n,want,firsts.get(n))
        await pg.screenshot(path=SHOTS+'/au1_end.png')
        print('Fehler:',e);assert not e
        await b.close()
asyncio.run(main())
