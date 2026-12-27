"""v636 Liquid per WebGL (lqGL) gegen die 2D-Fassung (liqDraw): Bildabweichung, verlorener Kontext, Rückfall ohne WebGL. Bilder: shots/lqgl_0.png (alt), lqgl_1.png (neu).
Aufruf: python3 lqgl1.py"""
import base64,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import LAUNCH,SHOTS
from playwright.sync_api import sync_playwright
s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','hbw','cs.js')).read()
code=s[s.index("  const LQ=document.createElement('canvas')"):s.index("  async function jLiquid(ai,bi)")]
html="<canvas id=o width=780 height=1386></canvas><script>const cv=document.getElementById('o'),wx=cv.getContext('2d');const T={status:m=>{window.ERR=m}};"+code+r"""
let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
function mk(n){const f=()=>new Float32Array(n),L={n,k0:n*.8|0,rad:12,x:f(),y:f(),r:f(),g:f(),b:f(),a:f(),sc:f()};for(let i=0;i<n;i++){const t=R(),b=i>=L.k0;L.x[i]=(b?150:400)+Math.sin(t*7)*60+(R()-.5)*(b?30:170);L.y[i]=t*1300;L.r[i]=200-t*150;L.g[i]=150*R();L.b[i]=60+t*190;L.a[i]=i%9?1:R();L.sc[i]=b?2:1+R()*.9;}return L;}
window.go=()=>{const I=v=>v,L=mk(1100),r={},out=[];for(const [k,f] of [['alt',()=>liqDraw(L,I,I,1,780,1386)],['neu',()=>lqGL.draw(L,I,I,1,780,1386)]]){wx.fillStyle='#a22';wx.fillRect(0,0,780,1386);f();out.push(cv.toDataURL());r[k]=wx.getImageData(0,0,780,1386).data;}
 let s=0,b=0;for(let i=0;i<r.alt.length;i+=4){const d=Math.max(...[0,1,2].map(q=>Math.abs(r.alt[i+q]-r.neu[i+q])));s+=d;if(d>24)b++;}
 const js=(()=>{const t=performance.now();for(let i=0;i<30;i++)lqGL.draw(L,I,I,1,780,1386);return (performance.now()-t)/30})();
 return {ok:lqGL.ok(),err:window.ERR,mittel:s/(780*1386),gross:b/(780*1386),js,out};}
</script>"""
h="<canvas id=o width=400 height=400></canvas><script>const G=[];const gc=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){if(t==='webgl'&&window.NOGL)return null;const r=gc.call(this,t,o);if(t==='webgl')G.push(r);return r;};const cv=document.getElementById('o'),wx=cv.getContext('2d');let cpu=0;const T={status:m=>{window.ERR=m}};"+code+"""
const L={n:1,k0:1,rad:20,x:[200],y:[200],r:[0],g:[255],b:[0],a:[1],sc:[1]},I=v=>v;
const shot=()=>{wx.clearRect(0,0,400,400);lqGL.draw(L,I,I,1,400,400);return [...wx.getImageData(200,200,1,1).data].join()};
window.go=async()=>{const r=[shot()];G[0].getExtension('WEBGL_lose_context').loseContext();r.push(shot());await new Promise(r=>setTimeout(r,200));r.push(shot(),G.length,lqGL.ok());window.NOGL=1;G[G.length-1].getExtension('WEBGL_lose_context').loseContext();r.push(shot());await new Promise(r=>setTimeout(r,200));r.push(shot(),lqGL.ok(),window.ERR);return r;}
</script>"""
with sync_playwright() as p:
    b=p.chromium.launch(**LAUNCH,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page();g.set_content(html);r=g.evaluate("go()")
    for i,u in enumerate(r.pop('out')):open(f'{SHOTS}/lqgl_{i}.png','wb').write(base64.b64decode(u.split(',')[1]))
    print(r);assert r['ok'] and not r['err'] and r['mittel']<8
    g=b.new_page();g.set_content(h);r=g.evaluate("go()");print(r)
    G='0,255,0,255';assert [r[i] for i in (0,1,2,5,6)]==[G]*5 and r[3]==2 and r[4] and not r[7] and 'ohne Grafikkarte' in r[8];print('OK')
