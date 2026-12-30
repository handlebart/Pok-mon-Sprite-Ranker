
/* ===================== CUSTOM-SHINY (Werkstatt) =====================
   Ein Custom = ein „Rezept“: Farbgruppen (aus dem offiziellen Artwork) bekommen neue Zielfarben.
   Das Rezept gilt für Artwork, animiertes 3D-Modell und Pixel-Sprite gleichermaßen.
   Rechnen in OKLab (wahrnehmungsgerecht): Licht & Schatten bleiben erhalten, Übergänge bleiben weich. */
(function(){
  const T=HBW.create({key:'shiny',title:'Custom-Shiny',icon:'✨',menu:true,autoSec:1.4,clip:true,
    desc:'Eigene Shiny-Farben auf Artwork, Pixel und 3D – als Short Station für Station.'});
  const $=T.$;
  /* Sonderformen (Mega, Regional, Gigadynamax, andere) – eigene Nummern ab 10001, Daten aus hbw/csdata.js */
  const FORMS=window.CS_FORMS||[],FBY=new Map(FORMS.map(f=>[f[0],f])),FOF=new Map(),FNAME=new Map(FORMS.map(f=>[f[2].toLowerCase(),f[0]]));
  FORMS.forEach(f=>{if(!FOF.has(f[1]))FOF.set(f[1],[]);FOF.get(f[1]).push(f);});
  const nm=id=>FBY.has(+id)?FBY.get(+id)[2]:HBW.nameOf(id),spOf=id=>FBY.has(+id)?FBY.get(+id)[1]:+id;
  const idOfQ=t=>HBW.idOf(t)||FNAME.get(String(t||'').trim().toLowerCase())||null;
  let S=T.load({id:6,src:'art',k:8,per:{},sOn:true,vol:70,title:''});
  // Modus „Abstimmung“ entfernt (v537, Nutzer nutzt ihn nicht) – alte Einstellungen aufräumen
  delete S.mode;delete S.vote;delete S.showOrig;{const c=T.load({});if(['mode','vote','showOrig'].some(k=>k in c)){delete c.mode;delete c.vote;delete c.showOrig;T.save(c);}}   // saveOwn führt zusammen, löscht also nichts
  // Musik hieß früher S.bg – derselbe Name wie der Bühnen-Hintergrund des Grundgerüsts; dadurch überschrieben sich beide (Fehler „BGM[type]“)
  if(S.bgm===undefined){S.bgm=['pad','lofi','chip','box','epic'].includes(S.bg)?S.bg:'off';}
  const OPTK=['hq','hqT','hqY','bd','bdA','bdM','bdLay','lqS','thPos','thF','fxW','cam','camS','camY','col','colLay','colV'];   // werden zum Ausschalten gelöscht
  const save=()=>T.saveOwn(S,OPTK);

  /* ---------- Farbmathematik (sRGB ↔ OKLab) ---------- */
  const LIN=new Float32Array(256);for(let i=0;i<256;i++){const c=i/255;LIN[i]=c<=0.04045?c/12.92:Math.pow((c+0.055)/1.055,2.4);}
  const gam=c=>{const v=c<=0.0031308?12.92*c:1.055*Math.pow(Math.max(0,c),1/2.4)-0.055;return v<0?0:v>1?255:Math.round(v*255);};
  function lab(r,g,b){r=LIN[r];g=LIN[g];b=LIN[b];
    const l=Math.cbrt(0.4122214708*r+0.5363325363*g+0.0514459929*b),m=Math.cbrt(0.2119034982*r+0.6806995451*g+0.1073969566*b),s=Math.cbrt(0.0883024619*r+0.2817188376*g+0.6299787005*b);
    return[0.2104542553*l+0.7936177850*m-0.0040720468*s,1.9779984951*l-2.4285922050*m+0.4505937099*s,0.0259040371*l+0.7827717662*m-0.8086757660*s];}
  function rgb(L,a,b){const l_=L+0.3963377774*a+0.2158037573*b,m_=L-0.1055613458*a-0.0638541728*b,s_=L-0.0894841775*a-1.2914855480*b;
    const l=l_*l_*l_,m=m_*m_*m_,s=s_*s_*s_;
    return[gam(4.0767416621*l-3.3077115913*m+0.2309699292*s),gam(-1.2684380046*l+2.6097574011*m-0.3413193965*s),gam(-0.0041960863*l-0.7034186147*m+1.7076147010*s)];}
  function inG(L,a,b){const l_=L+0.3963377774*a+0.2158037573*b,m_=L-0.1055613458*a-0.0638541728*b,s_=L-0.0894841775*a-1.2914855480*b,l=l_*l_*l_,m=m_*m_*m_,s=s_*s_*s_,e=-0.002,f=1.002;
    const r=4.0767416621*l-3.3077115913*m+0.2309699292*s,g=-1.2684380046*l+2.6097574011*m-0.3413193965*s,bb=-0.0041960863*l-0.7034186147*m+1.7076147010*s;return r>e&&r<f&&g>e&&g<f&&bb>e&&bb<f;}
  function maxC(L,h){let lo=0,hi=0.4;const c=Math.cos(h*Math.PI/180),sn=Math.sin(h*Math.PI/180);for(let i=0;i<12;i++){const m=(lo+hi)/2;if(inG(L,m*c,m*sn))lo=m;else hi=m;}return lo;}
  const lch=([L,a,b])=>[L,Math.hypot(a,b),(Math.atan2(b,a)*180/Math.PI+360)%360];
  const fromLch=(L,C,h)=>[L,C*Math.cos(h*Math.PI/180),C*Math.sin(h*Math.PI/180)];
  const css=p=>{const[r,g,b]=rgb(...p);return`rgb(${r},${g},${b})`;};
  const dist=(p,q)=>{const dL=p[0]-q[0],da=p[1]-q[1],db=p[2]-q[2];return 0.55*dL*dL+da*da+db*db;};   // Farbton/Sättigung zählen mehr als Helligkeit (Schatten bleiben in ihrer Gruppe)
  const rnd=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};

  /* ---------- Farbgruppen: Normalfarbe UND Shiny-Farbe zusammen (k-means in OKLab) ----------
     Jeder Pixel zählt als Paar „normal → shiny“. So trennt das Tool genau die Flächen, die auch beim offiziellen Shiny
     getrennt wurden – z. B. Augen, die beim Shiny gleich bleiben, während der Körper die Farbe wechselt. */
  // Abstand = Normalfarbe + „Shiny-Veränderung“ (Shiny minus Normal). Die Veränderung ist zwischen Artwork, 3D und Pixel
  // viel ähnlicher als die absoluten Farben (3D ist anders beleuchtet). wL: Gewicht der Helligkeit (bei 3D/Pixel klein).
  function jd(n,s,g,wL=0.55){const gs=g.s||g.m,a=n[0]-g.m[0],b=n[1]-g.m[1],c=n[2]-g.m[2],x=(s[0]-n[0])-(gs[0]-g.m[0]),y=(s[1]-n[1])-(gs[1]-g.m[1]),z=(s[2]-n[2])-(gs[2]-g.m[2]);
    return wL*a*a+b*b+c*c+wL*x*x+y*y+z*z;}
  function clusters(N,Sh,k,seed){
    const R=rnd(seed),P=[],d=N.data,e=Sh?Sh.data:null,n=d.length/4,step=Math.max(1,Math.floor(n/7000));
    for(let i=0;i<n;i+=step){const o=i*4;if(d[o+3]<200)continue;const a=lab(d[o],d[o+1],d[o+2]);P.push({m:a,s:e&&e[o+3]>=200?lab(e[o],e[o+1],e[o+2]):a});}
    if(!P.length)return[];
    const C=[{...P[Math.floor(R()*P.length)]}];
    while(C.length<Math.min(k,P.length)){const dd=P.map(p=>Math.min(...C.map(c=>jd(p.m,p.s,c))));const sum=dd.reduce((a,b)=>a+b,0);let t=R()*sum,i=0;while(i<dd.length-1&&(t-=dd[i])>0)i++;C.push({...P[i]});}
    const A=new Int32Array(P.length);
    for(let it=0;it<16;it++){const acc=C.map(()=>[0,0,0,0,0,0,0]);
      P.forEach((p,j)=>{let b=0,bd=1e9;C.forEach((c,i)=>{const x=jd(p.m,p.s,c);if(x<bd){bd=x;b=i;}});A[j]=b;const s=acc[b];for(let q=0;q<3;q++){s[q]+=p.m[q];s[q+3]+=p.s[q];}s[6]++;});
      acc.forEach((s,i)=>{if(s[6])C[i]={m:[s[0]/s[6],s[1]/s[6],s[2]/s[6]],s:[s[3]/s[6],s[4]/s[6],s[5]/s[6]]};});}
    let G=C.map(c=>({m:c.m,s:c.s,n:0}));A.forEach(i=>G[i].n++);G=G.filter(g=>g.n>P.length*0.004);
    for(let ch=true;ch;){ch=false;
      for(let i=0;i<G.length&&!ch;i++)for(let j=i+1;j<G.length;j++)if(jd(G[j].m,G[j].s,G[i])<0.0015){const a=G[i],b=G[j],t=a.n+b.n,mix=(x,y)=>x.map((v,q)=>(v*a.n+y[q]*b.n)/t);
        a.m=mix(a.m,b.m);a.s=mix(a.s,b.s);a.n=t;G.splice(j,1);ch=true;break;}}
    return G.sort((a,b)=>b.n-a.n);}

  /* ---------- Farbflächen: Abstufungen (Licht/Schatten) einer Farbe zu EINER Fläche zusammenfassen ----------
     Gleicher Farbton + gleiche Veränderung beim Shiny, nur andere Helligkeit → eine Fläche (z. B. Glurak-Körper hell + Schatten).
     Man stellt eine Farbe ein, die Abstufungen werden automatisch daraus abgeleitet. */
  const hdiff=(a,b)=>Math.abs(((a-b)%360+540)%360-180);
  function surfaces(G,CL,thr=0.45){const par=G.map((_,i)=>i),f=i=>par[i]===i?i:(par[i]=f(par[i]));
    const same=(a,b)=>{const[La,Ca,ha]=lch(a.m),[Lb,Cb,hb]=lch(b.m),[,Sa,sha]=lch(a.s||a.m),[,Sb,shb]=lch(b.s||b.m);
      if(Math.abs(La-Lb)>0.38)return false;
      const chrom=Ca>0.03&&Cb>0.03;if(chrom!==(Ca>0.03||Cb>0.03))return false;
      if(chrom?hdiff(ha,hb)>28:Math.abs(La-Lb)>0.15)return false;
      // Beim Shiny: behalten beide ihre Farbigkeit – oder verlieren beide sie (z. B. Glurak-Körper → grau)? Muss gleich sein.
      // 3D/Pixel: Shiny ist dort oft insgesamt matter beleuchtet → niedrigere Schwelle (thr)
      const keep=(C,S)=>C>0.03?S>=thr*C:S>0.04;if(keep(Ca,Sa)!==keep(Cb,Sb))return false;
      if(Sa>0.04&&Sb>0.04&&hdiff(sha,shb)>35)return false;
      return true;};
    const no=(a,b)=>!!CL&&CL.some(([x,y])=>{const fx=f(x),fy=f(y);return(fx===a&&fy===b)||(fx===b&&fy===a);});   // räumlich getrennte Teile nie zusammenlegen
    for(let i=0;i<G.length;i++)for(let j=i+1;j<G.length;j++)if(same(G[i],G[j])){const a=f(i),b=f(j);if(a!==b&&!no(a,b))par[b]=a;}
    const map=new Map();G.forEach((g,i)=>{const r=f(i);if(!map.has(r))map.set(r,[]);map.get(r).push(i);});
    return[...map.values()];}
  function surfInfo(G,F){return F.map(gi=>{const n=gi.reduce((a,i)=>a+G[i].n,0),m=[0,1,2].map(c=>gi.reduce((a,i)=>a+G[i].m[c]*G[i].n,0)/n);
    return{gi:gi.slice().sort((a,b)=>G[a].m[0]-G[b].m[0]),m,n};}).sort((a,b)=>b.n-a.n);}
  /* Räumliche Trennung (am Artwork): Hat eine Fläche ein abgetrenntes Teil, das ganz anders aufgebaut ist als ihr Hauptteil
     (z. B. Glurak: heller Flammenkern ↔ Bauch – beide beim Shiny unverändert und ähnlich gelb), wird es eine eigene Gruppe.
     Linke/rechte Flügelhälfte sind gleich aufgebaut → bleiben zusammen. Arme hängen nur über Linien am Körper → bleiben zusammen. */
  function splitSpatial(N,Sh,g,thr){let F=surfaces(g,null,thr),CL=[];
    for(let round=0;round<3;round++){
      const tmp={g,F:surfInfo(g,F)},res=process(N,Sh,tmp,null,{soft:false,protect:false,quant:false,wL:.55}),G=res.G,W=N.width,H=N.height,n=W*H,d=N.data;
      const sf=new Int16Array(g.length);tmp.F.forEach((f,fi)=>f.gi.forEach(i=>sf[i]=fi));
      const line=new Uint8Array(n);let opaque=0;for(let i=0,p=0;i<n;i++,p+=4){if(d[p+3]<40)continue;opaque++;if(0.2126*d[p]+0.7152*d[p+1]+0.0722*d[p+2]<70)line[i]=1;}
      const SG=new Int16Array(n);for(let i=0;i<n;i++)SG[i]=G[i]>=0&&!line[i]?sf[G[i]]:-1;
      const comp=new Int32Array(n).fill(-1),stack=new Int32Array(n),Rb=Math.max(3,Math.round(W/120)),comps=[];
      for(let s0=0;s0<n;s0++){if(SG[s0]<0||comp[s0]>=0)continue;const ss=SG[s0],cid=comps.length,mem=[];let sp=0;stack[sp++]=s0;comp[s0]=cid;
        while(sp){const i=stack[--sp];mem.push(i);const x0=i%W,y0=(i/W)|0;
          for(const[dx,dy]of DIRS){let xx=x0,yy=y0;for(let k=0;k<=Rb;k++){xx+=dx;yy+=dy;if(xx<0||yy<0||xx>=W||yy>=H)break;const j=yy*W+xx;
            if(SG[j]===ss){if(comp[j]<0){comp[j]=cid;stack[sp++]=j;}break;}if(!line[j])break;}}}
        comps.push({sf:ss,mem});}
      let changed=false;const add=[];
      tmp.F.forEach((f,fi)=>{if(f.gi.length<1)return;const cs=comps.filter(c=>c.sf===fi&&c.mem.length>=opaque*0.008).sort((a,b)=>b.mem.length-a.mem.length);if(cs.length<2)return;
        // Vergleich nur über Farbton/Sättigung (a,b) – Helligkeit egal, sonst würden z. B. hellere Arme vom Körper getrennt
        const ab=c=>{let a=0,b=0;c.mem.forEach(i=>{const p=i*4,l=lab(d[p],d[p+1],d[p+2]);a+=l[1];b+=l[2];});return[a/c.mem.length,b/c.mem.length];},M=ab(cs[0]);
        for(const c of cs.slice(1)){const v=ab(c);if(Math.hypot(v[0]-M[0],v[1]-M[1])>0.04)add.push({c,fi});}});
      if(!add.length)break;
      const e=Sh&&Sh.width===N.width?Sh.data:null,scale=g.reduce((a,x)=>a+x.n,0)/opaque;
      add.forEach(({c,fi})=>{if(g.length>=16)return;const mS=[0,0,0],sS=[0,0,0];c.mem.forEach(i=>{const p=i*4,a=lab(d[p],d[p+1],d[p+2]),b=e&&e[p+3]>=40?lab(e[p],e[p+1],e[p+2]):a;for(let q=0;q<3;q++){mS[q]+=a[q];sS[q]+=b[q];}});
        const k=c.mem.length,ng={m:mS.map(v=>v/k),s:sS.map(v=>v/k),n:Math.max(1,Math.round(k*scale)),sp:1};g.push(ng);const ni=g.length-1;
        tmp.F[fi].gi.forEach(gi=>CL.push([ni,gi]));changed=true;});
      F=surfaces(g,CL,thr);if(!changed)break;}
    return{g,F,CL};}

  /* Umfärben einer Fläche: bunte Flächen über Farbton-Drehung + Sättigungs-Faktor + Helligkeits-Verschiebung (Abstufungen bleiben erhalten),
     graue Flächen über einfache Verschiebung. */
  // Bunte Fläche: Farbton jedes Pixels wird zum Zielfarbton gezogen (Abweichungen nur gedämpft übernommen),
  // Sättigung relativ zur Fläche, aber gestaucht – so werden matte Schattenpixel (z. B. olivgrün im 3D-Modell) nicht knallig verstärkt.
  function xform(f,t){if(!t)return null;const[SL,SC,Sh]=lch(f.m),[TL,TC,Th]=lch(t);
    if(SC>0.035)return{k:'c',dL:TL-SL,TC,Th:Th*Math.PI/180,Sh:Sh*Math.PI/180,SC,hk:Math.max(0.2,Math.min(1,SC/0.12))};return{k:'a',d:[t[0]-f.m[0],t[1]-f.m[1],t[2]-f.m[2]],t:[t[1],t[2]],m:[f.m[1],f.m[2]]};}
  // graue Fläche: Helligkeit wie bisher verschieben, eigenen Farbstich der Pixel aber nur zu TINT übernehmen (v534) – sonst blieben z. B. die
  // marineblauen Schatten von Mega-Glurak X blau, während der neutral graue Rest die Zielfarbe annahm
  const TINT=0.25;
  // eigene Farbabweichung eines Pixels nur schwach übernehmen (max. ±15°) – sonst kippen olivfarbene Schatten in Lila/Grün
  function applyX(x,l){if(!x)return l;if(x.k==='a')return x.t?[l[0]+x.d[0],x.t[0]+TINT*(l[1]-x.m[0]),x.t[1]+TINT*(l[2]-x.m[1])]:[l[0]+x.d[0],l[1]+x.d[1],l[2]+x.d[2]];
    const C=Math.hypot(l[1],l[2]),rel=Math.min(2.5,C/x.SC),C2=x.TC*Math.pow(rel,0.7);let dv=Math.atan2(l[2],l[1])-x.Sh;dv=Math.atan2(Math.sin(dv),Math.cos(dv));
    dv=Math.max(-0.26,Math.min(0.26,dv*x.hk*0.5*Math.min(1,rel)));const h=x.Th+dv;return[l[0]+x.dL,C2*Math.cos(h),C2*Math.sin(h)];}

  /* ---------- Licht-unabhängige Merkmale (für Pixel & 3D mit eigener Erkennung) ----------
     Ein Schatten macht eine Farbe dunkler und matter, ändert aber kaum ihren Farbton und kaum, WIE sie sich beim Shiny verändert.
     Merkmale: Farbton normal, Farbton shiny, Verhältnis Sättigung shiny/normal, Verhältnis Helligkeit shiny/normal;
     Helligkeit zählt nur bei grauen Farben (Weiß ↔ Schwarz). So landen Licht- und Schattenseite derselben Fläche in EINER Gruppe. */
  function feat(nl,sl){if(!sl)sl=nl;const Cn=Math.hypot(nl[1],nl[2]),Cs=Math.hypot(sl[1],sl[2]),wn=Math.min(1,Cn/0.05),ws=Math.min(1,Cs/0.05),hn=Math.atan2(nl[2],nl[1]),hs=Math.atan2(sl[2],sl[1]);
    const r=Cn>0.03?Math.min(1.5,Cs/Cn):(Cs>0.04?1.5:0),lr=Math.min(1.5,sl[0]/Math.max(0.05,nl[0]));
    return[wn*Math.cos(hn),wn*Math.sin(hn),0.8*ws*Math.cos(hs),0.8*ws*Math.sin(hs),0.7*r,0.6*lr,0.9*(1-wn)*nl[0]];}
  const fd=(a,b)=>{let s=0;for(let i=0;i<7;i++){const d=a[i]-b[i];s+=d*d;}return s;};
  function clustersF(pairs,k,seed){const R=rnd(seed),X=[];
    let tot=0;pairs.forEach(([N])=>{const d=N.data;for(let i=3;i<d.length;i+=4)if(d[i]>=200)tot++;});const step=Math.max(1,Math.floor(tot/9000));let c=0;
    pairs.forEach(([N,Sh])=>{const d=N.data,e=Sh?Sh.data:null;for(let o=0;o<d.length;o+=4){if(d[o+3]<200)continue;if((c++)%step)continue;
      const nl=lab(d[o],d[o+1],d[o+2]),sl=e&&e[o+3]>=200?lab(e[o],e[o+1],e[o+2]):null;X.push({f:feat(nl,sl),m:nl,s:sl||nl});}});
    if(!X.length)return[];
    const C=[X[Math.floor(R()*X.length)].f.slice()];
    while(C.length<Math.min(k,X.length)){const dd=X.map(p=>Math.min(...C.map(q=>fd(p.f,q))));const sum=dd.reduce((a,b)=>a+b,0);let t=R()*sum,i=0;while(i<dd.length-1&&(t-=dd[i])>0)i++;C.push(X[i].f.slice());}
    const A=new Int32Array(X.length);
    for(let it=0;it<18;it++){const acc=C.map(()=>new Float64Array(8));
      X.forEach((p,j)=>{let b=0,bd=1e9;C.forEach((q,i)=>{const x=fd(p.f,q);if(x<bd){bd=x;b=i;}});A[j]=b;const s=acc[b];for(let q=0;q<7;q++)s[q]+=p.f[q];s[7]++;});
      acc.forEach((s,i)=>{if(s[7])C[i]=[...s.slice(0,7)].map(v=>v/s[7]);});}
    let G=C.map(f=>({f,m:[0,0,0],s:[0,0,0],n:0}));
    X.forEach((p,j)=>{const g=G[A[j]];g.n++;for(let q=0;q<3;q++){g.m[q]+=p.m[q];g.s[q]+=p.s[q];}});
    G=G.filter(g=>g.n>X.length*0.002);G.forEach(g=>{g.m=g.m.map(v=>v/g.n);g.s=g.s.map(v=>v/g.n);});
    // Ausreißer: Pixel, die schlecht zu ihrer Gruppe passen (z. B. Rückenflossen, die beim Shiny rot werden, aber beim weißen Körper gelandet sind),
    // bekommen eigene Gruppen – so lange es eine erkennbare Stelle ist und noch Platz ist (max. 16 Gruppen für die Grafikeinheit)
    for(let round=0;round<3&&G.length<16;round++){const out=X.filter(p=>Math.min(...G.map(g=>fd(p.f,g.f)))>0.12);if(out.length<X.length*0.004)break;
      let c=out[0].f.slice();for(let it=0;it<8;it++){const near=out.filter(p=>fd(p.f,c)<0.12);if(!near.length)break;c=[0,1,2,3,4,5,6].map(q=>near.reduce((a,p)=>a+p.f[q],0)/near.length);}
      const mem=out.filter(p=>fd(p.f,c)<0.12);if(mem.length<X.length*0.002)break;const g={f:c,m:[0,0,0],s:[0,0,0],n:mem.length};mem.forEach(p=>{for(let q=0;q<3;q++){g.m[q]+=p.m[q]/mem.length;g.s[q]+=p.s[q]/mem.length;}});G.push(g);}
    return G.sort((a,b)=>b.n-a.n);}
  // Flächen aus licht-unabhängigen Gruppen: nur wirklich gleich aufgebaute zusammenlegen
  // 3D-Modelle mit eigenen, strengeren Regeln (kx in surfacesK). Nur hier eintragen, wenn das Problem bei genau diesem Pokémon auftrat.
  const STRICT3=new Set([864]);
  // Pokémon-eigene Flächen (v596, Nutzer: Kyurem – Eis und grauer Körper wurden eine Fläche, 3D von Schwarzem/Weißem Kyurem bunt gemischt).
  // Die allgemeinen Regeln trennen das nicht (Eis bleibt im Shiny hell, der Körper wird dunkel – liegt aber innerhalb der Toleranz).
  // Statt neuer Regeln für alle: je Nummer und Quelle Körperteile mit Vorbild-Merkmalen (feat-Vektoren der von Hand zugeordneten Gruppen).
  // Jede Gruppe kommt zum Teil mit dem nächsten Vorbild; passt keins (Abstand > PARTMAX), bleibt sie eine eigene Fläche.
  // px gilt nur für das Gen-5-Sprite (animiert/still). Wirkt nur bei frischer Erkennung / „Flächen neu erkennen“ (Grundsatz).
  const PARTMAX=0.35,PARTS={
    646:{art:{'Körper':[[0.02,-0.36,-0.28,-0.34,0,0.33,0.26],[0.04,-0.04,-0.27,-0.30,0,0.39,0.48],[-0.03,-0.01,-0.06,-0.07,0,0.14,0.21],[-0.02,-0.18,-0.50,-0.47,1.05,0.47,0.54]],
        'Eis':[[-0.24,-0.04,-0.17,-0.11,0,0.60,0.46],[-0.49,-0.27,-0.25,-0.43,0,0.59,0.35],[-0.31,-0.18,-0.15,-0.27,0,0.60,0.51],[-0.54,-0.28,-0.28,-0.44,0.75,0.59,0.32],[-0.12,0.02,-0.10,-0.02,0,0.55,0.27],
          [-0.14,-0.36,0.01,-0.46,0,0.59,0.31],[-0.38,-0.16,-0.21,-0.28,0,0.59,0.41],[-0.02,-0.05,-0.01,-0.05,0,0.60,0.79],[0.07,-0.42,-0.09,-0.27,0.01,0.59,0.41]],
        'Schwanzflosse':[[-0.14,-0.55,0.07,-0.72,1.04,0.58,0.21]],'Krallen':[[0.11,0.09,0.11,0.07,0,0.60,0.54]],'Gelb':[[-0.21,0.95,0.75,-0.22,0.79,0.54,0.01]]},
      px:{'Eis':[[-0.60,-0.80,0.09,-0.79,0.75,0.58,0],[-0.42,-0.63,0.05,-0.80,1.05,0.56,0.13],[-0.15,-0.79,0.05,-0.80,1.05,0.55,0.14],[-0.50,-0.86,0.03,-0.80,0.84,0.54,0],[-0.44,-0.36,-0.08,-0.22,0,0.61,0.38]],
        'Körper':[[-0.04,-0.53,-0.45,-0.58,1.05,0.44,0.29],[0.07,-0.24,-0.54,-0.38,1.05,0.42,0.38],[0.14,-0.52,-0.28,-0.33,0,0.42,0.16],[0,0,0,0,0,0.60,0.16]],
        'Krallen':[[0,0,0,0,0,0.60,0.90],[0,0,0,0,0,0.60,0.77]],'Gelb':[[-0.20,0.98,0.77,-0.21,0.85,0.43,0],[0,1,0.77,-0.23,0.49,0.43,0]]},
      '3d':{'Körper':[[-0.08,-0.08,-0.24,-0.26,0,0.43,0.53],[-0.07,-0.08,-0.16,-0.20,0,0.45,0.42],[-0.05,-0.06,-0.08,-0.09,0,0.50,0.30]],
        'Eis':[[-0.29,-0.39,0.11,-0.47,0,0.57,0.32],[-0.39,-0.14,0.01,-0.17,0,0.59,0.51],[-0.51,-0.50,0.04,-0.57,0.70,0.59,0.21],[-0.13,-0.05,0.03,-0.05,0,0.60,0.74],[-0.34,-0.72,0.10,-0.73,0.82,0.58,0.11],
          [-0.19,-0.67,0.29,-0.72,1.01,0.57,0.18],[-0.36,-0.47,0.29,-0.67,1.02,0.57,0.30],[-0.09,-0.89,0.22,-0.76,0.87,0.58,0.05],[-0.63,-0.27,-0.03,-0.37,0.47,0.59,0.27],[-0.17,-0.63,0.11,-0.59,0.79,0.58,0.17],[-0.30,-0.14,0.31,-0.40,0,0.57,0.57]],
        'Krallen & Stacheln':[[0.11,-0.25,0.11,-0.18,0,0.56,0.45]],'Gelb':[[-0.27,0.95,0.71,-0.34,0.66,0.49,0.01]]}},
    10022:{art:{'Schwarz':[[-0.08,-0.08,0.17,-0.11,0,0.56,0.30],[-0.08,-0.12,0.16,-0.14,0,0.51,0.19],[0.11,0.08,0.18,0.05,0,0.57,0.34],[-0.04,-0.03,0.07,-0.07,0,0.73,0.16]],
        'Grau':[[-0.05,-0.02,-0.19,0.24,0,0.38,0.66],[0.06,0.13,-0.04,0.09,0,0.27,0.49],[0,-0.02,-0.05,0.05,0,0.24,0.36]],
        'Eis':[[-0.43,-0.23,-0.15,-0.29,0,0.57,0.30],[-0.64,-0.55,-0.15,-0.75,0.80,0.58,0.12],[-0.31,-0.27,-0.07,-0.37,0,0.59,0.50],[-0.55,-0.43,-0.15,-0.62,0.80,0.60,0.22],[-0.20,-0.13,-0.09,-0.27,0,0.81,0.25],
          [-0.24,-0.12,-0.10,-0.20,0,0.54,0.58],[-0.50,-0.44,-0.10,-0.41,0.56,0.51,0.21],[0,0,0,-0.02,0,0.56,0.85]],'Gelb':[[-0.11,0.98,0.68,-0.38,0.91,0.54,0]]},
      '3d':{'Schwarz':[[-0.01,-0.01,-0.01,0,0,0.56,0.38]],'Grau':[[-0.06,-0.08,-0.18,0.16,0,0.39,0.51],[-0.22,-0.21,-0.35,0.22,0,0.51,0.35]],
        'Leuchten':[[-0.64,-0.76,-0.67,0.44,0.90,0.58,0],[-0.94,-0.32,-0.75,0.27,0.75,0.58,0],[-0.81,-0.57,-0.71,0.35,0.78,0.58,0],[-0.50,-0.54,-0.65,0.40,0.95,0.57,0.15],[-0.45,-0.30,-0.62,0.38,1.02,0.54,0.33],[-0.66,-0.59,-0.37,-0.16,0.40,0.58,0.06]],
        'Eis':[[-0.68,-0.45,0.06,-0.58,0.62,0.59,0.15],[-0.54,-0.63,0.16,-0.73,0.82,0.58,0.12],[-0.47,-0.47,0.06,-0.53,0.70,0.59,0.21],[-0.36,-0.33,0.03,-0.36,0,0.58,0.30],[-0.71,-0.28,-0.01,-0.37,0.42,0.59,0.19],[-0.12,-0.04,-0.04,-0.01,0,0.60,0.76]],
        'Gelb':[[-0.27,0.91,0.69,-0.30,0.54,0.47,0.02]]}},
    10023:{art:{'Weiß':[[0,0,0,0,0,0.59,0.89],[0.01,0.03,0.02,0,0,0.66,0.62],[0.14,0.23,0.37,-0.40,0,0.56,0.52],[0.14,0.24,0.46,-0.45,1.05,0.57,0.50]],
        'Körper':[[0.06,0.16,-0.06,-0.09,0,0.33,0.46],[-0.05,-0.02,-0.18,0.27,0,0.43,0.65],[0.04,0.13,-0.09,0.06,0,0.30,0.46],[-0.07,-0.21,-0.09,-0.01,0,0.27,0.35],[-0.02,0,-0.05,0.06,0,0.30,0.72]],
        'Eis':[[-0.60,-0.51,-0.33,-0.53,0.69,0.59,0.15],[-0.43,-0.19,-0.24,-0.14,0.01,0.56,0.32],[-0.38,-0.30,-0.22,-0.35,0,0.60,0.40],[-0.23,-0.15,-0.18,-0.26,0,0.84,0.26]],
        'Gelb':[[-0.11,0.98,0.65,-0.40,0.91,0.55,0.01]],
        'Linien':[[-0.01,0.02,-0.05,0.03,0,0.55,0.30],[-0.01,0.02,-0.02,0.03,0,0.87,0.33]]},
      '3d':{'Weiß':[[0,0,-0.16,-0.02,0,0.58,0.82],[-0.02,-0.01,-0.12,-0.02,0,0.58,0.62]],'Körper':[[-0.06,-0.08,-0.13,0.07,0,0.40,0.39],[-0.07,-0.08,-0.18,0.13,0,0.39,0.60]],
        'Eis':[[-0.51,-0.47,0.08,-0.59,0.75,0.57,0.21],[-0.58,-0.63,0.13,-0.76,0.84,0.57,0.10],[-0.68,-0.27,0,-0.47,0.57,0.58,0.21],[-0.35,-0.29,0.01,-0.36,0,0.56,0.33]],
        'Rot':[[0.88,0.45,0.70,0.36,0.62,0.68,0],[0.95,0.29,0.74,0.28,0.69,0.62,0],[0.74,0.17,0.46,0.17,0.56,0.60,0.16],[0.94,0.28,0.72,0.34,0.99,0.51,0.01]],
        'Turbine':[[0.30,0.04,0.33,0.25,0,0.48,0.52],[0.39,0.05,0.63,0.39,1.05,0.42,0.44],[0.62,0.14,0.70,0.38,1.05,0.44,0.26]],'Gelb':[[-0.27,0.89,0.67,-0.34,0.77,0.51,0.03]]}},
    // Espinodon #998 / Mega-Espinodon #10325 (v618, Nutzer: Flächen nicht sauber; vorher Körper + Eis + Bauchplatten eine Fläche 87–92 %):
    998:{art:{'Körper':[[-0.31,-0.74,-0.68,-0.14,0.76,0.67,0.09],[-0.43,-0.8,-0.69,-0.14,0.68,0.67,0.04],[-0.09,-0.52,-0.69,-0.14,1.05,0.67,0.17],[-0.21,-0.63,-0.69,-0.14,0.93,0.67,0.13],[-0.11,-0.36,-0.44,-0.11,0,0.69,0.15]],'Eis & Bauchplatten':[[-0.45,-0.18,-0.37,-0.15,0,0.59,0.4],[-0.61,-0.23,-0.48,-0.18,0.69,0.59,0.28],[-0.15,-0.1,-0.12,-0.08,0,0.57,0.51],[-0.44,-0.61,-0.34,-0.46,0.67,0.59,0.16],[-0.06,-0.03,-0.13,-0.06,0,0.58,0.83],[-0.56,-0.39,-0.43,-0.31,0.67,0.59,0.23]],'Flosse innen':[[0.01,-0.04,0,-0.03,0,0.6,0.28]],'Krallen':[[0.84,0.45,0.77,-0.19,0.53,0.61,0]],'Linien':[[0.01,-0.01,-0.32,-0.08,0,0.88,0.08],[0.1,0.1,-0.02,0.01,0.03,0.86,0.04],[0,0,0,0,0,0,0]]},
      '3d':{'Körper':[[-0.28,-0.5,-0.42,-0.21,0,0.64,0.15],[-0.3,-0.55,-0.45,-0.23,0.71,0.64,0.14],[-0.36,-0.66,-0.55,-0.28,0.72,0.64,0.11],[-0.4,-0.76,-0.62,-0.33,0.71,0.64,0.07],[-0.45,-0.85,-0.7,-0.35,0.71,0.64,0.02],[-0.33,-0.38,-0.39,-0.19,0,0.62,0.19]],'Eis & Bauchplatten':[[-0.52,-0.2,-0.42,-0.15,0,0.6,0.28],[-0.64,-0.2,-0.5,-0.16,0.69,0.6,0.26],[-0.44,-0.2,-0.37,-0.15,0,0.6,0.31],[-0.61,-0.32,-0.51,-0.23,0.71,0.6,0.24],[-0.56,-0.43,-0.48,-0.32,0.71,0.6,0.21],[-0.35,-0.12,-0.29,-0.09,0,0.6,0.51],[-0.2,-0.07,-0.16,-0.06,0,0.6,0.7]],'Flosse innen':[[0,-0.01,-0.01,-0.01,0,0.6,0.37]],'Krallen':[[0.92,0.35,0.77,-0.14,0.68,0.69,0.01]],'Auge':[[-0.33,0.89,-0.29,0.71,0.72,0.6,0.02]]}},
    10325:{'3d':{'Körper':[[-0.36,-0.93,-0.7,-0.37,0.65,0.65,0],[-0.49,-0.69,-0.64,-0.31,0.75,0.62,0.07]],'Eis & Bauchplatten':[[-0.46,-0.18,-0.38,-0.14,0,0.6,0.34],[-0.58,-0.43,-0.49,-0.32,0.71,0.6,0.21],[-0.62,-0.24,-0.49,-0.2,0.7,0.6,0.26],[-0.18,-0.07,-0.15,-0.05,0,0.6,0.7],[-0.87,-0.32,-0.7,-0.25,0.7,0.6,0.05],[-0.38,-0.67,-0.32,-0.52,0.7,0.6,0.16]],'Kristall-Zacken':[[0.24,-0.95,0.18,-0.76,0.7,0.6,0.01],[-0.06,-0.94,-0.12,-0.73,0.67,0.61,0.03],[0.14,-0.66,0.08,-0.51,0.68,0.61,0.17]],'Flosse innen':[[-0.01,-0.02,-0.01,-0.02,0,0.6,0.37],[0.01,-0.37,0,-0.3,0,0.6,0.29]],'Krallen':[[0.94,0.32,0.77,-0.19,0.66,0.69,0],[0.83,-0.29,0.37,-0.54,0.61,0.68,0.04]],'Auge':[[-0.35,0.92,-0.28,0.73,0.7,0.6,0.01]]}}};
  // eigener Start-Wert fürs Artwork (Weißes Kyurem: mit dem üblichen landete die gelbe Stirn in einer Gruppe mit den Schwanz-Schatten, die im Shiny lila werden)
  const PSEED={10023:13};
  /* ---------- Flächen-Karten (v646, Nutzer: Palkia braucht „überall saubere Flächen“) ----------
     Bei Palkia unterscheiden sich Körper, Helm, Krallen und Perle in der Farbe kaum; jede Zuordnung Pixel für Pixel nach Farbe bleibt fleckig, und
     geglättete Kanten (Weiß ↔ Lila) landen in der falschen Fläche → heller Saum. Deshalb liegt je Bild eine fertige Karte bei (csmask.js, CS_MASK):
     Körperteil je Pixel, bei 3D für jedes Einzelbild. Eine Gruppe je Teil, g.mk = Kartenwert (im Preset gespeichert). Dazu Kanten-Mischung:
     an der Grenze zweier Teile wird der Pixel in seine beiden Anteile zerlegt und jeder Anteil für sich umgefärbt (mkPaint, im Shader gleich).
     Nur bei frischer Erkennung / „Flächen neu erkennen“; Gruppen ohne mk (alte Presets, alle anderen Pokémon) laufen genau wie bisher. */
  const MKF=(q,l)=>q.mix&&(l>7||l===q.mix[1])?q.mix[0]:l;   // Teile-Familie: Verlauf und beide Enden gelten als ein Teil (keine Kante dazwischen)
  async function mkLoad(id,src){const q=(window.CS_MASK||{})[id+'|'+src];if(!q)return null;
    try{const b=Uint8Array.from(atob(q.d),c=>c.charCodeAt(0)),R=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
      const n=q.w*q.h,fr=[];let p=0,prev=null;
      for(let k=0;k<q.n;k++){const m=new Uint8Array(n);let o=0;while(o<n){const v=R[p]>>4,c=(R[p]&15)<<8|R[p+1];p+=2;if(v)m.fill(v,o,o+c);o+=c;}
        if(prev)for(let i=0;i<n;i++)m[i]^=prev[i];prev=m;fr.push(m);}
      return Object.assign({},q,{d:null,fr:fr.map(m=>mkFlag(q,m,q.w,q.h))});}catch(e){console.warn('Flächen-Karte',e);return null;}}
  // Kartenwert + 64 = Kern (rundum dasselbe Teil), + 128 = Kante (anderes Teil höchstens 2 Pixel entfernt)
  function mkFlag(q,m,w,h){const o=new Uint8Array(m.length);for(let i=0;i<o.length;i++)o[i]=m[i]|64;
    const mark=(x0,y0,x1,y1)=>{for(let y=Math.max(0,y0-2);y<=Math.min(h-1,y1+2);y++)for(let x=Math.max(0,x0-2);x<=Math.min(w-1,x1+2);x++){const i=y*w+x;o[i]|=128;if(x>=x0-1&&x<=x1+1&&y>=y0-1&&y<=y1+1)o[i]&=191;}};
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,a=m[i];if(x<w-1&&m[i+1]!==a&&a&&m[i+1]&&MKF(q,a)!==MKF(q,m[i+1]))mark(x,y,x,y);if(y<h-1&&m[i+w]!==a&&a&&m[i+w]&&MKF(q,a)!==MKF(q,m[i+w]))mark(x,y,x,y);
      if(x&&m[i-1]!==a&&a&&m[i-1]&&MKF(q,a)!==MKF(q,m[i-1]))mark(x,y,x,y);if(y&&m[i-w]!==a&&a&&m[i-w]&&MKF(q,a)!==MKF(q,m[i-w]))mark(x,y,x,y);}
    return o;}
  // Karte auf ein (ggf. verkleinertes) Bild legen: rc = Ausschnitt des Originalbilds, den es zeigt
  function mkFit(q,k,W,H,rc){const m=q.fr[k],o=new Uint8Array(W*H),fx=rc.w/W,fy=rc.h/H;for(let y=0;y<H;y++){const Y=Math.floor(rc.y+(y+.5)*fy)-q.y;if(Y<0||Y>=q.h)continue;
      for(let x=0;x<W;x++){const X=Math.floor(rc.x+(x+.5)*fx)-q.x;if(X>=0&&X<q.w)o[y*W+x]=m[Y*q.w+X]&15;}}
    return{q,d:mkFlag(q,o,W,H)};}
  const mkOn=G=>!!(G&&G.length&&G[0].mk>0);
  function mkGroups(pairs,q){const A=q.teile.map(()=>({m:[0,0,0],s:[0,0,0],n:0,c:0}));
    pairs.forEach(([N,Sh])=>{const lm=N.lm;if(!lm)return;const d=N.data,e=Sh?Sh.data:null;for(let i=0,p=0;i<lm.d.length;i++,p+=4){if(d[p+3]<200)continue;const l=lm.d[i]&15;if(!l)continue;
        if(q.mix&&l>7){A[q.mix[0]-1].c+=1-(l-7)/8;A[q.mix[1]-1].c+=(l-7)/8;continue;}const a=A[l-1];if(!a)continue;const u=lab(d[p],d[p+1],d[p+2]),v=e&&e[p+3]>=200?lab(e[p],e[p+1],e[p+2]):u;a.n++;a.c++;for(let k=0;k<3;k++){a.m[k]+=u[k];a.s[k]+=v[k];}}});
    const g=A.map((a,i)=>{const m=a.n?a.m.map(v=>+(v/a.n).toFixed(5)):[.5,0,0],s=a.n?a.s.map(v=>+(v/a.n).toFixed(5)):[.5,0,0],r={f:feat(m,s),m,s,n:Math.max(1,Math.round(a.c)),mk:i+1};if(q.ol&&q.ol.includes(i+1))r.ol=1;if(q.au&&q.au.includes(i+1))r.au=1;return r;});
    return{g,F:g.map((_,i)=>[i])};}
  // Ein Pixel mit Karte umfärben. D = Umrechnung je Gruppe (Gruppe = Kartenwert − 1). Der Shader (mkCol) rechnet genauso – Änderungen in beiden.
  function mkPaint(d,W,H,lm,D){const q=lm.q,M=lm.d,MX=l=>!!q.mix&&l>7,MW=l=>MX(l)?(l-7)/8:q.mix&&l===q.mix[1]?1:0,rec=(l,c,w)=>{const L=lab(c[0],c[1],c[2]);if(q.mix&&w>0&&w<1){const a=applyX(D[q.mix[0]-1],L),b=applyX(D[q.mix[1]-1],L);return rgb(a[0]+(b[0]-a[0])*w,a[1]+(b[1]-a[1])*w,a[2]+(b[2]-a[2])*w);}return D[l-1]?rgb(...applyX(D[l-1],L)):c;};
    const cl=v=>v<0?0:v>255?255:Math.round(v);
    return i=>{const p=i*4,c=[d[p],d[p+1],d[p+2]],v=M[i],l0=v&15;if(!l0)return c;const x=i%W,y=(i/W)|0,A=MKF(q,l0);let l=l0,wA=-1;
      // Verlauf (Ur-Palkias Spitzen): Anteil über 5×5 Pixel gemittelt, sonst sieht man die acht Stufen
      if(q.mix&&A===q.mix[0]){let a=0,n=0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const e=M[Y*W+X]&15;if(e&&MKF(q,e)===A){a+=MW(e);n++;}}wA=a/n;l=wA>=1?q.mix[1]:q.mix[0];}
      if(!(v&128))return rec(l,c,wA);
      const w=new Float64Array(16);let lB=0,dB=99;
      for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const j=Y*W+X;if(d[j*4+3]<8||!(M[j]&15))continue;w[MKF(q,M[j]&15)]+=Math.exp(-(dx*dx+dy*dy)/2.5);}
      let B=0,bw=0;for(let f=1;f<9;f++)if(f!==A&&w[f]>bw){bw=w[f];B=f;}if(!B)return rec(l,c,wA);
      const sa=[0,0,0],sb=[0,0,0];let na=0,nb=0;const pa=[],pb=[];
      for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const j=Y*W+X,k=j*4;if(d[k+3]<230)continue;const e=M[j],f=MKF(q,e&15);if(f!==A&&f!==B||!(e&15))continue;
        const r=dx*dx+dy*dy;if(f===B&&r<dB){dB=r;lB=e&15;}const t=f===A?sa:sb;if(e&64){t[0]+=d[k];t[1]+=d[k+1];t[2]+=d[k+2];if(f===A)na++;else nb++;}else(f===A?pa:pb).push(k);}
      if(!lB)return rec(l,c,wA);
      const far=(P,o)=>{let b=null,bd=-1;for(const k of P){const z=(d[k]-o[0])**2+(d[k+1]-o[1])**2+(d[k+2]-o[2])**2;if(z>bd){bd=z;b=[d[k],d[k+1],d[k+2]];}}return b;};
      let a=na?sa.map(z=>z/na):null,b=nb?sb.map(z=>z/nb):null;if(!b)b=far(pb,a||c)||c;if(!a)a=far(pa,b)||c;
      const ab=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q2=(ab[0]**2+ab[1]**2+ab[2]**2)/65025;const t0=q2>1e-6?((c[0]-a[0])*ab[0]+(c[1]-a[1])*ab[1]+(c[2]-a[2])*ab[2])/65025/q2:0;let t=Math.max(0,Math.min(1,(t0-.06)/.88));
      const am=(ab[0]+ab[1]+ab[2])/3,qf=.3*q2+4*((ab[0]-am)**2+(ab[1]-am)**2+(ab[2]-am)**2)/65025;let k=Math.max(0,Math.min(1,(qf-.06)/.12));k=k*k*(3-2*k);{const r=[0,1,2].reduce((s,z)=>s+(c[z]-a[z]-ab[z]*t0)**2,0)/65025/Math.max(q2,1e-6);k*=1-Math.max(0,Math.min(1,(r-.03)/.12));}t=w[B]/(w[A]+w[B])*(1-k)+t*k;if(t<=0)return rec(l,c,wA);
      const e=[0,1,2].map(z=>c[z]-a[z]-ab[z]*t),r1=rec(l,a.map((z,n)=>cl(z+e[n])),wA),lb=MX(lB)?(lB>10?q.mix[1]:q.mix[0]):lB,r2=rec(lb,b.map((z,n)=>cl(z+e[n])),MX(lB)?MW(lB):-1);return[0,1,2].map(z=>Math.round(r1[z]*(1-t)+r2[z]*t));};}
  /* Pixel-Sprite mit fester Palette (v646): Palkias Gen-5-Sprite hat genau 15 Farbpaare normal→shiny, jedes gehört zu einem Körperteil. g.mk=-1 = Palette.
     ol = Umrisse, dick = nur flächige Stellen (gleiches Grau steckt auch in weichen Linien → die zählen zu den Umrissen), au = sehr kleine Flecken dieses Teils sind das Auge. */
  const PXPAL={484:{'Körper':[['efe7ff','ffdeee'],['ceb5d6','dea4a4'],['a59cb5','cd6a73'],['f7efff','f6eeff']],'Streifen':[['8c5294','ac3152'],['bd6bd6','d5628b']],'Dunkelgrau':[['73737b','6a5a62'],['9c9ca5','b4b4bd']],
    'Helm & Krallen':[['dee7ef','dedeff'],['bdcede','b4acde'],['ffffff','ffffff']],'Perle':[['f7a59c','f6a49c'],['f75242','f65241']],'Linien':[['393939','4a3939'],['101010','101010']],ol:'Linien',dick:'Dunkelgrau',au:'Perle'}};
  function palGroups(pairs,def){const hx=h=>lab(parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4),16)),g=[],F=[];
    Object.entries(def).forEach(([k,v])=>{if(!Array.isArray(v))return;F.push(v.map(([a,b])=>{const m=hx(a),s=hx(b),r={f:feat(m,s),m,s,n:0,mk:-1};if(k===def.ol)r.ol=1;if(k===def.dick)r.dk=1;if(k===def.au)r.au=1;g.push(r);return g.length-1;}));});
    pairs.forEach(([N])=>{const d=N.data;for(let p=0;p<d.length;p+=4){if(d[p+3]<200)continue;const l=lab(d[p],d[p+1],d[p+2]);let b=0,bd=9;g.forEach((q,i)=>{const z=dist(l,q.m);if(z<bd){bd=z;b=i;}});g[b].n++;}});g.forEach(q=>q.n=Math.max(1,q.n));return{g,F};}
  function surfacesP(G,pt){const ks=Object.keys(pt),by=ks.map(()=>[]),own=[];
    G.forEach((g,i)=>{if(!g.f){own.push([i]);return;}let b=-1,bd=1e9;ks.forEach((k,j)=>pt[k].forEach(v=>{const d=fd(g.f,v);if(d<bd){bd=d;b=j;}}));if(bd>PARTMAX)own.push([i]);else by[b].push(i);});
    return[...by.filter(x=>x.length),...own];}
  function surfacesF(G,soft,id,pk){const pt=pk&&PARTS[+id]&&PARTS[+id][pk];if(pt)return surfacesP(G,pt);
    const kx=soft===2&&STRICT3.has(+id);const F=surfacesK(G,soft,false,kx);if(soft!==2)return F;
    // 3D-Klumpen (v562): nur wenn EINE Fläche ≥ 90 % des Pokémon ist, die Farbton-Regel unten zuschalten – alle anderen bleiben exakt wie bisher
    const tot=G.reduce((a,g)=>a+g.n,0)||1,mx=Math.max(...F.map(f=>f.reduce((a,i)=>a+G[i].n,0)));return mx/tot>=0.9?surfacesK(G,soft,true,kx):F;}
  function surfacesK(G,soft,kl,kx){const par=G.map((_,i)=>i),f=i=>par[i]===i?i:(par[i]=f(par[i]));
    // gleich, wenn: Farbton normal UND shiny ähnlich (Pixel-Künstler verschieben Schatten oft um 20–30° im Farbton), gleiches Shiny-Verhalten, bei Grau ähnliche Helligkeit
    const H=(x,y)=>Math.atan2(y,x)*180/Math.PI,C=m=>Math.hypot(m[1],m[2]),same=(a,b)=>{
      // fast farblos in Normal UND Shiny (z. B. Lugias Weiß mit leichtem Blaustich ↔ reines Weiß der Glanzlichter) → gleiche Fläche, wenn die Helligkeit passt
      // 3D (v552, Sen-Long): blasses Grün (im Normal klar farbig) ↔ Weiß mit leichtem Stich lag mit 44° knapp unter der Farbton-Grenze → Mähne/Hals beim Körper.
      // Ist eine Seite nach den Merkmalen farbig, die andere farblos, gilt die Weiß-Regel bei 3D nicht.
      const nvx=g=>Math.hypot(g.f[0],g.f[1]),wok=!(soft===2&&(nvx(a)>0.6)!==(nvx(b)>0.6)&&Math.abs(nvx(a)-nvx(b))>0.3);
      if(wok&&a.m&&b.m){const as=a.s||a.m,bs=b.s||b.m,hs=(x,y)=>{const p=C(x),q=C(y);if(p<0.02&&q<0.02)return true;if(p>=0.02&&q>=0.02)return hdiff(Math.atan2(x[2],x[1])*180/Math.PI,Math.atan2(y[2],y[1])*180/Math.PI)<45;return Math.abs(p-q)<0.015;},hh=(x,y)=>C(x)<0.02||C(y)<0.02||hdiff(Math.atan2(x[2],x[1])*180/Math.PI,Math.atan2(y[2],y[1])*180/Math.PI)<45;
        const dl=Math.abs(a.m[0]-b.m[0])<0.25&&Math.abs(as[0]-bs[0])<0.25;
        const lt=a.m[0]>0.72&&b.m[0]>0.72&&as[0]>0.72&&bs[0]>0.72,cc=Math.abs(C(a.m)-C(b.m))<0.065&&Math.abs(C(as)-C(bs))<0.065;   // nur helle Töne – sonst kettet sich alles über Grau bis Schwarz zusammen
        if(dl&&lt&&C(a.m)<0.035&&C(b.m)<0.035&&C(as)<0.035&&C(bs)<0.035)return true;   // Weiß ↔ Weiß mit leichtem Stich
        if(dl&&lt&&cc&&C(a.m)<0.1&&C(b.m)<0.1&&C(as)<0.1&&C(bs)<0.1&&C(a.m)>0.015&&C(b.m)>0.015&&hh(a.m,b.m)&&hs(as,bs))return true;}   // helle, gleich getönte Schattierungen von Weiß
      const A=a.f,B=b.f,cA=Math.hypot(A[0],A[1]),cB=Math.hypot(B[0],B[1]),sA=Math.hypot(A[2],A[3]),sB=Math.hypot(B[2],B[3]);
      if((cA>0.6)!==(cB>0.6)&&Math.abs(cA-cB)>0.3)return false;const chr=cA>0.6||cB>0.6;if(chr&&hdiff(H(A[0],A[1]),H(B[0],B[1]))>38)return false;if(!chr&&Math.abs(A[6]-B[6])>0.3)return false;   // Weiß im Licht ↔ Weiß im Schatten (grau) gehören zusammen; nur Schwarz ↔ Weiß bleibt getrennt
      if((sA>0.45)!==(sB>0.45)&&Math.abs(sA-sB)>0.3)return false;if(sA>0.3&&sB>0.3&&hdiff(H(A[2],A[3]),H(B[2],B[3]))>38)return false;
      // im Normal grau, im Shiny gleicher Farbton: Schatten derselben Fläche (z. B. Mega-Glurak X: dunkle Schatten werden im Shiny dunkles, blasses Türkis) –
      // die Sättigungs-Zunahme ist bei sehr dunklen Tönen kleiner, deshalb hier nicht vergleichen
      const shade=!chr&&sA>0.3&&sB>0.3&&hdiff(H(A[2],A[3]),H(B[2],B[3]))<30;
      return(shade||Math.abs(A[4]-B[4])<0.25)&&Math.abs(A[5]-B[5])<0.25;};
    // Keine Ketten über Übergangs-Töne (v545, Hundemon 3D): Körper grau → im Shiny bläulich, Knochen weiß → bleiben weiß;
    // graue Rand-Pixel dazwischen passten zu beiden und zogen alles in EINE Fläche. Zusammengelegt wird nur, wenn kein Mitglied der
    // einen Fläche mit einem der anderen im Widerspruch steht: beide im Normal farblos, aber nur eines wird im Shiny farbig.
    // 3D (Hundemon, v545) und Artwork (Mega-Hundemon, v547) – nicht Pixel: dort würde es Lugias Weiß wieder zerteilen (v500).
    // Greift nur, wenn es den Widerspruch gibt; gespeicherte Flächen werden nie neu berechnet.
    const mem=G.map((_,i)=>[i]),sv=g=>Math.hypot(g.f[2],g.f[3]),nv=g=>Math.hypot(g.f[0],g.f[1]),
      ok=(x,y)=>{const A=G[x],B=G[y];if(soft&&nv(A)<0.6&&nv(B)<0.6&&Math.abs(sv(A)-sv(B))>0.45)return false;
        // 3D (v553, Alola-Knogga): Stirn-Symbol im Normal getönt (dunkles Lila-Grau), im Shiny grau – Schädel farblos, bleibt farblos.
        // Über halb getönte Schatten-Stufen kettete es sich in die Schädel-Fläche. Beide im Shiny grau, im Normal eines klar getönt, das andere farblos → nicht in eine Fläche.
        if(soft===2&&sv(A)<0.25&&sv(B)<0.25&&Math.max(nv(A),nv(B))>0.75&&Math.min(nv(A),nv(B))<0.3)return false;
        // 3D-Klumpen (v562, nur mit kl – s. surfacesF; Kappalores #272: grüner Hut + gelber Körper eine Fläche 98 %): beide farbig in Normal und Shiny, Farbton normal > 30° auseinander
        // UND das Shiny verschiebt den Farbton unterschiedlich (> 25°: Hut 130° → 175°, Körper 65–92° bleibt) → verschiedene Teile. Übergangs-Töne
        // (116°, 104°) passten zu beiden Seiten und ketteten sie zusammen.
        // NUR für Pokémon in STRICT3 (kx, v565 – Grundsatz: gleiche Regel für alle hätte 22 von 49 geprüften 3D-Modellen verändert).
        // 3D (v565, Gorgasonn #864, Nutzer-Video: rosa Augen am iPhone in der blass-lila Fläche; Schale und Äste vermischt):
        // a) kräftig getönt (C > 0,06) ↔ blass (C < 0,045), Farbton normal > 25° auseinander → nie eine Fläche (Augen C 0,097 −11° ↔ Lila C 0,02–0,04 −46…−52°;
        //    lagen mit 35–41° knapp an der 38°-Grenze, am iPhone darunter).
        // b) in Normal UND Shiny farblos: Helligkeit Shiny ÷ Normal unterscheidet sich um > 0,2 → nie eine Fläche (Schale weiß → Shiny dunkelgrau 0,52–0,66 ↔ Äste bleiben hell 0,85–1,0).
        if(kx&&A.m&&B.m){const ca=C(A.m),cb=C(B.m);if(Math.max(ca,cb)>0.06&&Math.min(ca,cb)<0.045&&Math.min(ca,cb)>0.012&&hdiff(H(A.m[1],A.m[2]),H(B.m[1],B.m[2]))>25)return false;
          if(nv(A)<0.6&&nv(B)<0.6&&sv(A)<0.6&&sv(B)<0.6&&Math.abs(A.f[5]-B.f[5])/0.6>0.2)return false;}
        if(kl&&nv(A)>0.6&&nv(B)>0.6&&sv(A)>0.6&&sv(B)>0.6){const hn=g=>Math.atan2(g.f[1],g.f[0])*180/Math.PI,hs=g=>Math.atan2(g.f[3],g.f[2])*180/Math.PI,sd=(x,y)=>{let d=y-x;while(d>180)d-=360;while(d<-180)d+=360;return d;};
          if(hdiff(hn(A),hn(B))>30&&Math.abs(sd(sd(hn(A),hs(A)),sd(hn(B),hs(B))))>25)return false;}
        // 3D-Klumpen (v563, Galar-Arktos #10169: alles eine Fläche 100 %), ebenfalls nur mit kl:
        // a) Shiny-Helligkeit ÷ Normal-Helligkeit ist unabhängig vom Licht (Schatten dunkelt beide gleich). Unterscheidet sie sich um mehr als Faktor 1,6
        //    (schwarzer Hals/Beine → im Shiny weiß 2,4 ↔ Federn 1,1), sind es verschiedene Teile.
        // b) Beide getönt, Farbton > 20° auseinander UND Helligkeit > 0,1 → verschiedene Teile (dunkellila Schweif −68° L 0,43 ↔ helllila Federn −42° L 0,66;
        //    Kappalores braune Streifen 65° L 0,67 ↔ Fell 86–90° L 0,78–0,85). Schattierung derselben Farbe behält den Farbton (Federn L 0,54…0,84 alle −42°).
        //    Zusätzlich muss sich der Shiny-Farbton um > 10° unterscheiden: Bisasams Körper-Schatten driftet im Normal 170° → 190°, im Shiny nur 134–140° → bleibt eine Fläche.
        if(kl&&A.m&&B.m){const ra=(A.s||A.m)[0]/Math.max(0.05,A.m[0]),rb=(B.s||B.m)[0]/Math.max(0.05,B.m[0]);if(Math.abs(Math.log(ra/rb))>0.47)return false;
          const As=A.s||A.m,Bs=B.s||B.m;if(C(A.m)>0.03&&C(B.m)>0.03&&C(As)>0.03&&C(Bs)>0.03&&Math.abs(A.m[0]-B.m[0])>0.1&&hdiff(H(A.m[1],A.m[2]),H(B.m[1],B.m[2]))>20&&hdiff(H(As[1],As[2]),H(Bs[1],Bs[2]))>10)return false;}
        return true;};
    for(let i=0;i<G.length;i++)for(let j=i+1;j<G.length;j++)if(same(G[i],G[j])){const a=f(i),b=f(j);if(a===b)continue;
      if(mem[a].every(x=>mem[b].every(y=>ok(x,y)))){par[b]=a;mem[a].push(...mem[b]);}}
    const map=new Map();G.forEach((g,i)=>{const r=f(i);if(!map.has(r))map.set(r,[]);map.get(r).push(i);});return[...map.values()];}

  /* ---------- Rezept anwenden ----------
     1) Jeder Pixel bekommt seine Gruppe (über Normal- UND Shiny-Farbe, wo es das Shiny gibt).
     2) Kleine, abgeschlossene Flächen, die ringsum an ANDERE Gruppen grenzen (Augen, Pupillen, Glanzpunkte), sind „Details“
        und bleiben auf Wunsch original. Finger/Zehen, die nur durch Linien vom Körper getrennt sind, grenzen an die eigene Gruppe → werden normal umgefärbt.
     3) Umfärben: Pixel + Verschiebung seiner Gruppe (weich zwischen zwei Gruppen, außer bei Pixel-Sprites). */
  const DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
  // Augen (👁): Stellen relativ zum Umriss-Rechteck des Pokémon gemerkt (wie „Stelle abtrennen“), je Bild neu gesucht:
  // nächster heller Pixel, von dort Füllen bis zum dunklen Umriss; eingeschlossene dunkle Stellen (Pupille) gehören dazu.
  // Läuft das Füllen aus (Umriss nicht geschlossen, > 2 % des Pokémon), gilt die Stelle in diesem Bild nicht.
  function eyeBox(W,H,G){let x0=W,y0=H,x1=0,y1=0;for(let i=0;i<G.length;i++)if(G[i]>=0){const x=i%W,y=(i/W)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}return{x0,y0,bw:Math.max(1,x1-x0),bh:Math.max(1,y1-y0)};}
  // Artwork-Umrisse sind weich (Kantenglättung) und oft nicht ganz geschlossen → Schwelle für „dunkel“ stufenweise anheben,
  // bis der Bereich klein bleibt. Ein sauber umrandetes Auge ist schon bei der ersten Stufe fertig.
  // Bei Animationen (Pixel) wandert das Auge gegenüber dem Rechteck (Schwanz/Beine bewegen sich) → mit gemerkter Farbe (col = hellster Augen-Pixel)
  // im weiteren Umkreis (far) suchen: Kandidaten nach Abstand, der erste mit passend kleinem Bereich gewinnt (Horn daneben ist zu groß);
  // zuletzt der nächste helle Pixel an der gemerkten Stelle. sz = gemerkte Größe (Anteil am Pokémon), Faktor 4 Spielraum.
  function eyeCell(W,H,G,ent,Lv,px,py,lim,col,far,sz,op){const X=Math.round(px),Y=Math.round(py),R=Math.max(2,Math.round(Math.max(W,H)/80)),lo=sz?sz*op/4:0,hi=sz?Math.min(lim,sz*op*4):lim;
    for(const th of[0.3,0.36,0.42,0.48]){const bar=i=>G[i]<0||Lv[i]<th,cand=[];
      if(col&&far)for(let dy=-far;dy<=far;dy++)for(let dx=-far;dx<=far;dx++){const x=X+dx,y=Y+dy;if(x<0||y<0||x>=W||y>=H)continue;const i=y*W+x;if(!bar(i)&&dist(ent[i].l,col)<0.006)cand.push([dx*dx+dy*dy,i]);}
      cand.sort((a,b)=>a[0]-b[0]);let s=-1,bd=1e9;
      for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){const x=X+dx,y=Y+dy;if(x<0||y<0||x>=W||y>=H)continue;const i=y*W+x;if(bar(i))continue;const d=dx*dx+dy*dy;if(d<bd){bd=d;s=i;}}
      if(s>=0)cand.push([1e9,s]);const tried=new Set();let k=0;
      for(const[,i]of cand){if(tried.has(i))continue;if(++k>6)break;const c=eyeFlood(W,H,G,Lv,i,hi,th);if(c){if(c.length>=lo)return c;c.forEach(j=>tried.add(j));}else tried.add(i);}}
    return null;}
  function eyeFlood(W,H,G,Lv,s,lim,th,bar0){const n=W*H,bar=bar0||(i=>G[i]<0||Lv[i]<th);const mem=[s],seen=new Uint8Array(n);seen[s]=1;
    for(let q=0;q<mem.length;q++){const i=mem[q],x=i%W;for(const j of[x>0?i-1:-1,x<W-1?i+1:-1,i>=W?i-W:-1,i<n-W?i+W:-1]){if(j<0||seen[j]||bar(j))continue;seen[j]=1;mem.push(j);}if(mem.length>lim)return null;}
    let x0=W,y0=H,x1=0,y1=0;for(const i of mem){const x=i%W,y=(i/W)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
    const bw=x1-x0+1,bh=y1-y0+1,out=new Uint8Array(bw*bh),st=[];   // von außen erreichbar = nicht eingeschlossen
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if((x===x0||x===x1||y===y0||y===y1)&&!seen[y*W+x]){out[(y-y0)*bw+x-x0]=1;st.push(x,y);}
    while(st.length){const y=st.pop(),x=st.pop();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx<x0||yy<y0||xx>x1||yy>y1)continue;const k=(yy-y0)*bw+xx-x0;if(out[k]||seen[yy*W+xx])continue;out[k]=1;st.push(xx,yy);}}
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*W+x;if(!seen[i]&&!out[(y-y0)*bw+x-x0]&&G[i]>=0){mem.push(i);seen[i]=1;}}
    // dunkle Linien IM Auge (zwischen Weiß und Iris) gehören dazu: dunkle Pixel mit mind. 2 Nachbarn im Auge – der Körper ringsum nicht
    const m0=mem.length,cnt=new Map();for(let q=0;q<m0;q++){const i=mem[q],x=i%W;
      for(const j of[x>0?i-1:-1,x<W-1?i+1:-1,i>=W?i-W:-1,i<n-W?i+W:-1])if(j>=0&&!seen[j]&&G[j]>=0&&Lv[j]<th)cnt.set(j,(cnt.get(j)||0)+1);}
    cnt.forEach((c,j)=>{if(c>=2)mem.push(j);});
    return mem;}
  // 3D (v556): Modelle haben keinen dunklen Umriss ums Auge (Knogga: Augenweiß L 0,99 direkt neben Schädel 0,70–0,88). Stattdessen über Pixel
  // ähnlicher Farbe füllen (dist = quadrierter OKLab-Abstand zur Farbe c), Toleranz stufenweise größer, solange der Bereich klein bleibt.
  // Weiß und Iris werden je einzeln angetippt. Bei Bewegung: nächster Pixel dieser Farbe im Umkreis (far), Größe ×¼…×4 der gemerkten.
  const EYT=[0.001,0.002,0.004,0.007,0.011];
  function eyeCellC(W,H,G,ent,Lv,px,py,lim,c,far,sz,op,t0){const X=Math.round(px),Y=Math.round(py),lo=sz?sz*op/4:3,hi=sz?Math.min(lim,sz*op*4):lim;
    const run=(s,t)=>eyeFlood(W,H,G,Lv,s,hi,0.3,i=>G[i]<0||!ent[i]||dist(ent[i].l,c)>t);
    const ts=t0?EYT.filter(t=>t<=t0+1e-9):EYT,cand=[];const F=Math.max(2,far||0);
    for(let dy=-F;dy<=F;dy++)for(let dx=-F;dx<=F;dx++){const x=X+dx,y=Y+dy;if(x<0||y<0||x>=W||y>=H)continue;const i=y*W+x;if(G[i]<0||!ent[i])continue;const d=dist(ent[i].l,c);if(d<=ts[ts.length-1])cand.push([dx*dx+dy*dy,i]);}
    cand.sort((a,b)=>a[0]-b[0]);const tried=new Set();let k=0;
    for(const[,i]of cand){if(tried.has(i))continue;if(++k>6)break;let best=null,bt=0;for(const t of ts){const r=run(i,t);if(!r)break;if(best&&r.length>best.length*1.8)break;best=r;bt=t;}   // sprunghaft größer = ausgelaufen → vorige Stufe
      if(best&&best.length>=lo){best.t=bt;return best;}if(best)best.forEach(j=>tried.add(j));tried.add(i);}
    return null;}
  // 🪄 Stelle abtrennen bei 3D (v557, Nutzer: Knogga 3D nur 2 Flächen – Schädel+Knochen bleiben im Shiny beide weiß, Bauch+Körper gleicher
  // Farbton; trennbar nur über die Lage). Füllen ab der Tippstelle: Farbe (nur a/b → Schattierung egal) nahe der gemerkten (≤ t) und von Pixel
  // zu Pixel kein Sprung (OKLab ≤ 0,045 → harte Kanten wie Knochen/Hand trennen, die Streifen im Bauch nicht). t steigt stufenweise, bis der
  // Bereich sprunghaft wächst. Andere Bilder: bis 8 Startpunkte in Bereichsfarbe nahe der gemerkten Lage, genommen wird der, dessen Größe am
  // besten passt (Knochen ~4 000 Pixel, Schädel ~33 000 – beide weiß).
  const RGT=[0.015,0.02,0.025,0.03],RGS=0.045*0.045,abd=(l,c)=>(l[1]-c[1])*(l[1]-c[1])+(l[2]-c[2])*(l[2]-c[2]);
  function regFlood(W,H,G,ent,s,c,t,lim){const n=W*H,t2=t*t,seen=new Uint8Array(n),mem=[s];seen[s]=1;
    for(let q=0;q<mem.length;q++){const i=mem[q],x=i%W,li=ent[i].l;for(const j of[x>0?i-1:-1,x<W-1?i+1:-1,i>=W?i-W:-1,i<n-W?i+W:-1]){if(j<0||seen[j]||G[j]<0||!ent[j])continue;
        const lj=ent[j].l;if(abd(lj,c)>t2||dist(lj,li)>RGS)continue;seen[j]=1;mem.push(j);}if(mem.length>lim)return null;}return mem;}
  function regGrow(W,H,G,ent,s,c,lim,t0){let best=null,bt=0;for(const t of RGT){if(t0&&t>t0+1e-9)break;const r=regFlood(W,H,G,ent,s,c,t,lim);if(!r)break;if(best&&r.length>best.length*3)break;best=r;bt=t;}if(best)best.t=bt;return best;}   // ×3 (v561): Knoggas Knochen-Knubbel 2,4 % → ganzer Knochen 5 % ist kein Auslaufen
  function regCell(W,H,G,ent,px,py,c,far,sz,op,t0){const X=Math.round(px),Y=Math.round(py),lim=Math.round(op*0.7),T2=(t0||RGT[RGT.length-1])**2,cand=[],F=Math.max(2,far);
    for(let dy=-F;dy<=F;dy+=2)for(let dx=-F;dx<=F;dx+=2){const x=X+dx,y=Y+dy;if(x<0||y<0||x>=W||y>=H)continue;const i=y*W+x;if(G[i]<0||!ent[i])continue;if(abd(ent[i].l,c)<=T2)cand.push([dx*dx+dy*dy,i]);}
    cand.sort((a,b)=>a[0]-b[0]);const tried=new Uint8Array(W*H);let k=0,best=null,bs=1e9;const want=sz?sz*op:0;
    for(const[d,i]of cand){if(tried[i])continue;if(++k>8)break;const r=regGrow(W,H,G,ent,i,c,lim,t0);if(!r){tried[i]=1;continue;}r.forEach(j=>tried[j]=1);
      if(want&&(r.length<want/3||r.length>want*3))continue;const sc=want?Math.abs(Math.log(r.length/want))+d/(F*F)*0.3:d;if(sc<bs){bs=sc;best=r;}if(!want)break;}
    return best;}
  const eyeLv=ent=>{const L=new Float32Array(ent.length);for(let i=0;i<ent.length;i++)L[i]=ent[i]?ent[i].l[0]:0;return L;};
  function eyeRun(W,H,G,ent,ey,opaque){const b=eyeBox(W,H,G),mask=new Uint8Array(W*H),lim=Math.max(12,opaque*0.015),Lv=eyeLv(ent),far=Math.max(3,Math.round(Math.max(b.bw,b.bh)*0.15));
    const cells=ey.map(e=>{const c=e.m==='c'?eyeCellC(W,H,G,ent,Lv,b.x0+e.c[0]*b.bw,b.y0+e.c[1]*b.bh,lim,e.l,far,e.n,opaque,e.t):eyeCell(W,H,G,ent,Lv,b.x0+e.c[0]*b.bw,b.y0+e.c[1]*b.bh,lim,e.l,far,e.n,opaque);if(c)for(const i of c)mask[i]=1;return c;});return{mask,cells,b};}
  function areaCell(W,H,G,Lv,px,py,ok,th,lim){const n=W*H,R=Math.max(2,Math.round(Math.max(W,H)/80)),X=Math.round(px),Y=Math.round(py),in_=i=>ok.has(G[i])&&Lv[i]>=th;let s=-1,bd=1e9;
    for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){const x=X+dx,y=Y+dy;if(x<0||y<0||x>=W||y>=H)continue;const i=y*W+x;if(!in_(i))continue;const d=dx*dx+dy*dy;if(d<bd){bd=d;s=i;}}
    if(s<0)return null;const mem=[s],seen=new Uint8Array(n);seen[s]=1;
    for(let q=0;q<mem.length;q++){const i=mem[q],x=i%W;for(const j of[x>0?i-1:-1,x<W-1?i+1:-1,i>=W?i-W:-1,i<n-W?i+W:-1]){if(j<0||seen[j]||!in_(j))continue;seen[j]=1;mem.push(j);}if(mem.length>lim)return null;}
    let x0=W,y0=H,x1=0,y1=0;for(const i of mem){const x=i%W,y=(i/W)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
    const bw=x1-x0+1,bh=y1-y0+1,out=new Uint8Array(bw*bh),st=[];   // eingeschlossene Linien der Fläche (z. B. Streifen im Inneren) gehören dazu
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if((x===x0||x===x1||y===y0||y===y1)&&!seen[y*W+x]){out[(y-y0)*bw+x-x0]=1;st.push(x,y);}
    while(st.length){const y=st.pop(),x=st.pop();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx<x0||yy<y0||xx>x1||yy>y1)continue;const k=(yy-y0)*bw+xx-x0;if(out[k]||seen[yy*W+xx])continue;out[k]=1;st.push(xx,yy);}}
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*W+x;if(!seen[i]&&!out[(y-y0)*bw+x-x0]&&ok.has(G[i])){mem.push(i);seen[i]=1;}}
    const m0=mem.length;for(let q=0;q<m0;q++){const i=mem[q],x=i%W;   // weicher Rand (Kantenglättung) der Fläche gehört dazu, sonst bliebe ein Saum in der alten Farbe
      for(const j of[x>0?i-1:-1,x<W-1?i+1:-1,i>=W?i-W:-1,i<n-W?i+W:-1])if(j>=0&&!seen[j]&&ok.has(G[j])){seen[j]=1;mem.push(j);}}
    return mem;}
  function process(N,Sh,P,v,o){
    const W=N.width,H=N.height,n=W*H,d=N.data,e=Sh&&Sh.width===W&&Sh.height===H?Sh.data:null,q=o.quant;
    const Gs=P.g,G=new Int16Array(n).fill(-1),line=new Uint8Array(n),ent=new Array(n),cache=new Map();
    const FX=(v&&v.F)||o.F||P.F;let D=null;if(v){D=new Array(Gs.length).fill(null);FX.forEach((f,fi)=>{const x=xform(f,v.t[fi]);f.gi.forEach(i=>D[i]=x);});}
    let opaque=0;
    for(let i=0,p=0;i<n;i++,p+=4){if(!d[p+3])continue;
      let r=d[p],g=d[p+1],b=d[p+2];const nk=q?((r>>2)<<12|(g>>2)<<6|(b>>2)):(r<<16|g<<8|b),sk=e&&e[p+3]?((e[p]>>3)<<10|(e[p+1]>>3)<<5|(e[p+2]>>3)):32767,key=nk*32768+sk;
      let c=cache.get(key);
      if(!c){if(q){r=(r&252)|2;g=(g&252)|2;b=(b&252)|2;}
        const nl=lab(r,g,b);let sl=sk===32767?null:lab(((sk>>10)<<3)|4,(((sk>>5)&31)<<3)|4,((sk&31)<<3)|4),nc=nl;
        const FT=Gs.length&&Gs[0].f?feat(nl,sl):null;
        let i1=0,i2=0,d1=1e9,d2=1e9;for(let j=0;j<Gs.length;j++){if(Gs[j].r3)continue;const x=FT?fd(FT,Gs[j].f):(sl?jd(nc,sl,Gs[j],o.wL):2*dist(nc,Gs[j].m))*(o.quant&&Gs[j].sp?(o.px?4:1.6):1);if(x<d1){d2=d1;i2=i1;d1=x;i1=j;}else if(x<d2){d2=x;i2=j;}}
        let w2=0;if(o.soft&&Gs.length>1){const rr=d1/(d2||1e-9);if(rr>0.55)w2=(rr-0.55)/0.45*0.5;}
        c={g:i1,ln:nc[0]<0.3?1:0,out:0,l:nl};
        if(D){const w1=1-w2,A=applyX(D[i1],nl),Z=D[i2]===D[i1]?A:applyX(D[i2],nl),ln=o.px&&nl[0]<0.32,   // Pixel-Umrisse bleiben dunkel
          mx=c=>{const t=w1*A[c]+w2*Z[c];return ln?(c?nl[c]+(t-nl[c])*0.45:nl[c]):t;},o3=rgb(mx(0),mx(1),mx(2));c.out=(o3[0]<<16)|(o3[1]<<8)|o3[2];}
        cache.set(key,c);}
      ent[i]=c;line[i]=c.ln;if(d[p+3]>=40){G[i]=c.g;opaque++;}}
    const mk=mkOn(Gs)&&N.lm?N.lm:null,pal=!!(Gs[0]&&Gs[0].mk===-1);   // v646: Flächen-Karte bzw. feste Palette
    if(mk){const q=mk.q;for(let i=0;i<n;i++)if(G[i]>=0){const l=mk.d[i]&15;if(l)G[i]=(q.mix&&l>7?q.mix[l-7>=4?1:0]:l)-1;}}
    // Abgetrennte Stellen („Stelle abtrennen“): ein zusammenhängender Bereich einer Gruppe, dessen Lage im Bild zu einer gespeicherten
    // Stelle passt (z. B. Flamme oben rechts), bekommt deren eigene Fläche – auch wenn die Farbe exakt dieselbe ist wie am Bauch.
    const rfix=new Map();
    if(pal&&Gs.some(g=>g.dk)){const dk=Gs.map(g=>!!g.dk),li=Gs.findIndex(g=>g.ol),is=i=>i>=0&&i<n&&G[i]>=0&&dk[G[i]],th=new Uint8Array(n);   // dünne graue Linien → Umrisse
      for(let i=0;i<n-W;i++)if(i%W<W-1&&is(i)&&is(i+1)&&is(i+W)&&is(i+W+1))th[i]=th[i+1]=th[i+W]=th[i+W+1]=1;
      if(li>=0)for(let i=0;i<n;i++)if(is(i)&&!th[i]){const x=i%W;let nb=false;for(let dy=-1;dy<=1&&!nb;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,j=i+dy*W+dx;if(X>=0&&X<W&&j>=0&&j<n&&th[j]){nb=true;break;}}if(!nb)rfix.set(i,li);}
      rfix.forEach((g,i)=>G[i]=g);}
    if(Gs.some(g=>g.reg&&!g.reg.ar)){let x0=W,y0=H,x1=0,y1=0;for(let i=0;i<n;i++)if(G[i]>=0){const x=i%W,y=(i/W)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
      const bw=Math.max(1,x1-x0),bh=Math.max(1,y1-y0),par=new Map();Gs.forEach((g,i)=>{if(g.reg&&!g.reg.ar){if(!par.has(g.reg.p))par.set(g.reg.p,[]);par.get(g.reg.p).push(i);}});
      // Je zusammenhängendem Bereich: Woran grenzt er? Die abgetrennte Flamme grenzt an die übrige Flamme, der Bauch an den Körper.
      // Das bleibt auch gleich, wenn sich die Flamme in der Animation bewegt. Zusätzlich hilft die Lage, wenn die Nachbarn nicht eindeutig sind.
      const seen=new Uint8Array(n);
      for(let s0=0;s0<n;s0++){const p0=G[s0];if(p0<0||seen[s0]||!par.has(p0))continue;const mem=[s0];seen[s0]=1;let sx=0,sy=0;const nb=new Map();
        for(let q=0;q<mem.length;q++){const i=mem[q],x=i%W,y=(i/W)|0;sx+=x;sy+=y;
          for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=W||yy>=H)continue;const j=yy*W+xx,gj=G[j];
            if(gj===p0){if(!seen[j]&&Math.abs(dx)<=1&&Math.abs(dy)<=1){seen[j]=1;mem.push(j);}}else if(gj>=0&&!line[j])nb.set(gj,(nb.get(gj)||0)+1);}}
        let tot=0;nb.forEach(c=>tot+=c);
        const cx=(sx/mem.length-x0)/bw,cy=(sy/mem.length-y0)/bh;let best=-1,bs=-1;
        for(const ri of par.get(p0)){const rg=Gs[ri].reg,near=Math.hypot(rg.c[0]-cx,rg.c[1]-cy)<(rg.r||0.12);
          let ac=0;if(rg.a)rg.a.forEach(g=>ac+=nb.get(g)||0);const sc=(rg.a!=null&&tot>0&&ac>=tot*0.4?2:0)+(near?1:0);if(sc>=2&&sc>bs){bs=sc;best=ri;}else if(rg.a==null&&near&&sc>bs){bs=sc;best=ri;}}
        if(best>=0)for(const i of mem){G[i]=best;rfix.set(i,best);}}}
    // „Stelle abtrennen“ am Artwork (v551, Nutzer: Knogga – Kopf, Knochen und Bauch eine Fläche, Abtrennen zog nur Pixel-Brocken):
    // ganzer Bereich der Fläche, den der dunkle Umriss einschließt (reg.ar: c = Tippstelle, gs = Gruppen der Fläche, th = Schwelle „dunkel“, n = Größe).
    if(opaque&&Gs.some(g=>g.reg&&g.reg.ar)){const Lv=eyeLv(ent),b=eyeBox(W,H,G);
      Gs.forEach((g,gi)=>{const a=g.reg&&g.reg.ar;if(!a)return;const c=areaCell(W,H,G,Lv,b.x0+a.c[0]*b.bw,b.y0+a.c[1]*b.bh,new Set(a.gs),a.th,Math.max(20,a.n*opaque*3));
        if(c)for(const i of c){G[i]=gi;rfix.set(i,gi);}});}
    // Pixel-Sprites: einzelne Ausreißer-Pixel (1–4 Stück), die ringsum von EINER anderen Fläche umgeben sind, gehören zu dieser
    // (z. B. gelbe Punkte auf blauem Körper, gesprenkelte Schattierung). Umrisse und echte Details sind ausgenommen.
    const fix=new Map();
    if(o.px&&opaque){const sf=new Int16Array(Gs.length);FX.forEach((f,fi)=>f.gi.forEach(i=>sf[i]=fi));const SF=i=>G[i]<0?-1:sf[G[i]];
      const seen=new Uint8Array(n),st=[];
      for(let s0=0;s0<n;s0++){if(G[s0]<0||seen[s0]||line[s0]||pal&&Gs[G[s0]].m[0]<.98)continue;const f0=SF(s0),mem=[s0];seen[s0]=1;let big=false;
        for(let q=0;q<mem.length;q++){const i=mem[q],x=i%W;for(const j of[x>0?i-1:-1,x<W-1?i+1:-1,i-W,i+W]){if(j<0||j>=n||seen[j]||line[j]||G[j]<0||SF(j)!==f0)continue;seen[j]=1;mem.push(j);if(mem.length>(pal?6:4)){big=true;break;}}if(big)break;}
        if(big)continue;
        const cnt=new Map();let tot=0;const ms=new Set(mem);
        for(const i of mem){const x=i%W,y=(i/W)|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=W||yy>=H)continue;const j=yy*W+xx;
          if(ms.has(j)||G[j]<0||line[j])continue;tot++;const gj=pal&&FX[sf[G[j]]]?FX[sf[G[j]]].gi[0]:G[j];cnt.set(gj,(cnt.get(gj)||0)+1);}}
        let bg=-1,bc=0;cnt.forEach((c,g)=>{if(c>bc){bc=c;bg=g;}});
        if(bg>=0&&sf[bg]!==f0&&(!pal||Gs[bg].au)&&bc>=tot*0.75&&tot>=4)for(const i of mem){G[i]=bg;fix.set(i,bg);}}}
    const det=new Uint8Array(n);
    if(o.protect&&opaque&&(mk||pal)){if(mk){for(let i=0;i<n;i++)if(G[i]>=0&&Gs[G[i]].au)det[i]=1;}
      else{const seen=new Uint8Array(n);for(let s0=0;s0<n;s0++){if(G[s0]<0||seen[s0]||!Gs[G[s0]].au)continue;const mem=[s0];seen[s0]=1;for(let q=0;q<mem.length;q++){const i=mem[q],x=i%W;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,j=i+dy*W+dx;if(X<0||X>=W||j<0||j>=n||seen[j]||G[j]<0||!Gs[G[j]].au)continue;seen[j]=1;mem.push(j);}}
        if(mem.length<=6)mem.forEach(i=>det[i]=1);}}}
    else if(o.protect&&opaque){const sf=new Int16Array(Gs.length);FX.forEach((f,fi)=>f.gi.forEach(i=>sf[i]=fi));const SG=new Int16Array(n);for(let i=0;i<n;i++)SG[i]=G[i]>=0?sf[G[i]]:-1;const comp=new Int32Array(n).fill(-1),stack=new Int32Array(n),minC=Math.max(4,opaque*0.0004),maxC=opaque*0.015,R=Math.max(2,Math.round(Math.max(W,H)/60));let cid=0;
      for(let s0=0;s0<n;s0++){if(SG[s0]<0||comp[s0]>=0||line[s0])continue;const gg=SG[s0];let sp=0;stack[sp++]=s0;comp[s0]=cid;const mem=[];
        while(sp){const i=stack[--sp];mem.push(i);const x=i%W;
          if(x>0){const j=i-1;if(comp[j]<0&&SG[j]===gg&&!line[j]){comp[j]=cid;stack[sp++]=j;}}
          if(x<W-1){const j=i+1;if(comp[j]<0&&SG[j]===gg&&!line[j]){comp[j]=cid;stack[sp++]=j;}}
          if(i>=W){const j=i-W;if(comp[j]<0&&SG[j]===gg&&!line[j]){comp[j]=cid;stack[sp++]=j;}}
          if(i<n-W){const j=i+W;if(comp[j]<0&&SG[j]===gg&&!line[j]){comp[j]=cid;stack[sp++]=j;}}}
        if(mem.length>=minC&&mem.length<=maxC){let same=0,other=0,edge=0;const nb=[0,0,0],cm=[0,0,0];for(const i of mem){const l=ent[i].l;cm[0]+=l[0];cm[1]+=l[1];cm[2]+=l[2];}
          for(const i of mem){const x0=i%W,y0=(i/W)|0;
            for(const[dx,dy]of DIRS){let xx=x0+dx,yy=y0+dy;if(xx<0||yy<0||xx>=W||yy>=H){edge++;continue;}let j=yy*W+xx;if(comp[j]===cid)continue;
              for(let k=0;k<R;k++){if(SG[j]<0){edge++;break;}if(!line[j]){if(SG[j]===gg)same++;else{other++;const l=ent[j].l;nb[0]+=l[0];nb[1]+=l[1];nb[2]+=l[2];}break;}xx+=dx;yy+=dy;if(xx<0||yy<0||xx>=W||yy>=H)break;j=yy*W+xx;}}}
          if(other>=3&&other>same*3&&edge<=(same+other)*0.1&&dist(cm.map(x=>x/mem.length),nb.map(x=>x/other))>0.02)for(const i of mem)det[i]=1;}
        cid++;}
      // Einheitlich je Fläche: ist der Großteil einer Fläche „Detail“ (z. B. beide Augen), wird die ganze Fläche geschützt –
      // einzelne Brocken einer großen Fläche (Körper) dagegen nie.
      const tot=new Float64Array(FX.length),dc=new Float64Array(FX.length);for(let i=0;i<n;i++){const f=SG[i];if(f<0)continue;tot[f]++;if(det[i])dc[f]++;}
      for(let i=0;i<n;i++){const f=SG[i];det[i]=f>=0&&dc[f]>=tot[f]*0.4?1:0;}}
    // 👁 Von Hand festgelegte Augen: alles innerhalb des dunklen Umrisses um die gemerkte Stelle bleibt original – egal welche Fläche
    let eye=null,ecell=null;if(P.ey&&P.ey.length&&opaque){const r=eyeRun(W,H,G,ent,P.ey,opaque);eye=r.mask;ecell=r.cells;for(let i=0;i<n;i++)if(eye[i])det[i]=1;}
    let out=null;
    if(v){out=new ImageData(W,H);const od=out.data,mp=mk?mkPaint(d,W,H,mk,D):null;
      for(let i=0,p=0;i<n;i++,p+=4){const a=d[p+3];if(!a)continue;od[p+3]=a;
        if(det[i]){od[p]=d[p];od[p+1]=d[p+1];od[p+2]=d[p+2];continue;}
        if(rfix.has(i)&&!fix.has(i)){const x=D[rfix.get(i)];if(x){const o3=rgb(...applyX(x,lab(d[p],d[p+1],d[p+2])));od[p]=o3[0];od[p+1]=o3[1];od[p+2]=o3[2];}else{od[p]=d[p];od[p+1]=d[p+1];od[p+2]=d[p+2];}continue;}
        if(fix.has(i)){const o3=rgb(...applyX(D[fix.get(i)],lab(d[p],d[p+1],d[p+2])));od[p]=o3[0];od[p+1]=o3[1];od[p+2]=o3[2];continue;}
        if(mp){const o3=mp(i);od[p]=o3[0];od[p+1]=o3[1];od[p+2]=o3[2];continue;}
        const c=ent[i].out;od[p]=c>>16;od[p+1]=(c>>8)&255;od[p+2]=c&255;}}
    return{G,det,out,eye,ecell,ent};}

  /* ---------- GIF-Dekoder (eigener, damit jedes Einzelbild umgefärbt werden kann – iPhone-Safari kann das sonst nicht) ---------- */
  function lzw(data,minCode,npix){const out=new Uint8Array(npix),clear=1<<minCode,eoi=clear+1,pre=new Int16Array(4096),suf=new Uint8Array(4096),stack=new Uint8Array(4097);
    for(let i=0;i<clear;i++){pre[i]=-1;suf[i]=i;}
    let size=minCode+1,mask=(1<<size)-1,next=eoi+1,old=-1,first=0,bits=0,cur=0,dp=0,op=0;
    while(op<npix){while(bits<size){if(dp>=data.length)return out;cur|=data[dp++]<<bits;bits+=8;}
      let code=cur&mask;cur>>>=size;bits-=size;
      if(code===clear){size=minCode+1;mask=(1<<size)-1;next=eoi+1;old=-1;continue;}if(code===eoi)break;
      if(old===-1){out[op++]=suf[code];old=code;first=code;continue;}
      const inCode=code;let sp=0;if(code>=next){stack[sp++]=first;code=old;}
      while(code>=clear){stack[sp++]=suf[code];code=pre[code];}
      first=suf[code];stack[sp++]=first;while(sp>0&&op<npix)out[op++]=stack[--sp];
      if(next<4096){pre[next]=old;suf[next]=first;next++;if(next>mask&&size<12){size++;mask=(1<<size)-1;}}
      old=inCode;}
    return out;}
  function parseGIF(buf){const b=new Uint8Array(buf);if(b[0]!==0x47||b[1]!==0x49||b[2]!==0x46)throw new Error('kein GIF');
    let p=6;const r16=()=>{const v=b[p]|(b[p+1]<<8);p+=2;return v;};const W=r16(),H=r16(),f=b[p++];p+=2;let gct=null;
    if(f&0x80){const n=2<<(f&7);gct=b.subarray(p,p+n*3);p+=n*3;}
    const frames=[],cv=new Uint8ClampedArray(W*H*4);let g={disp:0,trans:-1,delay:10};
    while(p<b.length){const c=b[p++];if(c===0x3B)break;
      if(c===0x21){const lb=b[p++];if(lb===0xF9){p++;const pf=b[p++],d=r16(),ti=b[p++];p++;g={disp:(pf>>2)&7,trans:(pf&1)?ti:-1,delay:d};}
        else{while(true){const s=b[p++];if(!s)break;p+=s;}}continue;}
      if(c!==0x2C)break;
      const x=r16(),y=r16(),w=r16(),h=r16(),pf=b[p++];let ct=gct;if(pf&0x80){const n=2<<(pf&7);ct=b.subarray(p,p+n*3);p+=n*3;}
      const inter=pf&0x40,minCode=b[p++],ch=[];let len=0;while(true){const s=b[p++];if(!s)break;ch.push(b.subarray(p,p+s));p+=s;len+=s;}
      const dat=new Uint8Array(len);{let o=0;for(const q of ch){dat.set(q,o);o+=q.length;}}
      const idx=lzw(dat,minCode,w*h),keep=g.disp===3?cv.slice():null;
      const rows=[];if(inter){for(const[st,inc]of[[0,8],[4,8],[2,4],[1,2]])for(let r=st;r<h;r+=inc)rows.push(r);}else for(let r=0;r<h;r++)rows.push(r);
      for(let i=0;i<h;i++){const yy=y+rows[i];if(yy>=H)continue;for(let j=0;j<w;j++){const xx=x+j;if(xx>=W)continue;const k=idx[i*w+j];if(k===g.trans||!ct)continue;
        const o=(yy*W+xx)*4;cv[o]=ct[k*3];cv[o+1]=ct[k*3+1];cv[o+2]=ct[k*3+2];cv[o+3]=255;}}
      frames.push({img:new ImageData(cv.slice(),W,H),delay:Math.max(20,(g.delay||10)*10)});
      if(g.disp===2){for(let yy=y;yy<Math.min(H,y+h);yy++)for(let xx=x;xx<Math.min(W,x+w);xx++)cv.fill(0,(yy*W+xx)*4,(yy*W+xx)*4+4);}
      else if(keep)cv.set(keep);
      g={disp:0,trans:-1,delay:10};}
    return{W,H,frames};}
  HBW.parseGIF=parseGIF;   // auch für den Video-Export der anderen Werkzeuge (paint.js)

  /* ---------- Bildquellen ----------
     3D: immer das NEUESTE animierte Modell, das es für das Pokémon gibt (gleiche Daten wie die Zeitreise) – sonst Showdown. */
  const M3=[['generation-ix','champions','webp','Pokémon Champions'],['generation-ix','legends-za','webp','Legenden: Z-A'],['generation-ix','scarlet-violet','webp','Karmesin & Purpur'],
    ['generation-viii','legends-arceus','webp','Legenden: Arceus'],['generation-viii','brilliant-diamond-shining-pearl','webp','Strahlender Diamant & Leuchtende Perle'],['generation-viii','sword-shield','webp','Schwert & Schild'],
    ['generation-vii','lets-go-pikachu-lets-go-eevee','gif',"Let's Go Pikachu & Evoli"],['generation-vii','ultra-sun-ultra-moon','gif','Ultrasonne & Ultramond']];
  // Im Sprite-Archiv vertauscht (v596, Nutzer: Schwarzes Kyurem 3D zeigte das weiße und umgekehrt): Karmesin & Purpur 10022 = Weißes, 10023 = Schwarzes Kyurem.
  const M3SWAP={'scarlet-violet':{10022:10023,10023:10022}};
  const m3Url=(m,id,sh)=>HBW.SPR+'versions/'+m[0]+'/'+m[1]+'/'+(sh?'shiny/':'')+((M3SWAP[m[1]]||{})[id]||id)+'.'+m[2];
  const m3Cache=new Map();
  function newest3d(id){if(!m3Cache.has(id))m3Cache.set(id,(async()=>{
      for(const m of M3){try{const r=await fetch(m3Url(m,id,false),{method:'HEAD'});if(r.ok)return{url:sh=>m3Url(m,id,sh),game:m[3]};}catch(e){}}
      return{url:sh=>HBW.SPR+'other/showdown/'+(sh?'shiny/':'')+id+'.gif',game:'Showdown-Modell'};})());return m3Cache.get(id);}
  /* Pixel-Sprite: Standard ist das animierte Gen-5-Sprite; bei schwierigen Fällen kann man pro Pokémon auf ein Standbild ausweichen */
  const PXV=[['a','Gen 5 animiert','Schwarz & Weiß',649,'generation-v/black-white/animated/','gif'],['bw','Gen 5 Standbild','Schwarz & Weiß (Standbild)',649,'generation-v/black-white/','png'],
    ['pt','Platin','Platin',493,'generation-iv/platinum/','png'],['hgss','HeartGold & SoulSilver','HeartGold & SoulSilver',493,'generation-iv/heartgold-soulsilver/','png'],
    ['dp','Diamant & Perl','Diamant & Perl',493,'generation-iv/diamond-pearl/','png'],['em','Smaragd','Smaragd',386,'generation-iii/emerald/','png'],
    ['frlg','Feuerrot & Blattgrün','Feuerrot & Blattgrün',386,'generation-iii/firered-leafgreen/','png'],['cr','Kristall','Kristall',251,'generation-ii/crystal/transparent/','png']];
  const pxOpt=id=>{const k=((S.per||{})[id]||{}).pv??(S.pxv||{})[id];return PXV.find(o=>o[0]===k&&id<=o[3])||PXV[0];};
  // Pixel-Quellen: 'px' = gerade gewähltes Sprite (wird bearbeitet), 'px:<k>' = anderes Sprite mit eigenen Flächen und Farben (für Stationen)
  const pxK=s=>typeof s==='string'&&s.startsWith('px:')?s.slice(3):null,isPx=s=>s==='px'||!!pxK(s),pxO=(id,src)=>pxK(src)?(PXV.find(o=>o[0]===pxK(src))||PXV[0]):pxOpt(id);
  const SRC={art:{n:'Artwork',px:false},'3d':{n:'3D animiert',px:false},px:{n:'Pixel (Gen 5)',px:true,max:649}};
  async function srcInfo(id,src){if(src==='art')return{url:sh=>HBW.art(id,sh),game:'offizielles Artwork'};
    if(isPx(src)){const o=pxO(id,src);return{url:sh=>HBW.SPR+'versions/'+o[4]+(sh?'shiny/':'')+id+'.'+o[5],game:o[2]};}
    return newest3d(id);}
  /* Animierte WebP (Schwert & Schild bis Champions): jedes Einzelbild wird als eigenes WebP verpackt und vom Browser entschlüsselt.
     Verkleinert auf höchstens MAXD px und MAXF Bilder – sonst reicht der Speicher am iPhone nicht. */
  const MAXD=220,MAXF=100;
  async function fetchBuf(url){const r=await fetch(url);if(!r.ok)throw new Error(r.status);return r.arrayBuffer();}
  function webpInfo(buf){const b=new Uint8Array(buf),str=p=>String.fromCharCode(b[p],b[p+1],b[p+2],b[p+3]),u24=q=>b[q]|b[q+1]<<8|b[q+2]<<16;
    if(str(0)!=='RIFF'||str(8)!=='WEBP')throw new Error('kein WebP');let p=12,W=0,H=0;const fr=[];
    while(p+8<=b.length){const t=str(p),n=(b[p+4]|b[p+5]<<8|b[p+6]<<16|b[p+7]<<24)>>>0;
      if(t==='VP8X'){W=u24(p+12)+1;H=u24(p+15)+1;}
      if(t==='ANMF'){const q=p+8;fr.push({x:u24(q)*2,y:u24(q+3)*2,w:u24(q+6)+1,h:u24(q+9)+1,dur:u24(q+12),fl:b[q+15],data:b.subarray(q+16,q+n)});}
      p+=8+n+(n&1);}
    return{b,W,H,fr};}
  function stillWebp(f){const d=f.data,lossless=String.fromCharCode(d[0],d[1],d[2],d[3])==='VP8L',parts=[];
    if(!lossless){const x=new Uint8Array(18);x.set([86,80,56,88,10,0,0,0,0x10]);const w=f.w-1,h=f.h-1;x[12]=w&255;x[13]=w>>8&255;x[14]=w>>16&255;x[15]=h&255;x[16]=h>>8&255;x[17]=h>>16&255;parts.push(x);}
    parts.push(d);let len=4;parts.forEach(a=>len+=a.length);
    const head=new Uint8Array([82,73,70,70,len&255,len>>8&255,len>>16&255,len>>>24&255,87,69,66,80]);
    return new Blob([head,...parts],{type:'image/webp'});}
  async function decodeBlob(bl){if(window.createImageBitmap){try{return await createImageBitmap(bl);}catch(e){}}
    const u=URL.createObjectURL(bl);try{const im=new Image();im.src=u;await im.decode();return im;}finally{setTimeout(()=>URL.revokeObjectURL(u),1000);}}
  async function webpFrames(I,rc,sc,step,onp,mk){const full=document.createElement('canvas');full.width=I.W;full.height=I.H;const fx=full.getContext('2d');
    const ow=Math.max(1,Math.round(rc.w*sc)),oh=Math.max(1,Math.round(rc.h*sc)),oc=document.createElement('canvas');oc.width=ow;oc.height=oh;const ox=oc.getContext('2d',{willReadFrequently:true});
    const out=[];let prev=null,acc=0;
    for(let k=0;k<I.fr.length;k++){const f=I.fr[k];
      if(prev&&(prev.fl&1))fx.clearRect(prev.x,prev.y,prev.w,prev.h);
      if(f.fl&2)fx.clearRect(f.x,f.y,f.w,f.h);
      const bm=await decodeBlob(stillWebp(f));fx.drawImage(bm,f.x,f.y);if(bm.close)bm.close();prev=f;acc+=Math.max(20,f.dur||33);
      if(k%step===step-1||k===I.fr.length-1){ox.clearRect(0,0,ow,oh);ox.imageSmoothingEnabled=true;ox.imageSmoothingQuality='high';ox.drawImage(full,rc.x,rc.y,rc.w,rc.h,0,0,ow,oh);
        const im=ox.getImageData(0,0,ow,oh);if(mk)im.lm=mkFit(mk,k,ow,oh,rc);out.push({img:im,delay:acc});acc=0;}
      if(onp&&k%12===0)onp(k/I.fr.length);}
    full.width=full.height=oc.width=oc.height=1;   // Speicher sofort freigeben (iPhone)
    return{W:ow,H:oh,frames:out};}
  async function imgData(url){const im=await HBW.loadImg(url);const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);
    const r={W:c.width,H:c.height,frames:[{img:x.getImageData(0,0,c.width,c.height),delay:1e9}]};c.width=c.height=1;return r;}
  /* Shiny-Artwork deckungsgleich machen: Bei manchen Artworks (z. B. Mega-Glurak X) ist das Shiny ein anderer Bildausschnitt (größer, verschoben).
     Dann vergleicht die Erkennung falsche Pixel miteinander (Körper ↔ Flügel) und zerlegt eine Farbe in viele Flächen.
     Lösung: Umriss (Alpha) vergleichen; passt er nicht, Shiny skalieren/verschieben, bis die Umrisse übereinanderliegen. */
  function alignShiny(n,s){if(!n||!s||n.W!==s.W||n.H!==s.H||n.frames.length!==1||s.frames.length!==1)return s;
    const W=n.W,H=n.H,K=3,gw=Math.ceil(W/K),gh=Math.ceil(H/K),A=n.frames[0].img.data,B=s.frames[0].img.data;
    const al=(d,x,y)=>x>=0&&y>=0&&x<W&&y<H&&d[(y*W+x)*4+3]>128;
    const bb=d=>{let x0=W,y0=H,x1=-1,y1=-1;for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2)if(d[(y*W+x)*4+3]>128){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}return x1<0?null:[x0,y0,x1+1,y1+1];};
    const iou=(sc,dx,dy)=>{let i=0,u=0;for(let gy=0;gy<gh;gy++)for(let gx=0;gx<gw;gx++){const x=gx*K,y=gy*K,a=al(A,x,y),b=al(B,Math.round((x-dx)/sc),Math.round((y-dy)/sc));if(a&&b)i++;if(a||b)u++;}return u?i/u:1;};
    const i0=iou(1,0,0);if(i0>=0.93)return s;
    const ba=bb(A),bs=bb(B);if(!ba||!bs)return s;const rx=(ba[2]-ba[0])/(bs[2]-bs[0]),ry=(ba[3]-ba[1])/(bs[3]-bs[1]);if(Math.abs(rx-ry)>0.06*Math.max(rx,ry))return s;   // Umriss anders geformt → wohl andere Pose, nicht anfassen
    let best=[i0,1,0,0];const s0=(rx+ry)/2;
    for(let k=-3;k<=3;k++){const sc=s0*(1+k*0.01),dx0=ba[0]-bs[0]*sc,dy0=ba[1]-bs[1]*sc;for(let ox=-6;ox<=6;ox+=2)for(let oy=-6;oy<=6;oy+=2){const v=iou(sc,dx0+ox,dy0+oy);if(v>best[0])best=[v,sc,dx0+ox,dy0+oy];}}
    if(best[0]<0.88||best[0]<i0+0.04)return s;
    const c1=document.createElement('canvas');c1.width=W;c1.height=H;c1.getContext('2d').putImageData(s.frames[0].img,0,0);
    const c2=document.createElement('canvas');c2.width=W;c2.height=H;const x2=c2.getContext('2d',{willReadFrequently:true});x2.imageSmoothingEnabled=true;x2.imageSmoothingQuality='high';
    x2.drawImage(c1,best[2],best[3],W*best[1],H*best[1]);const img=x2.getImageData(0,0,W,H);c1.width=c1.height=c2.width=c2.height=1;
    return{W,H,frames:[{img,delay:s.frames[0].delay}],aligned:{sc:+best[1].toFixed(4),dx:Math.round(best[2]),dy:Math.round(best[3]),iou0:+i0.toFixed(3),iou:+best[0].toFixed(3)}};}
  function bbox(m){let x0=m.W,y0=m.H,x1=-1,y1=-1;for(const f of m.frames){const d=f.img.data;for(let y=0;y<m.H;y++)for(let x=0;x<m.W;x++)if(d[(y*m.W+x)*4+3]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}}
    if(x1<0){x0=y0=0;x1=m.W-1;y1=m.H-1;}m.bx=x0;m.by=y0;m.bw=x1-x0+1;m.bh=y1-y0+1;
    // Radius um die Bildmitte (für runde Stationen): weiteste sichtbare Stelle über alle Frames
    if(m.W*m.H<=40000){const cx=x0+m.bw/2,cy=y0+m.bh/2;let r2=0;for(const f of m.frames){const d=f.img.data;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(d[(y*m.W+x)*4+3]>8){const q=(x+.5-cx)**2+(y+.5-cy)**2;if(q>r2)r2=q;}}m.rad=Math.sqrt(r2);}
    return m;}
  const media=new Map();   // „id|quelle“ → {n,s,pair,game,px}
  // Shiny-Bild laden, bis zu 3 Versuche (v550). Vorher führte ein Ladefehler (iPhone: Netz-Wackler, App kam aus dem Hintergrund) still zu
  // „ohne Shiny“ – die Flächen-Zuordnung braucht aber den Shiny-Abgleich, die Farben verrutschten ohne Zutun (Nutzer: Mega-Hundemon).
  // Gibt es das Shiny wirklich nicht (404), ist das kein Fehler. Ergebnis: Daten | null (gibt es nicht) | MISS (konnte nicht laden).
  const MISS={};async function tryS(fn,u){if(!u)return null;for(let k=0;k<3;k++){try{return await fn(k?u+(u.includes('?')?'&':'?')+'r='+Date.now():u);}catch(e){
      const st=await fetch(u,{method:'HEAD'}).then(r=>r.status).catch(()=>0);if(st===404)return null;await HBW.sleep(500*(k+1));}}return MISS;}
  function getPair(id,src){const key=id+'|'+src+(src==='px'?':'+pxOpt(id)[0]:'');if(!media.has(key)){const pr=(async()=>{
      const inf=await srcInfo(id,src),u0=inf.url(false),u1=inf.url(true),isW=/\.webp$/.test(u0);
      T.status('Lade '+(src==='art'?'Artwork':isPx(src)?'Pixel-Sprite':'3D-Modell ('+inf.game+')')+' …');
      let n,s=null,live=null,lsc=1;
      let miss=false;const sv=x=>{if(x===MISS){miss=true;return null;}return x;};
      if(src==='art'||/\.png$/.test(u0)){n=await imgData(u0);s=sv(await tryS(imgData,u1));if(src==='art'&&s)s=alignShiny(n,s);
        if(src==='art'){const q=await mkLoad(id,'art');if(q&&q.W===n.W&&q.W===n.H)n.frames[0].img.lm=mkFit(q,0,n.W,n.H,{x:0,y:0,w:n.W,h:n.H});}}
      else if(!isW){const[a,b0]=await Promise.all([fetchBuf(u0),tryS(fetchBuf,u1)]),b=sv(b0);n=parseGIF(a);try{s=b?parseGIF(b):null;}catch(e){s=null;}}
      else{const[a,b0]=await Promise.all([fetchBuf(u0),tryS(fetchBuf,u1)]),b=sv(b0);const A=webpInfo(a),B=b?webpInfo(b):null;
        let x0=1e9,y0=1e9,x1=0,y1=0;[A,B].forEach(I=>I&&I.fr.forEach(f=>{x0=Math.min(x0,f.x);y0=Math.min(y0,f.y);x1=Math.max(x1,f.x+f.w);y1=Math.max(y1,f.y+f.h);}));
        const rc={x:x0,y:y0,w:x1-x0,h:y1-y0},sc=Math.min(1,MAXD/Math.max(rc.w,rc.h)),useLive=GL.ok(),step=Math.max(1,Math.ceil(A.fr.length/(useLive?32:MAXF))),tot=B?2:1;
        let mk=src==='3d'?await mkLoad(id,'3d'):null;if(mk&&(mk.W!==A.W||mk.n!==A.fr.length))mk=null;   // Karte passt nur zu genau diesem Modell
        if(useLive){live={mk,n:makeStream(A,rc),s:B?makeStream(B,rc):null,rc,next:0,busy:false};lsc=sc;}
        n=await webpFrames(A,rc,sc,step,k=>T.status(`3D-Modell (${inf.game}) wird vorbereitet … ${Math.round(k*100/tot)} %`),mk);
        if(B)s=await webpFrames(B,rc,sc,step,k=>T.status(`3D-Modell (${inf.game}) wird vorbereitet … ${Math.round(50+k*50)} %`));}
      const pair=!!s&&s.W===n.W&&s.H===n.H&&s.frames.length===n.frames.length;
      bbox(n);if(s){bbox(s);if(pair){const X0=Math.min(n.bx,s.bx),Y0=Math.min(n.by,s.by),X1=Math.max(n.bx+n.bw,s.bx+s.bw),Y1=Math.max(n.by+n.bh,s.by+s.bh);
        [n,s].forEach(m=>Object.assign(m,{bx:X0,by:Y0,bw:X1-X0,bh:Y1-Y0}));}}
      const out={n,s,pair,game:inf.game,px:SRC[isPx(src)?'px':src].px,live,sc:lsc,miss};if(live)PEND.add(live);
      if(miss){T.status('⚠ Shiny-Bild von '+nm(id)+' ließ sich nicht laden – Farbflächen wären ungenau. Wird beim nächsten Mal neu versucht.');setTimeout(()=>{if(media.get(key)===pr)media.delete(key);},0);}   // nicht merken → nächster Aufruf lädt neu
      return out;})();
    media.set(key,pr);pr.catch(()=>media.delete(key));}
    return media.get(key);}
  const srcOf=id=>{const s=SRC[S.src];return s.max&&id>s.max?'3d':S.src;};

  /* ---------- Pokémon-Daten (Gruppen + Varianten) ---------- */
  let P=null;   // {id,g:[{m,n}],vars:[{n,t:[],lock:[]}],cur}
  let HOME=null;const HM=()=>HOME||(P?P.id:0);   // HOME = Pokémon des Shorts (Stationen/Karten); P = gerade bearbeitete Karte, kann eine Form daraus sein
  const LET='ABCD';
  // Artwork-Gruppen speichern seit v550 auch ihre Merkmale (f) – vorher fehlten sie: beim Bearbeiten (frisch erkannt) wurde nach Merkmalen
  // zugeordnet, aus dem Speicher geladen (Neustart, Form-Station im Ablauf, Kartenwechsel) nach reiner Farbe → Flächen verschoben sich
  // ohne Zutun (Nutzer: Mega-Hundemon). Alte Presets ohne f bleiben bewusst, wie sie sind (Grundsatz: gespeicherte Shorts ändern sich nie).
  function perGet(id){return S.per[id];}
  function perTouch(){if(!P)return;S.per[P.id]={k:P.k,g:P.g.map(g=>({m:g.m.map(v=>+v.toFixed(5)),s:(g.s||g.m).map(v=>+v.toFixed(5)),n:g.n,sp:g.sp?1:0,reg:g.reg,ol:g.ol?1:undefined,mk:g.mk,au:g.au,dk:g.dk,f:g.f?g.f.map(v=>+v.toFixed(4)):undefined})),F:P.Fa.map(f=>f.gi),FA:P.FA,S:P.S?Object.fromEntries(Object.entries(P.S).map(([k,q])=>[k,{g:q.g.map(g=>({m:g.m.map(v=>+v.toFixed(5)),s:(g.s||g.m).map(v=>+v.toFixed(5)),n:g.n,sp:g.sp?1:0,reg:g.reg,ol:g.ol?1:undefined,mk:g.mk,au:g.au,dk:g.dk,r3:g.r3,f:g.f?g.f.map(v=>+v.toFixed(4)):undefined})),F:q.F.map(f=>f.gi),FA:q.FA,ey:q.ey&&q.ey.length?q.ey:undefined,dn:q.dn?1:undefined,ek:q.ek?1:undefined}])):undefined,ey:P.ey&&P.ey.length?P.ey:undefined,sv:2,pv:(S.pxv||{})[P.id],vars:P.vars,cur:P.cur,t0:(S.per[P.id]||{}).t0||Date.now(),t:Date.now()};save();preUI();}
  async function loadMon(id,{recalc=false}={}){
    T.status('Lade '+nm(id)+' …');
    [...media.keys()].forEach(k=>{if(!k.startsWith(id+'|'))media.delete(k);});[...rendered.keys()].forEach(k=>{if(!k.startsWith(id+'|'))rendered.delete(k);});   // Speicher: nur das aktuelle Pokémon behalten
    const art=await getPair(id,'art');
    const old=perGet(id);if(old&&(old.sv!==2||!old.F||!old.g||!old.g.length||!old.g[0].s))recalc=true;   // ältere Einteilung (ohne Shiny-Abgleich / ohne Flächen) → neu
    let g,Fr;
    let FA=null;
    if(old&&!recalc&&old.g&&old.g.length&&old.F){g=old.g;Fr=old.F;FA=old.FA||null;}
    else{const dA=detectArt(art,id);g=dA.g;Fr=dA.F;FA=Fr.map(x=>x.slice());}   // Artwork: gleiche licht-unabhängige Erkennung wie Pixel und 3D
    g.forEach((x,i)=>{if(i>=KFINE)x.sp=1;});   // alles nach der Vor-Einteilung sind räumlich abgetrennte Teile
    P={id,k:KFINE,g,Fa:surfInfo(g,Fr),FA:FA||surfaces(g),S:old&&!recalc&&old.S?Object.fromEntries(Object.entries(old.S).filter(([k,q])=>q.g.length&&q.g[0].f).map(([k,q])=>[k,{g:q.g,F:surfInfo(q.g,q.F),FA:q.FA,ey:q.ey,dn:q.dn,ek:q.ek}])):{},ey:old&&old.ey,vars:old&&!recalc&&old.vars?old.vars:[{n:'A',t:[],lock:[],sep:true}],cur:old&&!recalc?old.cur||0:0};
    // P.F = Flächen der Quelle, die gerade bearbeitet wird (bei „getrennt einfärben“ hat jede Quelle ihre eigenen)
    Object.defineProperty(P,'F',{get(){return FF(V(),srcOf(P.id));},set(x){const v=V(),src=srcOf(P.id);if(v&&v.sep&&src!=='art'){if(P.S[src])P.S[src].F=x;}else P.Fa=x;}});
    ['px','3d'].forEach(k=>{if(old&&!(P.S&&P.S[k]))P.vars.forEach(v=>{if(v.sep&&v.ts){delete v.ts[k];if(v.locks)delete v.locks[k];}});});   // ältere Pixel/3D-Erkennung → neu, Farben dort zurück aufs Original   // ältere getrennte Fassungen passten zu den Artwork-Gruppen → Pixel/3D neu
    if(recalc&&old&&old.vars){P.vars=old.vars.map(v=>({n:v.n,t:[],lock:[],sep:v.sep}));}   // neue Gruppen → Farben neu würfeln
    P.vars.forEach(v=>{if(!v.t.length&&!old?.vars)dice(v,'harm');});
    if(recalc)P.vars.forEach(v=>dice(v,'harm'));
    if(P.cur>=P.vars.length)P.cur=0;
    S.id=id;save();if(old||recalc)perTouch();
    T.status(`${nm(id)} – ${P.F.length} Farbflächen.`);}
  const V=()=>P.vars[P.cur];
  const STN=[['orig','Original'],['shiny','Shiny'],['art','Custom · Artwork'],['px','Custom · Pixel'],['3d','Custom · 3D']];
  const stOn=k=>!S.stn||S.stn[k]!==false;
  const KFINE=12;   // feine Vor-Einteilung; was zusammengehört, fassen die Flächen automatisch zusammen

  /* ---------- Würfeln ---------- */
  function dice(v,mode){const R=Math.random,base=60+R()*240;let used=[];
    (v.F||P.Fa).forEach((g,i)=>{if(v.lock[i])return;const[L,C,h]=lch(g.m);
      if(C<0.035){ // Schwarz/Weiß/Grau: meist lassen, bei „Bunt“ manchmal leicht tönen
        if(mode==='wild'&&R()<0.35){v.t[i]=fromLch(L,0.04+R()*0.04,R()*360);}else v.t[i]=null;return;}
      let nh,nc=C,nl=L;
      if(mode==='harm'){nh=(h+base+(R()-.5)*24+360)%360;nc=Math.min(0.32,C*(0.85+R()*0.4));}
      else{let tries=0;do{nh=R()*360;tries++;}while(tries<20&&used.some(u=>Math.abs(((nh-u+540)%360)-180)<40));used.push(nh);
        nc=Math.min(0.32,Math.max(0.08,C*(0.8+R()*0.6)));nl=Math.min(0.95,Math.max(0.2,L+(R()-.5)*0.12));}
      v.t[i]=fromLch(nl,nc,nh);});}

  /* ---------- Uhr (v638, Video-Export): Animationen, Pausen und Töne des Ablaufs nehmen NOW/RAF/LATER/SLEEP/EVERY statt der echten Zeit.
     Normal ist das die echte Uhr. Beim Export steht CK.t auf der künstlichen Zeit, die vxStep Bild für Bild weiterstellt – so läuft genau derselbe Ablauf,
     egal wie lange das Gerät je Bild rechnet. GONE = Tonkette nach dem Verklingen abhängen (im Export nie, dort wird erst am Ende gerechnet).
     Neue Animationen im Ablauf immer mit diesen Helfern schreiben, sonst fehlen sie im Video oder laufen dort falsch. ---------- */
  const CK={t:null,tm:[],rf:[],id:0},VX={on:false,stop:false,url:null,file:null,ac:null,t:0,t0:0,fl:null};
  function NOW(){return CK.t??performance.now();}
  function RAF(fn){if(CK.t!=null)return CK.rf.push(fn);return requestAnimationFrame(t=>CK.t!=null?CK.rf.push(fn):fn(t));}
  function LATER(fn,ms){if(CK.t==null)return setTimeout(fn,ms);CK.tm.push({at:CK.t+(ms||0),id:++CK.id,fn});}
  function SLEEP(ms){return new Promise(r=>LATER(r,ms));}
  function EVERY(fn,ms){if(CK.t==null)return setInterval(fn,ms);const q={at:CK.t+ms,id:++CK.id,fn,ev:ms};CK.tm.push(q);return q;}
  function NOEVERY(q){if(q&&typeof q==='object')CK.tm=CK.tm.filter(x=>x!==q);else clearInterval(q);}
  function GONE(g,ms){if(CK.t==null)setTimeout(()=>{try{g.disconnect();}catch(e){}},ms);}
  const VT=v=>CK.t!=null?VX.t:v?v.currentTime:0,DP=()=>CK.t!=null||VX.on?2:Math.min(devicePixelRatio||1,2);

  /* ---------- LIVE-3D in voller Auflösung ----------
     Die Einzelbilder bleiben gepackt im Speicher (≈ Dateigröße). Beim Abspielen wird immer nur das aktuelle Bild entpackt
     und auf der Grafikeinheit (WebGL) umgefärbt. So braucht auch ein 512-px-Modell mit 192 Bildern kaum Arbeitsspeicher. */
  function makeStream(I,rc){const fr=I.fr.map(f=>({blob:stillWebp(f),x:f.x,y:f.y,w:f.w,h:f.h,fl:f.fl,dur:Math.max(20,f.dur||33)}));
    const comp=document.createElement('canvas');comp.width=I.W;comp.height=I.H;const cx=comp.getContext('2d');
    const front=document.createElement('canvas');front.width=rc.w;front.height=rc.h;const fx=front.getContext('2d',{willReadFrequently:true});
    const pre=new Map();
    const st={fr,k:-1,front,fx,dur:33,
      async step(){let k=st.k+1;if(k>=fr.length){k=0;cx.clearRect(0,0,comp.width,comp.height);}
        const prev=st.k>=0&&k>0?fr[st.k]:null;if(prev&&(prev.fl&1))cx.clearRect(prev.x,prev.y,prev.w,prev.h);
        const f=fr[k];if(f.fl&2)cx.clearRect(f.x,f.y,f.w,f.h);
        for(let j=0;j<5;j++){const q=(k+j)%fr.length;if(!pre.has(q))pre.set(q,decodeBlob(fr[q].blob));}   // die nächsten Bilder schon parallel entpacken
        const bm=await pre.get(k);pre.delete(k);cx.drawImage(bm,f.x,f.y);if(bm.close)bm.close();
        fx.clearRect(0,0,rc.w,rc.h);fx.drawImage(comp,rc.x,rc.y,rc.w,rc.h,0,0,rc.w,rc.h);st.k=k;st.dur=f.dur;st.ver=(st.ver||0)+1;}};
    return st;}
  // v550: früher ein einziger Zeiger LIVE = zuletzt geladenes Modell – nur das lief weiter. Mit zwei 3D-Modellen (Sen-Long + Mega-Sen-Long,
  // Nutzer) fror das jeweils andere ein. Jetzt läuft jedes Modell, das gerade in einer Ansicht steht; neue bekommen ihr erstes Bild (PEND).
  const PEND=new Set();
  // 👁 Augen am 3D-Modell (v556): wie am Artwork je Bild gesucht (eyeRun) – hier je Einzelbild des Live-Modells, einmal gerechnet und als kleiner
  // Ausschnitt gemerkt (L.eyC, Schlüssel = Augen-Liste). Für die Suche reichen Deckkraft (G: -1 / 0) und OKLab je Pixel.
  function liveFrame(L){const W=L.n.front.width,H=L.n.front.height,d=L.n.fx.getImageData(0,0,W,H).data,n=W*H,G=new Int8Array(n),ent=new Array(n);let op=0;
    for(let i=0;i<n;i++){const p=i*4;if(d[p+3]<40){G[i]=-1;ent[i]=null;continue;}op++;ent[i]={l:lab(d[p],d[p+1],d[p+2])};}return{W,H,G,ent,op};}
  // Maske je Einzelbild: 255 = angetipptes Auge (exakt original, 1 Pixel ausgedehnt), 1…8 = abgetrennte Stelle (eigene Fläche, v557)
  function eyeLive(L,par){const ey=par&&par.ey,rg=par&&par.rg;if(((!ey||!ey.length)&&(!rg||!rg.length))||L.n.k<0)return null;const key=JSON.stringify([ey,rg]);if(!(L.eyC instanceof Map))L.eyC=new Map();let C=L.eyC.get(key);   // je Masken-Art eigener Zwischenspeicher (Bühne, Hervorhebung)
    if(!C){if(L.eyC.size>=4)L.eyC.delete(L.eyC.keys().next().value);C=new Map();L.eyC.set(key,C);}const k=L.n.k;if(C.has(k))return C.get(k);let em=null;
    try{const f=liveFrame(L);if(f.op){const W=f.W,H=f.H,n=W*H,val=new Uint8Array(n);
      if(rg&&rg.length){const b=eyeBox(W,H,f.G),far=Math.max(3,Math.round(Math.max(b.bw,b.bh)*0.15));
        rg.forEach(e=>{const cc=regCell(W,H,f.G,f.ent,b.x0+e.c[0]*b.bw,b.y0+e.c[1]*b.bh,e.l,far,e.n,f.op,e.t);if(cc)for(const i of cc)if(!val[i])val[i]=e.v;});}
      if(ey&&ey.length){const r=eyeRun(W,H,f.G,f.ent,ey,f.op),M=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&r.mask[y*W+x];   // 1 Pixel Rand: geglättete Kanten zwischen Weiß/Iris/Pupille sonst als Saum umgefärbt
        for(let i=0;i<n;i++){if(!r.mask[i])continue;const x=i%W,y=(i/W)|0;for(const[X,Y]of[[x,y],[x-1,y],[x+1,y],[x,y-1],[x,y+1]])if(X>=0&&Y>=0&&X<W&&Y<H)val[Y*W+X]=255;}}
      let x0=W,y0=H,x1=-1,y1=-1;for(let i=0;i<n;i++)if(val[i]){const x=i%W,y=(i/W)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
      if(x1>=0){const w=x1-x0+1,h=y1-y0+1,dd=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)dd[y*w+x]=val[(y0+y)*W+x0+x];em={x:x0,y:y0,w,h,d:dd};}}}catch(e){em=null;}
    C.set(k,em);return em;}
  function liveTick(t){const on=new Set();slots.forEach(s=>{if(s.r&&s.r.live)on.add(s.r.live);});if(MAIN.freeze&&MAIN.r&&MAIN.r.live)on.delete(MAIN.r.live);PEND.forEach(L=>{if(L.n.k>=0)PEND.delete(L);else on.add(L);});on.forEach(L=>liveStep(L,t));}
  function liveStep(L,t){if(L.busy||t<(L.next||0))return;
    L.busy=true;Promise.all([L.n.step(),L.s?L.s.step():null]).then(()=>{L.busy=false;L.next=Math.max(NOW(),(L.next||0)+L.n.dur);
      slots.forEach(s=>{if(s.r&&s.r.live===L)s.dirty=true;});}).catch(()=>{L.busy=false;});}
  const GL=(()=>{let c=null,g=null,ok=null,loc={},tImg,tSh,tEye,tMk,upSrc=null,upVer=-1,upEye=null,upMk=null;
    const VS='attribute vec2 p;varying vec2 uv;void main(){uv=vec2((p.x+1.)*.5,(1.-p.y)*.5);gl_Position=vec4(p,0.,1.);}';
    const FS=`precision highp float;varying vec2 uv;uniform sampler2D uImg;uniform sampler2D uSh;uniform float uHasSh,uN,uWL;uniform vec3 uM[16];uniform vec3 uS[16];uniform float uK[16];uniform float uSoft;uniform float uFeat;uniform vec4 uF1[16];uniform vec4 uF2[16];uniform vec4 uP[16];uniform vec3 uQ[16];uniform float uDen;uniform vec2 uPx;uniform float uSf[16];uniform sampler2D uEye;uniform vec4 uEyR;uniform float uEyOn;uniform vec4 uRP[8];uniform vec3 uRQ[8];uniform float uEdg;uniform sampler2D uMk;uniform vec4 uMkR;uniform vec3 uMkX;
      float lin(float c){return c<=0.04045?c/12.92:pow((c+0.055)/1.055,2.4);}
      float gam(float c){return c<=0.0031308?12.92*c:1.055*pow(max(c,0.),1./2.4)-0.055;}
      vec3 toLab(vec3 c){vec3 r=vec3(lin(c.r),lin(c.g),lin(c.b));
        float l=pow(max(0.4122214708*r.r+0.5363325363*r.g+0.0514459929*r.b,0.),1./3.),m=pow(max(0.2119034982*r.r+0.6806995451*r.g+0.1073969566*r.b,0.),1./3.),s=pow(max(0.0883024619*r.r+0.2817188376*r.g+0.6299787005*r.b,0.),1./3.);
        return vec3(0.2104542553*l+0.7936177850*m-0.0040720468*s,1.9779984951*l-2.4285922050*m+0.4505937099*s,0.0259040371*l+0.7827717662*m-0.8086757660*s);}
      vec3 toRgb(vec3 L){float l_=L.x+0.3963377774*L.y+0.2158037573*L.z,m_=L.x-0.1055613458*L.y-0.0638541728*L.z,s_=L.x-0.0894841775*L.y-1.2914855480*L.z;
        float l=l_*l_*l_,m=m_*m_*m_,s=s_*s_*s_;
        return clamp(vec3(gam(4.0767416621*l-3.3077115913*m+0.2309699292*s),gam(-1.2684380046*l+2.6097574011*m-0.3413193965*s),gam(-0.0041960863*l-0.7034186147*m+1.7076147010*s)),0.,1.);}
      vec4 par(float i){vec4 r=vec4(0.);for(int k=0;k<16;k++){if(float(k)==i)r=uP[k];}return r;}
      vec3 parQ(float i){vec3 r=vec3(0.);for(int k=0;k<16;k++){if(float(k)==i)r=uQ[k];}return r;}
      vec3 appP(vec4 p,vec3 q,vec3 L);
      vec3 app(float i,vec3 L){return appP(par(i),parQ(i),L);}
      vec3 appP(vec4 p,vec3 q,vec3 L){if(p.x<0.5||p.x>2.5)return L;if(p.x<1.5){float C=length(L.yz),rel=min(2.5,C/q.y),C2=p.z*pow(rel,0.7),dv=atan(L.z,L.y)-q.x;dv=atan(sin(dv),cos(dv));dv=clamp(dv*q.z*0.5*min(1.,rel),-0.26,0.26);float h=p.w+dv;return vec3(L.x+p.y,C2*cos(h),C2*sin(h));}return vec3(L.x+p.y,p.zw+${TINT.toFixed(3)}*(L.yz-q.xy));}
      // Gruppe wie am Artwork: Normalfarbe + Veränderung zum Shiny (gleiches Einzelbild des Shiny-Modells) → (i1,i2,d1,d2)
      vec4 grp(vec3 n,vec3 s,bool hs,float only){float i1=0.,i2=0.,d1=1e9,d2=1e9,s1=-9.;   // i2/d2 = nächste Gruppe einer ANDEREN Fläche
        float Cn=length(n.yz),Cs=length(s.yz),wn=min(1.,Cn/.05),ws=min(1.,Cs/.05),hn=atan(n.z,n.y),hz=atan(s.z,s.y),rr0=Cn>.03?min(1.5,Cs/Cn):(Cs>.04?1.5:0.),lr=min(1.5,s.x/max(.05,n.x));
        vec4 f1=vec4(wn*cos(hn),wn*sin(hn),.8*ws*cos(hz),.8*ws*sin(hz)),f2=vec4(.7*rr0,.6*lr,.9*(1.-wn)*n.x,0.);
        for(int k=0;k<16;k++){if(float(k)>=uN)break;if(only>=0.&&uSf[k]!=only)continue;vec3 a=n-uM[k],x=(s-n)-(uS[k]-uM[k]);
          float d=uFeat>.5?dot(f1-uF1[k],f1-uF1[k])+dot(f2-uF2[k],f2-uF2[k]):(hs?uWL*a.x*a.x+a.y*a.y+a.z*a.z+uWL*x.x*x.x+x.y*x.y+x.z*x.z:2.*(.55*a.x*a.x+a.y*a.y+a.z*a.z));
          d*=uK[k];float sk=uSf[k];if(d<d1){if(sk!=s1){d2=d1;i2=i1;}d1=d;i1=float(k);s1=sk;}else if(sk!=s1&&d<d2){d2=d;i2=float(k);}}
        return vec4(i1,i2,d1,d2);}
      float sfOf(float i){float r=-1.;for(int k=0;k<16;k++){if(float(k)==i)r=uSf[k];}return r;}
      // Fläche eines Nachbar-Pixels (−1 = durchsichtig)
      float grpAt(vec2 p){vec4 c=texture2D(uImg,p);if(c.a<0.004)return -1.;vec3 n=toLab(c.rgb);vec4 sh=texture2D(uSh,p);bool hs=uHasSh>.5&&sh.a>.1;float i=grp(n,hs?toLab(sh.rgb):n,hs,-1.).x;return sfOf(i);}
      // Flächen-Karte (v646) – gleiche Rechnung wie mkPaint in cs.js. uMkX = (an, Verlauf von, Verlauf nach), uMkR = Lage der Karte im Bild
      float mkAt(vec2 p){vec2 q=(p-uMkR.xy)/uMkR.zw;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 0.;return floor(texture2D(uMk,q).r*255.+.5);}
      float mkL(float v){return mod(v,16.);}
      float mkF(float l){return uMkX.y>.5&&(l>7.5||l==uMkX.z)?uMkX.y:l;}
      float mkW(float l){return l>7.5?(l-7.)/8.:(l==uMkX.z?1.:0.);}
      vec3 mkRec(float l,vec3 c,float w){vec3 L=toLab(c);if(w>0.&&w<1.)return toRgb(mix(app(uMkX.y-1.,L),app(uMkX.z-1.,L),w));vec4 p=par(l-1.);if(p.x<.5||p.x>2.5)return c;return toRgb(app(l-1.,L));}
      vec3 mkCol(float v,vec3 c){float l=mkL(v),A=mkF(l),wA=-1.;
        if(uMkX.y>.5&&A==uMkX.y){float a=0.,n=0.;for(int j=0;j<5;j++)for(int i=0;i<5;i++){float e=mkL(mkAt(uv+vec2(float(i)-2.,float(j)-2.)*uPx));if(e>.5&&mkF(e)==A){a+=mkW(e);n+=1.;}}wA=a/n;l=wA>=1.?uMkX.z:uMkX.y;}
        if(v<128.)return mkRec(l,c,wA);
        float fa[25],wg[25];for(int k=0;k<25;k++){float fk=float(k),dy=floor(fk/5.),dx=fk-dy*5.-2.;dy-=2.;vec2 p=uv+vec2(dx,dy)*uPx;float m=mkL(mkAt(p));bool ok=m>.5&&texture2D(uImg,p).a>.03;fa[k]=ok?mkF(m):0.;wg[k]=exp(-(dx*dx+dy*dy)/2.5);}
        float B=0.,bw=0.,wa=0.;for(int f=1;f<9;f++){float ff=float(f),s=0.;for(int k=0;k<25;k++){if(fa[k]==ff)s+=wg[k];}if(ff==A)wa=s;else if(s>bw){bw=s;B=ff;}}
        if(B<.5)return mkRec(l,c,wA);
        vec3 sa=vec3(0.),sb=vec3(0.);float na=0.,nb=0.,lB=0.,dB=99.;
        for(int j=0;j<7;j++)for(int i=0;i<7;i++){vec2 o=vec2(float(i)-3.,float(j)-3.),p=uv+o*uPx;float e=mkAt(p),m=mkL(e),f=mkF(m);if(m<.5||(f!=A&&f!=B))continue;vec4 x=texture2D(uImg,p);if(x.a<.9)continue;
          float r=dot(o,o);if(f==B&&r<dB){dB=r;lB=m;}if(mod(floor(e/64.),2.)>.5){if(f==A){sa+=x.rgb;na+=1.;}else{sb+=x.rgb;nb+=1.;}}}
        if(lB<.5)return mkRec(l,c,wA);
        vec3 a=na>0.?sa/na:c,b=nb>0.?sb/nb:c;
        if(nb<.5||na<.5){float da=-1.,db=-1.;vec3 a0=a,b0=b;
          if(nb<.5){for(int j=0;j<7;j++)for(int i=0;i<7;i++){vec2 p=uv+vec2(float(i)-3.,float(j)-3.)*uPx;float m=mkL(mkAt(p));if(m<.5||mkF(m)!=B)continue;vec4 x=texture2D(uImg,p);if(x.a<.9)continue;float z=dot(x.rgb-a0,x.rgb-a0);if(z>db){db=z;b=x.rgb;}}}
          b0=b;if(na<.5){for(int j=0;j<7;j++)for(int i=0;i<7;i++){vec2 p=uv+vec2(float(i)-3.,float(j)-3.)*uPx;float m=mkL(mkAt(p));if(m<.5||mkF(m)!=A)continue;vec4 x=texture2D(uImg,p);if(x.a<.9)continue;float z=dot(x.rgb-b0,x.rgb-b0);if(z>da){da=z;a=x.rgb;}}}}
        vec3 ab=b-a;float q2=dot(ab,ab),t0=q2>1e-6?dot(c-a,ab)/q2:0.,t=clamp((t0-.06)/.88,0.,1.),k=smoothstep(.06,.18,.3*q2+4.*dot(ab-dot(ab,vec3(1./3.)),ab-dot(ab,vec3(1./3.))));vec3 rs=c-a-ab*t0;k*=1.-clamp((dot(rs,rs)/max(q2,1e-6)-.03)/.12,0.,1.);t=mix(bw/(wa+bw),t,k);if(t<=0.)return mkRec(l,c,wA);
        vec3 e=c-a-ab*t;return mix(mkRec(l,clamp(a+e,0.,1.),wA),mkRec(uMkX.y>.5&&lB>7.5?(lB>10.5?uMkX.z:uMkX.y):lB,clamp(b+e,0.,1.),uMkX.y>.5&&lB>7.5?mkW(lB):-1.),t);}
      void main(){vec4 c=texture2D(uImg,uv);if(c.a<0.004){gl_FragColor=vec4(0.);return;}
        // 👁 angetippte Augen (v556): Maske dieses Einzelbilds (kleiner Ausschnitt uEyR) → exakt original
        // 🪄 abgetrennte Stellen (v557): Maskenwert 1…8 → Umrechnung dieser Stelle (uRP/uRQ) statt der Gruppe
        if(uEyOn>.5){vec2 q=(uv-uEyR.xy)/uEyR.zw;if(q.x>=0.&&q.y>=0.&&q.x<=1.&&q.y<=1.){float mv=floor(texture2D(uEye,q).r*255.+.5);if(mv>254.){gl_FragColor=vec4(c.rgb*c.a,c.a);return;}
          if(mv>.5){vec4 rp=vec4(0.);vec3 rq=vec3(0.);for(int k=0;k<8;k++){if(float(k+1)==mv){rp=uRP[k];rq=uRQ[k];}}
            if(rp.x>3.5){if(rp.x<4.5)gl_FragColor=vec4(.9,.9,.9,.9);else if(rp.x<5.5)gl_FragColor=vec4(0.);else gl_FragColor=vec4(.85,.27,.27,.85);return;}
            if(rp.x>2.5||rp.x<.5){gl_FragColor=vec4(c.rgb*c.a,c.a);return;}gl_FragColor=vec4(toRgb(appP(rp,rq,toLab(c.rgb)))*c.a,c.a);return;}}}
        if(uMkX.x>.5){float v=mkAt(uv),l=mkL(v);if(l>.5){float md=par((uMkX.y>.5&&l>7.5?(l>10.5?uMkX.z:uMkX.y):l)-1.).x;
          if(md>3.5){if(md<4.5)gl_FragColor=vec4(.9,.9,.9,.9);else if(md<5.5)gl_FragColor=vec4(0.);else gl_FragColor=vec4(.85,.27,.27,.85);return;}
          gl_FragColor=vec4(mkCol(v,c.rgb)*c.a,c.a);return;}}
        vec3 n=toLab(c.rgb);vec4 sh=texture2D(uSh,uv);bool hs=uHasSh>.5&&sh.a>.1;vec3 s=hs?toLab(sh.rgb):n;
        vec4 r=grp(n,s,hs,-1.);float i1=r.x,i2=r.y,d1=r.z,d2=r.w;
        // Sprenkel glätten (v555, Sen-Long: cremefarbene Stellen liegen zwischen blassem Grün und Weiß, Pixel kippten nesterweise → gelbe Punkte).
        // Nur unsichere Pixel (nächste Gruppe einer ANDEREN Fläche nicht viel weiter weg als die eigene, d1 > 0,15·d2) fragen 16 Nachbarn in 3 und 6 Pixel
        // Abstand; liegen ≥ 70 % davon in einer anderen Fläche, übernimmt der Pixel deren nächste Gruppe. Klare Details (Pupillen) und Kanten (≈ 50 %) bleiben.
        // Lichtkante (v557, Knogga 3D: helles Randlicht am Umriss von Armen/Beinen landete in der Schädel-Fläche → farbiger Saum). Nur nahe am
        // durchsichtigen Rand (≤ 3 Pixel): liegt der Pixel in einem dünnen Streifen (auf einer Achse 2–3 Pixel beidseits nicht seine Fläche, auf einer
        // Seite eine andere Fläche B, sonst Rand) und ist er heller als B dort (Randlicht hellt auf), übernimmt er B. Dicke Teile (Krallen) und
        // Details im Inneren (Pupillen) bleiben, dünne Teile, die frei abstehen (Schnurrhaare: beidseits durchsichtig), auch. Randlicht ist fast reines
        // Weiß wie kleine Krallen am Rand (Hundemon) oder Flügelkanten (Glurak) → nicht unterscheidbar, deshalb eigener Schalter, Standard aus.
        bool edg=false;if(uEdg>.5){bool nt=false;for(int q=0;q<16;q++){float an=float(q)*.785398,rd=q>=8?4.:2.;if(texture2D(uImg,uv+vec2(cos(an),sin(an))*rd*uPx).a<0.004)nt=true;}
          if(nt){float me=sfOf(i1);for(int ax=0;ax<4;ax++){if(edg)break;float an=float(ax)*.785398;vec2 dv=vec2(cos(an),sin(an))*uPx;
            for(int rr=2;rr<=4;rr++){if(edg)break;vec2 pa=uv+dv*float(rr),pb=uv-dv*float(rr);float sa=grpAt(pa),sb=grpAt(pb);if(sa==me||sb==me)continue;
              float B=sa>=0.&&sb>=0.?(sa==sb?sa:-2.):max(sa,sb);if(B<0.)continue;vec2 pB=sa==B?pa:pb;float LB=toLab(texture2D(uImg,pB).rgb).x;
              if(n.x>LB+.03){vec4 r2=grp(n,s,hs,B);i1=r2.x;i2=r2.x;d2=d1;edg=true;}}}}}
        if(!edg&&uDen>.5&&d1>.15*d2){float me=sfOf(i1),a[16];for(int q=0;q<16;q++){float an=float(q)*.785398+(q>=8?.3927:0.),rd=q>=8?6.:3.;a[q]=grpAt(uv+vec2(cos(an),sin(an))*rd*uPx);}
          float best=-1.,bc=0.,val=0.;
          for(int q=0;q<16;q++){if(a[q]<0.)continue;val+=1.;float cq=0.;for(int j=0;j<16;j++){if(a[j]==a[q])cq+=1.;}if(cq>bc){bc=cq;best=a[q];}}
          if(val>=12.&&bc>=.7*val&&best!=me){vec4 r2=best==sfOf(i2)?vec4(i2,0.,d2,0.):grp(n,s,hs,best);if(d1>.04*r2.z){i1=r2.x;i2=r2.x;d2=d1;}}}
        float rr=d1/max(d2,1e-9),w2=uSoft>.5&&rr>.55?(rr-.55)/.45*.5:0.;
        vec4 p1=par(i1);
        if(p1.x>3.5){if(p1.x<4.5)gl_FragColor=vec4(.9,.9,.9,.9);else if(p1.x<5.5)gl_FragColor=vec4(0.);else gl_FragColor=vec4(.85,.27,.27,.85);return;}
        if(p1.x>2.5){gl_FragColor=vec4(c.rgb*c.a,c.a);return;}
        vec3 L=n,A=app(i1,L),p2=par(i2).x>2.5&&par(i2).x<3.5?L:app(i2,L),Z=i2==i1?A:p2;
        gl_FragColor=vec4(toRgb(mix(A,Z,w2))*c.a,c.a);}`;
    function init(){if(ok!==null)return ok;ok=false;try{c=document.createElement('canvas');g=c.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false});if(!g)return false;
      const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(o));return o;};
      const pg=g.createProgram();g.attachShader(pg,sh(g.VERTEX_SHADER,VS));g.attachShader(pg,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(pg);if(!g.getProgramParameter(pg,g.LINK_STATUS))throw new Error('link');g.useProgram(pg);
      const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);const ap=g.getAttribLocation(pg,'p');g.enableVertexAttribArray(ap);g.vertexAttribPointer(ap,2,g.FLOAT,false,0,0);
      ['uImg','uSh','uHasSh','uN','uWL','uM','uS','uK','uSoft','uFeat','uF1','uF2','uP','uQ','uDen','uPx','uSf','uEye','uEyR','uEyOn','uRP','uRQ','uEdg','uMk','uMkR','uMkX'].forEach(k=>loc[k]=g.getUniformLocation(pg,k));
      const mk=()=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER].forEach(p=>g.texParameteri(g.TEXTURE_2D,p,g.NEAREST));
        g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);return t;};
      g.activeTexture(g.TEXTURE3);tMk=mk();g.uniform1i(loc.uMk,3);g.activeTexture(g.TEXTURE2);tEye=mk();g.activeTexture(g.TEXTURE1);tSh=mk();g.activeTexture(g.TEXTURE0);tImg=mk();g.uniform1i(loc.uImg,0);g.uniform1i(loc.uSh,1);g.uniform1i(loc.uEye,2);
      g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);ok=true;}catch(e){console.warn('WebGL',e);ok=false;}return ok;}
    function render(src,shs,ver,par,em,mq){if(!init())return null;
      const md=mq&&mq.fr[mq.k];if(md&&upMk!==md){g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,tMk);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texImage2D(g.TEXTURE_2D,0,g.LUMINANCE,mq.w,mq.h,0,g.LUMINANCE,g.UNSIGNED_BYTE,md);g.pixelStorei(g.UNPACK_ALIGNMENT,4);g.activeTexture(g.TEXTURE0);upMk=md;}
      if(em&&upEye!==em){g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,tEye);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texImage2D(g.TEXTURE_2D,0,g.LUMINANCE,em.w,em.h,0,g.LUMINANCE,g.UNSIGNED_BYTE,em.d);g.pixelStorei(g.UNPACK_ALIGNMENT,4);g.activeTexture(g.TEXTURE0);upEye=em;}
      if(c.width!==src.width||c.height!==src.height){c.width=src.width;c.height=src.height;g.viewport(0,0,c.width,c.height);upSrc=null;}
      if(upSrc!==src||upVer!==ver){g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,tSh);if(shs)g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,shs);
        g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,tImg);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);upSrc=src;upVer=ver;}
      g.uniform1f(loc.uHasSh,shs?1:0);g.uniform1f(loc.uN,par.N);g.uniform1f(loc.uWL,par.wL);g.uniform3fv(loc.uM,par.M);g.uniform3fv(loc.uS,par.S);
      g.uniform1fv(loc.uK,par.K);g.uniform1f(loc.uFeat,par.feat?1:0);g.uniform4fv(loc.uF1,par.F1);g.uniform4fv(loc.uF2,par.F2);g.uniform1f(loc.uSoft,0);g.uniform4fv(loc.uP,par.P);g.uniform3fv(loc.uQ,par.Q);g.uniform1f(loc.uDen,par.dn?1:0);g.uniform1f(loc.uEdg,par.ek?1:0);if(par.Sf)g.uniform1fv(loc.uSf,par.Sf);g.uniform1f(loc.uEyOn,em?1:0);if(par.RP){g.uniform4fv(loc.uRP,par.RP);g.uniform3fv(loc.uRQ,par.RQ);}if(em)g.uniform4f(loc.uEyR,em.x/c.width,em.y/c.height,em.w/c.width,em.h/c.height);g.uniform2f(loc.uPx,1/c.width,1/c.height);g.uniform3f(loc.uMkX,md?1:0,md&&mq.mix?mq.mix[0]:0,md&&mq.mix?mq.mix[1]:0);if(md)g.uniform4f(loc.uMkR,mq.x/c.width,mq.y/c.height,mq.w/c.width,mq.h/c.height);g.drawArrays(g.TRIANGLE_STRIP,0,4);return c;}
    return{ok:init,render};})();
  // Karte zum aktuellen Einzelbild des Live-Modells (nur wenn die Gruppen dazu gehören)
  const mkLive=(L,par)=>par&&par.mk&&L.mk&&L.n.k>=0?{fr:L.mk.fr,k:L.n.k,w:L.mk.w,h:L.mk.h,mix:L.mk.mix,x:L.mk.x-L.rc.x,y:L.mk.y-L.rc.y}:null;
  const mkGi=(L,px,py)=>{const q=L.mk,x=px+L.rc.x-q.x,y=py+L.rc.y-q.y;if(x<0||y<0||x>=q.w||y>=q.h)return-1;const l=q.fr[L.n.k][y*q.w+x]&15;return(q.mix&&l>7?q.mix[l>10?1:0]:l)-1;};
  function liveProt(pr,ps){const F=ps.F,Gq=ps.g;const key=JSON.stringify(F.map(f=>f.gi))+Gq.length+(Gq[0]?Gq[0].m[0]:0);if(pr.protKey===key)return pr.prot;
    const sf=new Int16Array(Gq.length);F.forEach((f,fi)=>f.gi.forEach(i=>sf[i]=fi));const tot=new Float64Array(F.length),dc=new Float64Array(F.length),o=Object.assign({},popts('3d',pr),{protect:true,F});
    pr.n.frames.forEach((f,i)=>{const res=process(f.img,pr.pair?pr.s.frames[i].img:null,ps,null,o);for(let j=0;j<res.G.length;j++){const gg=res.G[j];if(gg<0)continue;tot[sf[gg]]++;if(res.det[j])dc[sf[gg]]++;}});
    pr.prot=new Set();F.forEach((f,fi)=>{if(tot[fi]&&dc[fi]>=tot[fi]*0.5)pr.prot.add(fi);});pr.protKey=key;return pr.prot;}
  function liveParams(pr,v,maskSurf){const F=(v&&v.F)||P.F,Gq=(v&&v.g)||CG(),Pp=new Float32Array(64),Q=new Float32Array(48),prot=S.prot!==false?liveProt(pr,{g:Gq,F}):new Set();
    F.forEach((f,fi)=>f.gi.forEach(i=>{if(i>=16)return;
      if(maskSurf!=null){Pp[i*4]=fi===maskSurf?(prot.has(fi)?6:4):5;return;}
      if(prot.has(fi)){Pp[i*4]=3;return;}const x=xform(f,v.t[fi]);if(!x)return;
      if(x.k==='c'){Pp[i*4]=1;Pp[i*4+1]=x.dL;Pp[i*4+2]=x.TC;Pp[i*4+3]=x.Th;Q[i*3]=x.Sh;Q[i*3+1]=x.SC;Q[i*3+2]=x.hk;}else{Pp[i*4]=2;Pp[i*4+1]=x.d[0];Pp[i*4+2]=x.t[0];Pp[i*4+3]=x.t[1];Q[i*3]=x.m[0];Q[i*3+1]=x.m[1];Q[i*3+2]=0.;}}));
    const M=new Float32Array(48),Sg=new Float32Array(48);Gq.slice(0,16).forEach((gg,i)=>{for(let q=0;q<3;q++){M[i*3+q]=gg.m[q];Sg[i*3+q]=(gg.s||gg.m)[q];}});
    const K=new Float32Array(16).fill(1);Gq.slice(0,16).forEach((gg,i)=>{if(gg.sp)K[i]=1.6;if(gg.r3)K[i]=1e9;});   // abgetrennte 3D-Stelle: nie per Farbe zugeordnet, nur über die Maske
    const RP=new Float32Array(32),RQ=new Float32Array(24),rg=[];Gq.forEach((gg,i)=>{if(!gg.r3||rg.length>=8)return;const k=rg.length,fi=F.findIndex(f=>f.gi.includes(i));rg.push(Object.assign({},gg.r3,{v:k+1}));if(fi<0)return;
      if(maskSurf!=null){RP[k*4]=fi===maskSurf?4:5;return;}if(prot.has(fi)){RP[k*4]=3;return;}const x=xform(F[fi],v.t[fi]);if(!x)return;
      if(x.k==='c'){RP[k*4]=1;RP[k*4+1]=x.dL;RP[k*4+2]=x.TC;RP[k*4+3]=x.Th;RQ[k*3]=x.Sh;RQ[k*3+1]=x.SC;RQ[k*3+2]=x.hk;}else{RP[k*4]=2;RP[k*4+1]=x.d[0];RP[k*4+2]=x.t[0];RP[k*4+3]=x.t[1];RQ[k*3]=x.m[0];RQ[k*3+1]=x.m[1];}});
    const F1=new Float32Array(64),F2=new Float32Array(64),feat=!!(Gq[0]&&Gq[0].f);if(feat)Gq.slice(0,16).forEach((gg,i)=>{for(let q=0;q<4;q++)F1[i*4+q]=gg.f[q];for(let q=0;q<3;q++)F2[i*4+q]=gg.f[4+q];});
    const Sf=new Float32Array(16).fill(-1);F.forEach((f,fi)=>f.gi.forEach(i=>{if(i<16)Sf[i]=fi;}));
    return{P:Pp,Q,M,S:Sg,K,F1,F2,feat,N:Math.min(16,Gq.length),wL:0.3,dn:v&&v.dn?1:0,ek:v&&v.ek?1:0,mk:mkOn(Gq),Sf,ey:v&&v.ey&&v.ey.length?v.ey:null,rg:rg.length?rg:null,RP,RQ};}

  /* ---------- Bilder je Rolle (Original / Shiny / Variante) ---------- */
  const rendered=new Map();   // Schlüssel → {W,H,bx,by,bw,bh,frames:[ImageData],delays,px}
  const rkey=(id,src,role,v)=>id+'|'+src+'|'+role+'|'+(v?JSON.stringify(TT(v,src))+JSON.stringify(FF(v,src).map(f=>f.gi))+GG(v,src).length+(GG(v,src)[0]?GG(v,src)[0].m[0]:0)+(GG(v,src)[0]&&GG(v,src)[0].mk?'m'+GG(v,src)[0].mk:'')+(S.prot!==false)+JSON.stringify(EY(v,src)||0)+(own(v,src)&&P.S&&P.S[src]&&P.S[src].dn?'d':'')+(own(v,src)&&P.S&&P.S[src]&&P.S[src].ek?'e':''):'');
  const popts=(src,pr)=>({soft:src==='art',protect:S.prot!==false,quant:src!=='art',wL:src==='art'?0.55:0.3,px:pr.px});
  // Rezept je Quelle: verknüpft = alle nutzen v.t (Artwork); getrennt = Pixel/3D haben eigene Kopien
  // Jede Quelle hat bei „getrennt“ ihre EIGENEN Farbgruppen (erkannt am eigenen Bild + eigenem Shiny) und eigene Flächen
  const own=(v,src)=>v&&v.sep&&src!=='art';
  function FF(v,src){if(!own(v,src))return P.Fa;return P.S&&P.S[src]?P.S[src].F:[];}
  function GG(v,src){if(!own(v,src))return P.g;return P.S&&P.S[src]?P.S[src].g:[];}
  const EY=(v,src)=>src==='art'?P.ey:own(v,src)&&P.S&&P.S[src]?P.S[src].ey:null;
  const PS=(v,src)=>({g:GG(v,src),F:FF(v,src),ey:EY(v,src)}),CG=()=>GG(V(),srcOf(P.id));
  function detectArt(art,id){if(art.miss)throw new Error('shiny');const a0=art.n.frames[0].img;if(a0.lm)return mkGroups([[a0,art.pair?art.s.frames[0].img:null]],a0.lm.q);const g=clustersF([[art.n.frames[0].img,art.pair?art.s.frames[0].img:null]],16,id*7919+1+(PSEED[+id]||0));return{g,F:surfacesF(g,1,id,'art')};}
  async function ensureSrc(src,force,Q){Q=Q||P;Q.S=Q.S||{};if(Q.S[src]&&!force)return Q.S[src];const pr=await getPair(Q.id,src);if(pr.miss)throw new Error('shiny');const fr=pr.n.frames,st=Math.max(1,Math.ceil(fr.length/24)),pairs=[];
    for(let i=0;i<fr.length;i+=st)pairs.push([fr[i].img,pr.pair?pr.s.frames[i].img:null]);   // ALLE Bewegungsphasen (bis 24 Bilder) zusammen auswerten
    const pp=isPx(src)&&['a','bw'].includes(pxO(Q.id,src)[0])&&PXPAL[Q.id],fx=fr[0].img.lm?mkGroups(pairs,fr[0].img.lm.q):pp?palGroups(pairs,pp):null;
    const g=fx?fx.g:clustersF(pairs,16,Q.id*7919+(isPx(src)?3:5)),F=fx?fx.F:surfacesF(g,isPx(src)?0:src==='3d'?2:1,Q.id,isPx(src)?(['a','bw'].includes(pxO(Q.id,src)[0])?'px':null):src==='3d'?'3d':'art');
    const ey=Q.S[src]&&Q.S[src].ey,ek=Q.S[src]&&Q.S[src].ek;Q.S[src]={g,F:surfInfo(g,F),FA:F.map(x=>x.slice()),ey,dn:src==='3d'?1:undefined,ek};return Q.S[src];}   // Augen bleiben beim Neu-Erkennen
  // Rezept von einer Flächen-Einteilung auf eine andere übertragen (jede neue Fläche übernimmt die Farbe der alten Fläche ihrer ersten Stufe)
  function mapT(oldF,t,newF){return newF.map(f=>{const o=oldF.findIndex(x=>x.gi.includes(f.gi[0]));const x=o<0?null:xform(oldF[o],t[o]);return x?applyX(x,f.m):null;});}
  function TT(v,src){if(!own(v,src))return v.t;v.ts=v.ts||{};if(!v.ts[src])v.ts[src]=[];return v.ts[src];}   // Pixel/3D starten im Original
  function LK(v,src){if(!v.sep||src==='art')return v.lock;v.locks=v.locks||{};if(!v.locks[src])v.locks[src]=[];return v.locks[src];}
  const ED=()=>({t:TT(V(),srcOf(P.id)),lock:LK(V(),srcOf(P.id)),F:P.F});
  // render merkt sich P beim Aufruf (Q): während es wartet, kann anderer Code P kurz auf eine Form umstellen (withP bei Karten/Stationen).
  // Vorher lasen die späteren Bilder einer Animation dann die Flächen der Form → einzelne Frames im Original (Nutzer-Video v534).
  async function render(id,src,role,v){const Q=P,at=fn=>{const k=P;P=Q;try{return fn();}finally{P=k;}};
    if(role==='custom'&&own(v,src))await ensureSrc(src,false,Q);const k=at(()=>rkey(id,src,role,v));if(rendered.has(k))return rendered.get(k);
    const pr=await getPair(id,src),m=role==='shiny'?pr.s:pr.n;if(!m)throw new Error('fehlt');
    if(pr.live){if(role==='shiny'&&!pr.live.s)throw new Error('fehlt');const n=pr.n,out={live:pr.live,pr,role,v,W:pr.live.rc.w,H:pr.live.rc.h,bx:n.bx/pr.sc,by:n.by/pr.sc,bw:n.bw/pr.sc,bh:n.bh/pr.sc,px:false,frames:[null],delays:[1e9]};
      if(role==='custom')out.par=at(()=>liveParams(pr,{t:TT(v,src),F:FF(v,src),g:GG(v,src),dn:own(v,src)&&P.S&&P.S[src]&&P.S[src].dn,ek:own(v,src)&&P.S&&P.S[src]&&P.S[src].ek,ey:EY(v,src)}));if(!pr.miss)rendered.set(k,out);return out;}
    const out={W:m.W,H:m.H,bx:m.bx,by:m.by,bw:m.bw,bh:m.bh,rad:m.rad,px:pr.px,delays:m.frames.map(x=>x.delay),frames:[]};
    if(role!=='custom')out.frames=m.frames.map(f=>f.img);
    else{const[o,ps,rc]=at(()=>[Object.assign(popts(src,pr),{F:FF(v,src)}),PS(v,src),{t:TT(v,src),F:FF(v,src)}]);
      for(let i=0;i<m.frames.length;i++){out.frames.push(at(()=>process(m.frames[i].img,pr.pair?pr.s.frames[i].img:null,ps,rc,o)).out);if(i%6===5)await HBW.sleep(0);}
      const cs=[...rendered.keys()].filter(x=>x.includes('|custom|'));while(cs.length>=10)rendered.delete(cs.shift());}   // Speicher am iPhone schonen
    // Kleine Bilder (Artwork, Pixel) als eigene Zeichenflächen ablegen: Safari zeigt beim Umweg über eine gemeinsame
    // Hilfsfläche (putImageData → drawImage) manchmal ein altes Bild an – daher kam das falsche „Original“ in der Übersicht.
    if(out.W*out.H*out.frames.length<12e6)out.frames=out.frames.map(im=>{if(!(im instanceof ImageData))return im;const c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').putImageData(im,0,0);return c;});
    if(!pr.miss)rendered.set(k,out);return out;}   // ohne Shiny nicht merken – nächstes Mal richtig

  /* ---------- Bühne ---------- */
  T.layer.innerHTML=`<div class="cs-title hbw-t"><span class="n"></span><span class="s"></span></div>
    <div class="cs-main"><canvas class="cs-cv"></canvas><canvas class="cs-hl"></canvas><div class="cs-spark"></div><div class="cs-q hbw-t">?</div></div>
    <div class="cs-lab hbw-t"></div><div class="cs-grid"></div><div class="cs-hint">Antippen = Fläche wählen · gedrückt halten = Original</div>`;
  const q=s=>T.layer.querySelector(s),ttl=q('.cs-title'),main=q('.cs-main'),cv=q('.cs-cv'),hl=q('.cs-hl'),spark=q('.cs-spark'),qm=q('.cs-q'),labEl=q('.cs-lab'),grid=q('.cs-grid'),hint=q('.cs-hint');
  const ctx=cv.getContext('2d');
  // Abspieler: jede Fläche zeigt ein „Bild“ (r) – animierte laufen in einer gemeinsamen Schleife
  const slots=new Set();
  function slot(c){return{c,x:c.getContext('2d'),r:null,fi:0,t:0,block:1,black:false,alpha:1};}
  const MAIN=slot(cv);slots.add(MAIN);
  function draw(s){const c=s.c,x=s.x,r=s.r;x.clearRect(0,0,c.width,c.height);if(!r)return;
    let sc=Math.min(c.width*0.9/r.bw,c.height*0.9/r.bh);
    if(s.circ&&r.px&&r.rad&&r.frames.length===1)sc=Math.min(sc,c.width*0.5/r.rad);   // Pixel-Sprites im Kreis: nach der weitesten Stelle einpassen, nicht nach dem Rechteck (Standbilder füllen es sonst bis in die Ecken)
    const w=r.bw*sc,h=r.bh*sc,dx=(c.width-w)/2,dy=(c.height-h)/2;
    let src;
    if(r.live){const L=r.live;if(L.n.k<0)return;src=r.role==='shiny'?L.s.front:L.n.front;
      if(r.role==='custom'){src=GL.render(L.n.front,L.s&&L.s.k===L.n.k?L.s.front:null,L.n.ver,r.par,eyeLive(L,r.par),mkLive(L,r.par));if(!src)return;}}
    else src=r.frames[s.fi%r.frames.length];
    if(src instanceof ImageData){const t=tmp3(src.width,src.height);t.x.putImageData(src,0,0);src=t.c;}
    if(s.black){const t=tmp(r.W,r.H);t.x.clearRect(0,0,r.W,r.H);t.x.drawImage(src,0,0);t.x.globalCompositeOperation='source-in';t.x.fillStyle='#0b0b0d';t.x.fillRect(0,0,r.W,r.H);t.x.globalCompositeOperation='source-over';src=t.c;}
    x.save();x.globalAlpha=s.alpha;
    if(s.block>1.01){const bw=Math.max(1,Math.round(r.bw/s.block*(sc>2?1:sc/2))),bh=Math.max(1,Math.round(bw*r.bh/r.bw)),t=tmp2(bw,bh);
      t.x.clearRect(0,0,bw,bh);t.x.imageSmoothingEnabled=true;t.x.drawImage(src,r.bx,r.by,r.bw,r.bh,0,0,bw,bh);x.imageSmoothingEnabled=false;x.drawImage(t.c,0,0,bw,bh,dx,dy,w,h);}
    else{x.imageSmoothingEnabled=!r.px&&sc<3;x.drawImage(src,r.bx,r.by,r.bw,r.bh,dx,dy,w,h);}
    x.restore();s.box={dx,dy,sc};}
  const T1={},T2={},T3={};function tmp3(w,h){if(!T3.c){T3.c=document.createElement('canvas');T3.x=T3.c.getContext('2d');}if(T3.c.width!==w||T3.c.height!==h){T3.c.width=w;T3.c.height=h;}return T3;}
  function tmp(w,h){if(!T1.c){T1.c=document.createElement('canvas');T1.x=T1.c.getContext('2d');}if(T1.c.width!==w||T1.c.height!==h){T1.c.width=w;T1.c.height=h;}return T1;}
  function tmp2(w,h){if(!T2.c){T2.c=document.createElement('canvas');T2.x=T2.c.getContext('2d');}if(T2.c.width<w||T2.c.height<h){T2.c.width=Math.max(w,T2.c.width);T2.c.height=Math.max(h,T2.c.height);}return T2;}
  let raf=0;(function loop(t){raf=requestAnimationFrame(loop);if(!T.active||CK.t!=null)return;liveTick(t);stageFrame(t);})(0);
  function stageFrame(t){
    slots.forEach(s=>{const r=s.r;if(!r)return;if(s.freeze){s.t=t;}else if(r.frames.length>1){if(!s.t)s.t=t;while(t-s.t>=r.delays[s.fi%r.delays.length]){s.t+=r.delays[s.fi%r.delays.length];s.fi++;s.dirty=true;}}
      if(s.dirty){draw(s);s.dirty=false;}});if(typeof jDraw==='function')jDraw();}
  function show(s,r){s.r=r;s.fi=0;s.t=0;s.dirty=true;}

  /* Layout */
  function layout(){const W=T.stage.clientWidth,H=T.stage.clientHeight,sh=T.fmt==='shorts',d=DP();
    const sz=sh?Math.min(W*0.86,H*0.48):Math.min(H*0.66,W*0.42);
    const cx=sh?W*0.46:W/2;Object.assign(main.style,{left:(cx-sz/2)+'px',top:(sh?H*0.47:H*0.48)-sz/2+'px',width:sz+'px',height:sz+'px'});
    [cv,hl].forEach(c=>{c.width=Math.round(sz*d);c.height=Math.round(sz*d);});
    labEl.dataset.fs=sh?W*0.085:H*0.075;labPos(cx,(sh?H*0.47:H*0.48)+sz*0.5+H*0.01);
    slots.forEach(s=>s.dirty=true);}
  T.onResize(()=>{layout();});
  // Reise-Zeichnung läuft in der Hauptschleife mit

  /* ---------- Ton (klein & eigen) ---------- */
  let AC=null,MG=null;
  function au(){if(VX.ac)return AC;   // Video-Export: Töne landen im Offline-Kontext
    try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback';}catch(e){}
    if(AC&&AC.__dead){AC=null;NB=null;if(BG){clearInterval(BG.iv);BG=null;}}   // vom Ton-Wächter verworfen (iOS-Unterbrechung) → frisch
    if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();MG=AC.createGain();MG.connect(AC.destination);}
    MG.gain.value=(S.vol??70)/100;if(AC.state!=='running')AC.resume();return AC;}
  T.view.addEventListener('pointerdown',()=>{if(S.sOn)au();},true);
  let BUS=null,NB=null;
  const out=()=>BUS||MG,N2=(n,s)=>440*Math.pow(2,(n-69+s)/12);
  function tone(t,f,d,{type='sine',vol=.15,to=null,at=.01,dest=null}={}){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(d,at+.02));o.connect(g);g.connect(dest||out());o.start(t);o.stop(t+d+.05);return o;}
  function noiseBuf(){if(!NB){NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}return NB;}
  // Rauschen durch Filter (Wusch, Plätschern, Spritzer); f0→f1 Filterfahrt, hold = Anteil der Dauer mit voller Lautstärke
  function nz(t,d,{vol=.1,f0=800,f1=null,q=1,type='bandpass',at=.03,hold=.5,dest=null}={}){const n=AC.createBufferSource();n.buffer=noiseBuf();n.loop=true;
    const fl=AC.createBiquadFilter();fl.type=type;fl.Q.value=q;fl.frequency.setValueAtTime(f0,t);if(f1)fl.frequency.exponentialRampToValueAtTime(f1,t+d);
    const g=AC.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+at);g.gain.setValueAtTime(vol,t+Math.max(at,d*hold));g.gain.exponentialRampToValueAtTime(.0001,t+d);
    n.connect(fl);fl.connect(g);g.connect(dest||out());n.start(t,Math.random()*1.5);n.stop(t+d+.05);}
  const bub=(t,f,v=.08)=>tone(t,f,.07+Math.random()*.05,{to:f*(1.8+Math.random()*.6),vol:v});          // Blubb (Ton steigt)
  const plop=(t,f,v=.12)=>tone(t,f*1.9,.16,{to:f,vol:v});                                               // Plopp (Ton fällt)
  const bell=(t,f,d=1,v=.07)=>{tone(t,f,d,{vol:v,at:.004});tone(t,f*2.76,d*.5,{vol:v*.35,at:.004});tone(t,f*5.4,d*.25,{vol:v*.15,at:.004});};
  const kick=(t,v=.35,dest)=>tone(t,140,.22,{to:45,vol:v,at:.004,dest});
  const sparkles=(t,d,n,v=.03)=>{for(let k=0;k<n;k++)tone(t+Math.random()*d,2200+Math.random()*3000,.05+Math.random()*.06,{vol:v,at:.003});};
  // Jedes Ereignis hat mehrere Klänge zur Auswahl. o.d = Dauer des Übergangs in Sekunden (damit der Ton genau so lang ist wie die Animation)
  const PENT=[0,2,4,7,9,12,14,16,19,21,24,26,28,31,33,36];
  const SND={
    reveal:{chip:['8-Bit',t=>{[0,4,7].forEach((s,k)=>tone(t+k*.06,659*Math.pow(2,s/12),.12,{type:'square',vol:.05}));}],
      whoosh:['Wusch + Glocke',t=>{nz(t,.35,{vol:.12,f0:300,f1:3500,q:1.2,hold:.2});bell(t+.28,880,1,.06);}],
      soft:['Weich',t=>{[0,7].forEach((s,k)=>{tone(t+k*.09,N2(72,s),.5,{vol:.09,at:.005});tone(t+k*.09,N2(84,s),.25,{vol:.03,at:.005});});}],
      drum:['Trommel',t=>{kick(t);nz(t,.12,{vol:.12,f0:6000,type:'highpass',at:.003,hold:.05});bell(t+.05,660,.7,.05);}],
      none:['– aus –',()=>{}]},
    shiny:{sparkle:['Funkeln',t=>{[0,7,12,16,19,24].forEach((s,k)=>tone(t+k*.055,1046*Math.pow(2,s/12),.35,{type:'triangle',vol:.08}));sparkles(t+.25,.4,10);}],
      chime:['Glockenspiel',t=>{[24,19,16,12,7].forEach((s,k)=>bell(t+k*.07,N2(72,s),1.1,.05));sparkles(t+.3,.6,8,.02);}],
      chip:['8-Bit',t=>{[0,4,7,12,16,19,24,28].forEach((s,k)=>tone(t+k*.035,N2(76,s),.06,{type:'square',vol:.04}));tone(t+.3,N2(100,0),.5,{type:'square',vol:.04});}],
      harp:['Harfe',t=>{[0,2,4,7,9,12,14,16,19,21,24].forEach((s,k)=>tone(t+k*.045,N2(72,s),.7,{type:'triangle',vol:.06,at:.004}));}],
      none:['– aus –',()=>{}]},
    custom:{magic:['Magie',t=>{tone(t,220,.6,{to:880,type:'sawtooth',vol:.04});[0,4,7,12].forEach((s,k)=>tone(t+.5+k*.07,784*Math.pow(2,s/12),.6,{type:'triangle',vol:.08}));}],
      riser:['Anlauf + Knall',t=>{nz(t,.55,{vol:.1,f0:400,f1:6000,q:2,hold:.95,at:.4});kick(t+.55,.4);[0,4,7,12].forEach(s=>tone(t+.55,N2(60,s),1.2,{type:'triangle',vol:.05}));sparkles(t+.6,.5,10);}],
      coin:['Münze',t=>{tone(t,N2(83,0),.08,{type:'square',vol:.06});tone(t+.08,N2(88,0),.4,{type:'square',vol:.06});[0,4,7].forEach((s,k)=>tone(t+.3+k*.05,N2(72,s),.5,{type:'triangle',vol:.06}));}],
      bell:['Glocken',t=>{[0,4,7,12].forEach((s,k)=>bell(t+k*.09,N2(72,s),1.4,.06));}],
      none:['– aus –',()=>{}]},
    pop:{pop:['Plopp',t=>{tone(t,300,.12,{to:700,vol:.2});}],bubble:['Blase',t=>{bub(t,400,.14);bub(t+.06,700,.08);}],
      click:['Klick',t=>{nz(t,.05,{vol:.15,f0:3000,type:'highpass',at:.002,hold:.1});tone(t,1200,.05,{vol:.06,at:.002});}],
      chip:['8-Bit',t=>{tone(t,N2(79,0),.05,{type:'square',vol:.05});tone(t+.05,N2(91,0),.1,{type:'square',vol:.05});}],
      none:['– aus –',()=>{}]},
    liquid:{blubb:['Blubbern',(t,o)=>{const m=o.m,f=o.f;for(let k=0;k<4;k++)plop(t+k*m/4,180-k*20,.09);   // zerfließen
        nz(t+m*.6,f+.2,{vol:.025,f0:400,f1:1800,type:'lowpass',hold:.8,at:.2});                               // Strömen
        const n=Math.round(f*16);for(let k=0;k<n;k++){const p=k/n;bub(t+m+p*f+Math.random()*.05,280+p*700+Math.random()*180,.06+.03*Math.random());}   // Blasen steigen mit nach oben
        plop(t+m+f*.97,520,.1);}],
      slime:['Schleim',(t,o)=>{const m=o.m,f=o.f,d=m+f,os=AC.createOscillator(),g=AC.createGain(),lf=AC.createOscillator(),lg=AC.createGain(),fl=AC.createBiquadFilter();
        os.type='sawtooth';fl.type='lowpass';fl.Q.value=6;fl.frequency.setValueAtTime(300,t);fl.frequency.exponentialRampToValueAtTime(900,t+d);
        os.frequency.setValueAtTime(140,t);os.frequency.exponentialRampToValueAtTime(70,t+m);os.frequency.exponentialRampToValueAtTime(260,t+d);
        lf.frequency.value=7;lg.gain.value=18;lf.connect(lg);lg.connect(os.frequency);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.06,t+.1);g.gain.setValueAtTime(.06,t+d*.85);g.gain.exponentialRampToValueAtTime(.0001,t+d);
        os.connect(fl);fl.connect(g);g.connect(out());os.start(t);lf.start(t);os.stop(t+d+.05);lf.stop(t+d+.05);
        nz(t,d,{vol:.03,f0:250,f1:700,q:4,hold:.85});for(let k=0;k<6;k++)plop(t+m+k*f/6+Math.random()*.1,150+k*30,.07);plop(t+d-.08,300,.12);}],
      water:['Wasser',(t,o)=>{const m=o.m,f=o.f,d=m+f;nz(t,d,{vol:.05,f0:700,f1:2500,q:.8,hold:.85,at:.25});nz(t,d,{vol:.02,f0:3000,f1:5000,type:'highpass',hold:.8,at:.3});
        for(let k=0;k<Math.round(d*9);k++)bub(t+Math.random()*d,800+Math.random()*1400,.03);nz(t+d-.12,.35,{vol:.12,f0:1500,f1:600,q:.7,at:.01,hold:.1});plop(t+d-.1,400,.08);}],
      magic:['Zauber',(t,o)=>{const m=o.m,f=o.f,d=m+f;tone(t,N2(60,0),m,{type:'triangle',vol:.05,to:N2(48,0)});
        tone(t+m,N2(55,0),f,{type:'triangle',vol:.05,to:N2(84,0),at:.3});tone(t+m,N2(62,0),f,{vol:.03,to:N2(91,0),at:.3});sparkles(t+m,f,Math.round(f*14),.025);
        [0,4,7,12].forEach((s,k)=>bell(t+d-.05+k*.05,N2(84,s),.9,.04));}],
      none:['– aus –',()=>{}]},
    fly:{whoosh:['Wusch',(t,o)=>{const d=o.d;nz(t,d,{vol:.09,f0:250,f1:2800,q:1.4,hold:.6,at:d*.4});tone(t+d-.05,600,.15,{to:300,vol:.06});}],
      glitter:['Glitzer',(t,o)=>{const d=o.d;sparkles(t,d,Math.round(d*22),.03);nz(t,d,{vol:.03,f0:5000,type:'highpass',hold:.7,at:d*.3});[0,4,7,12].forEach((s,k)=>tone(t+d-.1+k*.04,N2(84,s),.4,{type:'triangle',vol:.04}));}],
      chip:['8-Bit',(t,o)=>{const d=o.d,n=16;for(let k=0;k<n;k++)tone(t+k*d/n,N2(60,[0,4,7,12][k%4]+Math.floor(k/4)*5),d/n*.9,{type:'square',vol:.035});}],
      none:['– aus –',()=>{}]},
    // Farbkreise ploppen auf (nur wenn sie nicht per Liquid hineinfließen, also v. a. an der ersten Station). o.d = Dauer, o.n = Zahl der Kreise;
    // Kreis i erscheint wie in palDraw bei d·(0,25 + i·0,6/n), die Tonhöhe steigt von Kreis zu Kreis (Pentatonik)
    pal:{rise:['Aufsteigend',(t,o)=>{const d=o.d,n=o.n;tone(t,N2(55,0),d*.3,{to:N2(67,0),type:'triangle',vol:.04,at:.03});
        for(let i=0;i<n;i++)tone(t+d*(.27+i*.6/n),N2(67,PENT[i%PENT.length]),.32,{type:'triangle',vol:.07,at:.005});}],
      bubble:['Blasen',(t,o)=>{const d=o.d,n=o.n;for(let i=0;i<n;i++)bub(t+d*(.27+i*.6/n),330*Math.pow(1.13,i),.11);}],
      harp:['Harfe',(t,o)=>{const d=o.d,n=o.n;for(let i=0;i<n;i++)tone(t+d*(.27+i*.6/n),N2(72,PENT[i%PENT.length]),.8,{type:'triangle',vol:.06,at:.004});sparkles(t+d*.9,.3,5,.02);}],
      chip:['8-Bit',(t,o)=>{const d=o.d,n=o.n;for(let i=0;i<n;i++)tone(t+d*(.27+i*.6/n),N2(72,PENT[i%PENT.length]),.07,{type:'square',vol:.045});}],
      none:['– aus –',()=>{}]},
    finale:{chord:['Akkord',t=>{[523,659,784,1046].forEach((f,k)=>tone(t+k*.06,f,1.2,{type:'triangle',vol:.08}));}],
      fanfare:['Fanfare',t=>{[[0,.12],[0,.12],[0,.12],[7,.5]].reduce((a,[s,d])=>{tone(a,N2(67,s),d,{type:'sawtooth',vol:.035,at:.01});tone(a,N2(55,s),d,{type:'square',vol:.02});return a+d+.02;},t);[0,4,7,12].forEach(s=>tone(t+.95,N2(60,s),1.3,{type:'triangle',vol:.05}));}],
      glitter:['Glitzer',t=>{sparkles(t,1.2,26,.03);[0,4,7,12,16].forEach((s,k)=>bell(t+k*.08,N2(72,s),1.4,.045));}],
      bell:['Glocken',t=>{[0,7,12,16].forEach((s,k)=>bell(t+k*.12,N2(60,s),2,.07));}],
      none:['– aus –',()=>{}]}};
  const SEV=[['reveal','Original erscheint'],['shiny','Shiny erscheint'],['custom','Custom erscheint'],['pop','Pixel-Station / Variante'],['liquid','Übergang Liquid'],['fly','Übergang Pixelwolke'],['pal','Farbkreise erscheinen'],['finale','Überblick am Ende']];
  const SPRE={retro:['🎮 Retro',{reveal:'chip',shiny:'chip',custom:'coin',pop:'chip',liquid:'blubb',fly:'chip',pal:'chip',finale:'fanfare'}],
    magic:['✨ Magisch',{reveal:'whoosh',shiny:'sparkle',custom:'magic',pop:'bubble',liquid:'magic',fly:'glitter',pal:'harp',finale:'glitter'}],
    soft:['🫧 Weich',{reveal:'soft',shiny:'harp',custom:'bell',pop:'bubble',liquid:'water',fly:'whoosh',pal:'bubble',finale:'bell'}],
    punch:['💥 Druckvoll',{reveal:'drum',shiny:'chime',custom:'riser',pop:'click',liquid:'slime',fly:'whoosh',pal:'rise',finale:'chord'}]};
  const sv=k=>{const v=(S.sv||{})[k];return SND[k][v]?v:Object.keys(SND[k])[0];};
  // Stil vor v536 gewählt (ohne Farbkreis-Ton): passenden Farbkreis-Ton des Stils ergänzen, damit der Stil markiert bleibt
  if(S.sv&&!S.sv.pal){const m=Object.values(SPRE).find(([,p])=>SEV.every(([k])=>k==='pal'||sv(k)===p[k]));if(m)S.sv=Object.assign({},S.sv,{pal:m[1].pal});}
  function playEv(k,o={},force){if(!S.sOn&&!force)return;const c=au();if(!c)return;const g=AC.createGain();g.gain.value=((S.sl||{})[k]??100)/100;g.connect(MG);BUS=g;
    try{SND[k][sv(k)][1](c.currentTime+.02,o);}catch(e){console.error(e);}BUS=null;GONE(g,((o.d||((o.m||0)+(o.f||0))||0)+3)*1000);}
  const snd=(k,o)=>playEv(k,o);
  /* Hintergrundmusik: läuft vom ersten Schritt bis kurz nach dem Überblick (Schleife, im Takt vorausgeplant) */
  const BGM={off:['– aus –'],pad:['Klangteppich',76],lofi:['Lo-Fi Beat',82],chip:['8-Bit Loop',120],box:['Spieluhr',92],epic:['Episch',100]};
  const PROG=[[60,64,67,72],[55,59,62,67],[57,60,64,69],[53,57,60,65]];   // C – G – a – F
  let BG=null;
  function bgBar(type,t,bar,beat,g){const ch=PROG[bar%4],b=beat;
    if(type==='pad'){ch.forEach((n,i)=>{tone(t,N2(n,0),b*4.2,{type:i?'sine':'triangle',vol:.035,at:b*1.2,dest:g});});tone(t,N2(ch[0]-24,0),b*4,{vol:.05,at:.3,dest:g});}
    if(type==='lofi'){for(let q=0;q<4;q++){const tq=t+q*b;if(q===0||q===2.5)kick(tq,.25,g);if(q===2)kick(tq+b*.5,.18,g);
        if(q===1||q===3)nz(tq,.16,{vol:.07,f0:1800,q:.8,at:.003,hold:.1,dest:g});for(let e=0;e<2;e++)nz(tq+e*b/2+(e?b*.06:0),.05,{vol:.025,f0:7000,type:'highpass',at:.002,hold:.1,dest:g});}
      ch.forEach(n=>{tone(t+.02,N2(n,-12),b*3.5,{vol:.03,at:.02,dest:g});tone(t+.02,N2(n,0),b*1.5,{vol:.008,at:.02,dest:g});});tone(t,N2(ch[0]-24,0),b*2,{type:'triangle',vol:.06,dest:g});tone(t+b*2,N2(ch[2]-24,0),b*2,{type:'triangle',vol:.05,dest:g});}
    if(type==='chip'){for(let k=0;k<16;k++)tone(t+k*b/4,N2(ch[k%4],12),b/4*.8,{type:'square',vol:.018,at:.003,dest:g});
      for(let q=0;q<4;q++){tone(t+q*b,N2(ch[0]-12,q%2?7:0),b*.45,{type:'triangle',vol:.06,at:.003,dest:g});if(q%2)nz(t+q*b,.06,{vol:.04,f0:5000,type:'highpass',at:.002,hold:.1,dest:g});}}
    if(type==='box'){const mel=[[2,0],[1,.5],[3,1],[2,1.5],[1,2],[0,2.5],[2,3]];mel.forEach(([i,p],k)=>{if((bar+k)%5===4)return;bell(t+p*b,N2(ch[i],12),1.2,.03);});
      bell(t,N2(ch[0],-12),2,.02);}
    if(type==='epic'){for(let q=0;q<4;q++){kick(t+q*b,q%2?.15:.3,g);if(q%2)nz(t+q*b,.25,{vol:.06,f0:1200,q:.6,at:.003,hold:.15,dest:g});}
      ch.forEach(n=>{tone(t,N2(n,-12),b*4,{type:'sawtooth',vol:.012,at:b*.6,dest:g});});[0,1,2,3].forEach(q=>tone(t+q*b,N2(ch[0]-24,0),b*.9,{type:'triangle',vol:.06,dest:g}));
      if(bar%2===1)[0,.5,.75].forEach((p,k)=>tone(t+(3+p)*b,N2(ch[k%3]+12,0),b*.25,{type:'square',vol:.02,dest:g}));}}
  function bgStart(force){bgStop(0);const type=BGM[S.bgm]?S.bgm:'off';if(type==='off'||(!S.sOn&&!force))return;const c=au();if(!c)return;
    const g=AC.createGain();g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(Math.max(.0001,(S.bgV??40)/100),c.currentTime+.8);g.connect(MG);
    const beat=60/BGM[type][1],B={g,type,beat,next:c.currentTime+.05,bar:0,iv:null};
    B.iv=EVERY(()=>{if(!AC)return;while(B.next<AC.currentTime+.35){BUS=g;try{bgBar(type,B.next,B.bar,beat,g);}catch(e){}BUS=null;B.next+=beat*4;B.bar++;}},60);BG=B;}
  function bgStop(fade=1.2){const B=BG;BG=null;if(!B)return;NOEVERY(B.iv);if(!AC)return;const t=AC.currentTime;
    try{B.g.gain.cancelScheduledValues(t);B.g.gain.setValueAtTime(Math.max(.0001,CK.t!=null?(S.bgV??40)/100:B.g.gain.value),t);B.g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(.03,fade));}catch(e){}
    GONE(B.g,(fade+4)*1000);}
  const bgEnd=()=>{const B=BG;LATER(()=>{if(BG===B)bgStop(2.2);},2600);};   // nach dem Überblick sanft ausklingen
  const bgVol=()=>{if(BG&&AC){BG.g.gain.cancelScheduledValues(AC.currentTime);BG.g.gain.setValueAtTime(Math.max(.0001,(S.bgV??40)/100),AC.currentTime);}};

  /* ---------- Effekte ---------- */
  const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
  const tween=(ms,fn)=>new Promise(res=>{const t0=NOW();(function f(t){const k=Math.min(1,(t-t0)/ms);fn(k);if(k<1)RAF(f);else res();})(t0);});
  function pop(el){el.classList.remove('hbw-pop');void el.offsetWidth;el.classList.add('hbw-pop');}
  function sparkle(n=26){spark.innerHTML='';for(let i=0;i<n;i++){const s=document.createElement('i'),a=Math.random()*Math.PI*2,r=30+Math.random()*28;
      s.style.cssText=`--x:${Math.cos(a)*r}%;--y:${Math.sin(a)*r}%;--d:${(Math.random()*.25).toFixed(2)}s;--s:${(.5+Math.random()*.9).toFixed(2)}`;spark.appendChild(s);}
    spark.classList.remove('go');void spark.offsetWidth;spark.classList.add('go');}
  async function pixIn(s,r,ms){show(s,r);s.alpha=1;await tween(ms,k=>{s.block=1+38*(1-ease(k));s.dirty=true;});s.block=1;s.dirty=true;}
  async function pixSwap(s,r,ms){await tween(ms/2,k=>{s.block=1+30*ease(k);s.dirty=true;});show(s,r);await tween(ms/2,k=>{s.block=1+30*(1-ease(k));s.dirty=true;});s.block=1;s.dirty=true;}
  function setLab(t,cls){labEl.className='cs-lab hbw-t '+(cls||'');labEl.innerHTML='<span class="in">'+t+'</span>';labEl._w=null;labEl._t=NOW();labEl.style.visibility=t?'visible':'hidden';if(labEl._p)labPos(...labEl._p);if(t)pop(labEl.firstChild);}
  // Stationsname in der sicheren Zone halten (5 % Rand, bei Shorts nicht unter die Buttons rechts): verschieben, sonst kleiner
  function labPos(x,y){labEl._p=[x,y];const W=T.stage.clientWidth,H=T.stage.clientHeight,sh=T.fmt==='shorts',fs=+labEl.dataset.fs||W*0.085;
    if(labEl._w==null){labEl.style.fontSize=fs+'px';labEl._w=labEl.firstChild?labEl.firstChild.offsetWidth:0;}
    const L0=W*SAFE.side,R0=W*(sh&&y+fs>H*SAFE.bt&&y<H*SAFE.bb?1-SAFE.br:1-SAFE.side),av=R0-L0,w=labEl._w,k=w>av?av/w:1;
    labEl.style.fontSize=fs*k+'px';const hw=w*k/2;labEl.style.left=Math.min(Math.max(x,L0+hw),R0-hw)+'px';labEl.style.top=y+'px';}

  /* ---------- Bedienung ---------- */
  T.group('Pokémon',`<div class="bar"><input id="shiny-q" list="hbwNames" placeholder="Name oder Nummer" style="flex:1;min-width:140px"><button class="pri" id="shiny-load">Laden</button><button id="shiny-rand">🎲 Zufall</button></div>
    <div class="bar" id="shiny-formBar" hidden><span>Form</span><select id="shiny-form" style="flex:1;min-width:160px"></select></div>
    <div class="bar" hidden><span class="seg" id="shiny-src"><button data-s="art">Artwork</button><button data-s="3d">3D animiert</button><button data-s="px">Pixel (Gen 5)</button></span></div>
    <p class="hint" id="shiny-srcHint"></p>
    <div class="cs-pre"><b>Gespeicherte Shorts</b><div id="shiny-preList"></div>
      <div class="bar"><button id="shiny-exp">⇪ Exportieren</button><button id="shiny-imp">⇩ Übernehmen</button><input type="file" id="shiny-file" accept=".json,application/json" hidden></div><p class="hint" id="shiny-preMsg">„Übernehmen“ führt iPhone ↔ iPad zusammen, neuere Fassung gewinnt.</p></div>`);
  T.group('Bearbeiten',`<p class="hint" style="margin-top:0">Tippen = bearbeiten · halten + ziehen = Reihenfolge · ⋯ = Optionen</p>
    <div class="cs-cards" id="shiny-cards"></div><div class="cs-add cs-cm" id="shiny-cMenu" hidden></div>
    <div class="cs-add" id="shiny-stxBar" hidden><b>Neue Station</b><div class="bar"><select id="shiny-stxF" style="flex:1;min-width:110px"></select><select id="shiny-stxR"></select></div><div class="bar" id="shiny-stxQW" hidden><input id="shiny-stxQ" list="shiny-allN" placeholder="Pokémon oder Form, z. B. Bisaflor" style="flex:1;min-width:140px" autocomplete="off"><button id="shiny-stxQGo">Übernehmen</button></div><datalist id="shiny-allN"></datalist><div class="bar"><select id="shiny-stxP" title="Pixel-Sprite"></select><select id="shiny-stxV" title="Farbvariante"></select><button class="pri" id="shiny-stxGo">Hinzufügen</button><button id="shiny-stxX">✕</button></div></div>
    <div class="bar"><button id="shiny-alt" hidden>⇄ Anderes Pixel-Sprite für diese Karte</button></div>
    <div class="cs-pxv" id="shiny-pxv" hidden><div class="cs-pxvH"><b>Pixel-Sprite wählen</b><button id="shiny-pxvX">✕</button></div>
      <p class="hint" style="margin:0 0 6px">Standbild statt Animation – jedes Sprite hat eigene Flächen und Farben.</p><div class="cs-pxvG" id="shiny-pxvG"></div></div>
    <div class="cs-edit"><div class="bar cs-vrow"><span>Farbvariante</span><span id="shiny-vars" class="cs-vars"></span><button id="shiny-vAdd" title="Neue Farbvariante für diese Karte">＋</button><button id="shiny-vDup" title="Diese Variante kopieren">⧉</button><button id="shiny-vDel" title="Diese Variante löschen">✕</button></div>
    <div class="bar" id="shiny-sepBar" hidden><label><input type="checkbox" id="shiny-sep"> Artwork, Pixel &amp; 3D getrennt einfärben</label></div><p class="hint" id="shiny-sepHint" hidden></p>
    <div class="bar"><button class="pri" id="shiny-dH">🎲 Harmonisch</button><button id="shiny-dW">🎲 Bunt</button><button id="shiny-dR">↺ Original</button></div>
    <p class="hint">Ins Bild tippen = Fläche wählen · halten = Original · 🔒 = bleibt beim Würfeln</p>
    <div id="shiny-sw" class="cs-sw"></div>
    <div id="shiny-ed" class="cs-ed" hidden>
      <div class="cs-edHead"><span class="a"></span>→<span class="b"></span><b id="shiny-edN"></b><button id="shiny-lock">🔓</button><button id="shiny-one">↺</button></div>
      <div class="bar"><button id="shiny-split">✂ Stufen einzeln</button><button id="shiny-join">⛓ Mit anderer Fläche verbinden</button></div>
      <div class="bar"><button id="shiny-cut">🪄 Stelle abtrennen</button><button id="shiny-sil">◌ Umrandung – kein Farbkreis</button></div>
      <p class="hint" id="shiny-cutHint" hidden>Finger aufs Bild, mit der Lupe zielen und auf der Stelle loslassen, die eigene Fläche werden soll.</p>
      <p class="hint" id="shiny-joinHint" hidden>Fläche antippen, die dazugehören soll.</p>
      <div class="cs-wheelW"><canvas id="shiny-wheel" width="520" height="520"></canvas></div>
      <p class="hint" style="margin:0;text-align:center">Innen Farbe · Ring Helligkeit</p>
      <b class="cs-recT">Zuletzt verwendet</b><div class="cs-quick" id="shiny-recent"></div></div>
    <div class="bar"><label><input type="checkbox" id="shiny-prot"> Augen &amp; Glanzpunkte original lassen</label></div>
    <div class="bar" id="shiny-dnW" hidden><label><input type="checkbox" id="shiny-dn"> ✨ Sprenkel glätten (3D)</label><label><input type="checkbox" id="shiny-ek"> ✨ Lichtkante glätten (3D)</label></div>
    <div class="bar"><button id="shiny-eye">👁 Augen antippen</button><button id="shiny-eyeX" hidden>✕ Augen freigeben</button></div>
    <p class="hint" id="shiny-eyeHint" hidden>Auge antippen (Lupe zielt) – bleibt original. Nochmal antippen = freigeben.</p>
    <p class="hint">Licht und Schatten einer Farbe gehören zu einer Fläche.</p>
    <div class="bar"><button id="shiny-kGo">↻ Flächen neu erkennen</button></div></div>`);
  /* Tempo des Liquid-Übergangs (v620, Nutzer: beim schnellen Reden dauert er zu lang). Je Short in S.lqS[home] (1/2, fehlt = Normal) → andere Shorts unverändert.
     m = Zerfließen, f = Fließen, e = Einziehen (ms) */
  const LQT=[{n:'Normal',m:550,f:1900,e:260},{n:'⚡ Schnell',m:300,f:1050,e:150},{n:'⚡⚡ Turbo',m:170,f:630,e:100}];
  const lqI=()=>(P&&S.lqS&&S.lqS[HM()])||0,lqT=()=>LQT[lqI()]||LQT[0],lqMs=()=>{const t=lqT();return t.m+t.f+t.e;};
  T.group('Short',`<div class="bar"><label style="flex:1">Titel <input id="shiny-title" placeholder="automatisch: Name + „Custom-Shiny“" style="width:100%"></label></div>
    <div class="bar" id="shiny-transBar"><span>Übergang</span><span class="seg" id="shiny-trans"><button data-t="liquid">💧 Liquid</button><button data-t="cloud">▦ Pixelwolke</button></span></div>
    <div class="bar" id="shiny-lqBar"><span title="Gilt nur für diesen Short">Tempo</span><span class="seg" id="shiny-lqS">${LQT.map((t,i)=>`<button data-q="${i}">${t.n} · ${HBW.num(Math.round((t.m+t.f+t.e)/100)/10)} s</button>`).join('')}</span></div>
    <div class="bar" id="shiny-palBar"><label title="An jeder Station wächst seitlich ein Ast mit Kreisen in den Farben des Bildes – je größer der Kreis, desto mehr Fläche hat die Farbe"><input type="checkbox" id="shiny-pal"> 🎨 Farbanteile als Abzweigung zeigen</label><span class="seg" id="shiny-palL" title="Anordnung der Farbkreise"><button data-l="line">┃ Gerade</button><button data-l="arc">◜ Bogen</button><button data-l="grape">🍇 Traube</button><button data-l="twig">⟋ Zweig</button></span></div>
    <div class="bar" id="shiny-fxBar"><span>Effekte</span><label title="Aussehen des Vorher/Nachher-Wischers – einschalten je Station im Karten-Menü ⋯">◐ Wischer <select id="shiny-fxWs"><option value="rb">🌈 Regenbogen-Kante</option><option value="liq">💧 Flüssig</option><option value="line">│ Linie mit Griff</option></select></label><label title="Regenbogen-Schimmer läuft über jede Custom-Station und im Überblick"><input type="checkbox" id="shiny-fxH"> 🌈 Holo-Glanz</label><label title="Kurzer Zoom-Stoß mit leichtem Wackeln, wenn eine Station landet"><input type="checkbox" id="shiny-fxP"> 💥 Kamera-Ruck</label><label title="Im Überblick am Ende bekommt jede Station eine Nummer, von unten nach oben (für „Welche ist eure Nummer 1?“)"><input type="checkbox" id="shiny-fxN"> 🔢 Nummern im Überblick</label></div>
    <div class="bar" id="shiny-colBar"><span>Überblick</span><span class="seg" id="shiny-col"><button data-c="0" title="Eigener Schritt: alle Stationen auf einmal">Am Ende</button><button data-c="1" title="Mit jeder Custom-Station füllt sich gleichzeitig ihr nummerierter kleiner Kreis; Schluss ist die letzte Station">🫧 Sammelt sich</button></span><span class="seg" id="shiny-colV"><button data-v="0" title="Kreise waagerecht oben (lösen die Frage ab)">↔ Waagerecht</button><button data-v="1" title="Kreise untereinander links">↕ Senkrecht</button></span><button id="shiny-colArr">✥ Anordnen</button></div>
    <div class="bar" id="shiny-colAB" hidden><label style="flex:1">Größe <input type="range" id="shiny-colS" min="50" max="180" step="1" style="width:100%"></label><button id="shiny-colR">↺</button><button class="pri" id="shiny-colOk">✓ Fertig</button></div>
    <p class="hint" id="shiny-colH" hidden>Ein Finger = verschieben, zwei Finger = Größe.</p>
`);
  T.group('Ton',`<div class="bar"><label><input type="checkbox" id="shiny-sOn"> Ton an</label><label style="flex:1">Gesamt <input type="range" id="shiny-vol" min="0" max="100" style="width:100%"></label></div>
    <div class="bar"><span>Klangstil</span><span class="seg" id="shiny-spre">${Object.entries(SPRE).map(([k,[n]])=>`<button data-p="${k}">${n}</button>`).join('')}</span></div>
    <div class="bar" style="margin-top:6px"><span>Musik</span><select id="shiny-bg">${Object.entries(BGM).map(([k,[n]])=>`<option value="${k}">${n}</option>`).join('')}</select><button id="shiny-bgT">▶ Probe</button></div>
    <div class="bar"><label style="flex:1">Musik-Lautstärke <input type="range" id="shiny-bgV" min="0" max="100" style="width:100%"></label></div>
    <details class="cs-more" id="shiny-sndMore"><summary><span>Klänge einzeln anpassen</span><i id="shiny-sndMix"></i></summary>
    <p class="hint" style="margin:6px 0">▶ = Probe</p>
    <div class="cs-snd" id="shiny-sndL">${SEV.map(([k,n])=>`<div class="cs-sndR" data-k="${k}"><b>${n}</b><select>${Object.entries(SND[k]).map(([v,[l]])=>`<option value="${v}">${l}</option>`).join('')}</select><input type="range" min="0" max="150" step="5"><button>▶</button></div>`).join('')}</div></details>`);

  /* Pokémon / Quelle */
  const lerr=(e,id)=>e&&e.message==='shiny'?'⚠ Shiny-Bild von '+nm(id)+' ließ sich nicht laden – ohne kann das Tool die Flächen nicht sauber erkennen. Bitte gleich nochmal versuchen.':'Konnte '+nm(id)+' nicht laden.';
  async function go(id,o){if(!id){T.status('Pokémon nicht gefunden.');return;}if(T.busy)return;MENU=-1;
    try{await loadMon(id,o);}catch(e){T.status(lerr(e,id));return;}
    HOME=id;S.home=id;save();$('q').value=HBW.nameOf(spOf(id));uiAll();T.reset();}
  $('load').onclick=()=>go(idOfQ($('q').value));
  const FK={m:'💎 Mega',r:'🗺 Regionalform',g:'⬆ Gigadynamax',a:'✦ Andere Form'};
  function formUI(){const L=P?FOF.get(spOf(HM())):null;$('formBar').hidden=!L;if(!L)return;const sp=spOf(HM());
    $('form').innerHTML=`<option value="${sp}">Normalform</option>`+['m','r','g','a'].map(k=>{const q=L.filter(f=>f[3]===k);return q.length?`<optgroup label="${FK[k]}">${q.map(f=>`<option value="${f[0]}">${HBW.esc(f[2])}</option>`).join('')}</optgroup>`:'';}).join('');
    $('form').value=String(HM());}
  $('form').onchange=()=>go(+$('form').value);
  $('q').addEventListener('keydown',e=>{if(e.key==='Enter')$('load').click();});
  $('rand').onclick=()=>go(1+Math.floor(Math.random()*1025));
  $('src').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(T.busy)return;S.src=b.dataset.s;save();uiAll();T.reset();});
  function pxvUI(){const G=$('pxvG');if(!P){G.innerHTML='';return;}const id=P.id,cur=pxOpt(id)[0];
    G.innerHTML=PXV.filter(o=>id<=o[3]).map(o=>{const u=sh=>HBW.SPR+'versions/'+o[4]+(sh?'shiny/':'')+id+'.'+o[5];
      return`<button class="cs-pxvO${o[0]===cur?' on':''}" data-k="${o[0]}"><span><img src="${u(false)}" alt="" onerror="this.style.visibility='hidden'"><img src="${u(true)}" alt="" onerror="this.style.visibility='hidden'"></span><b>${o[1]}</b>${o[0]==='a'?'<small>Standard</small>':''}</button>`;}).join('');
    G.querySelectorAll('.cs-pxvO').forEach(b=>b.onclick=()=>setPxv(b.dataset.k));}
  async function setPxv(k,quiet){if(!P||(T.busy&&!quiet))return;const id=P.id;if(pxOpt(id)[0]===k){$('pxv').hidden=true;return;}
    if(!quiet){const L=stlGet(),ai=activeIdx(L);if(ai>=0){pin(L,id);L[ai].pv=k;S.stl=S.stl||{};S.stl[HM()]=L;}}   // ⇄ an einer Karte: nur diese Karte wechselt das Sprite
    const a0='px:'+pxOpt(id)[0],k0='px:'+k;S.pxv=S.pxv||{};S.pxv[id]=k;if(S.per[id])S.per[id].pv=k;save();
    [...rendered.keys()].forEach(x=>{if(x.startsWith(id+'|px|'))rendered.delete(x);});
    // jedes Sprite behält seine eigenen Flächen und Farben: altes beiseitelegen (px:<alt>), neues zurückholen (px:<neu>) – sonst frisch erkennen
    P.S=P.S||{};if(P.S.px)P.S[a0]=P.S.px;delete P.S.px;const had=!!P.S[k0];if(had){P.S.px=P.S[k0];delete P.S[k0];}
    P.vars.forEach(v=>{[['ts'],['locks']].forEach(([f])=>{const o=v[f];if(!o)return;if(o.px&&o.px.length)o[a0]=o.px;delete o.px;if(o[k0]){o.px=o[k0];delete o[k0];}});});
    $('pxv').hidden=true;S.src='px';SEL=-1;save();
    try{T.status('Lade Pixel-Sprite ('+pxOpt(id)[2]+') …');await getPair(id,'px');if(own(V(),'px')&&!had)await ensureSrc('px',true);}catch(e){T.status('Dieses Sprite konnte nicht geladen werden.');}
    if(quiet)return;perTouch();uiAll();thumbs(1);T.reset();}
  $('alt').onclick=e=>{e.stopPropagation();if(T.busy||!P||P.id>649)return;const o=$('pxv');o.hidden=!o.hidden;if(!o.hidden){pxvUI();o.scrollIntoView({block:'nearest',behavior:'smooth'});}};
  $('pxvX').onclick=()=>{$('pxv').hidden=true;};
  /* Varianten */
  function varsUI(){const c=$('vars');c.innerHTML='';if(!P)return;
    P.vars.forEach((v,i)=>{const b=document.createElement('button');b.className='cs-var'+(i===P.cur?' on':'');b.textContent=v.n;b.onclick=()=>cardVar(i);c.appendChild(b);});
    const v=V(),src=srcOf(P.id),nm={art:'Artwork',px:'Pixel-Sprite','3d':'3D-Modell'}[src];$('sep').checked=!!v.sep;$('sepBar').hidden=$('sepHint').hidden=!!v.sep;   // getrennt ist Standard – Schalter nur noch für alte Presets
    $('sepHint').innerHTML=v.sep?`Nur das <b>${nm}</b> – eigene Flächen und Farben.`:'Jede Änderung gilt für Artwork, Pixel und 3D gleichzeitig.';
    $('vAdd').disabled=P.vars.length>=4;$('vDup').disabled=P.vars.length>=4;$('vDel').disabled=P.vars.length<2;}
  $('sep').onchange=()=>{const v=V();v.sep=$('sep').checked;if(v.sep){v.ts={};v.locks={};}else{delete v.ts;delete v.locks;}
    SEL=-1;rendered.clear();perTouch();uiAll();T.reset();};
  const relabel=()=>P.vars.forEach((v,i)=>v.n=LET[i]);
  // Variante wechseln = die gerade bearbeitete Karte bekommt diese Variante; Karten, die bisher „folgten“, bleiben auf ihrer (pin)
  function cardVar(j){if(!P)return;const L=stlGet(),ai=activeIdx(L);pin(L,P.id);if(ai>=0)L[ai].v=j;P.cur=j;perTouch();uiAll();const b=T.busy;stlSave(L);if(b)T.reset();}   // wie früher: auch während des Ladens neu aufbauen
  $('vAdd').onclick=()=>{if(!P||P.vars.length>=4)return;const v={n:'',t:[],lock:[],sep:V().sep!==false};dice(v,'harm');P.vars.push(v);relabel();cardVar(P.vars.length-1);};
  $('vDup').onclick=()=>{if(!P||P.vars.length>=4)return;const v=JSON.parse(JSON.stringify(V()));P.vars.push(v);relabel();cardVar(P.vars.length-1);};
  $('vDel').onclick=()=>{if(!P||P.vars.length<2)return;const d=P.cur,L=stlGet();pin(L,P.id);
    L.forEach(o=>{const t=norm(o);if(t.f!==P.id||t.r!=='custom'||o.v==null)return;if(o.v===d)o.v=Math.max(0,d-1);else if(o.v>d)o.v--;});   // Karten mit gelöschter Variante → vorige
    P.vars.splice(d,1);relabel();P.cur=Math.max(0,d-1);perTouch();uiAll();const b=T.busy;stlSave(L);if(b)T.reset();};
  /* Farben */
  let SEL=-1;
  const shades=(f,x)=>f.gi.map(i=>{const g=CG()[i];return g?css(x?applyX(x,g.m):g.m):'#000';});
  const grad=a=>a.length>1?`linear-gradient(180deg,${a.slice().reverse().join(',')})`:a[0];
  const pctTxt=q=>{const p=q*100;return p>=1?Math.round(p)+'%':p>=0.1?p.toFixed(1).replace('.',',')+'%':'<0,1%';};   // unter 1 % mit Nachkomma (Lugias Zunge ≈ 0,5 %, nicht 0 %)
  function swUI(){const c=$('sw');c.innerHTML='';if(!P)return;{const q=srcOf(P.id)==='3d'&&own(V(),'3d')&&P.S&&P.S['3d'];$('dnW').hidden=!q||mkOn(q.g);if(q){$('dn').checked=!!q.dn;$('ek').checked=!!q.ek;}}const v=ED(),src=srcOf(P.id),cn=cntNow(src),nOf=(g,i)=>cn?cn[i]:g.n,tot=P.F.reduce((a,g,i)=>a+nOf(g,i),0)||1;
    if(!cn)surfCounts(src).then(r=>{if(r&&cntNow(src))swUI();}).catch(()=>{});
    P.F.forEach((g,i)=>{const x=xform(g,v.t[i]),b=document.createElement('button');b.className='cs-swI'+(i===SEL?' on':'')+(v.lock[i]?' lk':'');const sl=g.gi.every(k=>{const q=CG()[k];return q&&q.ol;});
      b.innerHTML=`<span style="background:${grad(shades(g))}"></span><span style="background:${grad(shades(g,x))}"></span><small>${sl?'◌ ':''}${g.gi.length>1?g.gi.length+' Stufen · ':''}${pctTxt(nOf(g,i)/tot)}</small>`;b.onclick=()=>pick(i);c.appendChild(b);});
    edUI();}
  function edUI(){const e=$('ed');if(!P||SEL<0||SEL>=P.F.length){e.hidden=true;hlOff();return;}e.hidden=false;const v=ED(),g=P.F[SEL],t=v.t[SEL]||g.m,[L,C,h]=lch(t);
    e.querySelector('.a').style.background=grad(shades(g));e.querySelector('.b').style.background=grad(shades(g,xform(g,v.t[SEL])));$('edN').textContent='Fläche '+(SEL+1);
    $('split').hidden=g.gi.length<2;{const G=CG(),o=g.gi.every(k=>G[k]&&G[k].ol);$('sil').classList.toggle('on',o);$('sil').textContent=o?'◌ Umrandung ✓ (kein Farbkreis)':'◌ Umrandung – kein Farbkreis';}$('split').textContent='✂ '+g.gi.length+' Stufen einzeln';
    WH.cur=[L,C,h];wheelDraw();$('lock').textContent=v.lock[SEL]?'🔒':'🔓';$('lock').classList.toggle('on',!!v.lock[SEL]);
}
  function pick(i){if(JOIN){doJoin(i);return;}SEL=SEL===i?-1:i;swUI();if(SEL>=0)hlOn(SEL);}
  let upT=0;function changed(){if(!P)return;swUI();clearTimeout(upT);upT=setTimeout(()=>{perTouch();if(T.stepIdx<0&&!T.busy)preview();thumbs(1);},60);}
  /* ---------- Farbrad (ohne Schieberegler): Mitte blass → außen kräftig, rundherum der Farbton; äußerer Ring = Helligkeit ---------- */
  const WH={c:null,x:null,L:-1,img:null,cur:[0.6,0.1,30]};const CMAX=0.3,WS=520,RD=192,RI=212,RO=252,A0=135,AS=270;
  function wheelDraw(){const c=$('wheel');if(!c)return;const x=c.getContext('2d'),[L,C,h]=WH.cur;
    if(Math.abs(WH.L-L)>0.004||!WH.img){const im=x.createImageData(WS,WS),d=im.data;
      const MC=new Float32Array(361);for(let k=0;k<=360;k++)MC[k]=maxC(L,k);   // Farben außerhalb des darstellbaren Bereichs werden sanft begrenzt
      for(let y=0;y<WS;y++)for(let xx=0;xx<WS;xx++){const dx=xx-WS/2,dy=y-WS/2,r=Math.hypot(dx,dy),p=(y*WS+xx)*4;
        if(r<=RD){const hh=(Math.atan2(-dy,dx)*180/Math.PI+360)%360,cc=Math.min(r/RD*CMAX,MC[Math.round(hh)]),o=rgb(...fromLch(L,cc,hh));d[p]=o[0];d[p+1]=o[1];d[p+2]=o[2];d[p+3]=r>RD-1.5?Math.round((RD-r)/1.5*255):255;}}
      WH.img=im;WH.L=L;}
    x.clearRect(0,0,WS,WS);x.putImageData(WH.img,0,0);
    // Helligkeits-Ring (dunkel → hell, im Uhrzeigersinn)
    for(let k=0;k<90;k++){const a0=(A0+k/90*AS)*Math.PI/180,a1=(A0+(k+1.2)/90*AS)*Math.PI/180;x.beginPath();x.arc(WS/2,WS/2,(RI+RO)/2,a0,a1);x.lineWidth=RO-RI;
      x.strokeStyle=css(fromLch(0.1+k/89*0.88,Math.min(C,0.12),h));x.stroke();}
    const ring=(px,py,col)=>{x.beginPath();x.arc(px,py,17,0,Math.PI*2);x.fillStyle=col;x.fill();x.lineWidth=5;x.strokeStyle='#fff';x.stroke();x.lineWidth=2;x.strokeStyle='#111';x.stroke();};
    const rr=Math.min(1,C/CMAX)*RD,ha=h*Math.PI/180;ring(WS/2+Math.cos(ha)*rr,WS/2-Math.sin(ha)*rr,css(WH.cur.length?fromLch(L,C,h):[0,0,0]));
    const la=(A0+(L-0.1)/0.88*AS)*Math.PI/180;ring(WS/2+Math.cos(la)*(RI+RO)/2,WS/2+Math.sin(la)*(RI+RO)/2,css(fromLch(L,0,0)));}
  function wheelSet(e,zone){const c=$('wheel'),b=c.getBoundingClientRect(),k=WS/b.width,dx=(e.clientX-b.left)*k-WS/2,dy=(e.clientY-b.top)*k-WS/2;let[L,C,h]=WH.cur;
    if(zone==='d'){C=Math.min(1,Math.hypot(dx,dy)/RD)*CMAX;h=(Math.atan2(-dy,dx)*180/Math.PI+360)%360;}
    else{let a=(Math.atan2(dy,dx)*180/Math.PI-A0+720)%360;if(a>AS)a=a>AS+(360-AS)/2?0:AS;L=0.1+a/AS*0.88;}
    WH.cur=[L,C,h];if(SEL>=0){ED().t[SEL]=fromLch(L,Math.min(C,maxC(L,h)),h);changed();}wheelDraw();}
  {const c=$('wheel');let zone=null;
    c.addEventListener('pointerdown',e=>{if(SEL<0)return;const b=c.getBoundingClientRect(),k=WS/b.width,r=Math.hypot((e.clientX-b.left)*k-WS/2,(e.clientY-b.top)*k-WS/2);
      zone=r<=RD+10?'d':r<=RO+14?'r':null;if(!zone)return;e.preventDefault();c.setPointerCapture(e.pointerId);wheelSet(e,zone);});
    c.addEventListener('pointermove',e=>{if(zone)wheelSet(e,zone);});
    const end=()=>{if(zone&&SEL>=0)recentAdd(ED().t[SEL]);zone=null;};c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end);}
  // Zuletzt verwendete Farben
  if(!S.recent||!S.recent.length)S.recent=[[0,25],[0,60],[0,100],[0,150],[0,200],[0,255],[0,290],[0,330]].map(([,h])=>fromLch(0.68,0.15,h)).concat([fromLch(.95,.01,90),fromLch(.22,.01,270),fromLch(.78,.13,90)]);
  function recentAdd(t){if(!t)return;const r=t.map(v=>+v.toFixed(4));S.recent=[r,...S.recent.filter(q=>dist(q,r)>0.0004)].slice(0,16);save();recentUI();}
  function recentUI(){const el=$('recent');if(!el)return;el.innerHTML=S.recent.map((t,i)=>`<button data-i="${i}" style="background:${css(t)}"></button>`).join('');
    el.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(SEL<0)return;const t=S.recent[+b.dataset.i];ED().t[SEL]=t.slice();WH.cur=lch(t);wheelDraw();changed();recentAdd(t);});}
  // Flächen trennen / verbinden (Rezepte aller Varianten werden mitgeführt)
  function remap(newF,from){   // from: für jede neue Fläche die alte Flächennummer, deren Farbe sie übernimmt
    // betrifft NUR die Quelle, die gerade bearbeitet wird: Artwork (bzw. alle, wenn verknüpft) oder bei „getrennt“ nur Pixel bzw. nur 3D
    const src=srcOf(P.id),own=V().sep&&src!=='art',old=P.F;P.F=surfInfo(CG(),newF);const NF=P.F;
    const mp=tt=>NF.map(f=>{const o=from(f);const x=o<0||!tt?null:xform(old[o],tt[o]);return x?applyX(x,f.m):null;}),ml=ll=>NF.map(f=>{const o=from(f);return o<0||!ll?false:!!ll[o];});
    P.vars.forEach(v=>{if(own){if(!v.sep)return;v.ts=v.ts||{};v.locks=v.locks||{};if(v.ts[src])v.ts[src]=mp(v.ts[src]);if(v.locks[src])v.locks[src]=ml(v.locks[src]);}
      else{v.t=mp(v.t);v.lock=ml(v.lock);}});
    rendered.clear();perTouch();}
  $('split').onclick=()=>{if(SEL<0)return;const f=P.F[SEL],keep=P.F.filter(x=>x!==f).map(x=>x.gi);const oldIdx=new Map();P.F.forEach((x,i)=>x.gi.forEach(g=>oldIdx.set(g,i)));
    remap([...keep,...f.gi.map(g=>[g])],nf=>oldIdx.get(nf.gi[0]));SEL=P.F.findIndex(x=>x.gi[0]===f.gi[0]);swUI();if(SEL>=0)hlOn(SEL);};
  let CUT=false;function setCut(on){if(on&&EYE)setEye(false);CUT=on;$('cutHint').hidden=!on;$('cut').classList.toggle('on',on);MAIN.freeze=on;main.classList.toggle('cutting',on);if(!on)loupe.style.display='none';}
  $('cut').onclick=()=>setCut(!CUT);
  // 👁 Augen von Hand: je Bild-Quelle gemerkt (Artwork: P.ey, Pixel: P.S[src].ey – wandert beim Sprite-Wechsel mit)
  let EYE=false;function setEye(on){if(on&&CUT)setCut(false);EYE=on;$('eyeHint').hidden=!on;$('eye').classList.toggle('on',on);MAIN.freeze=on;main.classList.toggle('cutting',on);if(!on)loupe.style.display='none';eyeUI();}
  function eyL(mk){const src=srcOf(P.id);if(src==='art'){if(mk)P.ey=P.ey||[];return P.ey||[];}const q=own(V(),src)&&P.S?P.S[src]:null;if(!q)return[];if(mk)q.ey=q.ey||[];return q.ey||[];}
  function eyeUI(){$('eyeX').hidden=!P||!eyL().length;}
  $('eye').onclick=()=>{if(!P)return;const src=srcOf(P.id);
    if(!EYE&&src!=='art'&&!(own(V(),src)&&P.S&&P.S[src])){T.status('Diese Farbvariante färbt Pixel wie das Artwork – Augen bitte am Artwork antippen.');return;}
    setEye(!EYE);if(EYE)T.status(src==='3d'?'3D: Augenweiß und Iris je einzeln antippen – bleiben original.':'Auge antippen – bleibt original.');};
  $('eyeX').onclick=()=>{if(!P)return;const L=eyL();L.length=0;eyeDone('Augen freigegeben – sie färben sich wieder mit.');};
  function eyeDone(msg){rendered.clear();CNT.clear();perTouch();eyeUI();T.status(msg);if(T.stepIdx<0&&!T.busy)preview();thumbs(1);}
  function doEye(res,m,j,px,py){const L=eyL(true),W=m.W,H=m.H;
    const op=res.G.reduce((a,x)=>a+(x>=0?1:0),0),Lv=eyeLv(res.ent),sc=m.live&&res.ent[j]?res.ent[j].l:null,c=sc?eyeCellC(W,H,res.G,res.ent,Lv,px,py,Math.max(12,op*0.015),sc,2,0,op,0):eyeCell(W,H,res.G,res.ent,Lv,px,py,Math.max(12,op*0.015),null,0,0,op);
    if(res.ecell){const hit=new Set(c||[j]);hit.add(j);const k=res.ecell.findIndex(e=>e&&e.some(i=>hit.has(i)));   // schon festgelegtes Auge → freigeben
      if(k>=0){L.splice(k,1);eyeDone('Auge freigegeben ('+L.length+' übrig).');return;}}
    if(!c){T.status('Hier ist kein kleiner Bereich mit geschlossenem Umriss – genauer aufs Auge zielen.');return;}
    const b=eyeBox(W,H,res.G);let sx=0,sy=0,nn=0;const cs=new Set(c);   // Mitte des hellen Teils (ohne Pupille) merken
    let cl=null;for(const i of c)if(Lv[i]>=0.48){sx+=i%W;sy+=(i/W)|0;nn++;const l=res.ent[i].l;if(!cl||l[0]>cl[0])cl=l;}
    let cx=nn?sx/nn:px,cy=nn?sy/nn:py;const ci=Math.round(cy)*W+Math.round(cx);if(!cs.has(ci)||Lv[ci]<0.48){cx=px;cy=py;}   // ringförmig: Tippstelle nehmen
    if(sc){const mu=[0,0,0];for(const i of c)if(res.ent[i]&&dist(res.ent[i].l,sc)<=c.t){mu[0]+=res.ent[i].l[0];mu[1]+=res.ent[i].l[1];mu[2]+=res.ent[i].l[2];}const nn2=c.filter(i=>res.ent[i]&&dist(res.ent[i].l,sc)<=c.t).length||1;
      L.push({c:[+((px-b.x0)/b.bw).toFixed(4),+((py-b.y0)/b.bh).toFixed(4)],n:+(c.length/op).toFixed(5),l:mu.map(v=>+(v/nn2).toFixed(3)),t:c.t,m:'c'});}
    else L.push(Object.assign({c:[+((cx-b.x0)/b.bw).toFixed(4),+((cy-b.y0)/b.bh).toFixed(4)]},{n:+(c.length/op).toFixed(5)},cl?{l:cl.map(v=>+v.toFixed(3))}:{}));   // l = Farbe des hellsten Pixels (Augenweiß), n = Größe
    eyeDone('👁 Auge festgelegt ('+L.length+') – bleibt original. Weiteres antippen oder 👁 beenden.');
    const mk={det:new Uint8Array(W*H)};c.forEach(i=>mk.det[i]=1);setTimeout(()=>hlDet(mk,m),120);}
  // Lupe: zeigt beim Halten vergrößert, wo der Finger gerade ist – loslassen an der richtigen Stelle
  const loupe=document.createElement('canvas');loupe.className='cs-loupe';loupe.width=loupe.height=240;T.layer.appendChild(loupe);
  function loupeAt(e){const rc=cv.getBoundingClientRect(),k=cv.width/rc.width,px=(e.clientX-rc.left)*k,py=(e.clientY-rc.top)*k,lr=T.layer.getBoundingClientRect();
    const x=loupe.getContext("2d"),Z=3,sz=240/Z;x.clearRect(0,0,240,240);x.fillStyle='#15171c';x.fillRect(0,0,240,240);x.imageSmoothingEnabled=false;
    x.drawImage(cv,px-sz/2,py-sz/2,sz,sz,0,0,240,240);x.strokeStyle='#fff';x.lineWidth=3;x.strokeRect(120-Z*1.5,120-Z*1.5,Z*3,Z*3);x.strokeStyle='#111';x.lineWidth=1;x.strokeRect(120-Z*1.5-2,120-Z*1.5-2,Z*3+4,Z*3+4);
    loupe.style.display='block';loupe.style.left=(e.clientX-lr.left-60)+'px';loupe.style.top=(e.clientY-lr.top-150)+'px';}
  main.addEventListener('pointermove',e=>{if((CUT||EYE)&&loupe.style.display==='block')loupeAt(e);});
  function doArea(res,m,j){const G0=CG(),gi=res.G[j],W=m.W,H=m.H,fi=P.F.findIndex(f=>f.gi.includes(gi));if(fi<0)return false;
    const gs=P.F[fi].gi.slice(),ok=new Set(gs),Lv=eyeLv(res.ent);let tot=0,op=0;for(let i=0;i<res.G.length;i++){if(res.G[i]>=0)op++;if(ok.has(res.G[i]))tot++;}
    let c=null,th=0;for(const lim of[0.7,0.95])for(const t of[0.3,0.36,0.42,0.48]){if(c)break;c=areaCell(W,H,res.G,Lv,j%W,(j/W)|0,ok,t,tot*lim);if(c)th=t;}   // Umriss mit Lücke → Schwelle anheben; kleinere Teile zuerst
    if(!c||c.length>=tot*0.97)return false;   // kein abgegrenzter Teil → wie bisher (Farbstufe)
    const b=eyeBox(W,H,res.G),ng=Object.assign({},G0[gi],{reg:{ar:{c:[+(((j%W)-b.x0)/b.bw).toFixed(4),+((((j/W)|0)-b.y0)/b.bh).toFixed(4)],gs,th,n:+(c.length/op).toFixed(5)}},
      n:Math.max(1,Math.round(c.length*G0.reduce((a,x)=>a+x.n,0)/Math.max(1,op)))});delete ng.sp;G0[gi].n=Math.max(1,G0[gi].n-ng.n);
    G0.push(ng);const ni=G0.length-1,oldIdx=new Map();P.F.forEach((x,i)=>x.gi.forEach(g=>oldIdx.set(g,i)));
    remap([...P.F.map(f=>f.gi),[ni]],nf=>nf.gi[0]===ni?fi:oldIdx.get(nf.gi[0]));SEL=P.F.findIndex(f=>f.gi.includes(ni));uiAll();T.reset();
    T.status('Bereich abgetrennt ('+Math.round(c.length*100/tot)+' % der Fläche) – er ist jetzt eine eigene Fläche.');return true;}
  function doCut(res,m,j){setCut(false);const G0=CG(),gi=res.G[j];if(gi<0||!G0[gi])return;
    if(srcOf(P.id)==='art'&&doArea(res,m,j))return;   // Artwork: ganzer umrandeter Bereich (v551); Pixel wie bisher
    const W=m.W,H=m.H,mem=[j],seen=new Uint8Array(W*H);seen[j]=1;let sx=0,sy=0,x0=W,y0=H,x1=0,y1=0;
    for(let i=0;i<res.G.length;i++)if(res.G[i]>=0){const x=i%W,y=(i/W)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
    for(let q=0;q<mem.length;q++){const i=mem[q],x=i%W,y=(i/W)|0;sx+=x;sy+=y;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=W||yy>=H)continue;const k=yy*W+xx;if(!seen[k]&&res.G[k]===gi){seen[k]=1;mem.push(k);}}}
    const nb=new Map(),ms=new Set(mem);mem.forEach(i=>{const x=i%W,y=(i/W)|0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=W||yy>=H)continue;const k=yy*W+xx;if(ms.has(k))continue;const gk=res.G[k];if(gk>=0&&gk!==gi)nb.set(gk,(nb.get(gk)||0)+1);}});
    const nbs=[...nb.entries()].sort((a,b)=>b[1]-a[1]),anc=nbs.filter(([g,c])=>c>=nbs[0][1]*0.35).map(([g])=>g).slice(0,3);
    const bw=Math.max(1,x1-x0),bh=Math.max(1,y1-y0),cx=(sx/mem.length-x0)/bw,cy=(sy/mem.length-y0)/bh;let rr=0;mem.forEach(i=>{rr=Math.max(rr,Math.hypot((i%W-x0)/bw-cx,((i/W|0)-y0)/bh-cy));});
    const parent=G0[gi].reg&&G0[gi].reg.p!=null?G0[gi].reg.p:gi,ng=Object.assign({},G0[parent],{reg:{p:parent,a:nbs.length?anc:null,c:[+cx.toFixed(3),+cy.toFixed(3)],r:+Math.min(0.3,rr*1.35+0.03).toFixed(3)},n:Math.max(1,Math.round(mem.length*G0.reduce((a,x)=>a+x.n,0)/Math.max(1,res.G.reduce((a,x)=>a+(x>=0?1:0),0))))});G0[gi].n=Math.max(1,G0[gi].n-ng.n);
    delete ng.sp;G0.push(ng);const ni=G0.length-1,oldIdx=new Map();P.F.forEach((x,i)=>x.gi.forEach(g=>oldIdx.set(g,i)));const src=oldIdx.get(gi);
    remap([...P.F.map(f=>f.gi),[ni]],nf=>nf.gi[0]===ni?src:oldIdx.get(nf.gi[0]));SEL=P.F.findIndex(f=>f.gi.includes(ni));uiAll();T.reset();
    T.status('Stelle abgetrennt – sie ist jetzt eine eigene Fläche.');}
  // 🪄 bei 3D (v557): Stelle über Farbe + glatte Übergänge abgrenzen, wird eine eigene Gruppe mit r3 (Lage, Größe, Farbe, Toleranz) und eigener Fläche
  function doCut3d(L,r,px,py){setCut(false);const f=liveFrame(L),j=py*f.W+px;if(f.G[j]<0||!f.ent[j]){T.status('Hier ist nichts vom Pokémon.');return;}
    const G0=CG();if(G0.filter(g=>g.r3).length>=8){T.status('Höchstens 8 abgetrennte Stellen beim 3D-Modell.');return;}
    const em=eyeLive(L,r.par);if(em&&px>=em.x&&py>=em.y&&px<em.x+em.w&&py<em.y+em.h&&em.d[(py-em.y)*em.w+px-em.x]){T.status('Diese Stelle ist schon abgetrennt (oder ein Auge). Zurück: Fläche wählen → ⛓ mit der alten verbinden.');return;}
    const c0=f.ent[j].l,cc=regGrow(f.W,f.H,f.G,f.ent,j,c0,Math.round(f.op*0.7),0);
    if(!cc||cc.length<12){T.status('Hier lässt sich kein Bereich abgrenzen – etwas weiter in die Mitte der Stelle tippen.');return;}
    const mu=[0,0,0];for(const i of cc){const l=f.ent[i].l;mu[0]+=l[0]/cc.length;mu[1]+=l[1]/cc.length;mu[2]+=l[2]/cc.length;}
    const sl=L.s&&L.s.k===L.n.k?L.s.fx.getImageData(px,py,1,1).data:null,FT=G0[0]&&G0[0].f?feat(c0,sl&&sl[3]>25?lab(sl[0],sl[1],sl[2]):null):null;
    let gi=0,bd=1e9;G0.forEach((g,i)=>{if(g.r3)return;const x=FT?fd(FT,g.f):2*dist(c0,g.m);if(x<bd){bd=x;gi=i;}});if(mkOn(G0)&&L.mk&&L.n.k>=0){const m=mkGi(L,px,py);if(m>=0)gi=m;}const fi=P.F.findIndex(q=>q.gi.includes(gi));
    const b=eyeBox(f.W,f.H,f.G),tot=G0.reduce((a,x)=>a+(x.r3?0:x.n),0),nn=Math.max(1,Math.round(tot*cc.length/f.op)),m=mu.map(v=>+v.toFixed(4));
    const r3={c:[+((px-b.x0)/b.bw).toFixed(4),+((py-b.y0)/b.bh).toFixed(4)],n:+(cc.length/f.op).toFixed(5),l:m.map(v=>+v.toFixed(3)),t:cc.t};
    if(fi>=0){const sf=P.F[fi].gi.reduce((a,k)=>a+(G0[k].r3?0:G0[k].n),0);if(sf>nn)P.F[fi].gi.forEach(k=>{if(!G0[k].r3)G0[k].n=Math.max(1,Math.round(G0[k].n*(1-nn/sf)));});}
    const ng={m,s:m.slice(),n:nn,f:G0[gi].f?G0[gi].f.slice():undefined,r3};G0.push(ng);const ni=G0.length-1,oldIdx=new Map();P.F.forEach((x,i)=>x.gi.forEach(g=>oldIdx.set(g,i)));
    remap([...P.F.map(q=>q.gi),[ni]],nf=>nf.gi[0]===ni?fi:oldIdx.get(nf.gi[0]));SEL=P.F.findIndex(q=>q.gi.includes(ni));uiAll();T.reset();
    T.status('Stelle abgetrennt ('+Math.round(cc.length*100/f.op)+' % des Pokémon) – sie ist jetzt eine eigene Fläche und wird in jedem Bild mitverfolgt.');}
  let JOIN=false;$('join').onclick=()=>{if(SEL<0)return;JOIN=!JOIN;$('joinHint').hidden=!JOIN;$('join').classList.toggle('on',JOIN);};
  function doJoin(i){JOIN=false;$('joinHint').hidden=true;$('join').classList.remove('on');if(i===SEL||i<0)return;const a=P.F[SEL],b=P.F[i];const oldIdx=new Map();P.F.forEach((x,k)=>x.gi.forEach(g=>oldIdx.set(g,k)));
    const keepA=SEL;remap([...P.F.filter(x=>x!==a&&x!==b).map(x=>x.gi),[...a.gi,...b.gi]],nf=>nf.gi.includes(a.gi[0])?keepA:oldIdx.get(nf.gi[0]));
    SEL=P.F.findIndex(x=>x.gi.includes(a.gi[0]));swUI();hlOn(SEL);}
  $('lock').onclick=()=>{const l=ED().lock;l[SEL]=!l[SEL];changed();};
  // ✨ Sprenkel glätten (v555): neu erkannte 3D-Modelle an, bestehende Shorts bleiben aus, bis man es einschaltet
  $('dn').onchange=()=>{const q=P&&P.S&&P.S['3d'];if(!q)return;if($('dn').checked)q.dn=1;else delete q.dn;changed();};
  $('ek').onchange=()=>{const q=P&&P.S&&P.S['3d'];if(!q)return;if($('ek').checked)q.ek=1;else delete q.ek;changed();};   // v557: helles Randlicht am Umriss → Fläche dahinter
  // ◌ Umrandung (v554, Nutzer: Hundemons schwarze Linien 6 % bekamen einen Farbkreis): nur für die Farbanteile, färbt nichts anders
  $('sil').onclick=()=>{if(!P||SEL<0||!P.F[SEL])return;const G=CG(),gi=P.F[SEL].gi,on=!gi.every(k=>G[k]&&G[k].ol);gi.forEach(k=>{if(G[k]){if(on)G[k].ol=1;else delete G[k].ol;}});changed();T.status(on?'Fläche '+(SEL+1)+' gilt als Umrandung – kein Farbkreis.':'Fläche '+(SEL+1)+' bekommt wieder einen Farbkreis.');};
  $('one').onclick=()=>{ED().t[SEL]=null;changed();};
  $('dH').onclick=()=>{if(!P)return;dice(ED(),'harm');changed();};
  $('dW').onclick=()=>{if(!P)return;dice(ED(),'wild');changed();};
  $('dR').onclick=()=>{if(!P)return;const v=ED();P.F.forEach((g,i)=>{if(!v.lock[i])v.t[i]=null;});changed();};
  $('prot').onchange=()=>{S.prot=$('prot').checked;save();if(!T.busy)T.reset();};
  // Flächen neu erkennen = automatische Einteilung wiederherstellen – nur für die Quelle, die gerade bearbeitet wird; Farben bleiben so gut wie möglich erhalten
  $('kGo').onclick=async()=>{if(!P||T.busy)return;SEL=-1;const src=srcOf(P.id);
    if(own(V(),src)){T.status('Erkenne Flächen am '+({px:'Pixel-Sprite','3d':'3D-Modell'}[src])+' …');try{await ensureSrc(src,true);}catch(e){T.status(lerr(e,P.id));return;}   // nur diese Quelle: neue Gruppen am eigenen Bild, Farben dieser Quelle zurück auf Original
      P.vars.forEach(v=>{if(own(v,src)){v.ts=v.ts||{};v.locks=v.locks||{};v.ts[src]=[];v.locks[src]=[];}});rendered.clear();perTouch();uiAll();T.reset();return;}
    // Artwork (bzw. alles, wenn verknüpft): neu am Artwork erkennen, Artwork-Farben zurück auf Original
    T.status('Erkenne Flächen am Artwork …');const art=await getPair(P.id,'art');let dA;try{dA=detectArt(art,P.id);}catch(e){T.status(lerr(e,P.id));return;}P.g=dA.g;P.Fa=surfInfo(dA.g,dA.F);P.FA=dA.F.map(x=>x.slice());
    P.vars.forEach(v=>{v.t=[];v.lock=[];if(!v.sep){delete v.ts;delete v.locks;}});rendered.clear();perTouch();uiAll();T.reset();};
  /* Short */
  /* Stationen als Liste: Reihenfolge per Ziehen, an/aus per Häkchen, zusätzliche Stationen für Formen derselben Art.
     Grund-Reihenfolge und An/Aus gelten für alle Pokémon (S.stnOrd, S.stn); Form-Stationen gehören zum Pokémon (S.stl[id]). */
  const BASEK=['orig','shiny','art','px','3d'],RL={custom:'Custom',orig:'Original',shiny:'Shiny'},SRCN={art:'Artwork',px:'Pixel','3d':'3D'},LET2='ABCD',
    KMAP={orig:['orig','art'],shiny:['shiny','art'],art:['custom','art'],px:['custom','px'],'3d':['custom','3d']};
  // Eintrag: Grund-Station {k,on} oder freie Station {f?(Form, sonst dieses Pokémon),r,s,v?,on}; beide optional side (Abzweig) und v (Farbvariante)
  const norm=o=>{const[r,s2]=o.k?KMAP[o.k]:[o.r,o.s],f=o.f||HM();return{f,r,s:s2==='px'&&o.pv&&o.pv!==pxOpt(f)[0]?'px:'+o.pv:s2,v:o.v};};
  const nVars=f=>f===P.id?P.vars.length:((((S.per||{})[f]||{}).vars)||[0]).length,curV=f=>f===P.id?P.cur:(((S.per||{})[f]||{}).cur||0);
  const stNA=o=>{const t=norm(o);return isPx(t.s)&&t.f>649;};
  function stlGet(){if(!P)return[];const x=(S.stl||{})[HM()];if(x&&x.length)return x.map(o=>Object.assign({},o));
    const ord=Array.isArray(S.stnOrd)&&S.stnOrd.length===BASEK.length?S.stnOrd:BASEK;return ord.map(k=>({k,on:stOn(k)}));}
  function stlSave(L){if(!L.some(o=>o.on&&!stNA(o))){const o=L.find(o=>!stNA(o));if(o)o.on=true;}
    S.stnOrd=L.filter(o=>o.k).map(o=>o.k);S.stn=S.stn||{};L.forEach(o=>{if(o.k)S.stn[o.k]=!!o.on;});S.stl=S.stl||{};
    if(L.some(o=>!o.k||o.side||o.wp||o.dr||o.v!=null||o.pv))S.stl[HM()]=L;else delete S.stl[HM()];save();stlUI();if(!T.busy)T.reset();}
  /* v642 ◐ Direkt enthüllen (o.dr, nur Custom-Karten, Standard aus; Idee des Nutzers für einen schnelleren Start): die Station wischt an Ort und Stelle über
     die vorige herein (eigener Schritt, kein Liquid). Geht nur, wenn die vorige Station dasselbe Pokémon und dieselbe Quelle zeigt – sonst normaler Übergang. */
  const onL=()=>stlGet().filter(o=>o.on&&!stNA(o)),drOf=(a,b)=>{if(!a||!b||!b.dr)return false;const p=norm(a),q=norm(b);return q.r==='custom'&&p.f===q.f&&p.s===q.s;};
  // Direktstart: Original als erste Station, zweite wird direkt enthüllt → ohne Frage und Abzeichen, Mini-Kreise erst mit dem ersten Custom
  function qStart(){const L=onL();return L.length>1&&norm(L[0]).r==='orig'&&drOf(L[0],L[1]);}
  // v570: Buchstabe der Variante auf der Bühne nur, wenn im Short noch eine Custom-Station desselben Pokémon mit derselben Quelle und anderer Variante steckt (Nutzer: „3D A“ ohne zweites 3D)
  function varDup(o){const t=norm(o),n=nVars(t.f),vo=Math.min(o.v??curV(t.f),n-1);
    return stlGet().some(x=>{if(!x.on||stNA(x))return false;const u=norm(x);return u.f===t.f&&u.r==='custom'&&u.s===t.s&&Math.min(x.v??curV(u.f),n-1)!==vo;});}
  function stName(o,stage){const t=norm(o),n=nVars(t.f),vl=t.r==='custom'&&o.v!=null&&n>1&&(!stage||varDup(o))?' '+LET2[Math.min(o.v,n-1)]:'';
    const sn=isPx(t.s)?'Pixel'+(o.pv&&!stage?' ('+(PXV.find(q=>q[0]===o.pv)||PXV[0])[1]+')':''):SRCN[t.s];
    return(t.f!==HM()?nm(t.f)+' · ':'')+(t.r==='custom'?'Custom · '+sn:RL[t.r]+(t.s!=='art'?' · '+sn:''))+vl;}
  // kürzerer Name auf der Bühne: bei Formen nur der Formname (+ Rolle/Quelle, wenn nicht Custom · Artwork)
  function stStage(o){const t=norm(o);if(t.f===HM())return stName(o,1);const n=nVars(t.f);return nm(t.f)+(t.r!=='custom'?' · '+RL[t.r]:'')+(t.s!=='art'?' · '+SRCN[t.s]:'')+(t.r==='custom'&&o.v!=null&&n>1&&varDup(o)?' '+LET2[Math.min(o.v,n-1)]:'');}
  // Station mit beliebigem Pokémon (v564, Nutzer: im Bisasam-Short auch Bisaflor zeigen, bei Solgaleo die Necrozma-Fusion): „＋ Anderes Pokémon …“
  // in der Auswahl → Namensfeld (Arten + Formen). Das Pokémon wird wie eine Form zur Station (o.f), bekommt sein eigenes Preset S.per[f] und steht
  // in „Gespeicherte Shorts“ unter dem Short (shorts() kids). Pokémon, die schon als Station im Short stecken, stehen gleich in der Auswahl.
  let STXX=0;
  const formCands=()=>{if(!P)return[];const sp=spOf(HM()),L=[[sp,HBW.nameOf(sp)+' (Normalform)']].concat((FOF.get(sp)||[]).map(f=>[f[0],f[2]]));
    const ex=[...new Set([...(S.stl&&S.stl[HM()]||[]).map(o=>o.f).filter(Boolean),STXX].filter(Boolean))];ex.forEach(f=>{if(!L.some(x=>x[0]===f))L.push([f,nm(f)]);});return L.filter(x=>x[0]!==HM());};
  function allNames(){const d=$('allN');if(d.childElementCount)return;HBW.names().then(list=>{d.innerHTML=list.map(x=>`<option value="${HBW.esc(x[1])}">`).join('')+FORMS.map(f=>`<option value="${HBW.esc(f[2])}">`).join('');}).catch(()=>{});}
  function stxPick(){const id=idOfQ($('stxQ').value);if(!id||!(id<=1025||FBY.has(id))){T.status('Pokémon nicht gefunden – Name aus der Liste wählen.');return;}
    STXX=id;$('stxQW').hidden=true;$('stxQ').value='';stlUI();$('stxF').value=String(id);stxOpts();}
  function stlUI(){
    cardsUI();if(!P)return;const keep=$('stxF').value;
    $('stxF').innerHTML=`<option value="0">${HBW.esc(nm(HM()))}</option>`+formCands().map(([id,n])=>`<option value="${id}">${HBW.esc(n)}</option>`).join('')+'<option value="q">＋ Anderes Pokémon …</option>';
    if([...$('stxF').options].some(q=>q.value===keep))$('stxF').value=keep;stxOpts();}
  function stxOpts(){if(!P)return;const f=+$('stxF').value||HM(),kr=$('stxR').value,px=f<=649;
    const O=[['custom|art','Custom · Artwork'],['custom|px','Custom · Pixel'],['custom|3d','Custom · 3D'],['orig|art','Original · Artwork'],['orig|px','Original · Pixel'],['orig|3d','Original · 3D'],['shiny|art','Shiny · Artwork'],['shiny|px','Shiny · Pixel'],['shiny|3d','Shiny · 3D']].filter(o=>px||!o[0].endsWith('|px'));
    $('stxR').innerHTML=O.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('');if(O.some(o=>o[0]===kr))$('stxR').value=kr;
    const kp=$('stxP').value,isP=$('stxR').value.endsWith('|px');$('stxP').hidden=!isP;$('stxP').innerHTML=PXV.filter(o=>f<=o[3]).map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('');$('stxP').value=[...$('stxP').options].some(q=>q.value===kp)?kp:pxOpt(f)[0];
    const n=nVars(f),cu=$('stxR').value.startsWith('custom'),nw=n<4;$('stxV').hidden=!(cu&&(n>1||nw));$('stxV').innerHTML=[...Array(n)].map((_,i)=>`<option value="${i}">Variante ${LET2[i]}</option>`).join('')+(nw?'<option value="n">＋ neue Variante</option>':'');$('stxV').value=String(curV(f));}
  $('stxF').onchange=()=>{if($('stxF').value==='q'){$('stxQW').hidden=false;allNames();$('stxF').value='0';$('stxQ').focus();}else $('stxQW').hidden=true;stxOpts();};$('stxR').onchange=stxOpts;
  $('stxQGo').onclick=stxPick;$('stxQ').onchange=stxPick;$('stxQ').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();stxPick();}};
  $('stxGo').onclick=()=>{if(T.busy||!P)return;const f=+$('stxF').value,[r,src]=$('stxR').value.split('|'),o={r,s:src,on:true};if(f)o.f=f;
    const tf=f||HM();if(r==='custom'){const vs=$('stxV').value;if(vs==='n')o.vNew=true;else o.v=nVars(tf)>1?+vs||0:0;}   // neue Variante entsteht beim Öffnen der Karte (dann ist ihr Pokémon geladen)
    if(src==='px')o.pv=$('stxP').value;const L=stlGet();L.push(o);ADD=false;STXX=0;$('stxQW').hidden=true;$('stxBar').hidden=true;
    if(r==='custom'){S.stl=S.stl||{};S.stl[HM()]=L;save();editCard(L.length-1);}else stlSave(L);};   // neue Custom-Karte gleich zum Bearbeiten öffnen
  $('palL').querySelectorAll('button').forEach(b=>b.onclick=()=>{S.palL=b.dataset.l;save();uiAll();J.nodes.forEach(n=>{n.pl=null;});});
  ['fxH','fxP','fxN'].forEach(k=>$(k).onchange=()=>{if(T.busy){$(k).checked=!!S[k];return;}S[k]=$(k).checked;save();});   // v571: Effekte, Standard aus
  $('fxWs').onchange=()=>{S.fxWs=$('fxWs').value;save();};delete S.fxW;   // v572: Wischer je Station (Menü ⋯), hier nur das Aussehen
  $('pal').onchange=()=>{if(T.busy){$('pal').checked=!!S.pal;return;}S.pal=$('pal').checked;save();sndUI();T.reset();};
  $('trans').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(T.busy)return;S.trans=b.dataset.t;save();uiAll();T.reset();});
  $('lqS').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(T.busy||!P)return;const q=+b.dataset.q;S.lqS=S.lqS||{};if(q)S.lqS[HM()]=q;else delete S.lqS[HM()];
    if(!Object.keys(S.lqS).length)delete S.lqS;save();uiAll();T.updDur();if(T.clipList)T.clipList();});
  $('title').oninput=()=>{S.title=$('title').value;save();setTitle();};
  $('sOn').onchange=()=>{S.sOn=$('sOn').checked;save();if(S.sOn)au();else bgStop(.3);};
  $('vol').oninput=()=>{S.vol=+$('vol').value;save();if(MG)MG.gain.value=S.vol/100;};
  function sndUI(){$('spre').querySelectorAll('button').forEach(b=>{const p=SPRE[b.dataset.p][1];b.classList.toggle('on',SEV.every(([k])=>sv(k)===p[k]));});
    $('sndMix').textContent=$('spre').querySelector('button.on')?'':S.sv&&Object.keys(S.sv).length?'eigene Mischung':'Standard';
    $('sndL').querySelectorAll('.cs-sndR').forEach(r=>{const k=r.dataset.k;r.querySelector('select').value=sv(k);r.querySelector('input').value=(S.sl||{})[k]??100;
      r.hidden=(k==='liquid'&&S.trans==='cloud')||(k==='fly'&&S.trans!=='cloud')||(k==='pal'&&!S.pal);});
    $('bg').value=BGM[S.bgm]?S.bgm:'off';$('bgV').value=S.bgV??40;$('bgT').textContent=BG&&BG.test?'■ Stopp':'▶ Probe';}
  $('spre').querySelectorAll('button').forEach(b=>b.onclick=()=>{S.sv=Object.assign({},SPRE[b.dataset.p][1]);save();sndUI();playEv('reveal',{},true);});
  $('sndL').querySelectorAll('.cs-sndR').forEach(r=>{const k=r.dataset.k,o=k==='liquid'?{get m(){return lqT().m/1000;},get f(){return lqT().f/1000;}}:k==='fly'?{d:1.73}:k==='pal'?{d:1.15,n:5}:{};
    r.querySelector('select').onchange=e=>{S.sv=Object.assign({},S.sv);S.sv[k]=e.target.value;save();sndUI();playEv(k,o,true);};
    r.querySelector('input').oninput=e=>{S.sl=Object.assign({},S.sl);S.sl[k]=+e.target.value;save();};
    r.querySelector('input').onchange=()=>playEv(k,o,true);
    r.querySelector('button').onclick=()=>playEv(k,o,true);});
  $('bg').onchange=()=>{S.bgm=$('bg').value;save();if(BG&&BG.test){bgStart(true);if(BG)BG.test=1;}sndUI();};
  $('bgV').oninput=()=>{S.bgV=+$('bgV').value;save();bgVol();};
  $('bgT').onclick=()=>{if(BG&&BG.test)bgStop(.5);else{bgStart(true);if(BG){BG.test=1;const B=BG;setTimeout(()=>{if(BG===B){bgStop(1.5);sndUI();}},12000);}}sndUI();};
  function uiAll(){if(EYE)setEye(false);eyeUI();formUI();$('src').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.s===S.src));
    {const a=$('alt');if(a)a.hidden=!P||P.id>649||srcOf(P.id)!=='px';if(!$('pxv').hidden){if(!P||P.id>649)$('pxv').hidden=true;else pxvUI();}}
    $('srcHint').textContent=P&&SRC[S.src].max&&P.id>SRC[S.src].max?'Pixel nur bis Gen 5 – hier 3D.':'';
    if(P)srcInfo(P.id,srcOf(P.id)).then(i=>{if(srcOf(P.id)==='3d')$('srcHint').textContent=($('srcHint').textContent?$('srcHint').textContent+' ':'')+'3D: '+i.game;});
    $('pal').checked=!!S.pal;['fxH','fxP','fxN'].forEach(k=>$(k).checked=!!S[k]);$('fxWs').value=S.fxWs||'rb';$('palL').hidden=!S.pal;$('palL').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.l===palL()));stlUI();$('trans').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t===(S.trans||'liquid')));$('lqBar').hidden=S.trans==='cloud';$('lqS').querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.q===lqI()));$('title').value=S.title||'';
    $('sOn').checked=!!S.sOn;$('prot').checked=S.prot!==false;$('vol').value=S.vol??70;sndUI();
    varsUI();swUI();preUI();recentUI();}
  /* Presets */
  // Gespeicherte Shorts (v538): ein Eintrag je Short. Formen, die nur als Station in einem Short stecken (S.stl[home] mit f), erscheinen nicht einzeln,
  // sondern unter ihrem Short. Ihre Farben bleiben technisch eigene Presets (S.per[form]) – nur Anzeige, Löschen und Export laufen gemeinsam.
  function shorts(){const stl=S.stl||{},kids=new Map(),homes=new Set(Object.keys(S.per).map(Number));
    Object.keys(stl).forEach(h=>{h=+h;const ch=[...new Set((stl[h]||[]).filter(o=>o.f&&o.f!==h).map(o=>o.f))].filter(f=>S.per[f]);if(ch.length){kids.set(h,ch);homes.add(h);}});
    const inner=new Set();kids.forEach(ch=>ch.forEach(f=>{if(!(stl[f]&&stl[f].length))inner.add(f);}));
    const t=id=>(S.per[id]&&(S.per[id].t0||S.per[id].t))||0;
    return[...homes].filter(h=>!inner.has(h)).map(h=>({h,kids:kids.get(h)||[]})).sort((a,b)=>t(a.h)-t(b.h));}
  // 🎬 gedreht (v564, Nutzer: aufgenommene/hochgeladene Shorts aus dem Blickfeld, Presets bleiben): S.shot[home]=Zeitpunkt. Solche Shorts stehen nicht
  // mehr in der Liste, sondern im aufklappbaren „Archiv“ darunter (neueste zuerst); ↩ holt sie zurück. Nur Anzeige – S.per/S.stl bleiben unberührt.
  let ARCH=false;
  function preUI(){const L=$('preList'),A=shorts(),sh=h=>S.shot&&S.shot[h],G=A.filter(g=>!sh(g.h)),R=A.filter(g=>sh(g.h)).sort((a,b)=>sh(b.h)-sh(a.h));
    if(!A.length){L.innerHTML='<p class="hint" style="margin:4px 0">Noch keine.</p>';return;}
    const item=({h,kids},ar)=>{const n=(S.stl&&S.stl[h]?S.stl[h]:[]).filter(o=>o.on).length,nv=((S.per[h]||{}).vars||[]).length;
      const dn=S.done&&S.done[h],d=ar?new Date(sh(h)):null;
      return `<div class="cs-preI${HOME===h?' cur':''}${dn&&!ar?' done':''}${ar?' arch':''}" data-id="${h}"><img src="${HBW.SPR+h}.png" alt=""><span><b>${HBW.esc(nm(h))}</b>`+
        (kids.length?`<small class="k">+ ${HBW.esc(kids.map(nm).join(', '))}</small>`:'')+`<small>${ar?'<i class="gd">🎬 '+d.getDate()+'.'+(d.getMonth()+1)+'.</i> · ':dn?'<i class="ok">✓ fertig</i> · ':''}${n?n+' Stationen · ':''}${nv||1} Variante${nv>1?'n':''}</small></span><span class="bt">`+
        (ar?`<button class="un" title="Zurück in die Liste">↩</button>`:`<button class="dn" title="${dn?'Doch nicht fertig':'Als fertig markieren'}">${dn?'✓':'○'}</button><button class="sh" title="Als gedreht markieren – kommt ins Archiv">🎬</button>`)+`<button class="x">✕</button></span></div>`;};
    L.innerHTML=(G.length?G.map(g=>item(g,0)).join(''):'<p class="hint" style="margin:4px 0">Alle Shorts sind gedreht 🎉</p>')+
      (G.length>1?`<p class="hint" style="margin:6px 0 0">${G.filter(g=>S.done&&S.done[g.h]).length} von ${G.length} fertig · ○/✓ = als fertig markieren · 🎬 = gedreht → Archiv</p>`:'')+
      (R.length?`<button class="cs-archT" type="button">${ARCH?'▾':'▸'} Archiv – gedreht (${R.length})</button>`+(ARCH?R.map(g=>item(g,1)).join(''):''):'');
    const at=L.querySelector('.cs-archT');if(at)at.onclick=()=>{ARCH=!ARCH;preUI();};
    L.querySelectorAll('.cs-preI').forEach(el=>{const id=+el.dataset.id;el.onclick=e=>{const x=e.target.closest('.x');
      if(e.target.closest('.dn')){S.done=S.done||{};if(S.done[id])delete S.done[id];else S.done[id]=Date.now();save();preUI();return;}   // ✓ fertig (v551, Überblick bei vielen Shorts)
      if(e.target.closest('.sh')){S.shot=S.shot||{};S.shot[id]=Date.now();save();preUI();$('preMsg').textContent=nm(id)+' ist jetzt im Archiv (gedreht) – Farben und Stationen bleiben erhalten.';return;}
      if(e.target.closest('.un')){if(S.shot)delete S.shot[id];save();preUI();return;}
      if(x){if(x.classList.contains('sure')){delShort(id);}else{x.classList.add('sure');x.textContent='Löschen?';setTimeout(()=>{x.classList.remove('sure');x.textContent='✕';},2500);}return;}
      if(HOME!==id)go(id);};});}
  // Short löschen: eigenes Preset + Stationen + Formen darin (sofern kein anderer Short sie nutzt)
  function delShort(h){const g=shorts().find(x=>x.h===h),stl=S.stl||{};delete S.per[h];
    (g?g.kids:[]).forEach(f=>{const used=Object.keys(stl).some(o=>+o!==h&&(stl[o]||[]).some(q=>q.f===f));if(!used&&!(stl[f]&&stl[f].length))delete S.per[f];});
    delete stl[h];if(S.done)delete S.done[h];if(S.shot)delete S.shot[h];if(S.lqS)delete S.lqS[h];save();preUI();}
  $('exp').onclick=()=>{const d=new Date(),ds=d.toISOString().slice(0,10),txt=JSON.stringify({app:'handlebart',kind:'custom-shiny',version:1,per:S.per,stl:S.stl||{},done:S.done||{},shot:S.shot||{},lqS:S.lqS||{}});
    if(typeof hbSaveFile==='function')hbSaveFile('custom-shiny-'+ds+'.json',txt);$('preMsg').textContent=shorts().length+' Shorts exportiert.';};
  $('imp').onclick=()=>$('file').click();
  $('file').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;f.text().then(t=>{const j=JSON.parse(t);if(!j||j.kind!=='custom-shiny'){$('preMsg').textContent='Keine Custom-Shiny-Datei.';return;}
    let n=0,u=0,k=0;const took=new Set();Object.keys(j.per).forEach(id=>{const a=j.per[id],b=S.per[id],w=o=>o.t||o.t0||0;if(b&&w(b)>=w(a)){k++;return;}b?u++:n++;S.per[id]=a;took.add(+id);});
    S.stl=S.stl||{};Object.keys(j.stl||{}).forEach(h=>{if(!S.stl[h]||took.has(+h))S.stl[h]=j.stl[h];});   // Stationen eines Shorts kommen mit (seit v538)
    if(j.done){S.done=S.done||{};Object.keys(j.done).forEach(h=>{if(S.per[h]&&!S.done[h])S.done[h]=j.done[h];});}   // fertig-Markierung kommt mit
    if(j.lqS){Object.keys(j.lqS).forEach(h=>{if(S.per[h]&&!(S.lqS&&S.lqS[h])&&LQT[j.lqS[h]]){S.lqS=S.lqS||{};S.lqS[h]=j.lqS[h];}});}   // Liquid-Tempo kommt mit (v620)
    if(j.shot){S.shot=S.shot||{};Object.keys(j.shot).forEach(h=>{if((S.per[h]||(S.stl&&S.stl[h]))&&!S.shot[h])S.shot[h]=j.shot[h];});}   // gedreht/Archiv kommt mit (v564)
    save();preUI();
    $('preMsg').textContent=`Übernommen: ${n} neu, ${u} aktualisiert, ${k} unverändert.`;if(P&&S.per[P.id])go(P.id);}).catch(()=>{$('preMsg').textContent='Datei konnte nicht gelesen werden.';});};

  /* ---------- Antippen / Vergleichen auf der Bühne ---------- */
  let hlTimer=0;
  // Gruppen/Details für das gerade sichtbare Einzelbild (für Aufleuchten und Antippen)
  /* Echte Flächenanteile: Pixel des Bildes zählen (statt g.n – das sind Stichproben-Zählungen der Erkennung; abgetrennte Stellen hatten dort
     früher die volle Pixelzahl und wirkten dadurch viel zu groß). 3D live: keine Einzelbilder → null (dort gibt es kein Abtrennen, g.n passt). */
  const CNT=new Map();
  async function surfCounts(src){if(!P)return null;const v=V(),F=FF(v,src),G=GG(v,src),ey=EY(v,src),ps={g:G,F,ey};if(!F||!F.length)return null;
    const key=P.id+'|'+src+'|'+(src==='px'?pxOpt(P.id)[0]:'')+'|'+G.length+'|'+JSON.stringify(F.map(f=>f.gi))+'|'+JSON.stringify(ey||0);if(CNT.has(key))return CNT.get(key);
    const pr=await getPair(P.id,src),f0=pr&&pr.n&&pr.n.frames&&pr.n.frames[0];if(!f0||!f0.img)return null;
    const res=process(f0.img,pr.pair&&pr.s.frames[0]?pr.s.frames[0].img:null,ps,null,popts(src,pr)),gs=new Map();F.forEach((f,i)=>f.gi.forEach(g=>gs.set(g,i)));
    // 🪄 abgetrennte 3D-Stellen (r3) werden nie per Farbe zugeordnet → hier wie im Shader über ihren Bereich in diesem Bild zählen (v559; vorher immer < 0,1 %)
    const rv=new Int16Array(res.G.length).fill(-1),W0=f0.img.width,H0=f0.img.height;if(G.some(g=>g.r3)){const op=res.G.reduce((a,x)=>a+(x>=0?1:0),0),b=eyeBox(W0,H0,res.G),far=Math.max(3,Math.round(Math.max(b.bw,b.bh)*0.15));let nr=0;
      G.forEach((g,gi)=>{if(!g.r3||nr>=8)return;nr++;const k=gs.get(gi);if(k===undefined)return;const e=g.r3,cc=regCell(W0,H0,res.G,res.ent,b.x0+e.c[0]*b.bw,b.y0+e.c[1]*b.bh,e.l,far,e.n,op,e.t);if(cc)for(const i of cc)if(rv[i]<0)rv[i]=k;});}
    const c=new Array(F.length).fill(0),eb=new Map();for(let i=0;i<res.G.length;i++){const g=res.G[i];if(g<0)continue;const k=rv[i]>=0&&!(res.eye&&res.eye[i])?rv[i]:gs.get(g);if(k!==undefined)c[k]++;
      if(k!==undefined&&res.eye&&res.eye[i]&&res.ent[i]){let q=eb.get(k);if(!q){q={n:0,m:[0,0,0]};eb.set(k,q);}q.n++;const l=res.ent[i].l;q.m[0]+=l[0];q.m[1]+=l[1];q.m[2]+=l[2];}}   // 👁 Augen-Pixel je Fläche (Farbkreis, v558)
    c.eye=[...eb].map(([k,q])=>({i:k,n:q.n,m:q.m.map(x=>x/q.n)}));
    if(CNT.size>20)CNT.clear();CNT.set(key,c);return c;}
  const cntNow=src=>{if(!P)return null;const v=V(),F=FF(v,src),G=GG(v,src);return CNT.get(P.id+'|'+src+'|'+(src==='px'?pxOpt(P.id)[0]:'')+'|'+G.length+'|'+JSON.stringify(F.map(f=>f.gi)))||null;};
  async function classify(){const src=srcOf(P.id),pr=await getPair(P.id,src),fi=MAIN.fi%pr.n.frames.length;
    return{pr,m:pr.n,res:process(pr.n.frames[fi].img,pr.pair?pr.s.frames[fi].img:null,PS(V(),src),null,popts(src,pr))};}
  function hlLive(r,par){const L=r.live,c=GL.render(L.n.front,L.s&&L.s.k===L.n.k?L.s.front:null,L.n.ver,par,par&&par.rg?eyeLive(L,Object.assign({},par,{ey:null})):null,mkLive(L,par));if(!c)return;const x=hl.getContext('2d');x.clearRect(0,0,hl.width,hl.height);
    const{dx,dy,sc}=MAIN.box;x.drawImage(c,r.bx,r.by,r.bw,r.bh,dx,dy,r.bw*sc,r.bh*sc);hl.classList.remove('go');void hl.offsetWidth;hl.classList.add('go');clearTimeout(hlTimer);hlTimer=setTimeout(hlOff,1600);}
  async function hlOn(i){if(!P||T.stepIdx>=0)return;if(!MAIN.r||!MAIN.box)return;
    if(MAIN.r.live){const r=MAIN.r;hlLive(r,liveParams(r.pr,null,i));return;}
    const{m,res}=await classify(),c=hl,x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);
    const mk=new ImageData(m.W,m.H),o=mk.data;let hit=0;
    const set=new Set(P.F[i]?P.F[i].gi:[]);for(let j=0;j<res.G.length;j++){if(!set.has(res.G[j]))continue;const p=j*4;if(res.det[j]){o[p]=255;o[p+1]=80;o[p+2]=80;o[p+3]=150;}else{o[p]=o[p+1]=o[p+2]=255;o[p+3]=230;hit++;}}
    const t=tmp(m.W,m.H);t.x.clearRect(0,0,m.W,m.H);t.x.putImageData(mk,0,0);const{dx,dy,sc}=MAIN.box;x.imageSmoothingEnabled=false;x.drawImage(t.c,m.bx,m.by,m.bw,m.bh,dx,dy,m.bw*sc,m.bh*sc);
    hl.classList.remove('go');void hl.offsetWidth;hl.classList.add('go');clearTimeout(hlTimer);hlTimer=setTimeout(hlOff,1600);}
  function hlDet(res,m,j0){const x=hl.getContext('2d');x.clearRect(0,0,hl.width,hl.height);const mk=new ImageData(m.W,m.H),o=mk.data;
    for(let j=0;j<res.det.length;j++)if(res.det[j]){const p=j*4;o[p]=255;o[p+1]=80;o[p+2]=80;o[p+3]=220;}
    const t=tmp(m.W,m.H);t.x.clearRect(0,0,m.W,m.H);t.x.putImageData(mk,0,0);const{dx,dy,sc}=MAIN.box;x.imageSmoothingEnabled=false;x.drawImage(t.c,m.bx,m.by,m.bw,m.bh,dx,dy,m.bw*sc,m.bh*sc);
    hl.classList.remove('go');void hl.offsetWidth;hl.classList.add('go');clearTimeout(hlTimer);hlTimer=setTimeout(hlOff,1600);}
  function hlOff(){hl.classList.remove('go');}
  let pressT=0,pressed=false;
  main.addEventListener('pointerdown',e=>{if(!P||T.busy||T.stepIdx>=0)return;pressed=false;clearTimeout(pressT);if(CUT||EYE){try{main.setPointerCapture(e.pointerId);}catch(x){}loupeAt(e);return;}
    pressT=setTimeout(async()=>{pressed=true;const r=await render(P.id,srcOf(P.id),'orig');MAIN.r=r;MAIN.dirty=true;setLab('Original','o');},280);});
  const up=async e=>{if(!P||T.busy||T.stepIdx>=0)return;clearTimeout(pressT);
    if(pressed){pressed=false;preview();return;}
    // kurzer Tipp: Farbgruppe an dieser Stelle
    const r=MAIN.r,b=MAIN.box;if(!r||!b)return;const rc=cv.getBoundingClientRect(),k=cv.width/rc.width;
    const px=Math.floor(((e.clientX-rc.left)*k-b.dx)/b.sc+r.bx),py=Math.floor(((e.clientY-rc.top)*k-b.dy)/b.sc+r.by);
    if(r.live){const L=r.live,pr=r.pr;if(px<0||py<0||px>=r.W||py>=r.H||L.n.k<0)return;
      if(EYE){loupe.style.display='none';const f=liveFrame(L),cur=eyL(),ec=cur.length?eyeRun(f.W,f.H,f.G,f.ent,cur,f.op).cells:null;
        doEye({G:f.G,ent:f.ent,ecell:ec},{W:f.W,H:f.H,bx:r.bx,by:r.by,bw:r.bw,bh:r.bh,live:1},py*f.W+px,px,py);return;}
      const d=L.n.fx.getImageData(px,py,1,1).data;if(d[3]<40){SEL=-1;swUI();return;}
      const e=L.s&&L.s.k===L.n.k?L.s.fx.getImageData(px,py,1,1).data:null,nl=lab(d[0],d[1],d[2]),sl=e&&e[3]>25?lab(e[0],e[1],e[2]):null;
      let gi=0,bd=1e9;const FT=CG()[0]&&CG()[0].f?feat(nl,sl):null;CG().forEach((g,i)=>{if(g.r3)return;const x=FT?fd(FT,g.f):sl?jd(nl,sl,g,0.3):2*dist(nl,g.m);if(x<bd){bd=x;gi=i;}});if(mkOn(CG())&&L.mk&&L.n.k>=0){const m=mkGi(L,px,py);if(m>=0)gi=m;}let fi=P.F.findIndex(f=>f.gi.includes(gi));
      {const em=eyeLive(L,r.par);if(em&&px>=em.x&&py>=em.y&&px<em.x+em.w&&py<em.y+em.h){const mv=em.d[(py-em.y)*em.w+px-em.x];   // abgetrennte Stelle → ihre Fläche
        if(mv&&mv<255&&r.par&&r.par.rg&&r.par.rg[mv-1]){const ri=CG().findIndex(g=>g.r3&&g.r3.c===r.par.rg[mv-1].c);const f2=P.F.findIndex(f=>f.gi.includes(ri));if(f2>=0)fi=f2;}}}
      if(CUT){loupe.style.display='none';doCut3d(L,r,px,py);return;}
      if(S.prot!==false&&liveProt(pr,PS(V(),srcOf(P.id))).has(fi)){SEL=-1;swUI();T.status('Geschütztes Detail (z. B. Auge) – bleibt original. Zum Umfärben „Augen & Glanzpunkte original lassen“ ausschalten.');hlLive(r,liveParams(pr,null,fi));return;}
      if(JOIN){doJoin(fi);return;}SEL=fi;swUI();hlOn(SEL);return;}
    const{m,res}=await classify();if(px<0||py<0||px>=m.W||py>=m.H)return;
    const j=py*m.W+px;if(EYE){loupe.style.display='none';doEye(res,m,j,px,py);return;}if(res.G[j]<0){SEL=-1;swUI();return;}
    if(res.eye&&res.eye[j]){SEL=-1;swUI();T.status('👁 Von dir festgelegtes Auge – bleibt original. Zum Freigeben 👁 und nochmal antippen.');hlDet({det:res.eye},m);return;}
    if(res.det[j]&&S.prot!==false){SEL=-1;swUI();T.status('Geschütztes Detail (z. B. Auge) – bleibt original. Zum Umfärben „Augen & Glanzpunkte original lassen“ ausschalten.');hlDet(res,m,j);return;}
    if(CUT){doCut(res,m,j);return;}
    const fi=P.F.findIndex(f=>f.gi.includes(res.G[j]));if(JOIN){doJoin(fi);return;}SEL=fi;swUI();hlOn(SEL);
    const ctrl=$('ed');T.unfold(ctrl);if(ctrl.scrollIntoView)ctrl.scrollIntoView({block:'nearest',behavior:'smooth'});};
  main.addEventListener('pointerup',up);main.addEventListener('pointercancel',()=>{loupe.style.display='none';clearTimeout(pressT);if(pressed){pressed=false;preview();}});

  /* ---------- Vorschaubilder der Karten (zeigen die Custom-Fassung jeder Quelle) ---------- */
  // Karte, die gerade bearbeitet wird: gleiches Pokémon, gleiche Quelle (bei Pixel: gerade gewähltes Sprite), gleiche Variante
  function activeIdx(L){if(!P)return-1;L=L||stlGet();return L.findIndex(o=>{const t=norm(o);return t.f===P.id&&t.r==='custom'&&t.s===srcOf(P.id)&&(t.v??P.cur)===P.cur;});}
  // Karten, die bisher der Bearbeitung „folgten“ (ohne feste Variante / festes Sprite), auf den jetzigen Stand festlegen
  function pin(L,f){const cv=curV(f),pv=f<=649?pxOpt(f)[0]:null;L.forEach(o=>{const t=norm(o);if(t.f!==f)return;if(t.r==='custom'&&o.v==null)o.v=cv;if(isPx(t.s)&&!o.pv&&pv)o.pv=pv;});}
  async function editCard(i){if(!P||(T.busy&&T.stepIdx>=0))return;for(let w=0;T.busy&&w<200;w++)await HBW.sleep(30);if(T.busy)return;const L=stlGet(),o=L[i];if(!o)return;const t=norm(o);
    if(t.r!=='custom'){T.status(RL[t.r]+' zeigt die echten Farben – einfärben lassen sich nur Custom-Karten.');return;}
    if(stNA(o)){T.status('Pixel-Sprites gibt es nur bis Gen 5.');return;}
    pin(L,t.f);S.stl=S.stl||{};S.stl[HM()]=L;save();const o2=L[i];
    if(t.f!==P.id){try{await loadMon(t.f);}catch(e){T.status(lerr(e,t.f));return;}}
    if(o2.vNew){delete o2.vNew;if(P.vars.length<4){const nv={n:'',t:[],lock:[],sep:V().sep!==false};dice(nv,'harm');P.vars.push(nv);relabel();}o2.v=P.vars.length-1;S.stl[HM()]=L;save();}
    S.src=isPx(t.s)?'px':t.s;SEL=-1;if(S.src==='px'&&o2.pv&&pxOpt(P.id)[0]!==o2.pv){await setPxv(o2.pv,true);}
    if(o2.v!=null&&o2.v<P.vars.length)P.cur=o2.v;$('pxv').hidden=true;save();perTouch();uiAll();T.reset();
    const st=T.stage;if(st&&st.scrollIntoView)st.scrollIntoView({block:'start',behavior:'smooth'});}
  function cardName(o){const t=norm(o),sn=isPx(t.s)?'Pixel':SRCN[t.s];return(t.r==='custom'?'Custom':RL[t.r])+' · '+sn;}
  function cardSub(o){const t=norm(o),a=[];if(stNA(o))return'gibt es nur bis Gen 5';if(t.f!==HM())a.push(nm(t.f));
    if(isPx(t.s))a.push((PXV.find(q=>q[0]===(o.pv||pxOpt(t.f)[0]))||PXV[0])[1]);if(t.r==='custom'&&nVars(t.f)>1)a.push('Variante '+LET2[Math.min(t.v??curV(t.f),nVars(t.f)-1)]);
    if(!o.on)a.push('aus');return a.join(' · ');}
  let ADD=false,CDRAG=false,MENU=-1;
  function cardsUI(){const box=$('cards');if(!box)return;if(!P){box.innerHTML='';return;}const L=stlGet(),ai=activeIdx(L);
    box.innerHTML=L.map((o,i)=>{const t=norm(o),na=stNA(o);return `<div class="cs-card${i===ai?' on':''}${i===MENU?' mo':''}${o.on&&!na?'':' off'}${t.r!=='custom'?' ro':''}${o.side?' sd':''}${na?'':' ld'}" data-i="${i}"><canvas width="200" height="200"></canvas><b>${HBW.esc(cardName(o))}</b><small>${HBW.esc(cardSub(o))}</small>${o.side?'<span class="sdm" title="Abzweig">↱</span>':''}${(o.wp||o.dr)&&(t.r==='custom'||t.r==='orig')?'<span class="wpm'+(o.dr?' dr':'')+'" title="'+(o.dr?'Direkt enthüllen':t.r==='orig'?'Original ◐ Shiny in einer Station':'Vorher/Nachher-Wischer')+'">'+(o.dr?'◐ direkt':'◐')+'</span>':''}<span class="mn" title="Optionen: an/aus, Abzweig, Variante">⋯</span></div>`;}).join('')+
      `<div class="cs-card add${ADD?' on':''}" id="shiny-cAdd"><span class="pl">＋</span><b>Station</b><small>hinzufügen</small></div>`;
    $('cAdd').onclick=()=>{if(T.busy)return;ADD=!ADD;$('stxBar').hidden=!ADD;$('cAdd').classList.toggle('on',ADD);if(ADD){stxOpts();$('stxBar').scrollIntoView({block:'nearest',behavior:'smooth'});}};
    box.querySelectorAll('.cs-card[data-i]').forEach(el=>{const i=+el.dataset.i;
      el.addEventListener('pointerdown',e=>{if(T.busy||e.button>0)return;const sx=e.clientX,sy=e.clientY;let moved=false;CDRAG=false;
        // ⋯ = Menü: eigene Trefferfläche oben rechts (44×40 px) und Auswertung hier beim Loslassen – am iPhone kam der Klick auf das kleine ⋯ nie an, es öffnete die Karte (v548)
        const rb=el.getBoundingClientRect(),hitMn=!!e.target.closest('.mn')||(sx>rb.right-44&&sy<rb.top+40);
        const tm=hitMn?0:setTimeout(()=>{CDRAG=true;el.classList.add('lift');if(navigator.vibrate)navigator.vibrate(12);},380);   // gedrückt halten = Karte anheben
        const mv=ev=>{if(!CDRAG){if(Math.hypot(ev.clientX-sx,ev.clientY-sy)>10){moved=true;clearTimeout(tm);}return;}
          const tg=document.elementFromPoint(ev.clientX,ev.clientY),c=tg&&tg.closest('#shiny-cards .cs-card');
          if(c&&c!==el&&!c.classList.contains('add')){const b=c.getBoundingClientRect(),af=ev.clientX>b.left+b.width/2;const ref=af?c.nextElementSibling:c;if(ref!==el&&el.nextElementSibling!==ref)box.insertBefore(el,ref);}};
        const up=ev=>{clearTimeout(tm);document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up);
          if(CDRAG){CDRAG=false;el.classList.remove('lift');const ord=[...box.querySelectorAll('.cs-card[data-i]')].map(q=>+q.dataset.i);if(ord.some((v,j)=>v!==j)){const L2=stlGet();stlSave(ord.map(j=>L2[j]));}}
          else if(!moved&&ev.type==='pointerup'){if(hitMn){MENU=MENU===i?-1:i;cardsUI();}else editCard(i);}};
        document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);});
      el.addEventListener('contextmenu',e=>e.preventDefault());
      });
    menuUI();thumbs();thUI();}
  // Menü einer Karte (⋯): im Short an/aus, ↱ Abzweig, Farbvariante, entfernen – ersetzt die frühere Stationen-Liste unter „Short“ (v538)
  function drHint(L,o){const A=L.filter(x=>x.on&&!stNA(x)),i=A.indexOf(o);if(!drOf(A[i-1],o))return '⚠ Die Karte davor muss dasselbe Pokémon und dieselbe Quelle zeigen (z. B. beide Artwork) – sonst kommt der normale Übergang.';
    if(norm(A[i-1]).r==='shiny'&&i===2&&norm(A[0]).r==='orig')return 'Tipp für den schnellen Start: an der Original-Karte „◐ Mit Shiny“ einschalten, dann läuft auch das Shiny ohne Übergang.';
    return qStart()&&i===1?'Direktstart: ohne Abzeichen, die Frage steht ab Sekunde 0. '+(A[0].wp?'Tipps: Original, Shiny, Custom.':'Tipps: Original, Custom.'):'Wischt auf deinen Tipp über die vorige Station.';}
  function menuUI(){const m=$('cMenu');if(!m)return;const L=P?stlGet():[],o=L[MENU];if(!o){m.hidden=true;MENU=-1;return;}
    const t=norm(o),na=stNA(o),cu=t.r==='custom'&&!na,n=cu?nVars(t.f):0,cv=cu?Math.min(t.v??curV(t.f),n-1):0;m.hidden=false;
    m.innerHTML=`<b>${HBW.esc(stName(o))}</b><div class="bar"><button data-a="on" class="${o.on&&!na?'on':''}"${na?' disabled':''}>${o.on&&!na?'☑ Im Short':'☐ Ausgeblendet'}</button>`+
      (MENU?`<button data-a="side" class="${o.side?'on':''}" title="Station hängt rechts neben dem Weg: geht von der vorigen Station ab und führt hoch zur nächsten">↱ Abzweig</button>`:'')+
      (cu?`<button data-a="wp" class="${o.wp?'on':''}" title="Nach dem Ankommen: Wischer zeigt links das Original, rechts das Custom">◐ Vorher/Nachher</button>`:'')+
      (cu&&(MENU||o.dr)?`<button data-a="dr" class="${o.dr?'on':''}" title="Kein Übergang: das Custom wischt auf deinen Tipp direkt über die vorige Station">◐ Direkt enthüllen</button>`:'')+
      (t.r==='orig'&&!na?`<button data-a="wp" class="${o.wp?'on':''}" title="Original und Shiny in einer Station: landet als Original, dann wischt das Shiny herein (Shiny-Station wird dafür ausgeblendet)">◐ Mit Shiny</button>`:'')+
      (o.k?'':'<button data-a="del">✕ Entfernen</button>')+'<button data-a="x">Fertig</button></div>'+
      (cu&&n>1?`<div class="bar"><span>Variante</span>${[...Array(n)].map((_,j)=>`<button data-v="${j}" class="cs-var${j===cv?' on':''}">${LET2[j]}</button>`).join('')}</div>`:'')+(cu&&o.dr&&o.on?`<p class="hint">${HBW.esc(drHint(L,o))}</p>`:'');
    m.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(T.busy)return;const L2=stlGet(),q=L2[MENU];if(!q)return;const a=b.dataset.a;
      if(a==='x'){MENU=-1;cardsUI();return;}
      if(a==='on')q.on=!q.on;else if(a==='side'){if(q.side)delete q.side;else q.side=true;}else if(a==='dr'){if(q.dr)delete q.dr;else{q.dr=1;delete q.wp;}}else if(a==='wp'){if(q.wp)delete q.wp;else{q.wp=1;delete q.dr;}
        const t2=norm(q);if(t2.r==='orig')L2.forEach(x=>{if(x===q||stNA(x))return;const u=norm(x);if(u.r==='shiny'&&u.f===t2.f&&u.s===t2.s)x.on=!q.wp;});}   // v591: Shiny-Station derselben Quelle aus-/wieder einblenden
      else if(a==='del'){L2.splice(MENU,1);MENU=-1;}
      else if(b.dataset.v!=null){const j=+b.dataset.v,act=activeIdx(L2)===MENU;q.v=j;if(act&&norm(q).f===P.id){P.cur=j;perTouch();stlSave(L2);uiAll();return;}}
      stlSave(L2);});}
  // beim Ziehen nicht scrollen (iOS: nur ein nicht-passiver Listener kann das Scrollen verhindern)
  $('cards').addEventListener('touchmove',e=>{if(CDRAG)e.preventDefault();},{passive:false});
  $('stxX').onclick=()=>{ADD=false;$('stxBar').hidden=true;const a=$('cAdd');if(a)a.classList.remove('on');};
  /* ---------- Vorschaubilder der Karten (zeigen die Station so, wie sie im Short erscheint) ---------- */
  const QT=new Map();let thRun=0;
  async function cardThumb(el,o,run){const c=el.querySelector('canvas');if(!c||stNA(o))return;const t=norm(o);
    try{let M=P;if(t.f!==P.id){M=QT.get(t.f);if(!M){M=await buildP(t.f);QT.set(t.f,M);}}if(run!==thRun)return;
      const v=t.r==='custom'?M.vars[Math.min(t.v??M.cur,M.vars.length-1)]:undefined,r=M===P?await render(t.f,t.s,t.r,v):await withP(M,()=>render(t.f,t.s,t.r,v));let im;
      if(r.live){const L=r.live;if(L.n.k<0&&!L.busy){L.busy=true;try{await Promise.all([L.n.step(),L.s?L.s.step():null]);}finally{L.busy=false;}}
        if(L.n.k<0)return;im=GL.render(L.n.front,L.s&&L.s.k===L.n.k?L.s.front:null,L.n.ver,r.role==='custom'?r.par:null,r.role==='custom'?eyeLive(L,r.par):null);}
      else{im=r.frames[0];if(im instanceof ImageData){const q=tmp3(im.width,im.height);q.x.putImageData(im,0,0);im=q.c;}}
      if(!im||!c.isConnected)return;const x=c.getContext('2d'),sc=Math.min(c.width*0.9/r.bw,c.height*0.9/r.bh);x.clearRect(0,0,c.width,c.height);x.imageSmoothingEnabled=!r.px;
      x.drawImage(im,r.bx,r.by,r.bw,r.bh,(c.width-r.bw*sc)/2,(c.height-r.bh*sc)/2,r.bw*sc,r.bh*sc);}catch(e){}finally{if(run===thRun)el.classList.remove('ld');}}
  // thumbs(): alle Karten; thumbs(1): nur die Karten des gerade bearbeiteten Pokémon (nach dem Einfärben)
  let thT=0;function thumbs(only){clearTimeout(thT);thT=setTimeout(async()=>{const run=++thRun,L=stlGet();if(!only)QT.clear();
      for(const el of $('cards').querySelectorAll('.cs-card[data-i]')){if(run!==thRun)return;const o=L[+el.dataset.i];if(!o)continue;if(only&&norm(o).f!==P.id&&!el.classList.contains('ld'))continue;await cardThumb(el,o,run);}},only?350:80);}
  /* ---------- Titel / Vorschau ---------- */
  function setTitle(){if(!P){ttl.style.visibility='hidden';return;}ttl.style.visibility='visible';
    ttl.querySelector('.n').textContent=(S.title||'').trim()||nm(HM());ttl.querySelector('.s').textContent='Custom-Shiny';try{hqUI();}catch(e){}}
  async function preview(){if(!P)return;const r=await render(P.id,srcOf(P.id),'custom',V());show(MAIN,r);MAIN.block=1;MAIN.black=false;MAIN.alpha=1;
    const L=stlGet(),ai=activeIdx(L);setLab(ai>=0?HBW.esc(stStage(L[ai])):'Variante '+V().n,'c');}

  /* ---------- Reise: Original-Artwork → (Pixelwolke) → Shiny-Artwork → Custom-Pixel → Custom-3D, von unten nach oben wie in der Zeitreise ---------- */
  T.layer.insertAdjacentHTML('beforeend','<canvas class="cs-world"></canvas>');
  const wcv=T.layer.querySelector('.cs-world'),wx=wcv.getContext('2d');
  const NS=700,SP=470,ND=300;   // Bildauflösung je Station / Abstand / Durchmesser (Welt-Einheiten)
  const J={on:false,nodes:[],camY:0,fit:0,lines:[],parts:null,labs:0};
  // v630: „Im Bild bleiben“ mit ❓ Silhouetten-Kreis: die Station sitzt genau dort und ist genau so groß wie der (angeordnete) gelbe Kreis
  const camQ=()=>{if(!S.bd||S.bdA!==2)return null;const L=(S.bdLay||{}).qs||{};return{x:50+(L.x||0),y:63+(L.y||0),w:40*(L.s||1)};};
  function jView(){const W=T.stage.clientWidth,H=T.stage.clientHeight,sh=T.fmt==='shorts',sz=sh?Math.min(W*0.86,H*0.48):Math.min(H*0.66,W*0.42);
    const N=J.nodes,ys=N.map(n=>n.y),xs=N.map(n=>n.x||0),y0=ys.length?Math.max(...ys):0,y1=ys.length?Math.min(...ys):0,xr=xs.length?Math.max(...xs):0;
    const pw=S.pal?PAL.xm[palL()]*ND:0.12*ND,xmin=S.pal?-0.53*ND:-0.65*ND,xmax=xr+0.53*ND+pw,totalH=(y0-y1)+ND+170;
    const zF=sz*0.86/ND,zA=Math.min(H*(sh?0.76:0.8)/totalH,W*(S.pal?0.9:(sh?0.8:0.9))/(xmax-xmin));
    const cxs=S.pal?(sh?W*0.51:W/2):(sh?W*0.46:W/2),cyF=sh?H*0.47:H*0.48,cyA=sh?H*0.56:H*0.56,midY=(y0+y1)/2+50,midX=(xmin+xmax)/2;
    let zf=zF;if(S.pal){const sp=0.53+PAL.xm[palL()];zf=Math.min(zF,W*0.92/(sp*ND));}   // Farbanteile: Platz rechts schaffen
    const off=S.pal?(PAL.xm[palL()]-0.53)/2*ND:0,f=J.fit;
    if(sh)zf=Math.min(zf,(cxs-W*SAFE.side)/(off+0.53*ND));   // v616: Shorts – Stationsring links nicht in den 8-%-Rand (YouTube schneidet am iPhone seitlich ~4 % ab)
    if(camOn()){const Q=camQ(),y=(Q?Q.y:S.camY??CAMD.y)/100*H;zf=Q?W*Q.w/100/(1.06*ND):Math.min(zf,W*(S.camS??CAMD.s)/100/(1.06*ND));const cxq=Q?W*Q.x/100+off*zf:cxs;   // v626 „Im Bild bleiben“: kleiner und tiefer; Überblick als Raster (jGrid) um dieselbe Höhe
      const g=J.grid,zg=g?g.z:zf,yg=Math.min(H*0.63,Math.max(H*0.3,y)),z=zf+(zg-zf)*f;
      return{W,H,z,cx:cxq+(W*0.455-cxq)*f,cy:y+(yg-y)*f,camY:J.camY,camX:J.camX+off*(1-f),sh,sz:{x:(W*(1-SAFE.br)-cxq)/zf+off,y:(H*SAFE.bt-y)/zf}};}
    const z=zf+(zA-zf)*f;
    const cy=cyF+(cyA-cyF)*f,camY=J.camY+(midY-J.camY)*f,camX=(J.camX+off)+(midX-J.camX-off)*f;
    const sz2=sh?{x:(W*(1-SAFE.br)-cxs)/zf+off,y:(H*SAFE.bt-cyF)/zf}:null;return{W,H,z,cx:cxs,cy,camY,camX,sh,sz:sz2};}
  /* ---------- v626 🎥 „Im Bild bleiben“ (S.cam, nur Shorts, Standard aus; Wunsch des Nutzers): der Clip läuft nach dem Wechsel hinter den Stationen weiter.
     Stationen kleiner und tiefer (Gesicht frei), S.camS = Ring-Breite in % der Bühne, S.camY = Höhe der Mitte in %; ohne Titel oben. ---------- */
  const CAMD={s:46,y:63},camOn=()=>!!S.cam&&T.fmt==='shorts',lightOn=()=>!!(T.light&&T.light())&&!camOn();
  // Überblick dabei: Raster in der unteren Hälfte statt Säule über dem Gesicht; Mitte = jetzige Kamera, die Stationen gleiten dorthin
  function jGrid(){const N=J.nodes.length,W=T.stage.clientWidth,H=T.stage.clientHeight,pw=S.pal?0.53+PAL.xm[palL()]+0.12:1.2,ch=1.06*ND+105,aw=W*0.75,ah=H*0.34;let b=null;
    for(let c=1;c<=Math.min(4,N);c++){const r=Math.ceil(N/c),z=Math.min(aw/(c*pw*ND),ah/(r*ch));if(!b||z>b.z*1.001)b={c,r,z};}
    const cw=aw/b.c/b.z;J.grid={z:b.z,cw:cw*b.z};
    J.nodes.forEach((n,i)=>{const r=Math.floor(i/b.c),inR=Math.min(b.c,N-r*b.c);n.hx=n.x;n.hy=n.y;
      n.gx=J.camX+(i%b.c-(inR-1)/2)*cw-(S.pal?(pw*ND/2-0.56*ND):0);n.gy=J.camY-b.r*ch/2+r*ch+0.53*ND;});}
  const SAFE={br:0.17,bt:0.42,bb:0.82,side:0.08};   // Shorts-Sicherheitszonen wie in base.js (.hbw-safe): Buttons rechts 17 % ab 42 % Höhe bis 82 %; seitlich 8 % Rand (iPhone ist schmaler als 9:16 – füllt YouTube die Höhe, fallen je Seite ~5–9 % weg)
  // Lage der Stationen: Hauptast senkrecht (x=0); Abzweige (side) rechts daneben, zwischen ihrer Station und der nächsten am Hauptast
  function jPlace(nodes){const DX=ND*(S.pal?0.53+PAL.xm[palL()]+0.72:1.4);let y=0,ls=null,lm=0;
    nodes.forEach((n,i)=>{if(i&&n.dr){const p=nodes[i-1];n.x=p.x;n.y=p.y;n.side=p.side;n.tr=null;if(!n.side)lm=i;}   // v642: direkt enthüllt = gleicher Platz wie die vorige Station
      else if(i&&n.side){n.x=DX;n.y=ls===null?y-SP*0.75:ls-SP;ls=n.y;n.tr=null;}
      else{n.side=false;if(i)y=ls===null?y-SP:ls-SP*0.75;n.tr=ls!==null?lm:null;n.x=0;n.y=y;ls=null;lm=i;}});}
  // Verbindung zweier Stationen als Linienzug (Welt-Einheiten): senkrecht oder geschwungen zum/vom Abzweig
  function jPath(a,b){const R=ND*0.53;if(Math.abs(a.x-b.x)<1)return[[a.x,a.y-R],[b.x,b.y+R]];
    const out=b.x>a.x,t0=out?-Math.PI/4:-Math.PI*3/4,t1=out?Math.PI:Math.PI/4,p0=[a.x+R*Math.cos(t0),a.y+R*Math.sin(t0)],p3=[b.x+R*Math.cos(t1),b.y+R*Math.sin(t1)];
    const d=Math.hypot(p3[0]-p0[0],p3[1]-p0[1])*0.45,p1=[p0[0]+Math.cos(t0)*d,p0[1]+Math.sin(t0)*d],p2=[p3[0]+Math.cos(t1)*d,p3[1]+Math.sin(t1)*d],L=[];
    for(let k=0;k<=24;k++){const t=k/24,u=1-t;L.push([u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0],u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]]);}return L;}
  function jLine(ai,bi){const line={a:ai,b:bi,p:0};J.lines.push(line);const b=J.nodes[bi];if(b.tr!=null)J.lines.push({a:b.tr,b:bi,ref:line,tr:1});return line;}
  const NPOOL=[];function nodeCanvas(i){if(!NPOOL[i]){NPOOL[i]=document.createElement('canvas');NPOOL[i].width=NPOOL[i].height=NS;}const c=NPOOL[i];c.getContext('2d').clearRect(0,0,NS,NS);return c;}
  function jBuild(nodes){J.nodes.forEach(n=>slots.delete(n.s));J.nodes=nodes.map((o,i)=>{const c=nodeCanvas(i);const s=slot(c);s.circ=true;slots.add(s);
      return Object.assign({i,s,x:0,y:-i*SP,vis:0,ring:0},o);});jPlace(J.nodes);J.lines=[];J.parts=null;J.labs=0;J.num=0;J.camY=0;J.camX=0;J.fit=0;J.grid=null;J.col=null;}
  function jDraw(){if(!J.on)return;const{W,H,z,cx,cy,camY,camX,sh}=jView(),d=DP();
    if(wcv.width!==Math.round(W*d)||wcv.height!==Math.round(H*d)){wcv.width=Math.round(W*d);wcv.height=Math.round(H*d);}
    const X=x=>cx+(x-camX)*z,Y=y=>cy+(y-camY)*z;wx.setTransform(d,0,0,d,0,0);wx.clearRect(0,0,W,H);
    if(J.pk){const k=(NOW()-J.pk.t0)/380;if(k>=1)J.pk=null;else{const a=J.pk.a,f=(1-k)*(1-k),sc=1+0.045*a*f,ox=Math.sin(k*38)*W*0.006*a*(1-k),oy=Math.cos(k*31)*H*0.004*a*(1-k);
      wx.setTransform(d*sc,0,0,d*sc,d*(W/2*(1-sc)+ox),d*(H/2*(1-sc)+oy));}}   // 💥 Kamera-Ruck
    // Verbindungslinien
    wx.lineCap='round';wx.lineJoin='round';const cam=camOn();if(!cam)J.lines.forEach(l=>{const a=J.nodes[l.a],b=J.nodes[l.b],p=l.ref?l.ref.p:l.p;if(p<=0)return;const L=jPath(a,b);
      let tl=0;for(let i=1;i<L.length;i++)tl+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);let rem=tl*p;
      wx.strokeStyle=lightOn()?(l.tr?'rgba(60,64,80,.22)':'rgba(60,64,80,.45)'):l.tr?'rgba(255,255,255,.3)':'rgba(255,255,255,.55)';wx.lineWidth=Math.max(2,7*z);wx.setLineDash([]);wx.beginPath();wx.moveTo(X(L[0][0]),Y(L[0][1]));
      for(let i=1;i<L.length&&rem>0;i++){const sl=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]),t=Math.min(1,rem/(sl||1));rem-=sl;wx.lineTo(X(L[i-1][0]+(L[i][0]-L[i-1][0])*t),Y(L[i-1][1]+(L[i][1]-L[i-1][1])*t));}wx.stroke();});   // „Im Bild bleiben“: keine Linien, das Liquid verbindet
    // Stationen
    J.nodes.forEach(n=>{const r=ND*0.53*z,sx=X(n.x),sy=Y(n.y);
      const rg=n.ring*(cam?Math.max(J.fit,1-Math.min(1,Math.hypot(n.x-J.camX,n.y-J.camY)/(SP*0.8))):1);   // dabei verlassene, leere Kreise ausblenden
      if(rg>0){
        const g=wx.createRadialGradient(sx,sy,0,sx,sy,r),rc=lc(n.col);g.addColorStop(0,rc+'40');g.addColorStop(0.7,rc+'14');g.addColorStop(1,rc+'00');
        if(cam){wx.globalAlpha=rg;wx.fillStyle='rgba(16,16,24,.55)';wx.beginPath();wx.arc(sx,sy,r,0,Math.PI*2);wx.fill();}   // über dem Kamerabild: dunkler Grund, sonst geht das Pokémon unter
        wx.globalAlpha=rg;wx.fillStyle=g;wx.beginPath();wx.arc(sx,sy,r,0,Math.PI*2);wx.fill();wx.lineWidth=Math.max(2,6*z);wx.strokeStyle=rc;wx.globalAlpha=rg*0.85;wx.stroke();wx.globalAlpha=1;}
      if(n.vis>0){wx.save();if(n.fill){const f=n.fill;wx.beginPath();wx.moveTo(sx-ND*z,Y(n.y+ND));   // Füllstand mit Welle
          for(let k=0;k<=24;k++){const xw=-ND*0.6+k/24*ND*1.2;wx.lineTo(X(n.x+xw),Y(f.y+Math.sin(xw*0.05+(f.t||0)*7)*f.w));}wx.lineTo(sx+ND*z,Y(n.y+ND));wx.closePath();wx.clip();}
        wx.globalAlpha=n.vis;wx.imageSmoothingEnabled=true;wx.drawImage(n.s.c,sx-ND/2*z,sy-ND/2*z,ND*z,ND*z);wx.restore();wx.globalAlpha=1;
        if(n.ws&&n.wp>0)fxWipeDraw(n,sx,sy,z,r);if(n.ho!=null)fxHoloDraw(n,sx,sy,z,d);}
      if(J.labs>0){const nt=cam&&J.grid?n.name.replace(/^Custom · /,''):n.name;let fs=Math.max(14,58*z);const ty=sy+r+4*z;wx.font=`${fs}px 'Lilita One',system-ui,sans-serif`;
        const L0=W*SAFE.side,R0=W*(sh&&ty+fs>H*SAFE.bt&&ty<H*SAFE.bb?1-SAFE.br:1-SAFE.side),av=cam&&J.grid?Math.min(R0-L0,J.grid.cw*0.94):R0-L0;let tw=wx.measureText(nt).width;   // Name im sicheren Bereich halten
        if(tw>av){fs*=av/tw;tw=av;wx.font=`${fs}px 'Lilita One',system-ui,sans-serif`;}const tx=Math.min(Math.max(sx,L0+tw/2),R0-tw/2);
        wx.textAlign='center';wx.textBaseline='top';wx.globalAlpha=J.labs;
        wx.lineJoin='round';wx.lineWidth=fs*0.16;wx.strokeStyle='#111';wx.strokeText(nt,tx,ty);wx.fillStyle=n.col;wx.fillText(nt,tx,ty);wx.globalAlpha=1;}});
    if(J.num)numDraw(X,Y,z,W);
    if(S.pal){J.nodes.forEach(n=>palDraw(n,X,Y,z));if(J.fit<1){const fn=J.nodes.reduce((a,n)=>Math.hypot(n.y-J.camY,n.x-J.camX)<Math.hypot(a.y-J.camY,a.x-J.camX)?n:a,J.nodes[0]);
        if(fn)labPos(X(fn.x),Y(fn.y)+ND*0.53*z+H*0.01);}}
    if(cam&&J.fit<1){const fs=Math.max(W*0.055,ND*1.06*z*0.15),fn=J.nodes.reduce((a,n)=>Math.hypot(n.y-J.camY,n.x-J.camX)<Math.hypot(a.y-J.camY,a.x-J.camX)?n:a,J.nodes[0]);
      if(Math.abs(+labEl.dataset.fs-fs)>0.5){labEl.dataset.fs=fs;labEl._w=null;}labPos(X(fn.x),Y(fn.y)+ND*0.53*z+H*0.006);}
    if(J.col)colDraw(W,H,0);
    if(J.liq)lqGL.draw(J.liq,X,Y,z,W,H);
    // Pixelwolke
    const P2=J.parts;if(P2){const s=Math.max(1,P2.cs*z*1.08);for(let i=0;i<P2.n;i++){const a=P2.a[i];if(a<=0.01)continue;wx.globalAlpha=a;
      wx.fillStyle=`rgb(${P2.r[i]|0},${P2.g[i]|0},${P2.b[i]|0})`;const q=P2.sc?Math.max(1,s*P2.sc[i]):s;wx.fillRect(X(P2.x[i])-q/2,Y(P2.y[i])-q/2,q,q);}wx.globalAlpha=1;}
    if(J.col)colDraw(W,H,1);}
  /* ---------- Farbanteile: Ast rechts neben der Station, Kreise = Farben des Bildes, Kreisfläche ∝ Flächenanteil ---------- */
  const PAL={xm:{line:1.02,arc:0.9,grape:0.95,twig:1.02},ym:0.9,rm:0.22,max:5,min:0.03},palL=()=>PAL.xm[S.palL]?S.palL:'line',PLC=document.createElement('canvas'),PLX=PLC.getContext('2d',{willReadFrequently:true});
  function palOf(n){const G=72;PLC.width=PLC.height=G;PLX.clearRect(0,0,G,G);PLX.imageSmoothingEnabled=true;PLX.imageSmoothingQuality='high';
    draw(n.s);PLX.drawImage(n.s.c,0,0,NS,NS,0,0,G,G);const d=PLX.getImageData(0,0,G,G).data,px=[];
    for(let i=0;i<d.length;i+=4)if(d[i+3]>200)px.push(lab(d[i],d[i+1],d[i+2]));if(px.length<20)return[];
    const dd=(p,q)=>{const a=(p[0]-q[0])*0.6,b=p[1]-q[1],c=p[2]-q[2];return a*a+b*b+c*c;};
    // k-means mit Start über weit auseinanderliegende Punkte (Helligkeit schwächer gewichtet → Licht und Schatten bleiben eine Farbe)
    const K=Math.min(9,px.length),C=[px[(px.length/2)|0].slice()];while(C.length<K){let bi=0,bd=-1;for(let i=0;i<px.length;i+=3){let m=1e9;for(const c of C)m=Math.min(m,dd(px[i],c));if(m>bd){bd=m;bi=i;}}C.push(px[bi].slice());}
    const as=new Int8Array(px.length);let N=[];
    for(let it=0;it<10;it++){const sm=C.map(()=>[0,0,0,0]);px.forEach((p,i)=>{let b=0,bd=1e9;C.forEach((c,k)=>{const x=dd(p,c);if(x<bd){bd=x;b=k;}});as[i]=b;const q=sm[b];q[0]+=p[0];q[1]+=p[1];q[2]+=p[2];q[3]++;});
      sm.forEach((q,k)=>{if(q[3])C[k]=[q[0]/q[3],q[1]/q[3],q[2]/q[3]];});N=sm.map(q=>q[3]);}
    let L=C.map((c,k)=>({c,n:N[k]})).filter(o=>o.n>0);
    // ähnliche Farben zusammenlegen; gleicher Farbton in hell und dunkel (Licht/Schatten derselben Fläche) zählt als eine Farbe
    const same=(p,q)=>{if(dd(p,q)<0.0049)return true;const cp=Math.hypot(p[1],p[2]),cq=Math.hypot(q[1],q[2]);if(cp<0.03||cq<0.03)return false;
      let dh=Math.abs(Math.atan2(p[2],p[1])-Math.atan2(q[2],q[1]))*180/Math.PI;if(dh>180)dh=360-dh;return dh<20&&Math.abs(p[0]-q[0])<0.3;};
    for(let ch=true;ch;){ch=false;for(let i=0;i<L.length&&!ch;i++)for(let j=i+1;j<L.length&&!ch;j++)if(same(L[i].c,L[j].c)){const a=L[i],b=L[j],t=a.n+b.n;
      a.c=[0,1,2].map(k=>(a.c[k]*a.n+b.c[k]*b.n)/t);a.n=t;L.splice(j,1);ch=true;}}
    let tot=px.length;const outl=L.filter(o=>o.c[0]<0.27&&Math.hypot(o.c[1],o.c[2])<0.05&&o.n/tot<0.15);   // schwarze Umrandung zählt nicht mit
    outl.forEach(o=>{tot-=o.n;});L=L.filter(o=>!outl.includes(o));
    return L.map(o=>({col:css(o.c),s:o.n/tot})).filter(o=>o.s>=PAL.min).sort((a,b)=>b.s-a.s).slice(0,PAL.max);}
  // Bevorzugt: die erkannten Farbflächen des Tools. Original, Shiny und Custom·Artwork zeigen dieselben Flächen (gleiche Zahl, gleiche Größe) – nur die Farbe wechselt.
  // Pixel/3D haben eigene Flächen; dort gleich viele Kreise wie beim Artwork.
  function palSurf(n){if(n&&n.Q&&n.Q!==P){const keep=P;P=n.Q;try{return palSurf0(n);}finally{P=keep;}}return palSurf0(n);}
  function palSurf0(n){if(!P||!n.src)return null;const v=n.v||V(),src=n.src,F=FF(v,src),G=GG(v,src);if(!F||!F.length||!G||!G.length)return null;
    const dark=f=>f.m[0]<0.27&&Math.hypot(f.m[1],f.m[2])<0.05;
    const sil=f=>f.gi.length&&f.gi.every(k=>G[k]&&G[k].ol);   // v554: von Hand als Umrandung markiert (◌) → kein Farbkreis
    const list=(FF0,cn)=>{const nn=(f,i)=>cn?cn[i]:f.n,tot0=FF0.reduce((a,f,i)=>a+nn(f,i),0)||1;const out=FF0.map((f,i)=>({f,i,s:nn(f,i)/tot0}));const ol=out.filter(o=>(dark(o.f)&&o.s<0.03)||(o.s<0.0015&&!o.f.eye)||sil(o.f));   // Schwarz unter 3 % = vermutlich Linien; winzige Reste (< 0,4 %) wären unsichtbar
      const tot=1-ol.reduce((a,o)=>a+o.s,0)||1;return out.filter(o=>!ol.includes(o)).map(o=>(o.s/=tot,o)).sort((a,b)=>b.s-a.s);};
    // 👁 Angetippte Augen bleiben original (v558, Wunsch des Nutzers): bei Custom eigene Kreise in Originalfarbe, Augen-Pixel je Fläche abgezogen,
    // gleiche Farben zusammengefasst (Augenweiß beider Augen = ein Kreis). 3D: aus den Augen-Einträgen (Anteil n, Farbe l).
    let FL=F,CN=n.cnt;if(n.role==='custom'){const ey=EY(v,src);let parts=null;
      if(n.cnt&&n.cnt.eye&&n.cnt.eye.length){parts=n.cnt.eye;CN=n.cnt.map((x,i)=>Math.max(0,x-parts.filter(e=>e.i===i).reduce((a,e)=>a+e.n,0)));}
      else if(ey&&ey.length&&ey.every(e=>e.l)){const tot=n.cnt?n.cnt.reduce((a,x)=>a+x,0):F.reduce((a,f)=>a+f.n,0);parts=ey.map(e=>({n:e.n*tot,m:e.l}));}   // Auge im gezählten Bild nicht gefunden → aus den Einträgen (v560)
      if(parts){const mg=[];parts.forEach(e=>{const o=mg.find(q=>dist(q.m,e.m)<0.004);if(o){o.m=o.m.map((x,k)=>(x*o.n+e.m[k]*e.n)/(o.n+e.n));o.n+=e.n;}else mg.push({m:e.m.slice(),n:e.n});});
        const et=mg.reduce((x,e)=>x+e.n,0),mk=src==='3d'?mg:mg.filter(e=>e.n>=et*0.08&&!(e.m[0]<0.4&&Math.hypot(e.m[1],e.m[2])<0.05));   // Artwork/Pixel: Pupille/Ränder (klein oder dunkel) nicht als eigener Kreis; 3D: jede Farbe einzeln angetippt → jede ein Kreis (v560, Knoggas Iris fehlte)
        FL=[...F,...mk.map(e=>({m:e.m,gi:[],eye:1,n:e.n}))];if(CN)CN=[...CN,...mk.map(e=>e.n)];}}
    const L=list(FL,CN).slice(0,16),   // jede Quelle zeigt alle ihre eigenen Farbflächen
T0=n.role==='custom'?TT(v,src):null;
    return L.map(({f,i,s:sh})=>{let c=f.m;
      if(n.role==='shiny'){let w=0;const a=[0,0,0];f.gi.forEach(k=>{const g=G[k];if(!g)return;const q=g.s||g.m;a[0]+=q[0]*g.n;a[1]+=q[1]*g.n;a[2]+=q[2]*g.n;w+=g.n;});if(w)c=a.map(x=>x/w);}
      else if(!f.eye&&T0&&T0[i]){const x=xform(f,T0[i]);if(x)c=applyX(x,f.m);}
      return{col:css(c),s:sh};});}
  function palGrow(n,quiet){if(!S.pal||!n)return;if(n.pal&&n.pal.length&&n.pk>=1)return;   // schon beim Liquid-Übergang hineingeflossen
    try{n.pal=palSurf(n)||palOf(n);}catch(e){try{n.pal=palOf(n);}catch(_){n.pal=[];}}n.pk=0;n.pl=null;if(!n.pal.length)return;const ms=300+n.pal.length*170;
    if(!quiet)snd('pal',{d:ms/1000,n:n.pal.length});   // eigener Ton nur, wenn die Kreise von selbst aufploppen (Liquid bringt sein Blubbern mit)
    tween(ms,k=>{n.pk=k;});}
  // Anordnung der Kreise (Welt-Einheiten, Station in 0/0): Kreise {x,y,r} + Linien (Ast); erst wächst der Ast, dann ploppen die Kreise
  // Lage der Farbkreise; bei Shorts nicht in die Buttons-Zone rechts (sz aus jView): Bogen/Zweig drehen nach oben, Gerade/Traube rücken hoch
  const palKey=()=>{const v=jView().sz;return palL()+(v?'|'+Math.round(v.x)+'|'+Math.round(v.y):'');};
  function palLay(P2,mode){const R0=ND*0.53,gap=0.035*ND,sz=jView().sz,YM=PAL.ym*ND;
    const hit=pts=>sz&&pts.some(q=>q.x+q.r>sz.x&&q.y+q.r>sz.y),top=pts=>Math.max(...pts.map(q=>Math.abs(q.y)+q.r));
    const build=(rs,a)=>{const pts=[],lines=[];
      if(mode==='arc'){const Rb=R0+0.05*ND,rot=-a*Math.PI/180;let tot=0;const an=rs.map(r=>{const t=2*Math.asin(Math.min(1,(r+gap/2)/(Rb+r)));tot+=t;return t;});
        let th=-tot/2+rot;rs.forEach((r,i)=>{const t=th+an[i]/2;th+=an[i];pts.push({x:(Rb+r)*Math.cos(t),y:(Rb+r)*Math.sin(t),r});});
        const t0=-tot/2+rot+an[0]/2,t1=tot/2+rot-an[an.length-1]/2,arc=[];for(let k=0;k<=24;k++){const t=t0+(t1-t0)*k/24;arc.push([Rb*Math.cos(t),Rb*Math.sin(t)]);}
        const tm=Math.min(t1,Math.max(t0,0));lines.push([[R0*Math.cos(tm),R0*Math.sin(tm)],[Rb*Math.cos(tm),Rb*Math.sin(tm)]],arc);}
      else if(mode==='grape'){const s=a/100*ND,Ax=R0+0.04*ND+rs[0],A=[Ax,-s],tgt=[Ax-rs[0]*0.2,rs[0]*0.3-s],g2=0.012*ND;pts.push({x:Ax,y:-s,r:rs[0]});
        for(let i=1;i<rs.length;i++){const r=rs[i];let best=null,bs=1e9;
          pts.forEach(q=>{for(let k=0;k<36;k++){const t=k/36*Math.PI*2,x=q.x+(q.r+r+g2)*Math.cos(t),y=q.y+(q.r+r+g2)*Math.sin(t);
            if(Math.hypot(x,y)<R0+r+0.03*ND)continue;if(pts.some(o=>Math.hypot(o.x-x,o.y-y)<o.r+r+g2-0.5))continue;
            const d2=Math.hypot(x-tgt[0],y-tgt[1]);if(d2<bs){bs=d2;best={x,y,r};}}});
          pts.push(best||{x:Ax,y:-s,r});}
        const ta=Math.atan2(-s,Ax-rs[0]);lines.push([[R0*Math.cos(ta),R0*Math.sin(ta)],[Ax-rs[0]*Math.cos(ta),-s-rs[0]*Math.sin(ta)]]);pts.slice(1).forEach(q=>lines.push([A,[q.x,q.y]]));}
      else if(mode==='twig'){const ph=-(40+a)*Math.PI/180,d=[Math.cos(ph),Math.sin(ph)],nm=[-Math.sin(ph),Math.cos(ph)],S0=[R0*d[0],R0*d[1]];let b=0.04*ND,last=0;
        rs.forEach((r,i)=>{const sd=i%2?-1:1,off=r+0.02*ND;for(let g=0;g<2000;g++,b+=2){const x=S0[0]+d[0]*b+nm[0]*sd*off,y=S0[1]+d[1]*b+nm[1]*sd*off;
            if(Math.hypot(x,y)<R0+r+gap)continue;if(pts.some(o=>Math.hypot(o.x-x,o.y-y)<o.r+r+gap))continue;pts.push({x,y,r,ax:S0[0]+d[0]*b,ay:S0[1]+d[1]*b});last=b;break;}});
        lines.push([S0,[S0[0]+d[0]*(last+0.05*ND),S0[1]+d[1]*(last+0.05*ND)]]);pts.forEach(q=>lines.push([[q.ax,q.ay],[q.x,q.y]]));}
      else{const s=a/100*ND,sx=0.8*ND,tot=rs.reduce((x,r)=>x+2*r,0)+gap*(rs.length-1);let y=-tot/2-s;rs.forEach(r=>{pts.push({x:sx,y:y+r,r});y+=2*r+gap;});
        lines.push([[R0,0],[sx,0]],[[sx,Math.min(0,pts[0].y)],[sx,Math.max(0,pts[pts.length-1].y)]]);}
      return{pts,lines};};
    const adj=!sz?[0]:mode==='arc'?[0,10,20,30,40,50,60,70]:mode==='twig'?[0,10,20,30]:[0,5,10,15,20,25,30,35,40,45,50];
    for(let sc=1,tries=0;;sc*=0.9,tries++){const rs=P2.map(o=>PAL.rm*ND*sc*Math.sqrt(o.s));let first=null;
      for(const a of adj){const L=build(rs,a),xm=Math.max(...L.pts.map(q=>q.x+q.r));if(!first)first=L;
        if(xm<=PAL.xm[mode]*ND&&top(L.pts)<=YM&&!hit(L.pts))return L;}
      if(tries>12){const L=first;return L;}}}
  // heller Hintergrund (v569): Ringe, Stiele und Verbindungslinien dunkler (Namen behalten ihre Farbe, haben Kontur)
  const LCOL={'#ffffff':'#4a4e5c','#fdd835':'#d4a000','#d9b8ff':'#8b5fd0'},lc=c=>lightOn()?(LCOL[c]||c):c;
  function palDraw(n,X,Y,z){const P2=n.pal,k=n.pk||0;if(!P2||!P2.length||k<=0)return;const al=Math.min(1,n.vis);if(al<=0.01)return;
    const mode=palL(),pk=palKey();if(!n.pl||n.pl.mode!==pk){n.pl=palLay(P2,mode);n.pl.mode=pk;}const{pts,lines}=n.pl;
    const ka=Math.min(1,k*3.2),seg=lines.map(l=>{let s2=0;for(let i=1;i<l.length;i++)s2+=Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]);return s2;}),tl=seg.reduce((a,b)=>a+b,0)||1;
    wx.save();wx.lineCap='round';wx.lineJoin='round';wx.strokeStyle=lc(n.col);wx.lineWidth=Math.max(1.5,5*z);wx.globalAlpha=al*0.8;
    let left=ka*tl;lines.forEach((l,j)=>{if(left<=0)return;let rem=Math.min(seg[j],left);left-=seg[j];wx.beginPath();wx.moveTo(X(n.x+l[0][0]),Y(n.y+l[0][1]));
      for(let i=1;i<l.length&&rem>0;i++){const sl=Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]),t=Math.min(1,rem/(sl||1));rem-=sl;
        wx.lineTo(X(n.x+l[i-1][0]+(l[i][0]-l[i-1][0])*t),Y(n.y+l[i-1][1]+(l[i][1]-l[i-1][1])*t));}wx.stroke();});
    wx.globalAlpha=al;
    pts.forEach((o,i)=>{const t0=0.25+i*0.6/pts.length,q=Math.max(0,Math.min(1,(k-t0)/0.25));if(q<=0)return;const sc=q<1?1+0.25*Math.sin(q*Math.PI)*(1-q*0.4):1,r=o.r*z*Math.min(1,q*1.3)*sc;
      wx.beginPath();wx.arc(X(n.x+o.x),Y(n.y+o.y),Math.max(1,r),0,Math.PI*2);wx.fillStyle=P2[i].col;wx.fill();wx.lineWidth=Math.max(1.5,4.5*z);wx.strokeStyle='#111';wx.stroke();});
    wx.restore();}
  // Bild einer Station in Pixel-Zellen zerlegen (so, wie es gerade sichtbar ist – inklusive Custom-Farben)
  const SMP=document.createElement('canvas'),SMX=SMP.getContext('2d',{willReadFrequently:true});
  function jSample(n,G=46){draw(n.s);const r=n.s.r,b=n.s.box;if(!r||!b)return{cells:[],cs:1};const w=r.bw*b.sc,h=r.bh*b.sc,cell=Math.max(w,h)/G,cols=Math.max(1,Math.ceil(w/cell)),rows=Math.max(1,Math.ceil(h/cell));
    SMP.width=cols;SMP.height=rows;SMX.clearRect(0,0,cols,rows);SMX.imageSmoothingEnabled=true;SMX.imageSmoothingQuality='high';SMX.drawImage(n.s.c,b.dx,b.dy,cols*cell,rows*cell,0,0,cols,rows);
    const dd=SMX.getImageData(0,0,cols,rows).data,k=ND/NS,cells=[];
    for(let v=0;v<rows;v++)for(let u=0;u<cols;u++){const p=(v*cols+u)*4;if(dd[p+3]<110)continue;const a=dd[p+3]/255;
      cells.push({u:u/cols,v:v/rows,x:(n.x||0)+(b.dx+(u+.5)*cell-NS/2)*k,y:n.y+(b.dy+(v+.5)*cell-NS/2)*k,c:[dd[p]/a,dd[p+1]/a,dd[p+2]/a]});}
    return{cells,cs:cell*k};}
  /* Clip-Wechsel „🔥 Pokémon“ (v539): die erste Station fliegt riesig herein, deckt für einen Moment die ganze Bühne ab – genau dann verschwindet
     das Kamerabild (hide) – und schrumpft in ihren Kreis. Gezeichnet wird die Zeichenfläche der Station selbst (auch 3D/Pixel, animiert). */
  T.clipMonOK=true;
  /* v628 „Im Bild bleiben“ (Wunsch des Nutzers): kein Verdecken des ganzen Bildes – das Pokémon springt nur ein Stück aus dem gelben Kreis (Silhouette färbt sich ein)
     und schlägt in seiner Station ein (Stauchen, Druckwelle, Splitter, dumpfer Schlag). */
  async function jIntroCam(n,hide){const st=T.stage,W=st.clientWidth,H=st.clientHeight,d=DP();n.s.dirty=true;draw(n.s);const c0=n.s.c,N=c0.width,pxl=!!(n.r&&n.r.px);
    const v=jView(),D=ND*v.z,tx=v.cx+(n.x-v.camX)*v.z,ty=v.cy+(n.y-v.camY)*v.z,Q=bqRect(),q=Q||{x:tx,y:ty,d:D*0.3},qr=Q?Q.d*300/232/2:0;
    const cv=document.createElement('canvas');cv.className='cs-intro';cv.width=Math.round(W*d);cv.height=Math.round(H*d);const x=cv.getContext('2d');
    const sc=document.createElement('canvas');sc.width=sc.height=N;const sx=sc.getContext('2d'),clr=()=>{x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);x.globalAlpha=1;};
    const mon=(px,py,w,h,rot,sil)=>{x.save();x.translate(px,py);x.rotate(rot);x.imageSmoothingEnabled=!pxl;x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=W*0.03*d;x.shadowOffsetY=W*0.012*d;x.drawImage(c0,-w/2,-h/2,w,h);x.shadowColor='transparent';
      if(sil>0){sx.globalCompositeOperation='copy';sx.drawImage(c0,0,0);sx.globalCompositeOperation='source-in';sx.fillStyle='#0d0d12';sx.fillRect(0,0,N,N);x.globalAlpha=sil;x.drawImage(sc,-w/2,-h/2,w,h);}x.restore();};
    const disc=(k)=>{if(!qr||k>=1)return;const r=qr;x.globalAlpha=1-k;const g=x.createRadialGradient(q.x,q.y-r*0.24,r*0.05,q.x,q.y,r);g.addColorStop(0,'#fff3b0');g.addColorStop(0.55,'#ffd23f');g.addColorStop(1,'#f0a400');
      x.fillStyle=g;x.beginPath();x.arc(q.x,q.y,r,0,Math.PI*2);x.fill();x.lineWidth=W*0.008;x.strokeStyle='#fff';x.stroke();x.globalAlpha=1;};
    n.vis=0;n.ring=0;const up=ty-H*0.085,sg=[...Array(12)].map((_,i)=>({a:i/12*6.28+Math.random()*0.4,v:0.7+Math.random()*0.6,s:0.6+Math.random()*0.8}));
    clr();disc(0);mon(q.x,q.y,q.d,q.d,0,Q?1:0);st.appendChild(cv);hide();whoosh();
    try{await tween(440,k=>{const e=1-Math.pow(1-k,2.4),w=q.d+(D*1.3-q.d)*e;n.ring=ease(Math.max(0,(k-0.25)/0.75));clr();disc(Math.max(0,(k-0.1)/0.4));mon(q.x+(tx-q.x)*e,q.y+(up-q.y)*e,w,w,-0.12*Math.sin(k*Math.PI*0.9),Q?Math.pow(1-k,1.6):0);});   // springt heraus
      await tween(170,k=>{const e=k*k*k,w=D*(1.3-0.3*e);clr();mon(tx,up+(ty-up)*e,w*(1-0.05*k),w*(1+0.06*k),-0.12*Math.sin(0.9*Math.PI)*(1-k),0);});   // schlägt ein
    }catch(e){cv.remove();throw e;}
    n.ring=1;thud();J.pk={t0:NOW(),a:0.8};const R=D*0.53;let hit,at=0;const done=new Promise(z=>hit=z);
    tween(460,k=>{clr();const f=1-k;
      for(const[o,c,lw]of[[0,'255,255,255',0.035],[0.14,'255,210,63',0.05]]){const t=Math.max(0,(k-o)/(1-o));if(t<=0)continue;x.beginPath();x.arc(tx,ty,R*(1+0.62*(1-Math.pow(1-t,2.5))),0,Math.PI*2);x.lineWidth=D*lw*(1-t);x.strokeStyle=`rgba(${c},${0.9*(1-t)})`;x.stroke();}
      sg.forEach((g,i)=>{const D2=R*(1.02+0.6*g.v*(1-f*f)),b=D*0.026*g.s*f;x.fillStyle=i%3?'#ffd23f':'#fff';x.beginPath();x.arc(tx+Math.cos(g.a)*D2,ty+Math.sin(g.a)*D2,b,0,Math.PI*2);x.fill();});
      if(k>=0.45&&!at){at=NOW();n.vis=1;}   // erst übergeben, wenn die Bühne das Pokémon sicher selbst zeichnet (vorher fehlte es ein Bild lang)
      if(!at||NOW()-at<70){const s=at?0:Math.sin(k/0.45*Math.PI)*0.13;mon(tx,ty+D*s*0.42,D*(1+s*0.7),D*(1-s),0,0);}else if(hit){hit();hit=null;}
    }).finally(()=>{if(hit){n.vis=1;hit();}cv.remove();});
    await done;return true;}
  function thud(){if(!S.sOn)return;const c=au();if(!c)return;const t=c.currentTime+.005,g=AC.createGain();g.gain.value=((S.sl||{}).reveal??100)/100;g.connect(MG);BUS=g;
    try{kick(t,.45);nz(t,.22,{vol:.22,f0:1400,f1:180,type:'lowpass',q:.7,hold:.15,at:.004});}catch(e){}BUS=null;GONE(g,900);}
  async function jIntro(n,hide){if(camOn())return jIntroCam(n,hide);const st=T.stage,W=st.clientWidth,H=st.clientHeight,d=DP();
    n.s.dirty=true;draw(n.s);const c0=n.s.c,N=c0.width,q=120;
    // dichteste Stelle des Bildes (größter Abstand zum durchsichtigen Rand): dort deckt das Bild beim Vergrößern am schnellsten alles ab
    const tc=document.createElement('canvas');tc.width=tc.height=q;const tx=tc.getContext('2d');tx.drawImage(c0,0,0,q,q);const a=tx.getImageData(0,0,q,q).data,Dd=new Float32Array(q*q);
    for(let i=0;i<q*q;i++)Dd[i]=a[i*4+3]>200?1e9:0;
    for(let y=0;y<q;y++)for(let x=0;x<q;x++){const i=y*q+x;if(!Dd[i])continue;let v=Dd[i];if(x)v=Math.min(v,Dd[i-1]+1);if(y)v=Math.min(v,Dd[i-q]+1);if(x&&y)v=Math.min(v,Dd[i-q-1]+1.414);if(y&&x<q-1)v=Math.min(v,Dd[i-q+1]+1.414);if(!x||!y||x===q-1||y===q-1)v=Math.min(v,1);Dd[i]=v;}
    for(let y=q-1;y>=0;y--)for(let x=q-1;x>=0;x--){const i=y*q+x;if(!Dd[i])continue;let v=Dd[i];if(x<q-1)v=Math.min(v,Dd[i+1]+1);if(y<q-1)v=Math.min(v,Dd[i+q]+1);if(x<q-1&&y<q-1)v=Math.min(v,Dd[i+q+1]+1.414);if(y<q-1&&x)v=Math.min(v,Dd[i+q-1]+1.414);Dd[i]=v;}
    let bi=0;for(let i=1;i<q*q;i++)if(Dd[i]>Dd[bi])bi=i;const rad=Dd[bi]*N/q;if(rad<N*0.02)return false;
    const pc=[((bi%q)+0.5)*N/q,(Math.floor(bi/q)+0.5)*N/q];
    const{z,cx,cy,camY,camX}=jView(),sF=ND*z/N,fx=cx+(n.x-camX)*z-ND/2*z+pc[0]*sF,fy=cy+(n.y-camY)*z-ND/2*z+pc[1]*sF;   // Endlage des Punkts im Kreis
    const s0=Math.hypot(W,H)/2*1.1/rad,cv2=document.createElement('canvas');cv2.className='cs-intro';cv2.width=Math.round(W*d);cv2.height=Math.round(H*d);st.appendChild(cv2);
    const x2=cv2.getContext('2d'),pxl=!!(n.r&&n.r.px),L=Math.log;
    const put=(s,px,py)=>{x2.setTransform(d,0,0,d,0,0);x2.clearRect(0,0,W,H);x2.imageSmoothingEnabled=!pxl;x2.drawImage(c0,px-pc[0]*s,py-pc[1]*s,N*s,N*s);};
    n.vis=0;n.ring=0;whoosh();
    const Q=bqRect();   // v612: Silhouetten-Kreis da → Absprung aus dem Kreis, Silhouette färbt sich im Flug ein
    if(Q){const sc=document.createElement('canvas');sc.width=sc.height=N;const sx=sc.getContext('2d');
      // Bildmaß der Station (sichtbarer Bereich) wie im Kreis einpassen
      const s1=Q.d/N,p1=[Q.x+(pc[0]-N/2)*s1,Q.y+(pc[1]-N/2)*s1],put2=(s,px,py,sil)=>{put(s,px,py);if(sil<=0)return;
        sx.globalCompositeOperation='copy';sx.drawImage(c0,0,0);sx.globalCompositeOperation='source-in';sx.fillStyle='#0d0d12';sx.fillRect(0,0,N,N);
        x2.globalAlpha=sil;x2.imageSmoothingEnabled=!pxl;x2.drawImage(sc,px-pc[0]*s,py-pc[1]*s,N*s,N*s);x2.globalAlpha=1;};
      BQ.fly=true;BQ.el.style.visibility='hidden';
      try{await tween(650,k=>{const e=k*k*(3-2*k),s=Math.exp(L(s1)+(L(s0)-L(s1))*k*k);put2(s,p1[0]+(W/2-p1[0])*e,p1[1]+(H/2-p1[1])*e,Math.pow(1-k,1.4));});   // springt aus dem Kreis, färbt sich ein
        put(s0,W/2,H/2);hide();await SLEEP(90);
        await tween(650,k=>{const e=ease(k),s=Math.exp(L(s0)+(L(sF)-L(s0))*e);put(s,W/2+(fx-W/2)*e,H/2+(fy-H/2)*e);});
        n.vis=1;n.s.dirty=true;}finally{cv2.remove();BQ.fly=false;BQ.el.style.visibility='';}
      await tween(260,k=>{n.ring=ease(k);});return true;}
    try{await tween(300,k=>{const e=k*k,s=Math.exp(L(sF*1.6)+(L(s0)-L(sF*1.6))*e);put(s,W/2,H*1.3+(H/2-H*1.3)*(1-(1-k)*(1-k)));});   // schnell herein, wächst bis alles bedeckt ist
      put(s0,W/2,H/2);hide();await SLEEP(90);   // ganz kurz bedeckt – jetzt ist das Kamerabild weg
      await tween(650,k=>{const e=ease(k),s=Math.exp(L(s0)+(L(sF)-L(s0))*e);put(s,W/2+(fx-W/2)*e,H/2+(fy-H/2)*e);});   // schrumpft in den Kreis
      n.vis=1;n.s.dirty=true;}finally{cv2.remove();}
    await tween(260,k=>{n.ring=ease(k);});return true;}
  function whoosh(){if(!S.sOn)return;const c=au();if(!c)return;const g=AC.createGain();g.gain.value=((S.sl||{}).reveal??100)/100;g.connect(MG);BUS=g;
    try{nz(c.currentTime+.01,.5,{vol:.13,f0:250,f1:3800,q:1.1,hold:.35,at:.28});}catch(e){}BUS=null;GONE(g,1500);}
  async function jShow(n,ms){n.s.block=1;n.vis=0;n.ring=0;n.s.dirty=true;await tween(ms,k=>{n.vis=Math.min(1,k*1.6);n.ring=ease(k);n.s.block=1+34*(1-ease(k));n.s.dirty=true;});n.s.block=1;n.s.dirty=true;}
  async function jLeg(ai,bi){const a=J.nodes[ai],b=J.nodes[bi];
    // 1) Start: Bild verpixelt sich und zerfällt in die Wolke
    const S0=jSample(a);b.s.dirty=true;draw(b.s);const S1=jSample(b);
    const src=S0.cells.slice().sort((p,q)=>p.v-q.v||p.u-q.u),tgt=S1.cells.slice().sort((p,q)=>p.v-q.v||p.u-q.u),nt=tgt.length,ns=Math.max(1,src.length);
    const Pp={n:nt,cs:S1.cs,x:new Float32Array(nt),y:new Float32Array(nt),r:new Float32Array(nt),g:new Float32Array(nt),b:new Float32Array(nt),a:new Float32Array(nt)};
    const st=tgt.map((t,j)=>{const s=src[Math.min(src.length-1,Math.floor(j*ns/Math.max(1,nt)))]||{x:t.x,y:a.y,c:t.c};
      return{x0:s.x,y0:s.y,c0:s.c,x1:t.x,y1:t.y,c1:t.c,dl:Math.random()*0.28,sw:(Math.random()-.5)*ND*1.1,cs0:S0.cs};});
    const put=(j,x,y,c,al)=>{Pp.x[j]=x;Pp.y[j]=y;Pp.r[j]=c[0];Pp.g[j]=c[1];Pp.b[j]=c[2];Pp.a[j]=al;};
    const CS=colSplit(a,b,S0,S1,S1.cs,1/1.08);if(CS){CS.grow(Pp,nt);Pp.sc=new Float32Array(Pp.n).fill(1);}   // v628: ein Teil der Wolke spaltet sich in den Sammel-Kreis ab
    st.forEach((q,j)=>put(j,q.x0,q.y0,q.c0,0));J.parts=Pp;
    await tween(420,k=>{a.s.block=1+(NS/46)*ease(k)*0.5;a.s.dirty=true;st.forEach((q,j)=>Pp.a[j]=ease(k));if(CS)CS.step(0,ease(k));if(k>0.6)a.vis=1-(k-0.6)/0.4;});a.vis=0;a.s.block=1;
    // 2) Flug: Farbe wechselt unterwegs, Kamera fährt mit, Linie wächst
    snd('fly',{d:1.73});const line=jLine(ai,bi);const y0=J.camY,x0=J.camX;
    await tween(1250,k=>{J.camY=y0+(b.y-y0)*ease(k);J.camX=x0+(b.x-x0)*ease(k);line.p=ease(Math.min(1,k*1.15));if(CS)CS.step(k,1);
      st.forEach((q,j)=>{const t=Math.max(0,Math.min(1,(k-q.dl)/(1-0.28))),e=ease(t),mx=(q.x0+q.x1)/2+q.sw,my=(q.y0+q.y1)/2;
        const x=(1-e)*(1-e)*q.x0+2*(1-e)*e*mx+e*e*q.x1,y=(1-e)*(1-e)*q.y0+2*(1-e)*e*my+e*e*q.y1,cc=[0,1,2].map(i=>q.c0[i]+(q.c1[i]-q.c0[i])*e);put(j,x,y,cc,1);});});
    // 3) Landen: Wolke wird zum Bild
    b.s.block=NS/46*0.5;b.vis=1;b.s.dirty=true;
    await tween(480,k=>{b.ring=ease(k);b.s.block=1+(NS/46*0.5-1)*(1-ease(k));b.s.dirty=true;for(let j=0;j<nt;j++)Pp.a[j]=1-ease(k);if(CS)CS.step(1,1-k);});b.s.block=1;b.s.dirty=true;J.parts=null;}
  /* ---------- Liquid-Übergang: Bild schmilzt zur Farbpfütze, fließt als marmorierte Farbstränge (einer je Farbton) nach oben,
     wechselt unterwegs die Farbe und füllt die nächste Station von unten wie ein Füllstand. ---------- */
  const LQ=document.createElement('canvas'),LQX=LQ.getContext('2d',{willReadFrequently:true}),LC=document.createElement('canvas'),LCX=LC.getContext('2d',{willReadFrequently:true}),LS=document.createElement('canvas'),LSX=LS.getContext('2d');
  const BLOB=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(0.45,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return c;})();
  function liqDraw(L,X,Y,z,W,H,out){out=out||wx;const q=0.4,w=Math.max(8,Math.round(W*q)),h=Math.max(8,Math.round(H*q));
    const sw=Math.max(4,Math.round(w/2)),sh=Math.max(4,Math.round(h/2));
    if(LQ.width!==w||LQ.height!==h){LQ.width=LC.width=w;LQ.height=LC.height=h;}if(LS.width!==sw||LS.height!==sh){LS.width=sw;LS.height=sh;}
    LQX.clearRect(0,0,w,h);LSX.clearRect(0,0,sw,sh);const rr=L.rad*z*q;
    for(let i=0;i<L.n;i++){if(L.a[i]<=0.02)continue;const sx=X(L.x[i])*q,sy=Y(L.y[i])*q;if(sx<-rr*4||sy<-rr*4||sx>w+rr*4||sy>h+rr*4)continue;
      const r2=rr*(L.sc?L.sc[i]:1);LQX.globalAlpha=L.a[i];LQX.drawImage(BLOB,sx-r2*3.2,sy-r2*3.2,r2*6.4,r2*6.4);
      LSX.fillStyle=`rgb(${L.r[i]|0},${L.g[i]|0},${L.b[i]|0})`;LSX.beginPath();LSX.arc(sx/2,sy/2,Math.max(1,rr*1.6/2*(L.csc||i>=L.k0?r2/rr:1)),0,Math.PI*2);LSX.fill();}
    // Farben weich ineinander laufen lassen (kleine Farbebene, weich hochskaliert = marmoriert statt Konfetti)
    LCX.clearRect(0,0,w,h);LCX.imageSmoothingEnabled=true;LCX.imageSmoothingQuality='high';LCX.drawImage(LS,0,0,sw,sh,0,0,w,h);
    const A=LQX.getImageData(0,0,w,h),C=LCX.getImageData(0,0,w,h),a=A.data,c=C.data,T=0.5*255;
    let lr=L.c0?L.c0[0]:0,lg=L.c0?L.c0[1]:0,lb=L.c0?L.c0[2]:0;   // c0: Grundfarbe, wo noch kein Farbpunkt liegt (v607 Liquid-Bogen, sonst schwarz)
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=(y*w+x)*4,v=a[p+3];
      if(v<T){a[p+3]=0;continue;}
      if(c[p+3]>60){lr=c[p];lg=c[p+1];lb=c[p+2];}   // getImageData liefert schon nicht-vormultiplizierte Farben (vorher fälschlich nochmal geteilt → weiße Flecken)
      // Glanz: Helligkeitsgefälle des Feldes von oben links → Lichtkante; Rand leicht abgedunkelt
      const up=y>2&&x>2?a[p-(w+1)*12+3]:0,dn=y<h-3&&x<w-3?a[p+(w+1)*12+3]:0,edge=Math.min(1,(v-T)/(255*0.25)),sh=Math.max(0,(dn-up)/255-0.15)*0.5*edge,dk=0.8+0.2*edge;
      a[p]=Math.min(255,lr*dk+255*sh);a[p+1]=Math.min(255,lg*dk+255*sh);a[p+2]=Math.min(255,lb*dk+255*sh);a[p+3]=255*Math.min(1,edge*1.6);}
    LQX.putImageData(A,0,0);out.imageSmoothingEnabled=true;out.drawImage(LQ,0,0,w,h,0,0,W,H);}
  /* v636: Liquid auf der Grafikkarte (WebGL). Vorher zeichnete liqDraw jeden Tropfen (~1000) einzeln per 2D-Canvas und rechnete alle Pixel in JS → am iPhone nur 18–22 Bilder/s.
     Gleiche Rechnung in drei Durchgängen: Feld (weiche Tropfen), Farbebene (Scheiben, halbe Größe), Kante + Glanz. Nur für den Übergang auf der Bühne; Liquid-Bogen/Thumbnail und
     Geräte ohne WebGL nutzen weiter liqDraw. lqGL.warm() übersetzt die Shader vor dem ersten Übergang und prüft einmal, ob wirklich etwas gezeichnet wird. */
  const lqGL=(()=>{let c=null,g=null,pF,pC,pO,vb,ib,qb,F,C,buf=null,cap=0,cw=0,ch=0,bad=false,tries=0;
    const VS=`attribute vec2 p;attribute vec2 u;attribute vec4 c;varying vec2 v;varying vec4 k;uniform vec2 s;void main(){v=u;k=c;gl_Position=vec4(p/s*2.-1.,0.,1.);}`,
      PF=`precision highp float;varying vec2 v;varying vec4 k;void main(){float d=length(v),a=(d<.45?mix(1.,.55,d/.45):max(0.,.55*(1.-d)/.55))*k.a;gl_FragColor=vec4(k.rgb*a,a);}`,
      PC=`precision highp float;varying vec2 v;varying vec4 k;void main(){float a=clamp(k.a-length(v)+.5,0.,1.);gl_FragColor=vec4(k.rgb*a,a);}`,
      VO=`attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`,
      PO=`precision highp float;uniform sampler2D f;uniform sampler2D q;uniform vec2 s;
        const float T=.5;
        float F(vec2 p){return texture2D(f,p/s).a;}
        void main(){vec2 p=vec2(gl_FragCoord.x,s.y-gl_FragCoord.y);vec4 A=texture2D(f,p/s);float v=A.a;if(v<T){gl_FragColor=vec4(0.);return;}
          vec4 C=texture2D(q,p/s);vec3 l=C.a>.235?C.rgb/C.a:A.rgb/A.a;
          float up=0.,dn=0.;if(p.x>3.&&p.y>3.){float o=F(p-3.);up=o<T?0.:min(1.,(o-T)/.25*1.6);}if(p.x<s.x-3.&&p.y<s.y-3.)dn=F(p+3.);
          float e=min(1.,(v-T)/.25),h=max(0.,dn-up-.15)*.5*e,a=min(1.,e*1.6);gl_FragColor=vec4(min(vec3(1.),l*(.8+.2*e)+h)*a,a);}`;
    const prog=(vs,fs)=>{const P=g.createProgram();[[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]].forEach(([t,x])=>{const o=g.createShader(t);g.shaderSource(o,x);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw new Error('Shader: '+g.getShaderInfoLog(o));g.attachShader(P,o);});
      ['p','u','c'].forEach((n,i)=>g.bindAttribLocation(P,i,n));g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))throw new Error('Shader-Link');return{P,s:g.getUniformLocation(P,'s'),f:g.getUniformLocation(P,'f'),q:g.getUniformLocation(P,'q')};};
    const target=()=>{const t=g.createTexture(),b=g.createFramebuffer();return{t,b};};
    const sizeT=(o,w,h)=>{g.bindTexture(g.TEXTURE_2D,o.t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);
      [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]].forEach(q=>g.texParameteri(g.TEXTURE_2D,q[0],q[1]));
      g.bindFramebuffer(g.FRAMEBUFFER,o.b);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,o.t,0);};
    function room(n){if(n<=cap)return;cap=Math.min(8000,Math.ceil(n*1.3/256)*256);buf=new Float32Array(cap*2*32);const ix=new Uint16Array(cap*2*6);
      for(let i=0;i<cap*2;i++){const v=i*4,o=i*6;ix[o]=v;ix[o+1]=v+1;ix[o+2]=v+2;ix[o+3]=v+2;ix[o+4]=v+1;ix[o+5]=v+3;}
      g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);g.bufferData(g.ELEMENT_ARRAY_BUFFER,ix,g.STATIC_DRAW);g.bindBuffer(g.ARRAY_BUFFER,vb);g.bufferData(g.ARRAY_BUFFER,buf.byteLength,g.DYNAMIC_DRAW);}
    function init(){c=document.createElement('canvas');cw=ch=cap=0;const me=c;c.addEventListener('webglcontextlost',()=>{if(c===me)g=null;});   // iOS nimmt den Kontext im Hintergrund manchmal weg → beim nächsten Mal neu
      g=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false,depth:false});if(!g)throw new Error('kein WebGL');
      pF=prog(VS,PF);pC=prog(VS,PC);pO=prog(VO,PO);vb=g.createBuffer();ib=g.createBuffer();qb=g.createBuffer();F=target();C=target();
      g.bindBuffer(g.ARRAY_BUFFER,qb);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);
      g.disable(g.DEPTH_TEST);room(1500);g.clearColor(0,0,0,0);
      // Probe: ein roter Tropfen muss über den ganzen Weg (WebGL → 2D-Canvas) ankommen
      const L={n:1,k0:1,rad:20,x:[32],y:[20],r:[255],g:[0],b:[0],a:[1]};paint(L,v=>v,v=>v,1,64,64,1);
      const t=document.createElement('canvas');t.width=t.height=64;const x=t.getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0);const d=x.getImageData(32,20,1,1).data,e=x.getImageData(32,60,1,1).data;
      if(d[0]<150||d[3]<200||e[3]>20)throw new Error('Probe leer');}
    function paint(L,X,Y,z,W,H,q){const w=Math.max(8,Math.round(W*q)),h=Math.max(8,Math.round(H*q)),sw=Math.max(4,Math.round(w/2)),sh=Math.max(4,Math.round(h/2)),rr=L.rad*z*q;
      if(w!==cw||h!==ch){cw=c.width=w;ch=c.height=h;sizeT(F,w,h);sizeT(C,sw,sh);}
      room(L.n);let m=0;const N=Math.min(L.n,cap),V=[-1,-1,1,-1,-1,1,1,1];
      for(let pass=0;pass<2;pass++)for(let i=0;i<N;i++){if(L.a[i]<=0.02)continue;const sx=X(L.x[i])*q,sy=Y(L.y[i])*q;if(sx<-rr*4||sy<-rr*4||sx>w+rr*4||sy>h+rr*4)continue;
        const r2=rr*(L.sc?L.sc[i]:1),R=pass?Math.max(1,rr*1.6/2*(L.csc||i>=L.k0?r2/rr:1)):r2*3.2,ex=pass?R+1:R,px=pass?sx/2:sx,py=pass?sy/2:sy,al=pass?R:L.a[i],f=pass?ex:1,cr=L.r[i]/255,cg=L.g[i]/255,cb=L.b[i]/255;
        for(let k=0;k<8;k+=2){const o=m*32+k*4;buf[o]=px+V[k]*ex;buf[o+1]=py+V[k+1]*ex;buf[o+2]=V[k]*f;buf[o+3]=V[k+1]*f;buf[o+4]=cr;buf[o+5]=cg;buf[o+6]=cb;buf[o+7]=al;}m++;}
      const half=m/2;g.bindBuffer(g.ARRAY_BUFFER,vb);if(m)g.bufferSubData(g.ARRAY_BUFFER,0,buf.subarray(0,m*32));g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);
      for(let i=0;i<3;i++)g.enableVertexAttribArray(i);g.vertexAttribPointer(0,2,g.FLOAT,false,32,0);g.vertexAttribPointer(1,2,g.FLOAT,false,32,8);g.vertexAttribPointer(2,4,g.FLOAT,false,32,16);
      g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
      [[F,pF,w,h,0],[C,pC,sw,sh,half]].forEach(([t,p,a,b,o])=>{g.bindFramebuffer(g.FRAMEBUFFER,t.b);g.viewport(0,0,a,b);g.clear(g.COLOR_BUFFER_BIT);g.useProgram(p.P);g.uniform2f(p.s,a,b);if(half)g.drawElements(g.TRIANGLES,half*6,g.UNSIGNED_SHORT,o*12);});
      g.disable(g.BLEND);g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,w,h);g.useProgram(pO.P);g.disableVertexAttribArray(1);g.disableVertexAttribArray(2);g.bindBuffer(g.ARRAY_BUFFER,qb);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
      g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,F.t);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,C.t);g.activeTexture(g.TEXTURE0);g.uniform1i(pO.f,0);g.uniform1i(pO.q,1);g.uniform2f(pO.s,w,h);g.drawArrays(g.TRIANGLE_STRIP,0,4);}
    function ready(){if(bad)return false;if(g&&!g.isContextLost())return true;
      try{if(++tries>12)throw new Error('Kontext geht immer wieder verloren');init();return true;}catch(e){bad=true;g=null;console.error(e);T.status('💧 Liquid läuft ohne Grafikkarte ('+(e&&e.message||e)+') – langsamer. Bitte Bescheid geben.');return false;}}
    return{warm(){ready();},ok:()=>!!g&&!bad,
      draw(L,X,Y,z,W,H){if(L.n>8000||!ready())return liqDraw(L,X,Y,z,W,H);
        try{paint(L,X,Y,z,W,H,0.4);if(g.isContextLost())throw 0;}catch(e){g=null;return liqDraw(L,X,Y,z,W,H);}
        wx.imageSmoothingEnabled=true;wx.drawImage(c,0,0,cw,ch,0,0,W,H);}};})();
  async function jLiquid(ai,bi){const a=J.nodes[ai],b=J.nodes[bi];
    const S0=jSample(a,38);b.s.dirty=true;draw(b.s);const S1=jSample(b,38);
    // oben im alten Bild fließt zuerst los und landet zuerst unten im neuen → das neue Bild füllt sich von unten
    const src=S0.cells.slice().sort((p,q)=>p.y-q.y),tgt=S1.cells.slice().sort((p,q)=>q.y-p.y),nt=tgt.length,ns=Math.max(1,src.length);
    const Lq={n:nt,rad:S1.cs*0.6,sc:new Float32Array(nt).fill(1),x:new Float32Array(nt),y:new Float32Array(nt),r:new Float32Array(nt),g:new Float32Array(nt),b:new Float32Array(nt),a:new Float32Array(nt)};
    const st=tgt.map((t,j)=>{const s=src[Math.min(src.length-1,Math.floor(j*ns/Math.max(1,nt)))]||{x:a.x,y:a.y,c:t.c};
      return{x0:s.x,y0:s.y,c0:s.c,x1:t.x,y1:t.y,c1:t.c,ph:Math.random()*6.28,dl:j/nt*0.42+Math.random()*0.02,sw:(Math.random()-.5)};});
    // Farbanteile an: ein Teil der Farbe spaltet sich ab und fließt in die Kreise der nächsten Station (Menge je Kreis ∝ Kreisfläche)
    let PB=null;if(S.pal){try{if(!b.pal||!b.pal.length){b.pal=palSurf(b)||palOf(b);}b.pk=0;if(b.pal&&b.pal.length){const mode=palL();b.pl=palLay(b.pal,mode);b.pl.mode=palKey();PB=b.pl;}}catch(e){PB=null;}}
    // Quelle: die Kreise der alten Station zerfließen mit und schließen sich dem Strom an (sonst Farbe aus dem Bild)
    let PA=null;if(PB&&a.pal&&a.pal.length){if(!a.pl||a.pl.mode!==palKey()){a.pl=palLay(a.pal,palL());a.pl.mode=palKey();}PA=a.pl;}
    const rgbOf=c=>(String(c).match(/\d+/g)||[0,0,0]).slice(0,3).map(Number);
    const fromA=()=>{const tot=PA.pts.reduce((x,o)=>x+o.r*o.r,0)||1;let r=Math.random()*tot,i=0;for(;i<PA.pts.length-1;i++){r-=PA.pts[i].r*PA.pts[i].r;if(r<=0)break;}
      const o=PA.pts[i],an=Math.random()*6.28,rr=Math.sqrt(Math.random())*o.r*0.8;return{x:a.x+o.x+Math.cos(an)*rr,y:a.y+o.y+Math.sin(an)*rr,c:rgbOf(a.pal[i].col)};};
    if(PB){const M=Math.round(nt*0.25),tot=PB.pts.reduce((x,o)=>x+o.r*o.r,0)||1;
      PB.pts.forEach((o,i)=>{const m=Math.max(3,Math.round(M*o.r*o.r/tot)),cc=rgbOf(b.pal[i].col);
        for(let q=0;q<m;q++){const s0=PA?fromA():src[(Math.random()*src.length)|0]||{x:a.x,y:a.y,c:cc},an=Math.random()*6.28,rr=Math.sqrt(Math.random())*o.r*0.7;
          st.push({x0:s0.x,y0:s0.y,c0:s0.c,x1:b.x+o.x+Math.cos(an)*rr,y1:b.y+o.y+Math.sin(an)*rr,c1:cc,ph:Math.random()*6.28,dl:0.08+Math.random()*0.36,sw:(Math.random()-.5),pal:1});}});
      const N=st.length;Object.assign(Lq,{n:N,sc:new Float32Array(N).fill(1),x:new Float32Array(N),y:new Float32Array(N),r:new Float32Array(N),g:new Float32Array(N),b:new Float32Array(N),a:new Float32Array(N)});}
    const put=(j,x,y,c,al)=>{Lq.x[j]=x;Lq.y[j]=y;Lq.r[j]=c[0];Lq.g[j]=c[1];Lq.b[j]=c[2];Lq.a[j]=al;};
    const CS=colSplit(a,b,S0,S1,Lq.rad/0.6,1);if(CS){Lq.k0=st.length;CS.grow(Lq,st.length);}   // v628: ein Teil der Farbe spaltet sich in den Sammel-Kreis ab
    st.forEach((q,j)=>put(j,q.x0,q.y0,q.c0,0));J.liq=Lq;const TM=lqT();snd('liquid',{m:TM.m/1000,f:TM.f/1000});
    // 1) Verflüssigen: das Bild wird an Ort und Stelle zu glänzender Farbe, wabbelt und sackt leicht
    await tween(TM.m,k=>{a.vis=Math.max(0,1-k*2.5);if(CS)CS.step(0,Math.min(1,k*3));const tt=NOW()/1000;
      st.forEach((q,j)=>put(j,q.x0+Math.sin(tt*7+q.ph)*ND*0.012*k,q.y0+ND*0.03*k*k+Math.cos(tt*6+q.ph)*ND*0.01*k,q.c0,Math.min(1,k*3)));});a.vis=0;
    // 2) Fließen: jede Farbe fließt direkt in den nächsten Kreis, als zusammenhängender Strom; Farbe wechselt unterwegs
    const line=jLine(ai,bi);const y0=J.camY,x0=J.camX,mX=(a.x+b.x)/2,top=b.y-ND*0.5,bot=b.y+ND*0.5,DUR=TM.f,FL=0.5;
    b.vis=1;b.fill={y:bot+ND*0.05,w:0};b.s.dirty=true;
    await tween(DUR,k=>{const tt=NOW()/1000;const ek=ease(Math.min(1,k*1.15));J.camY=y0+(b.y-y0)*ek;J.camX=x0+(b.x-x0)*ek;line.p=ease(Math.min(1,k*1.4));
      const lv=bot+(top-bot)*ease(Math.max(0,Math.min(1,(k-0.42)/0.55)));b.fill={y:lv,w:ND*0.02,t:tt};b.ring=Math.min(1,k*1.5);if(PB)b.pk=Math.max(0,Math.min(1,(k-0.5)/0.5));if(CS)CS.step(k,1);
      st.forEach((q,j)=>{const t=Math.max(0,Math.min(1,(k-q.dl)/FL)),e=ease(t);
        if(t>=1&&q.pal){Lq.sc[j]=1;put(j,q.x1,q.y1,q.c1,Math.max(0,1-(k-q.dl-FL)/0.12));return;}   // im Kreis angekommen: geht im Kreis auf
        if(t>=1){Lq.sc[j]=1;const al=q.y1>lv+ND*0.02?Math.max(0,1-(q.y1-lv)/(ND*0.1)):1;put(j,q.x1+Math.sin(tt*6+q.ph)*ND*0.006,Math.max(q.y1,lv),q.c1,al);return;}
        const sx=q.x0+Math.sin(tt*7+q.ph)*ND*0.012,sy=q.y0+ND*0.03;   // Startpunkt (noch wabbelnd)
        const wv=Math.sin(tt*2.2+(sy+q.y1)*0.004)*ND*0.08,mx=mX+wv+q.sw*ND*0.07,my=(sy+q.y1)/2;Lq.sc[j]=1+0.9*Math.sin(e*Math.PI);   // gemeinsamer Schwung, kaum Streuung
        if(q.pal){const sm=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);},w1=sm(e/0.35),w2=sm((e-0.62)/0.38);   // Kreis-Farbe: erst in den Hauptstrom, mit ihm hoch, am Ende wieder abzweigen
          const xx=(sx*(1-w1)+mx*w1)*(1-w2)+q.x1*w2,yy=sy+(q.y1-sy)*e,c2=[0,1,2].map(i=>q.c0[i]+(q.c1[i]-q.c0[i])*e);put(j,xx,yy,c2,1);return;}
        const x=(1-e)*(1-e)*sx+2*(1-e)*e*mx+e*e*q.x1,y=(1-e)*(1-e)*sy+2*(1-e)*e*my+e*e*(q.pal?q.y1:Math.max(q.y1,lv)),cc=[0,1,2].map(i=>q.c0[i]+(q.c1[i]-q.c0[i])*e);put(j,x,y,cc,1);});});
    // 3) Rest der Farbe zieht ins Bild ein
    await tween(TM.e,k=>{for(let j=0;j<Lq.n;j++)Lq.a[j]*=1-k;b.fill={y:top-ND*0.1*k,w:0};});if(PB)b.pk=1;
    b.fill=null;b.ring=1;J.liq=null;}
  /* ---------- 🫧 Überblick „sammelt sich“ (S.col, v627, Standard aus; Idee des Nutzers): ab der ersten Station stehen kleine „?“-Kreise (einer je Custom-Station).
     v629 (Nutzer): beim Wechsel ZU einer Custom-Station teilt sich die Wolke – ein Teil füllt die Station, ein Teil gleichzeitig ihren kleinen Kreis (gleiche neue Farben).
     v641 (Nutzer): die Nummern 1…n sitzen von Anfang an an den Kreisen und erscheinen mit ihnen; der Schritt „Nummern“ entfällt, der Short endet mit der letzten Station.
     S.colV=1 = Kreise senkrecht links, sonst waagerecht oben. Lage S.colLay[ch|c|s|sv|v] = {x,y (cqw/cqh), s}: ch/c = „Im Bild bleiben“ waagerecht/senkrecht, s = Shorts sonst (immer waagerecht, neben der großen Station ist kein Platz), v = Video. ---------- */
  const COLT={pop:360},colN=()=>J.nodes.filter(n=>n.cls==='c').length,colOn=()=>!!S.col&&colN()>0,colKey=()=>camOn()?(S.colV?'c':'ch'):T.fmt==='shorts'?'s':'v',
    colLay=()=>((S.colLay||{})[colKey()])||{x:0,y:0,s:1},bk=k=>{const c=1.70158;k-=1;return 1+(c+1)*k*k*k+c*k*k;};
  let COLARR=false;
  /* v631 „Im Bild bleiben“: Mini-Kreise als Plan mit Linien und Abzweigungen (wie früher der Überblick). Je Kreis u = Platz entlang der Reihe, v = 1 beim Abzweig (↱);
     ln = Linien {a,b,tr}, tr = Hauptweg, der blasser an den Abzweigen vorbeiläuft. Nur Custom-Stationen, Original/Shiny haben keinen Kreis. */
  const COLG=1.34,COLV=0.9;
  function colPlan(it){const pl=[],ln=[];let u=0,main=-1,v=0;it.forEach((o,i)=>{const sd=o.n.side?1:0;if(i)u+=sd!==v?0.5:1;
      if(i)ln.push({a:i-1,b:i});if(!sd){if(v&&main>=0)ln.push({a:main,b:i,tr:1});main=i;}v=sd;pl.push({u,v:sd});});
    return{pl,ln,w:u,two:pl.some(p=>p.v)&&pl.some(p=>!p.v)};}
  function colGeo(W,H){const n=J.col.it.length,L=colLay(),k=colKey(),row=k==='s'||k==='ch',m=n*1.14;
    if(k==='ch'||k==='c'){const Q=J.col.plan||(J.col.plan=colPlan(J.col.it)),ox=L.x*W/100,oy=L.y*H/100,m2=Q.w*COLG+1,
        d=(k==='ch'?Math.min(W*(Q.two?0.165:0.2),W*0.84/m2):Math.min(W*0.2,H*0.34/m2))*L.s,g=d*COLG,vg=Q.two?g*COLV:0;
      if(k==='ch'){const h=d+vg,ry=Math.max(H*0.04+h/2,Math.min(H*0.36,(L.b??J.col.hy)*H));   // L.b = Höhe, auf der angeordnet wurde: danach unabhängig von der Schrift
        return{d,ln:Q.ln,p:i=>[W*0.5+(Q.pl[i].u-Q.w/2)*g+ox,ry+vg/2-(Q.two?Q.pl[i].v:0)*vg+oy]};}
      return{d,ln:Q.ln,p:i=>[W*0.085+d/2+(Q.two?Q.pl[i].v:0)*vg+ox,H*0.15+d/2+Q.pl[i].u*g+oy]};}
    const d=(k==='s'?Math.min(W*0.125,W*0.75/m):Math.min(H*0.19,H*0.74/m))*L.s,g=d*1.14,ox=L.x*W/100,oy=L.y*H/100;
    return{d,p:i=>row?[W*0.46+(i-(n-1)/2)*g+ox,H*0.2+oy]:[W*0.06+d/2+ox,H*0.15+d/2+i*g+oy]};}
  // Mitte der Frage als Anteil der Bühnen-Höhe
  function hqMid(){try{const i=HQ.el.firstChild,h=i.offsetHeight;if(S.hq&&h)return(i.offsetTop+h/2)/T.stage.clientHeight;}catch(e){}return 0.2;}
  function colInit(delay){J.col=S.col&&colN()?{hy:hqMid(),from:null,t0:NOW()+delay,it:J.nodes.filter(n=>n.cls==='c').map(n=>({n,t:0,land:0}))}:null;
    const L=J.col&&colKey()==='ch'&&S.colLay&&S.colLay.ch;if(L&&L.b==null){L.b=+J.col.hy.toFixed(4);save();}}   /* schon angeordnet: Lage festhalten, damit die Schrift sie nicht mehr verschiebt */
  /* Teil der Farbe auf dem Weg von Station a nach n → Kreis von n. S0/S1 = Farbzellen beider Stationen (jSample), cs = Zellgröße, auf die sich die Tropfengröße 1 bezieht, f1 = Feinmaß.
     Jeder Tropfen wechselt unterwegs von der alten zur neuen Farbe und landet an seiner Stelle im Mini-Bild. grow(L,k0) hängt sie an die Tropfenliste an, step(k,al) setzt Lage (k 0–1). */
  function colSplit(a,n,S0,S1,cs,f1){const o=J.col&&J.col.it.find(q=>q.n===n);if(!o||o.t||!S0.cells.length||!S1.cells.length)return null;
    o.t=NOW();
    const idx=J.col.it.indexOf(o),N=S1.cells.length,M=Math.min(N,Math.max(60,Math.min(260,Math.round(N*0.34)))),C=J.col,D=[];
    for(let j=0;j<M;j++){const t=S1.cells[Math.floor((j+Math.random())*N/M)],p=S0.cells[Math.floor((j+Math.random())*S0.cells.length/M)];D.push({x:p.x,y:p.y,c0:p.c,tx:t.x,ty:t.y,c1:t.c,ph:Math.random()*6.28,sw:Math.random()-.5});}
    D.slice().sort((p,q)=>p.y-q.y).forEach((q,i)=>{q.dl=0.06+i/M*0.26+Math.random()*0.02;});   // oben löst sich zuerst
    let L=null,K0=0;const mean=k=>[0,1,2].map(i=>D.reduce((a,q)=>a+q[k][i],0)/M),M0=mean('c0'),M1=mean('c1');
    return{grow(l,k0){L=l;K0=k0;L.n=k0+M;for(const q of['x','y','r','g','b','a','sc']){if(!L[q])continue;const v=new Float32Array(L.n);if(q==='sc')v.fill(1);v.set(L[q].subarray(0,k0));L[q]=v;}
        D.forEach((q,j)=>{L.r[K0+j]=q.c0[0];L.g[K0+j]=q.c0[1];L.b[K0+j]=q.c0[2];});},
      step(k,al){if(J.col!==C)return;const v=jView(),W=v.W,H=v.H,G=colGeo(W,H),[tx,ty]=G.p(idx),r=G.d*0.46,m=2.08*r/ND,sc1=m/v.z*Math.sqrt(N/M)*(S1.cs/cs)*f1*1.15,tt=NOW()/1000;
        const rs=ND*0.53*v.z,sd=tx>v.cx+W*0.03?1:-1,bx=Math.max(W*0.1,Math.min(W*0.9,v.cx+sd*rs*1.9)),by=(v.cy+ty)/2+H*0.03;   // seitlich an der neuen Station vorbei
        D.forEach((q,j)=>{const i=K0+j,t=Math.max(0,Math.min(1,(k-q.dl)/0.56)),e=ease(t),u=1-e,wb=1-e;
          const x0=v.cx+(q.x+Math.sin(tt*7+q.ph)*ND*0.012-v.camX)*v.z,y0=v.cy+(q.y-v.camY)*v.z,x1=tx+(q.tx-n.x)*m,y1=ty+(q.ty-n.y)*m,sp=1-(f1<1?0.75:0.88)*Math.sin(e*Math.PI);
          // unterwegs ziehen sich die Tropfen zu einem Strang zusammen
          const cx0=v.cx+(a.x-v.camX)*v.z,cy0=v.cy+(a.y-v.camY)*v.z,ax=u*u*cx0+2*u*e*bx+e*e*tx,ay=u*u*cy0+2*u*e*by+e*e*ty,ox=(x0-cx0)*u+(x1-tx)*e,oy=(y0-cy0)*u+(y1-ty)*e;
          const px=ax+ox*sp+q.sw*rs*0.12*Math.sin(e*Math.PI),py=ay+oy*sp;
          L.x[i]=(px-v.cx)/v.z+v.camX;L.y[i]=(py-v.cy)/v.z+v.camY;L.a[i]=al;if(L.sc)L.sc[i]=u+sc1*e+(f1<1?0:1.25*Math.sin(e*Math.PI));const mc=f1<1?0:0.7*Math.sin(e*Math.PI);const col=c=>{const own=q.c0[c]+(q.c1[c]-q.c0[c])*e;return own+(M0[c]+(M1[c]-M0[c])*e-own)*mc;};L.r[i]=col(0);L.g[i]=col(1);L.b[i]=col(2);   /* Liquid: glatter, dicker Strang in Mischfarbe statt Brösel */});
        if(k>=0.86&&!o.land){o.land=NOW();colSnd();}}};}
  function colSnd(){if(!S.sOn)return;const c=au();if(!c)return;const t=c.currentTime+.01,g=AC.createGain();g.gain.value=((S.sl||{}).pop??100)/100;g.connect(MG);BUS=g;
    try{plop(t,520,.2);bub(t+.05,620,.1);bub(t+.12,820,.08);}catch(_){}BUS=null;GONE(g,1200);}
  function colDraw(W,H,top){const C=J.col,now=NOW(),G=colGeo(W,H),R=G.d/2;wx.save();wx.lineJoin='round';wx.lineCap='round';wx.textAlign='center';wx.textBaseline='middle';
    const pop=i=>COLARR?1:Math.max(0,Math.min(1,(now-C.t0-i*(C.from?35:110))/360));
    if(!top&&G.ln)G.ln.forEach(l=>{const al=Math.max(0,Math.min(1,(now-C.t0-430-l.b*60)/220)),v=COLARR?1:al;if(v<=0)return;   // Linien: erst blass als Plan, hell, sobald der Kreis dahinter gefüllt ist
      const A=G.p(l.a),B=G.p(l.b),q=Math.hypot(B[0]-A[0],B[1]-A[1])||1,ux=(B[0]-A[0])/q,uy=(B[1]-A[1])/q,e=R*0.97,x0=A[0]+ux*e,y0=A[1]+uy*e,x1=B[0]-ux*e,y1=B[1]-uy*e,ob=C.it[l.b],f=ob.land?ease(Math.min(1,(now-ob.land)/COLT.pop)):0;
      const seg=(k,w,c)=>{wx.lineWidth=w;wx.strokeStyle=c;wx.beginPath();wx.moveTo(x0,y0);wx.lineTo(x0+(x1-x0)*k,y0+(y1-y0)*k);wx.stroke();},lw=Math.max(2,R*(l.tr?0.09:0.13));
      wx.globalAlpha=v;seg(1,lw+2,'rgba(18,16,28,.45)');seg(1,lw,l.tr?'rgba(217,184,255,.3)':'rgba(217,184,255,.45)');if(f>0)seg(f,lw,l.tr?'rgba(255,255,255,.55)':'#fff');});
    C.it.forEach((o,i)=>{const a=pop(i);if(a<=0)return;let[x,y]=G.p(i);if(C.from&&a<1){const e=bk(a);x=C.from[0]+(x-C.from[0])*e;y=C.from[1]+(y-C.from[1])*e;}const ld=o.land?Math.min(1,(now-o.land)/COLT.pop):-1,k=C.from?0.3+0.7*bk(a):bk(a);
      if(!top){if(ld>=1)return;const r=R*0.92*k;wx.globalAlpha=Math.min(1,a*(C.from?8:2));wx.fillStyle='rgba(18,16,28,.62)';wx.beginPath();wx.arc(x,y,r,0,Math.PI*2);wx.fill();   // leerer Platz (unter der Farbe)
        wx.lineWidth=Math.max(1.5,R*0.07);wx.strokeStyle='#d9b8ff';wx.setLineDash([R*0.3,R*0.22]);wx.stroke();wx.setLineDash([]);
        wx.font=`${R*1.05*k}px 'Lilita One',system-ui,sans-serif`;wx.fillStyle='#d9b8ff';wx.fillText('?',x,y+R*0.05);return;}
      if(ld>=0){const r=R*0.92*(1+0.1*Math.sin(ld*Math.PI));wx.globalAlpha=Math.min(1,ld*1.6);   // Farbe ist da → Mini-Bild blendet darüber ein
        const g=wx.createRadialGradient(x,y-r*0.2,r*0.1,x,y,r);g.addColorStop(0,'#3a3350');g.addColorStop(1,'#17141f');wx.fillStyle=g;wx.beginPath();wx.arc(x,y,r,0,Math.PI*2);wx.fill();
        wx.imageSmoothingEnabled=true;wx.imageSmoothingQuality='high';wx.drawImage(o.n.s.c,x-r*1.04,y-r*1.04,r*2.08,r*2.08);   // laufendes Bild der Station (Pixel/3D bleiben animiert)
        wx.lineWidth=Math.max(2,R*0.1);wx.strokeStyle='#d9b8ff';wx.beginPath();wx.arc(x,y,r,0,Math.PI*2);wx.stroke();}
      {const br=Math.max(8,R*0.36)*k,bx=x+R*0.68*k,by=y-R*0.68*k;   // Nummer, wächst mit dem Kreis
        wx.globalAlpha=Math.min(1,a*(C.from?8:2));wx.fillStyle='#ffd23f';wx.strokeStyle='#111';wx.lineWidth=Math.max(1.5,br*0.15);wx.beginPath();wx.arc(bx,by,br,0,Math.PI*2);wx.fill();wx.stroke();
        wx.font=`${br*1.3}px 'Lilita One',system-ui,sans-serif`;wx.fillStyle='#111';wx.fillText(String(i+1),bx,by+br*0.07);}});
    wx.restore();}
  // Custom-Station ohne Übergang davor (erste Station): Kreis füllt sich, wenn sie erscheint
  function colFirst(n){const o=J.col&&J.col.it.find(q=>q.n===n);if(!o||o.t)return;o.t=o.land=NOW();colSnd();}
  /* 🔢 Nummern im Überblick (S.fxN, Standard aus): Abzeichen oben links an jeder Station, von unten (1) nach oben, ploppen nacheinander auf */
  function numDraw(X,Y,z,W){const t=NOW()-J.num,bk=k=>{const c=1.70158;k-=1;return 1+(c+1)*k*k*k+c*k*k;};
    J.nodes.forEach((n,i)=>{const k=Math.max(0,Math.min(1,(t-i*220)/360));if(k<=0||n.vis<=0)return;const r=ND*0.53*z,br=Math.max(11,r*0.3)*bk(k);
      let bx=X(n.x)-r*0.74,by=Y(n.y)-r*0.74;bx=Math.max(bx,W*SAFE.side+br);
      wx.save();wx.globalAlpha=Math.min(1,k*3)*n.vis;wx.shadowColor='rgba(0,0,0,.45)';wx.shadowBlur=br*0.4;
      wx.fillStyle='#ffd23f';wx.beginPath();wx.arc(bx,by,br,0,Math.PI*2);wx.fill();wx.shadowBlur=0;
      wx.lineWidth=Math.max(2,br*0.14);wx.strokeStyle='#111';wx.stroke();
      const fs=br*1.25;wx.font=`${fs}px 'Lilita One',system-ui,sans-serif`;wx.textAlign='center';wx.textBaseline='middle';wx.fillStyle='#111';wx.fillText(String(i+1),bx,by+fs*0.06);wx.restore();});}
  async function jFinale(instant){const back=J.nodes.filter(n=>n.vis<1);   // alle Stationen tauchen im Überblick wieder auf
    if(camOn())jGrid();const rg=back.map(n=>n.ring),dl=[];
    if(!J.grid&&J.nodes.some(n=>n.dr)){const G=J.nodes.map(n=>({side:n.side}));jPlace(G);J.nodes.forEach((n,i)=>{n.hx=n.x;n.hy=n.y;n.gx=G[i].x;n.gy=G[i].y;if(n.dr){const l=jLine(i-1,i);l.p=0;dl.push(l);}});}   // v642: direkt enthüllte Stationen rücken auf eigene Plätze    
    const go=k=>{J.fit=ease(k);dl.forEach(l=>{l.p=ease(Math.max(0,(k-0.5)/0.5));});back.forEach((n,i)=>{n.ring=Math.max(rg[i],ease(k));});if(J.nodes[0].gx!=null)J.nodes.forEach(n=>{n.x=n.hx+(n.gx-n.hx)*J.fit;n.y=n.hy+(n.gy-n.hy)*J.fit;});J.labs=Math.max(0,(k-0.5)*2);back.forEach(n=>{n.vis=Math.max(0,(k-0.3)/0.7);n.s.block=1+20*(1-Math.min(1,Math.max(0,(k-0.3)/0.7)));n.s.dirty=true;});};labEl.style.visibility='hidden';
    const half=()=>J.nodes.forEach(n=>{if(!n.os||!n.osl||n.s.r!==n.os)return;const sl=n.osl;show(sl,n.r);sl.fi=n.s.fi;sl.t=n.s.t;slots.add(sl);n.ws=sl;n.wp=0;tween(500,k=>{n.wp=0.5*ease(k);});});   // v591: Original ◐ Shiny halb/halb
    if(instant){go(1);J.nodes.forEach(n=>{if(!n.pal)palGrow(n,1);});half();if(S.fxN)J.num=-1e6;return;}snd('finale');bgEnd();await tween(1200,go);back.forEach(n=>{n.s.block=1;n.s.dirty=true;});J.nodes.forEach(n=>{if(!n.pal)palGrow(n,1);});half();if(S.fxN)J.num=NOW()+250;}
  /* ---------- v571 Effekte (Standard aus): ◐ Wischer, 🌈 Holo-Glanz, 💥 Kamera-Ruck ---------- */
  let WSL=null;const HO=document.createElement('canvas'),HOX=HO.getContext('2d');
  function punch(a){if(S.fxP)J.pk={t0:NOW(),a:a||1};}
  async function fxWipe(n){if(!n.ro)return;if(!WSL){const c=document.createElement('canvas');c.width=c.height=NS;WSL=slot(c);WSL.circ=true;}
    show(WSL,n.ro);WSL.fi=n.s.fi;WSL.t=n.s.t;slots.add(WSL);n.ws=WSL;n.wp=0;   // gleicher Takt wie die Custom-Station (Pixel-Animation)
    try{await tween(650,k=>{n.wp=ease(k)*0.85;});await SLEEP(320);await tween(560,k=>{n.wp=0.85*(1-ease(k));});}finally{n.wp=0;n.ws=null;slots.delete(WSL);}}
  // Aussehen (S.fxWs): rb = Regenbogen-Kante mit Funkeln (Standard), liq = flüssige Welle mit Tropfen, line = Linie mit Griff (v571)
  function fxWipeDraw(n,sx,sy,z,r,cx,stO){cx=cx||wx;const L=sx-ND/2*z,Tp=sy-ND/2*z,S0=ND*z,lx=L+S0*n.wp,st=stO||S.fxWs||'rb',tm=NOW()/1000,
      liq=st==='liq',A=liq?S0*0.035:0,wv=y=>lx+A*Math.sin((y-sy)/(S0*0.16)+tm*5)+A*0.45*Math.sin((y-sy)/(S0*0.07)-tm*7);
    cx.save();cx.beginPath();if(liq){cx.moveTo(L,Tp);for(let y=Tp;y<=Tp+S0;y+=Math.max(2,S0/60))cx.lineTo(wv(y),y);cx.lineTo(L,Tp+S0);cx.closePath();}else cx.rect(L,Tp,lx-L,S0);
    cx.clip();cx.globalAlpha=n.vis;cx.drawImage(n.ws.c,L,Tp,S0,S0);cx.restore();   // links der Kante: Original
    const h=Math.sqrt(Math.max(0,r*r-(lx-sx)*(lx-sx)));if(h<2)return;const al=Math.min(1,n.wp*8)*n.vis*(n.wa??1);
    cx.save();cx.globalAlpha=al;cx.lineCap='round';
    if(st==='line'){cx.shadowColor='rgba(0,0,0,.55)';cx.shadowBlur=10*z;
      cx.strokeStyle='#fff';cx.lineWidth=Math.max(2,6*z);cx.beginPath();cx.moveTo(lx,sy-h);cx.lineTo(lx,sy+h);cx.stroke();
      const hr=Math.max(6,22*z);cx.fillStyle='#fff';cx.beginPath();cx.arc(lx,sy,hr,0,Math.PI*2);cx.fill();cx.shadowBlur=0;
      cx.fillStyle='#222';cx.beginPath();cx.moveTo(lx-hr*0.2,sy-hr*0.38);cx.lineTo(lx-hr*0.62,sy);cx.lineTo(lx-hr*0.2,sy+hr*0.38);cx.fill();
      cx.beginPath();cx.moveTo(lx+hr*0.2,sy-hr*0.38);cx.lineTo(lx+hr*0.62,sy);cx.lineTo(lx+hr*0.2,sy+hr*0.38);cx.fill();cx.restore();return;}
    cx.beginPath();cx.arc(sx,sy,r,0,Math.PI*2);cx.clip();   // Kante bleibt im Kreis
    if(liq){const g=cx.createLinearGradient(0,sy-r,0,sy+r);g.addColorStop(0,'#e9d6ff');g.addColorStop(0.5,'#b48cf0');g.addColorStop(1,'#8b5fd0');
      const pth=()=>{cx.beginPath();for(let y=sy-h;y<=sy+h;y+=Math.max(2,S0/60))y===sy-h?cx.moveTo(wv(y),y):cx.lineTo(wv(y),y);};
      cx.shadowColor='rgba(120,70,200,.6)';cx.shadowBlur=12*z;cx.strokeStyle=g;cx.lineWidth=Math.max(4,13*z);pth();cx.stroke();
      cx.shadowBlur=0;cx.strokeStyle='rgba(255,255,255,.85)';cx.lineWidth=Math.max(1,3*z);cx.save();cx.translate(-3.5*z,0);pth();cx.stroke();cx.restore();
      for(let i=0;i<7;i++){const ph=(tm*0.55+i/7)%1,y=sy-h+2*h*((i*0.37+0.11)%1),dx=(i%2?1:-1)*(6+ph*26)*z,rr=Math.max(1.5,(7-5*ph)*z*(1+(i%3)*0.3));   // Tropfen lösen sich von der Kante
        cx.globalAlpha=al*(1-ph);cx.fillStyle=i%2?'#d9b8ff':'#fff';cx.beginPath();cx.arc(wv(y)+dx,y+ph*14*z,rr,0,Math.PI*2);cx.fill();}
      cx.restore();return;}
    const g=cx.createLinearGradient(0,sy-h,0,sy+h);['#ff5aa0','#ffdc50','#5affaa','#50c8ff','#be6eff'].forEach((c,i,a)=>g.addColorStop(i/(a.length-1),c));
    cx.globalCompositeOperation='lighter';cx.globalAlpha=al*0.35;cx.strokeStyle=g;cx.lineWidth=Math.max(6,26*z);cx.beginPath();cx.moveTo(lx,sy-h);cx.lineTo(lx,sy+h);cx.stroke();   // weicher Schein
    cx.globalCompositeOperation='source-over';cx.globalAlpha=al;cx.shadowColor='rgba(255,255,255,.9)';cx.shadowBlur=10*z;cx.lineWidth=Math.max(2,6*z);cx.stroke();
    cx.shadowBlur=0;cx.strokeStyle='rgba(255,255,255,.9)';cx.lineWidth=Math.max(1,2*z);cx.stroke();
    const star=(x,y,R)=>{cx.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4,q=k%2?R*0.28:R;wx[k?'lineTo':'moveTo'](x+Math.sin(a)*q,y-Math.cos(a)*q);}cx.closePath();cx.fill();};
    cx.fillStyle='#fff';cx.shadowColor='rgba(255,255,255,.9)';cx.shadowBlur=8*z;
    for(let i=0;i<6;i++){const tw=0.5+0.5*Math.sin(tm*6+i*2.1),y=sy-h*0.85+1.7*h*((i*0.41+0.07)%1);if(tw<0.15)continue;
      cx.globalAlpha=al*tw;star(lx+(i%2?1:-1)*(8+i*2)*z,y,Math.max(3,(10+6*(i%3))*z*tw));}   // Funkeln wie beim Shiny
    cx.restore();}
  function fxHolo(n,delay){if(!S.fxH)return;LATER(()=>{n.ho=0;tween(1400,k=>{n.ho=k;}).then(()=>{n.ho=null;});},delay||0);}
  const HOC=['rgba(255,80,160,.75)','rgba(255,220,80,.8)','rgba(90,255,170,.8)','rgba(80,200,255,.8)','rgba(190,110,255,.75)'];
  function fxHoloDraw(n,sx,sy,z,d){if(n.vis<=0.01)return;const w=Math.max(8,Math.ceil(ND*z*d));if(HO.width!==w||HO.height!==w){HO.width=HO.height=w;}
    HOX.setTransform(1,0,0,1,0,0);HOX.globalCompositeOperation='source-over';HOX.clearRect(0,0,w,w);HOX.drawImage(n.s.c,0,0,w,w);
    HOX.globalCompositeOperation='source-in';const p=-0.4+1.8*n.ho,bw=0.3,g=HOX.createLinearGradient(0,w,w,0),cl=v=>Math.max(0,Math.min(1,v));
    g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(cl(p-bw-0.001),'rgba(255,255,255,0)');HOC.forEach((c,i)=>g.addColorStop(cl(p-bw+(i+0.5)*2*bw/HOC.length),c));
    g.addColorStop(cl(p+bw+0.001),'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,255,255,0)');HOX.fillStyle=g;HOX.fillRect(0,0,w,w);HOX.globalCompositeOperation='source-over';
    wx.save();wx.globalCompositeOperation='screen';wx.globalAlpha=n.vis*0.9;wx.drawImage(HO,sx-ND/2*z,sy-ND/2*z,ND*z,ND*z);wx.restore();}
  /* v591 Original ◐ Shiny in einer Station (Wunsch des Nutzers: wer schneller redet, braucht nicht zwei Stationen): Station landet als Original,
     dann wischt die Kante von rechts nach links das Shiny herein (hält kurz in der Mitte), Name, Ring und Farbkreise wechseln zum Shiny.
     Danach zeigt die Station das Shiny (Übergang zur nächsten startet vom Shiny), im Überblick halb Original / halb Shiny. */
  function osReset(n){if(!n.os)return;if(n.osl)slots.delete(n.osl);n.ws=null;n.wp=0;n.col='#ffffff';if(n.name0)n.name=n.name0;if(n.pal0){n.pal=null;n.pal0=null;}}
  async function fxOS(n,tap){if(!tap)await SLEEP(300);if(!n.osl){const c=document.createElement('canvas');c.width=c.height=NS;n.osl=slot(c);n.osl.circ=true;}const sl=n.osl;
    show(sl,n.r);sl.fi=n.s.fi;sl.t=n.s.t;slots.add(sl);n.wa=0;n.ws=sl;n.wp=1.08;n.s.r=n.os;n.s.dirty=true;   // Original liegt darüber, darunter schon das Shiny (gleicher Takt)
    let mix=null;if(S.pal&&n.pal&&n.pal.length){try{const k=n.role;n.role='shiny';const p2=palSurf(n);n.role=k;
        if(p2&&p2.length===n.pal.length){const rg=c=>(String(c).match(/\d+/g)||[0,0,0]).slice(0,3).map(Number);n.pal0=n.pal;
          const A=n.pal.map(o=>rg(o.col)),B=p2.map(o=>rg(o.col));n.pal=n.pal.map(o=>Object.assign({},o));
          mix=k2=>n.pal.forEach((o,i)=>{o.col='rgb('+A[i].map((x,j)=>Math.round(x+(B[i][j]-x)*k2)).join(',')+')';});}}catch(e){}}
    const set=w=>{n.wp=w;if(mix)mix(Math.max(0,Math.min(1,1-w)));};
    n.name0=n.name0||n.name;
    // v592: Kante startet außerhalb des Kreises (1,08) und blendet ein – vorher hing sie beim Landen schon sichtbar rechts im Kreis
    const say=()=>{n.col='#fdd835';snd('shiny');sparkle(22);setLab('Shiny <span class="st">✦</span>','s');};
    try{if(tap){let d=0;await tween(DRT,k=>{n.wa=Math.min(1,k*5);set(1.08*(1-ease(k)));if(k>=0.45&&!d){d=1;say();}});return;}   // v642: auf eigenen Tipp, ein Zug ohne Halt
      await tween(720,k=>{n.wa=Math.min(1,k*4);set(1.08-0.58*ease(k));});n.wa=1;say();
      await SLEEP(320);await tween(560,k=>set(0.5*(1-ease(k))));}
    finally{set(0);n.wa=null;n.ws=null;slots.delete(sl);n.col='#fdd835';n.name=n.name0+' · Shiny';}}
  // v642: Custom wischt über die vorige Station a herein (gleicher Platz, gleiche Quelle); a.s liegt dabei als linkes Bild über n
  var DRT=700;
  async function jDirect(a,n){hqGo();n.s.fi=a.s.fi;n.s.t=a.s.t;n.s.block=1;n.s.dirty=true;draw(n.s);const col=n.col;let mix=null;
    if(S.pal)try{n.pal=palSurf(n)||palOf(n);n.pl=null;const rg=c=>(String(c).match(/\d+/g)||[0,0,0]).slice(0,3).map(Number);
      if(a.pal&&a.pal.length&&a.pal.length===n.pal.length){const A=a.pal.map(o=>rg(o.col)),B=n.pal.map(o=>rg(o.col));n.pal=n.pal.map(o=>Object.assign({},o));n.pk=1;
        mix=k=>n.pal.forEach((o,i)=>{o.col='rgb('+A[i].map((x,j)=>Math.round(x+(B[i][j]-x)*k)).join(',')+')';});mix(0);}else{n.pal=null;n.pk=0;}}catch(e){n.pal=null;n.pk=0;}
    n.wa=0;n.ws=a.s;n.wp=1.08;n.col=a.col;n.vis=n.ring=1;a.vis=a.ring=0;let d=0;
    const say=()=>{if(d)return;d=1;n.col=col;if(n.snd)snd(n.snd);sparkle(30);setLab(n.name,n.cls);if(J.col&&J.col.t0===Infinity)J.col.t0=NOW();colFirst(n);if(!mix)palGrow(n);};
    try{await tween(DRT,k=>{n.wa=Math.min(1,k*5);n.wp=1.08*(1-ease(k));if(mix)mix(ease(k));if(k>=0.45)say();});}finally{say();n.wp=0;n.ws=null;n.wa=null;}
    punch(1);}
  async function fxLand(n){if(n.os&&n.cls==='o')return n.osTap?undefined:fxOS(n);if(n.cls!=='c')return;if(n.ro)await fxWipe(n);fxHolo(n);}
  function jClear(){HQ&&(HQ.gone=false);if(WSL)slots.delete(WSL);J.nodes.forEach(n=>{if(n.osl)slots.delete(n.osl);});J.pk=null;J.col=null;J.on=false;J.nodes.forEach(n=>slots.delete(n.s));J.nodes=[];J.parts=null;wcv.style.display='none';}
  // Preset einer anderen Form lesen, ohne das bearbeitete Pokémon zu wechseln (für Form-Stationen)
  async function buildP(id){const art=await getPair(id,'art'),old=perGet(id);let g,Fr,FA=null;
    if(old&&old.sv===2&&old.F&&old.g&&old.g.length&&old.g[0].s){g=old.g;Fr=old.F;FA=old.FA||null;}else{const d=detectArt(art,id);g=d.g;Fr=d.F;}
    g.forEach((x,i)=>{if(i>=KFINE)x.sp=1;});
    const Q={id,k:KFINE,g,Fa:surfInfo(g,Fr),FA:FA||surfaces(g),S:old&&old.S?Object.fromEntries(Object.entries(old.S).filter(([k,q])=>q.g.length&&q.g[0].f).map(([k,q])=>[k,{g:q.g,F:surfInfo(q.g,q.F),FA:q.FA,ey:q.ey,dn:q.dn,ek:q.ek}])):{},ey:old&&old.ey,
      vars:old&&old.vars?old.vars:[{n:'A',t:[],lock:[],sep:true}],cur:old?old.cur||0:0,fresh:!old};
    Object.defineProperty(Q,'F',{get(){return FF(V(),srcOf(P.id));}});if(Q.cur>=Q.vars.length)Q.cur=0;return Q;}
  // P nur für den (synchronen) Start von fn umstellen – render/surfCounts merken sich P selbst. Vorher blieb P über alle Wartezeiten umgestellt.
  function withP(Q,fn){const keep=P;P=Q;try{return Promise.resolve(fn());}finally{P=keep;}}
  async function jNodes(){const id=HM(),L=[],QC=new Map();J.warn=[];
    for(const o of stlGet()){if(!o.on||stNA(o))continue;const t=norm(o);
      try{let Q=null;if(t.f!==P.id){Q=QC.get(t.f);if(!Q){Q=await buildP(t.f);QC.set(t.f,Q);}if(t.r==='custom'&&Q.fresh&&!J.warn.includes(nm(t.f)))J.warn.push(nm(t.f));}
        const M=Q||P,v=t.r==='custom'?M.vars[Math.min(t.v??M.cur,M.vars.length-1)]:undefined;
        if(!Q&&v&&pxK(t.s)&&!((v.ts||{})[t.s]||[]).some(x=>x)&&!J.warn.includes(stName(o)))J.warn.push(stName(o));   // anderes Sprite noch nicht eingefärbt
        const r=Q?await withP(Q,()=>render(t.f,t.s,t.r,v)):await render(t.f,t.s,t.r,v);if(!r)continue;
        let ro=null,os=null;if(o.wp&&t.r==='custom')try{ro=Q?await withP(Q,()=>render(t.f,t.s,'orig')):await render(t.f,t.s,'orig');}catch(e){}   // Wischer: Original derselben Quelle
        if(o.wp&&t.r==='orig')try{os=Q?await withP(Q,()=>render(t.f,t.s,'shiny')):await render(t.f,t.s,'shiny');}catch(e){}   // v591: Original ◐ Shiny in einer Station
        const pr=L[L.length-1],dr=!!(o.dr&&t.r==='custom'&&pr&&pr.pf===t.f&&pr.src===t.s);if(dr){ro=null;if(pr.os)pr.osTap=true;}   // v642
        L.push({pf:t.f,dr,name:stStage(o),col:t.r==='orig'?'#ffffff':t.r==='shiny'?'#fdd835':'#d9b8ff',cls:t.r==='orig'?'o':t.r==='shiny'?'s':'c',src:t.s,role:t.r,Q,v,r,side:!!o.side,ro,os,
          snd:t.r==='orig'?null:t.r==='shiny'?'shiny':isPx(t.s)?'pop':'custom'});}catch(e){}}
    return L;}

  /* ---------- Ablauf ---------- */
  let STEPS=[],FIN=[];
  function steps(){if(!P)return[];const st=[];
    if(!J.nodes.length)return st;J.nodes.forEach((n,i)=>{st.push(!i?{a:'j0',l:n.name}:n.dr?{a:'jd',to:i,l:'◐ '+n.name}:{a:'jl',to:i,l:'→ '+n.name});if(n.osTap)st.push({a:'js',to:i,l:'◐ Shiny'});});if(!colOn()&&J.nodes.length>1)st.push({a:'jfin',l:'Überblick'});
    return st;}
  async function preload(){const src=srcOf(P.id);const jobs=[render(P.id,src,'orig'),render(P.id,src,'shiny').catch(()=>null)];P.vars.forEach(v=>jobs.push(render(P.id,src,'custom',v)));await Promise.all(jobs);
    jClear();{jBuild(await jNodes());if(S.pal){const cA=await surfCounts('art').catch(()=>null);for(const n of J.nodes){n.cntA=cA;n.cnt=n.Q?await withP(n.Q,()=>surfCounts(n.src)).catch(()=>null):n.src==='art'?cA:await surfCounts(n.src).catch(()=>null);}}}}
  function clearStage(){grid.innerHTML='';grid.className='cs-grid';FIN.forEach(s=>{slots.delete(s);s.c.width=s.c.height=1;});FIN=[];main.classList.remove('gone');
    spark.innerHTML='';qm.classList.remove('on');hlOff();jClear();}
  async function runStep(i){const s=STEPS[i],src=srcOf(P.id);hint.style.display='none';
    if(i===0){bgStart();T.stage.classList.toggle('cs-camon',camOn());if(camOn())T.clipPeek(true);}
    if(s.a==='j0'){if(S.trans!=='cloud')lqGL.warm();J.on=true;wcv.style.display='block';main.classList.add('gone');J.nodes.forEach(n=>{show(n.s,n.r);n.vis=0;n.ring=0;osReset(n);});J.camY=0;J.camX=0;J.fit=0;J.labs=0;J.num=0;J.lines=[];
      const n0=J.nodes[0];colInit(T.clipMon&&T.clipMon()&&!camOn()?900:150);if(J.col&&n0.cls==='o'&&J.nodes[1]&&J.nodes[1].dr)J.col.t0=Infinity;jDraw();   // v628: Kreise lösen die Frage ab
      if(T.clipMon&&T.clipMon()){let ok=false;try{ok=await jIntro(n0,()=>T.clipHide());}catch(e){console.error(e);}if(!ok)T.clipHide();   // Clip-Wechsel „🔥 Pokémon“
        snd(n0.cls==='o'?'reveal':n0.snd||'pop');if(n0.cls!=='o')sparkle(22);setLab(n0.cls==='s'?'Shiny <span class="st">✦</span>':n0.name,n0.cls);if(!ok)await jShow(n0,700);punch(1);colFirst(n0);palGrow(n0);await fxLand(n0);return;}
      snd(n0.cls==='o'?'reveal':n0.snd||'pop');if(n0.cls!=='o')sparkle(22);setLab(n0.cls==='s'?'Shiny <span class="st">✦</span>':n0.name,n0.cls);await jShow(n0,700);punch(1);colFirst(n0);palGrow(n0);await fxLand(n0);return;}
    if(s.a==='jl'){const n=J.nodes[s.to];labEl.style.visibility='hidden';await (S.trans==='cloud'?jLeg:jLiquid)(s.to-1,s.to);punch(n.cls==='o'?0.6:1);if(n.snd)snd(n.snd);if(n.cls!=='o')sparkle(n.cls==='c'?30:22);
      setLab(n.cls==='s'?'Shiny <span class="st">✦</span>':n.name,n.cls);palGrow(n);if(colOn()&&s.to===J.nodes.length-1)bgEnd();await fxLand(n);return;}
    if(s.a==='js')return fxOS(J.nodes[s.to],1);
    if(s.a==='jd'){await jDirect(J.nodes[s.to-1],J.nodes[s.to]);if(colOn()&&s.to===J.nodes.length-1)bgEnd();fxHolo(J.nodes[s.to]);return;}
    if(s.a==='jfin'){await jFinale(false);J.nodes.filter(n=>n.cls==='c').forEach((n,i)=>fxHolo(n,i*140));return;}
  }
  // Vorher/Nachher-Wischer (1,53 s) zählt in die „Pause nach jedem Schritt“ (v578, Nutzer: nach dem Wischer dauerte es zu lang bis zur nächsten Station)
  const wpMs=k=>{const n=J.nodes[k];return !n||n.osTap?0:n.os?1900:n.cls==='c'&&n.ro?1530:0;},pauseSec=()=>{const e=T.$('autoSec');return e?(+e.value||0):1.4;};
  T.flow({count:()=>STEPS.length,label:i=>STEPS[i]?STEPS[i].l:'',
    estimate:i=>{const s=STEPS[i];if(!s)return 0;const wp=k=>Math.max(0,wpMs(k)-pauseSec()*1000);if(s.a==='j0')return (T.clipMonSel&&T.clipMonSel()?(camOn()?830:1400):720)+wp(0);if(s.a==='jl')return (S.trans==='cloud'?2200:lqMs()+40)+wp(s.to);if(s.a==='js'||s.a==='jd')return DRT;if(s.a==='jfin')return 1150;return 0;},
    pause:i=>{const s=STEPS[i];if(!s||(s.a!=='j0'&&s.a!=='jl'))return null;const w=wpMs(s.a==='j0'?0:s.to)/1000;return w?Math.max(0,pauseSec()-w):null;},   // v578: Wischer läuft in der Pause mit
    reset:async()=>{bgStop(.3);T.stage.classList.remove('cs-camon');if(S.cam)T.clipPeek(false);clearStage();layout();setTitle();hint.style.display='';
      if(!P){STEPS=[];MAIN.r=null;MAIN.dirty=true;setLab('');return;}
      T.status('Bereite Bilder vor …');
      try{await preload();STEPS=steps();swUI();thumbs();T.status(`${nm(P.id)} – ${P.F.length} Farbflächen · ${P.vars.length} Variante(n) · Quelle: ${srcOf(P.id)==='px'?'Pixel ('+pxOpt(P.id)[2]+')':SRC[srcOf(P.id)].n}${srcOf(P.id)==='3d'?' ('+(await getPair(P.id,'3d')).game+')':''}`);if(J.warn&&J.warn.length)$('status').textContent+=' · ⚠ Noch ohne eigene Farben: '+J.warn.join(', ');}catch(e){T.status('Bild konnte nicht geladen werden.');}
      await preview();try{bdWarm();}catch(e){}},
    run:async i=>{if(i===0){MAIN.r=null;MAIN.dirty=true;setLab('');}await runStep(i);}});
  // Reihenfolge nach dem Arbeitsablauf (v540): erst Pokémon + Karten, dann Short-Einstellungen, zuletzt Aufnahme. Ton + Bühne anfangs eingeklappt.

  /* ---------- v594 🖼 Thumbnail (Wunsch des Nutzers): Standbild 1080×1920 – oben Name + „Custom-Shiny“, großer Kreis links Original, rechts die gewählte Station,
     Kante nach dem Übergang (Liquid = flüssige Kante, Pixelwolke = Pixel-Kante), unten frei (Gesicht/Aufrufe). Nichts wird gespeichert außer der Station-Wahl in der Sitzung. ---------- */
  T.group('Thumbnail',`<div class="bar"><span class="seg" id="shiny-thF"><button data-x="yt">▶ YouTube</button><button data-x="tt">♪ TikTok</button></span></div>
    <div class="bar"><label style="flex:1">Station <select id="shiny-thSt" style="width:100%"></select></label></div>
    <div class="bar"><label style="flex:1" title="Wo die Kante den Kreis teilt – links Original, rechts die Station">Teilung <input type="range" id="shiny-thPos" min="20" max="80" step="1" value="50" style="width:100%"></label><b id="shiny-thPosV">50 %</b></div>
    <div class="bar"><button class="pri" id="shiny-thGo">🖼 Thumbnail erzeugen</button><button id="shiny-thSh" disabled>⇪ Teilen / Sichern</button></div>
    <p class="hint" id="shiny-thInfo">Links Original, rechts die Station · Kante wie der Übergang (Liquid / Pixelwolke) · Bild lange drücken → „Zu Fotos hinzufügen“.</p>
    <img id="shiny-thImg" hidden alt="Thumbnail" style="width:min(100%,320px);display:block;margin:6px auto;border-radius:12px;box-shadow:0 4px 18px rgba(0,0,0,.5)">`);
  var TH_SEL=null,TH_FILE=null,TH_URL=null,TH_IM=null,TH_BUSY=false,TH_NEXT=false;   // var: thUI läuft schon aus cardsUI, bevor dieser Teil erreicht ist
  function thList(){return P?stlGet().map((o,i)=>({o,i})).filter(({o})=>o.on&&!stNA(o)):[];}
  function thKey(o){const t=norm(o);return[t.f,t.r,t.s,o.v??''].join('|');}
  function thUI(){const sel=$('thSt');if(!sel)return;const L=thList();
    if(!L.some(x=>thKey(x.o)===TH_SEL)){const c=L.find(x=>norm(x.o).r==='custom')||L[L.length-1];TH_SEL=c?thKey(c.o):null;}
    sel.innerHTML=L.map(({o})=>`<option value="${HBW.esc(thKey(o))}"${thKey(o)===TH_SEL?' selected':''}>${HBW.esc(stName(o))}</option>`).join('');
    $('thGo').disabled=!L.length;thPosUI();thFUI();}
  // v595 Teilung je Station (S.thPos[Schlüssel] = 20…80, Standard 50)
  function thPosUI(){const v=((S.thPos||{})[TH_SEL])??50;$('thPos').value=v;$('thPosV').textContent=v+' %';}
  // v643 Format: TikTok = gleiches Bild, aber alles im mittleren 3:4-Ausschnitt (y 240–1680), den das Profil-Raster zeigt; unten links bleibt Platz für die Aufrufzahl. S.thF='tt', fehlt = YouTube.
  function thFUI(){$('thF').querySelectorAll('button').forEach(b=>b.classList.toggle('on',(b.dataset.x==='tt')===(S.thF==='tt')));}
  $('thF').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x==='tt')S.thF='tt';else delete S.thF;save();thFUI();if(TH_IM){if(TH_IM.key===TH_SEL)thDraw();else thMake();}};
  $('thSt').onchange=()=>{TH_SEL=$('thSt').value;thPosUI();};
  $('thPos').oninput=()=>{const v=+$('thPos').value;$('thPosV').textContent=v+' %';S.thPos=S.thPos||{};if(v===50)delete S.thPos[TH_SEL];else S.thPos[TH_SEL]=v;if(!Object.keys(S.thPos).length)delete S.thPos;save();
    if(TH_IM&&TH_IM.key===TH_SEL)thDraw();};   // Vorschau folgt beim Schieben (Bilder bleiben im Zwischenspeicher)
  $('thPos').onchange=()=>{if(!TH_IM||TH_IM.key!==TH_SEL)thMake();};
  async function thImg(t,role,v,M,box){const c=document.createElement('canvas');c.width=c.height=box;const sl=slot(c);sl.circ=true;
    const r=M===P?await render(t.f,t.s,role,v):await withP(M,()=>render(t.f,t.s,role,v));if(!r)throw new Error('bild');show(sl,r);
    if(r.live){slots.add(sl);for(let k=0;k<60&&r.live.n.k<0;k++)await HBW.sleep(100);await HBW.sleep(120);slots.delete(sl);}
    draw(sl);return c;}
  const thPat=l=>new Promise(res=>{const src=l?window.MU_PAT_SRC_L:window.MU_PAT_SRC;if(!src)return res(null);const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src=src;});
  // Pixel-Kante (Pixelwolke): Original links bis zu einer treppigen Kante, dazu Pixel-Blöcke, die sich von der Kante lösen
  function thPixEdge(cx,base,orig,L,Tp,S0,lx,sx,sy,R){const b=S0/30;let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
    cx.save();cx.beginPath();for(let y=Tp;y<Tp+S0;y+=b){const xe=Math.round((lx+(rnd()-0.5)*2.4*b-L)/b)*b+L;cx.rect(L,y,xe-L,b+0.5);}cx.clip();cx.drawImage(orig,L,Tp,S0,S0);cx.restore();
    const sam=(c,x,y)=>{const k=c.width/S0,d=c.getContext('2d').getImageData(Math.max(0,Math.min(c.width-1,Math.round((x-L)*k))),Math.max(0,Math.min(c.height-1,Math.round((y-Tp)*k))),1,1).data;return d[3]>160?`rgb(${d[0]},${d[1]},${d[2]})`:null;};
    cx.save();cx.beginPath();cx.arc(sx,sy,R,0,Math.PI*2);cx.clip();
    for(let k=0;k<260;k++){const y=Tp+rnd()*S0,side=rnd()<0.5?-1:1,dd=Math.pow(rnd(),1.8)*5*b,x=lx+side*dd,col=sam(side<0?base:orig,lx-side*b*0.6,y);if(!col)continue;
      const q=b*(0.45+0.55*rnd())*(1-dd/(6*b));cx.globalAlpha=Math.max(0.15,1-dd/(5.5*b));cx.fillStyle=col;cx.fillRect(Math.round(x/b*2)*b/2-q/2,Math.round(y/b*2)*b/2-q/2,q,q);}
    cx.globalAlpha=0.5;cx.globalCompositeOperation='lighter';const g=cx.createLinearGradient(lx-b*1.5,0,lx+b*1.5,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(0.5,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');
    cx.fillStyle=g;cx.fillRect(lx-b*1.5,Tp,b*3,S0);cx.restore();}
  async function thMake(){const L=thList(),it=L.find(x=>thKey(x.o)===TH_SEL)||L[0];if(!it)return;const o=it.o,t=norm(o);
    $('thGo').disabled=true;$('thInfo').textContent='Erzeuge Thumbnail …';
    try{let M=P;if(t.f!==P.id){M=QT.get(t.f);if(!M){M=await buildP(t.f);QT.set(t.f,M);}}
      const v=t.r==='custom'?M.vars[Math.min(t.v??M.cur,M.vars.length-1)]:undefined,right=t.r==='orig'?'shiny':t.r;
      const box=Math.round(500/0.53),l=!!(T.light&&T.light());
      const [imR,imL,pat]=await Promise.all([thImg(t,right,v,M,box),thImg(t,'orig',undefined,M,box),thPat(l)]);
      try{await document.fonts.load('100px Bangers');}catch(e){}
      TH_IM={key:thKey(o),o,t,right,imR,imL,pat,l,box};await thDraw();
    }catch(e){console.error(e);$('thInfo').textContent='Thumbnail ließ sich nicht erzeugen.';}
    finally{$('thGo').disabled=false;}}
  // Zeichnen aus den zwischengespeicherten Bildern; beim Schieben läuft höchstens ein Durchgang, der letzte Wert wird nachgeholt
  async function thDraw(){if(TH_BUSY){TH_NEXT=true;return;}TH_BUSY=true;
    try{do{TH_NEXT=false;await thDraw1();}while(TH_NEXT);}catch(e){console.error(e);$('thInfo').textContent='Thumbnail ließ sich nicht erzeugen.';}finally{TH_BUSY=false;}}
  async function thDraw1(){const{o,t,right,imR,imL,pat,l,box}=TH_IM,pos=(((S.thPos||{})[TH_IM.key])??50)/100;
    {const tt=S.thF==='tt',W=1080,H=1920,Rr=tt?435:500,C=[W/2,tt?1085:1075];
      const c=document.createElement('canvas');c.width=W;c.height=H;const cx=c.getContext('2d');
      cx.fillStyle=l?'#f3f4f6':'#26272c';cx.fillRect(0,0,W,H);
      if(pat){const tl=Math.round(W*0.34);for(let y=0;y<H;y+=tl)for(let x=0;x<W;x+=tl)cx.drawImage(pat,x,y,tl,tl);}
      const vg=cx.createRadialGradient(W/2,H*0.5,W*0.35,W/2,H*0.5,H*0.62);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,l?'rgba(60,64,80,.18)':'rgba(0,0,0,.55)');cx.fillStyle=vg;cx.fillRect(0,0,W,H);
      const col=right==='custom'?'#d9b8ff':'#fdd835',rc=lc(col);
      // Schein + Kreis wie auf der Bühne
      cx.save();cx.shadowColor=right==='custom'?'rgba(190,150,255,.75)':'rgba(253,216,53,.6)';cx.shadowBlur=90;cx.fillStyle=l?'rgba(255,255,255,.6)':'rgba(30,31,36,.9)';cx.beginPath();cx.arc(C[0],C[1],Rr,0,Math.PI*2);cx.fill();cx.restore();
      const gr=cx.createRadialGradient(C[0],C[1],0,C[0],C[1],Rr);gr.addColorStop(0,rc+'40');gr.addColorStop(0.7,rc+'14');gr.addColorStop(1,rc+'00');cx.fillStyle=gr;cx.beginPath();cx.arc(C[0],C[1],Rr,0,Math.PI*2);cx.fill();
      const S0=box*Rr/500,L0=C[0]-S0/2,T0=C[1]-S0/2,lx=C[0]-Rr+2*Rr*pos;
      cx.drawImage(imR,L0,T0,S0,S0);
      if(S.trans==='cloud')thPixEdge(cx,imR,imL,L0,T0,S0,lx,C[0],C[1],Rr);
      else fxWipeDraw({wp:(lx-L0)/S0,ws:{c:imL},vis:1,wa:1},C[0],C[1],S0/ND,Rr,cx,'liq');
      cx.lineWidth=12;cx.strokeStyle=rc;cx.globalAlpha=0.9;cx.beginPath();cx.arc(C[0],C[1],Rr,0,Math.PI*2);cx.stroke();cx.globalAlpha=1;
      // Schrift im Kanal-Stil (Bangers, schwarze Kontur, leicht schräg)
      const word=(s2,y,max,fill,rot,maxW)=>{cx.save();cx.font=`${max}px Bangers, 'Luckiest Guy', system-ui`;let w=cx.measureText(s2).width,fs=max;if(w>maxW){fs=max*maxW/w;cx.font=`${fs}px Bangers, 'Luckiest Guy', system-ui`;}
        cx.translate(W/2,y);cx.rotate(rot*Math.PI/180);cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';
        cx.fillStyle='rgba(0,0,0,.75)';cx.strokeStyle='rgba(0,0,0,.75)';cx.lineWidth=fs*0.17;cx.strokeText(s2,fs*0.05,fs*0.06);cx.fillText(s2,fs*0.05,fs*0.06);
        cx.strokeStyle='#000';cx.lineWidth=fs*0.16;cx.strokeText(s2,0,0);cx.fillStyle=fill;cx.fillText(s2,0,0);cx.restore();};
      word(nm(t.f).toUpperCase(),tt?390:215,tt?200:210,'#ffd628',-3,W*(tt?0.86:0.9));
      word('CUSTOM-SHINY',tt?562:410,tt?112:120,'#ffffff',-3,W*0.8);
      const tag=(s2,x,fill)=>{cx.save();cx.font='74px Bangers, system-ui';cx.textAlign='center';cx.textBaseline='top';cx.lineJoin='round';cx.lineWidth=14;cx.strokeStyle='#000';cx.strokeText(s2,x,C[1]+Rr+18);cx.fillStyle=fill;cx.fillText(s2,x,C[1]+Rr+18);cx.restore();};
      const tx=(a,b)=>Math.max(170,Math.min(W-170,(a+b)/2));   // Beschriftung mittig unter der jeweiligen Hälfte, nicht über den Rand
      tag('ORIGINAL',Math.min(tx(C[0]-Rr,lx),lx-150),'#9ccbff');tag(right==='custom'?'CUSTOM':'SHINY',Math.max(tx(lx,C[0]+Rr),lx+150),right==='custom'?'#d9b8ff':'#fdd835');
      const blob=await new Promise(res=>c.toBlob(res,'image/png'));if(!blob)throw new Error('png');
      const fn=`thumbnail-${tt?'tiktok-':''}${nm(t.f).toLowerCase().replace(/[^a-z0-9äöüß]+/g,'-')}.png`;TH_FILE=new File([blob],fn,{type:'image/png'});
      if(TH_URL)URL.revokeObjectURL(TH_URL);TH_URL=URL.createObjectURL(blob);const im=$('thImg');im.src=TH_URL;im.hidden=false;$('thSh').disabled=false;
      $('thInfo').textContent=`Fertig: ${tt?'TikTok · ':''}${stName(o)} · Kante ${S.trans==='cloud'?'Pixelwolke':'Liquid'} · Teilung ${Math.round(pos*100)} % · Bild lange drücken → „Zu Fotos hinzufügen“ oder ⇪ Teilen.`;
    }}
  /* ---------- v598 🏷 Format-Abzeichen (Wunsch des Nutzers): solange der Kamera-Clip zu sehen ist, steht oben schon der Bühnen-Titel
     (Name + „Custom-Shiny“, gleiche Lage → beim Wechsel bleibt er nahtlos stehen) und darunter ein kleiner Kreis, der im Kreis
     Original → Shiny → Custom zeigt (Custom als Silhouette mit „?“ oder schon in der Custom-Farbe). Standard aus (S.bd), S.bdM = 'sil'|'col'. ---------- */
  {const info=$('cInfo');if(info){const bar=document.createElement('div');bar.className='bar';bar.id='shiny-bdBar';
    bar.innerHTML=`<label title="Solange du im Bild bist: Titel oben + kleiner Kreis Original → Shiny → Custom"><input type="checkbox" id="shiny-bd"> 🏷 Format-Abzeichen</label><span class="seg" id="shiny-bdA"><button data-x="0">◯ Kreis</button><button data-x="1">💧 Liquid-Bogen</button><button data-x="2">❓ Silhouette</button></span><span class="seg" id="shiny-bdM"><button data-x="sil">Silhouette ?</button><button data-x="col">Custom-Farbe</button></span><button id="shiny-bdArr">✥ Anordnen</button>`;
    info.after(bar);const ab=document.createElement('div');ab.className='bar';ab.id='shiny-bdArrBar';ab.hidden=true;
    ab.innerHTML=`<label style="flex:1">Größe <input type="range" id="shiny-bdSz" min="50" max="200" step="1" value="100" style="width:100%"></label><b id="shiny-bdSzV">100 %</b><button id="shiny-bdRst">↺</button><button class="pri" id="shiny-bdOk">✓ Fertig</button>`;
    bar.after(ab);const h=document.createElement('p');h.className='hint';h.id='shiny-bdArrH';h.hidden=true;h.textContent='Abzeichen auf dem Standbild mit dem Finger verschieben, zwei Finger = Größe. Je Format gemerkt.';ab.after(h);}}
  const BD={el:document.createElement('div'),im:null,key:'',on:false,raf:0,busy:false,arr:false};
  BD.el.className='cs-badge';BD.el.innerHTML=`<div class="cs-title hbw-t"><span class="n"></span><span class="s"></span></div>
    <div class="cs-bdr"><div class="cs-bdc"><canvas width="300" height="300"></canvas></div><div class="cs-bdx"><div class="cs-bdl hbw-t"></div><div class="cs-bdd"><i></i><i></i><i></i></div></div></div>`;
  T.stage.appendChild(BD.el);
  const bdCv=BD.el.querySelector('canvas'),bdX=bdCv.getContext('2d'),bdC=BD.el.querySelector('.cs-bdc'),bdL=BD.el.querySelector('.cs-bdl'),bdD=[...BD.el.querySelectorAll('.cs-bdd i')];
  function bdUI(){const c=$('bd');if(!c)return;c.checked=!!S.bd;$('bdA').hidden=!S.bd;$('bdM').hidden=!S.bd||S.bdA===2;BD.el.classList.toggle('arc',S.bdA===1&&!BD.baFail);BD.el.classList.toggle('sq',S.bdA===2);$('bdA').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.x===String(S.bdA||0)));$('bdArr').hidden=!S.bd||BD.arr;$('bdArrBar').hidden=$('bdArrH').hidden=!BD.arr;$('bdM').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.x===(S.bdM||'sil')));}
  if($('bd')){$('bd').onchange=()=>{if($('bd').checked)S.bd=1;else{delete S.bd;bdArrEnd();}save();bdUI();bdCheck();if(camUI)camUI();};
    $('bdA').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x==='0')delete S.bdA;else S.bdA=+b.dataset.x;save();bdUI();bdLayApply();BD.on=false;bdCheck();try{hqUI();}catch(e){}if(camUI)camUI();};
    $('bdM').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x==='sil')delete S.bdM;else S.bdM=b.dataset.x;save();bdUI();BD.on=false;bdCheck();};bdUI();}
  // Bilder: Artwork des Shorts (HOME) – Original, Shiny, Custom (Variante der ersten Custom-Artwork-Station, sonst die gerade gewählte)
  async function bdPrep(){if(!P)return;const id=HM(),st=stlGet().map(norm).find(t=>t.f===id&&t.r==='custom'&&t.s==='art');
    let M=P;if(id!==P.id){M=QT.get(id);if(!M){M=await buildP(id);QT.set(id,M);}}
    const v=M.vars[Math.min(st&&st.v!=null?st.v:M.cur,M.vars.length-1)],t={f:id,s:'art'},sil=(S.bdM||'sil')==='sil';
    const [o,s,c]=await Promise.all([thImg(t,'orig',undefined,M,300),thImg(t,'shiny',undefined,M,300),thImg(t,'custom',v,M,300)]);
    let cu=c;if(sil){cu=document.createElement('canvas');cu.width=cu.height=300;const x=cu.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#5b3a92';x.fillRect(0,0,300,300);}
    BD.im={o,s,c:cu,sil};baPrep(BD.im);}
  // v599: läuft einmal Original → Shiny → Custom und ist zum Wechsel fertig (Uhr = Clip-Zeit). Wechselzeit aus den getippten Zeiten
  // (beim Mittippen die alte); ohne Zeit 5,4 s. Custom steht ein Drittel der Zeit, bis zum Wechsel.
  const BDP=[['ORIGINAL','#b9c0cc','o'],['SHINY','#fdd835','s'],['CUSTOM','#c9a2ff','c']];
  function bdPhase(t){const sw=(T.clipSw&&T.clipSw())||5.4,w=Math.min(0.45,sw*0.1),h=Math.max(0.1,(sw-2*w)/3);
    if(t<h)return[0,0];if(t<h+w)return[0,(t-h)/w];if(t<2*h+w)return[1,0];if(t<2*h+2*w)return[1,(t-2*h-w)/w];return[2,0];}
  function bdDraw(now){const v=bdVid(),[k,e]=bdPhase(VT(v)),
      ease=e<.5?2*e*e:1-Math.pow(-2*e+2,2)/2,n=Math.min(2,k+1),cur=e>=.5?n:k,im=BD.im;
    bdX.clearRect(0,0,300,300);
    if(im){bdX.drawImage(im[BDP[k][2]],0,0);if(e>0){const x=ease*300;bdX.save();bdX.beginPath();bdX.rect(0,0,x,300);bdX.clip();bdX.clearRect(0,0,x,300);bdX.drawImage(im[BDP[n][2]],0,0);bdX.restore();
        bdX.fillStyle='rgba(255,255,255,.9)';bdX.shadowColor='#fff';bdX.shadowBlur=14;bdX.fillRect(x-3,0,6,300);bdX.shadowBlur=0;}
      if(im.sil&&cur===2){const al=k===2?1:Math.min(1,(e-.5)*4);   // Fragezeichen über der Silhouette
        if(al>0){const z=1+0.06*Math.sin(now/180);bdX.save();bdX.globalAlpha=al;bdX.translate(150,160);bdX.scale(z,z);bdX.font="150px 'Lilita One', system-ui";bdX.textAlign='center';bdX.textBaseline='middle';bdX.lineJoin='round';bdX.lineWidth=16;bdX.strokeStyle='#111';bdX.strokeText('?',0,0);bdX.fillStyle='#e6d2ff';bdX.fillText('?',0,0);bdX.restore();}}}
    const lt=BDP[cur][0]+(cur===2&&im&&im.sil?' ?':'');
    if(bdL.textContent!==lt){bdL.textContent=lt;bdL.style.color=BDP[cur][1];bdC.style.borderColor=BDP[cur][1];bdD.forEach((d,i)=>d.classList.toggle('on',i<=cur));}}
  /* ---------- v612 ❓ Silhouetten-Kreis (Wunsch des Nutzers, S.bdA=2): großer runder Kreis über dem Kamerabild (Standard: auf dem Pulli
     unter dem Gesicht) mit dem Pokémon des Shorts als schwarze, verpixelte Silhouette + pulsierendem „?“. Entpixelt sich bis zum Wechsel
     (Uhr = Clip-Zeit, Wechselzeit wie beim Abzeichen). Beim Wechsel „🔥 Pokémon“ springt die erste Station aus genau diesem Kreis heraus
     und färbt sich im Flug ein (jIntro). Lage per ✥ Anordnen unter S.bdLay.qs/qv. ---------- */
  var BQ={el:document.createElement('div'),cv:document.createElement('canvas'),sm:document.createElement('canvas'),g:0,fly:false};
  BQ.el.className='cs-bdq';BQ.cv.width=BQ.cv.height=300;BQ.el.appendChild(BQ.cv);BD.el.appendChild(BQ.el);
  const BQX=BQ.cv.getContext('2d'),BQS=BQ.sm.getContext('2d');
  function bqCells(t){const sw=(T.clipSw&&T.clipSw())||5.4,p=Math.max(0,Math.min(1,t/Math.max(0.5,sw*0.92)));   // 0 → grob, kurz vor dem Wechsel scharf
    return p>=1?0:Math.round(10*Math.pow(16,p*p));}   // 10 … 160 Zellen über die Breite, quadratisch langsam am Anfang
  // v613 (Nutzer): Kreis ploppt zusammen mit der Frage + Wusch auf (Clip-Zeit 0,05–0,5 s, gleiche Kurve wie die Frage), danach ein Puls-Ring vom Rand nach außen
  const popB=k=>k<=0?0:k<.6?.25+.85*(k/.6):k<.8?1.1-.14*((k-.6)/.2):.96+.04*((k-.8)/.2);
  function bqPopOf(t){const k=Math.max(0,Math.min(1,(t-0.05)/0.45)),q=Math.max(0,Math.min(1,(t-0.5)/0.7));let b=popB(k);
    if(q>0&&q<1)b*=1+0.05*Math.sin(Math.PI*Math.min(1,q/0.35));   // kleiner Schlag beim Puls
    return{k,q,b};}
  function bqPop(t){const{k,q,b}=bqPopOf(BD.arr?9:t),key=k+'|'+q;if(BQ.pk===key)return;BQ.pk=key;
    const e=BQ.el.style;e.opacity=Math.min(1,k*3);e.setProperty('--bp',b);
    const sh='0 0 0 .5cqw rgba(0,0,0,.35),0 1cqw 3cqw rgba(0,0,0,.55)';
    if(q>0&&q<1){const r=(1-Math.pow(1-q,2.2)),a=(1-q)*0.85;e.boxShadow=`0 0 0 ${(0.5+r*7).toFixed(2)}cqw rgba(255,224,90,${(a*0.55).toFixed(3)}),0 0 0 ${(0.5+r*3.5).toFixed(2)}cqw rgba(255,255,255,${a.toFixed(3)}),${sh}`;}
    else e.boxShadow='';}
  function bqDraw(now){const v=bdVid(),t=VT(v);BQX.clearRect(0,0,300,300);if(BQ.fly)return;bqPop(t);bqInner(BQX,t,now);}
  // Inhalt des Kreises (Silhouette + „?“) auf 300 × 300 Einheiten; auch für den Video-Export
  function bqInner(X,t,now){const im=BD.im;
    if(im&&im.o){if(BQ.imK!==im){BQ.imK=im;BQ.g=0;}const g=BD.arr?14:bqCells(t),sz=232,o=(300-sz)/2;
      X.save();X.beginPath();X.arc(150,150,150,0,Math.PI*2);X.clip();
      if(g){if(BQ.g!==g){BQ.g=g;BQ.sm.width=BQ.sm.height=g;BQS.clearRect(0,0,g,g);BQS.imageSmoothingEnabled=true;BQS.drawImage(im.o,0,0,g,g);
          BQS.globalCompositeOperation='source-in';BQS.fillStyle='#0d0d12';BQS.fillRect(0,0,g,g);BQS.globalCompositeOperation='source-over';
          const d=BQS.getImageData(0,0,g,g);for(let i=3;i<d.data.length;i+=4)d.data[i]=d.data[i]>90?255:0;BQS.putImageData(d,0,0);}   // harte Pixel-Kanten
        X.imageSmoothingEnabled=false;X.drawImage(BQ.sm,o,o,sz,sz);}
      else{if(!BQ.sh){BQ.sh=document.createElement('canvas');BQ.sh.width=BQ.sh.height=300;}
        if(BQ.shK!==im){BQ.shK=im;const c=BQ.sh.getContext('2d');c.clearRect(0,0,300,300);c.drawImage(im.o,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#0d0d12';c.fillRect(0,0,300,300);c.globalCompositeOperation='source-over';}
        X.imageSmoothingEnabled=true;X.drawImage(BQ.sh,o,o,sz,sz);}
      X.restore();}
    const z=1+0.08*Math.sin(now/170);X.save();X.translate(150,158);X.scale(z,z);X.font="140px 'Lilita One', system-ui";X.textAlign='center';X.textBaseline='middle';
    X.lineJoin='round';X.lineWidth=14;X.strokeStyle='#3a1d6e';X.strokeText('?',0,0);X.fillStyle='#fff';X.fillText('?',0,0);X.restore();}
  // Lage des Kreises auf der Bühne (für den Absprung in jIntro): Mitte + Durchmesser des Bildbereichs in Bühnen-Pixeln
  function bqRect(){if(S.bdA!==2||!S.bd||!BD.on||!BD.im)return null;const r=BQ.cv.getBoundingClientRect(),R=T.stage.getBoundingClientRect(),k=T.stage.clientWidth/R.width;
    if(!r.width)return null;return{x:(r.left+r.width/2-R.left)*k,y:(r.top+r.height/2-R.top)*k,d:r.width*k*232/300,o:BD.im.o};}
  function bdLoop(now){if(!BD.on){BD.raf=0;if(BA.cv.width>1){BA.cv.width=BA.cv.height=1;BA.ok=0;}return;}bdPaint(now);BD.raf=RAF(bdLoop);}
  // v605: geht beim Bogen etwas schief, nicht still verschwinden – Meldung + für diese Sitzung das Kreis-Abzeichen zeigen
  function bdPaint(now){if(S.bdA===2)return bqDraw(now);if(S.bdA===1&&!BD.baFail){try{baDraw(now);return;}catch(e){BD.baFail=String(e&&e.message||e);console.error(e);BD.el.classList.remove('arc');T.status('💧 Liquid-Bogen ging nicht ('+BD.baFail+') – zeige stattdessen den Kreis. Bitte Bescheid geben.');}}bdDraw(now);}
  /* ---------- v604 💧 Liquid-Bogen (Wunsch des Nutzers, Alternative zum Kreis, S.bdA=1): Liquid fließt von links außerhalb des Bildes herein,
     wird zum Original (links), fließt im Bogen über dem Kopf zum Shiny (oben Mitte) und weiter zur Custom-Silhouette (rechts).
     Immer nur eine Station sichtbar. Stil wie der Liquid-Übergang (liqDraw), nur schneller. Uhr = Clip-Zeit, Custom ist zum Wechsel fertig. ---------- */
  const BA={cv:document.createElement('canvas'),box:document.createElement('div'),legs:null};
  BA.cv.className='cs-bda-cv';BA.box.className='cs-bda';BD.el.append(BA.cv,BA.box);const BAX=BA.cv.getContext('2d');
  const BAN=30,BAA=[205,270,335];   // Raster der Farbzellen, Winkel der drei Stationen auf dem Bogen (270° = oben)
  function baCells(c){const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,st=c.width/BAN,out=[];
    for(let y=0;y<BAN;y++)for(let x=0;x<BAN;x++){const px=Math.min(c.width-1,Math.round((x+0.5)*st)),py=Math.min(c.height-1,Math.round((y+0.5)*st)),i=(py*c.width+px)*4;
      if(d[i+3]>128)out.push({u:(x+0.5)/BAN-0.5,v:(y+0.5)/BAN-0.5,c:[d[i],d[i+1],d[i+2]]});}return out;}
  function baPrep(im){let sd=4711;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;   // fester Zufall → jeder Durchlauf gleich
    const C=[baCells(im.o),baCells(im.s),baCells(im.c)];
    BA.legs=[0,1,2].map(k=>{const tgt=C[k].slice().sort((p,q)=>q.v-p.v),src=k?C[k-1].slice().sort((p,q)=>q.u-p.u):null,nt=tgt.length,ns=src?Math.max(1,src.length):1;
      const L=tgt.map((t,j)=>{const s=src?src[Math.min(src.length-1,Math.floor(j*ns/Math.max(1,nt)))]:{u:-0.3-rnd()*0.4,v:(rnd()-0.5)*0.35,c:t.c};
        return{s,t,ph:rnd()*6.28,dl:j/Math.max(1,nt)*0.42+rnd()*0.02,sw:rnd()-0.5};});
      const mean=a=>{const m=[0,0,0];a.forEach(q=>{for(let i=0;i<3;i++)m[i]+=q.c[i];});return m.map(v=>v/Math.max(1,a.length));};
      L.ms=mean(L.map(q=>q.s));L.mt=mean(tgt);return L;});}   // v607: Mittelfarben – im Flug fließt ein einheitlicher Strom statt Farbflecken
  // v607: Liquid nur im Rechteck um die Tropfen rechnen (statt ganzer Bühne) und dafür doppelt so fein → glattere Ränder, weniger Rechenzeit
  function baLiq(x,Lq,G){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,ms=1;for(let i=0;i<Lq.n;i++){if(Lq.a[i]<=0.02)continue;const a=Lq.x[i],b=Lq.y[i];if(a<x0)x0=a;if(a>x1)x1=a;if(b<y0)y0=b;if(b>y1)y1=b;if(Lq.sc[i]>ms)ms=Lq.sc[i];}
    if(x1<x0)return;const pd=Lq.rad*ms*3.4+4;x0=Math.max(-pd,Math.floor(x0-pd));y0=Math.floor(y0-pd);x1=Math.min(G.W+pd,Math.ceil(x1+pd));y1=Math.ceil(y1+pd);if(x1<=x0)return;
    const f=2;x.save();x.translate(x0,y0);x.scale(1/f,1/f);liqDraw(Lq,a=>(a-x0)*f,a=>(a-y0)*f,f,(x1-x0)*f,(y1-y0)*f,x);x.restore();}
  // Lage: drei Stationen auf einem Kreisbogen über dem Kopf; Anordnen verschiebt/skaliert das Ganze (S.bdLay.as/av)
  function baGeo(){const W=T.stage.offsetWidth||1,H=T.stage.offsetHeight||1,v=T.stage.classList.contains('v'),u=Math.min(W,H*0.5625),L=bdLay(),sc=L.s||1;
    const R=0.34*u,D=0.27*u,cx=W/2,cy=(v?0.2:0.175)*H+R,P0=BAA.map(a=>[cx+R*Math.cos(a*Math.PI/180),cy+R*Math.sin(a*Math.PI/180)]);
    const lh=0.075*u,bx0=P0[0][0]-D/2,bx1=P0[2][0]+D/2,by0=P0[1][1]-D/2,by1=P0[0][1]+D/2+lh,mx=(bx0+bx1)/2,my=(by0+by1)/2,ox=(L.x||0)/100*W,oy=(L.y||0)/100*H;
    const tf=p=>[mx+(p[0]-mx)*sc+ox,my+(p[1]-my)*sc+oy];
    return{W,H,u:u*sc,D:D*sc,P:P0.map(tf),C:tf([cx,cy]),R:R*sc,box:[mx+(bx0-mx)*sc+ox,my+(by0-my)*sc+oy,(bx1-bx0)*sc,(by1-by0)*sc]};}
  // Takt aus der Wechselzeit: herein → Original steht → zerfließt → Shiny steht → zerfließt → Custom steht bis zum Wechsel
  function baTime(){const sw=(T.clipSw&&T.clipSw())||5.4;let F=Math.max(0.35,Math.min(1.1,sw*0.14)),M=F*0.35,E=F*0.2,h=(sw-0.1-3*(F+E)-2*M)/3;
    if(h<0.25){const f=Math.max(0.3,(sw-0.1-0.75)/(3*1.2+2*0.35));F=f;M=f*0.35;E=f*0.2;h=Math.max(0.1,(sw-0.1-3*(F+E)-2*M)/3);}
    const L=[];let t=0.1;for(let k=0;k<3;k++){const m=k?M:0;L.push({m0:t,f0:t+m,e0:t+m+F,e1:t+m+F+E});t+=m+F+E+h;}return{F,M,E,L};}
  const BAL=[['ORIGINAL','#b9c0cc','o'],['SHINY','#fdd835','s'],['CUSTOM','#c9a2ff','c']];
  function baImg(x,G,k,al,lv){const im=BD.im;if(!im||al<=0)return;const p=G.P[k],D=G.D,c=im[BAL[k][2]];x.save();x.globalAlpha=al;
    if(lv!=null){x.beginPath();x.rect(p[0]-D,lv,D*2,p[1]+D-lv);x.clip();}
    x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=0.035*G.u;x.shadowOffsetY=0.01*G.u;x.drawImage(c,p[0]-D/2,p[1]-D/2,D,D);x.restore();}
  function baLab(x,G,k,al,now){if(al<=0)return;const p=G.P[k],D=G.D,u=G.u,im=BD.im;x.save();x.globalAlpha=al;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
    if(k===2&&im&&im.sil){const z=1+0.06*Math.sin(now/180);x.save();x.translate(p[0],p[1]+D*0.03);x.scale(z,z);x.font=`${D*0.5}px 'Lilita One', system-ui`;x.lineWidth=D*0.05;x.strokeStyle='#111';x.strokeText('?',0,0);x.fillStyle='#e6d2ff';x.fillText('?',0,0);x.restore();}
    x.font=`${0.062*u}px 'Lilita One', system-ui`;x.lineWidth=0.014*u;x.strokeStyle='#111';x.strokeText(BAL[k][0],p[0],p[1]+D*0.5+0.03*u);x.fillStyle=BAL[k][1];x.fillText(BAL[k][0],p[0],p[1]+D*0.5+0.03*u);x.restore();}
  const baBz=(a,c,b,e)=>(1-e)*(1-e)*a+2*(1-e)*e*c+e*e*b;
  // v605 (Nutzer: Bogen erschien am iPhone nicht): Zeichenfläche nur noch als Streifen um den Bogen (statt ganze Bühne in 2×) und nach dem
  // Ausblenden freigegeben – iOS hat ein knappes Gesamtbudget für Canvas-Speicher; ist es voll, bleibt eine neue Fläche still leer.
  function baDraw(now){const G=baGeo(),dpr=(CK.t!=null?2:Math.min(1.5,window.devicePixelRatio||1)),[bl,bt,bw,bh]=G.box,y0=Math.max(0,Math.floor(bt-0.3*G.u)),y1=Math.min(G.H,Math.ceil(bt+bh+0.2*G.u)),
      cw=Math.round(G.W*dpr),ch=Math.max(1,Math.round((y1-y0)*dpr));
    if(BA.cv.width!==cw||BA.cv.height!==ch){BA.cv.width=cw;BA.cv.height=ch;BA.ok=0;}
    const cs=BA.cv.style;if(cs.top!==y0+'px')cs.top=y0+'px';if(cs.height!==(y1-y0)+'px')cs.height=(y1-y0)+'px';   // v606: Höhe eigenständig – oben am Rand blieb top 0 und die alte Höhe stehen → Bild in die Länge gezogen
    const b=BA.box.style;b.left=bl+'px';b.top=bt+'px';b.width=bw+'px';b.height=bh+'px';
    const x=BAX;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cw,ch);x.setTransform(dpr,0,0,dpr,0,-y0*dpr);if(!BD.im||!BA.legs)return;BA.y0=y0;BA.dpr=dpr;
    if(BD.arr){for(let k=0;k<3;k++){baImg(x,G,k,1);baLab(x,G,k,1,now);}return;}   // Anordnen: alle drei auf einmal
    const vd=bdVid(),t=VT(vd),TM=baTime(),D=G.D,tt=now/1000;
    // welcher Abschnitt? k = Bein (0 herein, 1 Original→Shiny, 2 Shiny→Custom)
    let k=0;for(let i=2;i>=0;i--)if(t>=TM.L[i].m0){k=i;break;}const Lg=TM.L[k];
    if(vd&&(CK.t!=null||!vd.paused)&&!BD.arr){if(BA.lt==null||t<BA.lt-0.2)BA.sk=-1;BA.lt=t;for(let i=BA.sk+1;i<=k&&t>=TM.L[i].m0;i++){if(t<TM.L[i].e0-0.05)baSnd(i,TM.L[i],TM,t);BA.sk=i;}}
    if(t<Lg.m0){return;}   // noch nichts (ganz am Anfang)
    const legs=BA.legs[k],tg=G.P[k],sp=k?G.P[k-1]:[-0.2*G.W,G.P[0][1]+0.16*G.u];
    // Kontrollpunkt: Schnittpunkt der Tangenten am Bogen (Strom bleibt außen, nicht über dem Kopf); herein: von links unten
    let ctl;if(k){const a=(BAA[k-1]+BAA[k])/2*Math.PI/180,hf=(BAA[k]-BAA[k-1])/2*Math.PI/180,r=G.R/Math.cos(hf);ctl=[G.C[0]+r*Math.cos(a),G.C[1]+r*Math.sin(a)];}
    else ctl=[tg[0]-0.12*G.u,tg[1]+0.14*G.u];
    const Lq={csc:1,n:legs.length,rad:D/BAN*0.6,sc:new Float32Array(legs.length).fill(1),x:new Float32Array(legs.length),y:new Float32Array(legs.length),r:new Float32Array(legs.length),g:new Float32Array(legs.length),b:new Float32Array(legs.length),a:new Float32Array(legs.length)};
    const put=(j,px,py,c,al)=>{Lq.x[j]=px;Lq.y[j]=py;Lq.r[j]=c[0];Lq.g[j]=c[1];Lq.b[j]=c[2];Lq.a[j]=al;};
    const top=tg[1]-D*0.5,bot=tg[1]+D*0.5,SP=(q)=>k?[sp[0]+q.s.u*D,sp[1]+q.s.v*D]:[sp[0]+q.s.u*G.u,sp[1]+q.s.v*G.u];
    if(t<Lg.f0){const m=(t-Lg.m0)/TM.M;   // 1) Zerfließen der alten Station
      baImg(x,G,k-1,Math.max(0,1-m*2.5));baLab(x,G,k-1,Math.max(0,1-m*3),now);
      legs.forEach((q,j)=>{const s=SP(q);put(j,s[0]+Math.sin(tt*7+q.ph)*D*0.012*m,s[1]+D*0.03*m*m+Math.cos(tt*6+q.ph)*D*0.01*m,q.s.c,Math.min(1,m*3));});
      baLiq(x,Lq,G);return;}
    if(t<Lg.e0){const kk=(t-Lg.f0)/TM.F,FL=0.5,lv=bot+(top-bot)*ease(Math.max(0,Math.min(1,(kk-0.42)/0.55)));   // 2) Fließen + Füllen von unten
      baImg(x,G,k,1,lv);
      legs.forEach((q,j)=>{const e0=Math.max(0,Math.min(1,(kk-q.dl)/FL)),e=ease(e0),x1=tg[0]+q.t.u*D,y1=tg[1]+q.t.v*D;
        if(e0>=1){const al=(y1>lv+D*0.02?Math.max(0,1-(y1-lv)/(D*0.1)):1)*Math.max(0,Math.min(1,(1-kk)/0.12));put(j,x1+Math.sin(tt*6+q.ph)*D*0.006,Math.max(y1,lv),q.t.c,al);return;}
        const s=SP(q),sx=s[0]+(k?Math.sin(tt*7+q.ph)*D*0.012:0),sy=s[1]+(k?D*0.03:0),wv=Math.sin(tt*2.2+q.ph*0.3)*D*0.04,mx=ctl[0]+q.sw*D*0.12,my=ctl[1]+wv+q.sw*D*0.06;
        // v607 (Nutzer-Video: beim schnellen Fließen eine lange, fleckige Wurst): Tropfen ziehen sich im Flug zu einem runden Strom um die Mittellinie
        // zusammen (Abstand bis −70 %, dafür dicker) und nehmen die Mittelfarbe an; am Ziel wieder eigene Lage und Farbe.
        const sn=Math.sin(e*Math.PI),py=Math.max(y1,lv),ox=baBz(sx,mx,x1,e),oy=baBz(sy,my,py,e),cx=baBz(sp[0],ctl[0],tg[0],e),cy=baBz(sp[1]+(k?D*0.03:0),ctl[1],tg[1],e),sq=1-0.7*sn;
        Lq.sc[j]=1+1.4*sn;const w=Math.min(1,sn*1.8)*0.85,cc=[0,1,2].map(i=>{const a=q.s.c[i]+(q.t.c[i]-q.s.c[i])*e,m=legs.ms[i]+(legs.mt[i]-legs.ms[i])*e;return a+(m-a)*w;});
        put(j,cx+(ox-cx)*sq,cy+(oy-cy)*sq,cc,1);});
      Lq.c0=[0,1,2].map(i=>legs.ms[i]+(legs.mt[i]-legs.ms[i])*Math.max(0,Math.min(1,kk)));
      baLiq(x,Lq,G);return;}
    // 3) Ankommen: v607 legte hier noch die Tropfen (Zellenfarben) über das fertige Bild → sah am iPhone kurz zerpixelt aus (Nutzer-Video).
    //    v608: nur noch das Bild, das weich nachwippt (gedämpfte Stauchung von unten), Name blendet ein.
    if(t<Lg.e1){const m=(t-Lg.e0)/TM.E,w=Math.sin(m*Math.PI*1.5)*(1-m)*0.07;x.save();x.translate(tg[0],tg[1]+D/2);x.scale(1+w,1-w);x.translate(-tg[0],-tg[1]-D/2);baImg(x,G,k,1);x.restore();baLab(x,G,k,m,now);return;}
    baImg(x,G,k,1);baLab(x,G,k,1,now);baChk(G,k);}   // Station steht
  // v608 Ton (Wunsch des Nutzers): je Bein Wusch mit Filterfahrt über die Fließzeit, Blubbern beim Zerfließen, Plopp + Spritzer beim Ankommen.
  // Nur bei laufendem Clip, Lautstärke = „Übergang Liquid“, folgt dem Ton-Schalter des Tools.
  function baSnd(i,L,TM,t){if(!S.sOn)return;const c=au();if(!c)return;const g=AC.createGain();g.gain.value=((S.sl||{}).liquid??100)/100;g.connect(MG);BUS=g;
    try{const b=c.currentTime+0.02,f0=b+Math.max(0,L.f0-t),F=TM.F;
      // v609 (Nutzer: „etwas leise“): alles etwa doppelt so laut, Wusch zusätzlich mit tiefem Anteil (trägt auf dem Handy-Lautsprecher)
      if(i&&t<L.f0){const m0=b+Math.max(0,L.m0-t);plop(m0,190,.2);bub(m0+TM.M*0.5,260,.13);}
      nz(f0,F+0.12,{vol:.34,f0:240,f1:i===1?2600:1700,q:1.4,at:F*0.45,hold:.5});nz(f0,F+0.1,{vol:.18,f0:160,f1:700,q:.9,at:F*0.4,hold:.5,type:'lowpass'});
      for(let k=0;k<3;k++)bub(f0+F*(0.25+k*0.2),300+k*90+Math.random()*60,.11);
      plop(f0+F,150,.28);nz(f0+F,0.2,{vol:.12,f0:2600,f1:900,q:.8,at:.01,hold:.1});}catch(e){}
    BUS=null;GONE(g,(Math.max(0,L.e0-t)+1.5)*1000);}
  function baChk(G,k){if(BA.ok)return;BA.ok=1;const p=G.P[k],r=G.D*0.35,d=BA.dpr,X=Math.max(0,Math.round((p[0]-r)*d)),Y=Math.max(0,Math.round((p[1]-r-BA.y0)*d)),w=Math.max(1,Math.round(2*r*d)),h=w;
    let n=0;try{const a=BAX.getImageData(X,Y,w,h).data;for(let i=3;i<a.length;i+=16)if(a[i]>0){n=1;break;}}catch(e){n=0;}
    if(!n)throw new Error('Zeichenfläche bleibt leer (Canvas-Speicher voll?)');}
  // sichtbar, solange das Kamerabild des Clips zu sehen ist (Video da, nicht ausgeblendet)
  const bdVid=()=>T.stage.querySelector('video.hbw-clip');
  // Bilder werden vorbereitet, sobald der Schalter an ist (nicht erst beim Start – sonst ruckelt die erste Sekunde), und nur neu,
  // wenn sich Pokémon, Art, Variante oder deren Farben geändert haben (bdKey).
  function bdKey(){const id=HM(),M=id===P.id?P:QT.get(id),st=stlGet().map(norm).find(t=>t.f===id&&t.r==='custom'&&t.s==='art');
    const v=M?M.vars[Math.min(st&&st.v!=null?st.v:M.cur,M.vars.length-1)]:null;
    return [id,S.bdM||'sil',v?JSON.stringify([v.t,v.ts&&v.ts.art]):'x',M?M.F.length:0].join('|');}
  function bdWarm(){if(!S.bd||!P||BD.busy)return;let k;try{k=bdKey();}catch(e){return;}if(k===BD.key&&BD.im)return;
    BD.busy=true;bdPrep().then(()=>{BD.key=k;}).catch(e=>console.error(e)).finally(()=>{BD.busy=false;});}
  function bdCheck(){const v=bdVid(),vis=!!(S.bd&&P&&(BD.arr||v&&!qStart()&&!v.hidden&&!v.classList.contains('off')));bdLayApply();
    BD.el.style.transition=v&&v.classList.contains('fade')?'opacity .35s ease':'none';BD.el.classList.toggle('on',vis);
    if(vis&&!BD.on){BD.on=true;const ttl2=BD.el.querySelector('.cs-title');ttl2.querySelector('.n').textContent=(S.title||'').trim()||nm(HM());ttl2.querySelector('.s').textContent='Custom-Shiny';
      bdWarm();bdPaint(NOW());if(!BD.raf)BD.raf=RAF(bdLoop);}
    else if(!vis){BD.on=false;BA.sk=-1;BA.lt=null;bdWarm();}}
  {const v=bdVid();if(v)new MutationObserver(()=>{bdCheck();hqCheck();}).observe(v,{attributes:true,attributeFilter:['class','hidden','src']});}
  /* ---------- v611 ❓ Frage ab Sekunde 0 (Wunsch des Nutzers, Vergleich mit dem Digda-Short: Frage muss ab dem ersten Bild stehen).
     Große Frage in Bangers über dem Kamera-Clip, ploppt bei Clip-Zeit 0 mit lautem Wusch auf, verschwindet mit dem Kamerabild (Wechsel).
     Standard aus (S.hq). Text je Short in S.hqT[home] (nur wenn geändert), sonst „Braucht dieses Pokémon ein neues Shiny?“ (v612, Wunsch des Nutzers). Höhe S.hqY (cqh, Standard 15). ---------- */
  var HQ={el:document.createElement('div'),on:false,raf:0,snd:false,lt:-1};
  HQ.el.className='cs-hq';HQ.el.innerHTML='<div class="cs-hqi"><span></span></div>';T.stage.appendChild(HQ.el);
  {const info=$('bdArrH')||$('cInfo');if(info){const bar=document.createElement('div');bar.className='bar';bar.id='shiny-hqBar';
    bar.innerHTML=`<label title="Große Frage über deinem Kamerabild, ploppt bei Sekunde 0 mit Wusch auf"><input type="checkbox" id="shiny-hq"> ❓ Frage ab Sekunde 0</label><input id="shiny-hqT" style="flex:1;min-width:12em" placeholder="Frage"><label>Höhe <input type="range" id="shiny-hqY" min="4" max="80" step="1" value="15"></label>`;
    info.after(bar);}}
  function hqDef(){return 'Braucht dieses Pokémon ein neues Shiny?';}
  function hqText(){const t=P&&S.hqT&&S.hqT[HM()];return (t&&t.trim())||hqDef();}
  function hqUI(){const c=$('hq');if(!c)return;c.checked=!!S.hq;$('hqT').hidden=$('hqY').parentNode.hidden=!S.hq;
    if(document.activeElement!==$('hqT'))$('hqT').value=(P&&S.hqT&&S.hqT[HM()])||'';$('hqT').placeholder=hqDef()||'Frage';$('hqY').value=S.hqY??15;
    HQ.el.querySelector('span').textContent=hqText();HQ.el.style.setProperty('--hy',S.hqY??15);}
  // Wusch: Rauschen mit steigendem Filter + tiefer Schub, deutlich lauter als die Übergänge (folgt Ton an/aus und Gesamtlautstärke)
  function hqSnd(){if(!S.sOn)return;const c=au();if(!c)return;hqSndAt(c.currentTime+.01);}
  function hqSndAt(t){
    try{nz(t,.55,{vol:.5,f0:300,f1:5200,q:.9,hold:.3,at:.12});nz(t,.5,{vol:.38,f0:900,f1:140,type:'lowpass',q:.7,hold:.25,at:.1});nz(t+.12,.35,{vol:.18,f0:6000,f1:2500,q:1.4,hold:.2,at:.04});}catch(e){}}
  // Aufploppen aus der Clip-Zeit (spulbar): 0,05–0,5 s
  function hqPaint(){const v=bdVid(),t=VT(v),run=v&&(CK.t!=null||!v.paused&&!v.ended);
    if(run&&t<0.35&&!HQ.snd){HQ.snd=true;hqSnd();}
    if(!run&&t<0.05)HQ.snd=false;   // gestoppt / zurück am Anfang → nächster Start wuscht wieder
    let k=HQ.prev?1:Math.max(0,Math.min(1,(t-0.05)/0.45));if(k===HQ.lt)return;HQ.lt=k;
    const b=popB(k),i=HQ.el.firstChild;i.style.opacity=Math.min(1,k*3);i.style.transform=`translateX(-50%) rotate(${-4+3*(1-Math.min(1,k*1.4))}deg) scale(${b})`;}
  function hqLoop(){if(!HQ.on){HQ.raf=0;return;}hqPaint();HQ.raf=RAF(hqLoop);}
  /* v652 Direktstart (Wunsch des Nutzers): Frage auch hier ab Sekunde 0. Mit „Im Bild bleiben“ überdauert sie den oft sehr frühen Wechsel (HQ.hold) und macht erst dem ersten Custom Platz (hqGo aus jDirect),
     dort erscheinen auch die Sammel-Kreise. Ohne „Im Bild bleiben“ geht sie wie sonst mit dem Kamerabild. */
  function hqGo(){if(HQ.gone||!qStart())return;HQ.gone=true;hqCheck();}
  function hqCheck(){const v=bdVid(),off=!!v&&v.classList.contains('off'),q=!!(S.hq&&P)&&qStart(),was=HQ.hold;HQ.hold=!!(q&&!HQ.gone&&v&&!v.hidden&&off&&camOn());
    const vis=!!(S.hq&&P&&(HQ.prev||BD.arr||HQ.hold||v&&!(q&&HQ.gone)&&!v.hidden&&!off));
    HQ.el.style.transition=v&&v.classList.contains('fade')?'opacity .35s ease':'none';HQ.el.classList.toggle('on',vis);
    if(vis&&!HQ.on){HQ.on=true;HQ.lt=-1;hqUI();hqPaint();if(!HQ.raf)HQ.raf=RAF(hqLoop);}else if(!vis&&HQ.on){HQ.on=false;HQ.snd=false;HQ.lt=-1;
      if((S.col||was)&&P&&v&&!v.hidden&&off){const i=HQ.el.firstChild,my=i.offsetTop+i.offsetHeight/2;HQ.el.style.setProperty('--hc',my+'px');HQ.el.classList.add('bye');HQ.bye=NOW();
        if(J.col&&(!q||was)){J.col.from=[T.stage.clientWidth/2,my];J.col.t0=NOW()+120;}   // v630: Schrift zieht sich zusammen, die Kreise platzen aus derselben Stelle
        LATER(()=>{HQ.el.classList.remove('bye');if(!HQ.on)i.style.opacity=0;},190);}   // v628: macht den Sammel-Kreisen Platz
      else HQ.el.firstChild.style.opacity=0;}}
  if(!S.dv613){S.dv613=1;S.hq=1;S.bd=1;S.bdA=2;save();try{bdUI();hqUI();BD.on=false;bdCheck();hqCheck();}catch(e){}}   // v613: Standard = Frage an + ❓ Silhouette (Wunsch des Nutzers)
  if($('hq')){$('hq').onchange=()=>{if($('hq').checked)S.hq=1;else delete S.hq;save();hqUI();hqPrev();};
    $('hqT').oninput=()=>{if(!P)return;const t=$('hqT').value;S.hqT=S.hqT||{};if(t.trim())S.hqT[HM()]=t;else delete S.hqT[HM()];if(!Object.keys(S.hqT).length)delete S.hqT;save();hqUI();hqPrev();};
    $('hqY').oninput=()=>{const y=+$('hqY').value;if(y===15)delete S.hqY;else S.hqY=y;save();hqUI();hqPrev();};hqUI();}
  // Vorschau beim Einstellen: 2 s über der Bühne stehen lassen (ohne Ton), damit Text und Höhe sichtbar sind
  let hqPT=0;function hqPrev(){clearTimeout(hqPT);if(!S.hq||T.clipBusy&&T.clipBusy()){HQ.prev=false;hqCheck();return;}HQ.prev=true;HQ.lt=-1;hqCheck();hqPT=LATER(()=>{HQ.prev=false;HQ.lt=-1;hqCheck();},2000);}
  ['cPlay','cTap','cRec'].forEach(k=>{const b=$(k);if(b)b.addEventListener('click',()=>{if(HQ.prev){clearTimeout(hqPT);HQ.prev=false;HQ.lt=-1;hqCheck();}});});
  hqCheck();
  /* v603 ✥ Anordnen (Wunsch des Nutzers): Abzeichen auf dem ersten Bild des Clips verschieben (Finger) und skalieren (zwei Finger / Regler).
     S.bdLay[fmt] = {x,y (cqw/cqh Versatz), s (Größe)}, fmt 's' Shorts / 'v' Video; nur abweichende Werte. */
  function bdFmt(){return(S.bdA===1?'a':S.bdA===2?'q':'')+(T.stage.classList.contains('v')?'v':'s');}   // v604: Liquid-Bogen mit eigener Lage ('as'/'av')
  function bdLay(){return((S.bdLay||{})[bdFmt()])||{x:0,y:0,s:1};}
  function bdLayApply(){const L=bdLay();[BD.el.querySelector('.cs-bdr'),BQ.el].forEach(r=>{r.style.setProperty('--bx',L.x||0);r.style.setProperty('--by',L.y||0);r.style.setProperty('--bs',L.s||1);});
    if($('bdSz')){$('bdSz').value=Math.round((L.s||1)*100);$('bdSzV').textContent=Math.round((L.s||1)*100)+' %';}}
  function bdLaySet(L){L={x:+(L.x||0).toFixed(2),y:+(L.y||0).toFixed(2),s:Math.max(0.5,Math.min(2,+(L.s||1).toFixed(3)))};S.bdLay=S.bdLay||{};
    if(!L.x&&!L.y&&L.s===1)delete S.bdLay[bdFmt()];else S.bdLay[bdFmt()]=L;if(!Object.keys(S.bdLay).length)delete S.bdLay;save();bdLayApply();}
  function bdArrStart(){if(!S.bd||!P)return;if(T.clipBusy&&T.clipBusy())return T.status('Erst den laufenden Clip stoppen.');
    BD.arr=true;BD.el.classList.add('arr');const v=bdVid();if(v&&v.getAttribute('src')){v.classList.remove('off');v.hidden=false;try{v.pause();v.currentTime=0.05;}catch(e){}}
    bdUI();BD.on=false;bdCheck();T.stage.scrollIntoView({block:'nearest',behavior:'smooth'});}
  function bdArrEnd(){if(!BD.arr)return;BD.arr=false;BD.el.classList.remove('arr');const v=bdVid();if(v&&!(T.clipBusy&&T.clipBusy())&&!T.big)v.hidden=true;bdUI();bdCheck();}
  if($('bdArr')){$('bdArr').onclick=bdArrStart;$('bdOk').onclick=bdArrEnd;$('bdRst').onclick=()=>bdLaySet({});
    $('bdSz').oninput=()=>{const L=bdLay();bdLaySet({...L,s:+$('bdSz').value/100});};
    ['cPlay','cTap','cRec','cDel'].forEach(k=>{const b=$(k);if(b)b.addEventListener('click',bdArrEnd);});
    const ptr=new Map();let g0=null;const rr=BD.el.querySelector('.cs-bdr');
    const st0=()=>{const a=[...ptr.values()],L=bdLay(),R=T.stage.getBoundingClientRect();g0={L:{...L},R,c:a.map(p=>({...p})),d:a.length>1?Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y):0};};
    [rr,BA.box,BQ.el].forEach(el=>el.addEventListener('pointerdown',e=>{if(!BD.arr)return;e.preventDefault();ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});st0();}));
    document.addEventListener('pointermove',e=>{if(!BD.arr||!ptr.has(e.pointerId)||!g0)return;ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});const a=[...ptr.values()];
      if(a.length!==g0.c.length)return st0();
      const mx=a.reduce((s,p)=>s+p.x,0)/a.length-g0.c.reduce((s,p)=>s+p.x,0)/a.length,my=a.reduce((s,p)=>s+p.y,0)/a.length-g0.c.reduce((s,p)=>s+p.y,0)/a.length;
      let sc=g0.L.s||1;if(a.length>1&&g0.d>10)sc*=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)/g0.d;
      bdLaySet({x:(g0.L.x||0)+mx/g0.R.width*100,y:(g0.L.y||0)+my/g0.R.height*100,s:sc});});
    const up=e=>{if(ptr.delete(e.pointerId)){if(ptr.size)st0();else g0=null;}};document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);
    [rr,BA.box,BQ.el].forEach(el=>el.addEventListener('touchmove',e=>{if(BD.arr)e.preventDefault();},{passive:false}));
    bdUI();}
  // 🫧 Überblick sammelt sich (v627)
  let colUI=()=>{};var camUI;
  {const ui=colUI=()=>{$('col').querySelectorAll('button').forEach(b=>b.classList.toggle('on',(b.dataset.c==='1')===!!S.col));$('colArr').hidden=!S.col||COLARR;$('colV').hidden=!S.col||!camOn();$('colV').querySelectorAll('button').forEach(b=>b.classList.toggle('on',(b.dataset.v==='1')===!!S.colV));$('colAB').hidden=$('colH').hidden=!COLARR;$('colS').value=Math.round(colLay().s*100);
      $('fxN').parentNode.hidden=!!S.col;T.stage.style.cursor=COLARR?'move':'';T.stage.style.touchAction=COLARR?'none':'';};
    const set=L=>{const k=colKey(),b=k==='ch'?L.b??(J.col?J.col.hy:hqMid()):null;L={x:+L.x.toFixed(2),y:+L.y.toFixed(2),s:+L.s.toFixed(3)};if(b!=null&&(L.x||L.y||L.s!==1))L.b=+b.toFixed(4);S.colLay=S.colLay||{};if(!L.x&&!L.y&&L.s===1)delete S.colLay[k];else S.colLay[k]=L;if(!Object.keys(S.colLay).length)delete S.colLay;save();ui();};
    const end=()=>{if(COLARR){COLARR=false;pt.clear();g=null;ui();}},busy=()=>T.busy||T.autoOn||T.clipBusy&&T.clipBusy();
    $('col').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(busy())return T.status('Erst den laufenden Ablauf stoppen.');if(b.dataset.c==='1')S.col=1;else delete S.col;COLARR=false;save();ui();T.reset().then(()=>{if(T.clipList)T.clipList();});});
    $('colV').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(b.dataset.v==='1')S.colV=1;else delete S.colV;save();ui();});
    $('colArr').onclick=async()=>{if(busy())return T.status('Erst den laufenden Ablauf stoppen.');if(!P||!colN())return T.status('Noch keine Custom-Station im Short.');COLARR=true;ui();T.stage.scrollIntoView({block:'nearest',behavior:'smooth'});if(!J.on)await T.next();};
    $('colOk').onclick=end;$('colR').onclick=()=>set({x:0,y:0,s:1});$('colS').oninput=()=>set({...colLay(),s:+$('colS').value/100});
    ['cPlay','cTap','cRec','next','auto','reset'].forEach(k=>{const b=$(k);if(b)b.addEventListener('click',end,true);});
    // ein Finger = verschieben, zwei Finger = Größe
    let g=null;const pt=new Map(),st0=()=>{const a=[...pt.values()];g=a.length?{x:a.reduce((q,p)=>q+p.x,0)/a.length,y:a.reduce((q,p)=>q+p.y,0)/a.length,d:a.length>1?Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y):0,L:{...colLay()}}:null;};
    T.stage.addEventListener('pointerdown',e=>{if(!COLARR)return;e.preventDefault();pt.set(e.pointerId,{x:e.clientX,y:e.clientY});st0();});
    document.addEventListener('pointermove',e=>{if(!g||!pt.has(e.pointerId))return;pt.set(e.pointerId,{x:e.clientX,y:e.clientY});const a=[...pt.values()],R=T.stage.getBoundingClientRect(),q=(v,m)=>Math.max(-m,Math.min(m,v)),mx=a.reduce((z,p)=>z+p.x,0)/a.length,my=a.reduce((z,p)=>z+p.y,0)/a.length;
      const sc=g.d&&a.length>1?Math.max(0.5,Math.min(1.8,g.L.s*Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)/g.d)):g.L.s;set({...g.L,x:q(g.L.x+(mx-g.x)/R.width*100,90),y:q(g.L.y+(my-g.y)/R.height*100,85),s:sc});});
    ['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,e=>{if(pt.delete(e.pointerId))st0();}));T.stage.addEventListener('touchmove',e=>{if(COLARR)e.preventDefault();},{passive:false});
    T.onActive(on=>{if(!on)end();});T.onFormat(()=>{COLARR=false;ui();});ui();}
  // 🎥 Im Bild bleiben (v626): Schalter + Größe/Höhe; beim Einstellen steht die erste Station über dem Standbild des Clips
  {const bar=document.createElement('div');bar.className='bar';bar.id='shiny-camBar';
    bar.innerHTML=`<label title="Nur Shorts: Nach dem Wechsel läuft dein Clip hinter den Stationen weiter, die Stationen sind kleiner und sitzen unter deinem Gesicht"><input type="checkbox" id="shiny-cam"> 🎥 Im Bild bleiben</label><span id="shiny-camO" style="display:flex;flex:1;flex-wrap:wrap;gap:8px"><label style="flex:1">Größe <input type="range" id="shiny-camS" min="30" max="70" step="1"></label><label style="flex:1">Höhe <input type="range" id="shiny-camY" min="25" max="75" step="1"></label><button id="shiny-camR" title="Standard">↺</button><span id="shiny-camQ" class="hint" hidden>Platz und Größe = gelber Kreis (✥ Anordnen)</span></span>`;
    $('cInfo').after(bar);
    const ui=()=>{$('cam').checked=!!S.cam;$('camO').hidden=!S.cam;$('camO').style.display=S.cam?'flex':'none';$('camS').value=S.camS??CAMD.s;$('camY').value=S.camY??CAMD.y;T.clipUnder(camOn());colUI();
      const q=!!camQ();['camS','camY'].forEach(k=>$(k).parentNode.hidden=q);$('camR').hidden=q;$('camQ').hidden=!q;};camUI=ui;
    const peek=()=>{if(!T.busy&&!J.on&&camOn()&&STEPS.length)T.next();};
    $('cam').onchange=()=>{if(T.busy||T.clipBusy()){$('cam').checked=!!S.cam;return T.status('Erst den laufenden Clip stoppen.');}if($('cam').checked)S.cam=1;else{T.clipPeek(false);delete S.cam;}save();ui();T.reset().then(peek);};
    [['camS','s'],['camY','y']].forEach(([k,d])=>$(k).oninput=()=>{const v=+$(k).value;if(v===CAMD[d])delete S[k];else S[k]=v;save();peek();});
    $('camR').onclick=()=>{delete S.camS;delete S.camY;save();ui();peek();};T.onFormat(ui);ui();}
  $('thGo').onclick=()=>{if(T.busy)return;thMake();};
  $('thSh').onclick=async()=>{if(!TH_FILE)return;try{if(navigator.canShare&&navigator.canShare({files:[TH_FILE]})){await navigator.share({files:[TH_FILE]});return;}}catch(e){if(e&&e.name==='AbortError')return;}
    const a=document.createElement('a');a.href=TH_URL;a.download=TH_FILE.name;document.body.appendChild(a);a.click();a.remove();};
  thUI();
  /* ---------- v638 🎞 Video erstellen (Idee des Nutzers: Clip = unterste Ebene, der getippte Ablauf kommt darüber → fertiges Video statt Bildschirmaufnahme; v637 war der 5-s-Test).
     Der Ablauf selbst läuft unverändert, nur mit künstlicher Uhr (CK, siehe dort) und Takt aus T.clipSim; gezeichnet wird auf 1080 × 1920 bei 60 Bildern/s (vx.js).
     Alles, was auf der Bühne HTML ist (Name, Titel, Frage, Abzeichen, Muster, Blitz), malen vxLab/vxTitle/vxHq/vxBq/vxBd0/vxBg nach – wer das Aussehen im CSS ändert, muss es hier mitziehen. ---------- */
  function vxText(W,H){   // Frage wie .cs-hqi (Schriftgröße 10,5cqw, Breite 84cqw, Zeile 1,02, Sperrung 0,02em, Kontur 0,12em, zwei Schatten) als fertiges Bild
    const fs=W*.105,ls=fs*.02,lh=fs*1.02,c=document.createElement('canvas'),x=c.getContext('2d'),F=`${fs}px Bangers,'Luckiest Guy',system-ui,sans-serif`;x.font=F;
    const wd=s=>x.measureText(s).width+s.length*ls,L=[];hqText().toUpperCase().split(/\s+/).filter(Boolean).forEach(q=>{const l=L[L.length-1];if(l!=null&&wd(l+' '+q)<=W*.84)L[L.length-1]=l+' '+q;else L.push(q);});
    const pad=Math.ceil(fs*.8),w=Math.ceil(W*.84+pad*2),h=Math.ceil(L.length*lh+pad*2),m=x.measureText('M'),as=m.fontBoundingBoxAscent??fs*.88,ds=m.fontBoundingBoxDescent??fs*.23;c.width=w;c.height=h;x.font=F;x.lineWidth=fs*.12;x.lineJoin='miter';x.miterLimit=4;
    L.forEach((l,i)=>{const x0=(w-wd(l))/2,y=pad+i*lh+(lh-as-ds)/2+as,each=f=>{for(let k=0;k<l.length;k++)f(l[k],x0+x.measureText(l.slice(0,k+1)).width-x.measureText(l[k]).width+k*ls,y);};
      x.strokeStyle='#000';each((a,b,d)=>x.strokeText(a,b,d));x.fillStyle='#fdd835';each((a,b,d)=>x.fillText(a,b,d));});
    const o=document.createElement('canvas');o.width=w;o.height=h;const g=o.getContext('2d');g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=fs*.45;g.shadowOffsetY=fs*.2;g.drawImage(c,0,0);g.shadowColor='#000';g.shadowBlur=0;g.shadowOffsetY=fs*.08;g.drawImage(c,0,0);
    g.shadowColor='transparent';g.drawImage(c,0,0);return{c:o,w,h,top:(S.hqY??15)/100*H-pad};}
  function vxHq(x,q,t,W){const k=Math.max(0,Math.min(1,(t-.05)/.45)),b=popB(k);if(k<=0)return;x.save();x.globalAlpha=Math.min(1,k*3);x.translate(W/2,q.top+q.h/2);x.rotate((-4+3*(1-Math.min(1,k*1.4)))*Math.PI/180);x.scale(b,b);x.drawImage(q.c,-q.w/2,-q.h/2);x.restore();}
  function vxBq(x,ly,t,W,H){const{k,q,b}=bqPopOf(t);if(k<=0)return;const u=W/100,L=(S.bdLay||{}).qs||{x:0,y:0,s:1},a=Math.min(1,k*3),X=a<1?ly.getContext('2d'):x;if(a<1)X.clearRect(0,0,W,H);
    X.save();X.translate(W/2+L.x*u,H*.63+L.y*H/100);X.scale(L.s*b,L.s*b);const R=21.1*u,disc=(r,f)=>{X.beginPath();X.arc(0,0,r,0,Math.PI*2);X.fillStyle=f;X.fill();};   // 40cqw innen + 1,1cqw Rand
    X.save();X.shadowColor='rgba(0,0,0,.55)';X.shadowBlur=3*u*L.s*b;X.shadowOffsetY=u*L.s*b;disc(R,'#000');X.restore();
    const ring=(r,f)=>{X.beginPath();X.arc(0,0,R+r*u,0,Math.PI*2);X.arc(0,0,R-1,0,Math.PI*2,true);X.fillStyle=f;X.fill();};ring(.5,'rgba(0,0,0,.35)');
    if(q>0&&q<1){const r=1-Math.pow(1-q,2.2),al=(1-q)*.85;ring(.5+r*3.5,`rgba(255,255,255,${al})`);ring(.5+r*7,`rgba(255,224,90,${al*.55})`);}
    disc(R,'#fff');const g=X.createRadialGradient(0,-2*u,0,0,-2*u,Math.hypot(20,22)*u);g.addColorStop(0,'#fff8d2');g.addColorStop(.55,'#ffd84a');g.addColorStop(1,'#f0a020');disc(20*u,g);
    X.scale(40*u/300,40*u/300);X.translate(-150,-150);bqInner(X,t,t*1000);X.restore();
    if(a<1){x.save();x.globalAlpha=a;x.drawImage(ly,0,0);x.restore();}}
  // Töne des Tools landen während des Exports im Offline-Kontext VX.ac; dessen Uhr zeigt die künstliche Zeit (vor dem Rechnen steht sie sonst auf 0)
  let vxKeep=null;
  function vxAudio(ac){vxKeep=[AC,MG,NB,BUS];try{Object.defineProperty(ac,'currentTime',{configurable:true,get:()=>Math.max(0,((CK.t??VX.t0)-VX.t0)/1000)});}catch(e){}
    AC=ac;NB=null;BUS=null;BG=null;MG=ac.createGain();MG.gain.value=(S.vol??70)/100;MG.connect(ac.destination);VX.ac=ac;}
  // Zeitkurve wie CSS cubic-bezier
  const cbz=(a,b,c,d)=>k=>{if(k<=0)return 0;if(k>=1)return 1;const f=(p,q,t)=>3*p*t*(1-t)*(1-t)+3*q*t*t*(1-t)+t*t*t;let lo=0,hi=1;for(let i=0;i<24;i++){const m=(lo+hi)/2;f(a,c,m)<k?lo=m:hi=m;}return f(b,d,(lo+hi)/2);};
  const eCss=cbz(.25,.1,.25,1),eOut=cbz(0,0,.58,1),eIO=cbz(.42,0,.58,1),ePop=cbz(.3,1.6,.5,1),px=(e,k)=>parseFloat(getComputedStyle(e)[k])||0;
  // Text im Stil .hbw-t (weiß/farbig, dunkle Kontur, weicher Schatten); y = Oberkante der Zeile (Zeilenhöhe 1,02)
  function vxT(x,s,X,y,fs,col,al){x.font=`${fs}px 'Lilita One',system-ui,sans-serif`;x.textAlign=al||'center';x.textBaseline='alphabetic';x.lineJoin='round';x.lineWidth=fs*.12;const m=x.measureText('M'),as=m.fontBoundingBoxAscent??fs*.9,ds=m.fontBoundingBoxDescent??fs*.22,b=y+(fs*1.02-as-ds)/2+as;
    x.save();x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=fs*.08*2;x.shadowOffsetY=fs*.1*2;x.strokeStyle='#111';x.strokeText(s,X,b);x.restore();x.strokeStyle='#111';x.strokeText(s,X,b);x.fillStyle=col;x.fillText(s,X,b);}
  // Stationsname (.cs-lab): gleiche Lage und Größe wie auf der Bühne, ploppt auf; ✦ funkelt
  function vxLab(x,now){const e=labEl.firstChild;if(!e||labEl.style.visibility==='hidden')return;const k=ePop((now-(labEl._t||0))/450),fs=parseFloat(labEl.style.fontSize)||20,st=e.querySelector('.st'),t=st?e.firstChild.textContent:e.textContent,c=labEl.classList,col=c.contains('s')?'#fdd835':c.contains('c')?'#d9b8ff':'#fff';
    x.save();x.globalAlpha=Math.max(0,Math.min(1,k));x.translate(parseFloat(labEl.style.left),parseFloat(labEl.style.top)+fs*.51);x.scale(.6+.4*k,.6+.4*k);x.font=`${fs}px 'Lilita One',system-ui,sans-serif`;
    if(!st)vxT(x,t,0,-fs*.51,fs,col);
    else{const a=x.measureText(t).width,b=x.measureText('✦').width,w=a+b;vxT(x,t,-w/2,-fs*.51,fs,col,'left');const p=((now-(labEl._t||0))/1200)%1,q=p<.5?eIO(p*2):1-eIO(p*2-1);x.globalAlpha*=1-.3*q;x.translate(w/2-b/2,0);x.rotate(20*q*Math.PI/180);x.scale(1+.3*q,1+.3*q);vxT(x,'✦',0,-fs*.51,fs,col);}
    x.restore();}
  function vxTitle(x,W,H){const fs=W*.086,X=W*.46,y=H*.06;vxT(x,ttl.querySelector('.n').textContent,X,y,fs,'#fff');vxT(x,'Custom-Shiny',X,y+fs*1.02+fs*.62*.12,fs*.62,'#fdd835');}
  // Bühnen-Hintergrund (Muster bewegt/still, hell/dunkel) + Vignette
  function vxBg(x,W,H,now){const l=T.light(),v=T.$('bgSel').value,im=VX.pat;x.fillStyle=l?'#f3f4f6':'#26272c';x.fillRect(0,0,W,H);
    if(im&&v!=='dark'){const n=Math.max(80,Math.round(W*.34)),o=/still$/i.test(v)?0:(now/8000%1)*n;x.imageSmoothingQuality='high';for(let a=o-n;a<W;a+=n)for(let b=o-n;b<H;b+=n)x.drawImage(im,a,b,n+.5,n+.5);}
    x.save();x.translate(W/2,H*.45);x.scale(W/2*Math.SQRT2,H*.55*Math.SQRT2);const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(l?.45:.38,l?'rgba(60,64,80,0)':'rgba(0,0,0,0)');g.addColorStop(1,l?'rgba(60,64,80,.16)':'rgba(0,0,0,.5)');x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore();}
  // Kreis-Abzeichen (.cs-bdr, S.bdA=0): Lage aus dem Layout der Bühne, 8° geneigt
  function vxBd0(x,W,H){const r=BD.el.querySelector('.cs-bdr'),L=bdLay(),w=r.offsetWidth,h=r.offsetHeight,ox=r.offsetLeft,oy=r.offsetTop;x.save();x.translate(ox+w/2+L.x*W/100,oy+h/2+L.y*H/100);x.rotate(-8*Math.PI/180);x.scale(L.s,L.s);x.translate(-w/2,-h/2);
    const D=bdC.offsetWidth,bw=px(bdC,'borderTopWidth'),cx=bdC.offsetLeft+D/2,cy=bdC.offsetTop+D/2,col=(BDP.find(q=>bdL.textContent.startsWith(q[0]))||BDP[0])[1],em=px(bdC,'fontSize'),dc=(R,f)=>{x.beginPath();x.arc(cx,cy,R,0,Math.PI*2);x.fillStyle=f;x.fill();};
    x.save();x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=2*em;x.shadowOffsetY=.6*em;dc(D/2,'#000');x.restore();dc(D/2+.25*em,'rgba(0,0,0,.35)');dc(D/2,col);const R=D/2-bw,g=x.createRadialGradient(cx,cy,0,cx,cy,R*Math.SQRT2);g.addColorStop(0,'rgb(46,48,58)');g.addColorStop(1,'rgb(18,19,24)');dc(R,g);
    x.save();x.beginPath();x.arc(cx,cy,R,0,Math.PI*2);x.clip();x.drawImage(bdCv,cx-R,cy-R,2*R,2*R);x.restore();
    const at=e=>{let a=0,b=0;while(e&&e!==r){a+=e.offsetLeft;b+=e.offsetTop;e=e.offsetParent;}return[a,b];},[lx,ly]=at(bdL);vxT(x,bdL.textContent,lx+bdL.offsetWidth/2,ly,px(bdL,'fontSize'),col);
    bdD.forEach((d,i)=>{const[a,b]=at(d),q=d.offsetWidth/2;x.beginPath();x.arc(a+q,b+q,q+.12*px(d,'fontSize'),0,Math.PI*2);x.fillStyle='#111';x.fill();x.beginPath();x.arc(a+q,b+q,q,0,Math.PI*2);x.fillStyle=d.classList.contains('on')?BDP[i][1]:'#595959';x.fill();});x.restore();}
  /* Ein Bild zusammensetzen – gleiche Reihenfolge wie die Ebenen der Bühne: (Clip oder Muster) → Ablauf → Kamerabild → Abzeichen → Frage → Absprung → Blitz.
     Auf x liegt schon das Clip-Bild (1080 × 1920); Bühnenmaße sind 540 × 960, also Faktor 2. */
  function vxDraw(x,t,o){const W=540,H=960,now=CK.t,v=bdVid(),cam=!v.classList.contains('off'),under=T.stage.classList.contains('hbw-under'),fd=T.clipSim.fade();
    if(o.cam!==cam){o.cam=cam;o.ct=fd&&t>0?now:-1e9;}const e=eCss((now-o.ct)/350),ca=cam?e:1-e;   // Deckkraft des Kamerabilds (Blende)
    if(ca<1){let keep=null;if(!under&&ca>0){const c=o.ly;c.getContext('2d').drawImage(x.canvas,0,0);keep=c;}
      x.save();x.scale(2,2);if(!under)vxBg(x,W,H,now);
      if(!main.classList.contains('gone')&&MAIN.r){const m=main.style,a=['left','top','width','height'].map(k=>parseFloat(m[k]));x.drawImage(cv,a[0],a[1],a[2],a[3]);}
      if(!T.stage.classList.contains('cs-camon')&&P)vxTitle(x,W,H);
      if(J.on)x.drawImage(wcv,0,0,W,H);vxLab(x,now);x.restore();
      if(keep){x.save();x.globalAlpha=ca;x.drawImage(keep,0,0);x.restore();}}
    const ba=fd?ca:cam?1:0;x.save();
    if(S.bd&&BD.im&&ba>0&&!BQ.fly&&!o.qs){x.globalAlpha=ba;if(S.bdA===2){if(BD.on||fd)vxBq(x,o.ly,t,1080,1920);}
      else if(S.bdA===1&&!BD.baFail){if(BA.cv.width>1)x.drawImage(BA.cv,0,parseFloat(BA.cv.style.top)*2,1080,parseFloat(BA.cv.style.height)*2);}
      else{x.scale(2,2);vxBd0(x,W,H);}}
    x.restore();
    if(o.q){const b=HQ.bye?(now-HQ.bye)/170:9;   // Frage: steht mit dem Kamerabild; bei „Sammelt sich“ zieht sie sich beim Wechsel auf ihre Mitte zusammen (csHqBye)
      if(HQ.on||fd&&ba>0){x.save();if(ba<1&&ba>0&&!HQ.hold)x.globalAlpha=ba;vxHq(x,o.q,t,1080);x.restore();}
      else if(b<1){const l=(a,c,p,q)=>p+(q-p)*Math.max(0,Math.min(1,(b-a)/(c-a))),z=b<.28?[l(0,.28,1,1.07),l(0,.28,1,1.07)]:b<.94?[l(.28,.94,1.07,.16),l(.28,.94,1.07,.22)]:[l(.94,1,.16,.1),l(.94,1,.22,.1)],my=o.q.top+o.q.h/2;
        x.save();x.globalAlpha=b<.94?1:l(.94,1,1,0);x.translate(540,my);x.scale(z[0],z[1]);x.translate(-540,-my);vxHq(x,o.q,Math.max(t,.5),1080);x.restore();}}
    T.stage.querySelectorAll('.cs-intro').forEach(c=>x.drawImage(c,0,0,1080,1920));
    if(VX.fl!=null){const k=(now-VX.fl)/500;if(k>=1)VX.fl=null;else{x.save();x.globalAlpha=k<.15?.85*eOut(k/.15):.85*(1-eOut((k-.15)/.85));x.fillStyle='#fff';x.fillRect(0,0,1080,1920);x.restore();}}}
  {const f0=T.flash;T.flash=()=>{if(CK.t!=null)VX.fl=NOW();else f0();};}   // Wechsel „Blitz“
  /* Künstliche Uhr um ein Bild weiterstellen: fällige Pausen in ihrer Reihenfolge, dann Takt der Clip-Zeit, Animationen, zuletzt 3D/Pixel-Bilder und Bühne */
  const vxCh=new MessageChannel();let vxRes=[];vxCh.port1.onmessage=()=>{const r=vxRes;vxRes=[];r.forEach(f=>f());};
  const vxRest=()=>new Promise(r=>{vxRes.push(r);vxCh.port2.postMessage(0);});   // alles Angestoßene (await-Ketten) auslaufen lassen
  async function vxClock(ms){for(let g=0;g<5000;g++){let q=null;for(const x of CK.tm)if(x.at<=ms&&(!q||x.at<q.at||x.at===q.at&&x.id<q.id))q=x;if(!q)break;
      CK.t=Math.max(CK.t,q.at);if(q.ev)q.at+=q.ev;else CK.tm.splice(CK.tm.indexOf(q),1);try{q.fn();}catch(e){console.error(e);}await vxRest();}CK.t=ms;}
  async function vxStep(t,end){const ms=VX.t0+t*1000;await vxClock(ms);VX.t=t;T.clipSim.at(t,ms,end);await vxRest();
    CK.rf.splice(0).forEach(f=>{try{f(ms);}catch(e){console.error(e);}});await vxRest();
    liveTick(ms);const lv=[...slots].map(s=>s.r&&s.r.live).filter(Boolean),t1=performance.now();while(lv.some(L=>L.busy)&&performance.now()-t1<4000)await new Promise(r=>setTimeout(r,1));   // 3D-Einzelbild fertig entpacken
    stageFrame(ms);}
  {const info=$('hqBar')||$('cInfo');if(info){const d=document.createElement('div');d.id='shiny-vx';
    d.innerHTML=`<div class="bar"><button class="pri" id="shiny-vxGo">🎞 Video erstellen</button></div><p class="hint" id="shiny-vxI">Rechnet Clip + getippten Ablauf + Töne als fertiges 9:16-Video. Keine Bildschirmaufnahme nötig.</p><video id="shiny-vxV" controls playsinline hidden style="width:min(240px,60%);border-radius:12px;display:block"></video><div class="bar"><button class="pri" id="shiny-vxSh" hidden>⇪ Teilen / Sichern</button></div>`;
    info.after(d);const o=document.createElement('div');o.className='cs-vxo';o.id='shiny-vxO';o.hidden=true;o.innerHTML='<canvas width="270" height="480"></canvas><b></b><div class="b"><i></i></div><p>App offen und Bildschirm an lassen.</p><button id="shiny-vxX">✕ Abbrechen</button>';T.view.appendChild(o);}}
  async function vxGo(){const say=m=>{$('vxI').textContent=m;},file=T.clipFile&&T.clipFile(),sim=T.clipSim,z=(n,k=1)=>n.toFixed(k).replace('.',',');
    if(VX.on)return;if(!file)return say('⚠ Erst oben einen Clip laden.');if(!P||T.busy)return say('⚠ Die Bilder laden noch – gleich nochmal tippen.');if(T.fmt!=='shorts')return say('⚠ Geht nur im Shorts-Format.');if(T.autoOn||T.clipBusy())return say('⚠ Erst den laufenden Ablauf stoppen.');if(!sim.ready())return say('⚠ Erst „Zeiten mittippen“ – daraus entsteht das Video.');
    if(HQ.prev){clearTimeout(hqPT);HQ.prev=false;}bdArrEnd();COLARR=false;colUI();
    VX.on=true;VX.stop=false;$('vxSh').hidden=$('vxV').hidden=true;say('');const O=$('vxO'),oc=O.querySelector('canvas'),ox=oc.getContext('2d'),ob=O.querySelector('b'),oi=O.querySelector('i');oi.style.width='0';ob.textContent='Bereite vor …';ox.fillStyle='#111';ox.fillRect(0,0,270,480);O.hidden=false;
    const o={cam:null,ct:-1e9,ly:null,q:null},miss=sim.miss();let dur=0,over=null;T.stage.classList.add('cs-vxs');
    try{const r=await HBWVX.run({file,W:1080,H:1920,fps:60,name:nm(HM())+' Custom-Shiny',stop:()=>VX.stop,
        prog:(p,c,s)=>{ob.textContent=p>=1?'Letzte Schritte und Ton …':`${Math.round(p*100)} %`+(p>.03?` · noch ca. ${s/p*(1-p)>90?Math.ceil(s/p*(1-p)/60)+' min':Math.ceil(s/p*(1-p))+' s'}`:'');oi.style.width=p*100+'%';ox.drawImage(c,0,0,270,480);},
        prep:async(ac,d)=>{dur=d;await Promise.all(['100px Bangers',"100px 'Lilita One'"].map(f=>document.fonts.load(f).catch(()=>{})));
          T.fix=[540,960];T.fit();await T.reset2();clearTimeout(thT);thRun++;if(!STEPS.length)throw new Error('Die Bilder ließen sich nicht laden');
          if(S.bd&&(!BD.im||BD.key!==bdKey())){for(let k=0;k<200&&BD.busy;k++)await HBW.sleep(50);const k=bdKey();if(!BD.im||BD.key!==k){await bdPrep();BD.key=k;}}
          const L=[];J.nodes.forEach(n=>[n.r,n.ro,n.os].forEach(r=>{if(r&&r.live&&!L.includes(r.live))L.push(r.live);}));L.forEach(q=>{if(q.n.k<0)PEND.add(q);});
          for(let k=0;k<300&&L.some(q=>q.n.k<0||q.busy);k++)await HBW.sleep(50);if(L.some(q=>q.n.k<0))throw new Error('Ein 3D-Modell ließ sich nicht laden');
          if(S.trans!=='cloud')lqGL.warm();VX.pat=T.$('bgSel').value==='dark'?null:await thPat(T.light());o.ly=document.createElement('canvas');o.ly.width=1080;o.ly.height=1920;o.qs=qStart();if(S.hq)o.q=vxText(1080,1920);
          VX.t0=performance.now();VX.t=0;VX.fl=null;CK.tm=[];CK.rf=[];vxAudio(ac);CK.t=VX.t0;L.forEach(q=>q.next=0);slots.forEach(s=>s.t=0);
          BD.on=false;BA.sk=-1;BA.lt=null;BQ.g=0;BQ.fly=false;HQ.on=HQ.snd=false;HQ.lt=-1;HQ.bye=0;HQ.el.classList.remove('bye');sim.start();},
        step:t=>vxStep(t,t>=dur),draw:(x,t)=>vxDraw(x,t,o),
        more:t=>{if(sim.pend()||t<=dur+.02&&sim.at(t,CK.t,true)===undefined&&sim.pend()){over=1;return true;}if(over==null)return false;over=over===1?t+1.2:over;return t<over;}});   // Schritte am Clipende laufen zu Ende, danach 1,2 s stehen lassen
      VX.file=r.file;if(VX.url)URL.revokeObjectURL(VX.url);VX.url=URL.createObjectURL(r.file);$('vxV').src=VX.url;$('vxV').hidden=$('vxSh').hidden=false;const i=r.info;VX.info=i;
      say(`✓ Fertig: ${z(i.sec)} s Video in ${z(i.took,0)} s gerechnet · ${z(r.file.size/1e6,0)} MB · Clip ${z(i.clipFps,0)} B/s · ${Math.round(i.seek)} ms je Clip-Bild · nachgeholt ${i.stale} · doppelt ${i.same} von ${i.clipFrames} · Ton-Ausgleich ${i.cut}`+(i.warn?' · ⚠ '+i.warn:'')+(i.voice?` · ⚠ Clip-Ton fehlt (${i.voice})`:'')+(miss?` · ⚠ ${miss} Schritt(e) ohne Zeit fehlen im Video`:''));}
    catch(e){if(!VX.stop)console.error(e);say(VX.stop?'Abgebrochen.':'⚠ Ging nicht: '+(e&&e.message||e)+(e&&e.own?'':' – bitte Bescheid geben.'));}
    finally{try{   // laufenden Schritt ohne Zeichnen zu Ende bringen, dann zurück zur echten Uhr
        if(CK.t!=null){for(let k=0;k<300&&T.busy;k++){await vxClock(CK.t+100);CK.rf.splice(0).forEach(f=>{try{f(CK.t);}catch(e){}});await vxRest();}}}catch(e){console.error(e);}
      const rf=CK.rf,tm=CK.tm.filter(q=>!q.ev);CK.t=null;CK.rf=[];CK.tm=[];rf.forEach(f=>RAF(f));tm.forEach(q=>setTimeout(q.fn,0));if(vxKeep){[AC,MG,NB,BUS]=vxKeep;vxKeep=null;}BG=null;VX.ac=null;
      sim.stop();VX.on=false;T.fix=null;VX.pat=null;VX.fl=null;if(o.ly)o.ly.width=o.ly.height=1;if(o.q)o.q.c.width=o.q.c.height=1;BQ.g=0;slots.forEach(s=>{s.t=0;if(s.r&&s.r.live)s.r.live.next=0;});
      T.stage.classList.remove('cs-vxs');O.hidden=true;T.fit();await T.reset2();if(VX.file&&!$('vxV').hidden)$('vxV').scrollIntoView({block:'center',behavior:'smooth'});}}
  if($('vxGo')){$('vxGo').onclick=vxGo;$('vxX').onclick=()=>{VX.stop=true;$('vxO').querySelector('b').textContent='Breche ab …';};$('vxSh').onclick=async()=>{const f=VX.file;if(!f)return;try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return;}}catch(e){if(e&&e.name==='AbortError')return;}
    const a=document.createElement('a');a.href=VX.url;a.download=f.name;document.body.appendChild(a);a.click();a.remove();};
    T.onActive(on=>{if(!on&&VX.on)VX.stop=true;});}
  T.order(['Pokémon','Bearbeiten','Short','Ton','Ablauf','Clip','Thumbnail','Bühne'],['Ton','Bühne']);
  let started=false;
  T.onActive(async on=>{if(!on)return;layout();if(!started){started=true;await HBW.names().catch(()=>{});HOME=S.home||S.id||6;try{await loadMon(S.id||HOME);}catch(e){}if(!P){try{await loadMon(HOME);}catch(e){}}$('q').value=HBW.nameOf(spOf(HM()));uiAll();}T.reset();});
  T.onFormat(()=>{if(started&&!T.busy)requestAnimationFrame(()=>T.reset());});
})();
