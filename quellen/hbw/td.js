/* ===================== TEAM-DUELL (seit v623, Werkstatt) =====================
   Short-Format zu zweit: ein Szenario, jeder wählt drei Pokémon (blau links, rot rechts), am Ende die Frage an die Zuschauer.
   Gedreht wird OHNE Tool. Danach: einen gemeinsamen Clip laden (beide im Bild) oder zwei Clips (je Person einer),
   Pokémon je Seite eintragen, Ablauf mittippen.
   Zwei Clips: es läuft immer nur einer. Der Schritt „Wechsel“ hält ihn an und lässt den anderen dort weiterlaufen, wo er stand.
   Deshalb eigene Clip-Steuerung statt der aus base.js (die kennt nur ein Video). Jede Zeit gilt im Clip, der gerade läuft. */
(function(){
  const T=HBW.create({key:'duell',title:'Team-Duell',icon:'⚔️',
    desc:'Zu zweit: ein Szenario, drei Pokémon gegen drei. Gedreht wird ohne Tool – hier Clips laden, Pokémon eintragen, mittippen. Nur Shorts.'});
  const E=HBW.esc,$=T.$,art=id=>HBW.art(id),COL=['#2f8cff','#ff3b4e'];
  T.fmt='shorts';$('fmt').hidden=true;
  const TPL=[['Zombie-Apokalypse','Wer überlebt länger?'],['Einsame Insel','Wer überlebt länger?'],['Banküberfall','Wer kommt davon?'],['Mount Everest','Wer kommt oben an?'],['Umzug','Wer ist schneller fertig?'],['Eigenes Restaurant','Wo würdest du essen?']];
  const neu=(t,q)=>({t,q,two:1,view:'split',intro:0,first:0,last:-1,p:[0,1].map(()=>[0,1,2].map(()=>({p:null,w:'',st:0}))),cn:['',''],crop:[{x:0,s:1},{x:0,s:1}],ts:{},sig:''});
  let S=T.load({list:null,cur:0,nm:['Team Blau','Team Rot'],lay:{},snd:true});
  if(!Array.isArray(S.list)||!S.list.length)S.list=[neu(...TPL[0])];
  if(!S.list[S.cur])S.cur=0;if(!S.lay||typeof S.lay!=='object')S.lay={};
  const save=()=>T.saveOwn({list:S.list,cur:S.cur,nm:S.nm,lay:S.lay,snd:S.snd});
  const D=()=>S.list[S.cur],nm=i=>S.nm[i]||['Team Blau','Team Rot'][i],pn=p=>p&&p.p?HBW.nameOf(p.p):'?';

  /* ---------- Ton (Rauschen + dumpfe Schläge; Ton-Wächter: __dead prüfen) ---------- */
  let AC=null,NB=null;const ac=()=>{if(!AC||AC.__dead){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){AC=null;}}return AC;};
  function swoosh(d,f0,f1,v,q,dl){if(!S.snd)return;const c=ac();if(!c)return;try{if(c.state!=='running')c.resume();
    if(!NB||NB.ctx!==c){const n=c.sampleRate*2,bf=c.createBuffer(1,n,c.sampleRate),x=bf.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;NB={ctx:c,b:bf};}
    const t=c.currentTime+(dl||0),s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=NB.b;f.type='bandpass';f.Q.value=q||1.1;
    f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d*.55);f.frequency.exponentialRampToValueAtTime(Math.max(80,f1*.6),t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+d*.45);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    s.connect(f).connect(g).connect(c.destination);s.start(t,Math.random()*1.5);s.stop(t+d+.05);}catch(e){}}
  function thud(f0,f1,d,v,dl){if(!S.snd)return;const c=ac();if(!c)return;try{const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+(dl||0);
    o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(g).connect(c.destination);o.start(t);o.stop(t+d+.05);}catch(e){}}
  const SND={open:()=>{swoosh(.55,400,3200,.6);thud(110,38,.4,.5);},pick:()=>{swoosh(.4,500,2800,.55);thud(130,50,.22,.35,.22);},
    land:()=>swoosh(.3,1800,600,.25,.9),stamp:()=>{swoosh(.14,500,160,.6,.6);thud(90,36,.32,.6);},cut:()=>swoosh(.22,900,2600,.18,1),
    clash:()=>{swoosh(.45,400,3000,.6);thud(120,32,.6,.75,.36);swoosh(.35,3000,500,.4,.7,.36);}};

  /* ---------- Bühne ---------- */
  const cams=document.createElement('div');cams.className='td-cams';cams.innerHTML='<div class="td-cam"></div><div class="td-cam"></div><svg class="td-ln" viewBox="0 0 100 100" preserveAspectRatio="none"><line vector-effect="non-scaling-stroke"/></svg>';
  T.stage.insertBefore(cams,T.layer);
  const V=[0,1].map(i=>{const v=document.createElement('video');v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';cams.children[i].appendChild(v);return v;});
  const has=i=>!!V[i].getAttribute('src');
  T.layer.innerHTML=`<div class="td-dim"></div>
    <div class="td-head" data-l="head"><div class="ti"></div><div class="br"><i></i><b>⚡</b></div><div class="na"><span></span><span></span></div></div>
    <div class="td-team" data-l="team">${[0,1].map(s=>`<div class="g" style="--c:${COL[s]}"><i></i><i></i><i></i></div>`).join('')}</div>
    <div class="td-pick" data-l="p0" style="--c:${COL[0]}"></div><div class="td-pick r" data-l="p1" style="--c:${COL[1]}"></div>
    <div class="td-fin" data-l="fin"><div class="ar"></div><div class="q"></div><div class="vo"></div></div>
    <div class="td-vs"><div class="h a"></div><div class="h b"></div><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M60 0L50 45H56L40 100" vector-effect="non-scaling-stroke"/></svg><div class="ti"></div><div class="v">VS</div><div class="vn"><span></span><span></span></div><div class="x">3 Pokémon gegen 3</div></div>`;
  const L=s=>T.layer.querySelector(s),head=L('.td-head'),team=L('.td-team'),fin=L('.td-fin'),vs=L('.td-vs'),dim=L('.td-dim'),PK=[L('[data-l=p0]'),L('[data-l=p1]')];
  const EL={head,team,p0:PK[0],p1:PK[1],fin},LN={head:'Titel + Balken',p0:'Auftritt links',p1:'Auftritt rechts',team:'Team-Kreise',fin:'Finale'};
  const slot=(s,k)=>team.children[s].children[k];
  const layGet=k=>S.lay[k]||(S.lay[k]={x:0,y:0,s:1});
  function applyLay(){for(const k in EL){const v=S.lay[k]||{},e=EL[k];e.style.setProperty('--lx',(v.x||0)+'cqw');e.style.setProperty('--ly',(v.y||0)+'cqh');e.style.setProperty('--ls',v.s||1);}}
  // Titel so groß wie möglich: lange Titel kleiner statt abgeschnitten (n = Zeichen, die in voller Größe passen)
  const fitN=(t,n)=>Math.min(1,n/Math.max(1,[...t].length));
  function texts(){const d=D(),t=d.t||'Szenario';head.querySelector('.ti').textContent=t;head.style.setProperty('--f',fitN(t,18));
    vs.querySelector('.ti').textContent=t.replace(/-/g,'-\u200b');vs.style.setProperty('--f',fitN(t.split(/[\s-]+/).reduce((a,b)=>a.length>b.length?a:b,''),12));
    [head.querySelector('.na'),vs.querySelector('.vn')].forEach(e=>[0,1].forEach(i=>e.children[i].textContent=nm(i)));}
  let BP=50,BT=0;
  function bar(v){BP=v;head.style.setProperty('--b',v+'%');}
  async function barTo(v,D2){const me=++BT,a=BP,t0=performance.now();while(me===BT){const p=Math.min(1,(performance.now()-t0)/D2),k=p-1;bar(a+(v-a)*(1+2.7*k*k*k+1.7*k*k));if(p>=1)return;await HBW.sleep(16);}}

  /* ---------- Kamera-Bilder: ein Clip = ganze Bühne; zwei Clips = schräg geteilt (aktive Seite breiter) oder im Wechsel ganz ---------- */
  let SPL=50,ACT=0,CT=0;
  function camDraw(){const d=D(),two=!!d.two,full=two&&d.view==='full',K=6;
    cams.classList.toggle('one',!two);cams.classList.toggle('full',full);
    [0,1].forEach(i=>{const c=cams.children[i],v=V[i],cr=d.crop[i]||{x:0,s:1};c.hidden=(!two&&i>0)||(full&&i!==ACT);c.classList.toggle('off',two&&!full&&i!==ACT&&!cams.classList.contains('both'));c.classList.toggle('no',!has(i));
      if(!two||full){c.style.clipPath='none';}
      else c.style.clipPath=i?`polygon(${SPL+K}% 0,100% 0,100% 100%,${SPL-K}% 100%)`:`polygon(0 0,${SPL+K}% 0,${SPL-K}% 100%,0 100%)`;
      // Bild so schieben, dass die Person mittig in ihrem sichtbaren Teil steht; nie über den Rand des Videos hinaus
      const z=Math.max(1,cr.s||1)*100,lo=!two||full?0:i?SPL-K:0,hi=!two||full?100:i?100:SPL+K,mid=!two||full?50:i?(SPL+100)/2:SPL/2;
      let l=mid-z/2+(cr.x||0);l=Math.min(lo,Math.max(hi-z,l));v.style.width=v.style.height=z+'%';v.style.left=l+'%';v.style.top=-(z-100)*.35+'%';});
    const ln=cams.querySelector('line');ln.setAttribute('x1',SPL+K);ln.setAttribute('x2',SPL-K);ln.setAttribute('y1',0);ln.setAttribute('y2',100);cams.querySelector('svg').style.display=two&&!full?'':'none';}
  async function camTo(i,both){ACT=i;cams.classList.toggle('both',!!both);const me=++CT,a=SPL,b=both?50:i?38:62,t0=performance.now();
    while(me===CT){const p=Math.min(1,(performance.now()-t0)/320);SPL=a+(b-a)*(1-Math.pow(1-p,3));camDraw();if(p>=1)return;await HBW.sleep(16);}}

  /* ---------- Schritte: Wechsel werden von selbst eingefügt, wenn der nächste Schritt der anderen Person gehört ---------- */
  let STEPS=[];
  function steps(){const d=D(),o=[{a:'start',k:'start',l:'Start (VS)',c:0}];let act=d.two?d.intro:0,n=0;o[0].c=act;
    const need=s=>{if(d.two&&s!==act){o.push({a:'sw',to:s,k:'sw'+(n++),l:'Wechsel zu '+nm(s),c:act});act=s;}};
    for(let k=0;k<3;k++)for(const s of[d.first,1-d.first]){need(s);o.push({a:'pick',s,i:k,k:`p${s}${k}`,l:`${nm(s)}: ${pn(d.p[s][k])}`,c:act});}
    if(d.last>=0)need(d.last);
    o.push({a:'end',k:'end',l:'Finale + Frage',c:act});return o;}
  const sig=()=>{const d=D();return STEPS.map(s=>s.k).join()+'|'+(d.two?d.cn.join('|'):d.cn[0]);};

  let CUR=null;   // Pokémon, das gerade groß zu sehen ist
  function slotSet(s,k,on){const e=slot(s,k),p=D().p[s][k];e.className=on?'on':'';e.innerHTML=on?(p.p?`<img src="${art(p.p)}" alt="">`:'<u>?</u>'):'<u>?</u>';}
  function build(withVs){texts();applyLay();CUR=null;BT++;CT++;bar(50);PK.forEach(p=>p.innerHTML='');fin.className='td-fin';fin.querySelector('.ar').innerHTML='';dim.classList.remove('on');
    T.layer.classList.toggle('pre',!!withVs);head.classList.remove('shk');team.classList.remove('gone');vs.className='td-vs'+(withVs?' on':'');
    vs.getAnimations({subtree:true}).forEach(a=>a.cancel());
    for(let s=0;s<2;s++)for(let k=0;k<3;k++)slotSet(s,k,false);
    ACT=D().two?D().intro:0;SPL=D().two?(ACT?38:62):50;cams.classList.remove('both');camDraw();}
  const pickHtml=p=>`<div class="gl"></div><div class="im">${p.p?`<img src="${art(p.p)}" alt="">`:'<u>?</u>'}</div><div class="tx"><b>${E(pn(p))}</b>${p.w?`<span>${E(p.w)}</span>`:''}</div>${p.st?'<div class="st">Geklaut!</div>':''}`;
  const done=a=>a.finished.catch(()=>{});
  async function land(){const c=CUR;if(!c)return;CUR=null;const box=PK[c.s],im=box.querySelector('.im'),sl=slot(c.s,c.i);
    slotSet(c.s,c.i,true);const si=sl.firstElementChild;si.style.visibility='hidden';if(si.decode)await Promise.race([si.decode().catch(()=>{}),HBW.sleep(250)]);
    const a=im.getBoundingClientRect(),b=si.getBoundingClientRect();
    box.querySelectorAll('.gl,.tx,.st').forEach(e=>e.animate([{opacity:1},{opacity:0}],{duration:160,fill:'forwards'}));SND.land();
    const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2,sc=b.width/a.width;
    await done(im.animate([{transform:'none'},{transform:`translate(${dx*.35}px,${dy*.25-a.height*.12}px) scale(${1+(sc-1)*.3})`,offset:.35},{transform:`translate(${dx}px,${dy}px) scale(${sc})`}],{duration:460,easing:'cubic-bezier(.5,0,.5,1)',fill:'forwards'}));
    si.style.visibility='';box.innerHTML='';sl.animate([{transform:'scale(1.3)'},{transform:'scale(1)'}],{duration:260,easing:'ease-out'});}
  async function pick(s,i){const p=D().p[s][i],box=PK[s];const old=land();
    if(box.innerHTML)await old;
    box.innerHTML=pickHtml(p);CUR={s,i};const im=box.querySelector('.im'),dir=s?1:-1;const pic=im.querySelector('img');
    const an=[...box.children].map(e=>{const a=e.animate([{opacity:0},{opacity:0}],{duration:9e4});return a;});
    if(pic&&pic.decode)await Promise.race([pic.decode().catch(()=>{}),HBW.sleep(400)]);an.forEach(a=>a.cancel());
    SND.pick();barTo(50+(s?-9:9),650);
    const w=box.offsetWidth;box.querySelector('.gl').animate([{opacity:0,transform:'scale(.3)'},{opacity:1,transform:'scale(1.15)',offset:.6},{opacity:1,transform:'none'}],{duration:480});
    box.querySelector('.tx').animate([{opacity:0,transform:'translateY(30%)'},{opacity:0,transform:'translateY(30%)',offset:.5},{opacity:1,transform:'none'}],{duration:560,easing:'ease-out'});
    const st=box.querySelector('.st');if(st)st.style.visibility='hidden';
    await done(im.animate([{transform:`translateX(${dir*w*1.1}px) rotate(${dir*14}deg) scale(.6)`,opacity:0},{transform:`translateX(${-dir*w*.05}px) rotate(${-dir*4}deg) scale(1.12)`,opacity:1,offset:.62},{transform:'none',opacity:1}],{duration:520,easing:'cubic-bezier(.2,.7,.3,1)'}));
    if(st){await HBW.sleep(180);st.style.visibility='';SND.stamp();box.animate([{translate:'0 0'},{translate:'1.2% 1%'},{translate:'-1% -.8%'},{translate:'0 0'}],{duration:240});
      await done(st.animate([{transform:'rotate(-12deg) scale(2.6)',opacity:0},{transform:'rotate(-12deg) scale(.92)',opacity:1,offset:.7},{transform:'rotate(-12deg) scale(1)',opacity:1}],{duration:260,easing:'ease-in'}));}
    await old;}
  function finFill(){const d=D();fin.querySelector('.ar').innerHTML=[0,1].map(s=>`<div class="s${s}" style="--c:${COL[s]}">${d.p[s].map(p=>p.p?`<img src="${art(p.p)}" alt="">`:'').join('')}</div>`).join('');
    const q=d.q||'Wer schafft es besser?';fin.querySelector('.q').textContent=q;fin.style.setProperty('--f',fitN(q,21));
    fin.querySelector('.vo').innerHTML=[0,1].map(s=>`<span><i style="background:${COL[s]}"></i>${E(nm(s))}</span>`).join('<em>oder</em>');}
  async function finale(){await land();barTo(50,500);if(D().two&&D().view!=='full')camTo(ACT,true);finFill();const h=[...fin.querySelectorAll('.ar>div')];
    await Promise.all([...fin.querySelectorAll('.ar img')].map(i=>i.decode?Promise.race([i.decode().catch(()=>{}),HBW.sleep(400)]):0));
    dim.classList.add('on');team.classList.add('gone');fin.classList.add('on');SND.clash();
    await Promise.all(h.map((e,s)=>done(e.animate([{transform:`translateX(${s?130:-130}%)`},{transform:`translateX(${s?-9:9}%)`,offset:.72},{transform:'none'}],{duration:560,easing:'cubic-bezier(.5,0,.3,1)'}))));
    head.classList.add('shk');fin.classList.add('txt');await HBW.sleep(650);}
  async function open(){SND.open();head.animate([{opacity:0,transform:'translateY(-30%)'},{opacity:1,transform:'none'}],{duration:420,delay:200,fill:'backwards',easing:'ease-out'});team.animate([{opacity:0,transform:'translateY(40%)'},{opacity:1,transform:'none'}],{duration:420,delay:260,fill:'backwards',easing:'ease-out'});
    T.layer.classList.remove('pre');const o={duration:480,easing:'cubic-bezier(.6,0,.8,.4)',fill:'forwards'};
    vs.querySelectorAll('.ti,.v,.x,.vn,svg').forEach(e=>e.animate([{opacity:1},{opacity:0,scale:'1.5'}],{duration:220,fill:'forwards'}));
    await Promise.all([done(vs.querySelector('.a').animate([{transform:'none'},{transform:'translateX(-75%)'}],o)),done(vs.querySelector('.b').animate([{transform:'none'},{transform:'translateX(75%)'}],o))]);
    vs.classList.remove('on');await HBW.sleep(150);}
  const VSMS=950;   // so lange steht das VS-Bild am Anfang (danach seid ihr zu sehen)
  async function run(i){const s=STEPS[i];if(!s)return;
    if(s.a==='start'){if(ARR)setArr(false);if(!vs.classList.contains('on'))build(true);vs.querySelector('.v').animate([{transform:'rotate(-6deg) scale(1.35)'},{transform:'rotate(-6deg) scale(1)'}],{duration:260,easing:'ease-in'});thud(90,34,.5,.6,.16);await HBW.sleep(VSMS);await open();}
    else if(s.a==='sw'){SND.cut();if(D().view==='full'){ACT=s.to;camDraw();}else camTo(s.to);await land();}
    else if(s.a==='pick')await pick(s.s,s.i);
    else await finale();}
  const EST={start:1580,sw:480,end:1300};
  let P=null,ARR=false;
  const idle=()=>!T.busy&&!T.autoOn&&!P&&T.stepIdx<0;
  function preview(){if(!idle())return;if(T.big){build(true);return;}build(false);if(ARR){renderArr();return;}for(let s=0;s<2;s++)for(let k=0;k<3;k++)if(D().p[s][k].p)slotSet(s,k,true);}
  T.flow({count:()=>STEPS.length,label:i=>STEPS[i]?STEPS[i].l:'',estimate:i=>{const s=STEPS[i];return!s?0:s.a==='pick'?(D().p[s.s][s.i].st?1000:560):EST[s.a];},
    reset:async()=>{STEPS=steps();build(!!P||T.autoOn);D().p.flat().forEach(p=>{if(p.p)HBW.loadImg(art(p.p)).catch(()=>{});});if(!P&&!T.autoOn)setTimeout(preview,60);},
    run:i=>run(i)});

  /* ---------- Bedienung ---------- */
  const side=(id,l)=>`<label>${l} <select id="duell-${id}"></select></label>`;
  T.group('Duelle',`<div id="duell-list" class="td-list"></div><div class="bar"><select id="duell-tpl"><option value="">＋ Neues Duell …</option>${TPL.map((t,i)=>`<option value="${i}">${E(t[0])}</option>`).join('')}<option value="x">Eigenes Szenario</option></select><button id="duell-del">✕ Löschen</button></div>`);
  T.group('Szenario',`<div class="bar"><label style="flex:1 1 200px">Szenario <input id="duell-t" style="width:100%"></label></div><div class="bar"><label style="flex:1 1 200px">Frage am Ende <input id="duell-q" style="width:100%"></label></div>
    <div class="bar"><label style="flex:1 1 130px">🔵 Links <input id="duell-n0" style="width:100%"></label><label style="flex:1 1 130px">🔴 Rechts <input id="duell-n1" style="width:100%"></label></div>`);
  T.group('Clips',`<div class="bar"><span class="seg" id="duell-two"><button data-v="1">Zwei Clips (je Person)</button><button data-v="0">Ein Clip (beide im Bild)</button></span></div>
    ${[0,1].map(i=>`<div id="duell-cb${i}"><div class="bar"><button class="pri" id="duell-l${i}"></button><input type="file" id="duell-f${i}" accept="video/*" hidden><span class="hint" id="duell-i${i}" style="flex:1 1 140px;margin:0"></span></div>
      <div class="bar" id="duell-cr${i}"><label style="flex:1 1 130px">↔ <input type="range" id="duell-x${i}" min="-30" max="30" step="1" style="width:75%"></label><label style="flex:1 1 130px">🔍 <input type="range" id="duell-z${i}" min="100" max="200" step="2" style="width:75%"></label></div></div>`).join('')}
    <div id="duell-twoBox"><div class="bar">Ansicht <span class="seg" id="duell-view"><button data-v="split">Geteilt</button><button data-v="full">Wer redet, ganz</button></span></div>
      <p class="hint">Es läuft immer nur ein Clip. Beim Wechsel hält er an, der andere macht dort weiter, wo er stehen blieb. In jeden Clip gehören also nur die eigenen Sätze dieser Person.</p></div>
    <div class="bar"><span id="duell-introW">${side('intro','Einstieg spricht')}</span>${side('first','Erste Wahl')}<span id="duell-lastW">${side('last','Schlussfrage stellt')}</span></div>`);
  T.group('Pokémon',`<div id="duell-pk"></div><p class="hint">Reihenfolge = wie im Video genannt. Der kurze Text steht unter dem Namen. „Geklaut!“ knallt einen Stempel darauf.</p>`);
  T.group('Mittippen',`<div class="bar"><button class="pri big" id="duell-tap">👆 Zeiten mittippen</button><button id="duell-play">▶ Probe</button><button id="duell-rec">⏺ Für Aufnahme (Vollbild)</button><span class="hbw-clock" id="duell-time"></span></div>
    <p class="hint" id="duell-hint"></p><div id="duell-times"></div>`);
  T.group('Anordnen',`<div class="bar"><button class="pri" id="duell-arr">✥ Anordnen</button><label><input type="checkbox" id="duell-snd"> Ton</label></div>
    <div id="duell-arrBox" hidden><div class="bar"><span class="seg" id="duell-arrSel" style="flex-wrap:wrap"></span></div><div class="bar"><label style="flex:1 1 200px">Größe <input type="range" id="duell-arrS" min="40" max="160" step="1" style="width:100%"></label><b id="duell-arrSv"></b></div>
      <div class="bar"><button id="duell-arrC">⇔ mittig</button><button id="duell-arrR">↺ Element</button><button id="duell-arrRA">↺ Alles</button></div></div>
    <p class="hint">Oben wählen, auf der Bühne ziehen, zwei Finger = Größe.</p>`);
  T.order(['Duelle','Szenario','Clips','Pokémon','Mittippen','Anordnen','Ablauf','Bühne'],['Ablauf','Bühne']);
  const say=T.status,busyMsg=()=>{if(idle())return false;say('Erst den Ablauf beenden (⟲ Zurück auf Anfang).');return true;};
  const touched=()=>{save();STEPS=steps();T.updFlow();listUI();timesUI();info();preview();};
  function listUI(){$('list').innerHTML=S.list.map((d,i)=>`<button class="td-pc${i===S.cur?' on':''}" data-i="${i}"><b>${E(d.t||'Szenario')}</b><span>${[0,1].map(s=>`<i style="--c:${COL[s]}">${d.p[s].map(p=>p.p?`<img src="${art(p.p)}" alt="" loading="lazy">`:'<u></u>').join('')}</i>`).join('')}</span></button>`).join('');
    $('list').querySelectorAll('button').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(i===S.cur||busyMsg())return;go(i);});}
  function go(i){S.cur=i;clipsLoad();formUI();touched();}
  function formUI(){const d=D();$('t').value=d.t||'';$('q').value=d.q||'';[0,1].forEach(i=>{$('n'+i).value=S.nm[i]||'';$('x'+i).value=(d.crop[i]||{}).x||0;$('z'+i).value=((d.crop[i]||{}).s||1)*100;});clipUI();pkUI();}
  function clipUI(){const d=D(),two=!!d.two;$('two').querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.v===+two));$('view').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===d.view));
    ['cb1','twoBox','introW','lastW'].forEach(k=>$(k).hidden=!two);
    const o=[0,1].map(i=>`<option value="${i}">${E(nm(i))}</option>`).join('');$('intro').innerHTML=$('first').innerHTML=o;$('last').innerHTML='<option value="-1">wer zuletzt dran war</option>'+o;$('intro').value=d.intro;$('first').value=d.first;$('last').value=d.last;
    [0,1].forEach(i=>{$('l'+i).textContent='🎞 '+(two?'Clip '+nm(i):'Gemeinsamer Clip')+(has(i)?' tauschen':' laden');$('cr'+i).hidden=!has(i);
      $('i'+i).textContent=has(i)?d.cn[i]+(V[i].duration?' · '+fmt(V[i].duration):''):d.cn[i]?'Zuletzt: '+d.cn[i]+' – bitte neu laden':'';});}
  function pkUI(){const d=D();$('pk').innerHTML=[0,1].map(s=>`<div class="td-ps" style="--c:${COL[s]}"><h3>${E(nm(s))}</h3>${d.p[s].map((p,k)=>`<div class="td-row" data-s="${s}" data-k="${k}"><div class="bar"><b>${k+1}.</b><input class="pp" list="hbwNames" value="${E(p.p?HBW.nameOf(p.p):'')}" placeholder="Pokémon"><button class="up"${k?'':' disabled'} title="nach oben">↑</button><label><input type="checkbox" class="ps"${p.st?' checked':''}> Geklaut!</label></div><div class="bar"><input class="pw" value="${E(p.w||'')}" placeholder="Wozu? z. B. macht Licht"></div></div>`).join('')}</div>`).join('');
    $('pk').querySelectorAll('.td-row').forEach(r=>{const s=+r.dataset.s,k=+r.dataset.k,p=()=>D().p[s][k],q=c=>r.querySelector(c);
      q('.pp').onchange=()=>{const v=q('.pp').value.trim(),id=v?HBW.idOf(v):null;q('.pp').classList.toggle('bad',!!v&&!id);if(v&&!id){say('Pokémon „'+v+'“ nicht gefunden.');return;}p().p=id;
        const n=id?D().p.flat().filter(x=>x.p===id).length:0;say(n>1?HBW.nameOf(id)+' ist doppelt dabei.':'');touched();};
      q('.pw').oninput=()=>{p().w=q('.pw').value;touched();};q('.ps').onchange=()=>{p().st=q('.ps').checked?1:0;touched();};
      q('.up').onclick=()=>{const a=D().p[s];[a[k-1],a[k]]=[a[k],a[k-1]];pkUI();touched();};});}
  $('tpl').onchange=()=>{const v=$('tpl').value;$('tpl').value='';if(!v||busyMsg())return;S.list.push(v==='x'?neu('Neues Szenario','Wer schafft es besser?'):neu(...TPL[+v]));const o=D();Object.assign(S.list[S.list.length-1],{two:o.two,view:o.view});go(S.list.length-1);};
  $('del').onclick=()=>{if(busyMsg()||!confirm('Duell „'+(D().t||'')+'“ löschen?'))return;S.list.splice(S.cur,1);if(!S.list.length)S.list=[neu(...TPL[0])];go(Math.max(0,S.cur-1));};
  $('t').oninput=()=>{D().t=$('t').value;touched();};$('q').oninput=()=>{D().q=$('q').value;touched();};
  [0,1].forEach(i=>{$('n'+i).oninput=()=>{S.nm[i]=$('n'+i).value;clipUI();$('pk').querySelectorAll('h3')[i].textContent=nm(i);touched();};
    $('x'+i).oninput=()=>{D().crop[i].x=+$('x'+i).value;save();camDraw();};$('z'+i).oninput=()=>{D().crop[i].s=+$('z'+i).value/100;save();camDraw();};
    $('l'+i).onclick=()=>{if(!busyMsg())$('f'+i).click();};
    $('f'+i).onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const d=D();if(!FILES.has(d))FILES.set(d,[null,null]);FILES.get(d)[i]=f;d.cn[i]=f.name;setV(i,f);clipUI();touched();say('Clip geladen.'+(d.sig&&d.sig===sig()?' Gespeicherte Zeiten passen dazu.':''));};});
  ['two','view'].forEach(k=>$(k).querySelectorAll('button').forEach(b=>b.onclick=()=>{if(busyMsg())return;D()[k]=k==='two'?+b.dataset.v:b.dataset.v;clipUI();touched();}));
  ['intro','first','last'].forEach(k=>$(k).onchange=()=>{if(busyMsg()){clipUI();return;}D()[k]=+$(k).value;touched();});
  $('snd').checked=S.snd;$('snd').onchange=()=>{S.snd=$('snd').checked;save();};

  /* ---------- Clips (nur pro Sitzung, je Duell gemerkt; nichts davon wird gespeichert) ---------- */
  const FILES=new Map();   // Duell → [Datei links/gemeinsam, Datei rechts]
  // Quelle immer ganz neu setzen – iOS ignoriert Zurückspulen manchmal (siehe base.js fresh, v593/v613). Nie im Start-Tipp.
  function setV(i,f){const v=V[i],old=v.getAttribute('src');v.pause();v.removeAttribute('src');try{v.load();}catch(e){}if(old)URL.revokeObjectURL(old);
    if(f){v.onloadedmetadata=()=>{if(!P)try{v.currentTime=.05;}catch(e){}clipUI();timesUI();};v.src=URL.createObjectURL(f);}camDraw();}
  function clipsLoad(){const f=FILES.get(D())||[];[0,1].forEach(i=>setV(i,f[i]));}
  const fmt=s=>{if(s==null)return'–';const m=Math.floor(s/60);return m+':'+(s-m*60).toFixed(1).padStart(4,'0').replace('.',',');};
  const ready=()=>has(0)&&(!D().two||has(1)),N=()=>STEPS.length;
  // P = laufender Clip: k = nächster Schritt, due = so viele Schritte darf die Bühne abspielen, act = laufendes Video
  function start(mode){if(!ready()){say(D().two?'Bitte erst beide Clips laden.':'Bitte erst den Clip laden.');return;}
    const d=D();if(mode==='play'&&!STEPS.some(s=>d.ts[s.k]!=null)){say('Erst die Zeiten mittippen.');return;}
    if(T.autoOn||T.busy||P)return;if(ARR)setArr(false);STEPS=steps();
    const act=STEPS[0].c;P={mode,k:1,due:1,act,ready:false,t0:performance.now(),old:mode==='tap'?{ts:d.ts,sig:d.sig}:null};if(mode==='tap')d.ts={};const me=P;
    build(true);
    // iOS erlaubt Ton nur nach einem Tipp – deshalb den zweiten Clip hier im Tipp kurz anstoßen, sonst bliebe er beim Wechsel stumm oder stehen
    if(d.two){const o=V[1-act],q=o.play();o.pause();if(q&&q.catch)q.catch(()=>{});}
    vplay(act);T.reset2().then(()=>{if(P===me)me.ready=true;});
    if(mode==='tap'&&!T.big)T.unfold($('tap'));info();timesUI();requestAnimationFrame(tick);}
  function vplay(i){const p=V[i].play();if(p&&p.catch)p.catch(e=>{if(P&&P.act===i&&e.name!=='AbortError')say('⚠ Der Clip ließ sich nicht abspielen.');});}
  function trigger(){const s=STEPS[P.k];if(s.a==='sw'){V[P.act].pause();P.act=s.to;vplay(s.to);}P.k++;P.due=P.k;P.last=performance.now();}
  function tap(){if(!P||P.mode!=='tap')return;if(P.k>=N()){finish();return;}const now=performance.now();if(now-(P.tapAt||P.t0)<150)return;P.tapAt=now;
    D().ts[STEPS[P.k].k]=+V[P.act].currentTime.toFixed(2);trigger();timesUI();info();}
  function tick(){if(!P)return;const v=V[P.act],t=v.currentTime,d=D();
    {const el=(performance.now()-P.t0)/1000;if(P.k===1&&el>.6&&el<1.5&&t>el+.8){const m=P.mode;cancel();say('⚠ Der Clip stand nicht am Anfang – ist jetzt neu geladen. Bitte nochmal '+(m==='tap'?'„Zeiten mittippen“':'„Probe“')+' tippen.');return;}}
    if(P.mode==='play'&&P.k<N()){const x=d.ts[STEPS[P.k].k];
      // Zeit erreicht – oder Clip zu Ende, bevor sie kam: trotzdem weiter, damit der Ablauf nie hängen bleibt
      if(v.ended?!T.busy&&performance.now()-(P.last||0)>500:x!=null&&t>=x)trigger();}
    if(P.ready&&!T.busy&&T.stepIdx+1<P.due)T.next();
    const s=(d.two?nm(P.act)+' ':'')+fmt(t)+' / '+fmt(v.duration||0);if($('time').textContent!==s)$('time').textContent=s;
    if(v.ended&&P.k>=N()&&!T.busy&&T.stepIdx>=N()-1){if(!P.endAt)P.endAt=performance.now();
      if(performance.now()-P.endAt>(P.mode==='tap'?300:4000)){finish();return;}}   // Schlussbild noch 4 s stehen lassen (Bildschirmaufnahme beenden)
    requestAnimationFrame(tick);}
  function halt(){P=null;V.forEach(v=>v.pause());const f=FILES.get(D())||[];[0,1].forEach(i=>{if(f[i])setV(i,f[i]);});$('time').textContent='';info();timesUI();T.reset2();}
  function finish(){const m=P.mode;if(m==='tap')D().sig=sig();save();halt();if(m==='tap')say('Zeiten gespeichert. Mit „▶ Probe“ ansehen.');}
  function cancel(){if(!P)return;if(P.old)Object.assign(D(),P.old);halt();}
  T.clipBusy=()=>!!P;T.clipStop=()=>{if(!P)return false;const t=P.mode==='tap';if(t&&P.k>=N())finish();else{cancel();say(t?'Mittippen abgebrochen – die alten Zeiten bleiben.':'Gestoppt.');}return true;};
  const fl=T.view.querySelector('.hbw-float');
  function info(){const tp=P&&P.mode==='tap',all=tp&&P.k>=N(),d=D();
    $('tap').textContent=tp?(all?'■ Fertig – speichern':'👆 JETZT: '+STEPS[P.k].l):'👆 Zeiten mittippen';$('play').textContent=P?(tp?(all?'■ Fertig':'✕ Abbrechen'):'■ Stopp'):'▶ Probe';
    $('hint').textContent=tp?'Knopf oder Bühne antippen, sobald der Schritt dran ist.':!ready()?(d.two?'Erst oben beide Clips laden.':'Erst oben den Clip laden.'):Object.keys(d.ts).length&&d.sig!==sig()?'⚠ Clip oder Reihenfolge hat sich seit dem Mittippen geändert – am besten neu mittippen.':'Der Clip startet mit dem VS-Bild. Danach je Schritt ein Tipp.';
    fl.innerHTML=P?'<button data-f="s">■</button><button data-f="x">✕</button>':'<button data-f="p">▶</button><button data-f="x">✕</button>';
    fl.querySelectorAll('button').forEach(b=>b.onclick=()=>{const f=b.dataset.f;if(f==='p')start('play');else{T.clipStop();if(f==='x'){T.setBig(false);setTimeout(preview,80);}}});}
  function timesUI(){const d=D();let h='';if(Object.keys(d.ts).length||P)STEPS.forEach((s,i)=>{if(!i)return;const v=d.ts[s.k];
      let pr=null;for(let j=i-1;j>0;j--)if(STEPS[j].c===s.c&&d.ts[STEPS[j].k]!=null){pr=d.ts[STEPS[j].k];break;}
      h+=`<div class="hbw-crow td-tm" style="--c:${d.two?COL[s.c]:'#888'}"><span>${E(s.l)}</span><b class="hbw-clock">${fmt(v)}</b>${v==null||P?'':[-.5,-.1,.1,.5].map(x=>`<button data-k="${s.k}" data-d="${x}">${x>0?'+':'−'}${String(Math.abs(x)).replace('.',',')}</button>`).join('')}${v!=null&&pr!=null&&v<pr?'<em>⚠ vor dem vorigen Schritt</em>':''}</div>`;});
    if(h&&d.two)h='<p class="hint">Farbe = in wessen Clip die Zeit gilt.</p>'+h;$('times').innerHTML=h;
    $('times').querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=b.dataset.k;D().ts[k]=Math.max(0,Math.round((D().ts[k]+ +b.dataset.d)*10)/10);save();timesUI();});}
  $('tap').onclick=()=>{if(P&&P.mode==='tap')tap();else if(!P)start('tap');};$('play').onclick=()=>{if(P)T.clipStop();else start('play');};
  $('rec').onclick=()=>{if(!ready()){start('play');return;}if(P)T.clipStop();if(ARR)setArr(false);T.setBig(true);T.reset2();};
  T.stage.addEventListener('pointerdown',e=>{if(P&&P.mode==='tap'){e.preventDefault();tap();}});

  /* ---------- ✥ Anordnen ---------- */
  let sel='head',drag=null,pinch=null;const ptrs=new Map(),r1=v=>Math.round(v*10)/10;
  function renderArr(){build(false);const F=sel==='fin';for(let s=0;s<2;s++)for(let k=0;k<3;k++)slotSet(s,k,true);
    if(F){finFill();fin.classList.add('on','txt');dim.classList.add('on');team.classList.add('gone');}else[0,1].forEach(s=>{const p=D().p[s].find(p=>p.p)||{p:s?143:181,w:'Beispiel'};PK[s].innerHTML=pickHtml({...p,st:0});});}
  function selUI(){$('arrSel').innerHTML=Object.keys(EL).map(k=>`<button data-k="${k}" class="${k===sel?'on':''}">${LN[k]}</button>`).join('');
    $('arrSel').querySelectorAll('button').forEach(b=>b.onclick=()=>{sel=b.dataset.k;renderArr();selUI();});
    for(const k in EL)EL[k].classList.toggle('td-sel',ARR&&k===sel);const v=S.lay[sel]||{s:1};$('arrS').value=Math.round((v.s||1)*100);$('arrSv').textContent=$('arrS').value+' %';}
  function setArr(on){if(on&&busyMsg())return;ARR=on;T.view.classList.toggle('td-arr',on);$('arrBox').hidden=!on;$('arr').textContent=on?'✓ Fertig':'✥ Anordnen';$('arr').classList.toggle('pri',!on);if(on)renderArr();else preview();selUI();}
  $('arr').onclick=()=>setArr(!ARR);
  T.layer.addEventListener('pointerdown',e=>{if(!ARR)return;const r=EL[sel].getBoundingClientRect(),inS=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom,el=inS?EL[sel]:e.target.closest('[data-l]');if(!el&&!ptrs.size)return;e.preventDefault();
    ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});try{T.layer.setPointerCapture(e.pointerId);}catch(_){}
    if(ptrs.size===2){drag=null;const[a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)||1,s:layGet(sel).s||1};return;}if(!el)return;
    sel=el.dataset.l;selUI();const q=T.stage.getBoundingClientRect(),v=layGet(sel);drag={id:e.pointerId,sx:e.clientX,sy:e.clientY,x:v.x||0,y:v.y||0,w:q.width,h:q.height};});
  T.layer.addEventListener('pointermove',e=>{if(!ARR||!ptrs.has(e.pointerId))return;e.preventDefault();ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});const v=layGet(sel);
    if(pinch&&ptrs.size>=2){const[a,b]=[...ptrs.values()];v.s=Math.max(.4,Math.min(1.6,Math.round(pinch.s*Math.hypot(a.x-b.x,a.y-b.y)/pinch.d*100)/100));applyLay();selUI();return;}
    if(!drag||e.pointerId!==drag.id)return;let x=r1(drag.x+(e.clientX-drag.sx)/drag.w*100),y=r1(drag.y+(e.clientY-drag.sy)/drag.h*100);v.x=Math.abs(x)<1.2?0:x;v.y=Math.abs(y)<1.2?0:y;applyLay();});
  const endP=e=>{if(!ptrs.delete(e.pointerId))return;if(ptrs.size<2)pinch=null;if(drag&&e.pointerId===drag.id)drag=null;if(!ptrs.size)save();};
  T.layer.addEventListener('pointerup',endP);T.layer.addEventListener('pointercancel',endP);
  $('arrS').oninput=()=>{layGet(sel).s=+$('arrS').value/100;$('arrSv').textContent=$('arrS').value+' %';applyLay();save();};
  $('arrC').onclick=()=>{const a=EL[sel].getBoundingClientRect(),q=T.stage.getBoundingClientRect(),v=layGet(sel);v.x=r1((v.x||0)+(q.left+q.width/2-a.left-a.width/2)/q.width*100);applyLay();save();};
  $('arrR').onclick=()=>{delete S.lay[sel];applyLay();selUI();save();};$('arrRA').onclick=()=>{if(!confirm('Alle Elemente zurück an ihren Platz?'))return;S.lay={};applyLay();selUI();save();};

  T.onResize(()=>camDraw());
  T.onActive(on=>{if(!on){if(P)cancel();if(ARR)setArr(false);if(T.big)T.setBig(false);return;}
    HBW.names().then(()=>{pkUI();touched();}).catch(()=>say('Deutsche Namen konnten nicht geladen werden.'));STEPS=steps();T.updFlow();T.reset2();});
  STEPS=steps();applyLay();listUI();formUI();timesUI();info();selUI();
})();
