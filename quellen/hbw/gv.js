
/* ===================== GRÖSSENVERGLEICH ===================== */
(function(){
  const T=HBW.create({key:'groesse',title:'Größenvergleich',icon:'📏',autoSec:1.5,
    desc:'Pokémon gegen absurde Vergleiche: als Stapel neben dem Pokémon (Größe) oder als Gegengewicht auf der Waage (Gewicht) – mit Objekten, eigenen Sachen oder anderen Pokémon.'});
  /* Silhouetten (optional, klassisch) */
  const REFS=[
    {k:'mensch',n:'Mensch',h:1.8,w:.5,vb:'0 0 50 180',s:'<circle class="f" cx="25" cy="12" r="11"/><path class="f" d="M14 26 Q25 22 36 26 L44 34 L49 88 Q49 94 44 93 L40 58 L38 58 L38 176 Q38 180 33 180 L28 180 L27 108 L23 108 L22 180 L17 180 Q12 180 12 176 L12 58 L10 58 L6 93 Q1 94 1 88 L6 34Z"/>'},
    {k:'tuer',n:'Tür',h:2.1,w:1,vb:'0 0 100 210',s:'<rect class="f" width="100" height="210" rx="3"/><rect class="d" x="12" y="14" width="76" height="80" rx="3"/><rect class="d" x="12" y="108" width="76" height="90" rx="3"/><circle class="f" cx="84" cy="110" r="5"/>'},
    {k:'auto',n:'Auto',h:1.5,w:4.2,vb:'0 0 420 150',s:'<path class="f" d="M10 122 Q0 120 2 100 L8 80 Q12 70 30 68 L100 62 L150 22 Q160 14 180 14 L290 14 Q310 14 325 28 L360 62 L400 70 Q418 74 418 96 L418 116 Q418 122 410 122Z"/><path class="d" d="M165 30 L215 30 L215 62 L130 62Z M230 30 L290 30 Q305 30 315 42 L330 62 L230 62Z"/><circle class="f" cx="95" cy="122" r="28"/><circle class="f" cx="335" cy="122" r="28"/><circle class="d" cx="95" cy="122" r="12"/><circle class="d" cx="335" cy="122" r="12"/>'},
    {k:'haus',n:'Haus',h:9,w:10,vb:'0 0 1000 900',s:'<path class="f" d="M60 900 L60 420 L0 420 L500 0 L1000 420 L940 420 L940 900Z"/><rect class="f" x="720" y="90" width="90" height="220"/><rect class="d" x="420" y="660" width="160" height="240"/><rect class="d" x="150" y="520" width="170" height="150"/><rect class="d" x="680" y="520" width="170" height="150"/><circle class="d" cx="500" cy="300" r="70"/>'},
    {k:'baum',n:'Baum',h:15,w:8,vb:'0 0 800 1500',s:'<rect class="f" x="340" y="900" width="120" height="600"/><circle class="f" cx="400" cy="580" r="340"/><circle class="f" cx="230" cy="780" r="220"/><circle class="f" cx="570" cy="780" r="220"/><circle class="f" cx="400" cy="300" r="260"/>'}
  ];
  /* Vergleichs-Bibliothek: Gewicht pro Stück (kg), Stapelhöhe pro Stück (m) */
  const LIB=[
    ['cent','1-Cent-Münze','1-Cent-Münzen','🪙',.0023,.00167],
    ['lego','Klemmbaustein','Klemmbausteine','🧱',.0023,.0115],
    ['gummi','Gummibärchen','Gummibärchen','🍬',.002,.02],
    ['wuerfel','Spielwürfel','Spielwürfel','🎲',.004,.016],
    ['ei','Ei','Eier','🥚',.06,.06],
    ['banane','Banane','Bananen','🍌',.12,.04],
    ['toast','Toastscheibe','Toastscheiben','🍞',.025,.012],
    ['pfannkuchen','Pfannkuchen','Pfannkuchen','🥞',.08,.01],
    ['schoko','Tafel Schokolade','Tafeln Schokolade','🍫',.1,.01],
    ['klopapier','Klopapierrolle','Klopapierrollen','🧻',.12,.1],
    ['handy','Smartphone','Smartphones','📱',.2,.008],
    ['hamster','Hamster','Hamster','🐹',.12,.06],
    ['pizza','Pizzakarton','Pizzakartons','🍕',.6,.04],
    ['ente','Gummiente','Gummienten','🦆',.05,.08],
    ['katze','Katze','Katzen','🐈',4.5,.3],
    ['bowling','Bowlingkugel','Bowlingkugeln','🎳',7,.22],
    ['bier','Bierkasten','Bierkästen','🍺',17,.29],
    ['kind','Kind','Kinder','🧒',25,1.2],
    ['mensch','Mensch','Menschen','🧍',75,1.8],
    ['roller','Motorroller','Motorroller','🛵',110,1.1],
    ['kuh','Kuh','Kühe','🐄',700,1.5],
    ['auto','Auto','Autos','🚗',1300,1.5],
    ['elefant','Elefant','Elefanten','🐘',6000,3.2]
  ].map(a=>({k:a[0],n:a[1],pl:a[2],e:a[3],kg:a[4],m:a[5]}));
  let S=T.load({mode:'size',mons:[{id:6,h:17,w:905}],human:true,refs:{},cmp:[{t:'obj',k:'cent'}],custom:[],title:'',v2:0});
  if(!S.v2){S.v2=1;S.refs={};if(!S.cmp||!S.cmp.length)S.cmp=[{t:'obj',k:'cent'}];}
  const save=()=>{const c=T.load({});T.save(Object.assign(c,S));};
  const m2=v=>v<0.01?HBW.num(v*1000,1)+' mm':v<1?HBW.num(v*100,v<.1?1:0)+' cm':HBW.num(v,v>=10?1:2)+' m';
  const kgTxt=v=>v<1?HBW.num(v*1000,v<.01?1:0)+' g':HBW.num(v,v<10?1:0)+' kg';
  const cnt=n=>n<10?HBW.num(n,Math.abs(n-Math.round(n))<.05?0:1):HBW.num(Math.round(n),0);

  /* Vergleich auflösen → {n (Name Einzahl), pl, e (Emoji) | img, kg, m} */
  function unit(c){
    if(!c)return null;
    if(c.t==='obj'){return LIB.find(o=>o.k===c.k)||null;}
    if(c.t==='cus'){const u=S.custom[c.i];return u?{k:'c'+c.i,n:u.n,pl:u.n,e:u.e||'📦',kg:u.g/1000,m:u.cm/100}:null;}
    if(c.t==='mon'){const nm=HBW.nameOf(c.id);return{k:'m'+c.id,n:nm,pl:nm,img:HBW.art(c.id),spr:HBW.SPR+c.id+'.png',kg:c.w/10,m:c.h/10};}
    return null;
  }

  /* ---------- Bühne ---------- */
  T.layer.innerHTML=`<div class="gv-title hbw-t"></div><div class="gv-scene"></div><div class="gv-res hbw-t"></div>`;
  const ttl=T.layer.querySelector('.gv-title'),scene=T.layer.querySelector('.gv-scene'),res=T.layer.querySelector('.gv-res');

  /* ---------- Bedienung ---------- */
  T.group('Modus',`<div class="bar"><span class="seg" id="groesse-mode"><button data-m="size">📏 Größe (Stapel)</button><button data-m="weight">⚖️ Gewicht (Waage)</button></span></div>
    <div class="bar"><label style="flex:1 1 100%">Überschrift <input type="text" id="groesse-title" placeholder="leer = automatisch" style="width:100%"></label></div>`);
  T.group('Pokémon',`<div class="bar"><input type="text" id="groesse-q" list="hbwNames" placeholder="Name oder Nummer" style="flex:1 1 180px"><button class="pri" id="groesse-add">Hinzufügen</button></div>
    <div class="gv-chips" id="groesse-chips"></div><p class="hint">Größe: bis zu 3 Pokémon nebeneinander, gestapelt wird bis zur Höhe des ersten. Gewicht: das erste Pokémon kommt auf die Waage.</p>`);
  T.group('Vergleich',`<p class="hint">Größe: jeder Eintrag wird ein Stapel neben dem Pokémon. Gewicht: der <b>erste</b> Eintrag fällt als Gegengewicht auf die Waage.</p>
    <div class="gv-chips" id="groesse-cmp"></div>
    <div class="bar"><select id="groesse-lib" style="flex:1 1 220px">${LIB.map(o=>`<option value="${o.k}">${o.e} ${o.n} – ${kgTxt(o.kg)} · ${m2(o.m)} hoch</option>`).join('')}</select><button id="groesse-libAdd">＋ Objekt</button></div>
    <div class="bar"><input type="text" id="groesse-mq" list="hbwNames" placeholder="Pokémon als Vergleich, z. B. Pikachu" style="flex:1 1 200px"><button id="groesse-monAdd">＋ Pokémon</button></div>
    <details><summary style="cursor:pointer;color:#d6d9e0;margin:6px 0">Eigenes Objekt anlegen</summary>
      <div class="bar"><input type="text" id="groesse-cn" placeholder="Name, z. B. Döner" style="flex:1 1 140px"><input type="text" id="groesse-ce" placeholder="Emoji" style="width:70px">
        <label>Gewicht <input type="number" id="groesse-cg" min="0" step="any" placeholder="g"> g</label><label>Höhe <input type="number" id="groesse-cc" min="0" step="any" placeholder="cm"> cm</label><button id="groesse-cAdd">Speichern & hinzufügen</button></div>
      <div id="groesse-cList" class="gv-chips"></div></details>
    <div class="bar" style="margin-top:10px"><label><input type="checkbox" id="groesse-human"> Mensch (1,80 m) als Maßstab daneben</label></div>
    <div class="gv-refs" id="groesse-refs"></div>`);
  const $=T.$;
  $('title').value=S.title;$('title').oninput=()=>{S.title=$('title').value;save();setTitle();};
  $('human').checked=S.human;$('human').onchange=()=>{S.human=$('human').checked;save();T.reset();};
  $('mode').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(T.busy)return;S.mode=b.dataset.m;save();modeUI();T.reset();});
  function modeUI(){$('mode').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.m===S.mode));$('refs').style.display=S.mode==='size'?'':'none';$('human').closest('.bar').style.display=S.mode==='size'?'':'none';}
  async function addMon(){
    await HBW.names().catch(()=>{});const id=HBW.idOf($('q').value);
    if(!id){T.status('Pokémon nicht gefunden.');return;}
    if(S.mons.length>=3){T.status('Maximal 3 Pokémon.');return;}
    try{const p=await HBW.poke(id);S.mons.push({id,h:p.height,w:p.weight});}catch(e){T.status('PokeAPI nicht erreichbar.');return;}
    $('q').value='';save();chips();T.reset();
  }
  $('add').onclick=addMon;$('q').addEventListener('keydown',e=>{if(e.key==='Enter')addMon();});
  $('libAdd').onclick=()=>{if(S.cmp.length>=3){T.status('Maximal 3 Vergleiche.');return;}S.cmp.push({t:'obj',k:$('lib').value});save();cmpUI();T.reset();};
  async function addCmpMon(){await HBW.names().catch(()=>{});const id=HBW.idOf($('mq').value);if(!id){T.status('Pokémon nicht gefunden.');return;}
    if(S.cmp.length>=3){T.status('Maximal 3 Vergleiche.');return;}
    try{const p=await HBW.poke(id);S.cmp.push({t:'mon',id,h:p.height,w:p.weight});}catch(e){T.status('PokeAPI nicht erreichbar.');return;}
    $('mq').value='';save();cmpUI();T.reset();}
  $('monAdd').onclick=addCmpMon;$('mq').addEventListener('keydown',e=>{if(e.key==='Enter')addCmpMon();});
  $('cAdd').onclick=()=>{const n=$('cn').value.trim(),g=+$('cg').value,cm=+$('cc').value;
    if(!n||!(g>0)||!(cm>0)){T.status('Eigenes Objekt: Name, Gewicht (g) und Höhe (cm) eintragen.');return;}
    S.custom.push({n,e:$('ce').value.trim()||'📦',g,cm});if(S.cmp.length<3)S.cmp.push({t:'cus',i:S.custom.length-1});
    ['cn','ce','cg','cc'].forEach(k=>$(k).value='');save();cmpUI();T.reset();};
  function chips(){const c=$('chips');c.innerHTML='';
    S.mons.forEach((m,i)=>{const d=document.createElement('div');d.className='gv-chip';
      d.innerHTML=`<img src="${HBW.art(m.id)}" alt=""><b>${HBW.esc(HBW.nameOf(m.id))}</b><small>${m2(m.h/10)} · ${kgTxt(m.w/10)}</small><button title="Nach vorn">◀</button><button>✕</button>`;
      const[bu,bx]=d.querySelectorAll('button');
      bu.onclick=()=>{if(i>0){[S.mons[i-1],S.mons[i]]=[S.mons[i],S.mons[i-1]];save();chips();T.reset();}};
      bx.onclick=()=>{S.mons.splice(i,1);save();chips();T.reset();};c.appendChild(d);});}
  function cmpUI(){const c=$('cmp');c.innerHTML='';
    S.cmp.forEach((x,i)=>{const u=unit(x);if(!u)return;const d=document.createElement('div');d.className='gv-chip';
      d.innerHTML=(u.img?`<img src="${u.img}" alt="">`:`<span style="font-size:24px;width:30px;text-align:center">${u.e}</span>`)+`<b>${HBW.esc(u.n)}</b><small>${kgTxt(u.kg)} · ${m2(u.m)}</small>${i===0?'<small style="color:#fdd835">⚖️</small>':''}<button title="Nach vorn">◀</button><button>✕</button>`;
      const[bu,bx]=d.querySelectorAll('button');
      bu.onclick=()=>{if(i>0){[S.cmp[i-1],S.cmp[i]]=[S.cmp[i],S.cmp[i-1]];save();cmpUI();T.reset();}};
      bx.onclick=()=>{S.cmp.splice(i,1);save();cmpUI();T.reset();};c.appendChild(d);});
    if(!S.cmp.length)c.innerHTML='<span class="hint">Noch kein Vergleich – Objekt oder Pokémon hinzufügen.</span>';
    const cl=$('cList');cl.innerHTML='';
    S.custom.forEach((u,i)=>{const d=document.createElement('div');d.className='gv-chip';
      d.innerHTML=`<span style="font-size:22px">${HBW.esc(u.e)}</span><b>${HBW.esc(u.n)}</b><small>${HBW.num(u.g,0)} g · ${HBW.num(u.cm,1)} cm</small><button>＋</button>`;
      d.querySelector('button').onclick=()=>{if(S.cmp.length>=3){T.status('Maximal 3 Vergleiche.');return;}S.cmp.push({t:'cus',i});save();cmpUI();T.reset();};cl.appendChild(d);});
  }
  function refsUI(){const c=$('refs');c.innerHTML='<span class="hint" style="flex:1 1 100%">Klassische Silhouetten zusätzlich:</span>';
    REFS.filter(r=>r.k!=='mensch').forEach(r=>{const l=document.createElement('label');l.innerHTML=`<input type="checkbox" ${S.refs[r.k]?'checked':''}> ${r.n} <small style="color:#8a8f99">${m2(r.h)}</small>`;
      l.querySelector('input').onchange=e=>{S.refs[r.k]=e.target.checked;save();T.reset();};c.appendChild(l);});}

  const name1=()=>S.mons[0]?HBW.nameOf(S.mons[0].id):'';
  function setTitle(){const t=(S.title||'').trim(),u=unit(S.cmp[0]);
    ttl.textContent=t?t.replace(/\{name\}/g,name1()):S.mode==='weight'?`Wie schwer ist ${name1()}?`:(S.mons.length>1?'Wie groß sind Pokémon wirklich?':`Wie groß ist ${name1()} wirklich?`);}

  /* ---------- Geometrie ---------- */
  function G(){const W=T.stage.clientWidth,H=T.stage.clientHeight,s=T.fmt==='shorts';
    return s?{W,H,top:H*.3,ground:H*.72,l:W*.13,r:W*.8,rx:W*.035,fs:W*.034}:{W,H,top:H*.24,ground:H*.84,l:W*.1,r:W*.95,rx:W*.03,fs:W*.019};}

  /* ---------- Emoji als Kachel (für hohe Stapel) ---------- */
  const tileCache={};
  function emojiTile(e){if(tileCache[e])return tileCache[e];const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');
    x.font='80px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,48,54);
    let empty=true;try{const d=x.getImageData(0,0,96,96).data;for(let i=3;i<d.length;i+=16)if(d[i]>20){empty=false;break;}}catch(err){empty=false;}
    if(empty){x.fillStyle='#fdd835';x.strokeStyle='#111';x.lineWidth=6;x.beginPath();x.roundRect?x.roundRect(10,30,76,36,10):x.rect(10,30,76,36);x.fill();x.stroke();}   // Ersatz, falls das Gerät das Emoji nicht zeichnen kann
    return tileCache[e]=c.toDataURL();}

  /* ---------- GRÖSSE: Szene ---------- */
  let E=[],cam={sc:1,x:{}},ruler;const trimUrl={};
  async function sizeBuild(){
    scene.innerHTML='';E=[];cam={sc:0,x:{}};const g=G();
    const gf=document.createElement('div');gf.className='gv-groundFill';gf.style.top=g.ground+'px';scene.appendChild(gf);
    const gr=document.createElement('div');gr.className='gv-ground';gr.style.top=g.ground+'px';scene.appendChild(gr);
    ruler=document.createElement('div');ruler.className='gv-ruler';scene.appendChild(ruler);
    const mkRef=r=>{const d=document.createElement('div');d.className='gv-el';d.innerHTML=`<svg viewBox="${r.vb}" preserveAspectRatio="none">${r.s}</svg>`;return{k:'r-'+r.k,type:'ref',n:r.n,h:r.h,w:r.w,el:d,vis:false,rev:true};};
    if(S.human)E.push(Object.assign(mkRef(REFS[0]),{start:true}));
    for(const m of S.mons){
      const img=await HBW.loadImg(HBW.art(m.id)).catch(()=>null);if(!img)continue;const t=HBW.trim(img);
      const d=document.createElement('div');d.className='gv-el';
      const col=document.createElement('canvas'),blk=document.createElement('canvas');col.className='col';blk.className='blk';
      [col,blk].forEach(c=>{c.width=t.w;c.height=t.h;c.getContext('2d').drawImage(t.cv,0,0);});
      const bx=blk.getContext('2d');bx.globalCompositeOperation='source-in';bx.fillStyle='#0b0b0d';bx.fillRect(0,0,t.w,t.h);
      d.appendChild(col);d.appendChild(blk);const h=m.h/10;
      E.push({k:'m-'+m.id+'-'+E.length,type:'mon',n:HBW.nameOf(m.id),h,w:h*t.w/t.h,el:d,vis:false});
    }
    const main=E.find(e=>e.type==='mon');
    for(const c of S.cmp){const u=unit(c);if(u&&u.img&&!trimUrl[u.img]){try{const im=await HBW.loadImg(u.img);trimUrl[u.img]=HBW.trim(im).cv.toDataURL();}catch(err){trimUrl[u.img]=u.img;}}}
    if(main)S.cmp.map(unit).filter(Boolean).forEach((u,i)=>{
      const n=main.h/u.m,h=main.h,w=Math.min(Math.max(u.m*(u.img?1.1:1),h*.14),h*.45);
      const d=document.createElement('div');d.className='gv-el gv-stack';
      const many=n>40,cells=many?0:Math.ceil(n);
      let inner='';
      if(many){const bg=u.img?`url('${trimUrl[u.img]||u.spr}')`:`url('${emojiTile(u.e)}')`;inner=`<div class="cells pat" style="background-image:${bg}"></div>`;}
      else{inner='<div class="cells">'+Array.from({length:cells},()=>`<div class="c" style="height:${100/n}%">${u.img?`<img src="${trimUrl[u.img]||u.img}" alt="">`:`<span>${u.e}</span>`}</div>`).join('')+'</div>';}
      d.innerHTML=`<div class="fill" style="height:0%">${inner}</div>`;d.style.setProperty('--n',Math.max(n,1));
      E.push({k:'s-'+i,type:'stack',n:u.n,pl:u.pl,cnt:n,h,w,el:d,vis:false,u});
    });
    Object.entries(S.refs).filter(([k,v])=>v).forEach(([k])=>{const r=REFS.find(x=>x.k===k);if(r)E.push(mkRef(r));});
    E.forEach(e=>{e.el.style.opacity=0;scene.appendChild(e.el);
      e.lab=document.createElement('div');e.lab.className='gv-lab hbw-t';e.lab.style.fontSize=g.fs+'px';e.lab.style.opacity=0;scene.appendChild(e.lab);
      if(e.type==='mon'){e.mea=document.createElement('div');e.mea.className='gv-mea hbw-t';e.mea.innerHTML='<span></span>';e.mea.style.opacity=0;e.mea.querySelector('span').style.fontSize=(g.fs*1.15)+'px';scene.appendChild(e.mea);}
      if(e.type==='stack'){e.cntEl=document.createElement('div');e.cntEl.className='gv-cnt hbw-t';e.cntEl.style.fontSize=(g.fs*1.25)+'px';e.cntEl.style.opacity=0;scene.appendChild(e.cntEl);}});
    E.forEach(e=>labelOf(e,false));
    E.filter(e=>e.start).forEach(e=>{e.vis=true;e.el.style.opacity=1;labelOf(e,true);});
    cam=target();place();
  }
  function labelOf(e,on){
    if(e.type==='stack')e.lab.innerHTML=`${HBW.esc(e.pl)}<span class="h">je ${m2(e.u.m)}</span>`;
    else e.lab.innerHTML=`${HBW.esc(e.type==='mon'&&!e.rev?'???':e.n)}<span class="h">${e.type==='mon'&&!e.rev?'':m2(e.h)}</span>`;
    e.lab.style.opacity=on?1:0;}
  function target(){const g=G(),V=E.filter(e=>e.vis);if(!V.length)return{sc:(g.ground-g.top)/2,x:{}};
    const bw=(g.r-g.l)*.95,bh=g.ground-g.top,maxH=Math.max(...V.map(e=>e.h)),sc0=bh/(maxH*1.08),n=V.length,sumW=V.reduce((a,e)=>a+e.w,0);
    const hasM=V.some(e=>e.mea&&e.rev),hasS=V.some(e=>e.type==='stack'),rel=hasM?.24:.14;
    const Gp=g.fs*(hasM?3.6:2.6);   // Mindestabstand in Pixeln (Platz für Maßlinie, Zähler, Beschriftung)
    let sc=Math.min(sc0,bw/(sumW+(n-1)*rel*maxH));if(n>1)sc=Math.min(sc,Math.max(sc*.6,(bw-(n-1)*Gp)/sumW));
    const gap=Math.max(rel*maxH,Gp/sc),tot=sumW+gap*(n-1);
    const x={};let cx=-tot/2;V.forEach(e=>{x[e.k]=cx+e.w/2;cx+=e.w+gap;});return{sc,x};}
  function place(){const g=G(),mid=(g.l+g.r)/2,sc=cam.sc,labs=[];
    E.forEach(e=>{if(cam.x[e.k]==null)return;const w=e.w*sc,h=e.h*sc,cx=mid+cam.x[e.k]*sc;
      Object.assign(e.el.style,{left:(cx-w/2)+'px',top:(g.ground-h)+'px',width:w+'px',height:h+'px'});
      e.lab.style.left=cx+'px';if(e.vis)labs.push(e);
      if(e.mea)Object.assign(e.mea.style,{left:(cx+w/2+g.W*.015)+'px',top:(g.ground-h)+'px',height:h+'px'});
      if(e.cntEl){const p=(e.prog||0);e.cntEl.style.left=cx+'px';e.cntEl.style.top=(g.ground-h*p-g.fs*2.1)+'px';}});
    labs.sort((a,b)=>cam.x[a.k]-cam.x[b.k]);const lastR=[-1e9,-1e9,-1e9];
    labs.forEach(e=>{const w=e.lab.offsetWidth||g.fs*4,l=parseFloat(e.lab.style.left)-w/2;let row=lastR.findIndex(r=>l>r+g.fs*2);if(row<0)row=0;
      lastR[row]=l+w;e.lab.style.top=(g.ground+g.fs*0.5+row*g.fs*2.3)+'px';});
    E.forEach(e=>{if(e.mea&&e.rev)e.mea.style.opacity=e.h*sc>g.fs*2.2?1:0;});
    const bh=g.ground-g.top,steps=[.01,.02,.05,.1,.2,.5,1,2,5,10,20,50,100];let st=steps.find(s=>bh/(s*sc)<=6)||100;
    ruler.style.left=g.rx+'px';ruler.style.top=g.top+'px';ruler.style.height=bh+'px';let html='';
    for(let v=st,i=0;v*sc<=bh+0.5&&i<12;v+=st,i++){const y=bh-v*sc;html+=`<i style="top:${y}px"></i><b style="top:${y}px">${v<1?Math.round(v*100)+' cm':HBW.num(v,0)+' m'}</b>`;}
    ruler.innerHTML=html;
  }
  function camTo(ms){const a={sc:cam.sc,x:Object.assign({},cam.x)},b=target();
    return new Promise(res=>{const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/ms),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
      cam.sc=Math.exp(Math.log(a.sc)+(Math.log(b.sc)-Math.log(a.sc))*e);
      cam.x={};for(const key in b.x){const from=a.x[key]!=null?a.x[key]:b.x[key];cam.x[key]=from+(b.x[key]-from)*e;}
      place();if(k<1)requestAnimationFrame(f);else res();})(t0);});}
  function sizeSteps(){const st=[];E.filter(e=>e.type==='mon').forEach(e=>{st.push({l:e.n+' erscheint (Schatten)',e,a:'in'});st.push({l:e.n+' aufdecken',e,a:'rev'});});
    E.filter(e=>e.type==='stack').forEach(e=>st.push({l:e.pl+' stapeln',e,a:'stack'}));
    E.filter(e=>e.type==='ref'&&!e.start).forEach(e=>st.push({l:e.n+' zum Vergleich',e,a:'in'}));return st;}
  async function sizeRun(s){const e=s.e;
    if(s.a==='in'){e.vis=true;labelOf(e,true);const b=target();cam.x[e.k]=b.x[e.k];place();e.el.style.opacity=1;e.el.classList.add('hbw-pop');await camTo(1400);}
    else if(s.a==='rev'){e.rev=true;e.el.classList.add('rev');labelOf(e,true);e.lab.classList.remove('hbw-pop');void e.lab.offsetWidth;e.lab.classList.add('hbw-pop');
      e.mea.querySelector('span').textContent=m2(e.h);place();await HBW.sleep(600);}
    else{ // Stapel: Platz schaffen, dann von unten nach oben wachsen, Zähler läuft mit
      e.vis=true;labelOf(e,true);const b=target();cam.x[e.k]=b.x[e.k];e.prog=0;place();e.el.style.opacity=1;e.cntEl.style.opacity=1;
      await camTo(900);
      const fill=e.el.querySelector('.fill'),D=Math.min(4200,1400+Math.log10(Math.max(e.cnt,1))*900);
      await new Promise(res=>{const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/D),p=1-Math.pow(1-k,2.2);
        e.prog=p;fill.style.height=(p*100)+'%';e.cntEl.textContent=cnt(e.cnt*p)+' ×';place();if(k<1)requestAnimationFrame(f);else res();})(t0);});
      e.cntEl.textContent=cnt(e.cnt)+' ×';e.cntEl.classList.remove('hbw-pop');void e.cntEl.offsetWidth;e.cntEl.classList.add('hbw-pop');T.flash();
      e.done=true;res.innerHTML=`${HBW.esc(E.find(x=>x.type==='mon').n)} = `+E.filter(x=>x.done).map(x=>`<span class="h">${cnt(x.cnt)} ${HBW.esc(x.cnt>=1.5?x.pl:x.n)}</span>`).join(' · ');res.style.visibility='visible';res.classList.remove('hbw-pop');void res.offsetWidth;res.classList.add('hbw-pop');
      await HBW.sleep(500);}
  }

  /* ---------- GEWICHT: Waage ---------- */
  let W=null;const CAP=60;
  function autoObj(kg){let best=LIB[0],bd=1e9;for(const o of LIB){const c=kg/o.kg;if(c<1.5)continue;const d=Math.abs(Math.log(c/8));if(d<bd){bd=d;best=o;}}return best;}
  async function weightBuild(){
    scene.innerHTML='';const g=G(),m=S.mons[0];if(!m){W=null;return;}
    const kg=m.w/10,o=unit(S.cmp[0])||autoObj(kg),n=Math.max(1,Math.round(kg/o.kg));
    if(o.img&&!trimUrl[o.img]){try{const im=await HBW.loadImg(o.img);trimUrl[o.img]=HBW.trim(im).cv.toDataURL();}catch(err){}}
    const s=T.fmt==='shorts',box=s?{l:g.W*.05,t:g.H*.31,w:g.W*.72,h:g.H*.34}:{l:g.W*.2,t:g.H*.22,w:g.W*.6,h:g.H*.54};
    const el=document.createElement('div');el.className='gv-scale';Object.assign(el.style,{left:box.l+'px',top:box.t+'px',width:box.w+'px',height:box.h+'px'});
    const pv=box.h*.12,bw=box.w*.9;
    el.innerHTML=`<svg class="frame" viewBox="0 0 ${box.w} ${box.h}"><path d="M${box.w/2-box.w*.16} ${box.h} L${box.w/2+box.w*.16} ${box.h} L${box.w/2+box.w*.07} ${box.h*.9} L${box.w/2-box.w*.07} ${box.h*.9}Z" fill="#e9eaee"/>
      <rect x="${box.w/2-box.w*.018}" y="${pv}" width="${box.w*.036}" height="${box.h*.9-pv}" fill="#e9eaee"/></svg>`;
    const panW=box.w*.4,panH=box.h*.62;
    const mk=()=>{const p=document.createElement('div');p.className='gv-pan';Object.assign(p.style,{width:panW+'px',height:panH+'px'});
      p.innerHTML=`<div class="str" style="height:${panH*.92}px"></div><div class="dish"></div><div class="load" style="height:${panH*.7}px"></div>`;el.appendChild(p);return p;};
    const pl=mk(),pr=mk();
    const beam=document.createElement('div');beam.className='gv-beam';Object.assign(beam.style,{left:(box.w-bw)/2+'px',width:bw+'px',top:(pv-box.h*.018)+'px',height:box.h*.036+'px',background:'#e9eaee',borderRadius:'99px'});
    el.appendChild(beam);
    const piv=document.createElement('div');Object.assign(piv.style,{position:'absolute',left:(box.w/2-box.w*.03)+'px',top:(pv-box.w*.03)+'px',width:box.w*.06+'px',height:box.w*.06+'px',borderRadius:'50%',background:'#fdd835',boxShadow:'0 0 0 '+box.w*.006+'px #111'});el.appendChild(piv);
    scene.appendChild(el);
    const ctr=document.createElement('div');ctr.className='gv-cnt hbw-t';ctr.style.fontSize=(g.fs*1.6)+'px';ctr.style.opacity=0;scene.appendChild(ctr);
    const lab=(x)=>{const d=document.createElement('div');d.className='gv-wlab hbw-t';d.style.fontSize=g.fs*0.95+'px';d.style.whiteSpace='normal';d.style.width=(box.w*.44)+'px';
      d.style.left=(box.l+x)+'px';d.style.top=(box.t+box.h+g.fs*.6)+'px';d.style.opacity=0;scene.appendChild(d);return d;};
    const hl=bw/2-panW*0.15;
    W={box,beam,pl,pr,bw,pv,panW,ang:0,kg,o,n,L:0,R:0,labL:lab(box.w/2-hl),labR:lab(box.w/2+hl),m,ctr};
    W.labL.innerHTML=`${HBW.esc(HBW.nameOf(m.id))}<span class="h">${kgTxt(kg)}</span>`;
    W.labR.innerHTML=`${HBW.esc(o.pl)}<span class="h">je ${kgTxt(o.kg)}</span>`;
    wPlace();
  }
  function wPlace(){const w=W,a=w.ang*Math.PI/180,cx=w.box.w/2,hl=w.bw/2-w.panW*0.15;
    w.beam.style.transform=`rotate(${w.ang}deg)`;
    const pos=s=>({x:cx+s*hl*Math.cos(a),y:w.pv+s*hl*Math.sin(a)});
    [[w.pl,-1],[w.pr,1]].forEach(([p,s])=>{const q=pos(s);p.style.left=(q.x-w.panW/2)+'px';p.style.top=q.y+'px';});
    const q=pos(1);w.ctr.style.left=(w.box.l+q.x)+'px';w.ctr.style.top=(w.box.t+q.y-G().fs*2.6)+'px';}
  function angFor(){const mx=Math.max(W.L,W.R);return mx?-(W.L-W.R)/mx*15:0;}
  function wTo(ms){const a=W.ang,b=angFor();return new Promise(res=>{const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-k,3);
    W.ang=a+(b-a)*e+Math.sin(k*Math.PI*2)*(1-k)*1.2;wPlace();if(k<1)requestAnimationFrame(f);else{W.ang=b;wPlace();res();}})(t0);});}
  const wSteps=()=>W?[{l:HBW.nameOf(W.m.id)+' auf die Waage',a:'mon'},{l:`${cnt(W.n)} × ${W.o.n} drauf`,a:'obj'},{l:'Ergebnis',a:'res'}]:[];
  function icon(o,sz){if(o.img){const i=document.createElement('img');i.src=trimUrl[o.img]||o.img;i.style.objectFit='contain';i.style.width=i.style.height=sz+'px';i.className='gv-drop';return i;}
    const sp=document.createElement('span');sp.className='em gv-drop';sp.textContent=o.e;sp.style.fontSize=sz*0.9+'px';sp.style.width=sp.style.height=sz+'px';sp.style.display='inline-flex';sp.style.alignItems='center';sp.style.justifyContent='center';return sp;}
  async function wRun(s){
    if(s.a==='mon'){const img=new Image();img.src=HBW.art(W.m.id);try{await img.decode();}catch(e){}
      img.className='gv-drop';const ld=W.pl.querySelector('.load');ld.innerHTML='';ld.appendChild(img);
      await HBW.sleep(420);W.L=W.kg;W.labL.style.opacity=1;W.labL.classList.add('hbw-pop');await wTo(900);}
    else if(s.a==='obj'){
      const ld=W.pr.querySelector('.load'),n=W.n,vis=Math.min(n,CAP),cols=Math.ceil(Math.sqrt(vis*W.panW/(W.panW*.7)*1.1)),sz=Math.min(W.panW*0.92/cols,W.panW*.7)*0.96;
      ld.innerHTML='';W.labR.style.opacity=1;W.labR.classList.add('hbw-pop');W.ctr.style.opacity=1;
      const D=Math.min(5200,1600+Math.log10(n)*1100);const t0=performance.now();let placed=0;
      await new Promise(res=>{(function f(t){const k=Math.min(1,(t-t0)/D),p=k<1?Math.pow(k,1.6):1;  // erst langsam, dann immer schneller
        const want=Math.min(vis,Math.ceil(p*vis));while(placed<want){ld.appendChild(icon(W.o,sz));placed++;}
        const c=Math.max(1,Math.round(p*n));W.ctr.textContent=HBW.num(c,0)+' ×';W.R=c*W.o.kg;W.ang+=(angFor()-W.ang)*0.12;wPlace();
        if(k<1)requestAnimationFrame(f);else res();})(t0);});
      W.R=n*W.o.kg;await wTo(700);}
    else{const exact=Math.abs(W.n*W.o.kg-W.kg)/W.kg<0.06;
      res.innerHTML=`${HBW.esc(HBW.nameOf(W.m.id))} ${exact?'=':'≈'} <span class="h">${HBW.num(W.n,0)} ${HBW.esc(W.n===1?W.o.n:W.o.pl)}</span>`;res.style.visibility='visible';res.classList.remove('hbw-pop');void res.offsetWidth;res.classList.add('hbw-pop');T.flash();await HBW.sleep(500);}
  }

  /* ---------- Ablauf ---------- */
  let STEPS=[];
  T.flow({count:()=>STEPS.length,label:i=>STEPS[i]?STEPS[i].l:'',
    reset:async()=>{setTitle();res.style.visibility='hidden';res.textContent='';
      if(!S.mons.length){scene.innerHTML='';STEPS=[];T.status('Erst ein Pokémon hinzufügen.');return;}
      if(S.mode==='size'){await sizeBuild();STEPS=sizeSteps();}else{await weightBuild();STEPS=wSteps();}},
    run:async i=>{const s=STEPS[i];if(S.mode==='size')await sizeRun(s);else await wRun(s);}});
  let started=false;
  T.onActive(async on=>{if(!on)return;if(!started){started=true;await HBW.names().catch(()=>{});chips();cmpUI();refsUI();}T.reset();});
  T.onFormat(()=>{if(started&&!T.busy)requestAnimationFrame(()=>T.reset());});
  T.onResize(()=>{if(started&&!T.busy){if(T.stepIdx<0)T.reset();else if(S.mode==='size'&&E.length)place();}});
  modeUI();
})();
