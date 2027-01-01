/* ===================== SZENARIO-TEAM (seit v579, seit v622 im Hauptmenü) =====================
   Short-Format „Welche Pokémon nimmst du mit …?“: ein Szenario mit festen Rollen (Feuer, Wasser, …),
   je Rolle ein Pokémon. Seit v580 als Fächer: je Rolle eine Karte (Rolle, Pokémon, Beleg), die von rechts unten
   in die Mitte schwingt und dann in den Stapel links unten wandert. Seit v581 ohne Kandidaten, eigene Symbole.
   Kamera-Clip liegt die ganze Zeit UNTER den Einblendungen (HBW.create clipBg).
   v588: Karten kommen verdeckt (Rückseite: Rollen-Symbol + Name) und drehen sich beim nächsten Tipp um; Überlebenschance (Zahl + Leiste)
   kommt mit der Szenario-Karte und steigt mit jedem Pokémon (Rot → Gelb → Grün), am Ende 100 % → „? %“. Stimmung je Szenario als Option.
   v653 (Nutzer nach dem ersten Dreh): Schriftzug „Pokémon Szenario-Team“ ab Sekunde 0 bis zum ersten Tipp; je Rolle drei Tipps (Karte → umdrehen → ablegen);
   kein Raster am Ende, das Video endet mit dem Umdrehen der letzten Karte (dabei schnellt die Überlebenschance hoch → „? %“). */
