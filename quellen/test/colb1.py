"""v631 „Im Bild bleiben“ + „Sammelt sich“: Mini-Kreise mit Linien und Abzweigungen; Größe/Lage unabhängig von der Schrift.
python3 colb1.py [h|v] [liquid|cloud] [side: Nummern der Abzweig-Stationen, z. B. 2 oder 1,2]"""
import asyncio,sys
from common import *
from playwright.async_api import async_playwright
A=sys.argv[1:]+['']*3;V=A[0]=='v';TR=A[1] or 'liquid';SD=[int(x) for x in (A[2] or '1').split(',')]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**LAUNCH);c=await b.new_context(viewport={'width':430,'height':1400},has_touch=True);pg=await c.new_page();e=[];F=[];pg.on('pageerror',lambda x:e.append(str(x)));await setup(pg);await pg.goto('file://'+OUT)
    q=['art','px','3d','art'];stl=[{'r':'orig','s':'art','on':True}]+[{'r':'custom','s':s,'on':True,**({'side':True} if i in SD else {})} for i,s in enumerate(q)]
    st={'id':6,'src':'art','dv613':1,'hq':1,'cam':1,'col':1,'trans':TR,'fmt':'shorts','stl':{'6':stl},**({'colV':1} if V else {})}
    await pg.evaluate("([n,x])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify(x))}",[names(),st]);await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
    I="()=>/^(Bereit|Weiter|Fertig|Schritt|\\d)/.test(document.getElementById('shiny-stepInfo').textContent)&&!document.getElementById('shiny-reset').disabled";await pg.wait_for_function(I,timeout=90000)
    await pg.evaluate("()=>{const b=[...document.querySelectorAll('#shinyView button')].find(x=>x.textContent.includes('Bunt'));b&&b.click();}");await pg.wait_for_timeout(1800)
    s=pg.locator('#shinyView .hbw-stage');tag=f"colb_{A[0] or 'h'}_{TR}_{''.join(map(str,SD))}";print(await pg.inner_text('#shiny-stepInfo'))
    for i in range(6):
      await pg.evaluate("()=>document.getElementById('shiny-next').click()");await pg.wait_for_timeout(300);await pg.wait_for_function("()=>!document.getElementById('shiny-reset').disabled",timeout=60000);await pg.wait_for_timeout(900);await s.screenshot(path=SHOTS+f'/{tag}_{i}.png')
    print(await pg.inner_text('#shiny-stepInfo'))
    if 'Fertig (6/6)' not in await pg.inner_text('#shiny-stepInfo'):F.append('nicht fertig')
    # Anordnen: zwei Finger = Größe, danach Schrift verschieben → Kreise bleiben
    await pg.evaluate("()=>document.getElementById('shiny-colArr').click()");await pg.wait_for_timeout(300)
    await pg.evaluate("""()=>{const t=document.querySelector('#shinyView .hbw-stage'),R=t.getBoundingClientRect(),f=(y,id,x,k)=>(k==='pointerdown'?t:document).dispatchEvent(new PointerEvent(k,{pointerId:id,clientX:R.left+x,clientY:R.top+y,bubbles:true,cancelable:true}));
      f(100,1,60,'pointerdown');f(100,2,160,'pointerdown');f(100,1,75,'pointermove');f(100,2,145,'pointermove');f(100,1,75,'pointerup');f(100,2,145,'pointerup');}""")
    L=await pg.evaluate("()=>JSON.parse(localStorage.getItem('hbw-shiny')).colLay");l=list(L.values())[0];print('Lage',L)
    if abs(l['s']-.7)>.02 or abs(l['x'])>.3:F.append('Zwei-Finger-Größe')
    await pg.wait_for_timeout(300);await s.screenshot(path=SHOTS+f'/{tag}_6klein.png')
    await pg.evaluate("()=>document.getElementById('shiny-colOk').click()");clip=await s.bounding_box()
    if not V:
      TOP="()=>{const S=document.querySelector('#shinyView .hbw-stage'),c=[...S.querySelectorAll('canvas')].filter(c=>c.width===Math.round(S.clientWidth*Math.min(devicePixelRatio,2))&&getComputedStyle(c).display!=='none'&&c.closest('.hbw-layer')).pop(),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let y=0;y<c.height;y++){let n=0;for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>150)n++;if(n>5)return y/c.height;}}"
      a0=await pg.evaluate(TOP)
      await pg.evaluate("()=>{const r=document.getElementById('shiny-hqY')||[...document.querySelectorAll('#shinyView input[type=range]')].find(x=>/hqY/i.test(x.id));r.value=30;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}));}")
      await pg.wait_for_timeout(2600);await pg.evaluate("()=>document.getElementById('shiny-reset').click()");await pg.wait_for_timeout(1500);await pg.wait_for_function("()=>!document.getElementById('shiny-reset').disabled")
      for i in range(6):await pg.evaluate("()=>document.getElementById('shiny-next').click()");await pg.wait_for_timeout(300);await pg.wait_for_function("()=>!document.getElementById('shiny-reset').disabled",timeout=60000)
      await pg.wait_for_timeout(900);a1=await pg.evaluate(TOP);print('Oberkante vor/nach Schrift-Verschieben',a0,a1,'hqY',await pg.evaluate("()=>JSON.parse(localStorage.getItem('hbw-shiny')).hqY"))
      if abs(a0-a1)>.006:F.append('Kreise folgen noch der Schrift')
    print('Fehler:',e,F);print('FEHLER' if e or F else 'OK');sys.exit(1 if e or F else 0)
asyncio.run(main())
