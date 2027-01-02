/* ===== Bühnen-Maler für den Video-Export (v640) =====
   Zeichnet einen HTML-Baum so, wie der Browser ihn gerade zeigt, auf eine Zeichenfläche: P=HBWPAINT.make(root,{w,h,skip}); await P.frame(ctx).
   Grund: Safari kann HTML nicht verlässlich als Bild auf eine Zeichenfläche bringen (foreignObject sperrt sie), die Bühnen von Angeklagt, Szenario-Team
   und den Ringen bestehen aber aus HTML/CSS/SVG. Erst wird gelesen (read → einfache Daten), dann gezeichnet (draw).
   Kann: Transforms (auch rotate/translate/scale-Eigenschaft, Drehung um Y mit Perspektive), Deckkraft, Verläufe, Hintergrundbilder, Rahmen (solid/dashed/double),
   Schatten, Rundungen, overflow, Text mit Kontur/Schatten, ::before/::after, img (auch animierte GIFs in künstlicher Zeit), canvas, SVG, filter: brightness + grayscale + drop-shadow,
   mask-image mit genau einem Verlauf über den ganzen Kasten (v659).
   Kann nicht: andere Masken, clip-path (außer SVG), Mischmodi, filter: blur u. a. Neue Effekte auf diesen Bühnen → hier ergänzen und mit dem Bildvergleich (test/vx3.py) prüfen. */
