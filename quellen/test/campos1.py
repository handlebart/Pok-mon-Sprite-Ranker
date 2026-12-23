"""v630 „Im Bild bleiben“: Station sitzt genau dort und ist so groß wie der angeordnete gelbe Silhouetten-Kreis.
python3 campos1.py <video.webm ≥ 10 s> [x y s] [pal 0|1]   (x/y Versatz in cqw/cqh, s Größe)"""
import asyncio,sys
from common import *
from playwright.async_api import async_playwright
A=sys.argv;X,Y,SZ=[float(v) for v in A[2:5]] if len(A)>4 else (-4,7,1.15);PAL=len(A)>5 and A[5]=='1'
RING="""()=>{const st=document.querySelector('#shinyView .hbw-stage'),R=st.getBoundingClientRect();
 const c=[...st.querySelectorAll('canvas')].filter(c=>{const r=c.getBoundingClientRect();return Math.abs(r.width-R.width)<3&&Math.abs(r.height-R.height)<3&&getComputedStyle(c).display!=='none'&&c.width>50});
 return c.map(c=>{const g=c.getContext('2d');if(!g)return null;const w=c.width,h=c.height,d=g.getImageData(0,0,w,h).data;let best=null;
  const hit=(x,y)=>{const i=((y|0)*w+(x|0))*4;return d[i+3]>150&&d[i]>190&&d[i+1]>190&&d[i+2]>190;};
  for(let r=w*.1;r<w*.45;r+=1)for(let dx=-3;dx<=3;dx++)for(let dy=-3;dy<=3;dy++){let n=0;const cx=w*window.__q[0]+dx*w*.01,cy=h*window.__q[1]+dy*w*.01;for(let a=0;a<60;a++)if(hit(cx+Math.cos(a/60*6.2832)*r,cy+Math.sin(a/60*6.2832)*r))n++;if(!best||n>best.n)best={n,x:cx/w,y:cy/h,d:2*r/w};}
  return best;}).filter(Boolean).sort((a,b)=>b.n-a.n)[0]}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**LAUNCH);pg=await b.new_page(viewport={'width':430,'height':900});e=[];pg.on('pageerror',lambda x:e.append(str(x)));await setup(pg);await pg.goto('file://'+OUT)
    st={'id':6,'src':'art','dv613':1,'hq':1,'bd':1,'bdA':2,'cam':1,'col':1,'bdLay':{'qs':{'x':X,'y':Y,'s':SZ}},'clips':{A[1].split('/')[-1]:{'sw':2.5,'ts':[2.5],'fx':'mon'}}}
    if PAL:st.update(pal=True,palL='arc')
    await pg.evaluate("([n,x])=>{localStorage.setItem('deNames',JSON.stringify(n));localStorage.setItem('hbw-shiny',JSON.stringify(x))}",[names(),st]);await pg.reload();await pg.wait_for_timeout(300);await pg.evaluate("()=>showMainAppView('shiny')")
    await pg.wait_for_function("()=>/^Bereit/.test(document.getElementById('shiny-stepInfo').textContent)&&!document.getElementById('shiny-reset').disabled",timeout=60000)
    await pg.set_input_files('#shiny-cFile',A[1]);await pg.wait_for_timeout(1500);await pg.evaluate("()=>document.getElementById('shiny-cPlay').click()")
    await pg.wait_for_function("()=>document.querySelector('#shinyView .hbw-clip').currentTime>1.6",timeout=30000)
    q=await pg.evaluate("()=>{const R=document.querySelector('#shinyView .hbw-stage').getBoundingClientRect(),r=document.querySelector('#shinyView .cs-bdq').getBoundingClientRect();const o=[(r.left+r.width/2-R.left)/R.width,(r.top+r.height/2-R.top)/R.height,r.width/R.width];window.__q=o;return o;}")
    await pg.wait_for_function("()=>document.querySelector('#shinyView .hbw-clip').currentTime>5.5",timeout=40000)
    r=await pg.evaluate(RING);await pg.locator('#shinyView .hbw-stage').screenshot(path=SHOTS+'/campos.png')
    h=await pg.evaluate("()=>[document.getElementById('shiny-camS').offsetParent===null,document.getElementById('shiny-camQ').offsetParent!==null]")
    print('gelber Kreis',[round(v,3) for v in q],'Station',r,'Regler weg/Hinweis',h,'Fehler',e)
    ok=r and r['n']>40 and abs(r['x']-q[0])<.016 and abs(r['y']-q[1])<.012 and abs(r['d']-q[2])<.03 and not e
    print('OK' if ok else 'FEHLER');sys.exit(0 if ok else 1)
asyncio.run(main())