(function(){
  const {setTimeout,clearTimeout,performance}=window.HBWCK;   // echte Zeit, im Video-Export die künstliche Uhr (clock.js)
  // v653: andere Schritte → getippte Zeiten alter Clips passen nicht mehr. Einmalig weglegen (clips652), sonst liefe die Probe mit falschen Zeiten.
  try{const o=JSON.parse(localStorage.getItem('hbw-szenario')||'{}');if(!o.dv653){if(o.clips&&Object.keys(o.clips).length)o.clips652=o.clips;delete o.clips;o.dv653=1;localStorage.setItem('hbw-szenario',JSON.stringify(o));}}catch(e){}
  const T=HBW.create({key:'szenario',title:'Szenario-Team',icon:'🎒',menu:true,autoSec:1.6,clip:true,clipBg:true,clipPre:'der Schriftzug steht schon ab Sekunde 0 da und bleibt bis zum Ablegen der Szenario-Karte, der 1. bringt die Karte',
    desc:'Welche Pokémon nimmst du mit? Je Rolle eine Karte: erscheinen, umdrehen, ablegen. Nur Shorts.'});
  const E=HBW.esc;
  /* ---------- Vorlagen ---------- */
  const TPL={
    // v585: Insel-Team mit Pokédex-Belegen (Nutzer): Pokémon + Beleg stehen gleich in der Vorlage
    insel:{t:'Einsame Insel',ic:'i:insel',r:[['feuer','Feuer',126,'Erwärmt die Umgebung mit seinem Atem'],['wasser','Trinkwasser',788,'Macht schmutziges Wasser klar'],
      ['fisch','Nahrung',167,'Sein Faden wird zum Fischernetz'],['heiler','Heilung',113,'Seine Eier ersparen den Arzt'],
      ['schutz','Schutz',68,'Vier Arme – Angriff und Abwehr zugleich'],['licht','Licht & Signal',181,'Leuchtfeuer für Verschollene']]},
    // v655: Zombie-Team vom Nutzer gewählt, Belege gegen die deutschen Pokédex-Einträge geprüft
    zombie:{t:'Zombie-Apokalypse',ic:'i:zombie',r:[['wache','Wache',504,'Hält tagelang Wache – Futter in den Backen'],['spaeher','Späher',405,'Sieht durch Wände'],
      ['heiler','Heiler',444,'Seine Schuppen heilen Unheilbares'],['auto','Fahrzeug',967,'120 km/h – mit Mensch auf dem Rücken'],
      ['blitz','Strom',466,'Versorgt eine Großstadt ein ganzes Jahr'],['geschuetz','Schweres Geschütz',649,'Hat eine Kanone auf dem Rücken']]},
    // v657: Tsunami-Team vom Nutzer gewählt, Belege ebenso geprüft (keine Vorwarn-Rolle: das Szenario läuft schon)
    tsunami:{t:'Tsunami',ic:'i:welle',r:[['damm','Schutzdamm',400,'Baut Dämme aus Baumstämmen und Schlamm'],['blasen','Atemluft',184,'Macht Luftballons für ertrinkende Pokémon'],
      ['rettung','Lebensretter',419,'Rettet Menschen vor dem Ertrinken'],['boot','Rettungsboot',131,'Trägt Menschen übers Meer'],
      ['heli','Luftrettung',149,'Bringt Schiffbrüchige sicher an Land'],['sonne','Letzte Chance',383,'Lässt Wasser verdunsten']]},
    // v658: Vulkan-Team vom Nutzer gewählt, Belege ebenso geprüft
    vulkan:{t:'Vulkanausbruch',ic:'i:vulkan',r:[['eis','Kühlung',378,'Selbst Magma schmilzt es nicht'],['wind','Atemluft',492,'Reinigt die Luft von Giften'],
      ['wasser','Feuerwehr',9,'Trägt zwei Hochdruck-Wasserwerfer'],['licht','Licht',637,'Ersetzte unter Vulkanasche die Sonne'],
      ['bohrer','Fluchttunnel',530,'Gräbt mit 150 km/h durchs Erdreich'],['setzling','Wiederaufbau',306,'Schleppt Erde herbei und pflanzt Bäume']]},
    umzug:{t:'Umzug',ic:'i:umzug',r:[['kraft','Schlepper'],['lkw','Fahrer'],['werkzeug','Aufbau'],['sauber','Putzen'],['kiste','Packer'],['stern','Motivation']]},
    bank:{t:'Banküberfall',ic:'i:bank',r:[['laptop','Hacker'],['tresor','Tresor'],['blitz','Fahrer'],['megafon','Ablenkung'],['geist','Tarnung'],['kraft','Muskeln']]},
    berg:{t:'Mount Everest',ic:'i:berg',r:[['wind','Sauerstoff'],['rucksack','Träger'],['eis','Lawinen'],['sonne','Wärme'],['karabiner','Seil'],['rettung','Rettung']]},
    resto:{t:'Eigenes Restaurant',ic:'i:restaurant',r:[['koch','Koch'],['kellner','Kellner'],['spuelen','Spüler'],['tuer','Türsteher'],['liefern','Lieferant'],['geld','Kasse']]},
  };
    // v588: Stimmung (Farbstich + Effekt über dem Clip) – neue Szenarien aus Vorlage bekommen die passende, bestehende bleiben ohne
  const MOODK={insel:'insel',zombie:'zombie',tsunami:'flut',vulkan:'glut',berg:'eis',bank:'nacht'};
  const MOODS=[['','Keine'],['insel','☀️ Insel – warmes Licht, Wellen'],['zombie','🧟 Zombie – grün, flackernder Rand'],['flut','🌊 Flut – Regen, steigendes Wasser'],['glut','🌋 Glut – Asche, Funken, Lava'],['eis','❄️ Eis – kalt, Schnee'],['nacht','🌙 Nacht – dunkel, Scheinwerfer']];
  const fromTpl=k=>{const v=TPL[k];return{t:v.t,ic:v.ic,pct:'',mood:MOODK[k]||'',roles:v.r.map(([ic,n,p,w])=>({ic:'i:'+ic,n,p:p||null,w:w||''}))};};
  const demo=()=>fromTpl('insel');
  /* ---------- Symbole (eigene Linien-Symbole aus szdata.js; v579/v580 hatten Emojis → umgestellt) ---------- */
  const ICO=window.SZ_ICONS||{};
  const EMO={'🏝':'insel','🧟':'zombie','📦':'kiste','💰':'bank','🏔':'berg','🍽':'restaurant','🔥':'feuer','💧':'wasser','🍖':'nahrung','🏠':'haus','🚤':'boot','🛡':'schutz',
    '🗼':'wache','💊':'heiler','⚔️':'kampf','🔭':'spaeher','🚙':'auto','😄':'moral','💪':'kraft','🚚':'lkw','🔧':'werkzeug','🧽':'sauber','🎉':'stern','💻':'laptop','🔓':'tresor',
    '🏎':'blitz','🎭':'megafon','👻':'geist','🌬':'wind','🎒':'rucksack','❄️':'eis','🪢':'karabiner','🚁':'rettung','👨‍🍳':'koch','🍷':'kellner','🧼':'spuelen','🚪':'tuer',
    '🛵':'liefern','💶':'geld','⭐':'stern','❓':'frage'};
  const icK=ic=>ic&&ic.startsWith('i:')?ic.slice(2):null;
  const icon=(ic,cls)=>{const k=icK(ic);return k&&ICO[k]?`<svg class="szi ${cls||''}" viewBox="0 0 24 24" aria-hidden="true">${ICO[k][1]}</svg>`:`<span class="sze ${cls||''}">${E(ic||'')}</span>`;};
  let S=T.load({list:null,cur:0,lay:{},snd:true,flip:true,th:{},dv653:1});
  if(!Array.isArray(S.list)||!S.list.length){S.list=[demo()];S.cur=0;}
  if(S.cur>=S.list.length)S.cur=0;
  if(!S.lay||typeof S.lay!=='object')S.lay={};if(!S.th||typeof S.th!=='object')S.th={};
  // v581: Emojis der alten Vorlagen auf eigene Symbole umstellen (eigene Emojis bleiben)
  S.list.forEach(s=>{if(EMO[s.ic])s.ic='i:'+EMO[s.ic];(s.roles||[]).forEach(r=>{if(EMO[r.ic])r.ic='i:'+EMO[r.ic];});});
  const save=()=>T.saveOwn({list:S.list,cur:S.cur,lay:S.lay,snd:S.snd,flip:S.flip,th:S.th,dv653:1});
  const SC=()=>S.list[S.cur];

  /* ---------- Ton (kurz, WebAudio; Ton-Wächter: __dead prüfen) ---------- */
  let AC=null;const ac=()=>{if(window.HBWCK.ac)return window.HBWCK.ac;if(!AC||AC.__dead){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){AC=null;}}return AC;};
  function tone(f0,f1,d,type,v){if(!S.snd)return;const c=ac();if(!c)return;try{if(c.state!=='running')c.resume();
    const o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v||.25,t+.015);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d+.05);}catch(e){}}
  // v587 (Nutzer: „Swoosh-Geräusche bei den Karten, nicht dieses ganze Gepiepse“): nur noch gefiltertes Rauschen –
  // Wusch beim Hereinschwingen, leiser Wusch + Papier-Klapp beim Landen im Stapel, dumpfer Stempel.
  let NB=null;
  function swoosh(d,f0,f1,v,q,dl){if(!S.snd)return;const c=ac();if(!c)return;try{if(c.state!=='running')c.resume();
    if(!NB||NB.ctx!==c){const n=c.sampleRate*2,bf=c.createBuffer(1,n,c.sampleRate),x=bf.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;NB={ctx:c,b:bf};}
    const t=c.currentTime+(dl||0),src=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();
    src.buffer=NB.b;src.playbackRate.value=.9+Math.random()*.2;fl.type='bandpass';fl.Q.value=q||1.2;
    fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(f1,t+d*.55);fl.frequency.exponentialRampToValueAtTime(Math.max(80,f1*.6),t+d);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+d*.45);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
    src.connect(fl).connect(g).connect(c.destination);src.start(t,Math.random()*1.5);src.stop(t+d+.05);}catch(e){}}
  const SND={
    fly:()=>swoosh(.55,500,2600,.5,1.1),
    lock:()=>{swoosh(.16,1800,700,.22,.9);swoosh(.07,900,300,.35,.7,.12);},
    stamp:()=>{swoosh(.18,300,120,.6,.6);tone(70,40,.3,'sine',.35);},
    flip:()=>{swoosh(.3,700,3800,.45,1.2);swoosh(.22,4000,7000,.12,2.5,.18);},
    rush:()=>swoosh(.75,300,4200,.5,1),
    q:()=>{swoosh(.18,300,120,.6,.6);tone(80,42,.32,'sine',.4);}};

  /* ---------- Bühne: Fächer ----------
     Karten drehen um einen Punkt unter der Mitte-Karte: neue Karte kommt von rechts unten, beim Ablegen landet sie klein im Stapel links.
     Vier Elemente sind anordbar (Lage/Größe über CSS-Variablen in left/top/font-size – keine Transforms an den Kästen,
     damit lay() über offsetLeft/Top stimmt; Bewegungen in Ebenen-Pixeln, auch in der skalierten Großansicht). */
  const COL=['#f57c00','#1e88e5','#43a047','#8d6e63','#00897b','#607d8b','#8e24aa','#c62828'];
  T.layer.innerHTML=`<div class="sz-mood"></div><div class="sz-stk" data-l="stk"></div><div class="sz-fan" data-l="card"></div><div class="sz-ti" data-l="title"><small>Pokémon</small><b>Szenario-Team</b></div>
    <div class="sz-stamp" data-l="stamp"><small>Überlebens&shy;chance</small><b></b><i class="sz-bar"><s></s></i></div>`;
  const L=s=>T.layer.querySelector(s);
  const fan=L('.sz-fan'),stk=L('.sz-stk'),title=L('.sz-ti'),stamp=L('.sz-stamp'),mood=L('.sz-mood');
  const EL={title,card:fan,stk,stamp};
  const LK=['title','card','stk','stamp'],LN={title:'Schriftzug',card:'Karte (Mitte)',stk:'Stapel',stamp:'Überlebenschance'};
  const art=id=>HBW.art(id);
  const layGet=k=>S.lay[k]||(S.lay[k]={x:0,y:0,s:1});
  function applyLay(){LK.forEach(k=>{const v=S.lay[k]||{},e=EL[k];e.style.setProperty('--lx',(v.x||0)+'cqw');e.style.setProperty('--ly',(v.y||0)+'cqh');e.style.setProperty('--ls',v.s||1);});}
  const col=i=>COL[i%COL.length];
  // v655: lange Namen aus mehreren Wörtern (> n Zeichen) zweizeilig statt mit „…“ abgeschnitten; Rückgabe = längstes Wort, sonst 0
  const two=(t,n)=>{t=String(t||'');return [...t].length>n&&/[\s-]/.test(t.trim())?Math.max(...t.split(/[\s-]+/).map(w=>[...w].length)):0;};
  // v658: langes einzelnes Wort als Titel (z. B. „Vulkanausbruch“) kleiner statt abgeschnitten
  const one=t=>{t=String(t||'').trim();const n=[...t].length;return n>12&&!/[\s-]/.test(t)?` style="font-size:${Math.max(3.4,74/n).toFixed(2)}em"`:'';};
  const head=(r,i)=>`<div class="h" style="--hf:${Math.min(1,Math.max(.62,9/Math.max(1,[...(r.n||'')].length+1)))}">${icon(r.ic)}<em>${E(r.n||'')}</em></div>`;
  const pickB=r=>`<div class="b"><img class="pk" src="${art(r.p)}" alt=""><div class="n">${E(HBW.nameOf(r.p))}</div><div class="w">${E(r.w||'')}</div></div>`;
  function cardEl(i,back){const s=SC(),d=document.createElement('div');d.className='sz-c';d.dataset.i=i;
    if(i<0){d.classList.add('sc');d.style.setProperty('--c','#fdd835');
      d.innerHTML=`<div class="h"><em>Szenario</em></div><div class="b${two(s.t,13)?' l2':''}" style="--tf:${Math.min(6.4,70/Math.max(1,two(s.t,13)))}em"><div class="si">${icon(s.ic||'i:frage')}</div><div class="n"${one(s.t)}>${E(s.t||'')}</div></div>`;return d;}
    const r=s.roles[i];d.style.setProperty('--c',col(i));
    d.innerHTML=head(r,i)+pickB(r);
    // v588: verdeckt – Rückseite liegt über der Vorderseite, flip() nimmt sie in der Mitte der Drehung weg
    if(back)d.insertAdjacentHTML('beforeend',`<div class="bk${two(r.n,14)?' l2':''}" style="--hf:${two(r.n,14)?Math.min(.8,Math.max(.5,7.2/(two(r.n,14)+1))):Math.min(1,Math.max(.55,8/Math.max(1,[...(r.n||'')].length+1)))}"><div class="bi">${icon(r.ic||'i:stern')}</div><div class="bn">${E(r.n||'')}</div><div class="bq">?</div></div>`);
    return d;}
  // v588: Karte umdrehen (Drehung um die senkrechte Achse, Blitz beim Aufdecken)
  async function flip(el){const bk=el&&el.querySelector('.bk');if(!bk)return;const pp=`perspective(${Math.round(el.offsetWidth*4)}px) `;SND.flip();
    const a1=el.animate([{transform:pp+'rotateY(0deg)'},{transform:pp+'rotateY(90deg) scale(1.05)'}],{duration:210,easing:'cubic-bezier(.5,0,1,.7)',fill:'forwards'});
    await a1.finished.catch(()=>{});bk.remove();const fx=document.createElement('div');fx.className='fx';el.appendChild(fx);
    const a2=el.animate([{transform:pp+'rotateY(-90deg) scale(1.05)'},{transform:pp+'rotateY(7deg) scale(1.07)',offset:.6},{transform:pp+'rotateY(0deg) scale(1)'}],{duration:440,easing:'cubic-bezier(0,.45,.4,1)'});
    a1.cancel();fx.animate([{opacity:.95},{opacity:0}],{duration:560,easing:'ease-out',fill:'forwards'});
    await a2.finished.catch(()=>{});fx.remove();}
  // Lage im Ebenen-Raum (ohne Transform)
  function lay(el){let x=0,y=0,e=el;while(e&&e!==T.layer){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent;}return{x,y,w:el.offsetWidth,h:el.offsetHeight,cx:x+el.offsetWidth/2,cy:y+el.offsetHeight/2};}
  const LW=()=>T.layer.offsetWidth,LH=()=>T.layer.offsetHeight;
  const pose=(el,o,cx,cy,w,a)=>`translate(${cx-o.cx}px,${cy-o.cy}px) rotate(${a}deg) scale(${w/o.w})`;
  // Drehung um Punkt P (Standard: unter der Mitte-Karte)
  const piv=()=>{const f=lay(fan);return{x:f.cx,y:Math.max(LH()*1.08,f.y+f.h*1.6)};};
  function arc(o,a,P){P=P||piv();const vx=o.cx-P.x,vy=o.cy-P.y,r=a*Math.PI/180;
    return{x:P.x+vx*Math.cos(r)-vy*Math.sin(r),y:P.y+vx*Math.sin(r)+vy*Math.cos(r)};}
  const arcT=(el,o,a)=>{const p=arc(o,a);return pose(el,o,p.x,p.y,o.w,a);};
  let CUR=null;   // CUR = Karte in der Mitte
  function swingIn(el){fan.appendChild(el);const o=lay(el),A=[56,44,32,21,12,5,0];
    return el.animate(A.map(a=>({transform:arcT(el,o,a)})),{duration:680,easing:'cubic-bezier(.25,.85,.35,1)'}).finished.catch(()=>{});}
  const STR=n=>n<0?-14:-12+((n*7)%26);   // Drehung der kleinen Karten im Stapel
  function miniEl(i){const m=cardEl(i);m.classList.add('mini');const n=stk.children.length;
    m.style.setProperty('--dx',(n*1.3)+'');m.style.setProperty('--dy',(-n*.7)+'');m.style.transform=`rotate(${STR(i<0?-1:n)}deg)`;m.dataset.r=STR(i<0?-1:n);return m;}
  // v583 (Nutzer-Video: Karte „buggt“ beim Landen im Stapel): kleine Karte blendete nach dem Entfernen der großen erst in 0,2 s ein
  // → kurz halb durchsichtig/doppelt. Jetzt: Bild der kleinen Karte vorher dekodieren, Tausch im selben Bild ohne Überblendung.
  async function toStack(el){if(!el)return;const i=+el.dataset.i,m=miniEl(i);m.style.visibility='hidden';stk.appendChild(m);
    const im=m.querySelector('img'),dec=window.HBWCK.t==null&&im&&im.decode?im.decode().catch(()=>{}):null;
    const o=lay(el),mo=lay(m),mr=+m.dataset.r;
    // v584 (Nutzer: Karte schwang erst nach links und flog dann woanders hin zum verschobenen Stapel): ein einziger Kreisbogen,
    // der genau im Stapel endet – Drehpunkt auf der Mittelsenkrechten Karte→Stapel, auf der unteren Seite, Bogen 50°.
    const ax=o.cx,ay=o.cy,bx=mo.cx,by=mo.cy,dx=bx-ax,dy=by-ay,D=Math.hypot(dx,dy)||1,TH=50*Math.PI/180;
    let nx=-dy/D,ny=dx/D;if(ny<0||(Math.abs(ny)<1e-3&&nx>0)){nx=-nx;ny=-ny;}
    const h=D/2/Math.tan(TH/2),P={x:(ax+bx)/2+nx*h,y:(ay+by)/2+ny*h};
    const th=Math.atan2((ax-P.x)*(by-P.y)-(ay-P.y)*(bx-P.x),(ax-P.x)*(bx-P.x)+(ay-P.y)*(by-P.y))*180/Math.PI,sc=mo.w/o.w,fr=[];
    for(let k=0;k<=8;k++){const t=k/8,a=th*t,p=arc(o,a,P);fr.push({transform:pose(el,o,p.x,p.y,o.w*(1+(sc-1)*t),a+(mr-th)*t)});}
    await el.animate(fr,{duration:820,easing:'cubic-bezier(.45,0,.3,1)',fill:'forwards'}).finished.catch(()=>{});
    if(dec)await Promise.race([dec,window.HBWCK.sleep(300)]);
    if(!el.isConnected)return;m.style.visibility='';el.remove();SND.lock();}   // schon zurückgesetzt → nichts mehr tun
  async function next(el){CUR=el;SND.fly();await swingIn(el);}
  function build(){const s=SC();applyLay();fan.innerHTML='';stk.innerHTML='';CUR=null;
    stk.className='sz-stk';stamp.className='sz-stamp';fan.className='sz-fan';title.className='sz-ti on';
    stamp.querySelector('b').textContent='';CHT++;chanceSet(0);
    mood.className='sz-mood'+(s.mood?' m-'+s.mood:'');
    T.stage.classList.toggle('sz-s',T.fmt==='shorts');}
  const idle=()=>!T.busy&&!T.autoOn&&!(T.clipBusy&&T.clipBusy())&&T.stepIdx<0;
  let ARR=false;
  function preview(){if(!idle())return;if(ARR)renderArr();else build();}

  /* ---------- Überlebenschance: Zahl + Leiste (v588) ----------
     Kommt beim Ablegen der Szenario-Karte (0 %, seit v656; vorher mit ihr), steigt mit jedem Pokémon bis 80 % des Ziels, Farbe Rot → Gelb → Grün (nach dem Wert).
     Letzte Karte: schnellt beim Umdrehen bis zum Ziel (100 % bzw. eingetragener Wert), ohne Wert danach „? %“. */
  let CHV=0,CHT=0;
  const chTo=()=>{const s=SC();return s.pct!==''&&s.pct!=null?+s.pct:100;};
  function chanceSet(v){CHV=v;stamp.querySelector('b').textContent=Math.round(v)+' %';const h=Math.max(0,Math.min(120,v*1.2));
    stamp.style.setProperty('--sc',`hsl(${h.toFixed(0)} 92% ${(52-Math.sin(h/120*Math.PI)*4).toFixed(0)}%)`);stamp.style.setProperty('--p',v.toFixed(2));}
  async function chanceTo(v,D){const tok=++CHT,v0=CHV,t0=performance.now();
    while(true){if(tok!==CHT)return;const p=Math.min(1,(performance.now()-t0)/D);chanceSet(v0+(v-v0)*(1-Math.pow(1-p,2.2)));if(p>=1)return;await window.HBWCK.sleep(30);}}
  const chOn=()=>SC().stamp!==false;
  const fixP=()=>{const s=SC();return s.pct!==''&&s.pct!=null;};
  async function chanceEnd(){const b=stamp.querySelector('b');SND.rush();await chanceTo(chTo(),650);
    if(fixP())return;await window.HBWCK.sleep(120);b.textContent='? %';b.classList.remove('q');void b.offsetWidth;b.classList.add('q');SND.q();await window.HBWCK.sleep(450);}

  /* ---------- Ablauf ---------- */
  let STEPS=[];
  // v653: je Rolle Karte → umdrehen → ablegen, jeder Tipp einzeln (auch die Szenario-Karte wird abgelegt); die letzte Karte bleibt liegen = Ende
  function steps(){const s=SC(),st=[{a:'card',l:'Szenario: '+(s.t||'Szenario')}],R=s.roles.map((r,i)=>({r,i})).filter(o=>o.r.p),n=R.length;
    if(n)st.push({a:'drop',l:'Szenario ablegen'});
    R.forEach(({r,i},k)=>{const v=chTo()*.8*(k+1)/n,nm=r.n||'Rolle',end=k===n-1;
      if(S.flip){st.push({a:'role',i,l:'Rolle: '+nm+' (verdeckt)'});st.push({a:'flip',v,end,l:'Umdrehen: '+HBW.nameOf(r.p)});}
      else st.push({a:'pick',i,v,end,l:nm+' · '+HBW.nameOf(r.p)});
      if(!end)st.push({a:'drop',l:'Ablegen: '+nm});});
    return st;}
  async function run(k){const st=STEPS[k];if(!st)return;const up=()=>!chOn()?null:st.end?chanceEnd():(chanceTo(st.v,700),null);
    // v656 (Nutzer startet das Video gleich mit der Szenario-Karte): Schriftzug bleibt während dieser Karte stehen; erst beim Ablegen macht er der Überlebenschance Platz (gleiche Stelle)
    if(st.a==='card'){if(ARR)setArr(false);build();await next(cardEl(-1));return;}
    if(st.a==='drop'){const c=CUR,first=c&&+c.dataset.i<0;CUR=null;toStack(c);if(first)title.classList.add('bye');
      await window.HBWCK.sleep(260);if(first&&chOn()){chanceSet(0);stamp.classList.add('on');setTimeout(SND.stamp,90);}await window.HBWCK.sleep(40);return;}   // Flug läuft weiter, die nächste Karte darf schon kommen
    if(st.a==='role'){await next(cardEl(st.i,true));return;}
    if(st.a==='flip'){const f=flip(CUR);await window.HBWCK.sleep(210);await Promise.all([f,up()]);return;}
    if(st.a==='pick'){const p=next(cardEl(st.i));await window.HBWCK.sleep(500);await Promise.all([p,up()]);}
  }
  T.flow({count:()=>STEPS.length,label:i=>STEPS[i]?STEPS[i].l:'',
    estimate:i=>{const s=STEPS[i];if(!s)return 0;
      const e=s.end&&chOn()?(fixP()?650:1220):0;
      return s.a==='card'?700:s.a==='role'?700:s.a==='drop'?300:s.a==='flip'?Math.max(650,210+e):Math.max(700,500+e);},
    reset:async()=>{STEPS=steps();build();
      const s=SC();s.roles.forEach(r=>{if(r.p)HBW.loadImg(art(r.p)).catch(()=>{});});
      setTimeout(preview,60);},
    run:async i=>run(i)});

  /* ---------- Bedienung ---------- */
  const tplOpts=Object.entries(TPL).map(([k,v])=>`<option value="${k}">${E(v.t)}</option>`).join('');
  T.group('Szenarien',`<div id="szenario-list" class="sz-list"></div>
    <div class="bar"><select id="szenario-tpl"><option value="">＋ Neu aus Vorlage …</option>${tplOpts}<option value="leer">Leer (6 Rollen)</option></select>
      <button id="szenario-dup">⧉ Kopie</button><button id="szenario-del">✕ Löschen</button></div>
    <p class="hint">Antippen lädt das Szenario mit seinem Team. Änderungen werden direkt darin gespeichert.</p>`);
  T.group('Szenario',`<div class="bar"><label style="flex:0 0 auto">Symbol <button id="szenario-ic" class="sz-icb" title="Symbol wählen"></button></label>
      <label style="flex:1 1 180px">Titel <input id="szenario-t" style="width:100%"></label></div>
    <div class="bar"><label><input type="checkbox" id="szenario-stp"> Überlebenschance (Zahl + Leiste)</label>
      <label>Ziel <input type="number" id="szenario-pct" min="0" max="100" step="1" placeholder="?" style="width:70px"> %</label></div>
    <p class="hint">Kommt beim Ablegen der Szenario-Karte, steigt mit jedem Pokémon. Ziel leer: schnellt bei der letzten Karte hoch und wird zu „? %“.</p>
    <div class="bar"><label style="flex:1 1 200px">Stimmung <select id="szenario-mood" style="width:100%">${MOODS.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></label></div>`);
  T.group('Team',`<div id="szenario-roles"></div><div class="bar"><button id="szenario-add">＋ Rolle</button></div>
    <p class="hint">Je Rolle: Symbol (antippen = auswählen), Name, Pokémon, Beleg (steht auf der Karte).</p>`);
  T.group('Anordnen',`<div class="bar"><button class="pri" id="szenario-arr">✥ Anordnen</button><label><input type="checkbox" id="szenario-snd"> Ton</label><label><input type="checkbox" id="szenario-flip"> Karten verdeckt</label></div>
    <div id="szenario-arrBox" hidden>
      <div class="bar"><span class="seg" id="szenario-arrSel"></span></div>
      <div class="bar"><label style="flex:1 1 200px">Größe <input type="range" id="szenario-arrS" min="40" max="160" step="1" style="width:100%"></label><b id="szenario-arrSv"></b></div>
      <div class="bar"><button id="szenario-arrC">⇔ mittig</button><button id="szenario-arrR">↺ Element</button><button id="szenario-arrRA">↺ Alles</button></div>
    </div>
    <p class="hint">„Anordnen“ zeigt Schriftzug, Karte, Stapel und Überlebenschance auf einmal: oben wählen (hat beim Ziehen Vorrang) oder antippen, mit dem Finger verschieben, zwei Finger = Größe. Tipp: Shorts-Sicherheitszonen unter „Bühne“ einschalten.</p>`);
  T.group('Thumbnail',`<div class="bar"><span class="seg" id="szenario-thF"><button data-x="yt">▶ YouTube</button><button data-x="tt">♪ TikTok</button></span>
      <label>Hintergrund <select id="szenario-thBg"><option value="d">Dunkel</option><option value="l">Hell</option></select></label></div>
    <div id="szenario-thC" class="sz-thc"></div>
    <div class="bar"><label style="flex:1 1 100%">Große Zeile <input id="szenario-thA" style="width:100%"></label><label style="flex:1 1 100%">Zweite Zeile <input id="szenario-thB" style="width:100%"></label></div>
    <div class="bar"><button class="pri" id="szenario-thGo">🖼 Thumbnail erzeugen</button><button id="szenario-thSh" disabled>⇪ Teilen / Sichern</button></div>
    <p class="hint" id="szenario-thInfo"></p>
    <img id="szenario-thImg" hidden alt="Thumbnail" style="width:min(100%,320px);display:block;margin:6px auto;border-radius:12px;box-shadow:0 4px 18px rgba(0,0,0,.5)">`);
  T.order(['Ablauf','Szenarien','Szenario','Team','Kamera-Clip','Thumbnail','Anordnen','Bühne'],['Bühne']);
  const $=T.$;
  const touched=()=>{save();STEPS=steps();T.updFlow();listUI();preview();};
  // Szenarien als Karten (wie gedrehte Abläufe im Kategorie-Quiz): Symbol, Titel, Team-Bilder
  function listUI(){$('list').innerHTML=S.list.map((s,i)=>{const ps=(s.roles||[]).filter(r=>r.p);
      return `<button class="sz-pc${i===S.cur?' on':''}" data-i="${i}"><div class="t">${icon(s.ic||'i:frage')}<b>${E(s.t||'Szenario')}</b></div>
        <div class="tm">${ps.map(r=>`<img src="${art(r.p)}" alt="" loading="lazy">`).join('')}${ps.length?'':'<i>noch kein Team</i>'}</div></button>`;}).join('');
    $('list').querySelectorAll('.sz-pc').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(i===S.cur)return;
      if(!idle()){T.status('Erst den Ablauf beenden (⟲ Zurück auf Anfang).');return;}S.cur=i;headUI();rolesUI();touched();});thUI();}
  // Symbol-Auswahl: Raster unter der Zeile, antippen übernimmt; „Emoji …“ für eigene
  let PICK=null;
  function pickIcon(after,cur,cb){const was=PICK&&PICK._a===after;if(PICK){PICK.remove();PICK=null;}if(was)return;
    const d=document.createElement('div');d.className='sz-pick';d._a=after;
    d.innerHTML=Object.entries(ICO).map(([k,[n]])=>`<button data-k="${k}" title="${E(n)}" class="${cur==='i:'+k?'on':''}">${icon('i:'+k)}<i>${E(n)}</i></button>`).join('')+'<button data-k="" title="Eigenes Emoji"><span class="sze">😀</span><i>Emoji …</i></button>';
    d.onclick=e=>{const b=e.target.closest('button');if(!b)return;let v=b.dataset.k?'i:'+b.dataset.k:null;
      if(v==null){const t=prompt('Emoji eingeben',icK(cur)?'':(cur||''));if(t==null)return;v=t.trim();}
      d.remove();PICK=null;cb(v);};
    after.after(d);PICK=d;}
  function headUI(){const s=SC();$('ic').innerHTML=icon(s.ic||'i:frage');$('t').value=s.t||'';$('pct').value=s.pct===''||s.pct==null?'':s.pct;$('stp').checked=s.stamp!==false;$('mood').value=s.mood||'';}
  const nm=id=>id?HBW.nameOf(id):'';
  function rolesUI(){const s=SC();if(PICK){PICK.remove();PICK=null;}
    $('roles').innerHTML=s.roles.map((r,i)=>`<div class="sz-row" data-i="${i}">
      <div class="bar"><button class="ri sz-icb" title="Symbol wählen">${icon(r.ic||'i:stern')}</button><input class="rn" value="${E(r.n||'')}" placeholder="Rolle" style="flex:1 1 90px">
        <input class="rp" list="hbwNames" value="${E(nm(r.p))}" placeholder="Pokémon" style="flex:1 1 120px">
        <button class="up" title="nach oben"${i?'':' disabled'}>↑</button><button class="rm" title="Rolle entfernen"${s.roles.length>2?'':' disabled'}>✕</button></div>
      <div class="bar"><input class="rw" value="${E(r.w||'')}" placeholder="Beleg, z. B. Flammenwurf" style="flex:1 1 200px"></div></div>`).join('');
    $('roles').querySelectorAll('.sz-row').forEach(row=>{const i=+row.dataset.i,r=()=>SC().roles[i],q=c=>row.querySelector(c);
      q('.ri').onclick=()=>pickIcon(q('.bar'),r().ic,v=>{r().ic=v;q('.ri').innerHTML=icon(v||'i:stern');touched();});
      q('.rn').oninput=()=>{r().n=q('.rn').value;touched();};
      q('.rw').oninput=()=>{r().w=q('.rw').value;touched();};
      q('.rp').onchange=()=>{const v=q('.rp').value.trim(),id=v?HBW.idOf(v):null;
        q('.rp').classList.toggle('bad',!!v&&!id);if(v&&!id){T.status('Pokémon „'+v+'“ nicht gefunden.');return;}r().p=id;T.status('');touched();};
      q('.up').onclick=()=>{const R=SC().roles;[R[i-1],R[i]]=[R[i],R[i-1]];rolesUI();touched();};
      q('.rm').onclick=()=>{SC().roles.splice(i,1);rolesUI();touched();};});
    $('add').disabled=s.roles.length>=6;}
  $('tpl').onchange=()=>{const k=$('tpl').value;$('tpl').value='';if(!k)return;
    const s=k==='leer'?{t:'Neues Szenario',ic:'i:frage',pct:'',roles:Array.from({length:6},(_,i)=>({ic:'i:stern',n:'Rolle '+(i+1),p:null,w:''}))}:fromTpl(k);
    S.list.push(s);S.cur=S.list.length-1;headUI();rolesUI();touched();};
  $('dup').onclick=()=>{const c=JSON.parse(JSON.stringify(SC()));c.t=(c.t||'')+' (Kopie)';S.list.splice(S.cur+1,0,c);S.cur++;headUI();rolesUI();touched();};
  $('del').onclick=()=>{if(!confirm('Szenario „'+(SC().t||'')+'“ löschen?'))return;S.list.splice(S.cur,1);if(!S.list.length)S.list=[fromTpl('insel')];S.cur=Math.max(0,S.cur-1);headUI();rolesUI();touched();};
  $('t').oninput=()=>{SC().t=$('t').value;touched();};
  $('pct').oninput=()=>{const v=$('pct').value;SC().pct=v===''?'':Math.max(0,Math.min(100,Math.round(+v)));touched();};
  $('stp').onchange=()=>{SC().stamp=$('stp').checked;touched();};
  $('mood').onchange=()=>{SC().mood=$('mood').value;touched();};
  $('ic').onclick=()=>pickIcon($('ic').closest('.bar'),SC().ic,v=>{SC().ic=v;headUI();touched();});
  $('add').onclick=()=>{SC().roles.push({ic:'i:stern',n:'Rolle',p:null,w:''});rolesUI();touched();};
  $('snd').checked=S.snd;$('snd').onchange=()=>{S.snd=$('snd').checked;save();};
  $('flip').checked=S.flip!==false;$('flip').onchange=()=>{S.flip=$('flip').checked;if(!idle()){$('flip').checked=!S.flip;S.flip=!S.flip;T.status('Erst den Ablauf beenden (⟲ Zurück auf Anfang).');return;}touched();};

  /* ---------- ✥ Anordnen ---------- */
  let sel='card',drag=null;const r1=v=>Math.round(v*10)/10;
  function renderArr(){build();const s=SC(),ids=s.roles.map((r,i)=>r.p?i:-1).filter(i=>i>=0);
    fan.appendChild(cardEl(ids[0]!=null?ids[0]:-1));
    stk.appendChild(miniEl(-1));ids.slice(1,3).forEach(i=>stk.appendChild(miniEl(i)));
    chanceSet(chTo()*.6);stamp.querySelector('b').textContent=s.pct!==''&&s.pct!=null?s.pct+' %':'? %';stamp.classList.add('on','st');}
  function selUI(){$('arrSel').innerHTML=LK.map(k=>`<button data-k="${k}" class="${k===sel?'on':''}">${LN[k]}</button>`).join('');
    $('arrSel').querySelectorAll('button').forEach(b=>b.onclick=()=>{sel=b.dataset.k;selUI();});
    LK.forEach(k=>EL[k].classList.toggle('sz-sel',ARR&&k===sel));
    const v=layGet(sel);$('arrS').value=Math.round((v.s||1)*100);$('arrSv').textContent=Math.round((v.s||1)*100)+' %';}
  function setArr(on){if(on&&!idle()){T.status('Erst den Ablauf beenden (⟲ Zurück auf Anfang).');return;}
    ARR=on;T.view.classList.toggle('sz-arr',on);$('arrBox').hidden=!on;$('arr').textContent=on?'✓ Fertig':'✥ Anordnen';$('arr').classList.toggle('pri',!on);
    if(on)renderArr();else preview();selUI();}
  $('arr').onclick=()=>setArr(!ARR);
  const ptrs=new Map();let pinch=null;
  T.layer.addEventListener('pointerdown',e=>{if(!ARR)return;
    // ausgewähltes Element hat Vorrang (Elemente überlappen sich), sonst das oberste unter dem Finger
    const sr=EL[sel].getBoundingClientRect(),inSel=e.clientX>=sr.left&&e.clientX<=sr.right&&e.clientY>=sr.top&&e.clientY<=sr.bottom;
    const el=inSel?EL[sel]:e.target.closest('[data-l]');if(!el&&!ptrs.size)return;e.preventDefault();
    ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});try{T.layer.setPointerCapture(e.pointerId);}catch(_){}
    if(ptrs.size===2){drag=null;const [a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)||1,s:layGet(sel).s||1};return;}
    if(!el)return;sel=el.dataset.l;selUI();const r=T.stage.getBoundingClientRect(),v=layGet(sel);
    drag={k:sel,id:e.pointerId,sx:e.clientX,sy:e.clientY,x:v.x||0,y:v.y||0,w:r.width,h:r.height};});
  T.layer.addEventListener('pointermove',e=>{if(!ARR||!ptrs.has(e.pointerId))return;e.preventDefault();ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch&&ptrs.size>=2){const [a,b]=[...ptrs.values()],v=layGet(sel);v.s=Math.max(.4,Math.min(1.6,Math.round(pinch.s*Math.hypot(a.x-b.x,a.y-b.y)/pinch.d*100)/100));applyLay();selUI();return;}
    if(!drag||e.pointerId!==drag.id)return;const v=layGet(drag.k);
    let x=r1(drag.x+(e.clientX-drag.sx)/drag.w*100),y=r1(drag.y+(e.clientY-drag.sy)/drag.h*100);
    if(Math.abs(x)<1.2)x=0;if(Math.abs(y)<1.2)y=0;   // rastet an der Ausgangsstelle ein
    v.x=x;v.y=y;applyLay();});
  const endP=e=>{if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;if(drag&&e.pointerId===drag.id)drag=null;if(!ptrs.size)save();};
  T.layer.addEventListener('pointerup',endP);T.layer.addEventListener('pointercancel',endP);
  $('arrS').oninput=()=>{const v=layGet(sel);v.s=+$('arrS').value/100;$('arrSv').textContent=$('arrS').value+' %';applyLay();save();};
  $('arrC').onclick=()=>{const v=layGet(sel),e=EL[sel],o=lay(e);if(!o.w)return;
    v.x=r1((v.x||0)+(LW()/2-o.cx)/LW()*100);if(Math.abs(v.x)<.3)v.x=0;applyLay();save();};
  $('arrR').onclick=()=>{delete S.lay[sel];applyLay();selUI();save();};
  $('arrRA').onclick=()=>{if(!confirm('Alle Elemente zurück an ihren Platz?'))return;S.lay={};applyLay();selUI();save();};

  /* ---------- 🖼 Thumbnail (v651, Kanal-Stil wie Angeklagt/Ringe; Formatfarbe Himmelblau) ----------
     Szenario groß, darunter die Rollen als Karten: aufgedeckt = Pokémon, verdeckt = „?“ in Rollenfarbe (je Rolle r.tv, fehlt = im Wechsel).
     Texte je Szenario in s.th={a,b} (nur wenn geändert); Format S.th.f='tt', Hintergrund S.th.bg='l' für alle Szenarien. */
  const THC='#3cc4ff',THB='Wen nimmst du mit?',THI='Karten antippen = auf-/zudecken. Unten bleibt Platz für dein Gesicht.';
  let TF=null,TU=null,thRun=false,thS=null;
  const thOpen=(r,i)=>r.tv==null?i%2===0:!!r.tv,thL=()=>SC().roles.map((r,i)=>({r,i})).filter(o=>o.r.p);
  const im=src=>new Promise(res=>{if(!src)return res(null);const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src;});
  function thUI(){const s=SC(),h=s.th||{};
    if(thS!==s){thS=s;TF=null;$('thImg').hidden=true;$('thSh').disabled=true;$('thInfo').textContent=THI;}
    if(document.activeElement!==$('thA'))$('thA').value=h.a??(s.t||'');if(document.activeElement!==$('thB'))$('thB').value=h.b??THB;
    $('thBg').value=S.th.bg==='l'?'l':'d';$('thF').querySelectorAll('button').forEach(b=>b.classList.toggle('on',(b.dataset.x==='tt')===(S.th.f==='tt')));
    const c=thL();$('thGo').disabled=thRun||!c.length;
    $('thC').innerHTML=c.map(({r},k)=>`<button data-k="${k}" class="${thOpen(r,k)?'on':''}" style="--c:${col(c[k].i)}">${thOpen(r,k)?`<img src="${art(r.p)}" alt="">`:'<b>?</b>'}<i>${E(r.n||'')}</i></button>`).join('')||'<p class="hint">Erst Pokémon unter „Team“ eintragen.</p>';}
  $('thC').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=+b.dataset.k,o=thL()[k];if(!o)return;o.r.tv=thOpen(o.r,k)?0:1;save();thUI();if(TF)thMake();};
  $('thF').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x==='tt')S.th.f='tt';else delete S.th.f;save();thUI();if(TF)thMake();};
  $('thBg').onchange=()=>{if($('thBg').value==='l')S.th.bg='l';else delete S.th.bg;save();if(TF)thMake();};
  $('thA').oninput=$('thB').oninput=()=>{const s=SC(),h={},a=$('thA').value,b=$('thB').value;if(a!==(s.t||''))h.a=a;if(b!==THB)h.b=b;if(Object.keys(h).length)s.th=h;else delete s.th;save();};
  let thNew=false;
  async function thMake(){if(thRun){thNew=true;return;}const s=SC(),c=thL();if(!c.length)return;
    thRun=true;thNew=false;$('thGo').disabled=true;$('thInfo').textContent='Erzeuge Thumbnail …';
    try{const l=S.th.bg==='l',tt=S.th.f==='tt',A=$('thA').value.trim().toUpperCase(),B2=$('thB').value.trim().toUpperCase(),op=c.map(({r},k)=>thOpen(r,k));
      try{await document.fonts.load('80px Bangers');}catch(e){}
      const FN="Bangers, 'Luckiest Guy', system-ui";
      const ic=r=>{const k=icK(r.ic);return k&&ICO[k]?im('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 24 24" fill="none" stroke="#fff" color="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${ICO[k][1]}</svg>`)):null;};
      const [pat,...X]=await Promise.all([im(l?window.MU_PAT_SRC_L:window.MU_PAT_SRC)].concat(c.map(async({r},k)=>({ic:await ic(r),pk:op[k]?await HBW.loadImg(art(r.p)):null}))));
      const Wd=1080,H=1920,cv=document.createElement('canvas');cv.width=Wd;cv.height=H;const x=cv.getContext('2d');
      x.fillStyle=l?'#f3f4f6':'#26272c';x.fillRect(0,0,Wd,H);if(pat){const t=Math.round(Wd*.34);for(let b=0;b<H;b+=t)for(let a=0;a<Wd;a+=t)x.drawImage(pat,a,b,t,t);}
      const vg=x.createRadialGradient(Wd/2,H/2,Wd*.35,Wd/2,H/2,H*.62);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,l?'rgba(60,64,80,.18)':'rgba(0,0,0,.55)');x.fillStyle=vg;x.fillRect(0,0,Wd,H);
      const word=(t,cx,y,max,fill,rot,mw)=>{if(!t)return;x.save();x.font=`${max}px ${FN}`;const w=x.measureText(t).width,f=w>mw?max*mw/w:max;x.font=`${f}px ${FN}`;x.translate(cx,y);x.rotate(rot*Math.PI/180);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
        x.fillStyle=x.strokeStyle='rgba(0,0,0,.75)';x.lineWidth=f*.17;x.strokeText(t,f*.05,f*.06);x.fillText(t,f*.05,f*.06);x.strokeStyle='#000';x.lineWidth=f*.16;x.strokeText(t,0,0);x.fillStyle=fill;x.fillText(t,0,0);x.restore();};
      const rr=(a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();};
      if(tt){x.save();x.translate(Wd*.06,202);x.scale(.88,.88);}
      // Überschrift: lange Szenarien auf zwei Zeilen
      let L1=[A];x.font=`220px ${FN}`;if(A.includes(' ')&&x.measureText(A).width>1250){const w=A.split(' ');let b=1e9;for(let q=1;q<w.length;q++){const t=[w.slice(0,q).join(' '),w.slice(q).join(' ')],m=Math.max(...t.map(v=>x.measureText(v).width));if(m<b){b=m;L1=t;}}}
      if(L1.length>1){L1.forEach((t,q)=>word(t,Wd/2,138+q*142,152,THC,-3,Wd*.84));word(B2,Wd/2,416,84,'#ffffff',-3,Wd*.7);}
      else{word(A,Wd/2,186,206,THC,-3,Wd*.84);word(B2,Wd/2,370,96,'#ffffff',-3,Wd*.7);}
      // Karten
      const n=c.length,cols=n<=3?n:n===4?2:3,rows=Math.ceil(n/cols),gap=46,Y0=s.stamp===false?530:512,BH=s.stamp===false?860:706,ch=Math.min((BH-gap*(rows-1))/rows,520),cw=Math.min((900-gap*(cols-1))/cols,ch*.84),y0=Y0+(BH-rows*ch-(rows-1)*gap)/2;
      c.forEach(({r,i},k)=>{const row=Math.floor(k/cols),m=row===rows-1?n-row*cols:cols,cx=Wd/2+((k%cols)-(m-1)/2)*(cw+gap),a=cx-cw/2,b=y0+row*(ch+gap),C=col(i),hh=ch*.22,R=cw*.1,ob=op[k];
        x.save();x.shadowColor=l?'rgba(40,44,60,.5)':'rgba(60,196,255,.45)';x.shadowBlur=46;x.fillStyle=C;rr(a,b,cw,ch,R);x.fill();x.restore();
        x.save();rr(a,b,cw,ch,R);x.clip();
        if(ob){x.fillStyle='#1b1d25';x.beginPath();x.moveTo(a,b+hh*1.12);x.lineTo(a+cw,b+hh*.92);x.lineTo(a+cw,b+ch);x.lineTo(a,b+ch);x.fill();
          const g=x.createRadialGradient(cx,b+ch*.6,10,cx,b+ch*.6,cw*.62);g.addColorStop(0,'rgba(255,255,255,.26)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(a,b+hh*1.12,cw,ch);
          const p=X[k].pk,t=HBW.trim(p),mw=cw*.86,mh=(ch-hh)*.84,q=Math.min(mw/t.bw,mh/t.bh),w=t.bw*q,h=t.bh*q;
          x.save();x.shadowColor='rgba(0,0,0,.7)';x.shadowBlur=26;x.shadowOffsetY=10;x.drawImage(p,t.bx,t.by,t.bw,t.bh,cx-w/2,b+hh*1.02+(ch-hh*1.02-h)/2,w,h);x.restore();
        }else{x.strokeStyle='rgba(0,0,0,.13)';x.lineWidth=20;for(let q=-ch;q<cw+ch;q+=56){x.beginPath();x.moveTo(a+q,b+ch);x.lineTo(a+q+ch,b);x.stroke();}
          const g=x.createRadialGradient(cx,b+ch*.58,10,cx,b+ch*.58,cw*.6);g.addColorStop(0,'rgba(255,255,255,.34)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(a,b,cw,ch);
          word('?',cx,b+hh+(ch-hh)*.5,ch*.62,'#ffffff',-6,cw);}
        // Kopf: Symbol + Rolle
        const nmT=(r.n||'').toUpperCase(),is=hh*.62,em=icK(r.ic)?'':(r.ic||'');let f=hh*.68;x.font=`${f}px ${FN}`;const av=cw*.88-is-8,tw=x.measureText(nmT).width;if(tw>av)f*=av/tw;x.font=`${f}px ${FN}`;
        const w=x.measureText(nmT).width,hx=cx-(is+8+w)/2,hy=b+hh*.52;x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=6;x.shadowOffsetY=3;x.fillStyle='#fff';x.textBaseline='middle';
        if(X[k].ic)x.drawImage(X[k].ic,hx,hy-is/2,is,is);else if(em){x.textAlign='left';x.font=`${is*.85}px system-ui`;x.fillText(em,hx,hy);x.font=`${f}px ${FN}`;}
        x.textAlign='left';x.fillText(nmT,hx+is+8,hy+f*.04);x.restore();
        x.strokeStyle='#fff';x.lineWidth=9;rr(a,b,cw,ch,R);x.stroke();});
      // Überlebenschance wie im Video (Maße wie .sz-stamp in sz.css, 1em = K px): Beschriftung, Zahl und Leiste, jede für sich um −7° gedreht
      if(s.stamp!==false){const K=10.4,fx=s.pct!==''&&s.pct!=null,v=fx?+s.pct:50,cl=`hsl(${v*1.2} 92% ${52-Math.sin(v/100*Math.PI)*4}%)`,bg='rgba(12,13,18,.82)',SF='system-ui, -apple-system, sans-serif';
        const at=(cy,f)=>{x.save();x.translate(Wd/2,cy);x.rotate(-7*Math.PI/180);x.textAlign='center';x.textBaseline='middle';f();x.restore();};
        const y=Y0+BH+92,lb='ÜBERLEBENSCHANCE',nb=(fx?v:'?')+' %';
        at(y+18.5*K,()=>{const w=62*K,h=3.8*K,b=.55*K;x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=20;x.fillStyle=bg;rr(-w/2,-h/2,w,h,h/2);x.fill();x.shadowColor='transparent';x.save();rr(-w/2+b,-h/2+b,w-2*b,h-2*b,h/2-b);x.clip();
          x.fillStyle=cl;const q=(w-2*b)*v/100;x.fillRect(-w/2+b,-h/2,q,h);const g=x.createLinearGradient(0,-h/2,0,h*.1);g.addColorStop(0,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(-w/2+b,-h/2,q,h);x.restore();
          x.strokeStyle=cl;x.lineWidth=b;rr(-w/2+b/2,-h/2+b/2,w-b,h-b,h/2-b/2);x.stroke();});
        at(y,()=>{x.font=`900 ${3.6*K}px ${SF}`;if('letterSpacing' in x)x.letterSpacing=.43*K+'px';const w=x.measureText(lb).width+5.8*K,h=6*K;x.fillStyle=bg;x.fillRect(-w/2,-h/2,w,h);x.strokeStyle=cl;x.lineWidth=.8*K;x.beginPath();x.moveTo(-w/2,h/2);x.lineTo(-w/2,-h/2);x.lineTo(w/2,-h/2);x.lineTo(w/2,h/2);x.stroke();
          x.fillStyle=cl;x.fillText(lb,.2*K,-.1*K);if('letterSpacing' in x)x.letterSpacing='0px';});
        at(y+9.6*K,()=>{x.font=`900 ${13*K}px ${SF}`;const w=Math.max(40*K,x.measureText(nb).width+8*K),h=14.6*K;x.fillStyle='#0f1016';rr(-w/2,-h/2,w,h,1.6*K);x.fill();x.strokeStyle=cl;x.lineWidth=.9*K;x.stroke();x.shadowColor=cl;x.shadowBlur=1.4*K;x.fillStyle=cl;x.fillText(nb,0,.5*K);});}
      if(tt)x.restore();
      const blob=await new Promise(q=>cv.toBlob(q,'image/png'));if(!blob)throw new Error('png');
      if(SC()===s&&!thNew){TF=new File([blob],`thumbnail-${tt?'tiktok-':''}szenario-${(s.t||'team').toLowerCase().replace(/[^a-z0-9äöüß]+/g,'-')}.png`,{type:'image/png'});if(TU)URL.revokeObjectURL(TU);TU=URL.createObjectURL(blob);
        $('thImg').src=TU;$('thImg').hidden=false;$('thSh').disabled=false;$('thInfo').textContent='Fertig · '+(tt?'TikTok · ':'')+'1080 × 1920 · Bild lange drücken → „Zu Fotos hinzufügen“ oder ⇪ Teilen.';}
    }catch(e){console.error(e);$('thInfo').textContent='Thumbnail ließ sich nicht erzeugen – Internet prüfen und nochmal tippen.';}
    finally{thRun=false;$('thGo').disabled=!thL().length;}
    if(thNew&&SC()===s)return thMake();}
  $('thGo').onclick=thMake;
  $('thSh').onclick=async()=>{if(!TF)return;try{if(navigator.canShare&&navigator.canShare({files:[TF]})){await navigator.share({files:[TF]});return;}}catch(e){if(e&&e.name==='AbortError')return;}
    const a=document.createElement('a');a.href=TU;a.download=TF.name;document.body.appendChild(a);a.click();a.remove();};

  T.onFormat(()=>{if(idle())preview();});
  T.onActive(on=>{if(!on){if(ARR)setArr(false);return;}HBW.names().then(()=>{rolesUI();listUI();preview();}).catch(()=>T.status('Deutsche Namen konnten nicht geladen werden.'));
    STEPS=steps();T.updFlow();T.reset2();});
  window.HBWVX.hbw(T,{name:()=>(SC().t||'Szenario-Team').replace(/[\\/:*?"<>|]/g,''),check:()=>!STEPS.length?'Erst ein Szenario mit Pokémon wählen.':null,begin:()=>Promise.all((SC().roles||[]).filter(r=>r.p).map(r=>HBW.loadImg(HBW.art(r.p)).catch(()=>{})))});   // 🎞 Video erstellen (v640)
  applyLay();listUI();headUI();rolesUI();STEPS=steps();
})();
