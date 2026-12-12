/* ===================== KATEGORIE-QUIZ (Werkstatt) =====================
   Nachfolger von „Kannst du dieses Team bauen?“ aus dem Archiv.
   Zwei Teile:
   1. Dreh (Handy der Fragestellerin): Raster bedienen, jeder Tipp wird mit Zeit gemerkt.
      „● Start“ gibt einen Piepton – die Kamera nimmt ihn als Synchron-Zeichen mit auf.
   2. Fertigstellen (iPad): eigenes Video laden, Piepton-Stelle setzen, das Tool spielt
      das Video mit allen Einblendungen synchron ab → Bildschirmaufnahme, kein Freistellen.
   Die Bühne wird immer aus (Challenge, Ereignisse, Zeit) berechnet – dadurch stimmt sie
   auch beim Spulen. Pokémon-Daten liegen fest im Tool (kqdata.js). */
(function(){
  const T=HBW.create({key:'kq',title:'Kategorie-Quiz',icon:'🧩',menu:true,
    desc:'Zu zweit drehen: Sie stellt die Kategorien, du nennst ein passendes Pokémon. Beim Dreh merkt sich das Tool jeden Tipp, danach legt es alles synchron über dein Video.'});
  const $=T.$,esc=HBW.esc,view=T.view;
  const TY=window.KQ_TYPES,CO=window.KQ_COLORS;
  const COL={black:['Schwarz','#2f2f33'],blue:['Blau','#3b82f6'],brown:['Braun','#8d5a2b'],gray:['Grau','#9ca3af'],green:['Grün','#43a047'],
    pink:['Rosa','#f472b6'],purple:['Lila','#8e44ad'],red:['Rot','#e53935'],white:['Weiß','#f1f1f1'],yellow:['Gelb','#fdd835']};
  const ALL=window.KQ_DATA.map(r=>{const s=r.slice(6,12);return{id:r[0],name:r[1],h:r[2]/10,w:r[3]/10,t:r[5]<0?[TY[r[4]]]:[TY[r[4]],TY[r[5]]],
    s,bst:s.reduce((a,b)=>a+b,0),gen:r[12],color:CO[r[13]],stage:r[14],evo:!!r[15],forms:r[16],leg:r[17]};});
  const BY=new Map(ALL.map(p=>[p.id,p]));
  const N=6,POP=2600,LAND=2100,BANOUT=300;   // Pop-in-Dauer, Zeitpunkt der Landung im Feld, Ausblenden des Banners (ms)

  /* ---------- Typen-Tabelle (Angriff → Verteidigung) ---------- */
  const ATK={normal:{rock:.5,ghost:0,steel:.5},fire:{fire:.5,water:.5,grass:2,ice:2,bug:2,rock:.5,dragon:.5,steel:2},
    water:{fire:2,water:.5,grass:.5,ground:2,rock:2,dragon:.5},electric:{water:2,electric:.5,grass:.5,ground:0,flying:2,dragon:.5},
    grass:{fire:.5,water:2,grass:.5,poison:.5,ground:2,flying:.5,bug:.5,rock:2,dragon:.5,steel:.5},
    ice:{fire:.5,water:.5,grass:2,ice:.5,ground:2,flying:2,dragon:2,steel:.5},
    fighting:{normal:2,ice:2,poison:.5,flying:.5,psychic:.5,bug:.5,rock:2,ghost:0,dark:2,steel:2,fairy:.5},
    poison:{grass:2,poison:.5,ground:.5,rock:.5,ghost:.5,steel:0,fairy:2},ground:{fire:2,electric:2,grass:.5,poison:2,flying:0,bug:.5,rock:2,steel:2},
    flying:{electric:.5,grass:2,fighting:2,bug:2,rock:.5,steel:.5},psychic:{fighting:2,poison:2,psychic:.5,dark:0,steel:.5},
    bug:{fire:.5,grass:2,fighting:.5,poison:.5,flying:.5,psychic:2,ghost:.5,dark:2,steel:.5,fairy:.5},
    rock:{fire:2,ice:2,fighting:.5,ground:.5,flying:2,bug:2,steel:.5},ghost:{normal:0,psychic:2,ghost:2,dark:.5},dragon:{dragon:2,steel:.5,fairy:0},
    dark:{fighting:.5,psychic:2,ghost:2,dark:.5,fairy:.5},steel:{fire:.5,water:.5,electric:.5,ice:2,rock:2,steel:.5,fairy:2},
    fairy:{fire:.5,fighting:2,poison:.5,dragon:2,dark:2,steel:.5}};
  const eff=(a,ts)=>ts.reduce((m,d)=>m*(ATK[a][d]??1),1);

  /* ---------- kleine Helfer ---------- */
  const rnd=a=>a[Math.floor(Math.random()*a.length)];
  const rint=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
  const rstep=(a,b,st)=>a+Math.floor(Math.random()*(Math.floor((b-a)/st+1e-9)+1))*st;
  const fm=v=>HBW.num(v,1)+' m',fkg=v=>(v<10?HBW.num(v,1):HBW.num(v,0))+' kg';
  const ty=t=>`<span class="kq-ty" style="--c:${HBW.TYPES[t][1]}">${HBW.TYPES[t][0]}</span>`;
  const tys=ts=>ts.map(ty).join('');
  const colChip=c=>`<span class="kq-col" style="--c:${COL[c][1]}"></span>${COL[c][0]}`;
  const letter=n=>String(n||'').normalize('NFD').replace(/[̀-ͯ]/g,'').charAt(0).toUpperCase();
  const sameCombo=(a,b)=>a.length===b.length&&[...a].sort().join()===[...b].sort().join();
  const SPR=id=>HBW.SPR+id+'.png',ART=id=>HBW.art(id);
  const mini=id=>`<img class="kq-mini" src="${ART(id)}" alt="">`;
  /* große Bild-Gleichung für Vergleichs-Kategorien: [Pokémon] < [?] < [Pokémon] */
  const vRef=(id,val)=>`<div class="kq-vr"><img class="kq-va" src="${ART(id)}" alt=""><b class="hbw-t">${esc(BY.get(id).name)}</b><i>${val}</i></div>`;
  const vOp=o=>`<div class="kq-vo hbw-t">${o}</div>`,vQ='<div class="kq-vq hbw-t">?</div>';
  const STATN=['KP','Angriff','Verteidigung','Sp.-Angriff','Sp.-Verteidigung','Initiative'];
  const STATT=['Mehr KP','Mehr Angriff','Mehr Verteidigung','Mehr Sp.-Angriff','Mehr Sp.-Verteidigung','Schneller'];
  const EFF={weak4:['4-fach schwach gegen','4×'],weak2:['Schwach gegen','2×'],immune:['Immun gegen','0×'],resist:['Resistiert','½×'],resist4:['Doppelt resistent gegen','¼×'],neutral:['Neutral gegen','1×']};
  const EFFV={weak4:4,weak2:2,immune:0,resist:.5,resist4:.25,neutral:1};
  const EVO={base:'Basis-Pokémon',middle:'Mittlere Entwicklung',final:'Finale Entwicklung',noEvo:'Entwickelt sich nicht',canEvolve:'Kann sich entwickeln'};
  const evoOf=p=>p.stage===0&&!p.evo?'noEvo':p.stage===0?'base':p.evo?'middle':'final';
  const evoTxt=p=>({noEvo:'entwickelt sich nicht',base:'Basis · entwickelt sich',middle:'Mittlere Stufe',final:'Finale Stufe'})[evoOf(p)];
  function range(key,minD,maxD,st){
    const v=rnd(ALL)[key],d=rstep(minD,maxD,st),dec=st<1?1:0;
    const lo=Math.max(0,Math.floor((v-Math.random()*d)/st)*st);
    return{min:+lo.toFixed(dec),max:+(lo+d).toFixed(dec)};
  }
  function refPair(key,minD,maxD){
    for(let k=0;k<40;k++){const lo=rnd(ALL),c=ALL.filter(p=>p[key]-lo[key]>=minD&&p[key]-lo[key]<=maxD);if(c.length)return{lo:lo.id,hi:rnd(c).id};}
    return null;
  }

  /* ---------- Kategorien: make() würfelt eine Vorgabe (speicherbar), build() macht daraus Text, Filter, Beleg ---------- */
  const KINDS=[
    {k:'height',l:'Größenbereich',on:1,make:()=>Object.assign({k:'height'},range('h',.5,1.2,.1)),
      build:c=>({head:'Größe',text:`${fm(c.min)} bis ${fm(c.max)} groß`,cell:`${HBW.num(c.min,1)}–${fm(c.max)}`,f:p=>p.h>=c.min&&p.h<=c.max,proof:p=>[`📏 ${fm(p.h)}`]})},
    {k:'weight',l:'Gewichtsbereich',on:1,make:()=>Object.assign({k:'weight'},range('w',10,80,1)),
      build:c=>({head:'Gewicht',text:`${fkg(c.min)} bis ${fkg(c.max)} schwer`,cell:`${HBW.num(c.min,0)}–${fkg(c.max)}`,f:p=>p.w>=c.min&&p.w<=c.max,proof:p=>[`⚖️ ${fkg(p.w)}`]})},
    {k:'primaryType',l:'Primärtyp',on:1,make:()=>({k:'primaryType',t:rnd(TY)}),
      build:c=>({head:'Primärtyp',text:`Primärtyp ${ty(c.t)}`,cell:ty(c.t),f:p=>p.t.length===2&&p.t[0]===c.t,proof:p=>[tys(p.t)]})},
    {k:'secondaryType',l:'Sekundärtyp',on:1,make:()=>({k:'secondaryType',t:rnd(TY)}),
      build:c=>({head:'Sekundärtyp',text:`Sekundärtyp ${ty(c.t)}`,cell:ty(c.t),f:p=>p.t.length===2&&p.t[1]===c.t,proof:p=>[tys(p.t)]})},
    {k:'monoType',l:'Monotyp',on:1,make:()=>({k:'monoType',t:rnd(TY)}),
      build:c=>({head:'Nur ein Typ',text:`Monotyp ${ty(c.t)}`,cell:ty(c.t),f:p=>p.t.length===1&&p.t[0]===c.t,proof:p=>[tys(p.t)]})},
    {k:'color',l:'Hauptfarbe',on:1,make:()=>({k:'color',c:rnd(CO)}),
      build:c=>({head:'Hauptfarbe',text:`Hauptfarbe ${colChip(c.c)}`,cell:colChip(c.c),f:p=>p.color===c.c,proof:p=>[colChip(p.color)]})},
    {k:'forms',l:'Mindestens X Formen',on:1,make:()=>({k:'forms',n:rint(3,8)}),
      build:c=>({head:'Formen',text:`Mindestens ${c.n} Formen`,cell:`≥ ${c.n} Formen`,f:p=>p.forms>=c.n,proof:p=>[`🔁 ${p.forms} Formen`]})},
    {k:'effect',l:'Typen-Effektivität',on:1,make:()=>({k:'effect',a:rnd(TY),m:rnd(Object.keys(EFF))}),
      build:c=>({head:EFF[c.m][0],text:`${EFF[c.m][0]} ${ty(c.a)}`,cell:ty(c.a),f:p=>eff(c.a,p.t)===EFFV[c.m],
        proof:p=>{const m=eff(c.a,p.t);return[`${ty(c.a)} wirkt ${m===.5?'½':m===.25?'¼':m}×`,tys(p.t)];}})},
    {k:'bst',l:'Basiswert-Bereich',on:1,make:()=>Object.assign({k:'bst'},range('bst',30,90,5)),
      build:c=>({head:'Basiswerte',text:`Basiswerte ${c.min} bis ${c.max}`,cell:`${c.min}–${c.max}`,f:p=>p.bst>=c.min&&p.bst<=c.max,proof:p=>[`BST ${p.bst}`]})},
    {k:'dual',l:'Doppeltyp-Kombination',on:1,make:()=>{const a=rnd(TY);let b=rnd(TY);while(b===a)b=rnd(TY);return{k:'dual',a,b};},
      build:c=>({head:'Typ-Kombi',text:`Typ ${ty(c.a)}${ty(c.b)}`,cell:ty(c.a)+ty(c.b),f:p=>sameCombo(p.t,[c.a,c.b]),proof:p=>[tys(p.t)]})},
    {k:'dex',l:'Pokédex-Bereich',on:1,make:()=>{const a=rint(1,985);return{k:'dex',a,b:a+rint(20,40)};},
      build:c=>({head:'Pokédex',text:`Pokédex #${c.a} bis #${c.b}`,cell:`#${c.a}–#${c.b}`,f:p=>p.id>=c.a&&p.id<=c.b,proof:p=>[`#${p.id}`]})},
    {k:'cmpH',l:'Größer/kleiner als Pokémon',on:1,make:()=>{const r=refPair('h',.5,1.2);return r&&Object.assign({k:'cmpH'},r);},
      build:c=>{const lo=BY.get(c.lo),hi=BY.get(c.hi);return{head:'Größe',text:`Größer als ${esc(lo.name)}, kleiner als ${esc(hi.name)}`,
        cell:`${mini(lo.id)}<b>&lt; ? &lt;</b>${mini(hi.id)}`,vis:vRef(lo.id,fm(lo.h))+vOp('&lt;')+vQ+vOp('&lt;')+vRef(hi.id,fm(hi.h)),refs:[[lo.id,fm(lo.h)],[hi.id,fm(hi.h)]],f:p=>p.h>lo.h&&p.h<hi.h,proof:p=>[`📏 ${fm(p.h)}`]};}},
    {k:'cmpW',l:'Schwerer/leichter als Pokémon',on:1,make:()=>{const r=refPair('w',10,80);return r&&Object.assign({k:'cmpW'},r);},
      build:c=>{const lo=BY.get(c.lo),hi=BY.get(c.hi);return{head:'Gewicht',text:`Schwerer als ${esc(lo.name)}, leichter als ${esc(hi.name)}`,
        cell:`${mini(lo.id)}<b>&lt; ? &lt;</b>${mini(hi.id)}`,vis:vRef(lo.id,fkg(lo.w))+vOp('&lt;')+vQ+vOp('&lt;')+vRef(hi.id,fkg(hi.w)),refs:[[lo.id,fkg(lo.w)],[hi.id,fkg(hi.w)]],f:p=>p.w>lo.w&&p.w<hi.w,proof:p=>[`⚖️ ${fkg(p.w)}`]};}},
    {k:'same',l:'Selber Typ wie Pokémon',on:1,make:()=>({k:'same',r:rnd(ALL).id}),
      build:c=>{const r=BY.get(c.r);return{head:'Gleicher Typ',text:`Selber Typ wie ${esc(r.name)}`,cell:`${mini(r.id)}<b>= Typ</b>`,vis:vRef(r.id,tys(r.t))+vOp('=')+vQ,refs:[[r.id,tys(r.t)]],
        f:p=>p.id!==r.id&&sameCombo(p.t,r.t),proof:p=>[tys(p.t)]};}},
    {k:'stat',l:'Mehr Statuswert als Pokémon',on:1,make:()=>({k:'stat',r:rnd(ALL).id,s:rint(0,5)}),
      build:c=>{const r=BY.get(c.r);return{head:STATT[c.s],text:`${STATT[c.s]} als ${esc(r.name)}`,cell:`${mini(r.id)}<b>${c.s===5?'schneller':'mehr '+STATN[c.s]}</b>`,
        vis:vRef(r.id,`${STATN[c.s]} ${r.s[c.s]}`)+vOp('&lt;')+vQ,refs:[[r.id,`${STATN[c.s]} ${r.s[c.s]}`]],f:p=>p.s[c.s]>r.s[c.s],proof:p=>[`${STATN[c.s]} ${p.s[c.s]}`]};}},
    {k:'letter',l:'Anfangsbuchstabe',on:1,make:()=>({k:'letter',l:rnd([...new Set(ALL.map(p=>letter(p.name)))].filter(x=>/[A-Z]/.test(x)))}),
      build:c=>({head:'Anfangsbuchstabe',text:`Beginnt mit „${c.l}“`,cell:`<span class="kq-big">${c.l}</span>`,f:p=>letter(p.name)===c.l,
        proof:p=>[`<b class="kq-hl">${esc(p.name.charAt(0))}</b>${esc(p.name.slice(1))}`]})},
    {k:'gen',l:'Generation',on:0,make:()=>({k:'gen',g:rint(1,9)}),
      build:c=>({head:'Generation',text:`Aus Generation ${c.g}`,cell:`Gen ${c.g}`,f:p=>p.gen===c.g,proof:p=>[`Gen ${p.gen}`]})},
    {k:'evo',l:'Entwicklungsstufe',on:0,make:()=>({k:'evo',m:rnd(Object.keys(EVO))}),
      build:c=>({head:'Entwicklung',text:EVO[c.m],cell:EVO[c.m],f:p=>c.m==='canEvolve'?p.evo:evoOf(p)===c.m,proof:p=>[evoTxt(p)]})}
  ];
  const KBY=Object.fromEntries(KINDS.map(x=>[x.k,x]));
  const ccache=new Map();
  function cat(spec){
    const key=JSON.stringify(spec);if(ccache.has(key))return ccache.get(key);
    const c=KBY[spec.k].build(spec);c.matches=ALL.filter(c.f);
    c.example=c.matches[0]||null;   // fest (niedrigste Dex-Nr.), damit es beim Spulen gleich bleibt
    ccache.set(key,c);return c;
  }

  /* ---------- Zustand ---------- */
  const DEF={mode:'live',en:Object.fromEntries(KINDS.map(x=>[x.k,!!x.on])),ch:[],ev:[],off:0,hook:'SCHAFFST DU 6/6?',res:true,snd:true,sndLive:false,vol:70,saved:{},showStage:null,ex:true,lay:{shorts:{},video:{}},layT:{},look:'stack',dir:'h',fx:'pixel',alt:true,sess:null,runs:[],cur:null,shotAt:0};
  let S=T.load(DEF);S.en=Object.assign({},DEF.en,S.en);S.lay=Object.assign({shorts:{},video:{}},S.lay);S.layT=S.layT||{};
  /* Jeder Dreh ist eine Karte (S.runs). Die geladene Karte (S.cur) wird bei jeder Änderung mitgespeichert. */
  const save=()=>{if(S.cur){const r=S.runs.find(x=>x.id===S.cur);if(r)try{Object.assign(r,pack(),{id:r.id,at:r.at,name:r.name});}catch(_){}}
    const c=T.load({});T.save(Object.assign(c,S));};
  let run=false,t0=0,act=null;          // Dreh: läuft? Startzeit, aktives Feld
  let vplay=false,vt=0,vlast=0;         // Fertigstellen ohne Video: eigene Uhr
  let big=false,started=false;

  /* ---------- Sitzung: an einem Drehtag keine Vorgabe doppelt (z. B. zweimal Anfangsbuchstabe O),
     und Kategorien, die schon oft dran waren, kommen seltener. Neue Sitzung automatisch nach 12 h Pause. ---------- */
  const SESS_GAP=12*3600e3;
  function sess(){const z=S.sess;if(!z||Date.now()-z.t>SESS_GAP)return{t:Date.now(),n:0,used:[],kc:{}};return z;}
  function sigs(sp){switch(sp.k){
    case'letter':return['L'+sp.l];case'primaryType':case'secondaryType':case'monoType':return[sp.k+sp.t];case'color':return['C'+sp.c];
    case'forms':return['F'+sp.n];case'effect':return['E'+sp.a+sp.m];case'dual':return['D'+[sp.a,sp.b].sort().join()];case'gen':return['G'+sp.g];case'evo':return['V'+sp.m];
    case'dex':return['X'+Math.floor(sp.a/60)];case'cmpH':case'cmpW':return['R'+sp.lo,'R'+sp.hi];case'same':return['R'+sp.r,'S'+BY.get(sp.r).t.slice().sort().join()];
    case'stat':return['R'+sp.r];case'height':return['H'+Math.round(sp.min*2)];case'weight':return['W'+Math.round(sp.min/20)];case'bst':return['B'+Math.round(sp.min/40)];}
    return[];}
  const fresh=(sp,usedS)=>sigs(sp).every(x=>!usedS.has(x));
  function pickKind(kinds,kc){   // seltener genutzte Kategorien bevorzugen
    const w=kinds.map(k=>1/(1+1.5*(kc[k.k]||0))),sum=w.reduce((a,b)=>a+b,0);let r=Math.random()*sum;
    for(let i=0;i<kinds.length;i++){r-=w[i];if(r<=0)return kinds[i];}return kinds[kinds.length-1];}
  function newChallenge(){
    const kinds=KINDS.filter(x=>S.en[x.k]);
    if(kinds.length<N){T.status('Bitte mindestens 6 Kategorien aktivieren.');return false;}
    const z=sess(),usedS=new Set(z.used);
    const ch=[],used=new Set();
    for(let a=0;a<1500&&ch.length<N;a++){
      const kd=pickKind(kinds,z.kc);if(used.has(kd.k))continue;const sp=kd.make();if(!sp)continue;
      if(a<1100&&!fresh(sp,usedS))continue;
      const n=cat(sp).matches.length;if(n<3||n>450)continue;used.add(kd.k);ch.push(sp);
    }
    if(ch.length<N){T.status('Konnte keine passende Challenge würfeln – mehr Kategorien aktivieren.');return false;}
    S.ch=ch;S.ev=[];S.off=0;act=null;save();return true;
  }
  function reroll(i){
    const used=new Set(S.ch.map((c,j)=>j!==i&&c.k)),kinds=KINDS.filter(x=>S.en[x.k]&&!used.has(x.k));
    const usedS=new Set(sess().used);
    for(let a=0;a<800;a++){const sp=rnd(kinds).make();if(!sp)continue;if(a<600&&!fresh(sp,usedS))continue;const n=cat(sp).matches.length;if(n>=3&&n<=450){S.ch[i]=sp;save();return;}}
  }

  /* ---------- Ereignisse → Zustand eines Feldes zur Zeit t ---------- */
  function boxAt(i,t){
    let r=null,a=null;
    for(const e of S.ev){if(e.i!==i||e.t>t)continue;if(e.a==='rev'&&(r===null||e.t>=r.t))r=e;if(e.a==='ans')a=e;}
    if(a&&r&&a.t<r.t)a=null;if(a&&!r)r={t:a.t};
    return{r,a};
  }
  const sortEv=()=>S.ev.sort((x,y)=>x.t-y.t);

  /* ---------- Ton (WebAudio, keine Dateien) ---------- */
  let AC=null;
  function ac(){if(AC&&AC.__dead)AC=null;if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC;}
  function tone(f,d,type,g,at,f2){const c=ac();if(!c)return;const o=c.createOscillator(),v=c.createGain(),s=c.currentTime+(at||0);
    o.type=type||'sine';o.frequency.setValueAtTime(f,s);if(f2)o.frequency.exponentialRampToValueAtTime(f2,s+d);
    v.gain.setValueAtTime(0,s);v.gain.linearRampToValueAtTime(g,s+.012);v.gain.exponentialRampToValueAtTime(.0008,s+d);
    o.connect(v).connect(c.destination);o.start(s);o.stop(s+d+.05);}
  function beep(){tone(1000,.35,'sine',.9);}
  function sfx(kind){
    const V=(S.vol??70)/100*.5;if(!V)return;
    if(kind==='rev'){tone(300,.22,'triangle',V*.7,0,900);tone(900,.12,'sine',V*.4,.16,1400);}
    else if(kind==='ok'){tone(880,.16,'triangle',V);tone(1320,.3,'triangle',V,.11);}
    else if(kind==='no'){tone(180,.35,'sawtooth',V*.5,0,110);tone(150,.35,'square',V*.25,.05,100);}
    else if(kind==='land'){tone(520,.1,'sine',V*.8,0,260);}
    else if(kind==='win'){[523,659,784,1047].forEach((f,k)=>tone(f,.35,'triangle',V*.8,k*.12));tone(1047,.7,'sine',V*.5,.5);}
    else if(kind==='end'){tone(440,.25,'triangle',V*.6);tone(330,.4,'triangle',V*.6,.18);}
  }

  /* ---------- Bühne ---------- */
  const vid=document.createElement('video');vid.className='kq-vid';vid.playsInline=true;vid.setAttribute('playsinline','');vid.preload='auto';vid.hidden=true;
  T.stage.insertBefore(vid,T.layer);
  T.layer.innerHTML=`<div class="kq-panel" data-l="panel">${Array.from({length:N},(_,i)=>`<div class="kq-cell" data-i="${i}"></div>`).join('')}</div>
    <div class="kq-count hbw-t" data-l="count"></div><div class="kq-ban" data-l="ban"></div><div class="kq-pop" data-l="pop"></div><div class="kq-exb" data-l="ex"></div><div class="kq-stack" data-l="stack"></div><div class="kq-hook hbw-t" data-l="hook"></div>`;
  const EL={cells:[...T.layer.querySelectorAll('.kq-cell')],count:T.layer.querySelector('.kq-count'),ban:T.layer.querySelector('.kq-ban'),
    pop:T.layer.querySelector('.kq-pop'),ex:T.layer.querySelector('.kq-exb'),stack:T.layer.querySelector('.kq-stack'),hook:T.layer.querySelector('.kq-hook'),panel:T.layer.querySelector('.kq-panel')};
  const EXIN=500;   // „z. B.“ erscheint 0,5 s nach einer falschen Antwort
  const BALL=`<svg class="kq-ball" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#fff" stroke="#111" stroke-width="3"/><path d="M2 20a18 18 0 0 1 36 0z" fill="#e53935" stroke="#111" stroke-width="3"/><circle cx="20" cy="20" r="6" fill="#fff" stroke="#111" stroke-width="3"/></svg>`;
  let force=false;
  function put(el,key,html,since,t){
    if(el._k===key&&!force)return;el._k=key;el.innerHTML=html;
    el.style.setProperty('--e',Math.max(0,Math.min(600000,t-since))+'ms');
  }
  const chips=arr=>`<div class="kq-chips">${arr.map(x=>`<span class="kq-chip">${x}</span>`).join('')}</div>`;
  function banCard(c,kick,out){
    return `<div class="kq-bcard${out?' out':''}${c.vis?' vis':''}"><div class="kq-kick">${kick}</div>`+
      (c.vis?`<div class="kq-vis">${c.vis}</div><div class="kq-btxt small hbw-t">${c.text}</div>`:`<div class="kq-btxt hbw-t">${c.text}</div>`)+'</div>';}
  const banHtml=(bi,out)=>{const c=cat(S.ch[bi]);return banCard(c,`Kategorie ${bi+1}/${N} · ${c.head}`,out);};
  /* Artwork im Pop-in: Erscheinen (Pop / Pixel / Silhouette) + Effekt für richtig (Glitzer-Ring, Funken) oder falsch (Glitch, Riss, grau) */
  const CRACK='<svg class="kq-crack" viewBox="0 0 100 100" preserveAspectRatio="none"><g><path pathLength="1" d="M46 4 L54 24 L42 40 L58 56 L45 74 L53 96"/><path pathLength="1" d="M42 40 L26 47 L16 44"/><path pathLength="1" d="M58 56 L73 61 L84 72"/></g></svg>';
  function artHtml(id,ok){const src=ART(id);
    const inner=S.fx==='pixel'?`<canvas class="kq-ai kq-pxc" width="475" height="475" data-id="${id}"></canvas>`
      :S.fx==='sil'?`<img class="kq-ai kq-silb" src="${src}" alt=""><img class="kq-ai kq-silc" src="${src}" alt="">`:`<img class="kq-ai" src="${src}" alt="">`;
    const fx=ok?`<div class="kq-ring"></div><div class="kq-sparks">${Array.from({length:10},(_,k)=>`<i style="--k:${k}"></i>`).join('')}</div>`:CRACK;
    return `<div class="kq-part${ok?'':' kq-wrong'}">${inner}${fx}</div>`;}
  const IMG=new Map();const getImg=id=>{let i=IMG.get(id);if(!i){i=new Image();i.src=ART(id);IMG.set(id,i);}return i;};
  const PXL=[40,28,19,12,7,4,2,1];let pxTmp=null;
  function pxDraw(cv,e){   // Pixel-Zusammensetzen: grobe Blöcke → scharf, rein über die Zeit seit dem Pop-in
    const img=getImg(+cv.dataset.id);if(!img.complete||!img.naturalWidth){img.onload=()=>{force=true;};return;}
    const lv=Math.max(0,Math.min(PXL.length-1,Math.floor(e/85)));if(cv._lv===lv)return;cv._lv=lv;
    const W=cv.width,x=cv.getContext('2d'),b=PXL[lv];x.clearRect(0,0,W,W);
    if(b===1){x.imageSmoothingEnabled=true;x.drawImage(img,0,0,W,W);return;}
    const n=Math.max(2,Math.round(W/b));if(!pxTmp)pxTmp=document.createElement('canvas');pxTmp.width=pxTmp.height=n;
    const tx=pxTmp.getContext('2d');tx.clearRect(0,0,n,n);tx.drawImage(img,0,0,n,n);x.imageSmoothingEnabled=false;x.drawImage(pxTmp,0,0,n,n,0,0,W,W);
  }
  function popHtml(i,a){const c=cat(S.ch[i]),p=a.id?BY.get(a.id):null;let h;
    if(a.ok)h=`${artHtml(p.id,true)}<div class="kq-pname hbw-t">${esc(p.name)}</div>${chips(c.proof(p))}`;
    else h=`${p?artHtml(p.id,false):''}<div class="kq-stamp hbw-t">✗</div>
          <div class="kq-pname hbw-t">${p?esc(p.name)+' passt nicht':'Keine Antwort'}</div>${p?chips(c.proof(p)):''}`;
    return `<div class="kq-pbox fx-${S.fx}${a.ok?'':' no'}${p?'':' none'}">${h}</div>`;}
  const exHtml=ex=>`<div class="kq-exc"><span class="kq-exl">z. B.</span>${mini(ex.id)}<b class="hbw-t">${esc(ex.name)}</b></div>`;
  /* „Auch richtig“: 1–2 weitere passende Pokémon, fest pro Antwort (gleiche Auswahl beim Spulen) */
  function alts(c,id){const L=c.matches.filter(p=>p.id!==id);if(!L.length)return[];const i1=(id*31)%L.length;
    if(L.length<2)return[L[i1]];const i2=(i1+Math.floor(L.length/2))%L.length;return[L[i1],L[i2===i1?(i1+1)%L.length:i2]];}
  const altHtml=al=>`<div class="kq-exc alt"><span class="kq-exl">z. B. auch richtig</span><div class="kq-alts">${al.map(p=>`<div>${mini(p.id)}<b class="hbw-t">${esc(p.name)}</b></div>`).join('')}</div></div>`;
  const EXOK=800,EXLEN=2100;

  /* Flugziel des Pop-ins: genau der Kreis im Stapel (bzw. das Feld im Raster), in dem das Pokémon landet */
  function aim(i,n){
    const box=EL.pop.querySelector('.kq-pbox');if(!box)return;
    const art=box.querySelector('.kq-part,.kq-stamp');const pr=EL.pop.getBoundingClientRect(),ps=pr.width/(EL.pop.offsetWidth||1);
    if(!pr.width||!art)return;
    let cx,cy,d;
    if(S.look==='stack'){const sr=EL.stack.getBoundingClientRect(),R=T.stage.getBoundingClientRect(),v=lay()['stack']||{},sc=v.s||1;
      const u=Math.min(R.width,R.height)/100*sc;d=12.5*u;const step=d-5.2*u;
      if(S.dir==='v'){cx=sr.left+d/2;cy=sr.top+n*step+d/2;}else{cx=sr.left+n*step+d/2;cy=sr.top+d/2;}}
    else{const c=EL.cells[i].getBoundingClientRect();cx=c.left+c.width/2;cy=c.top+c.height/2;d=Math.min(c.width,c.height)*.85;}
    // alles in Koordinaten des Pop-Elements (dessen eigene Verschiebung/Größe aus „Anordnen“ herausrechnen)
    const ax=box.offsetLeft+box.offsetWidth/2,ay=box.offsetTop+art.offsetTop+art.offsetHeight/2,as=Math.max(1,Math.min(art.offsetHeight,box.offsetWidth*.78));
    const tx=(cx-pr.left)/ps,ty=(cy-pr.top)/ps;
    box.style.transformOrigin=`${box.offsetWidth/2}px ${ay-box.offsetTop}px`;
    box.style.setProperty('--fx',(tx-ax).toFixed(1)+'px');box.style.setProperty('--fy',(ty-ay).toFixed(1)+'px');
    box.style.setProperty('--fs',(d/ps/as).toFixed(3));
  }

  function render(t,live){
    if(!S.ch.length){for(const k of['count','ban','pop','ex','hook','stack'])put(EL[k],'',' ',0,t);EL.cells.forEach(c=>put(c,'e','<span class="kq-q hbw-t">?</span>',0,t));return;}
    let correct=0,done=0,firstRev=Infinity,lastLand=-1,cur=null,popI=null;
    const B=[];
    for(let i=0;i<N;i++){const b=boxAt(i,t);B.push(b);
      if(b.r&&b.r.t<firstRev)firstRev=b.r.t;
      if(b.a){done++;const land=b.a.t+LAND;if(t>=land&&b.a.ok)correct++;lastLand=Math.max(lastLand,land);if(t<b.a.t+POP&&(popI===null||b.a.t>B[popI].a.t))popI=i;}
      else if(b.r&&(cur===null||b.r.t>B[cur].r.t))cur=i;}
    // Felder
    EL.cells.forEach((el,i)=>{const b=B[i],c=cat(S.ch[i]);
      if(b.a&&t>=b.a.t+LAND){
        if(b.a.ok)put(el,'ok'+b.a.id,`<img class="kq-cart" src="${ART(b.a.id)}" alt="">`,b.a.t+LAND,t);
        else put(el,'no'+b.a.id,`${b.a.id?`<img class="kq-cart kq-dim" src="${ART(b.a.id)}" alt="">`:''}<span class="kq-x hbw-t">✗</span>`,b.a.t+LAND,t);
        el.className='kq-cell '+(b.a.ok?'ok':'no');}
      else if(b.r){put(el,'act',`<div class="kq-ch">${c.head}</div><div class="kq-cv">${c.cell}</div>`,b.r.t,t);el.className='kq-cell act'+(i===cur&&!b.a?' cur':'');}
      else{put(el,'q','<span class="kq-q hbw-t">?</span>',0,t);el.className='kq-cell';}
    });
    // Zähler
    const all=done===N&&t>=lastLand;
    put(EL.count,'c'+correct+(all?'a':''),`<span class="kq-cn${all&&correct===N?' win':''}">${correct}/${N}</span>${BALL}`,correct?Math.max(...B.filter(b=>b.a&&b.a.ok&&t>=b.a.t+LAND).map(b=>b.a.t+LAND)):0,t);
    EL.count.classList.toggle('win',all&&correct===N);
    // Stapel: jede beantwortete Kategorie landet als Kreis oben links, am Ende zieht er sich zur Team-Reihe auseinander
    if(S.look==='stack'){
      const items=B.filter(b=>b.a&&t>=b.a.t+LAND).sort((x,y)=>x.a.t-y.a.t),end=all&&t>=lastLand+400,last=items.length?items[items.length-1].a.t+LAND:0;
      const key='s'+S.dir+items.map(b=>b.a.id+(b.a.ok?'o':'x')).join(',')+(end?'E':'')+correct;
      const h=items.map((b,j)=>`<div class="kq-sc${b.a.ok?'':' no'}${!end&&j===items.length-1?' nw':''}" style="--i:${j}">${b.a.id?`<img src="${ART(b.a.id)}" alt="">`:''}${b.a.ok?'':'<span class="x hbw-t">✗</span>'}</div>`).join('');
      put(EL.stack,key,h+`<span class="kq-scn hbw-t${end&&correct===N?' win':''}">${correct}/${N}</span>`,end?lastLand+400:last,t);
      EL.stack.className='kq-stack '+S.dir+(end?' end':'');}
    // Banner mit der Kategorie
    const bi=cur!==null?cur:(()=>{let j=null;B.forEach((b,i)=>{if(b.a&&t<b.a.t+BANOUT&&(j===null||b.a.t>B[j].a.t))j=i;});return j;})();
    if(bi!==null){const b=B[bi],out=!!b.a;put(EL.ban,'b'+bi+(out?'o':''),banHtml(bi,out),out?b.a.t:b.r.t,t);}
    else put(EL.ban,'',' ',0,t);
    // Pop-in mit Beleg
    if(popI!==null){const a=B[popI].a,k='p'+popI+'_'+a.t,ch=EL.pop._k!==k||force;put(EL.pop,k,popHtml(popI,a),a.t,t);
      if(ch)aim(popI,B.filter(b=>b.a&&b.a.t<a.t).length);}
    else put(EL.pop,'',' ',0,t);
    if(popI!==null&&S.fx==='pixel'){const cv=EL.pop.querySelector('.kq-pxc');if(cv)pxDraw(cv,t-B[popI].a.t);}
    // Ecke: bei Falsch „z. B.“ (ein Pokémon, das gepasst hätte), bei Richtig „Auch richtig“ (1–2 weitere)
    let exI=null;B.forEach((b,i)=>{if(b.a&&t>=b.a.t&&(exI===null||b.a.t>B[exI].a.t))exI=i;});   // nur zur jüngsten Antwort
    if(exI!==null){const a=B[exI].a,st=a.t+(a.ok?EXOK:EXIN);if(!(a.ok?S.alt:S.ex)||t<st||t>=st+EXLEN)exI=null;}
    if(exI!==null){const a=B[exI].a,c=cat(S.ch[exI]);
      if(a.ok){const al=alts(c,a.id);if(al.length)put(EL.ex,'a'+exI+'_'+a.t,altHtml(al),a.t+EXOK,t);else put(EL.ex,'',' ',0,t);}
      else if(c.example)put(EL.ex,'x'+exI+'_'+a.t,exHtml(c.example),a.t+EXIN,t);else put(EL.ex,'',' ',0,t);}
    else put(EL.ex,'',' ',0,t);
    // Einstieg / Ergebnis
    if(all&&S.res&&t>=lastLand+400)put(EL.hook,'res'+correct,`<span class="kq-res${correct===N?' win':''}">${correct===N?'GESCHAFFT!':correct+' VON '+N}</span>`,lastLand+400,t);
    else if(S.hook&&t>=0&&t<firstRev&&(!live||run))put(EL.hook,'hook'+S.hook,`<span class="kq-hk">${esc(S.hook)}</span>`,0,t);
    else put(EL.hook,'',' ',0,t);
    force=false;
  }

  /* ---------- Uhr + Schleife ---------- */
  const hasVid=()=>!!vid.src&&S.mode==='post';
  function now(){
    if(S.mode==='live')return run?performance.now()-t0:(S.ev.length?S.ev[S.ev.length-1].t+POP+1000:0);
    if(hasVid())return(vid.currentTime-S.off)*1000;
    if(vplay){const n=performance.now();vt+=n-vlast;vlast=n;}return vt;
  }
  const playing=()=>S.mode==='live'?run:(hasVid()?!vid.paused:vplay);
  let lastT=null,raf=0,lastPlay=null;
  function frame(){
    raf=0;if(!T.active)return;
    const t=now(),pl=playing();
    view.classList.toggle('kq-paused',!pl);
    if(!pl&&lastT!==null&&Math.abs(t-lastT)>1)force=true;   // beim Spulen alles neu zeichnen
    if(pl!==lastPlay){force=true;lastPlay=pl;}
    // Klänge beim Vorwärtslaufen
    if(pl&&!arr&&lastT!==null&&t>lastT&&t-lastT<600&&(S.mode==='post'?S.snd:S.sndLive)){
      for(const e of S.ev){
        if(e.a==='rev'&&e.t>lastT&&e.t<=t)sfx('rev');
        if(e.a==='ans'){if(e.t>lastT&&e.t<=t)sfx(e.ok?'ok':'no');if(e.t+LAND>lastT&&e.t+LAND<=t)sfx('land');}
      }
      const ans=S.ev.filter(e=>e.a==='ans');
      if(new Set(ans.map(e=>e.i)).size===N){const L=Math.max(...ans.map(e=>e.t))+LAND+400;
        if(L>lastT&&L<=t){const ok=[...Array(N).keys()].filter(i=>{const b=boxAt(i,Infinity);return b.a&&b.a.ok;}).length;sfx(ok===N?'win':'end');}}
    }
    if(arr){if(force)renderArr();}else render(t,S.mode==='live');lastT=t;
    if(S.mode==='post')postTick(t);else if(run)liveTick(t);
    raf=requestAnimationFrame(frame);
  }
  const loop=()=>{if(!raf)raf=requestAnimationFrame(frame);};

  /* ---------- Bedienung ---------- */
  const fmtT=ms=>{const neg=ms<0;ms=Math.abs(ms);const s=ms/1000,m=Math.floor(s/60);return(neg?'−':'')+m+':'+(s-m*60).toFixed(1).padStart(4,'0').replace('.',',');};
  T.group('Modus',`<div class="bar"><span class="seg" id="kq-mode"><button data-m="live">🎬 Dreh</button><button data-m="post">✂️ Fertigstellen</button></span></div>
    <p class="hint" id="kq-modeHint"></p>`);

  /* Dreh */
  const gCh=T.group('Challenge',`<div class="bar"><button class="pri" id="kq-new">🎲 Neue Challenge</button></div>
    <div class="bar"><span class="hint" id="kq-sess" style="margin:0"></span><button id="kq-sessNew">↺ Neue Sitzung</button></div><div id="kq-chList"></div>
    <details class="kq-kinds"><summary>Kategorien auswählen</summary><div id="kq-kinds"></div><div class="bar"><button id="kq-kAll">alle an</button><button id="kq-kNone">alle aus</button></div></details>`);
  const gRun=T.group('Dreh',`<div class="bar"><button class="pri big" id="kq-start">● Start (Piepton)</button><button id="kq-undo">↶ Letzten Tipp zurück</button><span id="kq-clock" class="kq-clock"></span></div>
    <p class="hint">Kamera zuerst starten, dann „● Start“: Das Handy piept – an diesem Ton werden Video und Einblendungen später ausgerichtet. Handy dafür nah genug an die Kamera halten.</p>
    <div class="kq-opgrid" id="kq-op"></div><div id="kq-ans"></div>
    <div class="bar"><label><input type="checkbox" id="kq-showStage"> Bühne anzeigen</label><label><input type="checkbox" id="kq-sndLive"> Klänge beim Dreh</label></div>`);
  /* Fertigstellen */
  const gVid=T.group('Video',`<div class="bar"><button class="pri" id="kq-vload">🎞 Video laden</button><input type="file" id="kq-vfile" accept="video/*" hidden><span class="hint" id="kq-vinfo">Noch kein Video – ohne Video läuft eine Probe-Uhr.</span></div>
    <div class="bar kq-trans"><button id="kq-home">⏮</button><button id="kq-m1">−1 s</button><button id="kq-m01">−0,1</button><button class="pri" id="kq-play">▶</button><button id="kq-p01">+0,1</button><button id="kq-p1">+1 s</button><span class="kq-clock" id="kq-vtime"></span></div>
    <input type="range" id="kq-scrub" min="0" max="1000" step="1" value="0" class="kq-scrub">
    <div class="bar"><button id="kq-big">⛶ Großansicht für die Aufnahme</button></div>
    <p class="hint">Aufnehmen: Großansicht, Bildschirmaufnahme starten, ▶. Danach in CapCut auf 9:16 zuschneiden.</p>`);
  const gSync=T.group('Synchronisieren',`<div class="bar">Piepton im Video bei <b class="kq-clock" id="kq-off"></b><button class="pri" id="kq-offHere">⤓ Ist hier</button><button id="kq-offM">−0,1</button><button id="kq-offP">+0,1</button></div>
    <p class="hint">Video an die Stelle spulen, an der der Piepton zu hören ist, dann „Ist hier“. Ab da laufen alle Einblendungen synchron.</p>`);
  const gFine=T.group('Feinschliff',`<p class="hint">Jede Einblendung einzeln verschieben. „⤓ hier“ setzt sie auf die aktuelle Videostelle – z. B. genau, wenn du das Pokémon aussprichst. Zeile antippen = dorthin spulen.</p><div id="kq-evList"></div>`);
  const gShow=T.group('Einblendungen',`<div class="bar"><label>Einstieg <input type="text" id="kq-hook" placeholder="leer = keiner" style="width:220px"></label></div>
    <div class="bar">Erscheinen <span class="seg" id="kq-fx"><button data-v="pixel">Pixel</button><button data-v="sil">Silhouette</button><button data-v="pop">Pop</button></span></div>
    <div class="bar">Darstellung <span class="seg" id="kq-look"><button data-v="stack">Stapel</button><button data-v="grid">Raster</button></span>
      <span id="kq-dirW">Richtung <span class="seg" id="kq-dir"><button data-v="h">waagrecht</button><button data-v="v">senkrecht</button></span></span></div>
    <div class="bar"><label><input type="checkbox" id="kq-res"> Ergebnis am Ende</label><label><input type="checkbox" id="kq-snd"> Klänge</label><label>Lautstärke <input type="range" id="kq-vol" min="0" max="100"></label></div>`);
  const gArr=T.group('Anordnen',`<div class="bar"><button class="pri" id="kq-arr">✥ Anordnen</button><label><input type="checkbox" id="kq-ex"> „z. B.“ bei Falsch</label><label><input type="checkbox" id="kq-alt"> „Auch richtig“ bei Richtig</label></div>
    <div id="kq-arrBox" hidden>
      <div class="bar"><span class="seg" id="kq-arrSel"></span></div>
      <div class="bar"><label>Kategorie-Karte ansehen <select id="kq-arrKind"></select></label><button id="kq-arrRoll">🎲 andere</button></div>
      <div class="bar"><label>Größe <input type="range" id="kq-arrS" min="50" max="160" step="1"></label><b id="kq-arrSv" class="kq-clock"></b><button id="kq-arrC">⇔ mittig</button><button id="kq-arrR">↺ Element</button><button id="kq-arrRA">↺ Alles</button></div>
      <div class="bar"><input type="text" id="kq-lName" placeholder="Vorlage, z. B. See links" style="width:180px"><button id="kq-lSave">Als Vorlage</button><select id="kq-lSel"></select><button id="kq-lLoad">Laden</button><button id="kq-lDel">Löschen</button></div>
    </div>
    <p class="hint">„Anordnen“ hält das Video an und zeigt alle Einblendungen auf einmal. Mit dem Finger verschieben, antippen wählt aus, darunter die Größe. Gilt fürs aktuelle Format (Shorts/Video) und wird mit dem Ablauf gespeichert.</p>`);
  /* beide */
  const gRuns=T.group('🎞 Gedrehte Abläufe',`<p class="hint">Jeder Dreh landet hier automatisch als Karte mit dem Team und der Startzeit – die passt zur Aufnahmezeit des Videos in deiner Fotos-App. Antippen = laden und weiterbearbeiten; Änderungen werden in der Karte gespeichert.</p>
    <div id="kq-cards" class="kq-cards"></div>
    <div class="bar"><button id="kq-exp">⇪ Geladenen Ablauf teilen</button><button id="kq-imp">Ablauf importieren</button><input type="file" id="kq-impF" accept=".json,application/json" hidden></div>
    <p class="hint">Nach dem Dreh: „teilen“ und per AirDrop aufs iPad schicken, dort „importieren“ – die Karte erscheint dann auch auf dem iPad.</p>`);
  const fl=document.createElement('div');fl.className='kq-float';fl.innerHTML='<button id="kq-fPlay">▶</button><button id="kq-fHome">⏮</button><button id="kq-fExit">✕</button>';view.appendChild(fl);

  function modeUI(){
    $('mode').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.m===S.mode));
    const live=S.mode==='live';
    [gCh,gRun].forEach(g=>g.hidden=!live);
    if(live)gRun.after(gRuns);else gVid.before(gRuns);   // Fertigstellen: Karten ganz oben, erst Dreh wählen[gVid,gSync,gFine,gShow,gArr].forEach(g=>g.hidden=live);if(live&&arr)setArr(false);
    $('modeHint').textContent=live?'Für das Handy beim Dreh: Raster bedienen, das Tool merkt sich jeden Tipp.':'Fürs iPad danach: Video laden, Piepton setzen, abspielen und aufnehmen.';
    vid.hidden=!hasVid();view.classList.toggle('kq-hasvid',hasVid());
    const small=Math.min(screen.width,screen.height)<600;
    const show=live?(S.showStage==null?!small:S.showStage):true;
    view.classList.toggle('kq-nostage',!show);$('showStage').checked=show;
    if(!live&&run)stop();
    force=true;T.fit();
  }
  $('mode').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(run&&b.dataset.m!=='live'&&!confirm('Der Dreh läuft noch. Beenden?'))return;S.mode=b.dataset.m;save();if(vid.src&&S.mode==='live')vid.pause();modeUI();evUI();});
  $('showStage').onchange=()=>{S.showStage=$('showStage').checked;save();modeUI();};
  $('sndLive').onchange=()=>{S.sndLive=$('sndLive').checked;save();};

  /* Challenge-Liste */
  function chUI(){
    const L=$('chList'),lock=run||S.ev.length>0;
    L.innerHTML=S.ch.length?S.ch.map((sp,i)=>{const c=cat(sp);return`<div class="kq-chRow"><b>${i+1}</b><span>${c.text}<i> · ${c.matches.length} passende</i></span><button data-r="${i}" ${lock?'disabled':''} title="Diese Kategorie neu würfeln">🎲</button></div>`;}).join('')
      :'<p class="hint">Noch keine Challenge – „Neue Challenge“ tippen.</p>';
    L.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{S.cur=null;reroll(+b.dataset.r);chUI();opUI();force=true;});
    $('kinds').innerHTML=KINDS.map(x=>`<label class="kq-kind"><input type="checkbox" data-k="${x.k}" ${S.en[x.k]?'checked':''}> ${x.l}</label>`).join('');
    $('kinds').querySelectorAll('input').forEach(c=>c.onchange=()=>{S.en[c.dataset.k]=c.checked;save();});
  }
  $('new').onclick=()=>{if(run)return;if(S.ev.length&&!S.cur&&!confirm('Neue Challenge? Der bisherige Ablauf wird ersetzt.'))return;
    S.cur=null;if(newChallenge()){save();cardsUI();T.status('');chUI();opUI();evUI();force=true;}};
  $('kAll').onclick=()=>{KINDS.forEach(x=>S.en[x.k]=true);save();chUI();};
  $('kNone').onclick=()=>{KINDS.forEach(x=>S.en[x.k]=false);save();chUI();};

  /* Dreh-Steuerung */
  function start(){
    if(!S.ch.length&&!newChallenge())return;
    if(S.ev.length&&!S.cur&&!confirm('Neuer Durchgang? Der bisherige Ablauf wird ersetzt.'))return;
    S.cur=null;S.shotAt=Date.now();
    {const z=sess();S.ch.forEach(sp=>{z.used.push(...sigs(sp));z.kc[sp.k]=(z.kc[sp.k]||0)+1;});z.n++;z.t=Date.now();S.sess=z;sessUI();}
    ac();beep();S.ev=[];S.off=0;act=null;run=true;t0=performance.now();save();T.status('');runUI();opUI();chUI();loop();
    requestAnimationFrame(()=>gRun.scrollIntoView({behavior:'smooth',block:'start'}));
  }
  function stop(){run=false;act=null;
    if(S.ev.length){const r={id:'r'+Date.now().toString(36),at:S.shotAt||Date.now(),name:''};S.runs.unshift(r);S.cur=r.id;}
    save();cardsUI();runUI();opUI();chUI();evUI();T.status(S.ev.length?'Dreh beendet. Jetzt „⇪ Ablauf teilen“ und aufs iPad schicken.':'');}
  $('start').onclick=()=>run?stop():start();
  function sessUI(){const z=sess();$('sess').textContent=z.n?`Sitzung: ${z.n} ${z.n===1?'Short':'Shorts'} gedreht – schon gestellte Vorgaben kommen heute nicht nochmal.`:'Sitzung: noch nichts gedreht. Gedrehte Vorgaben werden bis zum Ende des Drehtags nicht wiederholt.';}
  $('sessNew').onclick=()=>{if(S.sess&&S.sess.n&&!confirm('Neue Sitzung starten? Dann dürfen alle Vorgaben wieder vorkommen.'))return;S.sess=null;save();sessUI();};
  sessUI();
  function runUI(){$('start').textContent=run?'■ Dreh beenden':'● Start (Piepton)';$('start').classList.toggle('kq-recOn',run);$('undo').disabled=!S.ev.length;$('new').disabled=run;}
  function liveTick(t){const c=$('clock');const s=fmtT(t).replace(/,\d$/,'');if(c.textContent!==s)c.textContent='● '+s;}
  $('undo').onclick=()=>{const e=S.ev.pop();if(!e)return;act=e.a==='ans'?e.i:null;save();runUI();opUI();force=true;};
  const stamp=()=>Math.round(performance.now()-t0);
  function reveal(i){
    if(!run){T.status('Erst „● Start (Piepton)“ tippen – sonst wird nichts aufgezeichnet.');return;}
    const b=boxAt(i,Infinity);if(b.a)return;
    if(!b.r){S.ev.push({t:stamp(),a:'rev',i});if(S.sndLive)sfx('rev');}
    act=i;save();runUI();opUI();
  }
  function answer(id){
    if(act===null||!run)return;const c=cat(S.ch[act]),p=id?BY.get(id):null,ok=!!(p&&c.f(p));
    S.ev.push({t:stamp(),a:'ans',i:act,id:id||0,ok});qAll=false;if(S.sndLive)sfx(ok?'ok':'no');act=null;save();runUI();opUI();
  }
  let qAll=false,qTxt='';
  function opUI(){
    const G=$('op');if(!S.ch.length){G.innerHTML='';$('ans').innerHTML='';return;}
    G.innerHTML=S.ch.map((sp,i)=>{const b=boxAt(i,Infinity),c=cat(sp);
      const st=b.a?(b.a.ok?'ok':'no'):b.r?'act':'';
      const who=b.a?(b.a.id?esc(BY.get(b.a.id).name):'keine Antwort'):'';
      return`<button class="kq-opb ${st}${act===i?' sel':''}" data-i="${i}"><b>${i+1}</b><span>${b.r||b.a?c.text:'?'}</span>${who?`<em>${b.a.ok?'✓':'✗'} ${who}</em>`:''}</button>`;}).join('');
    G.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>reveal(+b.dataset.i));
    const A=$('ans');
    if(act===null){A.innerHTML=run?'<p class="hint">Feld antippen = Kategorie aufdecken.</p>':'';return;}
    const c=cat(S.ch[act]);
    A.innerHTML=`<div class="kq-ansHead"><b>Feld ${act+1}:</b> ${c.text} <i>(${c.matches.length} passende)</i></div>
      <div class="bar"><input type="text" id="kq-q" placeholder="Pokémon suchen …" value="${esc(qTxt)}" autocomplete="off" style="flex:1;min-width:140px">
      <label><input type="checkbox" id="kq-qAll" ${qAll?'checked':''}> alle Pokémon</label><button id="kq-noAns" class="kq-noBtn">✗ Keine / falsche Antwort</button></div>
      <div class="kq-list" id="kq-list"></div>`;
    const draw=()=>{const q=qTxt.trim().toLowerCase();
      let L=(qAll||q?ALL:c.matches).filter(p=>!q||p.name.toLowerCase().startsWith(q)||String(p.id)===q.replace('#',''));
      if(qAll||q)L.sort((a,b)=>(c.f(b)?1:0)-(c.f(a)?1:0)||a.id-b.id);
      L=L.slice(0,qAll||q?120:450);
      $('list').innerHTML=L.map(p=>`<button class="kq-li${c.f(p)?' fit':''}" data-id="${p.id}"><img src="${SPR(p.id)}" loading="lazy" alt=""><span>${esc(p.name)}</span></button>`).join('')||'<p class="hint">Nichts gefunden.</p>';
      $('list').querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{qTxt='';answer(+b.dataset.id);});};
    $('q').oninput=()=>{qTxt=$('q').value;draw();};$('qAll').onchange=()=>{qAll=$('qAll').checked;draw();};
    $('noAns').onclick=()=>{qTxt='';answer(0);};draw();
  }

  /* Fertigstellen: Video */
  $('vload').onclick=()=>$('vfile').click();
  $('vfile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
    if(vid.src)URL.revokeObjectURL(vid.src);vid.src=URL.createObjectURL(f);vid.load();
    $('vinfo').textContent=f.name+' · '+(f.size/1048576).toLocaleString('de-DE',{maximumFractionDigits:0})+' MB';modeUI();};
  vid.addEventListener('loadedmetadata',()=>{$('vinfo').textContent+=' · '+fmtT(vid.duration*1000);vid.currentTime=Math.max(0,S.off-1);});
  vid.addEventListener('ended',()=>playUI());vid.addEventListener('pause',()=>playUI());vid.addEventListener('play',()=>playUI());
  const total=()=>hasVid()?(vid.duration||0)*1000:Math.max(10000,...S.ev.map(e=>e.t+POP+1500));
  function seekTo(ms){ // ms = Zeit im Ablauf (0 = Piepton)
    if(hasVid())vid.currentTime=Math.max(0,Math.min(vid.duration||0,S.off+ms/1000));else{vt=Math.max(0,ms);vlast=performance.now();}
    force=true;
  }
  const cur=()=>hasVid()?vid.currentTime*1000:vt;   // Position auf der Zeitleiste der Quelle
  function togglePlay(){ac();if(arr)setArr(false);if(hasVid()){if(vid.paused){if(vid.ended)vid.currentTime=0;vid.play().catch(()=>{});}else vid.pause();}
    else{vplay=!vplay;vlast=performance.now();if(vplay&&vt>=total())vt=0;}playUI();loop();}
  function playUI(){const p=playing();$('play').textContent=p?'❚❚':'▶';$('fPlay').textContent=p?'❚❚':'▶';}
  const nudge=d=>{if(hasVid())vid.currentTime=Math.max(0,vid.currentTime+d);else vt=Math.max(0,vt+d*1000);force=true;};
  $('play').onclick=$('fPlay').onclick=togglePlay;
  $('home').onclick=$('fHome').onclick=()=>{if(hasVid())vid.currentTime=0;else{vt=0;vplay=false;}playUI();force=true;};
  $('m1').onclick=()=>nudge(-1);$('m01').onclick=()=>nudge(-.1);$('p01').onclick=()=>nudge(.1);$('p1').onclick=()=>nudge(1);
  $('scrub').oninput=()=>{const ms=+$('scrub').value/1000*total();if(hasVid())vid.currentTime=ms/1000;else vt=ms;force=true;};
  function postTick(t){
    const p=cur(),tot=total();const s=`${fmtT(p)} / ${fmtT(tot)}`;if($('vtime').textContent!==s)$('vtime').textContent=s;
    if(document.activeElement!==$('scrub'))$('scrub').value=tot?Math.round(p/tot*1000):0;
    if(!hasVid()&&vplay&&vt>=total()){vplay=false;playUI();}
  }
  /* Synchron */
  function offUI(){$('off').textContent=fmtT(S.off*1000);}
  $('offHere').onclick=()=>{if(!hasVid()){T.status('Erst ein Video laden.');return;}S.off=+vid.currentTime.toFixed(2);save();offUI();force=true;};
  $('offM').onclick=()=>{S.off=Math.max(0,+(S.off-.1).toFixed(2));save();offUI();force=true;};
  $('offP').onclick=()=>{S.off=+(S.off+.1).toFixed(2);save();offUI();force=true;};
  /* Feinschliff */
  function evUI(){
    const L=$('evList');if(!S.ev.length){L.innerHTML='<p class="hint">Noch kein Ablauf – erst im Modus „Dreh“ aufnehmen oder einen Ablauf importieren.</p>';return;}
    L.innerHTML=S.ev.map((e,k)=>{const c=S.ch[e.i]?cat(S.ch[e.i]):null;
      const what=e.a==='rev'?`Feld ${e.i+1} auf: ${c?c.head:''}`:`Feld ${e.i+1}: ${e.id?esc(BY.get(e.id).name):'keine Antwort'} ${e.ok?'✓':'✗'}`;
      return`<div class="kq-ev ${e.a}"><button class="kq-evGo" data-go="${k}"><b>${fmtT(e.t)}</b> ${what}</button>
        <span class="kq-evB"><button data-d="${k}" data-v="-500">−0,5</button><button data-d="${k}" data-v="-100">−0,1</button><button data-d="${k}" data-v="100">+0,1</button><button data-d="${k}" data-v="500">+0,5</button><button data-h="${k}">⤓ hier</button></span></div>`;}).join('');
    L.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{seekTo(S.ev[+b.dataset.go].t-1000);});
    L.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const e=S.ev[+b.dataset.d];e.t=Math.max(0,e.t+ +b.dataset.v);sortEv();save();evUI();force=true;});
    L.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{const e=S.ev[+b.dataset.h];e.t=Math.max(0,Math.round(now()));sortEv();save();evUI();force=true;});
  }
  /* Einblendungen */
  $('hook').value=S.hook;$('hook').oninput=()=>{S.hook=$('hook').value.trim();save();force=true;};
  $('res').checked=S.res;$('res').onchange=()=>{S.res=$('res').checked;save();force=true;};
  $('snd').checked=S.snd;$('snd').onchange=()=>{S.snd=$('snd').checked;save();};
  $('vol').value=S.vol;$('vol').oninput=()=>{S.vol=+$('vol').value;save();};
  $('sndLive').checked=!!S.sndLive;
  function fxUI(){$('fx').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===S.fx));}
  $('fx').querySelectorAll('button').forEach(b=>b.onclick=()=>{S.fx=b.dataset.v;save();fxUI();force=true;});fxUI();
  function lookUI(){$('look').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===S.look));
    $('dir').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===S.dir));$('dirW').hidden=S.look!=='stack';}
  $('look').querySelectorAll('button').forEach(b=>b.onclick=()=>{S.look=b.dataset.v;save();lookUI();applyLay();if(arr){if(EL[sel].classList.contains('kq-off'))sel=S.look==='stack'?'stack':'panel';selUI();}force=true;});
  $('dir').querySelectorAll('button').forEach(b=>b.onclick=()=>{S.dir=b.dataset.v;save();lookUI();force=true;});
  lookUI();
  /* Großansicht für die Aufnahme */
  function setBig(on){if(on&&arr)setArr(false);big=on;view.classList.toggle('kq-big',big);T.fit();}
  $('big').onclick=()=>setBig(true);$('fExit').onclick=()=>setBig(false);
  T.onResize(()=>{force=true;if(!big)return;const W=innerWidth-90,H=innerHeight-24;let w,h;
    if(T.fmt==='shorts'){h=Math.min(H,W*16/9);w=h*9/16;}else{w=Math.min(W,H*16/9);h=w*9/16;}
    T.stage.style.width=Math.round(w)+'px';T.stage.style.height=Math.round(h)+'px';});

  /* Anordnen: Position und Größe je Element und Format */
  const LK=['panel','count','stack','ban','pop','ex','hook'],LN={panel:'Raster',count:'Zähler',stack:'Stapel',ban:'Kategorie',pop:'Pokémon',ex:'z. B.',hook:'Text'};
  const lay=()=>S.lay[T.fmt==='shorts'?'shorts':'video'];
  const layGet=k=>{const L=lay();return L[k]||(L[k]={x:0,y:0,s:1});};
  const r1=v=>Math.round(v*10)/10;
  function applyLay(){const L=lay();LK.forEach(k=>{const v=L[k]||{},e=EL[k];
      e.style.translate=(v.x||v.y)?`${v.x||0}cqw ${v.y||0}cqh`:'';e.style.scale=v.s&&v.s!==1?String(v.s):'';});
    EL.ex.classList.toggle('kq-off',!S.ex&&!S.alt);
    const st=S.look==='stack';EL.panel.classList.toggle('kq-off',st);EL.count.classList.toggle('kq-off',st);EL.stack.classList.toggle('kq-off',!st);}
  function cleanLay(d){const o={shorts:{},video:{}};
    for(const f of['shorts','video'])for(const k of LK){const v=d&&d[f]&&d[f][k];
      if(v&&typeof v==='object')o[f][k]={x:Math.max(-100,Math.min(100,+v.x||0)),y:Math.max(-100,Math.min(100,+v.y||0)),s:Math.max(.5,Math.min(1.6,+v.s||1))};}
    return o;}
  const hasLay=()=>['shorts','video'].some(f=>Object.values(S.lay[f]).some(v=>v.x||v.y||(v.s&&v.s!==1)));
  let arr=false,sel='panel',drag=null,arrSpec=null;
  function rollKind(){const k=$('arrKind').value;arrSpec=null;if(!k)return;
    for(let i=0;i<30&&!arrSpec;i++){const sp=KBY[k].make();if(sp&&cat(sp).matches.length>=1)arrSpec=sp;}}
  function renderArr(){   // Standbild mit allen Einblendungen zum Anordnen
    force=true;render(Infinity,false);force=true;
    if(S.ch.length){const ans=S.ev.filter(e=>e.a==='ans');
      const a=ans.find(e=>!e.ok&&e.id)||ans.find(e=>!e.ok)||ans[0]||(()=>{const c=cat(S.ch[0]);return c.example?{i:0,t:0,id:c.example.id,ok:false}:null;})();
      if(arrSpec){const c=cat(arrSpec);put(EL.ban,'A',banCard(c,'Kategorie · '+c.head,false),0,0);}
      else put(EL.ban,'A',banHtml(a?a.i:0,false),0,0);
      put(EL.pop,'A',a?popHtml(a.i,a):' ',0,0);{const cv=EL.pop.querySelector('.kq-pxc');if(cv)pxDraw(cv,1e9);}
      const ex=cat(S.ch[a?a.i:0]).example;put(EL.ex,'A',ex&&(S.ex||S.alt)?exHtml(ex):' ',0,0);
      put(EL.hook,'A',S.hook?`<span class="kq-hk">${esc(S.hook)}</span>`:`<span class="kq-res">4 VON 6</span>`,0,0);}
    force=false;
  }
  function selUI(){
    $('arrSel').innerHTML=LK.filter(k=>!EL[k].classList.contains('kq-off')).map(k=>`<button data-k="${k}" class="${k===sel?'on':''}">${LN[k]}</button>`).join('');
    $('arrSel').querySelectorAll('button').forEach(b=>b.onclick=()=>{sel=b.dataset.k;selUI();});
    LK.forEach(k=>EL[k].classList.toggle('kq-sel',arr&&k===sel));
    const v=layGet(sel);$('arrS').value=Math.round((v.s||1)*100);$('arrSv').textContent=Math.round((v.s||1)*100)+' %';
  }
  function setArr(on){arr=on;view.classList.toggle('kq-arr',on);
    if(on){vid.pause();vplay=false;playUI();}
    $('arrBox').hidden=!on;$('arr').textContent=on?'✓ Fertig':'✥ Anordnen';$('arr').classList.toggle('pri',!on);
    selUI();force=true;loop();}
  $('arr').onclick=()=>setArr(!arr);
  $('arrKind').innerHTML='<option value="">aus dem Ablauf</option>'+KINDS.map(x=>`<option value="${x.k}">${esc(x.l)}</option>`).join('');
  $('arrKind').onchange=()=>{rollKind();if(arrSpec){const c=cat(arrSpec);(c.refs||[]).forEach(r=>{const i=new Image();i.src=ART(r[0]);});}force=true;};
  $('arrRoll').onclick=()=>{if(!$('arrKind').value){const o=$('arrKind').options;$('arrKind').selectedIndex=1+Math.floor(Math.random()*(o.length-1));}rollKind();force=true;};
  $('ex').checked=S.ex!==false;$('alt').checked=S.alt!==false;
  $('ex').onchange=$('alt').onchange=()=>{S.ex=$('ex').checked;S.alt=$('alt').checked;if(!S.ex&&!S.alt&&sel==='ex')sel=S.look==='stack'?'stack':'panel';save();applyLay();selUI();force=true;};
  T.layer.addEventListener('pointerdown',e=>{if(!arr)return;const el=e.target.closest('[data-l]');if(!el)return;e.preventDefault();
    sel=el.dataset.l;selUI();const r=T.stage.getBoundingClientRect(),v=layGet(sel);
    drag={k:sel,id:e.pointerId,sx:e.clientX,sy:e.clientY,x:v.x||0,y:v.y||0,w:r.width,h:r.height};
    try{T.layer.setPointerCapture(e.pointerId);}catch(_){}});
  T.layer.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;e.preventDefault();const v=layGet(drag.k);
    let x=r1(drag.x+(e.clientX-drag.sx)/drag.w*100),y=r1(drag.y+(e.clientY-drag.sy)/drag.h*100);
    if(Math.abs(x)<1.2)x=0;if(Math.abs(y)<1.2)y=0;   // rastet an der Ausgangsstelle ein
    v.x=x;v.y=y;applyLay();});
  const endDrag=e=>{if(!drag||e.pointerId!==drag.id)return;drag=null;save();};
  T.layer.addEventListener('pointerup',endDrag);T.layer.addEventListener('pointercancel',endDrag);
  $('arrS').oninput=()=>{const v=layGet(sel);v.s=+$('arrS').value/100;$('arrSv').textContent=$('arrS').value+' %';applyLay();save();};
  $('arrC').onclick=()=>{const v=layGet(sel),r=EL[sel].getBoundingClientRect(),R=T.stage.getBoundingClientRect();if(!r.width)return;
    v.x=r1((v.x||0)+((R.left+R.width/2)-(r.left+r.width/2))/R.width*100);if(Math.abs(v.x)<.3)v.x=0;applyLay();save();};
  $('arrR').onclick=()=>{delete lay()[sel];applyLay();selUI();save();};
  $('arrRA').onclick=()=>{if(!confirm('Alle Elemente zurück an ihren Platz? (nur '+(T.fmt==='shorts'?'Shorts':'Video')+')'))return;S.lay[T.fmt==='shorts'?'shorts':'video']={};applyLay();selUI();save();};
  function layTUI(){const k=Object.keys(S.layT);$('lSel').innerHTML=k.length?k.map(n=>`<option>${esc(n)}</option>`).join(''):'<option value="">– keine Vorlage –</option>';}
  $('lSave').onclick=()=>{const n=$('lName').value.trim();if(!n){T.status('Bitte einen Namen für die Vorlage eingeben.');return;}
    S.layT[n]=cleanLay(S.lay);save();layTUI();$('lSel').value=n;T.status('Vorlage gespeichert: '+n);};
  $('lLoad').onclick=()=>{const n=$('lSel').value;if(!n||!S.layT[n])return;S.lay=cleanLay(S.layT[n]);applyLay();selUI();save();T.status('Vorlage geladen: '+n);};
  $('lDel').onclick=()=>{const n=$('lSel').value;if(!n||!confirm('Vorlage „'+n+'“ löschen?'))return;delete S.layT[n];save();layTUI();};
  layTUI();applyLay();

  /* Ablauf teilen / importieren / speichern */
  function pack(){const d={ch:S.ch,ev:S.ev,off:S.off,hook:S.hook};if(hasLay())d.lay=cleanLay(S.lay);return d;}
  const runOf=id=>S.runs.find(x=>x.id===id);
  function unpack(d){
    if(!d||!Array.isArray(d.ch)||d.ch.length!==N||!Array.isArray(d.ev)||d.ch.some(c=>!c||!KBY[c.k]))throw new Error('kein Ablauf');
    S.ch=d.ch;S.ev=d.ev.filter(e=>e&&(e.a==='rev'||e.a==='ans')&&e.i>=0&&e.i<N).map(e=>({t:+e.t||0,a:e.a,i:e.i,...(e.a==='ans'?{id:+e.id||0,ok:!!e.ok}:{})}));
    S.off=+d.off||0;if(typeof d.hook==='string')S.hook=d.hook;if(d.lay)S.lay=cleanLay(d.lay);applyLay();sortEv();act=null;save();
    $('hook').value=S.hook;offUI();chUI();opUI();evUI();preload();force=true;
  }
  $('exp').onclick=()=>{if(!S.ch.length){T.status('Noch nichts zum Teilen.');return;}
    const d=new Date(),ds=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+'_'+String(d.getHours()).padStart(2,'0')+String(d.getMinutes()).padStart(2,'0');
    const r=S.cur&&runOf(S.cur);
    hbSaveFile('kategorie-quiz-'+ds+'.json',JSON.stringify(Object.assign({app:'handlebart',tool:'kq',v:1},pack(),r?{id:r.id,at:r.at,name:r.name}:{})));};
  $('imp').onclick=()=>$('impF').click();
  $('impF').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
    f.text().then(t=>{const j=JSON.parse(t);if(j.tool!=='kq')throw new Error();if(S.ev.length&&!confirm('Ablauf importieren? Der aktuelle wird ersetzt.'))return;
      S.cur=null;unpack(j);let r=j.id&&runOf(j.id);
      if(!r){r={id:typeof j.id==='string'?j.id:'r'+Date.now().toString(36),at:+j.at||Date.now(),name:typeof j.name==='string'?j.name:''};S.runs.unshift(r);}
      S.cur=r.id;save();cardsUI();T.status('Ablauf importiert: '+j.ev.length+' Tipps.');}).catch(()=>T.status('Das ist keine Kategorie-Quiz-Datei.'));};
  /* Karten: Team als Bild (Kreise in Antwort-Reihenfolge), Datum + Uhrzeit des Drehs, Ergebnis */
  const WD=['So','Mo','Di','Mi','Do','Fr','Sa'];
  const when=ms=>{const d=new Date(ms);return`${WD[d.getDay()]} ${d.getDate()}.${d.getMonth()+1}.${d.getFullYear()} · ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')} Uhr`;};
  function cardsUI(){
    const L=$('cards');if(!S.runs.length){L.innerHTML='<p class="hint">Noch kein Dreh gespeichert.</p>';return;}
    L.innerHTML=S.runs.map(r=>{const ans=(r.ev||[]).filter(e=>e.a==='ans').sort((a,b)=>a.t-b.t),ok=ans.filter(e=>e.ok).length;
      const team=Array.from({length:N},(_,j)=>{const a=ans[j];if(!a)return'<span class="kq-ct q">?</span>';
        return`<span class="kq-ct${a.ok?'':' no'}">${a.id?`<img src="${ART(a.id)}" alt="" loading="lazy">`:''}${a.ok?'':'<i>✗</i>'}</span>`;}).join('');
      return`<div class="kq-card${r.id===S.cur?' on':''}" data-id="${r.id}"><div class="kq-cteam">${team}</div>
        <div class="kq-cmeta"><b>${esc(r.name||'Dreh')}</b><span>${when(r.at)} · ${ok}/${N}${r.id===S.cur?' · <em>geladen</em>':''}</span></div>
        <div class="kq-cbtn"><button data-ren="${r.id}" title="Umbenennen">✎</button><button data-del="${r.id}" title="Löschen">🗑</button></div></div>`;}).join('');
    L.querySelectorAll('.kq-card').forEach(c=>c.onclick=e=>{if(e.target.closest('button')||run)return;const r=runOf(c.dataset.id);if(!r)return;
      try{S.cur=null;unpack(r);S.cur=r.id;save();cardsUI();T.status('Geladen: '+(r.name||'Dreh vom '+when(r.at)));}catch(_){T.status('Diese Karte lässt sich nicht laden.');}});
    L.querySelectorAll('[data-ren]').forEach(b=>b.onclick=()=>{const r=runOf(b.dataset.ren);const n=prompt('Name für diesen Dreh (z. B. „See 3“):',r.name||'');if(n===null)return;r.name=n.trim();save();cardsUI();});
    L.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const r=runOf(b.dataset.del);if(!confirm(`Dreh „${r.name||when(r.at)}“ löschen?`))return;
      S.runs=S.runs.filter(x=>x!==r);if(S.cur===r.id)S.cur=null;save();cardsUI();});
  }
  /* alte, benannte Speicherstände (bis v513) einmalig in Karten umwandeln */
  if(S.saved&&Object.keys(S.saved).length){Object.entries(S.saved).forEach(([n,d],k)=>S.runs.push(Object.assign({id:'r'+(Date.now()-k).toString(36),at:Date.now()-k,name:n},d)));S.saved={};save();}

  function preload(){new Set(S.ev.filter(e=>e.a==='ans'&&e.id).map(e=>e.id)).forEach(id=>{const i=new Image();i.src=ART(id);});
    S.ch.forEach(sp=>{const c=cat(sp);(c.refs||[]).forEach(r=>{const i=new Image();i.src=ART(r[0]);});if(c.example){const i=new Image();i.src=ART(c.example.id);}});
    S.ev.forEach(e=>{if(e.a==='ans'&&e.ok&&e.id&&S.ch[e.i])alts(cat(S.ch[e.i]),e.id).forEach(p=>{const i=new Image();i.src=ART(p.id);});if(e.id)getImg(e.id);});}

  T.onActive(on=>{
    if(on){if(!started){started=true;if(!S.ch.length)newChallenge();chUI();cardsUI();offUI();evUI();preload();}
      modeUI();runUI();opUI();playUI();force=true;loop();}
    else{if(run)stop();vid.pause();vplay=false;if(big)setBig(false);if(arr)setArr(false);}
  });
  T.onFormat(()=>{applyLay();if(arr)selUI();force=true;});
  addEventListener('keydown',e=>{if(!T.active||S.mode!=='post')return;const a=document.activeElement;if(a&&/INPUT|SELECT|TEXTAREA/.test(a.tagName))return;
    if(e.key===' '){e.preventDefault();togglePlay();}});
})();
