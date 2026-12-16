/* ===================== SZENARIO-TEAM (Werkstatt, seit v579) =====================
   Short-Format „Welche Pokémon nimmst du mit …?“: ein Szenario mit festen Rollen (Feuer, Wasser, …),
   je Rolle ein Pokémon. Seit v580 als Fächer: je Rolle eine Karte (Rolle, Pokémon, Beleg), die von rechts unten
   in die Mitte schwingt; die vorige wandert in den Stapel links unten. Seit v581 ohne Kandidaten, eigene Symbole. Ende: Stapel fächert auf → 2×3-Raster, Stempel „Überlebenschance“ zählt hoch und wird zu „?“.
   Kamera-Clip liegt die ganze Zeit UNTER den Einblendungen (HBW.create clipBg). */
(function(){
  const T=HBW.create({key:'szenario',title:'Szenario-Team',icon:'🎒',autoSec:1.6,clip:true,clipBg:true,
    desc:'Welche Pokémon nimmst du mit? Je Rolle schwingt eine Karte in die Mitte, am Ende fächert das Team auf. Nur Shorts.'});
  const E=HBW.esc;
  /* ---------- Vorlagen ---------- */
  const TPL={
    insel:{t:'Einsame Insel',ic:'i:insel',r:[['feuer','Feuer'],['wasser','Trinkwasser'],['nahrung','Nahrung'],['haus','Unterkunft'],['boot','Transport'],['schutz','Schutz']]},
    zombie:{t:'Zombie-Apokalypse',ic:'i:zombie',r:[['wache','Wache'],['heiler','Heiler'],['kampf','Kämpfer'],['spaeher','Späher'],['auto','Fahrzeug'],['moral','Moral']]},
    umzug:{t:'Umzug',ic:'i:umzug',r:[['kraft','Schlepper'],['lkw','Fahrer'],['werkzeug','Aufbau'],['sauber','Putzen'],['kiste','Packer'],['stern','Motivation']]},
    bank:{t:'Banküberfall',ic:'i:bank',r:[['laptop','Hacker'],['tresor','Tresor'],['blitz','Fahrer'],['megafon','Ablenkung'],['geist','Tarnung'],['kraft','Muskeln']]},
    berg:{t:'Mount Everest',ic:'i:berg',r:[['wind','Sauerstoff'],['rucksack','Träger'],['eis','Lawinen'],['sonne','Wärme'],['karabiner','Seil'],['rettung','Rettung']]},
    resto:{t:'Eigenes Restaurant',ic:'i:restaurant',r:[['koch','Koch'],['kellner','Kellner'],['spuelen','Spüler'],['tuer','Türsteher'],['liefern','Lieferant'],['geld','Kasse']]},
  };
  const fromTpl=k=>{const v=TPL[k];return{t:v.t,ic:v.ic,pct:'',end:'Wen hättest du genommen?',roles:v.r.map(([ic,n])=>({ic:'i:'+ic,n,p:null,w:''}))};};
  // Beispiel, damit man sofort etwas sieht (Belege frei anpassbar)
  const demo=()=>{const s=fromTpl('insel');
    [[6,'Flammenwurf – Feuer in Sekunden'],[9,'Hydropumpe aus den Kanonen'],[357,'Früchte wachsen an seinem Hals'],
     [68,'Vier Arme – Hütte an einem Tag'],[131,'Trägt Menschen übers Meer'],[143,'Liegt einfach vor dem Eingang']]
      .forEach(([p,w],i)=>Object.assign(s.roles[i],{p,w}));return s;};
  /* ---------- Symbole (eigene Linien-Symbole aus szdata.js; v579/v580 hatten Emojis → umgestellt) ---------- */
  const ICO=window.SZ_ICONS||{};
  const EMO={'🏝':'insel','🧟':'zombie','📦':'kiste','💰':'bank','🏔':'berg','🍽':'restaurant','🔥':'feuer','💧':'wasser','🍖':'nahrung','🏠':'haus','🚤':'boot','🛡':'schutz',
    '🗼':'wache','💊':'heiler','⚔️':'kampf','🔭':'spaeher','🚙':'auto','😄':'moral','💪':'kraft','🚚':'lkw','🔧':'werkzeug','🧽':'sauber','🎉':'stern','💻':'laptop','🔓':'tresor',
    '🏎':'blitz','🎭':'megafon','👻':'geist','🌬':'wind','🎒':'rucksack','❄️':'eis','🪢':'karabiner','🚁':'rettung','👨‍🍳':'koch','🍷':'kellner','🧼':'spuelen','🚪':'tuer',
    '🛵':'liefern','💶':'geld','⭐':'stern','❓':'frage'};
  const icK=ic=>ic&&ic.startsWith('i:')?ic.slice(2):null;
  const icon=(ic,cls)=>{const k=icK(ic);return k&&ICO[k]?`<svg class="szi ${cls||''}" viewBox="0 0 24 24" aria-hidden="true">${ICO[k][1]}</svg>`:`<span class="sze ${cls||''}">${E(ic||'')}</span>`;};
  let S=T.load({list:null,cur:0,cy:30,sz:100,snd:true});
  if(!(S.cy>=10&&S.cy<=45))S.cy=30;
  if(!Array.isArray(S.list)||!S.list.length){S.list=[demo()];S.cur=0;}
  if(S.cur>=S.list.length)S.cur=0;
  // v581: Emojis der alten Vorlagen auf eigene Symbole umstellen (eigene Emojis bleiben)
  S.list.forEach(s=>{if(EMO[s.ic])s.ic='i:'+EMO[s.ic];(s.roles||[]).forEach(r=>{if(EMO[r.ic])r.ic='i:'+EMO[r.ic];});});
  const save=()=>T.saveOwn({list:S.list,cur:S.cur,cy:S.cy,sz:S.sz,snd:S.snd});
  const SC=()=>S.list[S.cur];

  /* ---------- Ton (kurz, WebAudio; Ton-Wächter: __dead prüfen) ---------- */
  let AC=null;const ac=()=>{if(!AC||AC.__dead){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){AC=null;}}return AC;};
  function tone(f0,f1,d,type,v){if(!S.snd)return;const c=ac();if(!c)return;try{if(c.state!=='running')c.resume();
    const o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v||.25,t+.015);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d+.05);}catch(e){}}
  const SND={pop:()=>tone(520,980,.16,'sine',.28),out:()=>tone(420,140,.22,'triangle',.18),fly:()=>tone(300,900,.28,'triangle',.14),
    lock:()=>{tone(880,880,.08,'square',.08);setTimeout(()=>tone(1320,1320,.12,'square',.07),70);},card:()=>tone(200,520,.35,'triangle',.18),
    stamp:()=>{tone(110,55,.3,'sawtooth',.3);tone(70,40,.35,'sine',.4);},tick:()=>tone(1500,1500,.03,'square',.05),
    q:()=>{tone(330,660,.18,'triangle',.22);setTimeout(()=>tone(660,440,.3,'triangle',.2),150);}};

  /* ---------- Bühne: Fächer ----------
     Karten drehen um einen Punkt knapp unter dem Bild (P = 50 % / 108 % der Bühne): neue Karte kommt von rechts unten
     in die Mitte, die vorige schwingt nach links und landet als kleine Karte im Stapel links unten. Ende: Stapel fächert
     auf und klappt ins Raster (2×3), Stempel „Überlebenschance“ zählt hoch und wird zum Fragezeichen.
     Bewegungen rechnen in Ebenen-Pixeln (offsetLeft/Top), damit sie auch in der Großansicht (skaliert) stimmen. */
  const COL=['#f57c00','#1e88e5','#43a047','#8d6e63','#00897b','#607d8b','#8e24aa','#c62828'];
  T.layer.innerHTML=`<div class="sz-dim"></div><div class="sz-stk"></div><div class="sz-cnt"></div><div class="sz-fan"></div><div class="sz-grid"></div>
    <div class="sz-stamp"><small>Überlebens&shy;chance</small><b></b></div><div class="sz-end"></div>`;
  const L=s=>T.layer.querySelector(s);
  const fan=L('.sz-fan'),stk=L('.sz-stk'),cnt=L('.sz-cnt'),grid=L('.sz-grid'),stamp=L('.sz-stamp'),endT=L('.sz-end'),dim=L('.sz-dim');
  const art=id=>HBW.art(id);
  function geo(){T.layer.style.setProperty('--k',S.sz/100);T.layer.style.setProperty('--cy',S.cy+'cqh');}
  const col=i=>COL[i%COL.length];
  const head=(r,i)=>`<div class="h" style="--hf:${Math.min(1,Math.max(.62,9/Math.max(1,[...(r.n||'')].length+1)))}">${icon(r.ic)}<em>${E(r.n||'')}</em></div>`;
  const pickB=r=>`<div class="b"><img class="pk" src="${art(r.p)}" alt=""><div class="n">${E(HBW.nameOf(r.p))}</div><div class="w">${E(r.w||'')}</div></div>`;
  function cardEl(i){const s=SC(),d=document.createElement('div');d.className='sz-c';d.dataset.i=i;
    if(i<0){d.classList.add('sc');d.style.setProperty('--c','#fdd835');
      d.innerHTML=`<div class="h"><em>Szenario</em></div><div class="b"><div class="si">${icon(s.ic||'i:frage')}</div><div class="n">${E(s.t||'')}</div></div>`;return d;}
    const r=s.roles[i];d.style.setProperty('--c',col(i));
    d.innerHTML=head(r,i)+pickB(r);
    return d;}
  // Lage im Ebenen-Raum (ohne Transform)
  function lay(el){let x=0,y=0,e=el;while(e&&e!==T.layer){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent;}return{x,y,w:el.offsetWidth,h:el.offsetHeight,cx:x+el.offsetWidth/2,cy:y+el.offsetHeight/2};}
  const LW=()=>T.layer.offsetWidth,LH=()=>T.layer.offsetHeight,U=()=>Math.min(LW()/100,LH()*.005625);
  const pose=(el,o,cx,cy,w,a)=>`translate(${cx-o.cx}px,${cy-o.cy}px) rotate(${a}deg) scale(${w/o.w})`;
  // Drehung um Punkt P (Standard: unter der Bühnenmitte)
  function arc(o,a,P){P=P||{x:LW()/2,y:LH()*1.08};const vx=o.cx-P.x,vy=o.cy-P.y,r=a*Math.PI/180;
    return{x:P.x+vx*Math.cos(r)-vy*Math.sin(r),y:P.y+vx*Math.sin(r)+vy*Math.cos(r)};}
  const arcT=(el,o,a)=>{const p=arc(o,a);return pose(el,o,p.x,p.y,o.w,a);};
  let CUR=null,NSTK=0;   // CUR = Karte in der Mitte
  function swingIn(el){fan.appendChild(el);const o=lay(el),A=[56,44,32,21,12,5,0];
    return el.animate(A.map(a=>({transform:arcT(el,o,a)})),{duration:680,easing:'cubic-bezier(.25,.85,.35,1)'}).finished.catch(()=>{});}
  const STR=n=>n<0?-14:-12+((n*7)%26);   // Drehung der kleinen Karten im Stapel
  function miniEl(i){const m=cardEl(i);m.classList.add('mini');const n=stk.children.length;
    m.style.setProperty('--dx',(n*1.3)+'');m.style.setProperty('--dy',(-n*.7)+'');m.style.transform=`rotate(${STR(i<0?-1:n)}deg)`;return m;}
  async function toStack(el){if(!el)return;const i=+el.dataset.i,m=miniEl(i);m.style.opacity=0;stk.appendChild(m);
    const o=lay(el),mo=lay(m),mr=STR(i<0?-1:stk.children.length-1);
    const fr=[0,-9,-18,-26].map((a,k)=>({transform:arcT(el,o,a),offset:k*.15}));fr.push({transform:pose(el,o,mo.cx,mo.cy,mo.w,mr),offset:1});
    await el.animate(fr,{duration:820,easing:'cubic-bezier(.45,0,.3,1)',fill:'forwards'}).finished.catch(()=>{});
    m.style.opacity='';el.remove();if(i>=0){NSTK++;cnt.textContent=NSTK+'/'+SC().roles.filter(r=>r.p).length;cnt.classList.add('on');SND.lock();}}
  async function next(el){const old=CUR;CUR=el;const a=toStack(old);await HBW.sleep(old?140:0);SND.fly();await swingIn(el);await a;}
  function build(){const s=SC();geo();fan.innerHTML='';stk.innerHTML='';grid.innerHTML='';CUR=null;NSTK=0;
    cnt.className='sz-cnt';cnt.textContent='';stamp.className='sz-stamp';endT.className='sz-end';dim.className='sz-dim';grid.className='sz-grid';
    endT.textContent=s.end||'';stamp.querySelector('b').textContent='';
    const n=s.roles.filter(r=>r.p).length;grid.style.setProperty('--cols',n<=3?n:n===4?2:3);T.stage.classList.toggle('sz-s',T.fmt==='shorts');}
  function gridFill(){const s=SC();grid.innerHTML='';s.roles.forEach((r,i)=>{if(r.p)grid.appendChild(cardEl(i));});}
  const idle=()=>!T.busy&&!T.autoOn&&!(T.clipBusy&&T.clipBusy())&&T.stepIdx<0;
  function preview(){if(!idle())return;build();gridFill();grid.classList.add('on');}

  /* ---------- Stempel: zählt schnell hoch, dann „?“ (oder fester Wert) ---------- */
  async function stampRun(){const s=SC(),b=stamp.querySelector('b'),fix=s.pct!==''&&s.pct!=null,to=fix?+s.pct:99;
    b.textContent='0 %';stamp.classList.add('on');setTimeout(SND.stamp,120);await HBW.sleep(380);
    const t0=performance.now(),D=fix?1000:1100;let last=-1;
    while(true){const p=Math.min(1,(performance.now()-t0)/D),v=Math.round(to*(fix?1-Math.pow(1-p,2.2):p));
      if(v!==last){b.textContent=v+' %';if(v%3===0)SND.tick();last=v;}if(p>=1)break;await HBW.sleep(30);}
    if(!fix){await HBW.sleep(120);b.textContent='? %';b.classList.remove('q');void b.offsetWidth;b.classList.add('q');SND.q();await HBW.sleep(450);}}

  /* ---------- Ablauf ---------- */
  let STEPS=[];
  function steps(){const s=SC(),st=[{a:'card',l:'Szenario: '+(s.t||'Szenario')}];
    s.roles.forEach((r,i)=>{if(r.p)st.push({a:'pick',i,l:(r.n||'Rolle')+' · '+HBW.nameOf(r.p)});});
    st.push({a:'end',l:'Ergebnis'});return st;}
  async function run(k){const st=STEPS[k];if(!st)return;const s=SC();
    if(st.a==='card'){build();await next(cardEl(-1));return;}
    if(st.a==='pick'){await next(cardEl(st.i));SND.pop();return;}
    if(st.a==='end'){const old=CUR;CUR=null;dim.classList.add('on');await toStack(old);
      gridFill();grid.classList.add('on');const cards=[...grid.children],minis=[...stk.children].filter(m=>+m.dataset.i>=0);
      cnt.classList.remove('on');
      const g=lay(grid),u=U(),n=cards.length,fw=28*u,fh=fw/.72,Q={x:g.cx,y:LH()*1.0},cy=LH()*.46+fh/2;
      SND.card();
      await Promise.all(cards.map((c,j)=>{const o=lay(c),m=minis.find(x=>+x.dataset.i===+c.dataset.i),mo=m?lay(m):o;
        const a=(j-(n-1)/2)*10,p=arc({cx:Q.x,cy:cy},a,Q),mr=m?(parseFloat((m.style.transform.match(/-?[\d.]+/)||[0])[0])||0):0;
        return c.animate([{transform:pose(c,o,mo.cx,mo.cy,mo.w,mr),offset:0},{transform:pose(c,o,p.x,p.y,fw,a),offset:.35},{transform:pose(c,o,p.x,p.y,fw,a),offset:.62},{transform:'none',offset:1}],
          {duration:1900,easing:'ease-in-out'}).finished.catch(()=>{});}).concat([(async()=>{stk.classList.add('gone');})()]));
      SND.lock();
      if(s.stamp!==false)await stampRun();
      if(s.end){endT.classList.add('on');await HBW.sleep(500);}return;}
  }
  T.flow({count:()=>STEPS.length,label:i=>STEPS[i]?STEPS[i].l:'',
    estimate:i=>{const s=STEPS[i];if(!s)return 0;
      if(s.a==='card')return 700;if(s.a==='pick')return 850;
      const sc=SC();return 850+1900+(sc.stamp!==false?(sc.pct!==''&&sc.pct!=null?1400:2050):0)+(sc.end?500:0);},
    reset:async()=>{STEPS=steps();build();
      const s=SC();s.roles.forEach(r=>{if(r.p)HBW.loadImg(art(r.p)).catch(()=>{});});
      setTimeout(preview,60);},
    run:async i=>run(i)});

