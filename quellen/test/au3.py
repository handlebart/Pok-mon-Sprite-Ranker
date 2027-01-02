"""Auslese v662: Überschrift anordnen (ziehen, zwei Finger, Regler, mittig, Standard, nach Neuladen gleich, Ende beim Start). Aufruf: python3 au3.py [video.webm]"""
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
MONS=[{'id':1,'name':'Bisasam','c':0},{'id':4,'name':'Glumanda','c':1},{'id':7,'name':'Schiggy','c':2},{'id':25,'name':'Pikachu','c':3}]
R="""()=>{const s=document.getElementById('au-stage').getBoundingClientRect(),r=document.querySelector('#au-brand b').getBoundingClientRect(),g=document.createRange();g.selectNodeContents(document.querySelector('#au-brand b'));const t=g.getBoundingClientRect();
 return {x:(t.left+t.width/2-s.left)/s.width,y:(t.top+t.height/2-s.top)/s.height,w:t.width/s.width,sx:s.left,sy:s.top,sw:s.width,sh:s.height,ls:localStorage.getItem('auslese-brand'),arr:document.getElementById('au-stage').classList.contains('brarr')}}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,args=['--autoplay-policy=no-user-gesture-required'])
        for name,vp in (('ipad',{'width':1180,'height':820}),('iphone',{'width':390,'height':844})):
            c=await b.new_context(viewport=vp,has_touch=True);pg=await c.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
            await setup(pg)
            if os.environ.get('HB_BANGERS'):
                import base64;f=base64.b64encode(open(os.environ['HB_BANGERS'],'rb').read()).decode()
                await pg.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='@font-face{font-family:Bangers;src:url(data:font/woff2;base64,%s)}';document.head.appendChild(s)})"%f)
            await pg.goto('file://'+OUT)
            await pg.evaluate("([n,m])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('auslese-folgen',JSON.stringify({Test:{mons:m,texts:{}}}));localStorage.setItem('auslese-countdown',JSON.stringify({on:false,speed:'1000',intro:true}))}",[names(),MONS])
            async def op():
                await pg.reload();await pg.evaluate("()=>{showMainAppView('auslese');document.getElementById('au-gSel').value='Test';document.getElementById('au-gLoad').click();}");await pg.wait_for_timeout(700)
            G=lambda:pg.evaluate(R)
            async def drag(a,d):
                await pg.mouse.move(*a);await pg.mouse.down();await pg.mouse.move(a[0]+d[0],a[1]+d[1],steps=5);await pg.mouse.up()
            await op();r0=await G();mid=(r0['sx']+r0['sw']/2,r0['sy']+r0['sh']*.5)
            await drag(mid,(0,40));assert abs((await G())['y']-r0['y'])<.001,'zieht ohne Anordnen'
            await pg.click('#au-brArr');await drag(mid,(-r0['sw']*.1,r0['sh']*.2));r=await G()
            assert abs(r['x']-r0['x']+.1)<.01 and abs(r['y']-r0['y']-.2)<.01,(r0,r)
            cd=await c.new_cdp_session(pg);T=lambda t,d:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':mid[0]-k*d,'y':mid[1],'id':i} for i,k in enumerate((1,-1))] if d else []})
            await T('touchStart',60)
            for d in (55,50,45,42):await T('touchMove',d)
            await T('touchEnd',0);r2=await G();print(name,'Größe nach zwei Fingern',round(r2['w']/r0['w'],2),r2['ls']);assert abs(r2['w']/r['w']-.7)<.03 and abs(r2['x']-r['x'])<.02,(r,r2)
            await pg.screenshot(path=f'{SHOTS}/au3_{name}.png')
            await op();r3=await G();assert abs(r3['x']-r2['x'])<.01 and abs(r3['y']-r2['y'])<.01 and abs(r3['w']-r2['w'])<.01,(r2,r3)
            await pg.click('#au-brArr');await pg.evaluate("()=>{const s=document.getElementById('au-brS');s.value=140;s.dispatchEvent(new Event('input'))}");await pg.click('#au-brMid');r4=await G();assert abs(r4['w']/r0['w']-1.4)<.03 and abs(r4['x']-r0['x'])<.02,r4
            await pg.click('#au-brStd');r5=await G();assert r5['ls'] is None and abs(r5['y']-r0['y'])<.005,r5
            if len(sys.argv)>1:await pg.set_input_files('#au-taClipF',sys.argv[1]);await pg.wait_for_timeout(500)
            await pg.click('#au-taRec');await pg.wait_for_timeout(600);assert not (await G())['arr'];assert await pg.is_hidden('#au-brBox')
            assert not e,e;await c.close()
        await b.close();print('OK')
asyncio.run(main())
