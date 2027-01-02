"""v640 🎞 Video erstellen für Angeklagt, Szenario-Team, Ringe (Shorts): Bildvergleich Bühne ↔ gezeichnetes Videobild.
Hält das Rechnen an den genannten Stellen an, macht die Bühne kurz sichtbar und fotografiert sie – beide zeigen exakt denselben Augenblick.
Aufruf: python3 vx3.py ag|sz|ring|au [Zeiten in s, Komma]   Env: HB_BANGERS, HB_DUR (Clip-Länge), HB_MOOD (sz), HB_FULL=1 (Datei prüfen), HB_CLIP (eigenes MP4), ffmpeg + Netz (Sprites) nötig.
Ergebnis: shots/vx3_<tool>_<t>.png = Bühne | Video | Unterschied, dazu Kennzahlen; Probe danach und gespeicherter Stand werden geprüft."""
import asyncio,sys,os,base64,json,subprocess,time,io
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
W=sys.argv[1];DU=float(os.environ.get('HB_DUR',{'ag':42,'sz':34,'ring':40,'au':36}[W]))
def clip():
    if os.environ.get('HB_CLIP'):return os.environ['HB_CLIP']
    f=SHOTS+f'/grau{int(DU)}.mp4'
    if not os.path.exists(f):subprocess.check_call(['ffmpeg','-v','error','-y','-f','lavfi','-i',f'color=0x5a6470:s=540x960:r=30:d={DU}','-f','lavfi','-i',f'sine=300:d={DU}','-c:v','libx264','-pix_fmt','yuv420p','-c:a','aac','-shortest',f])
    return f
