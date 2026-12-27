"""v637 🎞 Video-Test (vx.js): erste 5 s des Clips mit Frage, gelbem Kreis und Ton als Datei. Prüft Datei (ffprobe), Bild-/Tonlage und legt Vergleichsbilder ab:
vx_a_<t>.png = Bild aus der Datei, vx_b_<t>.png = Bühne an derselben Clip-Stelle.
Aufruf: python3 vx1.py <clip.mov|mp4 ≥ 6 s, H.264> [Wechsel-Sekunde]   (HB_BANGERS, HB_LILITA = Schriftdateien; ffmpeg/ffprobe nötig)"""
import asyncio,sys,os,base64,json,subprocess
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
VID=sys.argv[1];SW=float(sys.argv[2]) if len(sys.argv)>2 else 7.0
DU=min(5,float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',VID])))   # kürzerer Clip → kürzeres Video
TS=[x for x in [0.2,0.35,0.7,2.5,4.9] if x<DU-.05]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport={'width':430,'height':1400},device_scale_factor=2)
        e=[];pg.on('pageerror',lambda x:e.append(str(x)));pg.on('console',lambda m:e.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else None)
        await setup(pg);await pg.goto('file://'+OUT)
        clips={os.path.basename(VID):{'fx':'mon','sw':SW,'out':None,'ts':[SW,SW+3,SW+6]}}
        await pg.evaluate("([n,c])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify({id:6,src:'art',sOn:true,dv613:1,bd:1,bdA:2,hq:1,clips:c}))}",[names(),clips])
        await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
        for fam,env in(('Bangers','HB_BANGERS'),('Lilita One','HB_LILITA')):
            if os.environ.get(env):await pg.add_style_tag(content="@font-face{font-family:'%s';src:url(data:font/ttf;base64,%s)}"%(fam,base64.b64encode(open(os.environ[env],'rb').read()).decode()))
        await pg.wait_for_function("()=>!document.getElementById('shiny-reset').disabled",timeout=120000);await pg.wait_for_timeout(800)
        F=[];before=None
        await pg.click('#shiny-vxGo');print('ohne Clip:',await pg.text_content('#shiny-vxI'))
        await pg.set_input_files('#shiny-cFile',VID);await pg.wait_for_timeout(1500);before=await pg.evaluate("()=>localStorage.getItem('hbw-shiny')")
        # Abbrechen, dann ganzer Lauf
        await pg.click('#shiny-vxGo');await pg.wait_for_timeout(1500);await pg.click('#shiny-vxGo');await pg.wait_for_function("()=>/Video-Test/.test(document.getElementById('shiny-vxGo').textContent)",timeout=60000)
        t=await pg.text_content('#shiny-vxI');print('Abbruch:',t);F+=[] if t=='Abgebrochen.' else ['Abbruch']
        await pg.click('#shiny-vxGo');await pg.wait_for_function("()=>/^(✓|⚠)/.test(document.getElementById('shiny-vxI').textContent)",timeout=400000)
        t=await pg.text_content('#shiny-vxI');print(t)
        if not t.startswith('✓') or '⚠' in t:F.append('Meldung')
        async with pg.expect_download() as d:await pg.click('#shiny-vxSh')
        out=SHOTS+'/vx.mov';await (await d.value).save_as(out)
        await pg.wait_for_timeout(500);print('Vorschau spielt:',await pg.evaluate("()=>{const v=document.getElementById('shiny-vxV');return[v.videoWidth,v.videoHeight,v.duration,v.error&&v.error.message]}"))
        if await pg.evaluate("()=>localStorage.getItem('hbw-shiny')")!=before:F.append('gespeicherter Stand verändert')
        for s in json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-count_frames','-of','json',out]))['streams']:
            print({k:s.get(k) for k in('codec_name','profile','width','height','r_frame_rate','avg_frame_rate','nb_read_frames','start_time','duration','has_b_frames','color_range','color_space','color_primaries','color_transfer','sample_rate','channels','bit_rate')})
            if abs(float(s['duration'])-DU)>.02:F.append('Dauer '+s['codec_type'])
            if s['codec_type']=='video' and s['nb_read_frames']!=str(round(DU*60)):F.append('Bildzahl')
        w=subprocess.run(['ffmpeg','-v','warning','-i',out,'-f','null','-'],capture_output=True,text=True).stderr;print('ffmpeg:',w or 'keine Warnung')
        # Bühne an denselben Stellen
        await pg.click('#shiny-cRec');await pg.wait_for_timeout(1200);st=await pg.query_selector('#shinyView .hbw-stage')
        for x in TS:
            subprocess.check_call(['ffmpeg','-v','error','-y','-ss',str(x),'-i',out,'-frames:v','1','-vf','scale=540:-1',SHOTS+f'/vx_a_{x}.png'])
            await pg.evaluate("t=>{document.querySelector('#shinyView .hbw-clip').currentTime=t}",x);await pg.wait_for_timeout(600);await st.screenshot(path=SHOTS+f'/vx_b_{x}.png')
        print('Seitenfehler:',e);print('FEHLER' if F or e else 'OK',F)
asyncio.run(main())
