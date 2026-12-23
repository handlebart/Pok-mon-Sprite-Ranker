"""v632 Ton aus Video: Tonpakete und dekodierter Ton müssen bitgleich zum Original sein.  python3 ton1.py <video.mov|mp4> …  (Dateiname mit „bad“ = Fehlermeldung erwartet)"""
import asyncio,sys,os,subprocess
from common import *
from playwright.async_api import async_playwright
V=[os.path.abspath(x) for x in sys.argv[1:]]
def md(f,*a):return subprocess.run(['ffmpeg','-v','error','-i',f,'-map','0:a:0',*a,'-f','md5','-'],capture_output=True,text=True).stdout.strip()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**LAUNCH);c=await b.new_context(viewport={'width':393,'height':852},accept_downloads=True);pg=await c.new_page();e=[];F=[];pg.on('pageerror',lambda x:e.append(str(x)));await setup(pg);await pg.goto('file://'+OUT)
    await pg.evaluate("()=>showMainAppView('ton')");await pg.set_input_files('#ton-file',V)
    await pg.wait_for_function("()=>!document.getElementById('ton-pick').disabled&&document.querySelectorAll('.ton-it').length",timeout=90000);await pg.wait_for_timeout(600);await pg.screenshot(path=SHOTS+'/ton1.png')
    for i,v in enumerate(V):
      it=pg.locator('.ton-it').nth(i);print(os.path.basename(v),'|',(await it.inner_text()).replace('\n',' '))
      if 'bad' in os.path.basename(v):
        if 'bad' not in (await it.get_attribute('class')):F.append('Fehler erwartet '+v)
        continue
      if not await it.locator('button').count():F.append('kein Ergebnis '+v);continue
      async with pg.expect_download() as d:await it.locator('button').click()
      dl=await d.value;o=f'{SHOTS}/ton_{i}'+os.path.splitext(dl.suggested_filename)[1];await dl.save_as(o);wav=o.endswith('.wav')
      A=[wav or md(v,'-c','copy')==md(o,'-c','copy'),md(v,'-c:a','pcm_f64le')==md(o,'-c:a','pcm_f64le')];print('   Pakete gleich, Ton gleich:',A,os.path.getsize(o))
      if not all(A) and wav:   # Versatz am Anfang (Schnittliste): Tool fügt die Stille ein, danach muss alles gleich sein; ipcm: Rohbytes vergleichen
        raw=lambda f:subprocess.run(['ffmpeg','-v','error','-i',f,'-map','0:a:0','-c','copy','-f','data','-'],capture_output=True).stdout
        x,y=raw(v),raw(o);k=len(y)-len(x);A=[k>=0 and not any(y[:k]) and y[k:]==x];print('   Rohbytes gleich:',A,'Stille davor',k)
      if not all(A):F.append('Ton anders '+v)
      err=subprocess.run(['ffmpeg','-v','error','-i',o,'-f','null','-'],capture_output=True,text=True).stderr
      if err:F.append(err[:200])
    print('Fehler:',e,F);print('FEHLER' if e or F else 'OK');sys.exit(1 if e or F else 0)
asyncio.run(main())
