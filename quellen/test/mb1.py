# v654 Ringe (Shorts): Vergleichsbild im Mittelkreis – Einschlag, von selbst weg beim Teamer, Umschalten, Einklopfen + Abspielen, Bild aus dem Video-Kader
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
IDS=[1,4,6,7,25,94,129,130]
K=[{'id':i,'name':NAMES[i],'ring':k%4} for k,i in enumerate(IDS)]
IMG="""async()=>{const db=await new Promise((r,j)=>{const q=indexedDB.open('pring-vo',2);q.onupgradeneeded=()=>{for(const s of['vo','img'])if(!q.result.objectStoreNames.contains(s))q.result.createObjectStore(s)};q.onsuccess=()=>r(q.result);q.onerror=j});
 const o={};for(const [n,c,t] of [['Glurak','#c0392f','A'],['Gengar','#6a55a0','B']]){const v=document.createElement('canvas');v.width=600;v.height=500;const x=v.getContext('2d');x.fillStyle=c;x.fillRect(0,0,600,500);x.fillStyle='#fff';x.font='bold 300px sans-serif';x.textAlign='center';x.fillText(t,300,350);
  const b=await new Promise(r=>v.toBlob(r));await new Promise(r=>{const q=db.transaction('img','readwrite');q.objectStore('img').put(b,'Asterix|'+n);q.oncomplete=r});o['Asterix|'+n]={x:0,y:0,z:1,cap:'',when:0}}
 localStorage.setItem('pring-vgl',JSON.stringify(o));db.close()}"""
async def prep(pg,ev=None):
    await pg.evaluate("([n,k,t])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('presets',JSON.stringify({Short:k.slice(0,6),Asterix:k}));localStorage.setItem('pring-format','shorts');if(t)localStorage.setItem('pring-takt',JSON.stringify({Lauf:{kader:'Short',set:{spin:true,tGlow:false,zs:1},off:250,ev:t}}))}",[names(),K,ev])
    await pg.evaluate(IMG)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport={'width':1024,'height':1366})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)));pg.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
        await setup(pg);await pg.goto('file://'+OUT);await prep(pg);await pg.reload();J=pg.evaluate
        await J("()=>showMainAppView('pokemonRinge')");await pg.wait_for_timeout(800)
        await J("()=>{window.C=n=>[...document.querySelectorAll('#pringList .card')].find(c=>c.querySelector('.nhead b').textContent===n);window.T=(n,a)=>C(n).querySelector('[data-a='+a+']').click();window.N=()=>document.querySelectorAll('.mbHost').length;const s=document.getElementById('pringPSel');s.value='Short';document.getElementById('pringPLoad').click();document.getElementById('pringAllBack').click();document.getElementById('pringTeamBtn').click()}")
        await pg.wait_for_timeout(1200)
        v=await J("()=>[...document.querySelectorAll('#pringList .card')].filter(c=>getComputedStyle(c.querySelector('[data-a=img]')).display!=='none').map(c=>c.querySelector('.nhead b').textContent).sort()");print('Knopf bei',v);assert v==['Gengar','Glurak'],v
        st=pg.locator('#pringWrap')
        await J("()=>T('Glurak','img')")
        for i in range(8):
            await st.screenshot(path=SHOTS+f'/mb_in{i}.png');await pg.wait_for_timeout(20)
        await pg.wait_for_timeout(700);await st.screenshot(path=SHOTS+'/mb_da.png')
        r=await J("()=>{const a=document.querySelector('.mbDisc').getBoundingClientRect(),m=document.getElementById('pringMid').getBoundingClientRect();return [a.x+a.width/2-m.x-m.width/2,a.y+a.height/2-m.y-m.height/2,a.width/m.width]}");print('Lage zum Mittelkreis',r);assert abs(r[0])<1 and abs(r[1])<1 and .97<r[2]<1.06,r
        await J("()=>T('Bisasam','team')");await pg.wait_for_timeout(700);assert await J("()=>N()")==1,'anderes Pokémon darf das Bild nicht schließen'
        await J("()=>T('Gengar','img')");await pg.wait_for_timeout(900);assert await J("()=>N()==1&&C('Gengar').querySelector('[data-a=img]').classList.contains('on')&&!C('Glurak').querySelector('[data-a=img]').classList.contains('on')"),'Wechsel'
        await J("()=>T('Gengar','team')");await pg.wait_for_timeout(150);await st.screenshot(path=SHOTS+'/mb_out.png');await pg.wait_for_timeout(600);assert await J("()=>N()")==0,'nicht ausgeblendet'
        await J("()=>{T('Glurak','img')}");await pg.wait_for_timeout(700);await J("()=>T('Glurak','img')");await pg.wait_for_timeout(600);assert await J("()=>N()")==0,'zweiter Tipp'
        # Video-Format: kein Knopf
        await J("()=>document.querySelector('#pringFmt [data-f=video]').click()");await pg.wait_for_timeout(300);assert await J("()=>getComputedStyle(C('Glurak').querySelector('[data-a=img]')).display")=='none'
        await J("()=>document.querySelector('#pringFmt [data-f=shorts]').click()")
        # Einklopfen + Abspielen
        await J("()=>document.getElementById('pringTkRec').click()");await pg.wait_for_timeout(4500)
        await J("()=>document.getElementById('pringAllBack').click()");await pg.wait_for_timeout(600);await J("()=>T('Glurak','img')");await pg.wait_for_timeout(900);await J("()=>T('Glurak','team')");await pg.wait_for_timeout(600)
        assert await J("()=>N()")==0;await J("()=>document.getElementById('pringTkRec').click()");await pg.wait_for_timeout(200)
        t=await J("()=>document.getElementById('pringTkCnt').textContent");print('Klicks',t);assert '3' in t,t
        await J("()=>{window.S=[];window.SI=setInterval(()=>{const c=C('Glurak');S.push(N()+(c&&c.querySelector('[data-a=team]').textContent==='Aus Team'?'T':''))},50);document.getElementById('pringTkCheck').click()}");await pg.wait_for_timeout(7000)
        s=await J("()=>[...new Set(S)]");print('Abspielen',s);assert '1' in s and s[-1]=='0T',s
        print('Fehler',e);assert not e;print('OK');await b.close()
if __name__=='__main__':asyncio.run(main())
