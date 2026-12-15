/* ===================== SZENARIO-TEAM (Werkstatt, seit v579) =====================
   Short-Format „Welche Pokémon nimmst du mit …?“: ein Szenario mit festen Rollen (Feuer, Wasser, …),
   je Rolle ein Pokémon. Hauptelement ist die Team-Karte (eckig, wie ein Missions-Ausweis) im unteren Drittel;
   das Pokémon, über das gerade geredet wird, erscheint groß darüber (mit Beleg), Kandidaten fliegen raus,
   beim nächsten Schritt fliegt es in sein Fach. Ende: Karte in die Mitte, Stempel „Überlebenschance“.
   Kamera-Clip liegt die ganze Zeit UNTER den Einblendungen (HBW.create clipBg). */
(function(){
  const T=HBW.create({key:'szenario',title:'Szenario-Team',icon:'🎒',autoSec:1.6,clip:true,clipBg:true,
    desc:'Welche Pokémon nimmst du mit? Szenario mit Rollen, die Team-Karte füllt sich Rolle für Rolle. Nur Shorts.'});
  const E=HBW.esc;
  /* ---------- Vorlagen ---------- */
  const TPL={
    insel:{t:'Einsame Insel',ic:'🏝',r:[['🔥','Feuer'],['💧','Trinkwasser'],['🍖','Nahrung'],['🏠','Unterkunft'],['🚤','Transport'],['🛡','Schutz']]},
    zombie:{t:'Zombie-Apokalypse',ic:'🧟',r:[['🗼','Wache'],['💊','Heiler'],['⚔️','Kämpfer'],['🔭','Späher'],['🚙','Fahrzeug'],['😄','Moral']]},
    umzug:{t:'Umzug',ic:'📦',r:[['💪','Schlepper'],['🚚','Fahrer'],['🔧','Aufbau'],['🧽','Putzen'],['📦','Packer'],['🎉','Motivation']]},
    bank:{t:'Banküberfall',ic:'💰',r:[['💻','Hacker'],['🔓','Tresor'],['🏎','Fahrer'],['🎭','Ablenkung'],['👻','Tarnung'],['💪','Muskeln']]},
    berg:{t:'Mount Everest',ic:'🏔',r:[['🌬','Sauerstoff'],['🎒','Träger'],['❄️','Lawinen'],['🔥','Wärme'],['🪢','Seil'],['🚁','Rettung']]},
    resto:{t:'Eigenes Restaurant',ic:'🍽',r:[['👨‍🍳','Koch'],['🍷','Kellner'],['🧼','Spüler'],['🚪','Türsteher'],['🛵','Lieferant'],['💶','Kasse']]},
  };
  const fromTpl=k=>{const v=TPL[k];return{t:v.t,ic:v.ic,sub:'',pct:'',end:'Wen hättest du genommen?',roles:v.r.map(([ic,n])=>({ic,n,p:null,c:[],w:''}))};};
  // Beispiel, damit man sofort etwas sieht (Belege frei anpassbar)
  const demo=()=>{const s=fromTpl('insel');s.sub='nur Gen 1–3';s.pct=82;
    [[6,[59,38],'Flammenwurf – Feuer in Sekunden'],[9,[],'Hydropumpe aus den Kanonen'],[357,[],'Früchte wachsen an seinem Hals'],
     [68,[],'Vier Arme – Hütte an einem Tag'],[131,[130],'Trägt Menschen übers Meer'],[143,[],'Liegt einfach vor dem Eingang']]
      .forEach(([p,c,w],i)=>Object.assign(s.roles[i],{p,c,w}));return s;};
  let S=T.load({list:null,cur:0,y:44,sz:100,snd:true});
  if(!Array.isArray(S.list)||!S.list.length){S.list=[demo()];S.cur=0;}
  if(S.cur>=S.list.length)S.cur=0;
  const save=()=>T.saveOwn({list:S.list,cur:S.cur,y:S.y,sz:S.sz,snd:S.snd});
  const SC=()=>S.list[S.cur];

  /* ---------- Ton (kurz, WebAudio; Ton-Wächter: __dead prüfen) ---------- */
  let AC=null;const ac=()=>{if(!AC||AC.__dead){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){AC=null;}}return AC;};
  function tone(f0,f1,d,type,v){if(!S.snd)return;const c=ac();if(!c)return;try{if(c.state!=='running')c.resume();
    const o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v||.25,t+.015);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d+.05);}catch(e){}}
  const SND={pop:()=>tone(520,980,.16,'sine',.28),out:()=>tone(420,140,.22,'triangle',.18),fly:()=>tone(300,900,.28,'triangle',.14),
    lock:()=>{tone(880,880,.08,'square',.08);setTimeout(()=>tone(1320,1320,.12,'square',.07),70);},card:()=>tone(200,520,.35,'triangle',.18),
    stamp:()=>{tone(110,55,.3,'sawtooth',.3);tone(70,40,.35,'sine',.4);}};

  /* ---------- Bühne ---------- */
  T.layer.innerHTML=`<div class="sz-dim"></div><div class="sz-card hid"><div class="sz-head"><span class="ic"></span><div class="tt"><b></b><i></i></div></div><div class="sz-grid"></div></div>
    <div class="sz-hov"></div><div class="sz-stamp"><small>Überlebens&shy;chance</small><b></b></div><div class="sz-end"></div>`;
  const L=s=>T.layer.querySelector(s);
  const card=L('.sz-card'),grid=L('.sz-grid'),hov=L('.sz-hov'),stamp=L('.sz-stamp'),endT=L('.sz-end'),dim=L('.sz-dim');
  const art=id=>HBW.art(id);
  function geo(){T.layer.style.setProperty('--y',S.y+'cqh');T.layer.style.setProperty('--s',S.sz/100);}
  // Karte aufbauen; filled = alle Pokémon schon drin (Vorschau beim Bearbeiten)
  function build(filled){const s=SC();geo();
    card.querySelector('.ic').textContent=s.ic||'';card.querySelector('b').textContent=s.t||'';const sub=card.querySelector('i');sub.textContent=s.sub||'';sub.hidden=!s.sub;
    const n=s.roles.length;grid.style.setProperty('--cols',n<=3?n:n===4?2:3);
    grid.innerHTML=s.roles.map((r,i)=>`<div class="sz-cell${filled&&r.p?' full':''}" data-i="${i}"><div class="r"><span>${E(r.ic||'')}</span>${E(r.n||'')}</div>
      <div class="pk"><em>${E(r.ic||'?')}</em>${r.p?`<img src="${art(r.p)}" alt="">`:''}</div><div class="nm">${filled&&r.p?E(HBW.nameOf(r.p)):''}</div></div>`).join('');
    hov.innerHTML='';hov.className='sz-hov';stamp.className='sz-stamp';endT.className='sz-end';dim.className='sz-dim';card.classList.remove('fin');card.style.top='';
    stamp.querySelector('b').textContent=s.pct!==''&&s.pct!=null?s.pct+' %':'';endT.textContent=s.end||'';
    T.stage.classList.toggle('sz-s',T.fmt==='shorts');}
  const cell=i=>grid.querySelector(`.sz-cell[data-i="${i}"]`);
  const idle=()=>!T.busy&&!T.autoOn&&!(T.clipBusy&&T.clipBusy())&&T.stepIdx<0;
  function preview(){if(!idle())return;build(true);card.classList.remove('hid');}

  /* ---------- Ablauf ---------- */
  let STEPS=[],PEND=null;   // PEND = Rolle, deren Pokémon gerade groß über der Karte steht und noch ins Fach muss
  function steps(){const s=SC(),st=[{a:'card',l:'Karte: '+(s.t||'Szenario')}];
    s.roles.forEach((r,i)=>{if(!r.p)return;const cs=(r.c||[]).filter(x=>x&&x!==r.p);
      if(cs.length)st.push({a:'cand',i,l:(r.n||'Rolle')+' · Kandidaten'});st.push({a:'pick',i,l:(r.n||'Rolle')+' · '+HBW.nameOf(r.p)});});
    st.push({a:'end',l:'Ergebnis'});return st;}
  const wait=ms=>HBW.sleep(ms);
  function hovImg(id,cls){const d=document.createElement('div');d.className='sz-big '+(cls||'');d.dataset.id=id;
    d.innerHTML=`<div class="im"><img src="${art(id)}" alt=""></div><div class="nm">${E(HBW.nameOf(id))}</div>`;return d;}
  function activate(i){grid.querySelectorAll('.sz-cell').forEach(c=>c.classList.toggle('act',+c.dataset.i===i));}
  // Pokémon über der Karte fliegt in sein Fach
  async function flyPending(){if(PEND==null)return;const i=PEND;PEND=null;const r=SC().roles[i],c=cell(i),big=hov.querySelector('.sz-big.pick');
    hov.querySelectorAll('.sz-why').forEach(w=>w.classList.add('go'));
    if(!c||!big){if(c){c.classList.add('full');c.querySelector('.nm').textContent=HBW.nameOf(r.p);}hov.innerHTML='';return;}
    const im=c.querySelector('img'),a=big.querySelector('img').getBoundingClientRect();
    c.classList.add('full');c.querySelector('.nm').textContent=HBW.nameOf(r.p);
    const b=im.getBoundingClientRect();big.style.visibility='hidden';SND.fly();
    const k=a.width/Math.max(1,b.width);
    await im.animate([{transformOrigin:'0 0',transform:`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${k})`},{transformOrigin:'0 0',transform:'none'}],
      {duration:620,easing:'cubic-bezier(.5,0,.25,1)'}).finished.catch(()=>{});
    hov.innerHTML='';c.classList.remove('act');c.classList.add('lock');SND.lock();setTimeout(()=>c.classList.remove('lock'),500);}
  async function run(k){const st=STEPS[k];if(!st)return;const s=SC();
    if(st.a==='card'){PEND=null;build(false);card.classList.add('hid');void card.offsetWidth;card.classList.remove('hid');SND.card();await wait(700);return;}
    await flyPending();
    if(st.a==='cand'){const r=s.roles[st.i];activate(st.i);const ids=[r.p,...r.c.filter(x=>x&&x!==r.p)].slice(0,4);
      // Reihenfolge mischen, damit der Gewählte nicht immer vorne steht (fest je Rolle, damit Probe = Aufnahme)
      ids.sort((x,y)=>((x*7919+st.i*31)%97)-((y*7919+st.i*31)%97));
      hov.className='sz-hov many n'+ids.length;ids.forEach((id,j)=>{const d=hovImg(id,'cand');d.style.animationDelay=(j*120)+'ms';hov.appendChild(d);setTimeout(SND.pop,j*120);});
      await wait(500+ids.length*120);return;}
    if(st.a==='pick'){const r=s.roles[st.i];activate(st.i);
      const old=[...hov.querySelectorAll('.sz-big')];
      if(old.length){const me=old.find(d=>+d.dataset.id===r.p);old.forEach(d=>{if(d!==me)d.classList.add('out');});SND.out();await wait(520);
        // Gewählter gleitet in die Mitte und wird groß
        const a=me?me.querySelector('.im').getBoundingClientRect():null;hov.className='sz-hov';old.forEach(d=>{if(d!==me)d.remove();});
        if(me){me.classList.remove('cand');me.classList.add('pick');me.style.animation='none';const b=me.querySelector('.im').getBoundingClientRect();
          await me.animate([{transform:`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${a.width/Math.max(1,b.width)})`,transformOrigin:'0 0'},{transform:'none',transformOrigin:'0 0'}],
            {duration:480,easing:'cubic-bezier(.3,.9,.3,1)'}).finished.catch(()=>{});}}
      else{hov.className='sz-hov';hov.appendChild(hovImg(r.p,'pick'));SND.pop();await wait(450);}
      {const w=document.createElement('div');w.className='sz-why';w.innerHTML=`<span>${E(r.ic||'')} ${E(r.n||'')}</span><b>${E(HBW.nameOf(r.p))}</b>${E(r.w||'')}`;hov.appendChild(w);}
      PEND=st.i;await wait(350);return;}
    if(st.a==='end'){activate(-1);dim.classList.add('on');
      // Karte in die Mitte (etwas über die Mitte, damit Stempel darüber und Schluss-Text darunter Platz haben)
      const H=T.stage.clientHeight||1,ch=card.offsetHeight/H*100,top=Math.max(14,(100-ch)/2+3);
      card.style.top=top+'cqh';stamp.style.top='calc('+top+'cqh - 25cqw)';endT.style.top='calc('+(top+ch)+'cqh + 2.5cqw)';card.classList.add('fin');await wait(850);
      if(stamp.querySelector('b').textContent){stamp.classList.add('on');setTimeout(SND.stamp,180);await wait(650);}
      if(s.end){endT.classList.add('on');await wait(500);}return;}
  }
  T.flow({count:()=>STEPS.length,label:i=>STEPS[i]?STEPS[i].l:'',
    estimate:i=>{const s=STEPS[i];if(!s)return 0;const fly=PEND!=null||s.a!=='card'?650:0;
      return s.a==='card'?700:s.a==='cand'?650+fly+400:s.a==='pick'?(STEPS[i-1]&&STEPS[i-1].a==='cand'?1350:800)+(STEPS[i-1]&&STEPS[i-1].a==='cand'?0:fly):2000+fly;},
    reset:async()=>{PEND=null;STEPS=steps();build(false);card.classList.add('hid');
      const s=SC();s.roles.forEach(r=>[r.p,...(r.c||[])].forEach(id=>{if(id)HBW.loadImg(art(id)).catch(()=>{});}));
      setTimeout(preview,60);},
    run:async i=>run(i)});

  /* ---------- Bedienung ---------- */
  const tplOpts=Object.entries(TPL).map(([k,v])=>`<option value="${k}">${v.ic} ${E(v.t)}</option>`).join('');
  T.group('Szenario',`<div class="bar"><select id="szenario-sel" style="flex:1 1 200px"></select></div>
    <div class="bar"><select id="szenario-tpl"><option value="">＋ Neu aus Vorlage …</option>${tplOpts}<option value="leer">Leer (6 Rollen)</option></select>
      <button id="szenario-dup">⧉ Kopie</button><button id="szenario-del">✕ Löschen</button></div>
    <div class="bar"><label style="flex:0 0 auto">Symbol <input id="szenario-ic" style="width:56px;text-align:center"></label>
      <label style="flex:1 1 180px">Titel <input id="szenario-t" style="width:100%"></label></div>
    <div class="bar"><label style="flex:1 1 180px">Bedingung <input id="szenario-sub" placeholder="z. B. nur Gen 1 (leer = keine)" style="width:100%"></label></div>
    <div class="bar"><label>Überlebenschance <input type="number" id="szenario-pct" min="0" max="100" step="1" placeholder="aus" style="width:76px"> %</label>
      <label style="flex:1 1 180px">Schluss-Text <input id="szenario-end" style="width:100%"></label></div>`);
  T.group('Team',`<div id="szenario-roles"></div><div class="bar"><button id="szenario-add">＋ Rolle</button></div>
    <p class="hint">Je Rolle: Symbol, Name, Pokémon, Beleg (erscheint groß beim Pokémon). Kandidaten (mit Komma) kommen vorher dazu und fliegen raus.</p>`);
  T.group('Team-Karte',`<div class="bar"><label style="flex:1 1 200px">Karte Höhe <input type="range" id="szenario-y" min="6" max="62" step="1" style="width:100%"></label>
      <label style="flex:1 1 200px">Größe <input type="range" id="szenario-sz" min="70" max="115" step="1" style="width:100%"></label></div>
    <div class="bar"><label><input type="checkbox" id="szenario-snd"> Ton</label></div>
    <p class="hint">Tipp: Shorts-Sicherheitszonen unter „Bühne“ einschalten – die Karte sollte rechts nicht unter die YouTube-Knöpfe ragen.</p>`);
  T.order(['Ablauf','Szenario','Team','Kamera-Clip','Team-Karte','Bühne'],['Bühne']);
  const $=T.$;
  const touched=()=>{save();STEPS=steps();T.updFlow();preview();};
  function selUI(){$('sel').innerHTML=S.list.map((s,i)=>`<option value="${i}">${E((s.ic||'')+' '+(s.t||'Szenario')+(s.sub?' · '+s.sub:''))}</option>`).join('');$('sel').value=S.cur;}
  function headUI(){const s=SC();$('ic').value=s.ic||'';$('t').value=s.t||'';$('sub').value=s.sub||'';$('pct').value=s.pct===''||s.pct==null?'':s.pct;$('end').value=s.end||'';}
  const nm=id=>id?HBW.nameOf(id):'';
  function rolesUI(){const s=SC();
    $('roles').innerHTML=s.roles.map((r,i)=>`<div class="sz-row" data-i="${i}">
      <div class="bar"><input class="ri" value="${E(r.ic||'')}" style="width:52px;text-align:center"><input class="rn" value="${E(r.n||'')}" placeholder="Rolle" style="flex:1 1 90px">
        <input class="rp" list="hbwNames" value="${E(nm(r.p))}" placeholder="Pokémon" style="flex:1 1 120px">
        <button class="up" title="nach oben"${i?'':' disabled'}>↑</button><button class="rm" title="Rolle entfernen"${s.roles.length>2?'':' disabled'}>✕</button></div>
      <div class="bar"><input class="rw" value="${E(r.w||'')}" placeholder="Beleg, z. B. Flammenwurf" style="flex:2 1 160px">
        <input class="rc" value="${E((r.c||[]).map(nm).join(', '))}" placeholder="Kandidaten (optional)" style="flex:1 1 140px"></div></div>`).join('');
    $('roles').querySelectorAll('.sz-row').forEach(row=>{const i=+row.dataset.i,r=()=>SC().roles[i],q=c=>row.querySelector(c);
      q('.ri').oninput=()=>{r().ic=q('.ri').value.trim();touched();};
      q('.rn').oninput=()=>{r().n=q('.rn').value;touched();};
      q('.rw').oninput=()=>{r().w=q('.rw').value;touched();};
      q('.rp').onchange=()=>{const v=q('.rp').value.trim(),id=v?HBW.idOf(v):null;
        q('.rp').classList.toggle('bad',!!v&&!id);if(v&&!id){T.status('Pokémon „'+v+'“ nicht gefunden.');return;}r().p=id;T.status('');touched();};
      q('.rc').onchange=()=>{const parts=q('.rc').value.split(/[,;]/).map(x=>x.trim()).filter(Boolean),ids=parts.map(x=>HBW.idOf(x)),bad=parts.filter((x,j)=>!ids[j]);
        q('.rc').classList.toggle('bad',bad.length>0);T.status(bad.length?'Nicht gefunden: '+bad.join(', '):'');r().c=ids.filter(Boolean);touched();};
      q('.up').onclick=()=>{const R=SC().roles;[R[i-1],R[i]]=[R[i],R[i-1]];rolesUI();touched();};
      q('.rm').onclick=()=>{SC().roles.splice(i,1);rolesUI();touched();};});
    $('add').disabled=s.roles.length>=6;}
  $('sel').onchange=()=>{S.cur=+$('sel').value;headUI();rolesUI();touched();};
  $('tpl').onchange=()=>{const k=$('tpl').value;$('tpl').value='';if(!k)return;
    const s=k==='leer'?{t:'Neues Szenario',ic:'❓',sub:'',pct:'',end:'Wen hättest du genommen?',roles:Array.from({length:6},(_,i)=>({ic:'⭐',n:'Rolle '+(i+1),p:null,c:[],w:''}))}:fromTpl(k);
    S.list.push(s);S.cur=S.list.length-1;selUI();headUI();rolesUI();touched();};
  $('dup').onclick=()=>{const c=JSON.parse(JSON.stringify(SC()));c.t=(c.t||'')+' (Kopie)';S.list.splice(S.cur+1,0,c);S.cur++;selUI();headUI();rolesUI();touched();};
  $('del').onclick=()=>{if(!confirm('Szenario „'+(SC().t||'')+'“ löschen?'))return;S.list.splice(S.cur,1);if(!S.list.length)S.list=[fromTpl('insel')];S.cur=Math.max(0,S.cur-1);selUI();headUI();rolesUI();touched();};
  [['ic','ic'],['t','t'],['sub','sub'],['end','end']].forEach(([id,k])=>$(id).oninput=()=>{SC()[k]=$(id).value;if(id!=='end')selUI();touched();});
  $('pct').oninput=()=>{const v=$('pct').value;SC().pct=v===''?'':Math.max(0,Math.min(100,Math.round(+v)));touched();};
  $('add').onclick=()=>{SC().roles.push({ic:'⭐',n:'Rolle',p:null,c:[],w:''});rolesUI();touched();};
  [['y','y'],['sz','sz']].forEach(([id,k])=>{$(id).value=S[k];$(id).oninput=()=>{S[k]=+$(id).value;geo();save();};});
  $('snd').checked=S.snd;$('snd').onchange=()=>{S.snd=$('snd').checked;save();};
  T.onFormat(()=>{if(idle())preview();});
  T.onActive(on=>{if(!on)return;HBW.names().then(()=>{rolesUI();selUI();preview();}).catch(()=>T.status('Deutsche Namen konnten nicht geladen werden.'));
    STEPS=steps();T.updFlow();T.reset2();});
  selUI();headUI();rolesUI();STEPS=steps();
})();
