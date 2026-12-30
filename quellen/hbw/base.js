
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

  /* ---------- Ton-Wächter (v544, für ALLE Tools inkl. Ringe/Auslese) ----------
     iOS unterbricht WebAudio bei Sperrbildschirm, App im Hintergrund, Ruckler, Kontrollzentrum … Danach bleibt ein
     AudioContext oft „interrupted“/„suspended“ oder läuft scheinbar, aber stumm – bisher half nur ein Neustart der App.
     Jeder neue AudioContext wird hier gemerkt. Bei jedem Tippen wird fortgesetzt; klappt das nicht (Uhr steht nach 0,6 s still)
     oder war die App im Hintergrund, wird er als __dead markiert und geschlossen – die Tools legen dann beim nächsten Ton
     einen frischen an (Abfrage `!ctx||ctx.__dead`). */
  {const O=window.AudioContext||window.webkitAudioContext;
   if(O&&!O.__hbw){const REG=new Set();
    const X=class extends O{constructor(...a){super(...a);REG.add(this);}};X.__hbw=1;
    window.AudioContext=X;if(window.webkitAudioContext)window.webkitAudioContext=X;
    const kill=c=>{c.__dead=1;REG.delete(c);try{c.close();}catch(e){}};
    const sess=()=>{try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback';}catch(e){}};
    const wake=()=>{sess();for(const c of REG){if(c.state==='closed'){REG.delete(c);continue;}
      if(c.state!=='running'){try{c.resume();}catch(e){}
        try{const s=c.createBufferSource();s.buffer=c.createBuffer(1,1,22050);s.connect(c.destination);s.start(0);}catch(e){}
        const t0=c.currentTime;setTimeout(()=>{if(!c.__dead&&(c.state!=='running'||c.currentTime<=t0))kill(c);},1000);}}};
    ['pointerdown','touchend','keydown'].forEach(ev=>document.addEventListener(ev,wake,{capture:true,passive:true}));
    let hid=0;
    document.addEventListener('visibilitychange',()=>{if(document.hidden){hid=performance.now();return;}
      if(hid&&performance.now()-hid>800)for(const c of[...REG])kill(c);hid=0;});   // nach Hintergrund/Sperre: frisch anlegen statt hoffen
    addEventListener('pageshow',e=>{if(e.persisted)for(const c of[...REG])kill(c);});
    HBW.audioCount=()=>REG.size;}}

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
        <div class="hbw-safe" hidden><div style="left:0;right:0;top:0;height:13%">Kopfzeile</div><div style="left:0;right:0;bottom:0;height:18%">Titel / Beschreibung</div><div style="right:0;top:42%;bottom:18%;width:17%">Buttons</div><div style="left:0;top:13%;bottom:18%;width:8%;background:rgba(0,0,0,.25)"></div><div style="right:0;top:13%;height:29%;width:8%;background:rgba(0,0,0,.25)"></div></div>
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
    // Werte, die das Grundgerüst selbst unter hbw-<key> speichert – Tools dürfen sie beim Speichern nicht mit alten Kopien überschreiben
    const BASEK=['fmt','bg','safe','autoSec','clips','target','fold'];
    // opt (v627): Schalter, die das Tool beim Ausschalten löscht – fehlen sie in S, auch im Speicher entfernen (vorher waren sie nach dem Neustart wieder an).
    // Bewusst nur diese Liste, nie alles Fehlende: Presets dürfen dadurch nicht verloren gehen.
    T.saveOwn=(S,opt)=>{const c=T.load({});for(const k in S)if(!BASEK.includes(k))c[k]=S[k];if(opt)opt.forEach(k=>{if(!(k in S))delete c[k];});T.save(c);};
    /* Gruppen in der Bedienung */
    // Gruppen lassen sich einklappen (Überschrift antippen); welche zu sind, merkt sich das Tool unter „fold“ (v540)
    const foldGet=()=>{const f=T.load({}).fold;return Array.isArray(f)?f:null;};
    T.group=(title,html)=>{const s=document.createElement('section');s.className='grp';s.innerHTML=(title?`<h2 class="fh">${title}</h2>`:'')+html;T.ctrl.appendChild(s);
      if(title){s.dataset.t=title.replace(/<[^>]*>/g,'').trim();const f=foldGet();if(f&&f.includes(s.dataset.t))s.classList.add('fold');
        s.querySelector('h2').onclick=()=>{s.classList.toggle('fold');const c=T.load({});c.fold=[...T.ctrl.querySelectorAll('.grp.fold')].map(g=>g.dataset.t);T.save(c);};}
      return s;};
    T.unfold=el=>{const g=el&&el.closest('.grp');if(g&&g.classList.contains('fold')){g.classList.remove('fold');const c=T.load({});c.fold=[...T.ctrl.querySelectorAll('.grp.fold')].map(x=>x.dataset.t);T.save(c);}};
    // Reihenfolge der Gruppen (Titel ohne Emoji-Prüfung: Teiltreffer genügt); def = beim ersten Mal eingeklappt
    T.order=(titles,def)=>{const head=T.ctrl.querySelector('.grp:not([data-t])'),G=[...T.ctrl.querySelectorAll('.grp[data-t]')];
      const at=t=>{const i=titles.findIndex(x=>t.includes(x));return i<0?99:i;};
      G.sort((a,b)=>at(a.dataset.t)-at(b.dataset.t)).forEach(g=>T.ctrl.appendChild(g));if(head)T.ctrl.insertBefore(head,T.ctrl.firstChild);
      if(def&&!foldGet())G.forEach(g=>{if(def.some(x=>g.dataset.t.includes(x)))g.classList.add('fold');});};
    T.group('',`<div class="bar"><b style="font:900 19px system-ui;color:#fff">${HBW.esc(o.title)}</b>${o.menu?"":"<span class=\"wsTag\">WERKSTATT</span>"}</div><p class="hint">${o.desc||''}</p><p class="status" id="${key}-status"></p>`);
    T.status=t=>{const s=T.$('status');if(s)s.textContent=t||'';};

    /* Format + Hintergrund */
    const base=T.load({fmt:o.fmt||'shorts',bg:'loop',safe:false});if(!['loop','still','dark','light','lightStill'].includes(base.bg))base.bg='loop';   // früher konnte hier die Custom-Shiny-Musik landen
    T.fmt=base.fmt;
    const fg=T.group('Bühne',`<div class="bar"><span class="seg" id="${key}-fmt"><button data-f="shorts">Shorts 9:16</button><button data-f="video">Video 16:9</button></span>
      <label>Hintergrund <select id="${key}-bgSel"><option value="loop">Muster bewegt</option><option value="still">Muster still</option><option value="dark">Dunkel ohne Muster</option><option value="light">Hell bewegt</option><option value="lightStill">Hell still</option></select></label>
      <label><input type="checkbox" id="${key}-safe"> Shorts-Sicherheitszonen</label></div>`);
    const saveBase=()=>{const cur=T.load({});cur.fmt=T.fmt;cur.bg=T.$('bgSel').value;cur.safe=T.$('safe').checked;T.save(cur);};
    T.$('bgSel').value=base.bg;T.$('safe').checked=!!base.safe;
    T.light=()=>/^light/.test(T.$('bgSel').value);   // helles Muster: Bühne bekommt .hbw-light, Tools können Texte dunkel setzen
    const applyBg=()=>{T.bgHost.style.display=T.$('bgSel').value==='dark'?'none':'';T.stage.classList.toggle('hbw-light',T.light());};
    T.$('bgSel').onchange=()=>{applyBg();saveBase();};
    T.$('safe').onchange=()=>{applySafe();saveBase();};
    function applySafe(){view.querySelector('.hbw-safe').hidden=!(T.$('safe').checked&&T.fmt==='shorts');}
    const fmtCbs=[];T.onFormat=cb=>fmtCbs.push(cb);
    T.setFormat=f=>{T.fmt=f;T.stage.classList.toggle('s',f==='shorts');T.stage.classList.toggle('v',f!=='shorts');
      T.$('fmt').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.f===f));applySafe();fit();fmtCbs.forEach(cb=>cb(f));saveBase();};
    T.$('fmt').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(!T.busy)T.setFormat(b.dataset.f);});
    applyBg();
    window.muLoop(T.bg,{canvas:true,tile:()=>Math.max(80,Math.round((T.stage.clientWidth||400)*(T.fmt==='shorts'?.34:.17))),sec:8,
      active:()=>T.active&&T.$('bgSel').value!=='dark'&&!window.HBW_NOBG,still:()=>/still$|Still$/.test(T.$('bgSel').value),light:T.light});

    /* Bühnengröße */
    const rsCbs=[];T.onResize=cb=>rsCbs.push(cb);
    let saEl=null;function safeTop(){if(!saEl){saEl=document.createElement('div');saEl.style.cssText='position:fixed;top:0;left:0;width:0;visibility:hidden;pointer-events:none;height:env(safe-area-inset-top,0px)';document.body.appendChild(saEl);}return saEl.offsetHeight||0;}
    function fit(){
      if(!T.active)return;
      if(T.fix){T.stage.style.width=T.fix[0]+'px';T.stage.style.height=T.fix[1]+'px';rsCbs.forEach(cb=>cb());return;}   // Video-Export: feste Bühnengröße
      if(T.big){
        // v590 (Nutzer: ■/✕ rechts lagen am iPhone hochkant auf der Bühne): Knöpfe entweder rechts neben (Platz beidseits, Bühne mittig)
        // oder als Reihe oben über der Bühne (unter der Dynamic Island) – je nachdem, wo die Bühne größer wird. Sie liegen nie auf der Bühne.
        const sa=safeTop(),ar=T.fmt==='shorts'?9/16:16/9,iw=innerWidth,ih=innerHeight;
        const side=Math.min(iw-2*80,(ih-24)*ar),top=Math.min(iw-24,(ih-sa-78-12)*ar),up=top>side;
        view.classList.toggle('hbw-flTop',up);T.root.style.paddingTop=up?(sa+74)+'px':'';
        const w=up?top:side,h=w/ar;
        T.stage.style.width=Math.round(w)+'px';T.stage.style.height=Math.round(h)+'px';rsCbs.forEach(cb=>cb());return;}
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
        <p class="hint" id="${key}-durHint" hidden>Pause passt sich an, damit das Short so lang wird (ab Blitz). Leer = Pause von Hand.</p>
        <p class="hint" id="${key}-stepInfo"></p><p class="hint">Erst Bildschirmaufnahme starten – 3-2-1, dann weißer Blitz als Startmarke.</p>`);
      const sec2=T.$('next').closest('.grp');T.ctrl.insertBefore(sec2,T.ctrl.children[1]||null);   // Ablauf direkt unter die Überschrift
      T.$('next').onclick=()=>T.next();T.$('reset').onclick=()=>T.reset();
      T.$('auto').onclick=()=>T.autoOn?(T.autoStop=true):T.autoPlay();
      T.$('autoSec').onchange=()=>{const c=T.load({});c.autoSec=+T.$('autoSec').value||0;T.save(c);T.updDur();};
      {const c=T.load({});if(c.target)T.$('target').value=c.target;}
      T.$('target').oninput=()=>{const c=T.load({});c.target=+T.$('target').value||0;T.save(c);T.updDur();};
      T.updFlow();
      if(o.clip)clipSetup(sec2);
    };
    /* Gesamtdauer bei „Automatisch abspielen“ schätzen (ab dem weißen Blitz) – und auf Wunsch die Pause so setzen, dass die Zieldauer passt */
    T.updDur=function(){
      const bar=T.$('durBar');if(!bar||!T.steps||!T.steps.estimate)return;bar.hidden=false;T.$('durHint').hidden=false;
      const n=T.steps.count(),out=T.$('durInfo');if(!n){out.textContent='';return;}
      const tg=+T.$('target').value||0,inp=T.$('autoSec'),fmt=x=>(Math.round(x*10)/10).toLocaleString('de-DE');
      const est=()=>{let s=120;for(let i=0;i<n;i++)s+=T.steps.estimate(i)||0;return s;};let sum=est();
      // Schätzung kann von der Pause abhängen (Custom-Shiny: Wischer zählt in die Pause) → bei Zieldauer ein paar Runden angleichen
      if(tg>0)for(let k=0;k<4;k++){const q=Math.max(0.2,Math.round((tg*1000-sum)/Math.max(1,n-1)/100)/10);if(+inp.value===q)break;inp.value=q;sum=est();}
      const last=T.lastRun?` · letzter Durchlauf: ${fmt(T.lastRun/1000)} s`:'';
      if(tg>0){const p=(tg*1000-sum)/Math.max(1,n-1)/1000;inp.disabled=true;
        if(p<0.2){const min=(sum+0.2*1000*(n-1))/1000;inp.value=0.2;out.innerHTML=`<b style="color:#ff8a65">Zu kurz:</b> mindestens ca. ${fmt(min)} s nötig (bei 0,2 s Pause). Kürzerer Übergang oder weniger Stationen helfen.${last}`;}
        else{inp.value=Math.round(p*10)/10;out.innerHTML=`Pause wird ${fmt(p)} s → Gesamt ca. <b>${fmt(tg)} s</b> · ${n} Schritte${last}`;}
        const c=T.load({});c.autoSec=+inp.value;T.save(c);}
      else{inp.disabled=false;const tot=(sum+(+inp.value||0)*1000*(n-1))/1000;out.innerHTML=`Gesamtdauer ca. <b>${fmt(tot)} s</b> · ${n} Schritte${tot>60?' <span style="color:#ff8a65">– über 60 s</span>':''}${last}`;}
    };
    T.updFlow=function(){
      if(!T.steps)return;const n=T.steps.count();if(!T.busy&&!T.autoOn)T.updDur();
      T.$('next').disabled=T.busy||T.stepIdx>=n-1||n===0;T.$('reset').disabled=T.busy&&!T.autoOn&&!(T.clipBusy&&T.clipBusy());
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
      if(T.clipStop&&T.clipStop()){await T.reset2();return;}   // läuft der Clip: anhalten, an den Anfang, Bühne zurück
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

    /* ---------- Großansicht für die Bildschirmaufnahme ---------- */
    const fl=document.createElement('div');fl.className='hbw-float';view.appendChild(fl);
    T.setBig=on=>{T.big=!!on;view.classList.toggle('hbw-big',T.big);if(!T.big){T.stage.style.width=T.stage.style.height='';T.root.style.paddingTop='';view.classList.remove('hbw-flTop');}fit();};

    /* ---------- Clip: eigener Einstieg vor der Kamera + Voiceover aus demselben Video ----------
       Das Video liegt über der Bühne. Ab „Wechsel“ wird es unsichtbar, sein Ton läuft weiter;
       die Schritte des Ablaufs starten zu den getippten Zeiten. Optional am Ende zurück zur Kamera. */
    function clipSetup(after){
      const vid=document.createElement('video');vid.className='hbw-clip';vid.playsInline=true;vid.setAttribute('playsinline','');vid.preload='auto';vid.hidden=true;
      const BG=!!o.clipBg;   // v579: Clip liegt die ganze Zeit UNTER den Einblendungen (Szenario-Team); „Wechsel“ = Einblendungen starten
      if(BG){vid.classList.add('bgc');T.stage.classList.add('hbw-clipbg');T.stage.insertBefore(vid,T.layer);}
      else T.stage.insertBefore(vid,view.querySelector('.hbw-flash'));
      const g=T.group(BG?'🎬 Kamera-Clip':'🎬 Einstieg & Voiceover (Clip)',`
        <div class="bar"><button class="pri" id="${key}-cLoad">🎞 Clip laden</button><input type="file" id="${key}-cFile" accept="video/*" hidden><button id="${key}-cDel" hidden>✕ Clip entfernen</button></div>
        <p class="hint" id="${key}-cInfo">${BG?'Du bist die ganze Zeit im Bild, die Einblendungen liegen darüber.':'Dein Einstieg vor der Kamera – danach Bühne, dein Ton läuft weiter.'}</p>
        <div id="${key}-cBox" hidden>
          <div class="bar"><button class="pri big" id="${key}-cTap">👆 Zeiten mittippen</button><button id="${key}-cPlay">▶ Probe</button><button id="${key}-cRec">⏺ Für Aufnahme (Vollbild)</button><span class="hbw-clock" id="${key}-cTime"></span></div>
          <p class="hint" id="${key}-cTapHint" hidden></p>
          <div class="bar"${BG?' hidden':''}>Wechsel zur Bühne: <span class="seg" id="${key}-cFx"><button data-x="cut">Schnitt</button><button data-x="flash">Blitz</button><button data-x="fade">Blende</button><button data-x="mon" hidden>🔥 Pokémon</button></span></div>
          <div id="${key}-cList"></div>
          <p class="hint">${BG?'Je Tipp ein Schritt ('+(typeof o.clipPre==='string'?o.clipPre:o.clipPre?'die Pokémon stehen schon ab Sekunde 0 da, der 1. Tipp lässt das Gitter fallen':'der 1. bringt die Karte')+'), danach optional alles ausblenden.':'1. Tipp = Bühne, dann je Tipp ein Schritt,'} ${BG?'':'danach optional zurück zur Kamera.'} Knopf oder Bühne antippen. Vertippt? ✕ Abbrechen – die alten Zeiten bleiben. Zeiten werden pro Clip gespeichert.</p>
        </div>`);
      after.after(g);
      const $c=id=>T.$('c'+id);
      const st=T.load({});const C=st.clips||{};let name='',D=null,P=null,D0=null,FILE=null;
      const n=()=>T.steps?T.steps.count():0;
      const fmt=s=>{if(s==null)return'–';const m=Math.floor(s/60);return m+':'+(s-m*60).toFixed(1).padStart(4,'0').replace('.',',');};
      const store=()=>{if(!name||!D)return;delete C[name];C[name]=D;const k=Object.keys(C);while(k.length>15)delete C[k.shift()];const c=T.load({});c.clips=C;T.save(c);};
      // „Pokémon“-Wechsel: das Video bleibt sichtbar, bis das Tool sein Pokémon groß hereinfliegen lässt und es in dem Moment, in dem es alles
      // abdeckt, mit T.clipHide() ausblendet (Custom-Shiny: erste Station). Kommt das nicht (Tool lädt noch …), nach 4 s einfacher Schnitt.
      let monAt=0;const clk=()=>P&&P.sim?P.now:performance.now();   // P.sim: Video-Export mit künstlicher Uhr
      const camIs=()=>BG?T.layer.classList.contains('hbw-hide'):!vid.classList.contains('off');
      const camFree=()=>{if(BG)T.layer.classList.remove('hbw-hide');};   // ohne laufenden Clip: Einblendungen sichtbar (Bearbeiten)
      function setCam(on){
        if(BG){if(on&&o.clipPre&&!(D&&D.out!=null&&(P&&P.sim?P.ct:vid.currentTime)>=D.out)&&!(P&&P.mode==='tap'&&P.k>n()))on=false;   // clipPre (Angeklagt): Einblendungen stehen schon ab Sekunde 0 da, nur „Alles ausblenden“ versteckt sie
          T.layer.classList.toggle('hbw-hide',!!on);return;}
        const fx=(D&&D.fx)||'cut';vid.classList.toggle('fade',fx==='fade');
        if(!on&&fx==='mon'&&T.clipMonOK&&!vid.classList.contains('off')){if(!monAt){monAt=clk()||1;const me=monAt;if(!(P&&P.sim))setTimeout(()=>{if(monAt===me)vid.classList.add('off');},4000);}if(clk()-monAt<4000)return;}
        if(on)monAt=0;
        if(!on&&fx==='flash'&&!vid.classList.contains('off'))T.flash();
        vid.classList.toggle('off',!on);}
      // v626 „Im Bild bleiben“ (Custom-Shiny): Klasse .off heißt dann „unter der Bühnen-Ebene“ statt unsichtbar (base.css). Am Clipende bleibt das letzte
      // Bild als Standbild liegen, denn fresh() lädt den Clip neu und zeigte sonst unter dem Überblick wieder den Anfang.
      T.clipUnder=on=>{T.stage.classList.toggle('hbw-under',!!on);if(!on)still(false);};
      let stillC=null;function still(on){if(stillC){stillC.width=stillC.height=1;stillC.remove();stillC=null;}
        if(!on||!T.stage.classList.contains('hbw-under')||!vid.classList.contains('off')||!vid.videoWidth)return;
        const W=T.stage.clientWidth,H=T.stage.clientHeight,d=Math.min(devicePixelRatio||1,2),c=document.createElement('canvas');c.className='hbw-still';c.width=Math.round(W*d);c.height=Math.round(H*d);
        const k=Math.max(c.width/vid.videoWidth,c.height/vid.videoHeight),w=vid.videoWidth*k,h=vid.videoHeight*k;
        try{c.getContext('2d').drawImage(vid,(c.width-w)/2,(c.height-h)/2,w,h);}catch(e){return;}vid.after(c);stillC=c;}
      T.clipPeek=on=>{if(P||T.big||!vid.getAttribute('src'))return;still(false);if(on)vid.classList.add('off');vid.hidden=!on;};   // ohne laufenden Clip: Standbild unter der Bühne (Einstellen, Weiter von Hand)
      T.clipMon=()=>!!(P&&D&&D.fx==='mon'&&T.clipMonOK&&monAt&&!vid.classList.contains('off'));
      T.clipHide=()=>{vid.classList.add('off');};
      T.clipSw=()=>(D&&D.sw)||(D0&&D0.sw)||null;   // v599: Zeit des Wechsels (beim Mittippen die alte), für Einblendungen vor dem Wechsel
      T.clipMonSel=()=>!!(vid.src&&D&&D.fx==='mon'&&T.clipMonOK);   // für die Dauer-Schätzung der Tools
      function info(){
        const has=!!vid.src;$c('Box').hidden=!has;$c('Del').hidden=!has;
        if(has)$c('Info').textContent='Clip: '+name+(vid.duration?' · '+fmt(vid.duration):'');
        if(D)$c('Fx').querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b.dataset.x===(D.fx||'cut'));if(b.dataset.x==='mon')b.hidden=!T.clipMonOK;});
        $c('Tap').textContent=P&&P.mode==='tap'?tapLabel():'👆 Zeiten mittippen';
        $c('Play').textContent=P?(P.mode==='tap'?(P.k>n()?'■ Fertig':'✕ Abbrechen'):'■ Stopp'):'▶ Probe';
        fl.innerHTML=P?'<button data-f="stop">■</button><button data-f="x">✕</button>':'<button data-f="play">▶</button><button data-f="x">✕</button>';
        fl.querySelectorAll('button').forEach(b=>b.onclick=()=>{const f=b.dataset.f;if(f==='play')start('play');else if(f==='stop')$c('Play').onclick();else{if(P)T.clipStop();still(false);T.setBig(false);vid.hidden=true;camFree();}});
      }
      function tapLabel(){const k=P.k,N=n();
        if(k===0&&BG)return'👆 JETZT: '+(T.steps.label(0)||'Start');
        if(k===0)return D&&D.fx==='mon'&&T.clipMonOK?'👆 JETZT: Pokémon fliegt rein':'👆 JETZT: Wechsel zur Bühne';if(k<=N)return'👆 JETZT: '+(T.steps.label(k-1)||('Schritt '+k));
        if(k===N+1)return BG?'👆 Alles ausblenden (oder ■ Fertig)':'👆 Zurück zur Kamera (oder ■ Fertig)';return'■ Fertig';}
      function list(){
        const L=$c('List');if(!D){L.innerHTML='';return;}const N=n();
        const row=(lab,k,v,rm)=>`<div class="hbw-crow"><span>${lab}</span><b class="hbw-clock">${fmt(v)}</b>${v==null?'':[-.5,-.1,.1,.5].map(d=>`<button data-k="${k}" data-d="${d}">${d>0?'+':'−'}${String(Math.abs(d)).replace('.',',')}</button>`).join('')}${rm&&v!=null?`<button data-k="${k}" data-rm="1">✕</button>`:''}${v==null&&typeof k==='number'&&vid.duration?`<button data-k="${k}" data-end="1">⤓ Clipende</button>`:''}</div>`;
        let h=BG?'':row('Wechsel zur Bühne','sw',D.sw);
        for(let i=0;i<N;i++){if(BG&&i===0){h+=row('1. '+HBW.esc(T.steps.label(0)||''),'sw',D.sw);continue;}h+=row((i+1)+'. '+HBW.esc(T.steps.label(i)||''),i,D.ts[i]);
          const est=T.steps.estimate?T.steps.estimate(i)/1000:0,nx=i+1<N?D.ts[i+1]:null;
          if(est&&D.ts[i]!=null&&nx!=null&&nx-D.ts[i]<est-.05)h+=`<p class="hint" style="color:#ffd08a;margin:0 0 4px">⚠ Schritt ${i+1} dauert ca. ${HBW.num(est)} s – Schritt ${i+2} startet deshalb später als getippt.</p>`;}
        h+=row(BG?'Alles ausblenden':'Zurück zur Kamera','out',D.out,true);
        const miss=[...Array(N).keys()].filter(i=>D.ts[i]==null).length;
        if(miss&&D.sw!=null)h+=`<p class="hint" style="color:#ffd08a">${miss} Schritt(e) noch ohne Zeit – die laufen dann nicht. Neu mittippen oder „⤓ Clipende“.</p>`;
        L.innerHTML=h;
        L.querySelectorAll('button[data-d]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,d=+b.dataset.d;
          const get=()=>k==='sw'?D.sw:k==='out'?D.out:D.ts[+k],set=v=>{v=Math.max(0,Math.round(v*10)/10);if(k==='sw'){D.sw=v;if(BG)D.ts[0]=v;}else if(k==='out')D.out=v;else D.ts[+k]=v;};
          set(get()+d);store();list();});
        L.querySelectorAll('button[data-end]').forEach(b=>b.onclick=()=>{D.ts[+b.dataset.k]=+vid.duration.toFixed(2);store();list();});   // v589: Schritt genau aufs Clipende (z. B. Überblick)
        L.querySelectorAll('button[data-rm]').forEach(b=>b.onclick=()=>{D.out=null;store();list();});
      }
      function start(mode){
        if(!vid.src)return;if(T.autoOn)T.autoStop=true;stop(true,1);
        if(mode==='tap'){D0=JSON.parse(JSON.stringify(D));D={fx:D.fx||'cut',sw:null,out:null,ts:[]};list();}
        still(false);vid.hidden=false;monAt=0;setCam(true);vid.classList.remove('fade');vid.classList.remove('off');
        vid.pause();if(vid.ended||!(vid.currentTime<=0.1))try{vid.currentTime=0;}catch(e){}   // Rückfall – normal steht der Clip schon am Anfang (fresh)
        const pr=vid.play();if(pr&&pr.catch)pr.catch(()=>T.status('Der Clip ließ sich nicht abspielen.'));
        P={mode,ready:false,k:0,due:0,t0:performance.now()};const me=P;
        T.reset2().then(()=>{if(P===me)P.ready=true;});
        $c('TapHint').hidden=mode!=='tap';$c('TapHint').textContent='Mittippen läuft – tippe auf den Knopf oder direkt auf die Bühne.';
        if(mode==='tap')requestAnimationFrame(()=>$c('Tap').scrollIntoView({behavior:'smooth',block:'center'}));
        info();requestAnimationFrame(tick);
      }
      function stop(silent,keep){if(!P)return;const was=P.mode;P=null;vid.pause();if(!keep)fresh();$c('TapHint').hidden=true;if(!T.big){vid.hidden=true;camFree();}
        if(was==='tap'){D0=null;store();list();if(!silent)T.status('Zeiten gespeichert. Mit „▶ Probe“ ansehen.');}info();}
      function tap(){if(!P||P.mode!=='tap')return;const t=+vid.currentTime.toFixed(2),N=n();
        if(P.k===0){D.sw=t;if(BG||(D.fx==='mon'&&T.clipMonOK)){D.ts[0]=t;P.due=1;P.k++;}setCam(false);}   // Pokémon-Wechsel bzw. Clip unter den Einblendungen: 1. Tipp = zugleich 1. Schritt   // Pokémon-Wechsel = zugleich 1. Schritt (es landet in der ersten Station)
        else if(P.k<=N){D.ts[P.k-1]=t;P.due=P.k;}
        else if(P.k===N+1){D.out=t;setCam(true);}
        else{stop();return;}
        P.k++;info();}
      // Kamerabild und fällige Schritte zur Clip-Zeit t (Probe, Aufnahme und Video-Export)
      function drive(t){const N=n();
        if(P.mode!=='tap'&&D){const cam=D.sw==null||t<D.sw||(D.out!=null&&t>=D.out);if(cam!==camIs())setCam(cam);
          let i=0;while(i<N&&D.ts[i]!=null&&D.ts[i]<=t)i++;if((BG||(D.fx==='mon'&&T.clipMonOK))&&D.sw!=null&&t>=D.sw)i=Math.max(i,Math.min(1,N));P.due=i;}
        if(P.ready&&!T.busy&&T.stepIdx+1<P.due&&T.stepIdx+1<N)T.next();}
      /* v638 Video-Export: derselbe Takt wie die Probe, aber ohne laufendes Video – das Tool stellt die Clip-Zeit Bild für Bild weiter.
         at(t,ms): t = Clip-Zeit in s, ms = künstliche Uhr. Nach dem Clipende laufen wie bei der Probe alle Schritte mit Zeit noch durch (pend). */
      T.clipSim={ready:()=>!!(FILE&&D&&D.sw!=null&&n()),miss:()=>D?[...Array(n()).keys()].filter(i=>D.ts[i]==null&&!(i===0&&(BG||D.fx==='mon'&&T.clipMonOK))).length:0,fade:()=>!!D&&D.fx==='fade',
        start(){stop(true,1);still(false);P={mode:'sim',sim:1,ready:true,k:0,due:0,now:0,ct:0,t0:0};monAt=0;vid.classList.remove('fade','off');vid.hidden=false;setCam(true);},
        at(t,ms,end){if(!P)return;P.now=ms;P.ct=t;if(end&&D)t=Math.max(t,...D.ts.filter(x=>x!=null),0);drive(t);},
        pend:()=>!!P&&(T.busy||T.stepIdx+1<Math.min(P.due,n())),
        stop(){if(!P||!P.sim)return;P=null;monAt=0;vid.classList.remove('fade','off');if(!T.big)vid.hidden=true;camFree();}};
      function tick(){
        if(!P)return;const t=vid.currentTime,N=n();
        {const el=(performance.now()-P.t0)/1000;if(el<1.5&&P.k===0&&t>el+0.8){try{vid.currentTime=0;}catch(e){}if(el>0.6&&vid.currentTime>el+0.8){   // iOS ignoriert das Zurückspulen manchmal
          const tap=P.mode==='tap';cancel();T.status('⚠ Der Clip stand nicht am Anfang – ist jetzt neu geladen. Bitte nochmal '+(tap?'„Zeiten mittippen“':'„▶ Probe“')+' tippen.');return;}}}
        drive(t);
        const s=fmt(t)+' / '+fmt(vid.duration||0);if($c('Time').textContent!==s)$c('Time').textContent=s;
        if(vid.ended){
          // v589: Clip zu Ende, aber noch Schritte übrig (Nutzer: Überblick nach dem Clip). Beim Mittippen bekommt der nächste Schritt das Clipende;
          // Schritte mit Zeit ab dem Clipende laufen noch – der Takt wartet, bis sie durch sind, statt beim letzten Bild abzubrechen.
          if(P.mode==='tap'&&!P.endFix){P.endFix=1;if(P.k>=1&&P.k<=N&&D.ts[P.k-1]==null){D.ts[P.k-1]=+(vid.duration||t).toFixed(2);P.due=P.k;P.k++;}}
          if(P.mode!=='tap'&&D){let i=0;while(i<N&&D.ts[i]!=null)i++;P.due=Math.max(P.due,i);}
          if(!P.endAt)P.endAt=performance.now();
          if(performance.now()-P.endAt<60000&&(!P.ready||T.busy||T.stepIdx+1<Math.min(P.due,N))){requestAnimationFrame(tick);return;}
          const was=P.mode;P=null;if(T.big)still(true);fresh();if(!T.big){vid.hidden=true;camFree();}if(was==='tap'){D0=null;store();list();T.status('Zeiten gespeichert. Mit „▶ Probe“ ansehen.');}$c('TapHint').hidden=true;info();return;}
        requestAnimationFrame(tick);
      }
      $c('Load').onclick=()=>$c('File').click();
      $c('File').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;still(false);stop(true,1);FILE=f;
        if(vid.src)URL.revokeObjectURL(vid.src);vid.src=URL.createObjectURL(f);name=f.name;
        D=C[name]?JSON.parse(JSON.stringify(C[name])):{fx:T.clipMonOK?'mon':'cut',sw:null,out:null,ts:[]};   // v613: neuer Clip in Custom-Shiny startet mit „🔥 Pokémon“D.ts=D.ts||[];
        vid.hidden=true;setCam(true);camFree();vid.onloadedmetadata=()=>{if(!P)try{vid.currentTime=0.05;}catch(_){}info();list();};
        T.status(C[name]?'Clip geladen – gespeicherte Zeiten übernommen.':'Clip geladen. Jetzt „Zeiten mittippen“.');info();list();};
      $c('Del').onclick=()=>{still(false);stop(true,1);FILE=null;vid.pause();if(vid.src)URL.revokeObjectURL(vid.src);vid.removeAttribute('src');vid.load();vid.hidden=true;name='';D=null;
        $c('Info').textContent='Clip entfernt.';camFree();info();list();};
      $c('Tap').onclick=()=>{if(P&&P.mode==='tap')tap();else start('tap');};
      // v593 (Nutzer: nach Abbrechen lief der Clip beim erneuten Mittippen dort weiter, nach dem Ende startete er nicht – nur Entfernen + neu Laden half):
      // iOS ignoriert currentTime manchmal. Deshalb nach jedem Stopp/Abbruch/Ende den Clip neu laden wie beim Laden der Datei (frische Blob-Adresse) – dann steht er
      // beim nächsten Tipp sicher am Anfang. NICHT erst beim Start im Tipp: das ließ den Clip am iPhone gar nicht laufen (v592, Uhr blieb auf 0, fremdes Standbild).
      // v613 (Nutzer: nach Abbrechen lief der Clip am iPhone wieder nicht von vorn; nur „Entfernen + neu Laden“ half): genau das jetzt nachmachen –
      // Quelle ganz entfernen (removeAttribute + load), dann frische Blob-Adresse. Immer nach einem Lauf, ohne Prüfung der Uhr (die kann am iPhone lügen).
      function fresh(){if(!FILE||!vid.getAttribute('src'))return false;const old=vid.src;vid.pause();vid.removeAttribute('src');try{vid.load();}catch(e){}
        vid.src=URL.createObjectURL(FILE);URL.revokeObjectURL(old);return true;}
      function cancel(){still(false);if(!P)return;if(P.mode==='tap'&&D0){D=D0;D0=null;P.mode='x';}stop(true);setCam(true);if(!T.big)camFree();list();info();}
      T.clipStop=()=>{if(!P)return false;const tap=P.mode==='tap';cancel();T.status(tap?'Mittippen abgebrochen – die alten Zeiten bleiben.':'Clip gestoppt.');return true;};
      $c('Play').onclick=()=>{if(P&&P.mode==='tap'&&P.k>n())stop();else if(P)T.clipStop();else start('play');};   // alle Schritte getippt: speichern statt abbrechen
      $c('Rec').onclick=()=>{still(false);T.setBig(true);vid.hidden=false;setCam(true);try{vid.currentTime=0.05;}catch(e){}stop(true);info();
        T.status('');};
      $c('Fx').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(!D)return;D.fx=b.dataset.x;if(D.fx==='mon'&&D.sw!=null&&n())D.ts[0]=D.sw;store();info();list();});
      T.stage.addEventListener('pointerdown',e=>{if(P&&P.mode==='tap'){e.preventDefault();tap();}});
      T.onActive(on=>{if(!on){cancel();if(T.big)T.setBig(false);}});
      T.clipFile=()=>FILE;   // geladene Clip-Datei (Video-Export)
      T.clipBusy=()=>!!P;T.clipList=()=>{if(!P)list();};   // Tool ändert Schritt-Dauern → Warnungen neu
      info();
    }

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
