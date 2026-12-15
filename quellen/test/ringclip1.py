# v575/576 Ringe Shorts: Kamera-Clip als Hintergrund (ersetzt Voiceover im Takt) + Anordnen (Ringe mit Teamer / Ladebalken), Mittelkreis erst mit dem ersten Ring
# Aufruf: python3 ringclip1.py <video.webm>
import asyncio,sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
CLIP=sys.argv[1]
KADER=[{'id':i,'name':NAMES.get(i,'P%d'%i),'ring':k%4} for k,i in enumerate([1,4,6,7,25,94,129,130,143,150])]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport={'width':1024,'height':1366})
        e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        await setup(pg);await pg.goto('file://'+OUT)
        await pg.evaluate("([n,k])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('presets',JSON.stringify({Test:k}));localStorage.setItem('pring-format','shorts');localStorage.removeItem('pring-lay-shorts')}",[names(),KADER])
        await pg.reload();await pg.wait_for_timeout(300)
        await pg.evaluate("()=>showMainAppView('pokemonRinge')");await pg.wait_for_timeout(800)
        J=lambda s:pg.evaluate(s)
        assert await J("()=>!document.getElementById('pringClipRow').hidden"),'Clip-Zeile fehlt im Shorts-Format'
        await J("()=>{const s=document.getElementById('pringPSel');s.value='Test';document.getElementById('pringPLoad').click()}");await pg.wait_for_timeout(600)
        await pg.set_input_files('#pringClipF',CLIP);await pg.wait_for_timeout(800)
        st=await J("()=>({cls:document.getElementById('pringWrap').className,bg:document.getElementById('pringBg').value,info:document.getElementById('pringClipInfo').textContent,vo:document.getElementById('pringTkVoInfo').textContent,voBtn:document.getElementById('pringTkVo').hidden})")
        print(st);assert 'clipbg' in st['cls'] and 'noclip' not in st['cls'] and st['bg']=='clip' and '0:30' in st['info'] and 'Kamera-Clip' in st['vo'] and st['voBtn'],st
        await pg.wait_for_timeout(700);op=await J("()=>getComputedStyle(document.getElementById('pringMid')).opacity");print('Mittelkreis vor den Ringen',op);assert op=='0',op
        await J("()=>document.getElementById('pringAllBack').click()")   # v577: Shorts-Kader startet leer
        for i in range(4):await J("()=>document.getElementById('pringRingPlus').click()")
        await pg.wait_for_timeout(700);op=await J("()=>getComputedStyle(document.getElementById('pringMid')).opacity");print('mit Ringen',op);assert op=='1',op
        await J("()=>document.getElementById('pringAllSend').click()");await J("()=>document.getElementById('pringTeamBtn').click()")
        await pg.wait_for_timeout(1500)
        await J("()=>{const c=[...document.querySelectorAll('#pringList .card')];c[0].querySelector('[data-a=team]').click();c[1].querySelector('[data-a=team]').click();}")
        await J("()=>{const x=document.getElementById('pringLoadOn');if(!x.checked){x.checked=true;x.onchange()}}")
        await pg.wait_for_timeout(2500)
        w=pg.locator('#pringWrap');await w.screenshot(path=os.path.join(SHOTS,'ringclip_0.png'))
        # Anordnen
        await J("()=>document.getElementById('pringArrBtn').click()");await pg.wait_for_timeout(300)
        bb=await w.bounding_box();u=bb['width']/1170
        cx,cy=bb['x']+515*u,bb['y']+994*u
        # Ringe (Rand des Rahmens, außerhalb des Teamers) nach unten ziehen
        sx,sy=cx+385*u,cy
        await pg.mouse.move(sx,sy);await pg.mouse.down()
        for k in range(1,11):await pg.mouse.move(sx,sy+500*u*k/10);await pg.wait_for_timeout(20)
        await pg.mouse.up()
        await J("()=>{const s=document.getElementById('pringArrS');s.value=70;s.oninput()}")
        await J("()=>document.querySelector('#pringArrSel [data-k=load]').click()")
        await J("()=>{const s=document.getElementById('pringArrS');s.value=60;s.oninput()}")
        await w.screenshot(path=os.path.join(SHOTS,'ringclip_arr.png'))
        await J("()=>document.getElementById('pringArrDone').click()");await pg.wait_for_timeout(1500)
        lay=json.loads(await J("()=>localStorage.getItem('pring-lay-shorts')"));print('lay',lay)
        assert abs(lay['rings']['y']-500)<30 and abs(lay['rings']['s']-.7)<.01,lay
        assert lay['load']['s']==.6,lay
        # Lage prüfen: Team-Pokémon im Teamer, Ring-Pokémon in den Ringen
        r=await J("""()=>{const w=document.getElementById('pringWrap').getBoundingClientRect();const c=e=>{const r=e.getBoundingClientRect();return[(r.left+r.width/2-w.left)/w.width*1170,(r.top+r.height/2-w.top)/w.width*1170,r.width/w.width*1170]};
          const t=c(document.getElementById('pringTeamer')),g=c(document.getElementById('pringRings'));
          const ms=[...document.querySelectorAll('#pringScene canvas')].filter(x=>x.style.display!=='none').map(c);return{t,g,ms}}""")
        t,g=r['t'],r['g'];print('Teamer',t,'Ringe',g)
        team=[m for m in r['ms'] if ((m[0]-t[0])**2+(m[1]-t[1])**2)**.5<t[2]/2]
        ring=[m for m in r['ms'] if ((m[0]-g[0])**2+(m[1]-g[1])**2)**.5<g[2]/2]
        print('im Teamer',len(team),'in den Ringen',len(ring),'Größe Team',[round(m[2]) for m in team])
        assert abs(t[0]-g[0])<3 and abs(t[1]-g[1])<3,'Teamer nicht auf den Ringen'
        assert len(ring)==10,ring
        assert sum(1 for m in ring if abs(m[2]-150*.7)<4)==2,ring
        await w.screenshot(path=os.path.join(SHOTS,'ringclip_1.png'))
        # Zoom auf ein Ring-Pokémon und zurück
        await J("()=>[...document.querySelectorAll('#pringList .card')][4].querySelector('[data-a=zoom]').click()")
        await pg.wait_for_timeout(1200);await w.screenshot(path=os.path.join(SHOTS,'ringclip_zoomin.png'))
        for k in range(60):
            if await J("()=>!document.getElementById('pringZoomEnd').hidden"):break
            await pg.wait_for_timeout(200)
        await w.screenshot(path=os.path.join(SHOTS,'ringclip_zoom.png'))
        await J("()=>document.getElementById('pringZoomEnd').click()");await pg.wait_for_timeout(3500)
        await w.screenshot(path=os.path.join(SHOTS,'ringclip_2.png'))
        # Einklopfen: Clip startet nach dem Countdown von vorn
        await J("()=>{document.getElementById('pringTakt').open=true;document.getElementById('pringTkRec').click()}")
        await pg.wait_for_timeout(1500)
        c0=await J("()=>{const v=document.getElementById('pringClipV');return[v.paused,v.currentTime]}");print('vor Start',c0)
        await pg.wait_for_timeout(4500)
        c1=await J("()=>{const v=document.getElementById('pringClipV');return[v.paused,v.currentTime]}");print('Einklopfen',c1)
        assert not c1[0] and 1<c1[1]<5,c1
        await J("()=>document.getElementById('pringTkNext').click()");await pg.wait_for_timeout(1500)
        await J("()=>document.getElementById('pringTkRec').click()");await pg.wait_for_timeout(300)
        c2=await J("()=>document.getElementById('pringClipV').paused");assert c2,'Clip läuft nach dem Einklopfen weiter'
        # Format Video: Clip aus, Anordnung wirkt nicht
        await J("()=>document.querySelector('#pringFmt [data-f=video]').click()");await pg.wait_for_timeout(600)
        v=await J("()=>({cls:document.getElementById('pringWrap').className,tr:document.getElementById('pringRings').getAttribute('transform'),vo:document.getElementById('pringTkVoInfo').textContent,opt:document.querySelector('#pringBg option[value=clip]').hidden})")
        assert await J("()=>document.getElementById('pringMid').style.opacity")=='','Mittelkreis im Video-Format versteckt'
        print(v);assert 'clipbg' not in v['cls'] and not v['tr'] and 'Kamera' not in v['vo'] and v['opt'],v
        await J("()=>document.querySelector('#pringFmt [data-f=shorts]').click()");await pg.wait_for_timeout(600)
        v=await J("()=>({cls:document.getElementById('pringWrap').className,tr:document.getElementById('pringRings').getAttribute('transform')})")
        print(v);assert 'clipbg' in v['cls'] and v['tr'],v
        assert not e,e;print('ok');await b.close()
asyncio.run(main())
