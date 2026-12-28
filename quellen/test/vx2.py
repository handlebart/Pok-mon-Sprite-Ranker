"""v638 🎞 Video erstellen: ganzer getippter Ablauf als Datei (Custom-Shiny). Aufbau wie der Gengar-Short des Nutzers.
Prüft Datei (ffprobe), Tonlage gegen den Clip, gespeicherten Stand, Zustand danach (Probe/Bühne gehen weiter) und legt einen Bilderbogen ab.
Aufruf: python3 vx2.py <clip.mp4|mov, H.264> [voll|klein|stage|fade|flash|cloud|arc|circ|out|stop|direkt]   (HB_BANGERS, HB_LILITA = Schriften; ffmpeg nötig)
voll = Mega/Giga in 3D, Sammelkreise, Farbkreise, Wischer · klein = kurzer Ablauf · übrige = klein mit dem genannten Wechsel/Abzeichen/Übergang. Zeiten: HB_TS="4.3,9,13" """
import asyncio,sys,os,base64,json,subprocess,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
VID=sys.argv[1];M=sys.argv[2] if len(sys.argv)>2 else 'voll'
DU=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',VID]))
FULL=M=='voll';TS=[float(x) for x in os.environ['HB_TS'].split(',')] if os.environ.get('HB_TS') else [4.3,10,15,20,25.5,31,38] if FULL else [2,4.2,7.2]
S={'id':94,'home':94,'src':'art','sOn':True,'dv613':1,'hq':1,'bd':1,'bdA':2,'cam':1,'col':1,'pal':True,'palL':'arc','fxWs':'liq','trans':'liquid','bgm':'lofi'}
if FULL:S['stl']={'94':[{'k':'orig','on':True,'wp':1},{'k':'art','on':True,'wp':1},{'k':'px','on':True,'wp':1},{'k':'3d','on':True,'wp':1},{'f':10038,'r':'custom','s':'3d','on':True,'side':True,'wp':1},{'f':10202,'r':'custom','s':'3d','on':True,'side':True,'wp':1}]}
else:S['stl']={'94':[{'k':'orig','on':True,'wp':1},{'k':'art','on':True}]}
if not FULL and M not in('klein','stop','out','direkt'):S.pop('cam');S.pop('col');S['fxN']=True;S['fxH']=True;S['fxP']=True
if M=='direkt':S['stl']={'94':[{'k':'orig','on':True,'wp':1},{'k':'art','on':True,'dr':1},{'k':'px','on':True}]};TS=[1,2.4,3.8,6]
if M=='cloud':S['trans']='cloud'
if M=='arc':S['bdA']=1
if M=='circ':S.pop('bdA')
FX=M if M in('fade','flash') else 'cut' if M in('circ','cloud') else 'mon'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport={'width':393,'height':852},device_scale_factor=2)
        e=[];F=[];pg.on('pageerror',lambda x:e.append(str(x)));pg.on('console',lambda m:e.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else None)
        await setup(pg);await pg.goto('file://'+OUT)
        S['clips']={os.path.basename(VID):{'fx':FX,'sw':TS[0],'out':DU-1 if M=='out' else None,'ts':TS if FX=='mon' else [TS[0]+.4]+TS[1:]}}
        await pg.evaluate("([n,s])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify(s))}",[names(),S])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        for fam,env in(('Bangers','HB_BANGERS'),('Lilita One','HB_LILITA')):
            if os.environ.get(env):await pg.add_style_tag(content="@font-face{font-family:'%s';src:url(data:font/ttf;base64,%s)}"%(fam,base64.b64encode(open(os.environ[env],'rb').read()).decode()))
        rdy="()=>/^Bereit –/.test(document.getElementById('shiny-stepInfo').textContent)&&!document.getElementById('shiny-reset').disabled"
        await pg.wait_for_function(rdy,timeout=180000)
        await pg.evaluate("()=>{const b=[...document.querySelectorAll('#shinyView button')].find(x=>x.textContent.includes('Bunt'));b&&b.click();}");await pg.wait_for_timeout(3000)
        await pg.set_input_files('#shiny-cFile',VID);await pg.wait_for_timeout(1500);print(await pg.text_content('#shiny-stepInfo'))
        before=await pg.evaluate("()=>localStorage.getItem('hbw-shiny')");go="()=>document.getElementById('shiny-vxGo').click()"
        if M=='stop':
            await pg.evaluate(go);await pg.wait_for_function("()=>parseFloat(document.querySelector('#shiny-vxO i').style.width)>35",timeout=300000);await pg.click('#shiny-vxX')
            await pg.wait_for_function("()=>document.getElementById('shiny-vxO').hidden",timeout=60000);t=await pg.text_content('#shiny-vxI');print('Abbruch:',t);F+=[] if t=='Abgebrochen.' else ['Abbruch']
        else:
            t0=time.time();await pg.evaluate(go);await pg.wait_for_timeout(15000);await pg.screenshot(path=SHOTS+f'/vx2_{M}_ui.png')
            await pg.wait_for_function("()=>/^(✓|⚠)/.test(document.getElementById('shiny-vxI').textContent)",timeout=1500000);t=await pg.text_content('#shiny-vxI');print(t)
            if not t.startswith('✓') or '⚠' in t:F.append('Meldung')
            else:
                await pg.wait_for_function(rdy,timeout=60000)
                async with pg.expect_download() as d:await pg.click('#shiny-vxSh')
                out=SHOTS+f'/vx2_{M}.mov';await (await d.value).save_as(out)
                for s in json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-count_frames','-of','json',out]))['streams']:print({k:s.get(k) for k in('codec_name','width','height','avg_frame_rate','nb_read_frames','duration','bit_rate')})
                raw=open(out,'rb').read();c=raw[raw.index(b'colrnclc'):][8:14].hex();print('Farb-Kennzeichnung im Dateikopf:',c)   # iPhone: nur hier; Chromium schreibt zusätzlich sRGB in den Bildstrom
                if c!='000100010001':F.append('Farbe')
                w=subprocess.run(['ffmpeg','-v','warning','-i',out,'-f','null','-'],capture_output=True,text=True).stderr;print('ffmpeg:',w or 'keine Warnung')
                n=(DU+3)/30;subprocess.check_call(['ffmpeg','-v','error','-y','-i',out,'-vf',f'fps=1/{n},scale=180:-1,tile=10x3','-frames:v','1',SHOTS+f'/vx2_{M}.png'])
        if await pg.evaluate("()=>localStorage.getItem('hbw-shiny')")!=before:F.append('gespeicherter Stand verändert')
        # danach: Probe läuft wieder normal mit echter Uhr
        await pg.wait_for_function(rdy,timeout=60000);await pg.evaluate("()=>document.getElementById('shiny-cPlay').click()");st=pg.locator('#shinyView .hbw-stage')
        # Bühne (oben) neben Videobild (unten) zu ruhigen Zeitpunkten
        for k,t in enumerate([TS[0]-.4,TS[0]+2.2,DU-.6] if not FULL else [TS[0]-.4,9.5]):
            await pg.wait_for_function("(t)=>document.querySelector('#shinyView .hbw-clip').currentTime>=t",arg=t,timeout=60000);tt=await pg.evaluate("()=>document.querySelector('#shinyView .hbw-clip').currentTime");await st.screenshot(path=SHOTS+f'/vx2_{M}_s{k}.png')
            if M!='stop' and not F:subprocess.check_call(['ffmpeg','-v','error','-y','-ss',str(tt),'-i',SHOTS+f'/vx2_{M}.mov','-i',SHOTS+f'/vx2_{M}_s{k}.png','-filter_complex','[0]scale=540:960[a];[1]scale=540:960[b];[b][a]hstack','-frames:v','1',SHOTS+f'/vx2_{M}_v{k}.png'])
        q=await pg.evaluate("()=>[document.getElementById('shiny-stepInfo').textContent,document.querySelector('#shinyView .hbw-clip').currentTime,document.querySelector('#shinyView .hbw-stage').className]");print('Probe danach:',q)
        if not q[0].startswith(('Schritt','Fertig')):F.append('Probe danach')
        print('Seitenfehler:',e);print('FEHLER' if F or e else 'OK',F)
asyncio.run(main())
