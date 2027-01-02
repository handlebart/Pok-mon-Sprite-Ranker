"""Auslese v663: Im Bild bleiben – Ausschnitt + Platz anpassen, Flug nach dem Übergang, Überschrift weicht aus, Clipende = Standbild, aus = wie vorher.
Aufruf: python3 au4.py <video.webm, ca. 20 s>"""
import asyncio,sys,os,base64
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
MONS=[{'id':i,'name':n,'c':c} for i,n,c in ((1,'Bisasam',0),(4,'Glumanda',1),(7,'Schiggy',2),(25,'Pikachu',3),(94,'Gengar',0),(6,'Glurak',1),(133,'Evoli',2),(143,'Relaxo',0),(150,'Mewtu',3))]
TX={'rule1':'Alle mit Flügeln fliegen raus!'}
G="""()=>{const q=i=>document.getElementById('au-'+i),s=q('stage').getBoundingClientRect(),v=q('clip'),r=q('faceRing'),b=r.getBoundingClientRect(),t=q('title'),g=document.createRange();g.selectNodeContents(t);const tb=g.getBoundingClientRect(),k=1080/s.width;
return {ring:!r.hidden,x:(b.left+b.width/2-s.left)*k,y:(b.top+b.height/2-s.top)*k,w:b.width*k,h:b.height*k,face:v.classList.contains('face'),still:!q('faceStill').hidden,ct:v.currentTime,paused:v.paused,title:t.textContent,tr:(tb.right-s.left)*k,tl:(tb.left-s.left)*k,sx:s.left,sy:s.top,sw:s.width,sh:s.height,ls:localStorage.getItem('auslese-gesicht'),st:q('taState').textContent,clip:q('stage').classList.contains('clip')}}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,args=['--autoplay-policy=no-user-gesture-required'])
        async def one(name,vp,full):
            c=await b.new_context(viewport=vp,has_touch=True);pg=await c.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
            await setup(pg);await pg.goto('file://'+OUT)
            await pg.evaluate("([n,m])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('auslese-folgen',JSON.stringify({Test:{mons:m,texts:{rule1:'Alle mit Flügeln fliegen raus!'}}}));localStorage.setItem('auslese-countdown',JSON.stringify({on:true,speed:'800',intro:true}))}",[names(),MONS])
            async def op():
                await pg.reload();await pg.evaluate("()=>{showMainAppView('auslese');document.getElementById('au-gSel').value='Test';document.getElementById('au-gLoad').click();}");await pg.wait_for_timeout(700)
                await pg.evaluate("()=>{const r=document.getElementById('au-rule1');r.value='Alle mit Flügeln fliegen raus!';r.dispatchEvent(new Event('input'))}")
                await pg.set_input_files('#au-taClipF',sys.argv[1]);await pg.wait_for_timeout(700)
            g=lambda:pg.evaluate(G);shot=lambda n:pg.screenshot(path=f'{SHOTS}/au4_{name}_{n}.png')
            await op();assert not (await g())['ring']
            await pg.click('#au-fcOn');await pg.wait_for_timeout(500);r=await g();assert r['ring'] and r['clip'] and not r['face'],r
            mid=(r['sx']+r['sw']/2,r['sy']+r['sh']/2)
            await pg.mouse.move(*mid);await pg.mouse.down();await pg.mouse.move(mid[0],mid[1]+r['sh']*.04,steps=4);await pg.mouse.up()
            q=await g();assert abs(q['y']-r['y']-1920*.04)<4,(r,q)
            cd=await c.new_cdp_session(pg);T=lambda t,d:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':mid[0]-k*d,'y':mid[1],'id':i} for i,k in enumerate((1,-1))] if d else []})
            await T('touchStart',50)
            for d in (48,45):await T('touchMove',d)
            await T('touchEnd',0);q2=await g();assert abs(q2['w']/q['w']-.9)<.03,(q,q2)
            await pg.evaluate("()=>{const s=document.getElementById('au-fcT');s.value=500;s.dispatchEvent(new Event('input'))}");await pg.wait_for_timeout(500);assert (await g())['ct']>8
            await shot('1');await pg.click('#au-taRec');await pg.wait_for_timeout(200);assert (await g())['paused'],'Start trotz Anpassen'
            await pg.click('#au-fc2');await pg.wait_for_timeout(900);a=await g();print(name,'Platz',{k:round(a[k]) for k in('x','y','w','h','tl','tr')});assert a['face'] and a['title'] and a['tr']<a['x']-a['w']/2 and a['x']+a['w']/2<1027 and a['y']-a['h']/2>240,a
            await shot('2');await pg.click('#au-fcArr');await pg.wait_for_timeout(900);z=await g();assert not z['ring'] and z['ct']<.2 and z['clip'] and not z['title'],z
            await op();assert (await g())['ls']==z['ls']
            if not full:assert not e,e;await c.close();return
            await pg.click('#au-taRec')
            async def at(t):
                while (await g())['ct']<t:await pg.wait_for_timeout(15)
            await at(1);assert not (await g())['face'];await at(3);await pg.click('#au-taTap')
            seen=[]
            while True:
                x=await g()
                if x['ring']:seen.append((round(x['x']),round(x['y']),round(x['w'])))
                if x['ct']>5.6:break
                await pg.wait_for_timeout(60)
                if len(seen)==6:await shot('flug')
            print('Flug',seen[:3],'…',seen[-1]);assert abs(seen[-1][0]-a['x'])<4 and abs(seen[-1][1]-a['y'])<4 and seen[0][0]<700,seen
            await at(8);await pg.click('#au-taTap');await at(8.6);await shot('cd');await at(13);await shot('regel');r=await g();assert r['face'] and not r['paused'] and r['tr']<r['x']-r['w']/2,r
            await pg.click('#au-taTap');await pg.wait_for_timeout(900);await shot('iris')
            await pg.click('#au-taStop');await pg.wait_for_timeout(2500);r=await g();assert not r['ring'] and r['clip'],r
            await pg.click('#au-taPlay');await at(6);assert (await g())['face']
            while not 'Fertig' in (await g())['st']:await pg.wait_for_timeout(100)
            while not (await g())['still']:await pg.wait_for_timeout(100)
            await pg.wait_for_timeout(500);r=await g();assert r['ring'] and r['still'] and not r['face'];await shot('ende')
            await pg.click('#au-reset');await pg.wait_for_timeout(700);r=await g();assert not r['ring'] and not r['still'] and r['ct']<.2,r
            await pg.click('#au-fcOn');await pg.click('#au-taPlay');await at(6);r=await g();assert not r['ring'] and not r['face'] and abs((r['tl']+r['tr'])/2-475)<4,r
            assert not e,e;await c.close()
        await asyncio.gather(one('ipad',{'width':1180,'height':820},True),one('iphone',{'width':390,'height':844},False))
        await b.close();print('OK')
asyncio.run(main())