/* ---------- Bedienung ---------- */
  const tplOpts=Object.entries(TPL).map(([k,v])=>`<option value="${k}">${E(v.t)}</option>`).join('');
  T.group('Szenario',`<div class="bar"><select id="szenario-sel" style="flex:1 1 200px"></select></div>
    <div class="bar"><select id="szenario-tpl"><option value="">＋ Neu aus Vorlage …</option>${tplOpts}<option value="leer">Leer (6 Rollen)</option></select>
      <button id="szenario-dup">⧉ Kopie</button><button id="szenario-del">✕ Löschen</button></div>
    <div class="bar"><label style="flex:0 0 auto">Symbol <button id="szenario-ic" class="sz-icb" title="Symbol wählen"></button></label>
      <label style="flex:1 1 180px">Titel <input id="szenario-t" style="width:100%"></label></div>
    <div class="bar"><label><input type="checkbox" id="szenario-stp"> Stempel „Überlebenschance“</label>
      <label>Wert <input type="number" id="szenario-pct" min="0" max="100" step="1" placeholder="?" style="width:70px"> %</label></div>
    <p class="hint">Wert leer: zählt schnell hoch und wird zu „? %“ – Frage an die Zuschauer.</p>
    <div class="bar"><label style="flex:1 1 180px">Schluss-Text <input id="szenario-end" style="width:100%"></label></div>`);
  T.group('Team',`<div id="szenario-roles"></div><div class="bar"><button id="szenario-add">＋ Rolle</button></div>
    <p class="hint">Je Rolle: Symbol (antippen = auswählen), Name, Pokémon, Beleg (steht auf der Karte).</p>`);
  T.group('Karten',`<div class="bar"><label style="flex:1 1 200px">Höhe (Mitte) <input type="range" id="szenario-cy" min="10" max="40" step="1" style="width:100%"></label>
      <label style="flex:1 1 200px">Größe <input type="range" id="szenario-sz" min="70" max="115" step="1" style="width:100%"></label></div>
    <div class="bar"><label><input type="checkbox" id="szenario-snd"> Ton</label></div>
    <p class="hint">Tipp: Shorts-Sicherheitszonen unter „Bühne“ einschalten – unten nichts in den Titel-Bereich.</p>`);
  T.order(['Ablauf','Szenario','Team','Kamera-Clip','Karten','Bühne'],['Bühne']);
  const $=T.$;
  const touched=()=>{save();STEPS=steps();T.updFlow();preview();};
  function selUI(){$('sel').innerHTML=S.list.map((s,i)=>`<option value="${i}">${E((icK(s.ic)?'':(s.ic||'')+' ')+(s.t||'Szenario'))}</option>`).join('');$('sel').value=S.cur;}
  // Symbol-Auswahl: Raster unter der Zeile, antippen übernimmt; „Emoji …“ für eigene
  let PICK=null;
  function pickIcon(after,cur,cb){const was=PICK&&PICK._a===after;if(PICK){PICK.remove();PICK=null;}if(was)return;
    const d=document.createElement('div');d.className='sz-pick';d._a=after;
    d.innerHTML=Object.entries(ICO).map(([k,[n]])=>`<button data-k="${k}" title="${E(n)}" class="${cur==='i:'+k?'on':''}">${icon('i:'+k)}<i>${E(n)}</i></button>`).join('')+'<button data-k="" title="Eigenes Emoji"><span class="sze">😀</span><i>Emoji …</i></button>';
    d.onclick=e=>{const b=e.target.closest('button');if(!b)return;let v=b.dataset.k?'i:'+b.dataset.k:null;
      if(v==null){const t=prompt('Emoji eingeben',icK(cur)?'':(cur||''));if(t==null)return;v=t.trim();}
      d.remove();PICK=null;cb(v);};
    after.after(d);PICK=d;}
  function headUI(){const s=SC();$('ic').innerHTML=icon(s.ic||'i:frage');$('t').value=s.t||'';$('pct').value=s.pct===''||s.pct==null?'':s.pct;$('end').value=s.end||'';$('stp').checked=s.stamp!==false;}
  const nm=id=>id?HBW.nameOf(id):'';
  function rolesUI(){const s=SC();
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
  $('sel').onchange=()=>{S.cur=+$('sel').value;headUI();rolesUI();touched();};
  $('tpl').onchange=()=>{const k=$('tpl').value;$('tpl').value='';if(!k)return;
    const s=k==='leer'?{t:'Neues Szenario',ic:'i:frage',pct:'',end:'Wen hättest du genommen?',roles:Array.from({length:6},(_,i)=>({ic:'i:stern',n:'Rolle '+(i+1),p:null,w:''}))}:fromTpl(k);
    S.list.push(s);S.cur=S.list.length-1;selUI();headUI();rolesUI();touched();};
  $('dup').onclick=()=>{const c=JSON.parse(JSON.stringify(SC()));c.t=(c.t||'')+' (Kopie)';S.list.splice(S.cur+1,0,c);S.cur++;selUI();headUI();rolesUI();touched();};
  $('del').onclick=()=>{if(!confirm('Szenario „'+(SC().t||'')+'“ löschen?'))return;S.list.splice(S.cur,1);if(!S.list.length)S.list=[fromTpl('insel')];S.cur=Math.max(0,S.cur-1);selUI();headUI();rolesUI();touched();};
  [['t','t'],['end','end']].forEach(([id,k])=>$(id).oninput=()=>{SC()[k]=$(id).value;if(id!=='end')selUI();touched();});
  $('pct').oninput=()=>{const v=$('pct').value;SC().pct=v===''?'':Math.max(0,Math.min(100,Math.round(+v)));touched();};
  $('stp').onchange=()=>{SC().stamp=$('stp').checked;touched();};
  $('ic').onclick=()=>pickIcon($('ic').closest('.bar'),SC().ic,v=>{SC().ic=v;headUI();selUI();touched();});
  $('add').onclick=()=>{SC().roles.push({ic:'i:stern',n:'Rolle',p:null,w:''});rolesUI();touched();};
  [['cy','cy'],['sz','sz']].forEach(([id,k])=>{$(id).value=S[k];$(id).oninput=()=>{S[k]=+$(id).value;geo();save();};});
  $('snd').checked=S.snd;$('snd').onchange=()=>{S.snd=$('snd').checked;save();};
  T.onFormat(()=>{if(idle())preview();});
  T.onActive(on=>{if(!on)return;HBW.names().then(()=>{rolesUI();selUI();preview();}).catch(()=>T.status('Deutsche Namen konnten nicht geladen werden.'));
    STEPS=steps();T.updFlow();T.reset2();});
  selUI();headUI();rolesUI();STEPS=steps();
})();
