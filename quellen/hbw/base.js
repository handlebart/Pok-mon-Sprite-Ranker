
/* ===================== WERKSTATT: gemeinsame Basis für neue Short-Tools =====================
   Jedes Tool bekommt: eigene View, Bühne 9:16 / 16:9 mit Muster-Loop, Ablauf (Weiter / Auto / Zurück),
   eigene Einstellungen im Browser. Tools teilen sich nur Hilfsfunktionen, keinen Zustand. */
(function(){
  const HBW=window.HBW={};
  window.HBW_VIEWS=window.HBW_VIEWS||{};window.HBW_ACT=window.HBW_ACT||{};
  const wsList=document.querySelector('#werkstatt .wsList'),wsBox=document.getElementById('werkstatt');
  HBW.sleep=ms=>new Promise(r=>setTimeout(r,ms));
  HBW.esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  HBW.num=(v,d=1)=>Number(v).toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d});

  /* ---------- Deutsche Namen (gleicher Speicher wie Ringe/Auslese) ---------- */
  let namesP=null,NAMES=[],byName=new Map(),byId=new Map();
  const dl=document.createElement('datalist');dl.id='hbwNames';document.body.appendChild(dl);
  HBW.names=function(onProgress){
    if(namesP)return namesP;
    namesP=(async()=>{
      let list=null;
      try{const c=JSON.parse(localStorage.getItem('deNames')||'null');if(c&&c.length>1000)list=c;}catch(e){}
      if(!list){
        for(const ep of['https://beta.pokeapi.co/graphql/v1beta','https://graphql.pokeapi.co/v1beta2']){
          try{const r=await fetch(ep,{method:'POST',headers:{'Content-Type':'application/json'},
              body:JSON.stringify({query:'{pokemon_v2_pokemonspeciesname(where:{pokemon_v2_language:{name:{_eq:"de"}}},order_by:{pokemon_species_id:asc}){name pokemon_species_id}}'})});
            const j=await r.json();list=j.data.pokemon_v2_pokemonspeciesname.map(x=>[x.pokemon_species_id,x.name]);if(list.length>500)break;}catch(e){list=null;}
        }
        if(!list||list.length<500){
          const urls=(await(await fetch('https://pokeapi.co/api/v2/pokemon-species?limit=2000')).json()).results.map(x=>x.url);
          list=[];let i=0;
          const worker=async()=>{while(i<urls.length){const u=urls[i++];
            try{const s=await(await fetch(u)).json();const n=s.names.find(n=>n.language.name==='de');list.push([s.id,n?n.name:s.name]);}catch(e){}
            if(onProgress)onProgress(list.length,urls.length);}};
          await Promise.all(Array.from({length:16},worker));
        }
        list.sort((a,b)=>a[0]-b[0]);try{localStorage.setItem('deNames',JSON.stringify(list));}catch(e){}
      }
      NAMES=list;byName=new Map(list.map(x=>[x[1].toLowerCase(),x[0]]));byId=new Map(list);
      dl.innerHTML=list.map(x=>`<option value="${HBW.esc(x[1])}">`).join('');
      return list;
    })();
    namesP.catch(()=>{namesP=null;});
    return namesP;
  };
  HBW.nameOf=id=>byId.get(+id)||('#'+id);
  HBW.idOf=t=>{t=String(t||'').trim();if(/^#?\d+$/.test(t))return+t.replace('#','');return byName.get(t.toLowerCase())||null;};

  /* ---------- PokeAPI (im Speicher zwischengelagert) ---------- */
  const pcache=new Map();
  HBW.poke=function(id){
    if(!pcache.has(id)){const p=fetch('https://pokeapi.co/api/v2/pokemon/'+id).then(r=>{if(!r.ok)throw new Error(r.status);return r.json();});
      pcache.set(id,p);p.catch(()=>pcache.delete(id));}
    return pcache.get(id);
  };
  const scache=new Map();
  HBW.species=function(id){if(!scache.has(id)){const p=fetch('https://pokeapi.co/api/v2/pokemon-species/'+id).then(r=>{if(!r.ok)throw new Error(r.status);return r.json();});scache.set(id,p);p.catch(()=>scache.delete(id));}return scache.get(id);};
  HBW.SPR='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
  HBW.art=(id,shiny)=>HBW.SPR+'other/official-artwork/'+(shiny?'shiny/':'')+id+'.png';

  /* ---------- Bilder laden + transparente Ränder abschneiden ---------- */
  const imgCache=new Map();
  HBW.loadImg=function(url,o){const nr=o&&o.noRef;
    if(!imgCache.has(url)){
      const p=new Promise((res,rej)=>{const i=new Image();i.crossOrigin='anonymous';i.decoding='async';if(nr)i.referrerPolicy='no-referrer';
        i.onload=()=>res(i);i.onerror=()=>{const j=new Image();if(nr)j.referrerPolicy='no-referrer';j.onload=()=>{j._noCors=true;res(j);};j.onerror=rej;j.src=url;};i.src=url;});
      imgCache.set(url,p);p.catch(()=>imgCache.delete(url));
    }
    return imgCache.get(url);
  };
  /* liefert {cv,w,h,bx,by,bw,bh}: Canvas mit dem zugeschnittenen Motiv (bei fehlendem CORS: ganzes Bild) */
  HBW.trim=function(img){
    if(img._trim)return img._trim;
    const W=img.naturalWidth,H=img.naturalHeight;let bx=0,by=0,bw=W,bh=H,cxm=null;
    if(!img._noCors){try{
      const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0);
      const d=x.getImageData(0,0,W,H).data;let x0=W,y0=H,x1=-1,y1=-1,sa=0,sx=0;
      for(let y=0;y<H;y++)for(let xx=0;xx<W;xx++){const al=d[(y*W+xx)*4+3];if(al>8){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(y<y0)y0=y;if(y>y1)y1=y;sa+=al;sx+=al*xx;}}
      if(x1>=0){bx=x0;by=y0;bw=x1-x0+1;bh=y1-y0+1;cxm=sa?sx/sa-x0:null;}
      c.width=c.height=0;   // Hilfs-Canvas sofort freigeben (iPhone-Safari hat ein knappes Canvas-Speicherlimit)
    }catch(e){}}
    const cv=document.createElement('canvas');cv.width=bw;cv.height=bh;cv.getContext('2d').drawImage(img,bx,by,bw,bh,0,0,bw,bh);
    return img._trim={cv,w:bw,h:bh,bx,by,bw,bh,cx:cxm==null?bw/2:cxm};   // cx = optischer Schwerpunkt (waagrecht)
  };

  /* ---------- Tool anlegen ---------- */
  HBW.create=function(o){
    const key=o.key,T={key,fmt:'shorts',active:false,stepIdx:-1,busy:false,autoOn:false};
    const view=document.createElement('div');view.id=key+'View';view.className='app-view hidden-view hbw-view';
    view.innerHTML=`<button class="menu-back-button">← Tools</button>
      <div class="hbw-root"><div class="hbw-stageWrap"><div class="hbw-stage">
        <div class="hbw-bgHost"><div class="hbw-bg"></div></div><div class="hbw-vig"></div><div class="hbw-layer"></div><div class="hbw-flash"></div>
        <div class="hbw-safe" hidden><div style="left:0;right:0;top:0;height:13%">Kopfzeile</div><div style="left:0;right:0;bottom:0;height:18%">Titel / Beschreibung</div><div style="right:0;top:42%;bottom:18%;width:17%">Buttons</div></div>
      </div></div><div class="hbw-ctrl"></div></div>`;
    document.body.insertBefore(view,document.getElementById('hbwAnchor'));
    view.querySelector('.menu-back-button').onclick=()=>showMainAppView('menu');
    T.view=view;T.root=view.querySelector('.hbw-root');T.stage=view.querySelector('.hbw-stage');T.layer=view.querySelector('.hbw-layer');
    T.ctrl=view.querySelector('.hbw-ctrl');T.bg=view.querySelector('.hbw-bg');T.bgHost=view.querySelector('.hbw-bgHost');
    T.$=id=>document.getElementById(key+'-'+id);
    /* Speicher */
    const SK='hbw-'+key;
    T.load=def=>{try{return Object.assign({},def,JSON.parse(localStorage.getItem(SK)||'{}'));}catch(e){return Object.assign({},def);}};
    T.save=obj=>{try{localStorage.setItem(SK,JSON.stringify(obj));}catch(e){}};
    /* Gruppen in der Bedienung */
    T.group=(title,html)=>{const s=document.createElement('section');s.className='grp';s.innerHTML=(title?`<h2>${title}</h2>`:'')+html;T.ctrl.appendChild(s);return s;};
    T.group('',`<div class="bar"><b style="font:900 19px system-ui;color:#fff">${HBW.esc(o.title)}</b>${o.menu?"":"<span class=\"wsTag\">WERKSTATT</span>"}</div><p class="hint">${o.desc||''}</p><p class="status" id="${key}-status"></p>`);
    T.status=t=>{const s=T.$('status');if(s)s.textContent=t||'';};

    /* Format + Hintergrund */
    const base=T.load({fmt:o.fmt||'shorts',bg:'loop',safe:false});
    T.fmt=base.fmt;
    const fg=T.group('Bühne',`<div class="bar"><span class="seg" id="${key}-fmt"><button data-f="shorts">Shorts 9:16</button><button data-f="video">Video 16:9</button></span>
      <label>Hintergrund <select id="${key}-bgSel"><option value="loop">Muster bewegt</option><option value="still">Muster still</option><option value="dark">Dunkel ohne Muster</option></select></label>
      <label><input type="checkbox" id="${key}-safe"> Shorts-Sicherheitszonen</label></div>`);
    const saveBase=()=>{const cur=T.load({});cur.fmt=T.fmt;cur.bg=T.$('bgSel').value;cur.safe=T.$('safe').checked;T.save(cur);};
    T.$('bgSel').value=base.bg;T.$('safe').checked=!!base.safe;
    const applyBg=()=>{T.bgHost.style.display=T.$('bgSel').value==='dark'?'none':'';};
    T.$('bgSel').onchange=()=>{applyBg();saveBase();};
    T.$('safe').onchange=()=>{applySafe();saveBase();};
    function applySafe(){view.querySelector('.hbw-safe').hidden=!(T.$('safe').checked&&T.fmt==='shorts');}
    const fmtCbs=[];T.onFormat=cb=>fmtCbs.push(cb);
    T.setFormat=f=>{T.fmt=f;T.stage.classList.toggle('s',f==='shorts');T.stage.classList.toggle('v',f!=='shorts');
      T.$('fmt').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.f===f));applySafe();fit();fmtCbs.forEach(cb=>cb(f));saveBase();};
    T.$('fmt').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(!T.busy)T.setFormat(b.dataset.f);});
    applyBg();
    window.muLoop(T.bg,{canvas:true,tile:()=>Math.max(80,Math.round((T.stage.clientWidth||400)*(T.fmt==='shorts'?.34:.17))),sec:8,
      active:()=>T.active&&T.$('bgSel').value!=='dark'&&!window.HBW_NOBG,still:()=>T.$('bgSel').value==='still'});

    /* Bühnengröße */
    const rsCbs=[];T.onResize=cb=>rsCbs.push(cb);
    function fit(){
      if(!T.active)return;
      const vw=T.root.clientWidth-24-32,vh=T.root.clientHeight-76-32,portrait=vw<vh*0.9;
      T.root.classList.toggle('portrait',portrait);
      let w,h;
      if(T.fmt==='shorts'){h=portrait?Math.min(vh*0.64,vw*16/9):Math.min(vh,vw*0.6*16/9);w=h*9/16;}
      else{w=portrait?Math.min(vw,vh*0.5*16/9):Math.min(vw*0.66,vh*16/9);h=w*9/16;}
      T.stage.style.width=Math.round(w)+'px';T.stage.style.height=Math.round(h)+'px';
      rsCbs.forEach(cb=>cb());
    }
    T.fit=fit;addEventListener('resize',fit);

    /* Ablauf: Weiter / Zurück / Automatisch */
    T.flow=function(steps){   // steps: {count(), label(i), run(i), reset(), pause(i)}
      T.steps=steps;
      const sec=T.load({}).autoSec||o.autoSec||2.5;
      T.group('Ablauf',`<div class="bar"><button class="pri big" id="${key}-next">Weiter ▶</button><button id="${key}-reset">⟲ Zurück auf Anfang</button></div>
        <div class="bar"><button id="${key}-auto">▶ Automatisch abspielen</button><label>Pause nach jedem Schritt <input type="number" id="${key}-autoSec" min="0" max="20" step="0.1" value="${sec}"> s</label></div>
        <div class="bar" id="${key}-durBar" hidden><label>Zieldauer <input type="number" id="${key}-target" min="0" max="600" step="1" placeholder="aus" style="width:70px"> s</label><span id="${key}-durInfo" style="font-size:13px;color:#cfd3dc"></span></div>
        <p class="hint" id="${key}-durHint" hidden>Mit Zieldauer stellt das Tool die Pause selbst so ein, dass das Short genau so lang wird (gemessen ab dem weißen Blitz). Feld leer lassen = Pause von Hand.</p>
        <p class="hint" id="${key}-stepInfo"></p><p class="hint">Tastatur: Pfeil rechts = Weiter. Automatisch abspielen: vorher die Bildschirmaufnahme starten – es gibt ein 3-2-1 und einen kurzen weißen Blitz als Startmarke für CapCut.</p>`);
      {const sec2=T.$('next').closest('.grp');T.ctrl.insertBefore(sec2,T.ctrl.children[1]||null);}   // Ablauf direkt unter die Überschrift
      T.$('next').onclick=()=>T.next();T.$('reset').onclick=()=>T.reset();
      T.$('auto').onclick=()=>T.autoOn?(T.autoStop=true):T.autoPlay();
      T.$('autoSec').onchange=()=>{const c=T.load({});c.autoSec=+T.$('autoSec').value||0;T.save(c);T.updDur();};
      {const c=T.load({});if(c.target)T.$('target').value=c.target;}
      T.$('target').oninput=()=>{const c=T.load({});c.target=+T.$('target').value||0;T.save(c);T.updDur();};
      T.updFlow();
    };
    /* Gesamtdauer bei „Automatisch abspielen“ schätzen (ab dem weißen Blitz) – und auf Wunsch die Pause so setzen, dass die Zieldauer passt */
    T.updDur=function(){
      const bar=T.$('durBar');if(!bar||!T.steps||!T.steps.estimate)return;bar.hidden=false;T.$('durHint').hidden=false;
      const n=T.steps.count(),out=T.$('durInfo');if(!n){out.textContent='';return;}
      let sum=120;for(let i=0;i<n;i++)sum+=T.steps.estimate(i)||0;
      const tg=+T.$('target').value||0,inp=T.$('autoSec'),fmt=x=>(Math.round(x*10)/10).toLocaleString('de-DE');
      const last=T.lastRun?` · letzter Durchlauf: ${fmt(T.lastRun/1000)} s`:'';
      if(tg>0){const p=(tg*1000-sum)/Math.max(1,n-1)/1000;inp.disabled=true;
        if(p<0.2){const min=(sum+0.2*1000*(n-1))/1000;inp.value=0.2;out.innerHTML=`<b style="color:#ff8a65">Zu kurz:</b> mindestens ca. ${fmt(min)} s nötig (bei 0,2 s Pause). Kürzerer Übergang oder weniger Stationen helfen.${last}`;}
        else{inp.value=Math.round(p*10)/10;out.innerHTML=`Pause wird ${fmt(p)} s → Gesamt ca. <b>${fmt(tg)} s</b> · ${n} Schritte${last}`;}
        const c=T.load({});c.autoSec=+inp.value;T.save(c);}
      else{inp.disabled=false;const tot=(sum+(+inp.value||0)*1000*(n-1))/1000;out.innerHTML=`Gesamtdauer ca. <b>${fmt(tot)} s</b> · ${n} Schritte${tot>60?' <span style="color:#ff8a65">– über 60 s</span>':''}${last}`;}
    };
    T.updFlow=function(){
      if(!T.steps)return;const n=T.steps.count();if(!T.busy&&!T.autoOn)T.updDur();
      T.$('next').disabled=T.busy||T.stepIdx>=n-1||n===0;T.$('reset').disabled=T.busy&&!T.autoOn;
      T.$('auto').textContent=T.autoOn?'■ Stopp':'▶ Automatisch abspielen';T.$('auto').disabled=n===0;
      const i=T.stepIdx;
      T.$('stepInfo').textContent=n===0?'Noch nichts zum Abspielen.':(i<0?`Bereit – ${n} Schritte. Als Nächstes: ${T.steps.label(0)}`:
        (i>=n-1?`Fertig (${n}/${n}).`:`Schritt ${i+1}/${n} – als Nächstes: ${T.steps.label(i+1)}`));
    };
    T.next=async function(){
      if(T.busy||!T.steps)return false;const n=T.steps.count();if(T.stepIdx>=n-1)return false;
      T.busy=true;T.stepIdx++;T.updFlow();
      try{await T.steps.run(T.stepIdx);}catch(e){console.error(e);T.status('Fehler: '+e.message);}
      T.busy=false;T.updFlow();return true;
    };
    T.reset=async function(){
      if(T.autoOn){T.autoStop=true;return;}
      if(T.busy)return;T.busy=true;T.stepIdx=-1;T.updFlow();
      try{await T.steps.reset();}catch(e){console.error(e);}
      T.busy=false;T.updFlow();
    };
    T.flash=()=>{const f=view.querySelector('.hbw-flash');f.classList.remove('go');void f.offsetWidth;f.classList.add('go');};
    T.countdown=async function(){const o2=document.createElement('div');o2.className='hbw-t';
      o2.style.cssText='position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:30cqmin;z-index:45;pointer-events:none';
      T.stage.appendChild(o2);for(const n of['3','2','1']){if(T.autoStop)break;o2.textContent=n;await HBW.sleep(800);}o2.remove();};
    T.autoPlay=async function(){
      if(T.busy||T.autoOn)return;T.autoOn=true;T.autoStop=false;T.updFlow();
      await T.reset2();
      await T.countdown();
      if(!T.autoStop){T.flash();await HBW.sleep(120);}const tRun=performance.now();
      while(!T.autoStop&&T.stepIdx<T.steps.count()-1){
        await T.next();if(T.autoStop||T.stepIdx>=T.steps.count()-1)break;
        const p=T.steps.pause?T.steps.pause(T.stepIdx):null;
        const ms=(p!=null?p:(+T.$('autoSec').value||0))*1000;const t0=performance.now();
        while(!T.autoStop&&performance.now()-t0<ms)await HBW.sleep(30);
      }
      if(!T.autoStop)T.lastRun=performance.now()-tRun+120;
      T.autoOn=false;T.autoStop=false;T.updFlow();
    };
    T.reset2=async()=>{while(T.busy)await HBW.sleep(20);T.busy=true;T.stepIdx=-1;try{await T.steps.reset();}catch(e){}T.busy=false;T.updFlow();};
    addEventListener('keydown',e=>{if(!T.active)return;const a=document.activeElement;if(a&&/INPUT|SELECT|TEXTAREA/.test(a.tagName))return;
      if(e.key==='ArrowRight'){e.preventDefault();if(!T.autoOn)T.next();}});

    /* Werkstatt-Knopf + Ansicht */
    const wb=document.createElement('button');wb.className='wsBtn';wb.innerHTML=`${o.icon||'🔧'} ${HBW.esc(o.title)} <i>in Arbeit</i>`;
    wb.onclick=()=>showMainAppView(key);if(!o.menu){wsList.appendChild(wb);wsBox.hidden=false;}
    window.HBW_VIEWS[key]=view.id;
    const actCbs=[];T.onActive=cb=>actCbs.push(cb);
    window.HBW_ACT[key]=on=>{if(T.active===on)return;T.active=on;if(on){T.setFormat(T.fmt);}actCbs.forEach(cb=>cb(on));};
    T.stage.classList.add(T.fmt==='shorts'?'s':'v');
    return T;
  };

  /* Ringfarben */
  HBW.RC=['#e53935','#fb8c00','#fdd835','#43a047'];
  HBW.TYPES={normal:['Normal','#A8A77A'],fire:['Feuer','#EE8130'],water:['Wasser','#6390F0'],electric:['Elektro','#F7D02C'],grass:['Pflanze','#7AC74C'],ice:['Eis','#96D9D6'],
    fighting:['Kampf','#C22E28'],poison:['Gift','#A33EA1'],ground:['Boden','#E2BF65'],flying:['Flug','#A98FF3'],psychic:['Psycho','#F95587'],bug:['Käfer','#A6B91A'],
    rock:['Gestein','#B6A136'],ghost:['Geist','#735797'],dragon:['Drache','#6F35FC'],dark:['Unlicht','#705746'],steel:['Stahl','#B7B7CE'],fairy:['Fee','#D685AD']};
})();