V=clip();N=os.path.basename(V);TT=[float(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else [.2]
KEY={'ag':'angeklagt','sz':'szenario'}.get(W)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**LAUNCH,args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport={'width':600,'height':1000},device_scale_factor=2)
        e=[];F=[];pg.on('pageerror',lambda x:e.append(str(x)));pg.on('console',lambda m:(e.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else print('  Konsole:',m.text) if m.type=='warning' and 'Maler' in m.text else None))
        await setup(pg)
        async def shot(t,data):
            d=Image.open(io.BytesIO(await pg.screenshot(clip={'x':0,'y':0,'width':540,'height':960}))).convert('RGB');v=Image.open(io.BytesIO(base64.b64decode(data.split(',')[1]))).convert('RGB')
            a,c=np.asarray(d).astype(int),np.asarray(v).astype(int);q=np.abs(a-c).max(2);bl=q[:1920//16*16,:1080//12*12].reshape(120,16,90,12).mean((1,3))
            y,x=np.unravel_index(bl.argmax(),bl.shape);print(f't={t:6.2f}  Mittel {q.mean():5.2f}  >40: {(q>40).mean()*100:5.2f} %  schlechtester Block {bl.max():5.1f} bei ({x*12},{y*16})',flush=True)
            sh=[(np.abs(np.roll(a,(dy,dx),(0,1))-c).mean(),dx,dy) for dx in(-2,-1,0,1,2) for dy in(-2,-1,0,1,2)];sh=min(sh);
            if sh[1:]!=(0,0):print('     Versatz',sh)
            df=Image.fromarray(np.clip(q*3,0,255).astype('uint8')).convert('RGB');o=Image.new('RGB',(1620,960))
            for i,im in enumerate((d,v,df)):o.paste(im.resize((540,960)),(i*540,0))
            o.save(SHOTS+f'/vx3_{W}_{t:.2f}.png')
        await pg.expose_function('__pyShot',shot)
        await pg.add_init_script("""(()=>{const T=%s.slice();window.__vxT=async(t,c,root)=>{if(!T.length||t+1e-6<T[0])return;const q=T.shift(),O=[...document.querySelectorAll('.hbw-vxo')].map(e=>[e,e.style.display]);
          O.forEach(e=>e[0].style.display='none');root.style.setProperty('opacity','1','important');root.style.setProperty('left','0','important');root.style.setProperty('z-index','99999','important');root.style.setProperty('border-radius','0','important');const S=[...root.querySelectorAll('.hbw-safe,.hbw-bgHost,.hbw-vig')].map(e=>[e,e.style.cssText]);S.forEach(e=>e[0].style.display='none');const v=root.querySelector('video'),vc=v.style.cssText;if(root.id!=='au-stage')v.style.visibility='hidden';root.style.setProperty('background','rgb(90,100,112)','important');
          await new Promise(r=>setTimeout(r,120));await window.__pyShot(q,c.toDataURL('image/png'));['opacity','left','z-index','background','border-radius'].forEach(k=>root.style.removeProperty(k));S.forEach(e=>e[0].style.cssText=e[1]);v.style.cssText=vc;O.forEach(e=>e[0].style.display=e[1]);};})()"""%json.dumps(TT))
        if not os.environ.get('HB_FULL'):   # ohne echten Encoder, HB_FPS (Standard 20) statt 60 Bilder/s: nur die Bilder zählen
            await pg.add_init_script("window.VideoEncoder=class{constructor(){this.encodeQueueSize=0;this.state='configured'}static async isConfigSupported(){return{supported:true}}configure(){}encode(){}async flush(){}close(){this.state='closed'}};window.__vxFps=%s;window.__vxP={read:0,all:0,n:0}"%os.environ.get('HB_FPS','20'))
        await pg.goto('file://'+OUT)
        font=lambda:pg.add_style_tag(content="@font-face{font-family:'Bangers';src:url(data:font/ttf;base64,%s)}"%base64.b64encode(open(os.environ['HB_BANGERS'],'rb').read()).decode()) if os.environ.get('HB_BANGERS') else asyncio.sleep(0)
        nm=names()
        if KEY:
            n={'ag':15,'sz':19}[W];st=(DU-6)/n if W=='ag' else (DU-8)/n;S={'dv653':1,'clips':{N:{'fx':'cut','sw':1,'out':None,'ts':[round(1+i*st,2) for i in range(n)]}}}
            await pg.evaluate("([n,k,s])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem(k,JSON.stringify(s))}",[nm,'hbw-'+KEY,S]);await pg.reload();await font()
            if os.environ.get('HB_MOOD'):
                await pg.evaluate("([k,m])=>{showMainAppView(k);const s=[...document.querySelectorAll('#szenarioView select')].find(x=>[...x.options].some(o=>o.value===m));s.value=m;s.dispatchEvent(new Event('change',{bubbles:true}));s.onchange&&s.onchange({target:s});}",[KEY,os.environ['HB_MOOD']])
            await pg.evaluate("k=>showMainAppView(k)",KEY);await pg.wait_for_timeout(2500);await pg.set_input_files(f'#{KEY}-cFile',V);await pg.wait_for_timeout(1500);print(await pg.text_content(f'#{KEY}-stepInfo'))
            view=f'#{KEY}View';store='hbw-'+KEY
        else:
            if W=='au':from auvx import prep
            else:from ringvx import prep
            view,store=await prep(pg,V,DU,font)
        if os.environ.get('HB_PROF'):cd=await pg.context.new_cdp_session(pg);await cd.send('Profiler.enable');await cd.send('Profiler.start')
        before=await pg.evaluate("k=>localStorage.getItem(k)",store);t0=time.time()
        await pg.evaluate("v=>document.querySelector(v+' .hbw-vxb button').click()",view)
        async def msg():return await pg.text_content(view+' .hbw-vxb p')
        end=time.time()+1500;m=''
        while time.time()<end:
            await pg.wait_for_timeout(1000);m=await msg()
            if os.environ.get('HB_V'):print(m,'|',await pg.evaluate("()=>[...document.querySelectorAll('.hbw-vxo')].map(o=>o.hidden+o.querySelector('b').textContent).join()"),e,flush=True)
            if m.startswith(('✓','⚠','Abgebrochen')):break
            if not os.environ.get('HB_FULL') and all(os.path.exists(SHOTS+f'/vx3_{W}_{t:.2f}.png') and os.path.getmtime(SHOTS+f'/vx3_{W}_{t:.2f}.png')>t0 for t in TT):
                await pg.evaluate("()=>{const o=[...document.querySelectorAll('.hbw-vxo')].find(o=>!o.hidden);o&&o.querySelector('button').click();}")
        if os.environ.get('HB_PROF'):
            pr=(await cd.send('Profiler.stop'))['profile'];nd={n['id']:n['callFrame'] for n in pr['nodes']};from collections import Counter;c=Counter()
            for i,d in zip(pr['samples'],pr['timeDeltas']):c[nd[i]['functionName']+':'+str(nd[i]['lineNumber'])]+=d/1000
            print(c.most_common(14))
        print(f'{time.time()-t0:.0f} s:',m,await pg.evaluate('()=>window.__vxP&&(__vxP.lay&&(__vxP.lay=Object.entries(__vxP.lay).sort((a,b)=>b[1][0]-a[1][0]).slice(0,14).map(e=>e[1].join(' '))),JSON.stringify(__vxP))'))
        if os.environ.get('HB_FULL'):
            if not m.startswith('✓') or '⚠' in m:F.append('Meldung')
            else:
                async with pg.expect_download() as d:await pg.evaluate("v=>[...document.querySelectorAll(v+' .hbw-vxb button')][1].click()",view)
                out=SHOTS+f'/vx3_{W}.mov';await (await d.value).save_as(out)
                for s in json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-count_frames','-of','json',out]))['streams']:print({k:s.get(k) for k in('codec_name','width','height','avg_frame_rate','nb_read_frames','duration')})
                subprocess.check_call(['ffmpeg','-v','error','-y','-i',out,'-vf',f'fps=1,scale=150:-1,tile=11x5','-frames:v','1',SHOTS+f'/vx3_{W}_bogen.png'])
                r=subprocess.run(['ffmpeg','-i',out,'-af','highpass=600,volumedetect','-f','null','-'],capture_output=True,text=True).stderr;print([l.split('] ')[1] for l in r.split('\n') if '_volume' in l])
        await pg.wait_for_timeout(2500)
        if await pg.evaluate("k=>localStorage.getItem(k)",store)!=before:F.append('gespeicherter Stand verändert')
        if KEY:
            await pg.evaluate("k=>document.getElementById(k+'-cPlay').click()",KEY);await pg.wait_for_timeout(6000);q=await pg.text_content(f'#{KEY}-stepInfo');print('Probe danach:',q)
            if not q.startswith('Schritt'):F.append('Probe danach')
        if W=='au':
            await pg.click('#au-taPlay');await pg.wait_for_timeout(5500);q=await pg.text_content('#au-taState');print('Abspielen danach:',q,await pg.evaluate("()=>document.getElementById('au-clip').currentTime"))
            if not q.startswith('Läuft – Schritt 2') or await pg.evaluate("()=>document.getElementById('au-clip').paused"):F.append('Abspielen danach')
        print('Seitenfehler:',e);print('FEHLER' if F or e else 'OK',F)
asyncio.run(main())