window.HBWPAINT=(function(){
  const pf=s=>parseFloat(s)||0,mul=(A,B)=>[A[0]*B[0]+A[2]*B[1],A[1]*B[0]+A[3]*B[1],A[0]*B[2]+A[2]*B[3],A[1]*B[2]+A[3]*B[3],A[0]*B[4]+A[2]*B[5]+A[4],A[1]*B[4]+A[3]*B[5]+A[5]];
  const det=M=>M[0]*M[3]-M[1]*M[2],inv=M=>{const d=det(M);return[M[3]/d,-M[1]/d,-M[2]/d,M[0]/d,(M[2]*M[5]-M[3]*M[4])/d,(M[1]*M[4]-M[0]*M[5])/d];},pt=(M,x,y)=>[M[0]*x+M[2]*y+M[4],M[1]*x+M[3]*y+M[5]],I=[1,0,0,1,0,0],TL=(x,y)=>[1,0,0,1,x,y];
  const split=(s,c=',')=>{const o=[];let d=0,a='';for(const ch of s){if(ch==='(')d++;if(ch===')')d--;if(!d&&(c===' '?/\s/.test(ch):ch===c)){if(a.trim())o.push(a.trim());a='';}else a+=ch;}if(a.trim())o.push(a.trim());return o;};
  const alphaOf=c=>{if(!c||c==='transparent'||c==='none')return 0;const m=/^rgba?\(([^)]+)\)/.exec(c);if(!m)return 1;const p=m[1].split(/[,\/]\s*|\s+/).filter(Boolean);return p.length>3?(p[3].includes('%')?pf(p[3])/100:+p[3]):1;};
  const zero=c=>{const m=/^rgba?\(([^)]+)\)/.exec(c);if(!m)return'rgba(0,0,0,0)';const p=m[1].split(/[,\/]\s*|\s+/).filter(Boolean);return`rgba(${p[0]},${p[1]},${p[2]},0)`;};
  const unsup=new Set();
  /* transform + translate/rotate/scale als Matrix um den Ursprung */
  function tfm(s){let M=I;const fn=(m3)=>{const m=/^matrix(3d)?\(([^)]+)\)/.exec(m3);if(!m)return null;const v=m[2].split(',').map(Number);return m[1]?{m3:v}:v;};let m3=null;
    if(s.translate&&s.translate!=='none'){const p=s.translate.split(' ').map(pf);M=mul(M,TL(p[0],p[1]||0));}
    if(s.rotate&&s.rotate!=='none'){const a=pf(s.rotate)*(/rad/.test(s.rotate)?1:Math.PI/180);M=mul(M,[Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0]);}
    if(s.scale&&s.scale!=='none'){const p=s.scale.split(' ').map(Number);M=mul(M,[p[0],0,0,p[1]??p[0],0,0]);}
    if(s.transform&&s.transform!=='none'){const t=fn(s.transform);if(t&&t.m3){const v=t.m3;if(Math.abs(v[3])<1e-9&&Math.abs(v[7])<1e-9)M=mul(M,[v[0],v[1],v[4],v[5],v[12],v[13]]);else m3=v;}else if(t)M=mul(M,t);}
    if(M===I&&!m3)return null;const o=s.transformOrigin.split(' ').map(pf);return{M:mul(mul(TL(o[0],o[1]),M),TL(-o[0],-o[1])),m3,o};}
  const filt=f=>!f||f==='none'?null:split(f,' ').map(q=>{let m=/^brightness\(([^)]+)\)$/.exec(q);if(m)return{b:m[1].includes('%')?pf(m[1])/100:+m[1]};m=/^grayscale\(([^)]+)\)$/.exec(q);if(m)return{gr:m[1].includes('%')?pf(m[1])/100:+m[1]};
    if(q.startsWith('drop-shadow(')){const s=q.slice(12,-1),c=/rgba?\([^)]*\)|#\w+/.exec(s),v=s.replace(c?c[0]:'','').trim().split(/\s+/).map(pf);return{s:c?c[0]:'#000',x:v[0],y:v[1],r:v[2]||0};}unsup.add('filter '+q);return null;}).filter(q=>q&&q.b!==1&&q.gr!==0);
  const shad=v=>!v||v==='none'?null:split(v).map(q=>{const c=/rgba?\([^)]*\)|#\w+/.exec(q),i=/inset/.test(q),n=q.replace(c?c[0]:'','').replace('inset','').trim().split(/\s+/).map(pf);return{c:c?c[0]:'#000',x:n[0],y:n[1],r:n[2]||0,g:n[3]||0,i};}).filter(q=>alphaOf(q.c)>0);

  /* ---------- Bilder: mit CORS geladen (sonst wäre die Zeichenfläche gesperrt), GIFs als Einzelbilder ---------- */
  const IM=new Map();
  function img(u){let e=IM.get(u);if(!e){e={st:0,im:null};IM.set(u,e);
      e.p=(/\.gif(\?|$)/i.test(u)?fetch(u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).then(b=>{const g=HBW.parseGIF(b),n=g.frames.length,k=Math.max(1,Math.min(n,Math.floor(4000/g.W))),c=document.createElement('canvas');c.width=k*g.W;c.height=Math.ceil(n/k)*g.H;
          const x=c.getContext('2d');let t=0;e.at=[];g.frames.forEach((f,i)=>{x.putImageData(f.img,i%k*g.W,(i/k|0)*g.H);e.at.push(t);t+=f.delay;});Object.assign(e,{gif:t,k,W:g.W,H:g.H,im:c});})
        :HBW.loadImg(u).then(i=>{if(i._noCors&&!/^(data|blob):/.test(u))throw 0;e.im=i;e.W=i.naturalWidth;e.H=i.naturalHeight;})).then(()=>{e.st=1;},()=>{e.st=2;e.bad=1;});}
    return e;}
  const gifI=(e,t)=>{t%=e.gif;let i=0;while(i+1<e.at.length&&e.at[i+1]<=t)i++;return i;};

  function make(root,o){
    const TX=new WeakMap(),LY=new Map(),CV=new Map(),ID=new WeakMap();let idn=0,nonce=0,fr=0,pend=[],GT=new Map(),missing=0;const idOf=e=>{let i=ID.get(e);if(!i)ID.set(e,i=++idn);return i;};
    const mx=document.createElement('canvas').getContext('2d');const clock=()=>o.now();
    /* ---------- Lesen ---------- */
    function image(u,n){const e=img(u);if(!e.st){pend.push(e.p);return;}if(e.bad){missing++;return;}n.im=u;if(e.gif){if(!GT.has(u))GT.set(u,clock());n.fi=gifI(e,clock()-GT.get(u));}}
    function box(n,s){   // Kasten: Hintergrund, Rahmen, Schatten, Rundung
      const bw=['Top','Right','Bottom','Left'].map(k=>pf(s['border'+k+'Width']));const bs=s.borderTopStyle!=='none'?s.borderTopStyle:s.borderBottomStyle!=='none'?s.borderBottomStyle:s.borderLeftStyle;
      n.bw=bw;const rr=['TopLeft','TopRight','BottomRight','BottomLeft'].map(k=>{const v=s['border'+k+'Radius'].split(' '),f=(q,z)=>q.includes('%')?pf(q)/100*z:pf(q);return[f(v[0],n.w),f(v[1]||v[0],n.h)];});
      let f=1;[[0,1,0,n.w],[3,2,0,n.w],[0,3,1,n.h],[1,2,1,n.h]].forEach(([a,b,i,z])=>{const q=rr[a][i]+rr[b][i];if(q>z&&q>0)f=Math.min(f,z/q);});n.r=rr.map(q=>[q[0]*f,q[1]*f]);if(!n.r.some(q=>q[0]>0&&q[1]>0))n.r=null;
      if(s.visibility==='hidden')return;
      if(alphaOf(s.backgroundColor)>0)n.bg=s.backgroundColor;
      if(s.backgroundImage!=='none')n.bi={i:split(s.backgroundImage),s:split(s.backgroundSize),p:split(s.backgroundPosition),r:split(s.backgroundRepeat)};
      if(n.bi)n.bi.i.forEach(q=>{const m=/^url\("?(.*?)"?\)$/.exec(q);if(m){const e=img(m[1].replace(/\\"/g,'"'));if(!e.st)pend.push(e.p);}});
      if(bw.some(v=>v>0)&&bs!=='none'){const c=['Top','Right','Bottom','Left'].map((k,i)=>bw[i]?s['border'+k+'Color']:null).filter(Boolean);if(alphaOf(c[0])>0)n.bd={c:c[0],s:bs};}
      const sh=shad(s.boxShadow);if(sh&&sh.length)n.sh=sh;}
    const fontOf=s=>`${s.fontStyle==='italic'?'italic ':''}${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    /* Text: Lage jedes Worts aus dem Browser, einmal je Text/Schrift/Kastengröße gemessen (danach nur noch Farbe) */
    function text(t,s,Mc,n,cont){const d=t.data;if(!/\S/.test(d)||s.visibility==='hidden')return null;const ls=pf(s.letterSpacing),font=fontOf(s),up=s.textTransform==='uppercase',key=[d,font,ls,up,cont.w,cont.h,cont.sib].join('|');let c=TX.get(t);
      if(!c||c.key!==key){mx.font=font;const m=mx.measureText('Hg'),A=m.fontBoundingBoxAscent??pf(s.fontSize)*.9,D=m.fontBoundingBoxDescent??pf(s.fontSize)*.25,W=[],Mi=inv(Mc),R=document.createRange();
        const add=(a,b)=>{R.setStart(t,a);R.setEnd(t,b);const q=[...R.getClientRects()].filter(r=>r.width>0||r.height>0);if(!q.length)return;if(q.length>1&&b-a>1){let st=a,ly=null;for(let i=a;i<b;i++){R.setStart(t,i);R.setEnd(t,i+1);const r=R.getClientRects()[0];if(!r)continue;const y=Math.round(pt(Mi,r.left+r.width/2,r.top+r.height/2)[1]);if(ly!==null&&Math.abs(y-ly)>2){if(i>st)one(st,i);st=i;}ly=y;}one(st,b);return;}one(a,b);};
        const one=(a,b)=>{R.setStart(t,a);R.setEnd(t,b);const r=R.getBoundingClientRect(),p=pt(Mi,r.left+r.width/2,r.top+r.height/2);let w=d.slice(a,b),hy=w.endsWith('\u00ad');w=w.replace(/\u00ad/g,'')+(hy&&b<d.length?'-':'');if(up)w=w.toUpperCase();if(w.trim())W.push([w,p[0],p[1]+(A-D)/2]);};
        const re=/\S+/g;let m2;while(m2=re.exec(d))add(m2.index,m2.index+m2[0].length);TX.set(t,c={key,W});}
      const q={w:c.W,f:font,c:s.color,fs:pf(s.fontSize)};if(ls)q.ls=ls;const sw=pf(s.webkitTextStrokeWidth);if(sw>0&&alphaOf(s.webkitTextStrokeColor)>0){q.sw=sw;q.sc=s.webkitTextStrokeColor;q.po=/^stroke/.test(s.paintOrder);}const sh=shad(s.textShadow);if(sh&&sh.length)q.sh=sh;
      return alphaOf(q.c)>0||q.sw?q:null;}
    const isSvg=e=>e.namespaceURI==='http://www.w3.org/2000/svg';
    function meta(n,s){n.op=+s.opacity;const f=filt(s.filter);if(f&&f.length)n.fl=f;if(s.mixBlendMode&&s.mixBlendMode!=='normal')unsup.add('Mischmodus');if(/transform/.test(s.willChange))n.wc=1;
      const mk=s.maskImage||s.webkitMaskImage;if(mk&&mk!=='none'){if(/^(linear|radial)-gradient\(/.test(mk)&&split(mk).length===1)n.mk=mk;else unsup.add('mask');}}
    function read(el,Pc,inl){   // Pc = Eltern-Raum → Bildschirm; liefert Knoten mit n.m = eigener Raum → Eltern-Raum
      if(o.skip&&o.skip(el))return null;const s=getComputedStyle(el);if(s.display==='none')return null;if(s.display==='contents'){return{m:I,op:1,k:kids(el,Pc,s,{w:0,h:0},inl)};}
      const tag=el.tagName.toLowerCase(),n={id:idOf(el)};
      const zi=s.zIndex==='auto'?0:+s.zIndex;
      if(s.display==='inline'&&!['img','canvas','svg','video'].includes(tag)){   // Fließtext-Teile (b, span, mark …)
        n.m=I;n.op=+s.opacity;n.z=0;if(alphaOf(s.backgroundColor)>0&&s.visibility!=='hidden'){const Mi=inv(Pc);n.ib={c:s.backgroundColor,q:[...el.getClientRects()].map(r=>{const a=pt(Mi,r.left+r.width/2,r.top+r.height/2),z=sizeOf(Pc,r);return[a[0]-z[0]/2,a[1]-z[1]/2,z[0],z[1]];})};}
        n.k=kids(el,Pc,s,inl,inl);return n;}
      const T=tfm(s);let done=null;if(T&&T.m3){el.style.setProperty('transform','none','important');done=1;}
      const b=el.getBoundingClientRect();n.w=pf(s.width);n.h=pf(s.height);
      if(s.boxSizing!=='border-box'&&tag!=='svg'){n.w+=pf(s.paddingLeft)+pf(s.paddingRight)+pf(s.borderLeftWidth)+pf(s.borderRightWidth);n.h+=pf(s.paddingTop)+pf(s.paddingBottom)+pf(s.borderTopWidth)+pf(s.borderBottomWidth);}
      const A=T&&!T.m3?T.M:I,Pi=inv(Pc),c=pt(Pi,b.left+b.width/2,b.top+b.height/2),a=pt(A,n.w/2,n.h/2);n.m=mul(TL(c[0]-a[0],c[1]-a[1]),A);if(T&&T.m3)n.m3={v:T.m3,o:T.o};
      meta(n,s);n.z=zi>0?zi:zi<0?zi:(s.position!=='static'||T||n.op<1||n.fl)?.1:0;const Mc=mul(Pc,n.m);
      if(Math.abs(det(Mc))<1e-6||!isFinite(n.m[4])){if(done)el.style.removeProperty('transform');return null;}
      if(tag==='svg'){svgRoot(el,n,s);return n;}
      box(n,s);
      if(s.overflowX!=='visible'||s.overflowY!=='visible')n.ov=1;
      if(s.visibility!=='hidden'){
        if(tag==='img'){const u=el.currentSrc||el.src;if(u){image(u,n);n.fit=s.objectFit;if(s.imageRendering==='pixelated')n.px=1;}}
        else if(tag==='canvas'&&el.width>1&&el.height>1){const v=el._v==null?'n'+(++nonce):el._v;n.cv=idOf(el);n.v=v;CV.set(n.cv,el);if(s.imageRendering==='pixelated')n.px=1;}}
      if(tag!=='img'&&tag!=='canvas'){const cont={w:Math.round(n.w*8)/8,h:Math.round(n.h*8)/8,sib:el.childNodes.length+s.paddingTop+s.textAlign};n.k=kids(el,Mc,s,cont,cont);
        const bf=pseudo(el,'::before',n),af=pseudo(el,'::after',n);if(bf)n.k.unshift(bf);if(af)n.k.push(af);
        if(n.k.length>1)n.k=n.k.map((q,i)=>[q,i]).sort((a,b)=>(a[0].z||0)-(b[0].z||0)||a[1]-b[1]).map(q=>q[0]);}
      if(done)el.style.removeProperty('transform');return n;}
    // Größe eines (gedrehten) Rechtecks aus seinem Umriss zurückrechnen
    function sizeOf(M,r){const a=Math.abs(M[0]),b=Math.abs(M[1]),c=Math.abs(M[2]),d=Math.abs(M[3]),q=a*d-b*c;if(Math.abs(q)<.05*(a*d+b*c||1)){const s=Math.sqrt(Math.abs(det(M)));return[r.width/s,r.height/s];}return[(d*r.width-c*r.height)/q,(a*r.height-b*r.width)/q];}
    function kids(el,Mc,s,cont,inl){const k=[];for(const c of el.childNodes){if(c.nodeType===3){const t=text(c,s,Mc,null,cont);if(t)k.push({m:I,op:1,t,z:0});}else if(c.nodeType===1){const n=read(c,Mc,inl||cont);if(n)k.push(n);}}return k;}
    function pseudo(el,p,pn){const s=getComputedStyle(el,p);if(!s.content||s.content==='none'||s.content==='normal'||s.display==='none')return null;if(s.position!=='absolute'){unsup.add('Pseudo-Element im Fluss');return null;}
      const W=pn.w-pn.bw[1]-pn.bw[3],H=pn.h-pn.bw[0]-pn.bw[2],n={id:idOf(el)+p},v=(k,z)=>{const q=s[k];return q==='auto'||q===''?null:q.includes('%')?pf(q)/100*z:pf(q);};let l=v('left',W),r=v('right',W),t=v('top',H),b=v('bottom',H),w=v('width',W),h=v('height',H);
      if(s.boxSizing!=='border-box'){if(w!=null)w+=pf(s.borderLeftWidth)+pf(s.borderRightWidth);if(h!=null)h+=pf(s.borderTopWidth)+pf(s.borderBottomWidth);}
      if(w==null)w=W-(l||0)-(r||0);if(h==null)h=H-(t||0)-(b||0);if(l==null)l=W-(r||0)-w;if(t==null)t=H-(b||0)-h;n.w=w;n.h=h;const T=tfm(s);n.m=mul(TL(pn.bw[3]+l,pn.bw[0]+t),T?T.M:I);meta(n,s);const zi=s.zIndex==='auto'?0:+s.zIndex;n.z=zi||.1;box(n,s);n.k=[];
      const c=s.content.replace(/^"|"$/g,'');if(c)unsup.add('Text in Pseudo-Element');return n;}
    /* SVG */
    function svgRoot(el,n,s){const vb=el.viewBox.baseVal,W=vb&&vb.width||n.w,H=vb&&vb.height||n.h,par=el.getAttribute('preserveAspectRatio')||'',kx=n.w/W,ky=n.h/H,k=Math.min(kx,ky);const V=par==='none'?[kx,0,0,ky,0,0]:[k,0,0,k,(n.w-W*k)/2,(n.h-H*k)/2];
      if(s.overflowX!=='visible')n.ov=1;n.bw=[0,0,0,0];n.r=null;n.k=[{m:mul(V,TL(-(vb&&vb.x||0),-(vb&&vb.y||0))),op:1,k:svgKids(el),z:0}];}
    const svgKids=el=>[...el.children].map(svgEl).filter(Boolean);
    function svgT(el,s){const T=tfm(s);if(T)return T.M;const c=el.transform&&el.transform.baseVal&&el.transform.baseVal.consolidate();return c?[c.matrix.a,c.matrix.b,c.matrix.c,c.matrix.d,c.matrix.e,c.matrix.f]:I;}
    const pathOf=(el,tag)=>{const a=k=>pf(el.getAttribute(k));if(tag==='path')return el.getAttribute('d')||'';
      if(tag==='circle'||tag==='ellipse'){const x=a('cx'),y=a('cy'),rx=tag==='circle'?a('r'):a('rx'),ry=tag==='circle'?rx:a('ry');return`M${x+rx} ${y}A${rx} ${ry} 0 0 1 ${x-rx} ${y}A${rx} ${ry} 0 0 1 ${x+rx} ${y}Z`;}
      if(tag==='rect'){const x=a('x'),y=a('y'),w=a('width'),h=a('height');let r=a('rx')||a('ry');r=Math.min(r,w/2,h/2);return r?`M${x+r} ${y}h${w-2*r}a${r} ${r} 0 0 1 ${r} ${r}v${h-2*r}a${r} ${r} 0 0 1 ${-r} ${r}h${2*r-w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2*r-h}a${r} ${r} 0 0 1 ${r} ${-r}Z`:`M${x} ${y}h${w}v${h}h${-w}Z`;}
      if(tag==='line')return`M${a('x1')} ${a('y1')}L${a('x2')} ${a('y2')}`;if(tag==='polyline'||tag==='polygon')return'M'+(el.getAttribute('points')||'').trim()+(tag==='polygon'?'Z':'');return null;};
    const paintOf=(c,op,el)=>{if(!c||c==='none')return null;const m=/^url\("?[^#]*#([^")]+)"?\)/.exec(c);if(!m)return alphaOf(c)*op>0?{c,o:op}:null;const g=document.getElementById(m[1]);if(!g||g.tagName.toLowerCase()!=='lineargradient')return null;
      const u=g.getAttribute('gradientUnits')==='userSpaceOnUse',f=(k,d)=>{const v=g.getAttribute(k)??d;return String(v).includes('%')?pf(v)/100:pf(v);};let p=[f('x1','0%'),f('y1','0%'),f('x2','100%'),f('y2','0%')];if(!u){const b=el.getBBox();p=[b.x+p[0]*b.width,b.y+p[1]*b.height,b.x+p[2]*b.width,b.y+p[3]*b.height];}
      return{g:p,o:op,s:[...g.children].map(q=>{const z=getComputedStyle(q),v=q.getAttribute('offset')||'0';return[v.includes('%')?pf(v)/100:pf(v),z.stopColor,+z.stopOpacity];})};};
    function svgEl(el){const tag=el.tagName.toLowerCase();if(['defs','clippath','lineargradient','radialgradient','style','title'].includes(tag))return null;const s=getComputedStyle(el);if(s.display==='none')return null;const n={id:idOf(el),m:svgT(el,s),z:0};meta(n,s);
      if(tag==='g'){n.k=svgKids(el);return n.k.length?n:null;}if(s.visibility==='hidden')return null;
      const sw=pf(s.strokeWidth),F=paintOf(s.fill,+s.fillOpacity,el),K=sw>0?paintOf(s.stroke,+s.strokeOpacity,el):null;if(!F&&!K)return null;const g={f:F,s:K,w:sw,j:s.strokeLinejoin,c:s.strokeLinecap};if(/^stroke/.test(s.paintOrder))g.po=1;
      if(tag==='text'){const x=pf(el.getAttribute('x')),y=pf(el.getAttribute('y'));g.t=el.textContent;g.font=fontOf(s);g.x=x;g.y=y;g.a=s.textAnchor==='middle'?'center':s.textAnchor==='end'?'right':'left';g.b=/middle|central/.test(s.dominantBaseline)?s.dominantBaseline:'';const z=pf(s.fontSize);n.bb=[x-z*g.t.length,y-z,2*z*g.t.length,2*z];n.g=g;return n;}
      const d=pathOf(el,tag);if(!d)return null;g.d=d;
      if(K&&s.strokeDasharray!=='none'){let D=s.strokeDasharray.split(/[ ,]+/).map(pf),of=pf(s.strokeDashoffset);const pl=pf(el.getAttribute('pathLength'));if(pl){const L=(el.getTotalLength?el.getTotalLength():0)/pl;D=D.map(v=>v*L);of*=L;}if(D.some(v=>v>0)){g.da=D;g.do=of;}}
      const cp=/#([^")]+)/.exec(el.getAttribute('clip-path')||'');if(cp){const c=document.getElementById(cp[1]);if(c&&c.firstElementChild)g.cl=pathOf(c.firstElementChild,c.firstElementChild.tagName.toLowerCase());}
      const b=el.getBBox(),e=sw/2*(s.strokeLinejoin==='miter'?1.5:1);n.bb=[b.x-e,b.y-e,b.width+2*e,b.height+2*e];n.g=g;return n;}

    /* ---------- Umriss eines Knotens im eigenen Raum (für Zwischenbilder) ---------- */
    function bounds(n){if(n.B)return n.B;let B=null;const add=(a,b,c,d)=>{B=B?[Math.min(B[0],a),Math.min(B[1],b),Math.max(B[2],c),Math.max(B[3],d)]:[a,b,c,d];};
      if(n.w!=null&&(n.bg||n.bi||n.bd||n.im||n.cv||n.ov))add(0,0,n.w,n.h);if(n.sh)n.sh.forEach(s=>{if(!s.i){const e=s.r*1.6+s.g;add(s.x-e,s.y-e,n.w+s.x+e,n.h+s.y+e);}});
      if(n.ib)n.ib.q.forEach(q=>add(q[0],q[1],q[0]+q[2],q[1]+q[3]));
      if(n.bb)add(n.bb[0],n.bb[1],n.bb[0]+n.bb[2],n.bb[1]+n.bb[3]);
      if(n.t){mx.font=n.t.f;const e=(n.t.sw||0)+(n.t.sh?Math.max(...n.t.sh.map(s=>Math.max(Math.abs(s.x),Math.abs(s.y))+s.r*1.6)):0)+2;for(const w of n.t.w){const q=mx.measureText(w[0]).width/2+(n.t.ls||0)*w[0].length/2;add(w[1]-q-e,w[2]-n.t.fs-e,w[1]+q+e,w[2]+n.t.fs*.35+e);}}
      if(n.k&&!n.ov)for(const c of n.k){const b=grow(c,bounds(c));if(!b)continue;for(const p of[[b[0],b[1]],[b[2],b[1]],[b[0],b[3]],[b[2],b[3]]]){const q=pt(c.m,p[0],p[1]);add(q[0],q[1],q[0],q[1]);}}
      Object.defineProperty(n,'B',{value:B,enumerable:false});return B;}
    const grow=(n,b)=>{if(!b||!n.fl)return b;let[a,c,d,e]=b;for(const f of n.fl)if(f.s){const r=f.r*3;a=Math.min(a,a+f.x-r);c=Math.min(c,c+f.y-r);d=Math.max(d,d+f.x+r);e=Math.max(e,e+f.y+r);}return[a,c,d,e];};

    /* ---------- Zeichnen ---------- */
    const FAR=20000;
    function rr(x,X,Y,W,H,r){if(!r){x.rect(X,Y,W,H);return;}const[a,b,c,d]=r,E=(cx,cy,rx,ry,s)=>{if(rx>0&&ry>0)x.ellipse(cx,cy,rx,ry,0,s,s+Math.PI/2);else x.lineTo(cx,cy);};
      x.moveTo(X+a[0],Y);x.lineTo(X+W-b[0],Y);E(X+W-b[0],Y+b[1],b[0],b[1],-Math.PI/2);x.lineTo(X+W,Y+H-c[1]);E(X+W-c[0],Y+H-c[1],c[0],c[1],0);x.lineTo(X+d[0],Y+H);E(X+d[0],Y+H-d[1],d[0],d[1],Math.PI/2);x.lineTo(X,Y+a[1]);E(X+a[0],Y+a[1],a[0],a[1],Math.PI);x.closePath();}
    const inR=(r,t,ri,b,l)=>r&&[[Math.max(0,r[0][0]-l),Math.max(0,r[0][1]-t)],[Math.max(0,r[1][0]-ri),Math.max(0,r[1][1]-t)],[Math.max(0,r[2][0]-ri),Math.max(0,r[2][1]-b)],[Math.max(0,r[3][0]-l),Math.max(0,r[3][1]-b)]];
    const setSh=(x,M,s,far)=>{const k=Math.sqrt(Math.abs(det(M)));x.shadowColor=s.c;x.shadowBlur=s.r*k;x.shadowOffsetX=M[0]*s.x+M[2]*s.y+(far||0);x.shadowOffsetY=M[1]*s.x+M[3]*s.y;};
    const noSh=x=>{x.shadowColor='rgba(0,0,0,0)';x.shadowBlur=x.shadowOffsetX=x.shadowOffsetY=0;};
    function stops(g,L,len,rep){let a=L.map(q=>{const p=split(q,' '),c=[];let col='';p.forEach(z=>{if(/^-?[\d.]+(px|%)$/.test(z))c.push(z.endsWith('%')?pf(z)/100:pf(z)/len);else col=z;});return{col,c};});const S=[];a.forEach(q=>{if(q.c.length)q.c.forEach(v=>S.push([v,q.col]));else S.push([null,q.col]);});
      if(S[0][0]==null)S[0][0]=0;if(S[S.length-1][0]==null)S[S.length-1][0]=1;for(let i=1;i<S.length;i++)if(S[i][0]==null){let j=i;while(S[j][0]==null)j++;const a0=S[i-1][0],st=(S[j][0]-a0)/(j-i+1);for(let k=i;k<j;k++)S[k][0]=a0+st*(k-i+1);}for(let i=1;i<S.length;i++)S[i][0]=Math.max(S[i][0],S[i-1][0]);
      let R=S;if(rep){const P=S[S.length-1][0]-S[0][0];R=[];if(P>1e-4)for(let k=Math.floor(-S[0][0]/P)-0;k*P+S[0][0]<1&&R.length<3000;k++)S.forEach(q=>R.push([q[0]+k*P,q[1]]));}
      const Z=[];R.forEach((q,i)=>{if(alphaOf(q[1])>0){Z.push(q);return;}const p=R[i-1],n=R[i+1];if(p)Z.push([q[0],zero(alphaOf(p[1])>0?p[1]:n?n[1]:p[1])]);if(n)Z.push([q[0],zero(alphaOf(n[1])>0?n[1]:p?p[1]:n[1])]);if(!p&&!n)Z.push([q[0],'rgba(0,0,0,0)']);});
      // Farbe an den Rändern 0/1 einsetzen, falls Stopps außerhalb liegen (Verlauf wird dafür nicht umgerechnet – nur der sichtbare Teil zählt)
      const mix=(A,B,v)=>{const f=c=>{const m=/\(([^)]+)\)/.exec(c)[1].split(/[,\/]\s*|\s+/).map(Number);return[m[0],m[1],m[2],m[3]??1];},p=f(A[1]),q=f(B[1]),k=(v-A[0])/(B[0]-A[0]||1);return`rgba(${p.map((z,i)=>i<3?Math.round(z+(q[i]-z)*k):z+(q[i]-z)*k).join(',')})`;};
      let lo=null,hi=null;const V=[];Z.forEach(q=>{if(q[0]<0)lo=q;else if(q[0]>1){if(!hi)hi=q;}else V.push(q);});if(lo)V.unshift([0,V.length||hi?mix(lo,V[0]||hi,0):lo[1]]);if(hi)V.push([1,V.length?mix(lo&&V.length===1?lo:V[V.length-1],hi,1):hi[1]]);V.forEach(q=>g.addColorStop(Math.max(0,Math.min(1,q[0])),q[1]));}
    function fillGrad(x,q,w,h){const m=/^(repeating-)?(linear|radial)-gradient\((.*)\)$/.exec(q);if(!m){unsup.add(q.slice(0,30));return;}let L=split(m[3]);const rep=!!m[1];
      if(m[2]==='linear'){let a=Math.PI;if(/deg|turn|rad/.test(L[0])&&!/rgb/.test(L[0])){a=pf(L[0])*(/deg/.test(L[0])?Math.PI/180:/turn/.test(L[0])?2*Math.PI:1);L.shift();}else if(/^to /.test(L[0])){const t=L.shift();a=/top/.test(t)?0:/right/.test(t)?Math.PI/2:/left/.test(t)?-Math.PI/2:Math.PI;}
        const s=Math.sin(a),c=-Math.cos(a),l=Math.abs(w*s)+Math.abs(h*c),g=x.createLinearGradient(w/2-s*l/2,h/2-c*l/2,w/2+s*l/2,h/2+c*l/2);stops(g,L,l,rep);x.fillStyle=g;x.fillRect(0,0,w,h);return;}
      let cx=w/2,cy=h/2,ci=false,sz=null,ext='farthest-corner';if(!/^(rgb|#|transparent)/.test(L[0])){const p=L.shift(),[sh,at]=p.split(/\bat\b/);if(at){const v=split(at.trim(),' '),f=(z,W,H0)=>z==='center'?W/2:z==='left'||z==='top'?0:z==='right'||z==='bottom'?W:z.includes('%')?pf(z)/100*W:pf(z);cx=f(v[0],w);cy=f(v[1]||'50%',h);}
        ci=/circle/.test(sh);const e=/(closest|farthest)-(side|corner)/.exec(sh);if(e)ext=e[0];const z=sh.match(/-?[\d.]+(px|%)/g);if(z)sz=z.map((q,i)=>q.endsWith('%')?pf(q)/100*(i?h:w):pf(q));}
      let rx,ry;if(sz){rx=sz[0];ry=sz[1]??sz[0];}else{const f=/closest/.test(ext)?Math.min:Math.max;rx=f(cx,w-cx);ry=f(cy,h-cy);if(ci){if(/corner/.test(ext))rx=ry=f(Math.hypot(cx,cy),Math.hypot(w-cx,cy),Math.hypot(cx,h-cy),Math.hypot(w-cx,h-cy));else rx=ry=f(rx,ry);}else if(/corner/.test(ext)){rx*=Math.SQRT2;ry*=Math.SQRT2;}}
      if(!(rx>0&&ry>0))return;const g=x.createRadialGradient(0,0,0,0,0,rx);stops(g,L,rx,rep);x.save();x.beginPath();x.rect(0,0,w,h);x.clip();x.translate(cx,cy);x.scale(1,ry/rx);x.fillStyle=g;x.fillRect(-cx-1,(-cy)*rx/ry-1,w+2,h*rx/ry+2);x.restore();}
    const tiles=new Map();
    function bgLayers(x,n,M){const B=n.bi,bw=n.bw,W=n.w-bw[1]-bw[3],H=n.h-bw[0]-bw[2];x.save();x.translate(bw[3],bw[0]);
      for(let i=B.i.length-1;i>=0;i--){const q=B.i[i];if(q==='none')continue;const S=split(B.s[i%B.s.length],' '),um=/^url\("?(.*?)"?\)$/.exec(q),e=um&&img(um[1].replace(/\\"/g,'"'));if(um&&(!e||e.st!==1)){if(e&&e.bad)missing++;continue;}
        let w,h;if(S[0]==='cover'||S[0]==='contain'){const iw=e?e.W:W,ih=e?e.H:H,k=(S[0]==='cover'?Math.max:Math.min)(W/iw,H/ih);w=iw*k;h=ih*k;}else{const f=(z,Z)=>!z||z==='auto'?null:z.includes('%')?pf(z)/100*Z:pf(z);w=f(S[0],W);h=f(S[1],H);if(e){if(w==null&&h==null){w=e.W;h=e.H;}else if(w==null)w=h*e.W/e.H;else if(h==null)h=w*e.H/e.W;}else{w??=W;h??=H;}}
        if(!(w>0&&h>0))continue;const P=split(B.p[i%B.p.length],' '),ps=(z,Z,d)=>{if(!z)return 0;const c=/^calc\((.*)\)$/.exec(z);if(c)return c[1].split(/\s\+\s/).reduce((a,v)=>a+ps(v,Z,d),0);return z.includes('%')?pf(z)/100*(Z-d):pf(z);},px=ps(P[0],W,w),py=ps(P[1],H,h),R=split(B.r[i%B.r.length],' '),rX=!/no-repeat/.test(R[0])&&R[0]!=='repeat-y',rY=R[0]==='repeat-x'?false:!/no-repeat/.test(R[1]||R[0]);
        if(!e&&w>=W-.01&&h>=H-.01&&!px&&!py){fillGrad(x,q,W,H);continue;}
        x.save();x.beginPath();x.rect(0,0,W,H);x.clip();const k=Math.sqrt(Math.abs(det(M))),x0=rX?px-Math.ceil(px/w)*w:px,y0=rY?py-Math.ceil(py/h)*h:py;let im;
        const ky=q+'|'+Math.round(w*k)+'|'+Math.round(h*k);im=tiles.get(ky);if(!im){if(tiles.size>40)tiles.clear();im=document.createElement('canvas');im.width=Math.max(1,Math.round(w*k));im.height=Math.max(1,Math.round(h*k));const c=im.getContext('2d');if(e)c.drawImage(e.im,0,0,im.width,im.height);else{c.scale(im.width/w,im.height/h);fillGrad(c,q,w,h);}tiles.set(ky,im);}
        for(let y=y0;y<H;y+=h){for(let X=x0;X<W;X+=w){const a=Math.round(X*k)/k,b=Math.round(y*k)/k;x.drawImage(im,a,b,Math.round((X+w)*k)/k-a,Math.round((y+h)*k)/k-b);if(!rX)break;}if(!rY)break;}x.restore();}
      x.restore();}
    function border(x,n){const[t,r,b,l]=n.bw,{c,s}=n.bd,w=n.w,h=n.h,ring=(a,z)=>{x.beginPath();const f=(k)=>[t*k,r*k,b*k,l*k],A=f(a),Z=f(z);rr(x,A[3],A[0],w-A[1]-A[3],h-A[0]-A[2],inR(n.r,...A));rr(x,Z[3],Z[0],w-Z[1]-Z[3],h-Z[0]-Z[2],inR(n.r,...Z));x.fill('evenodd');};x.fillStyle=c;
      if(s==='double'){ring(0,1/3);ring(2/3,1);}else if(s==='dashed'||s==='dotted'){const q=t||l;x.save();x.beginPath();rr(x,q/2,q/2,w-q,h-q,inR(n.r,q/2,q/2,q/2,q/2));x.strokeStyle=c;x.lineWidth=q;let L=2*(w+h-2*q);if(n.r)L=Math.PI*(w-q);const N=Math.max(2,Math.round(L/(q*3)));x.setLineDash([L/N*2/3,L/N/3]);x.stroke();x.restore();}
      else ring(0,1);}
    const hasLS='letterSpacing'in CanvasRenderingContext2D.prototype;
    function drawText(x,t,M){x.font=t.f;x.textAlign='center';x.textBaseline='alphabetic';x.lineJoin='miter';x.miterLimit=4;const each=(f,L)=>{for(const w of L||t.w){if(t.ls&&!hasLS){let W=0;const C=[...w[0]],q=C.map((c,i)=>{const a=x.measureText(C.slice(0,i+1).join('')).width;return a;});W=q[q.length-1]+t.ls*C.length;x.textAlign='left';C.forEach((c,i)=>f(c,w[1]-W/2+(i?q[i]-x.measureText(c).width:0)+t.ls*i,w[2]));x.textAlign='center';}else f(w[0],w[1],w[2]);}};
      if(t.ls&&hasLS)x.letterSpacing=t.ls+'px';
      if(t.sh)for(let i=t.sh.length-1;i>=0;i--){const s=t.sh[i];if(s.r>0){x.save();x.setTransform(1,0,0,1,-FAR,0);x.transform(...M);setSh(x,M,s,FAR);x.fillStyle='#000';if(t.sw){x.strokeStyle='#000';x.lineWidth=t.sw;each((w,a,b)=>x.strokeText(w,a,b));}each((w,a,b)=>x.fillText(w,a,b));x.restore();}
        else{x.fillStyle=s.c;each((w,a,b)=>x.fillText(w,a+s.x,b+s.y));}}
      const st=L=>{if(t.sw){x.strokeStyle=t.sc;x.lineWidth=t.sw;each((w,a,b)=>x.strokeText(w,a,b),L);}},fi=L=>{if(alphaOf(t.c)>0){x.fillStyle=t.c;each((w,a,b)=>x.fillText(w,a,b),L);}};
      const Z=[];t.w.forEach(w=>{const l=Z[Z.length-1];if(l&&Math.abs(l[0][2]-w[2])<2)l.push(w);else Z.push([w]);});for(const L of t.sw?Z:[t.w]){if(t.po){st(L);fi(L);}else{fi(L);st(L);}}   // zeilenweise wie der Browser
      if(t.ls&&hasLS)x.letterSpacing='0px';}
    const P2=new Map(),p2=d=>{let p=P2.get(d);if(!p){if(P2.size>400)P2.clear();P2.set(d,p=new Path2D(d));}return p;};
    function drawShape(x,g){const ga=x.globalAlpha,set=q=>{if(!q.g){x.globalAlpha=ga*q.o;return q.c;}x.globalAlpha=ga*q.o;const l=x.createLinearGradient(...q.g);q.s.forEach(z=>{let c=z[1];if(z[2]<1){const m=/\(([^)]+)\)/.exec(c)[1].split(/[,\/]\s*|\s+/);c=`rgba(${m[0]},${m[1]},${m[2]},${z[2]*(m[3]??1)})`;}l.addColorStop(Math.max(0,Math.min(1,z[0])),c);});return l;};
      x.save();if(g.cl)x.clip(p2(g.cl));x.lineJoin=g.j==='round'||g.j==='bevel'?g.j:'miter';x.lineCap=g.c||'butt';x.miterLimit=4;
      if(g.t){x.font=g.font;x.textAlign=g.a;x.textBaseline='alphabetic';let y=g.y;if(g.b){const m=x.measureText('x');if(g.b==='middle')y+=m.actualBoundingBoxAscent/2;else{const q=x.measureText('Hg');y+=(q.fontBoundingBoxAscent-q.fontBoundingBoxDescent)/2;}}const f=()=>{if(g.f){x.fillStyle=set(g.f);x.fillText(g.t,g.x,y);}},s=()=>{if(g.s){x.strokeStyle=set(g.s);x.lineWidth=g.w;x.strokeText(g.t,g.x,y);}};if(g.po){s();f();}else{f();s();}x.restore();return;}
      const p=p2(g.d),f=()=>{if(g.f){x.fillStyle=set(g.f);x.fill(p);}},s=()=>{if(g.s){x.strokeStyle=set(g.s);x.lineWidth=g.w;if(g.da){x.setLineDash(g.da);x.lineDashOffset=g.do;}x.stroke(p);}};if(g.po){s();f();}else{f();s();}x.restore();}
    function own(x,n,M,a){   // eigener Kasten + Inhalt, dann Kinder
      x.save();x.setTransform(...M);x.globalAlpha=a;
      if(n.sh)for(let i=n.sh.length-1;i>=0;i--){const s=n.sh[i];if(s.i)continue;x.save();x.beginPath();const e=Math.max(n.w,n.h)*3+500;x.rect(-e,-e,n.w+2*e,n.h+2*e);rr(x,0,0,n.w,n.h,n.r);x.clip('evenodd');x.beginPath();const g=s.g,R=n.r&&n.r.map(q=>q.map(v=>v>0?v+g:0));
        if(!s.r){x.fillStyle=s.c;rr(x,s.x-g,s.y-g,n.w+2*g,n.h+2*g,R);x.fill();}else{x.setTransform(1,0,0,1,-FAR,0);x.transform(...M);setSh(x,M,s,FAR);x.fillStyle='#000';rr(x,-g,-g,n.w+2*g,n.h+2*g,R);x.fill();}x.restore();}
      if(n.bg||n.bi){const rd=n.r;if(rd||n.bi&&n.bw.some(v=>v)){x.save();x.beginPath();rr(x,0,0,n.w,n.h,rd);x.clip();}if(n.bg){x.fillStyle=n.bg;x.fillRect(0,0,n.w,n.h);}if(n.bi)bgLayers(x,n,M);if(rd||n.bi&&n.bw.some(v=>v))x.restore();}
      if(n.sh)for(const s of n.sh)if(s.i){const k=Math.sqrt(Math.abs(det(M))),ky=['i',JSON.stringify(s),Math.round(n.w*k),Math.round(n.h*k)].join('|');let c=tiles.get(ky);if(!c){c=document.createElement('canvas');c.width=Math.round(n.w*k/2);c.height=Math.round(n.h*k/2);const y=c.getContext('2d'),K=k/2,w=c.width,h=c.height;y.shadowColor=s.c;y.shadowBlur=s.r*K;y.shadowOffsetX=FAR+s.x*K;y.shadowOffsetY=s.y*K;y.beginPath();const g=s.g*K;y.rect(-FAR-w,-h,3*w,3*h);y.rect(-FAR+g,g,w-2*g,h-2*g);y.fill('evenodd');tiles.set(ky,c);}x.drawImage(c,0,0,n.w,n.h);}
      if(n.bd)border(x,n);
      if(n.ib){x.fillStyle=n.ib.c;n.ib.q.forEach(q=>x.fillRect(...q));}
      if(n.im||n.cv){let e,sx=0,sy=0,iw,ih,s;if(n.im){e=IM.get(n.im);s=e.im;iw=e.W;ih=e.H;if(e.gif){sx=n.fi%e.k*iw;sy=(n.fi/e.k|0)*ih;}}else{s=CV.get(n.cv);iw=s.width;ih=s.height;}
        const bw=n.bw,W=n.w-bw[1]-bw[3],H=n.h-bw[0]-bw[2];let dw=W,dh=H;if(n.fit==='contain'||n.fit==='cover'){const k=(n.fit==='cover'?Math.max:Math.min)(W/iw,H/ih);dw=iw*k;dh=ih*k;}x.imageSmoothingEnabled=!n.px;if(!n.px)x.imageSmoothingQuality='high';
        if(n.r||n.fit==='cover'){x.save();x.beginPath();rr(x,bw[3],bw[0],W,H,inR(n.r,...bw));x.clip();}x.drawImage(s,sx,sy,iw,ih,bw[3]+(W-dw)/2,bw[0]+(H-dh)/2,dw,dh);if(n.r||n.fit==='cover')x.restore();x.imageSmoothingEnabled=true;}
      if(n.g)drawShape(x,n.g);if(n.t)drawText(x,n.t,M);
      if(n.k&&n.k.length){if(n.ov){x.beginPath();const b=n.bw;rr(x,b[3],b[0],n.w-b[1]-b[3],n.h-b[0]-b[2],inR(n.r,...b));x.clip();}for(const c of n.k)draw(x,c,M,a);}
      x.restore();}
    const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;},cnt=n=>(n.bg||n.bi||n.bd?1:0)+(n.im||n.cv||n.g||n.t||n.ib?1:0)+(n.sh||n.t&&(n.t.sh||n.t.sw)?1:0)+(n.k?n.k.reduce((a,c)=>a+cnt(c),0):0);
    // Vergleich gerundet: gemessene Lagen schwanken beim Bewegen um Hundertstel-Pixel, sonst würde jede bewegte Karte in jedem Bild neu gezeichnet
    const near=(k,v)=>k==='m'?v.map((z,i)=>i<4?Math.round(z*1e3)/1e3:Math.round(z*10)/10):typeof v==='number'?Math.round(v*100)/100:v;
    function layer(n,k,V){   // Zwischenbild im eigenen Raum (Maßstab k), mit Filtern; bleibt, solange sich nichts darin ändert. V = sichtbarer Ausschnitt
      let b=grow(n,bounds(n));if(!b)return null;let cut=0;const e=2/k;b=[b[0]-e,b[1]-e,b[2]+e,b[3]+e];if(V){const c=[Math.max(b[0],V[0]),Math.max(b[1],V[1]),Math.min(b[2],V[2]),Math.min(b[3],V[3])];if(c[2]<=c[0]||c[3]<=c[1])return null;if(c.some((v,i)=>Math.abs(v-b[i])>.01)){cut=1;b=c;}}
      const id=n.id||0;const{m,op,z,m3,...q}=n,sg=JSON.stringify(q,near);let L=LY.get(id);if(L&&L.sg===sg&&(!cut&&!L.cut?L.k>=k*.985&&L.k<=k*1.7:cut&&L.cut&&L.k===k&&L.b.join()===b.join())){L.u=fr;return L;}
      const w=Math.max(1,Math.ceil((b[2]-b[0])*k)),h=Math.max(1,Math.ceil((b[3]-b[1])*k));if(L)L.c.width=L.c.height=0;let c=cvs(w,h),x=c.getContext('2d');own(x,n,[k,0,0,k,-b[0]*k,-b[1]*k],1);
      for(const f of n.fl||[]){const d=cvs(w,h),y=d.getContext('2d');
        if(f.gr!=null){y.drawImage(c,0,0);const I=y.getImageData(0,0,w,h),p=I.data,g=1-Math.min(1,f.gr);for(let i=0;i<p.length;i+=4)if(p[i+3]){const l=(.2126*p[i]+.7152*p[i+1]+.0722*p[i+2])*(1-g);p[i]=p[i]*g+l;p[i+1]=p[i+1]*g+l;p[i+2]=p[i+2]*g+l;}y.putImageData(I,0,0);}
        else if(f.b!=null){y.drawImage(c,0,0);if(f.b<1){y.globalCompositeOperation='source-atop';y.fillStyle=`rgba(0,0,0,${1-f.b})`;y.fillRect(0,0,w,h);}else{y.globalCompositeOperation='lighter';let r=f.b-1;while(r>.001){y.globalAlpha=Math.min(1,r);y.drawImage(c,0,0);r-=1;}y.globalAlpha=1;y.globalCompositeOperation='destination-in';y.drawImage(c,0,0);}}
        else{const R=f.r*2*k,q=Math.min(6,Math.floor(R/8));   // weite Schatten kleiner rechnen (kostet sonst beim Hineinzoomen am meisten), sichtbar gleich
          if(q>1){const t=cvs(Math.ceil(w/q),Math.ceil(h/q)),z=t.getContext('2d');z.shadowColor=f.s;z.shadowBlur=R/q;z.shadowOffsetX=FAR+f.x*k/q;z.shadowOffsetY=f.y*k/q;z.drawImage(c,-FAR,0,w/q,h/q);y.imageSmoothingQuality='high';y.drawImage(t,0,0,t.width*q,t.height*q);t.width=t.height=0;}
          else{y.shadowColor=f.s;y.shadowBlur=R;y.shadowOffsetX=f.x*k;y.shadowOffsetY=f.y*k;}y.drawImage(c,0,0);}
        c.width=c.height=0;c=d;}
      if(n.mk){const y=c.getContext('2d');y.save();y.setTransform(k,0,0,k,-b[0]*k,-b[1]*k);y.globalAlpha=1;y.globalCompositeOperation='destination-in';fillGrad(y,n.mk,n.w,n.h);y.restore();}
      LY.set(id,L={sg,k,b,c,u:fr,cut});return L;}
    function draw(x,n,D,a){if(!n.m)return;const M=mul(D,n.m),k=Math.sqrt(Math.abs(det(M)));if(k<.004||n.op<=.002)return;
      if(n.m3)return flip(x,n,M,k,a);
      if(n.fl||n.mk||n.wc||n.op<.999&&cnt(n)>1){let V=null;{const VW=x.canvas.width,VH=x.canvas.height,Mi=inv(M),X=[],Y=[];[[0,0],[VW,0],[0,VH],[VW,VH]].forEach(p=>{const q=pt(Mi,...p);X.push(q[0]);Y.push(q[1]);});const g=n.fl?Math.max(0,...n.fl.map(f=>f.s?f.r*3+Math.abs(f.x)+Math.abs(f.y):0)):0;V=[Math.min(...X)-g,Math.min(...Y)-g,Math.max(...X)+g,Math.max(...Y)+g];}
        const L=layer(n,k,V);if(!L)return;x.save();x.setTransform(...M);x.globalAlpha=a*n.op;x.imageSmoothingQuality='high';x.drawImage(L.c,L.b[0],L.b[1],L.c.width/L.k,L.c.height/L.k);x.restore();return;}
      own(x,n,M,a*n.op);}
    /* Drehung um die senkrechte Achse mit Perspektive: Zwischenbild in schmalen Streifen */
    function flip(x,n,M,k,a){const L=layer(n,k*1.15,null);if(!L)return;const v=n.m3.v,[ox,oy]=n.m3.o,pr=(X,Y)=>{X-=ox;Y-=oy;const w=v[3]*X+v[7]*Y+v[15];return[(v[0]*X+v[4]*Y+v[12])/w+ox,(v[1]*X+v[5]*Y+v[13])/w+oy];};
      // Streifen auf ganze Pixel einer Hilfsfläche, damit sich halb durchsichtige Schatten weder überlappen noch Lücken lassen
      const y0=L.b[1],y1=L.b[1]+L.c.height/L.k,W=L.c.width,q=L.k,st=4,E=[];for(let i=0;i<=W;i+=st)E.push([Math.min(i,W),pr(L.b[0]+Math.min(i,W)/L.k,y0),pr(L.b[0]+Math.min(i,W)/L.k,y1)]);if(E[E.length-1][0]<W)E.push([W,pr(L.b[0]+W/L.k,y0),pr(L.b[0]+W/L.k,y1)]);
      const xs=E.map(e=>e[1][0]),ys=E.flatMap(e=>[e[1][1],e[2][1]]),X=Math.min(...xs),Y=Math.min(...ys),c=cvs(Math.ceil((Math.max(...xs)-X)*q)+1,Math.ceil((Math.max(...ys)-Y)*q)+1),y=c.getContext('2d');
      for(let i=0;i+1<E.length;i++){const A=E[i],B=E[i+1],a0=Math.round((A[1][0]-X)*q),b0=Math.round((B[1][0]-X)*q),l=Math.min(a0,b0),w=Math.abs(b0-a0);if(!w)continue;const t=((A[1][1]+B[1][1])/2-Y)*q,u=((A[2][1]+B[2][1])/2-Y)*q;y.drawImage(L.c,A[0],0,B[0]-A[0],L.c.height,l,t,w,u-t);}
      x.save();x.setTransform(...M);x.globalAlpha=a*n.op;x.imageSmoothingQuality='high';x.drawImage(c,X,Y,c.width/q,c.height/q);x.restore();c.width=c.height=0;}
    const tree=()=>{pend=[];const r=root.getBoundingClientRect(),w=root.offsetWidth;const k=r.width/w||1;return read(root,[k,0,0,k,r.left-0,r.top-0].map((v,i)=>v));};
    return{unsup,get missing(){return missing;},
      async frame(x){fr++;const Q=window.__vxP,q0=Q&&performance.now();let t=tree();if(Q)Q.read+=performance.now()-q0;for(let g=0;pend.length&&g<4;g++){await Promise.all(pend);t=tree();}if(!t)return;
        const VW=x.canvas.width;t.m=I;t.op=1;t.z=0;x.save();const f=VW/t.w;for(const c of t.k)draw(x,c,[f,0,0,f,0,0],1);x.restore();
        for(const[i,L]of LY)if(fr-L.u>45){L.c.width=L.c.height=0;LY.delete(i);}CV.clear();if(Q){Q.all+=performance.now()-q0;Q.n++;if(Q.n%40===0)(Q.log=Q.log||[]).push([Math.round(performance.now()/100)/10,LY.size,Math.round(Q.all/Q.n)]);}},
      reset(){GT.clear();missing=0;},
      free(){for(const L of LY.values())L.c.width=L.c.height=0;LY.clear();for(const c of tiles.values())c.width=c.height=0;tiles.clear();}};}
  return{make,img};
})();
