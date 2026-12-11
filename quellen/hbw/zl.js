
/* ===================== POKÉMON IN ZAHLEN ===================== */
(function(){
  const T=HBW.create({key:'zahlen',title:'Pokémon in Zahlen',icon:'📊',autoSec:1.2,
    desc:'Statistiken über alle Pokémon als Animation: Balkenrennen über die Generationen, Ranglisten und ein Mosaik, das sich sortiert.'});
  const DKEY='hbw-zahlen-data',GENY=[0,1996,1999,2002,2006,2010,2013,2016,2019,2022];
  const COLORS={red:['Rot','#e53935'],pink:['Rosa','#f472b6'],purple:['Lila','#8e44ad'],blue:['Blau','#3b82f6'],green:['Grün','#43a047'],yellow:['Gelb','#fdd835'],
    brown:['Braun','#8d5a2b'],white:['Weiß','#f1f1f1'],gray:['Grau','#9ca3af'],black:['Schwarz','#3a3a3a']};
  const STATS=[['w','Gewicht','kg'],['h','Größe','m'],['s0','KP',''],['s1','Angriff',''],['s2','Verteidigung',''],['s3','Sp.-Angriff',''],['s4','Sp.-Verteidigung',''],['s5','Initiative',''],['bst','Basiswertsumme','']];
  let DATA=null;
  let S=T.load({mode:'race',raceCat:'type1',raceTop:10,rankKey:'w',rankDir:'desc',rankN:10,mosKey:'color',gen:'all',leg:'all',type:'all',title:''});
  const save=()=>{const c=T.load({});T.save(Object.assign(c,S));};

  /* ---------- Daten (einmal laden, dann im Browser) ---------- */
  const val=(p,k)=>k==='w'?p.w/10:k==='h'?p.h/10:k==='bst'?p.s.reduce((a,b)=>a+b,0):k[0]==='s'?p.s[+k[1]]:0;
  async function loadData(){
    try{const c=JSON.parse(localStorage.getItem(DKEY)||'null');if(c&&c.list&&c.list.length>900)return c.list;}catch(e){}
    T.status('Lade Daten aller Pokémon (einmalig) …');
    let list=null;
    const Q='{pokemon_v2_pokemon(where:{is_default:{_eq:true},pokemon_species_id:{_lte:1025}},order_by:{pokemon_species_id:asc}){height weight pokemon_species_id pokemon_v2_pokemontypes(order_by:{slot:asc}){pokemon_v2_type{name}} pokemon_v2_pokemonstats(order_by:{stat_id:asc}){base_stat} pokemon_v2_pokemonspecy{generation_id is_legendary is_mythical pokemon_v2_pokemoncolor{name}}}}';
    for(const ep of['https://beta.pokeapi.co/graphql/v1beta','https://graphql.pokeapi.co/v1beta2']){
      try{const r=await fetch(ep,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:Q})});const j=await r.json();
        list=j.data.pokemon_v2_pokemon.map(p=>{const sp=p.pokemon_v2_pokemonspecy;return{i:p.pokemon_species_id,h:p.height,w:p.weight,
          t:p.pokemon_v2_pokemontypes.map(x=>x.pokemon_v2_type.name),s:p.pokemon_v2_pokemonstats.map(x=>x.base_stat),
          g:sp.generation_id,c:sp.pokemon_v2_pokemoncolor?sp.pokemon_v2_pokemoncolor.name:'gray',l:sp.is_mythical?2:sp.is_legendary?1:0};});
        if(list.length>900)break;}catch(e){list=null;}
    }
    if(!list||list.length<900){   // Ersatzweg: einzeln über REST (dauert ein paar Minuten, nur einmal)
      list=[];let i=1,done=0;const N=1025;
      const worker=async()=>{while(i<=N){const id=i++;
        try{const[p,s]=await Promise.all([fetch('https://pokeapi.co/api/v2/pokemon/'+id).then(r=>r.json()),fetch('https://pokeapi.co/api/v2/pokemon-species/'+id).then(r=>r.json())]);
          list.push({i:id,h:p.height,w:p.weight,t:p.types.sort((a,b)=>a.slot-b.slot).map(x=>x.type.name),s:p.stats.map(x=>x.base_stat),
            g:+s.generation.url.split('/').filter(Boolean).pop(),c:s.color?s.color.name:'gray',l:s.is_mythical?2:s.is_legendary?1:0});}catch(e){}
        done++;if(done%20===0)T.status(`Lade Daten aller Pokémon (einmalig) … ${done}/${N}`);}};
      await Promise.all(Array.from({length:12},worker));list.sort((a,b)=>a.i-b.i);
    }
    if(list.length<100)throw new Error('keine Daten');
    try{localStorage.setItem(DKEY,JSON.stringify({v:1,date:Date.now(),list}));}catch(e){}
    return list;
  }

  /* ---------- Bühne ---------- */
  T.layer.innerHTML=`<div class="zl-title hbw-t"></div><div class="zl-count hbw-t"></div><div class="zl-box"></div>`;
  const ttl=T.layer.querySelector('.zl-title'),cnt=T.layer.querySelector('.zl-count'),box=T.layer.querySelector('.zl-box');

  /* ---------- Bedienung ---------- */
  const typeOpts=Object.entries(HBW.TYPES).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');
  const statOpts=STATS.map(s=>`<option value="${s[0]}">${s[1]}</option>`).join('');
  T.group('Statistik',`<div class="bar"><span class="seg" id="zahlen-mode"><button data-m="race">Balkenrennen</button><button data-m="rank">Rangliste</button><button data-m="mosaic">Mosaik</button></span></div>
    <div id="zahlen-o-race"><div class="bar"><label>Was zählt <select id="zahlen-raceCat"><option value="type1">Haupttyp</option><option value="typeAll">Alle Typen (Doppeltypen zählen doppelt)</option><option value="color">Farbe</option></select></label>
      <label>Balken <select id="zahlen-raceTop"><option value="6">Top 6</option><option value="8">Top 8</option><option value="10">Top 10</option><option value="18">Alle</option></select></label></div>
      <p class="hint">Pro Schritt kommt eine Generation dazu (zusammengezählt), am Ende wird der Sieger hervorgehoben.</p></div>
    <div id="zahlen-o-rank"><div class="bar"><label>Wert <select id="zahlen-rankKey">${statOpts}</select></label>
      <select id="zahlen-rankDir"><option value="desc">höchste zuerst</option><option value="asc">niedrigste zuerst</option></select>
      <label>Plätze <select id="zahlen-rankN"><option value="5">5</option><option value="10">10</option></select></label></div>
      <p class="hint">Aufgedeckt wird vom letzten Platz bis Platz 1.</p></div>
    <div id="zahlen-o-mosaic"><div class="bar"><label>Sortieren nach <select id="zahlen-mosKey"><option value="color">Farbe</option><option value="type">Typ</option><option value="w">Gewicht</option><option value="h">Größe</option><option value="bst">Basiswertsumme</option><option value="g">Generation</option></select></label></div>
      <p class="hint">Schritt 1: alle Pokémon erscheinen nach Nummer. Schritt 2: sie sortieren sich um.</p></div>
    <div class="bar"><label style="flex:1 1 100%">Überschrift <input type="text" id="zahlen-title" placeholder="leer = automatisch" style="width:100%"></label></div>`);
  T.group('Filter',`<div class="bar"><label>Generation <select id="zahlen-gen"><option value="all">Alle</option>${[1,2,3,4,5,6,7,8,9].map(g=>`<option value="${g}">Gen ${g}</option>`).join('')}</select></label>
      <label>Legendäre <select id="zahlen-leg"><option value="all">mit</option><option value="no">ohne Legendäre & Mysteriöse</option><option value="only">nur Legendäre & Mysteriöse</option></select></label>
      <label>Typ <select id="zahlen-type"><option value="all">alle</option>${typeOpts}</select></label></div>
    <div class="bar"><button id="zahlen-reload">Daten neu laden</button></div>`);
  const $=T.$;
  ['raceCat','raceTop','rankKey','rankDir','rankN','mosKey','gen','leg','type'].forEach(k=>{$(k).value=S[k];$(k).onchange=()=>{S[k]=$(k).value;save();T.reset();};});
  $('title').value=S.title;$('title').oninput=()=>{S.title=$('title').value;save();setTitle();};
  $('mode').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(T.busy)return;S.mode=b.dataset.m;save();modeUI();T.reset();});
  function modeUI(){$('mode').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.m===S.mode));
    ['race','rank','mosaic'].forEach(m=>$('o-'+m).hidden=m!==S.mode);}
  $('reload').onclick=async()=>{try{localStorage.removeItem(DKEY);}catch(e){}DATA=null;await ensure();T.reset();};
  modeUI();

  function pool(){
    return DATA.filter(p=>(S.gen==='all'||p.g===+S.gen)&&(S.leg==='all'||(S.leg==='no'?!p.l:!!p.l))&&(S.type==='all'||p.t.includes(S.type)));
  }
  const statName=k=>(STATS.find(s=>s[0]===k)||[,''])[1],statUnit=k=>(STATS.find(s=>s[0]===k)||[,,''])[2];
  function filterTxt(){const a=[];if(S.gen!=='all')a.push('aus Gen '+S.gen);if(S.type!=='all')a.push('vom Typ '+HBW.TYPES[S.type][0]);if(S.leg==='only')a.push('(nur Legendäre)');if(S.leg==='no')a.push('(ohne Legendäre)');return a.length?' '+a.join(' '):'';}
  function autoTitle(){
    if(S.mode==='race')return S.raceCat==='color'?'Welche Farbe hat die meisten Pokémon?':'Welcher Typ erobert Pokémon?';
    if(S.mode==='rank'){const n=S.rankN,k=S.rankKey,d=S.rankDir==='desc';
      const adj={w:d?'schwersten':'leichtesten',h:d?'größten':'kleinsten',s5:d?'schnellsten':'langsamsten'}[k];
      return adj?`Die ${n} ${adj} Pokémon${filterTxt()}`:`Top ${n}: ${d?'höchste':'niedrigste'} ${statName(k)}${filterTxt()}`;}
    return {color:'Alle Pokémon nach Farbe',type:'Alle Pokémon nach Typ',w:'Alle Pokémon nach Gewicht',h:'Alle Pokémon nach Größe',bst:'Alle Pokémon nach Stärke',g:'Alle Pokémon nach Generation'}[S.mosKey]+filterTxt();
  }
  function setTitle(){ttl.textContent=(S.title||'').trim()||autoTitle();}

  /* ---------- Balkenrennen ---------- */
  let R=null;
  function raceCats(){return S.raceCat==='color'?Object.entries(COLORS).map(([k,v])=>({k,n:v[0],c:v[1]})):Object.entries(HBW.TYPES).map(([k,v])=>({k,n:v[0],c:v[1]}));}
  function raceGens(){const P=pool();const gs=[...new Set(P.map(p=>p.g))].sort((a,b)=>a-b);return gs;}
  function raceCounts(upto){const m={};for(const p of pool()){if(p.g>upto)continue;
    const ks=S.raceCat==='color'?[p.c]:S.raceCat==='type1'?[p.t[0]]:p.t;ks.forEach(k=>m[k]=(m[k]||0)+1);}return m;}
  function raceBuild(){
    box.className='zl-box race';box.innerHTML='';const cats=raceCats(),N=Math.min(+S.raceTop,cats.length);
    const H=box.clientHeight,rowH=H/N,fs=rowH*0.42;
    R={cats,N,rowH,rows:{}};
    cats.forEach((c,i)=>{const r=document.createElement('div');r.className='zl-row';r.style.height=rowH+'px';r.style.transform=`translateY(${H}px)`;r.style.opacity=0;
      r.innerHTML=`<div class="zl-bar" style="--c:${c.c}"></div><div class="zl-lab hbw-t"></div><div class="zl-val hbw-t">0</div>`;
      r.querySelector('.zl-lab').textContent=c.n;r.querySelector('.zl-lab').style.fontSize=fs+'px';r.querySelector('.zl-val').style.fontSize=fs+'px';
      box.appendChild(r);R.rows[c.k]=r;});
  }
  function raceShow(upto){
    const m=raceCounts(upto),cats=R.cats.slice().sort((a,b)=>(m[b.k]||0)-(m[a.k]||0)||a.n.localeCompare(b.n)),max=Math.max(1,...cats.map(c=>m[c.k]||0));
    const W=box.clientWidth,maxW=0.8;
    cats.forEach((c,rank)=>{const r=R.rows[c.k],v=m[c.k]||0,w=Math.max(0.03,v/max*maxW);
      r.style.transform=`translateY(${rank<R.N?rank*R.rowH:box.clientHeight+R.rowH}px)`;r.style.opacity=rank<R.N?1:0;
      r.querySelector('.zl-bar').style.width=(w*100)+'%';r.querySelector('.zl-val').style.left=(w*100)+'%';
      countTo(r.querySelector('.zl-val'),v);});
    return cats;
  }
  function countTo(el,v){const from=+el.dataset.v||0;el.dataset.v=v;const t0=performance.now();
    (function f(t){const k=Math.min(1,(t-t0)/700);el.textContent=Math.round(from+(v-from)*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f);})(t0);}

  /* ---------- Rangliste ---------- */
  let K=null;
  function rankList(){const k=S.rankKey,d=S.rankDir==='desc'?-1:1;return pool().slice().sort((a,b)=>d*(val(a,k)-val(b,k))||a.i-b.i).slice(0,+S.rankN);}
  function fmtVal(v,k){const u=statUnit(k);return u?HBW.num(v,1)+' '+u:String(v);}
  function rankBuild(){
    box.className='zl-box rank';box.innerHTML='';const L=rankList(),N=L.length,H=box.clientHeight,rowH=H/Math.max(N,1),fs=rowH*0.38;
    K={L,rows:[]};
    L.forEach((p,i)=>{const r=document.createElement('div');r.className='zl-rk';r.style.top=(i*rowH)+'px';r.style.height=(rowH*0.9)+'px';
      r.innerHTML=`<div class="n hbw-t" style="--c:${HBW.RC[Math.min(3,Math.floor(i/Math.max(1,N/4)))]};font-size:${fs}px">${i+1}</div><div class="im"></div><div class="nm hbw-t" style="font-size:${fs}px">?</div><div class="vl hbw-t" style="font-size:${fs*0.9}px"></div>`;
      box.appendChild(r);K.rows.push(r);});
  }
  async function rankReveal(pos){   // pos = Index in der Liste (0 = Platz 1)
    const p=K.L[pos],r=K.rows[pos];
    const img=new Image();img.src=HBW.art(p.i);try{await img.decode();}catch(e){}
    r.querySelector('.im').innerHTML='';r.querySelector('.im').appendChild(img);
    r.querySelector('.nm').textContent=HBW.nameOf(p.i);r.querySelector('.vl').textContent=fmtVal(val(p,S.rankKey),S.rankKey);
    r.classList.add('on','top');if(pos===0)T.flash();
    await HBW.sleep(500);
  }

  /* ---------- Mosaik ---------- */
  let M=null;
  const CORD=Object.keys(COLORS),TORD=Object.keys(HBW.TYPES);
  function mosLayout(n){const W=box.clientWidth,H=box.clientHeight;let best=1,bs=0;
    for(let c=1;c<=n;c++){const r=Math.ceil(n/c),s=Math.min(W/c,H/r);if(s>bs){bs=s;best=c;}}
    const rows=Math.ceil(n/best);return{cols:best,s:bs,ox:(W-best*bs)/2,oy:(H-rows*bs)/2};}
  function mosBuild(){
    box.className='zl-box mosaic';box.innerHTML='';const P=pool(),L=mosLayout(P.length);
    M={P,L,tiles:new Map()};
    P.forEach((p,i)=>{const t=document.createElement('div');t.className='zl-tile h';t.style.width=t.style.height=L.s+'px';
      t.style.transform=`translate(${L.ox+(i%L.cols)*L.s}px,${L.oy+Math.floor(i/L.cols)*L.s}px)`;
      const im=document.createElement('img');im.loading='eager';im.decoding='async';im.src=HBW.SPR+p.i+'.png';t.appendChild(im);box.appendChild(t);M.tiles.set(p.i,t);});
  }
  async function mosAppear(){const P=M.P,n=P.length,dur=1600;
    P.forEach((p,i)=>{const t=M.tiles.get(p.i);t.style.transitionDelay=(i/n*dur)+'ms';t.classList.remove('h');});
    await HBW.sleep(dur+400);P.forEach(p=>M.tiles.get(p.i).style.transitionDelay='');}
  async function mosSort(){
    const k=S.mosKey,P=M.P.slice();
    const kf=k==='color'?p=>CORD.indexOf(p.c):k==='type'?p=>TORD.indexOf(p.t[0]):k==='g'?p=>p.g:p=>val(p,k);
    P.sort((a,b)=>kf(a)-kf(b)||a.i-b.i);const L=M.L;
    P.forEach((p,i)=>{const t=M.tiles.get(p.i);t.style.transitionDelay=(Math.random()*500)+'ms';
      t.style.transform=`translate(${L.ox+(i%L.cols)*L.s}px,${L.oy+Math.floor(i/L.cols)*L.s}px)`;});
    await HBW.sleep(1800);
  }

  /* ---------- Ablauf ---------- */
  function steps(){
    if(!DATA)return[];
    if(S.mode==='race'){const gs=raceGens();return gs.length?[...gs.map(g=>({l:'Gen '+g,g})),{l:'Sieger',win:1}]:[];}
    if(S.mode==='rank'){const n=Math.min(+S.rankN,pool().length);return Array.from({length:n},(_,i)=>({l:'Platz '+(n-i),pos:n-1-i}));}
    return pool().length?[{l:'Alle Pokémon erscheinen'},{l:'Sortieren'}]:[];
  }
  let STEPS=[];
  T.flow({
    count:()=>STEPS.length,
    label:i=>STEPS[i]?STEPS[i].l:'',
    pause:i=>S.mode==='race'&&STEPS[i]&&!STEPS[i].win?null:null,
    reset:async()=>{
      setTitle();cnt.textContent='';box.innerHTML='';
      if(!DATA){STEPS=[];return;}
      STEPS=steps();
      if(!STEPS.length){T.status('Mit diesen Filtern bleibt kein Pokémon übrig.');return;}
      T.status(`${pool().length} Pokémon im Filter.`);
      if(S.mode==='race'){raceBuild();cnt.innerHTML='Gen 0<span class="s"> </span>';}
      else if(S.mode==='rank')rankBuild();
      else mosBuild();
    },
    run:async i=>{
      const s=STEPS[i];
      if(S.mode==='race'){
        if(s.win){const top=raceShow(STEPS[STEPS.length-2].g)[0];const r=R.rows[top.k];r.classList.remove('win');void r.offsetWidth;r.classList.add('win');T.flash();await HBW.sleep(800);return;}
        cnt.innerHTML=`Gen ${s.g}<span class="s">${GENY[s.g]||''}</span>`;raceShow(s.g);await HBW.sleep(750);
      }else if(S.mode==='rank'){await rankReveal(s.pos);}
      else{if(i===0)await mosAppear();else await mosSort();}
    }
  });
  async function ensure(){
    if(DATA)return true;
    try{await HBW.names();}catch(e){}
    try{DATA=await loadData();T.status(DATA.length+' Pokémon geladen.');return true;}
    catch(e){T.status('PokeAPI nicht erreichbar – Internetverbindung prüfen und „Daten neu laden“.');return false;}
  }
  let started=false;
  T.onActive(async on=>{if(!on)return;if(!started){started=true;await ensure();}T.reset();});
  T.onFormat(()=>{if(started&&!T.busy)requestAnimationFrame(()=>T.reset());});
  T.onResize(()=>{if(started&&!T.busy&&T.stepIdx<0)T.reset();});
})();
