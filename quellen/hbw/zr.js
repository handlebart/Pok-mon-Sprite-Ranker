
/* ===================== SPRITE-ZEITREISE ===================== */
(function(){
  const T=HBW.create({key:'zeitreise',title:'Sprite-Zeitreise',icon:'🕹️',menu:true,autoSec:2.5,clip:true,
    desc:'Ein Pokémon durch alle Spiel-Generationen: Sprite für Sprite mit Jahreszahl, Zeitleiste und Familienfoto am Ende.'});
  /* g = Ordner, ext = Endung, tr = transparente Variante vorhanden, ani = Datei selbst ist animiert, aniAlt = eigener animierter Ordner */
  const ST=[
    ['generation-i','red-blue','Rot & Blau',1996,1,1,'png',1],
    ['generation-i','red-green-japan','Rot & Grün (Japan)',1996,1,1,'png',0],   // japanisches Original – im Baum als Rückblick nach unten
    ['generation-i','yellow','Gelb',1998,1,1,'png',1],
    ['generation-ii','gold','Gold & Silber',1999,2,1,'png',1],
    ['generation-ii','crystal','Kristall',2000,2,1,'png',1,0,'animated'],
    ['generation-iii','ruby-sapphire','Rubin & Saphir',2002,3,1,'png'],
    ['generation-iii','firered-leafgreen','Feuerrot & Blattgrün',2004,3,1,'png'],   // Januar 2004 – vor Smaragd (September 2004)
    ['generation-iii','emerald','Smaragd',2004,3,1,'png',0,0,'animated:png'],
    ['generation-iv','diamond-pearl','Diamant & Perl',2006,4,1,'png',0,0,'animated:png'],
    ['generation-iv','platinum','Platin',2008,4,1,'png',0,0,'animated:png'],
    ['generation-iv','heartgold-soulsilver','HeartGold & SoulSilver',2009,4,1,'png',0,0,'animated:png'],
    ['generation-v','black-white','Schwarz & Weiß',2010,5,1,'png',0,0,'animated'],
    ['generation-v','black-white-2','Schwarz 2 & Weiß 2',2012,5,1,'png',0,0,'animated',null,'black-white'],
    ['generation-vi','x-y','X & Y',2013,6,0,'png',0,0,null,'showdown'],
    ['generation-vi','omega-ruby-alpha-sapphire','Omega Rubin & Alpha Saphir',2014,6,0,'png',0,0,null,'showdown'],
    ['generation-vii','sun-moon','Sonne & Mond',2016,7,0,'gif',0,1,null,null,'ultra-sun-ultra-moon'],
    ['generation-vii','ultra-sun-ultra-moon','Ultrasonne & Ultramond',2017,7,0,'gif',0,1],
    ['generation-vii','lets-go-pikachu-lets-go-eevee',"Let's Go Pikachu & Evoli",2018,7,0,'gif',0,1],
    ['generation-viii','sword-shield','Schwert & Schild',2019,8,0,'webp',0,1],
    ['generation-viii','brilliant-diamond-shining-pearl','Strahlender Diamant & Leuchtende Perle',2021,8,0,'webp',0,1],
    ['generation-viii','legends-arceus','Legenden: Arceus',2022,8,0,'webp',0,1],
    ['generation-ix','scarlet-violet','Karmesin & Purpur',2022,9,0,'webp',0,1],
    ['generation-ix','legends-za','Legenden: Z-A',2025,9,0,'webp',0,1],
    ['generation-ix','champions','Pokémon Champions',2026,9,0,'webp',0,1],
  ].map(a=>({pair:a[1]==='gold'?'silver':null,g:a[0],v:a[1],k:a[0]+'/'+a[1],name:a[2],year:a[3],gen:a[4],px:!!a[5],ext:a[6],tr:!!a[7],ani:!!a[8],aniDir:a[9]?a[9].split(':')[0]:null,once:!!a[9]&&a[4]<=4,aniExt:a[9]&&a[9].split(':')[1]||'gif',aniSd:a[10]||null,dir:a[11]||null}));
  function stUrl(st,id,shiny,anim){
    const base=HBW.SPR+(st.g==='other'?'other/':'versions/'+st.g+'/')+(st.dir||st.v)+'/';   // Sonne & Mond: gleiche Modelle wie Ultrasonne & Ultramond
    if(anim&&st.aniDir)return base+st.aniDir+'/'+(shiny?'shiny/':'')+id+'.'+st.aniExt;   // Kristall: animierte GIFs, Smaragd: animierte PNGs
    if(anim&&st.aniSd)return HBW.SPR+'other/showdown/'+(shiny?'shiny/':'')+id+'.gif';   // X & Y: animierte 3DS-Modelle (Showdown-Sammlung)
    if(st.tr)return base+'transparent/'+(shiny?'shiny/':'')+id+'.'+st.ext;   // Gen 1/2: auch Shinys gibt es freigestellt (sonst weißer Hintergrund)
    return base+(shiny?'shiny/':'')+id+'.'+st.ext;
  }
  // Weibchen-Variante: liegt im Archiv immer in einem Unterordner „female/“ direkt vor dem Dateinamen
  const femOf=u=>u.replace(/\/(\d+\.(png|gif|webp))$/,'/female/$1');
  const LINK_DEF='none';   // neue Pokémon: keine Kopplungen, bis man sie selbst setzt
  const KIND={'generation-i/red-green-japan':'jp','generation-i/yellow':'ab','generation-ii/crystal':'ab','generation-iii/emerald':'ab','generation-iv/platinum':'ab',
    'generation-iii/firered-leafgreen':'vz','generation-iv/heartgold-soulsilver':'vz','generation-v/black-white-2':'vz','generation-vi/omega-ruby-alpha-sapphire':'vz',
    'generation-vii/ultra-sun-ultra-moon':'vz','generation-vii/lets-go-pikachu-lets-go-eevee':'vz','generation-viii/brilliant-diamond-shining-pearl':'vz',
    'generation-viii/legends-arceus':'vz','generation-ix/legends-za':'vz','generation-ix/champions':'vz'};
  const MAIN=new Set(['generation-i/red-blue','generation-ii/gold','generation-iii/ruby-sapphire','generation-iv/diamond-pearl','generation-v/black-white','generation-vi/x-y','generation-vii/sun-moon','generation-viii/sword-shield','generation-ix/scarlet-violet']);
  const DEF_ON=['generation-i/red-blue','generation-ii/gold','generation-iii/ruby-sapphire','generation-iv/diamond-pearl','generation-v/black-white','generation-vi/x-y','generation-vii/sun-moon','generation-viii/sword-shield','generation-ix/scarlet-violet'];
  let S=T.load({id:6,q:'',shiny:false,anim:true,view:'std',loop:false,intro:true,forms:{},link:{},sel:{},com:{},same:{},trans:'pixel',dur:0.9,fam:true,h1:'{name}',h2:'im Wandel der Zeit'});
  const save=()=>T.saveOwn(S);
  S.adj=S.adj||{};
  const adjKey=e=>S.id+'/'+e.k,ADJ=e=>e&&S.adj[adjKey(e)]||null;
  let SP=null,AV=[],cur=null;   // Sprites des Pokémon, verfügbare Stationen, aktuell gezeigter Eintrag

  /* ---------- Bühne ---------- */
  T.layer.innerHTML=`<div class="zr-title hbw-t"><span class="a"></span><span class="b"></span></div><div class="zr-spot"></div><canvas class="zr-cv"></canvas>
    <div class="zr-year hbw-t"><span class="y"></span><span class="g"></span></div><div class="zr-com hbw-t"></div><div class="zr-tl"><div class="track"></div><div class="fill"></div></div><div class="zr-fam"></div>`;
  const q=s=>T.layer.querySelector(s);
  /* ===================== Testmodus: Bildraten-Messung ===================== */
  const TM={on:false,act:new Map(),evs:[],drops:[],dec:[],ph:{},fr:0,sum:0,t0:0,maxAni:0,last:0,win:[],cull:true,target:null,
    set(l,on){if(on)this.act.set(l,(this.act.get(l)||0)+1);else{const v=(this.act.get(l)||1)-1;if(v>0)this.act.set(l,v);else this.act.delete(l);}},
    ev(l){if(this.on)this.evs.push({t:performance.now(),l});},
    reset(){this.evs=[];this.drops=[];this.dec=[];this.ph={};this.fr=0;this.sum=0;this.t0=performance.now();this.maxAni=0;this.win=[];this.last=0;}};
  const tmBox=document.createElement('div');tmBox.className='zr-tm';tmBox.hidden=true;T.layer.appendChild(tmBox);
  function tmFrame(t){if(!TM.on)return;requestAnimationFrame(tmFrame);
    if(TM.last){const dt=t-TM.last;TM.fr++;TM.sum+=dt;const ph=[...TM.act.keys()].join('+')||'Ruhe';
      const ani=T.layer.querySelectorAll('.zr-ani.on').length;TM.maxAni=Math.max(TM.maxAni,ani);
      const P=TM.ph[ph]=TM.ph[ph]||{n:0,sum:0,d34:0,d50:0};P.n++;P.sum+=dt;if(dt>34)P.d34++;if(dt>50)P.d50++;
      if(dt>34){const ev=TM.evs.filter(e=>e.t>t-dt-250&&e.t<=t).map(e=>e.l);TM.drops.push({t:Math.round(t-TM.t0),dt:Math.round(dt),ph,ani,ev:[...new Set(ev)].join(', ')});}
      TM.win.push([t,dt]);while(TM.win.length&&TM.win[0][0]<t-1000)TM.win.shift();
      if(TM.fr%10===0){const fps=Math.round(1000*TM.win.length/Math.max(1,TM.win.reduce((s2,w)=>s2+w[1],0)));
        tmBox.textContent=`${fps} fps · Hänger ${TM.drops.length} · ${ph} · Anim ${ani}`;tmBox.classList.toggle('bad',fps<50);}}
    TM.last=t;}
  function tmReport(){const n=TM.fr||1,avg=TM.sum/n,c=x=>TM.drops.filter(d=>d.dt>x).length;
    const L=[];L.push('ZEITREISE TESTPROTOKOLL – '+((document.getElementById('verTag')||{}).textContent||''));
    L.push('Gerät: '+navigator.userAgent.replace(/^Mozilla\/5.0 /,'').slice(0,120));
    L.push(`Bildschirm ${screen.width}x${screen.height} · DPR ${devicePixelRatio} · Bühne ${T.stage.clientWidth}x${T.stage.clientHeight} · ${T.fmt} · ${isTree()?'Baum':'Standard'}`);
    L.push(`Pokémon: ${HBW.nameOf(S.id)}${S.shiny?' (Shiny)':''} · Hintergrund ${window.HBW_NOBG?'AUS':'an'} · Schatten ${T.layer.classList.contains('zr-noshadow')?'AUS':'an'} · nur sichtbare Anim. ${TM.cull?'AN':'aus'} · verkleinert ${S.small?'AN ('+AV.concat(FORMS).filter(a=>a.small).length+' ok, '+AV.concat(FORMS).filter(a=>a.smallFail).length+' fehlgeschlagen)':'aus'}`);
    L.push(`Dauer ${((performance.now()-TM.t0)/1000).toFixed(1)} s · ${TM.fr} Bilder · Schnitt ${(1000/avg).toFixed(1)} fps · max. gleichzeitig animiert: ${TM.maxAni}`);
    L.push(`Hänger: >34 ms: ${c(34)} · >50 ms: ${c(50)} · >100 ms: ${c(100)} · >250 ms: ${c(250)}`);
    L.push('','JE PHASE (Bilder / Schnitt ms / >34 / >50):');
    Object.entries(TM.ph).sort((a,b)=>b[1].d34-a[1].d34).forEach(([k,v])=>L.push(`  ${k}: ${v.n} / ${(v.sum/v.n).toFixed(1)} / ${v.d34} / ${v.d50}`));
    L.push('','ANIMATIONEN VORBEREITEN (ms):');TM.dec.forEach(d=>L.push(`  ${d.n}: ${d.ms} ms (${d.how})`));
    L.push('','GRÖSSTE HÄNGER (Zeit s · Dauer ms · Phase · Anim · Ereignis):');
    [...TM.drops].sort((a,b)=>b.dt-a.dt).slice(0,25).forEach(d=>L.push(`  ${(d.t/1000).toFixed(2)} · ${d.dt} · ${d.ph} · ${d.ani} · ${d.ev}`));
    return L.join('\n');}
  /* Nur sichtbare Animationen (Testschalter): außerhalb des Bildes stillstehen lassen, beim Ziel der Kamerafahrt schon vorher starten */
  function tmVis(n,c){if(!c)return false;   // kein Ziel = zählt nicht als sichtbar (Fehler in 446: galt als „sichtbar“, darum wurde nie pausiert)
const an=camAnchor(),W=T.stage.clientWidth,H=T.stage.clientHeight,m=W*0.25,x=an.cx+(n.x-c.x)*c.s,y=an.cy+(n.y-c.y)*c.s,r=n.size*0.65*c.s;
    return x+r>-m&&x-r<W+m&&y+r>-m&&y-r<H+m;}
  // höchstens EINE Aktion pro Takt (gegen Lastspitzen): zuerst wieder anwerfen, was im Bild ist, dann was am Ziel der Fahrt sichtbar wird;
  // angehalten wird nur, wenn die Kamera gerade steht
  let cullBusy=false;
  setInterval(()=>{if(!TM.cull||!TR||S.view!=='tree'||cullBusy)return;   /* Pixelwolke: es läuft ohnehin nur eine Animation */
    const cand=TR.nodes.filter(n=>{const e=n.a;return !n.coin&&n.shown&&e&&e.animated&&e.el&&e.el.parentNode===n.el;});
    const now=cand.find(n=>n._culled&&tmVis(n,TR.cam)&&!(n.a.once&&n.a.atRest))||cand.find(n=>n._culled&&tmVis(n,TM.target)&&!(n.a.once&&n.a.atRest));
    // Wieder einblenden OHNE neu zu laden: das Bild ist schon dekodiert, es läuft einfach weiter (Neustart kostete bei großen Modellen bis 150 ms)
    if(now){const e=now.a;now._culled=false;cullBusy=true;e.el.classList.add('on');TM.ev('weiter: '+e.name);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{now.cv.getContext('2d').clearRect(0,0,now.cv.width,now.cv.height);cullBusy=false;}));return;}
    if(TM.act.has('Kamera')||TR.ovw)return;
    const off=cand.find(n=>!n._culled&&!isHeavy(n.a)&&n.a.el.classList.contains('on')&&!tmVis(n,TR.cam)&&!tmVis(n,TM.target));
    if(off){off._culled=true;nodeDraw(off,1,false);off.a.el.classList.remove('on');TM.ev('pausiert: '+off.a.name);}},120);
  const cv=q('.zr-cv'),ctx=cv.getContext('2d'),spot=q('.zr-spot'),yEl=q('.zr-year'),comEl=q('.zr-com'),tl=q('.zr-tl'),fam=q('.zr-fam'),ttl=q('.zr-title');

  /* ---------- Bedienung ---------- */
  T.group('Pokémon',`<div class="bar"><input type="text" id="zeitreise-q" list="hbwNames" placeholder="Name oder Nummer, z. B. Glurak" style="flex:1 1 200px">
      <button class="pri" id="zeitreise-load">Laden</button><label><input type="checkbox" id="zeitreise-shiny"> Shiny</label><label title="Ab Gen 4 sehen viele Pokémon als Weibchen anders aus (z. B. Pikachu, Garados, Hippopotas)"><input type="checkbox" id="zeitreise-female"> ♀ Weibchen</label></div>
    <div class="zr-fit" id="zeitreise-fit" hidden></div>
    <div class="zr-pre"><div class="zr-preHead"><b>Vorbereitete Pokémon</b><span id="zeitreise-preN"></span><button type="button" id="zeitreise-preNext">Nächstes ›</button></div>
      <div id="zeitreise-preList"></div>
      <p class="hint">Jedes Pokémon merkt sich seine eigene Auswahl, Kopplungen, Kommentare, Formen, Positionen, Shiny und ♀ – automatisch, sobald du etwas änderst. Ein neues Pokémon startet mit der Standard-Auswahl, nicht mit den Einstellungen des vorigen.</p>
      <div class="bar"><button type="button" id="zeitreise-preDef">Auswahl als Standard für neue Pokémon</button><button type="button" id="zeitreise-preReset">Dieses Pokémon zurücksetzen</button></div>
      <div class="bar"><button type="button" id="zeitreise-preExp">⇪ Presets exportieren</button><button type="button" id="zeitreise-preImp">⇩ Presets übernehmen</button><input type="file" id="zeitreise-preFile" accept=".json,application/json" hidden></div>
      <p class="hint" id="zeitreise-preMsg">Zum Austausch zwischen Geräten (z. B. iPhone → iPad per AirDrop): „Übernehmen“ führt zusammen – neue Pokémon kommen dazu, bei doppelten gewinnt die zuletzt geänderte Fassung, alles andere auf dem Gerät bleibt. Die große „Sicherung“ im Hauptmenü ersetzt dagegen alles.</p></div>
    <div class="bar"><label style="flex:1 1 100%">Überschrift <input type="text" id="zeitreise-h1" style="width:100%"></label>
      <label style="flex:1 1 100%">Unterzeile <input type="text" id="zeitreise-h2" style="width:100%"></label></div>
    <p class="hint">{name} wird durch den Namen ersetzt, {jahr} durch das erste Jahr der Zeitreise.</p>`);
  T.group('Stationen',`<p class="hint">Karte antippen = kommt im Video vor (✓) oder nicht. ⚙ Position · 🪙 Kopplung · 💬 Kommentar unter der Jahreszahl.</p><div id="zeitreise-list" class="zr-cards"></div>
    <div class="bar"><button id="zeitreise-one">Eine pro Generation</button><button id="zeitreise-all">Alle</button></div>`);
  T.group('Darstellung',`<div class="bar"><span class="seg" id="zeitreise-view"><button data-v="std">Standard</button><button data-v="tree">🌳 Verzweigung</button><button data-v="cloud">✨ Pixelwolke</button></span></div>
    <div class="bar" id="zeitreise-cloudBar"><label>Prägung nach <input type="range" id="zeitreise-cHold" min="0.3" max="3" step="0.1"> <b id="zeitreise-cHoldL"></b></label></div>
    <div class="bar" id="zeitreise-gmBar"><label><input type="checkbox" id="zeitreise-gm"> 📚 Generationen-Modus – ein Tipp deckt eine ganze Generation auf (die Wolke teilt sich auf alle Stationen, Formen und Münzen)</label></div>
    <p class="hint" id="zeitreise-cloudHint">Pixelwolke: Das Pokémon formt sich, wird als Prägung in den Kreis gestanzt und fliegt als Pixelwolke zur nächsten Station – es läuft immer nur eine Animation. Einlauf-Animationen werden erst nach ihrem Ablauf geprägt, Modelle nach der eingestellten Zeit.</p>
    <p class="hint">Verzweigung: pro Generation steht die Hauptedition auf dem Stamm, Nebenversionen (Gelb, Kristall, Platin …) wachsen als Seitenzweige. Die Kamera fliegt mit, am Ende zoomt sie auf den ganzen Baum.</p>
    <div class="bar"><label><input type="checkbox" id="zeitreise-intro"> Offizielles Artwork als Einstieg (erst verdeckt, dann in Farbe – danach startet Gen 1)</label></div>
    <div class="bar"><label><input type="checkbox" id="zeitreise-loop"> Endlosschleife – das Ende geht nahtlos in den Anfang über</label></div>
    <p class="hint">Für die Schleife in CapCut beim weißen Blitz anfangen und direkt nach dem letzten Schritt („Zurück zum Anfang“) schneiden – dann ist das letzte Bild gleich dem ersten.</p>`);
  T.group('Testmodus',`<p class="hint">Misst, wie flüssig der Ablauf läuft, und schreibt jeden Hänger mit – samt dem, was in dem Moment passiert. Für die Aufnahme fürs Video ausschalten.</p>
    <div class="bar"><label><input type="checkbox" id="zeitreise-tm"> Testmodus an (Anzeige oben links auf der Bühne)</label></div>
    <div class="bar"><label><input type="checkbox" id="zeitreise-tmbg"> Hintergrund aus</label><label><input type="checkbox" id="zeitreise-tmsh"> Schatten aus</label><label><input type="checkbox" id="zeitreise-tmcull" checked> Nur sichtbare Animationen</label></div>
    <div class="bar"><button type="button" id="zeitreise-tmreset">Messung neu starten</button><button type="button" id="zeitreise-tmshow">Protokoll anzeigen</button><button type="button" id="zeitreise-tmcopy">Protokoll kopieren</button></div>
    <textarea id="zeitreise-tmlog" readonly hidden style="width:100%;height:260px;font:11px/1.35 ui-monospace,monospace;background:#14161b;color:#cfd3dc;border-radius:8px;padding:8px"></textarea>`);
  T.group('Münzen',`<p class="hint">Gekoppelte Stationen (gleiches Sprite) erscheinen im Baum als Münzen hinter dem Kreis.</p>
    <div class="bar"><label><input type="checkbox" id="zeitreise-xgen"> Auch über Generationen koppeln (z. B. X & Y bis Ultrasonne & Ultramond) – gezeigt wird dann das neueste Modell</label></div>
    <div class="bar"><label><input type="checkbox" id="zeitreise-spark"> Funken beim Aufprall</label><label><input type="checkbox" id="zeitreise-punch"> Kamera-Punch beim Aufprall</label></div>`);
  T.group('Formen',`<p class="hint">Mega-Entwicklungen, Gigadynamax und Regionalformen erscheinen bei ihrem ersten Auftritt – im Stil genau dieses Spiels, mit gestrichelter Linie am Sprite der Station.</p>
    <div class="bar"><label><input type="checkbox" id="zeitreise-gforms"> Spielformen aus Gen 3–5 – z. B. Deoxys (Feuerrot/Blattgrün, Smaragd), Rotom, Giratina, Shaymin, Kyurem, Tiergeistformen</label></div>
    <div class="bar"><label><input type="checkbox" id="zeitreise-teams"> Pikachu-Teams: Kappen- bzw. Cosplay-Pikachu gemeinsam in einem Oval (wie ein Mannschaftsfoto, nur die angehakten)</label></div>
    <div class="bar"><label><input type="checkbox" id="zeitreise-fgroup"> Mehrere Formen einer Station gemeinsam aufdecken (zweigen gleichzeitig ab – spart Zeit, z. B. Deoxys oder Mega X + Y)</label></div>
    <div id="zeitreise-forms"></div>`);
  T.group('Übergang',`<div class="bar"><label>Art <select id="zeitreise-trans"><option value="pixel">Pixel zerfallen / zusammensetzen</option><option value="fade">Überblenden</option><option value="flash">Weißer Blitz</option></select></label>
      <label>Dauer <input type="range" id="zeitreise-dur" min="0.4" max="2" step="0.1"> <b id="zeitreise-durV"></b></label></div>
    <div class="bar"><label><input type="checkbox" id="zeitreise-fam"> Am Ende Familienfoto mit allen Versionen</label></div>
    <div class="bar"><label><input type="checkbox" id="zeitreise-anim"> Animiert, wo es das gibt (Schwarz & Weiß, X & Y, Ultrasonne & Ultramond, Schwert & Schild bis Champions)</label></div>
    <div class="bar"><label><input type="checkbox" id="zeitreise-small"> Schwere 3D-Modelle verkleinert laden (384 px über den Bild-Dienst wsrv.nl) – einschalten, wenn es ruckelt. Klappt es nicht, wird das Original genommen.</label></div>
    <div class="bar"><label><input type="checkbox" id="zeitreise-once"> Einlauf-Animationen (Kristall, Smaragd, Gen 4) – laufen einmal ab wie im Kampf, dann bleibt das Sprite stehen</label></div>`);
  T.group('Ton',`<p class="hint">Klänge entstehen live im Browser und landen mit in der Bildschirmaufnahme (dort „Mikrofon aus“, damit kein Raumton mitkommt). Klingt auch bei eingeschaltetem Stummschalter.</p>
    <div class="bar"><label><input type="checkbox" id="zeitreise-sOn"> Klangkulisse an</label><label>Lautstärke <input type="range" id="zeitreise-sVol" min="0" max="100"></label><span id="zeitreise-sState" style="font-size:12px"></span></div>
    <div id="zeitreise-sList"></div>
    <h3 style="margin:14px 0 6px;font-size:15px;color:#fff">Rufe</h3>
    <div class="bar"><label><input type="checkbox" id="zeitreise-cOn"> Ruf des Pokémon bei jeder Station</label><label>Lautstärke <input type="range" id="zeitreise-cVol" min="0" max="100"></label></div>
    <div class="bar"><label>Welcher Ruf <select id="zeitreise-cMode"><option value="gen">Passend zur Generation</option><option value="new">Immer der neue Ruf</option><option value="old">Immer der alte Ruf</option></select></label>
      <button type="button" id="zeitreise-cTest">▶ Alt</button><button type="button" id="zeitreise-cTest2">▶ Neu</button></div>
    <p class="hint">Rufe stammen aus der PokéAPI. „Passend zur Generation“ = alter 8-Bit-Ruf bis Gen 5, neuer ab X & Y. Pokémon ab Gen 6 haben keinen alten Ruf – dort kommt immer der neue. Megas & Formen nutzen ihren eigenen Ruf, falls es einen gibt.</p>`);
  const $=T.$;
  if(!(+S.dur>0))S.dur=0.9;if(!S.trans)S.trans='pixel';   // alter Fehler (NaN) reparieren
  $('q').value=S.q||'';$('shiny').checked=S.shiny;$('h1').value=S.h1;$('h2').value=S.h2;$('trans').value=S.trans;$('dur').value=S.dur;$('fam').checked=S.fam;
  const durLbl=()=>$('durV').textContent=HBW.num(+$('dur').value,1)+' s';durLbl();
  $('dur').oninput=()=>{S.dur=+$('dur').value;durLbl();save();if(T.updDur)T.updDur();};
  $('trans').onchange=()=>{S.trans=$('trans').value;save();if(T.updDur)T.updDur();};
  $('fam').onchange=()=>{S.fam=$('fam').checked;save();T.reset();};
  $('intro').checked=S.intro;$('intro').onchange=()=>{S.intro=$('intro').checked;save();T.reset();};
  $('loop').checked=S.loop;$('loop').onchange=()=>{S.loop=$('loop').checked;save();T.reset();};
  function viewUI(){$('view').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===S.view));
    $('cloudBar').hidden=$('cloudHint').hidden=$('gmBar').hidden=S.view!=='cloud';
    $('fam').parentNode.lastChild.textContent=S.view==='cloud'?' Am Ende Rauszoom – der Baum fällt zusammen, erstes und letztes Sprite bleiben':isTree()?' Am Ende Kamerafahrt zurück durch alle Generationen':' Am Ende Familienfoto mit allen Versionen';}
  {const hl=()=>$('cHoldL').textContent=(S.cHold??1).toLocaleString('de-DE',{minimumFractionDigits:1})+' s';$('cHold').value=S.cHold??1;hl();
    $('cHold').oninput=()=>{S.cHold=+$('cHold').value;hl();save();if(T.updDur)T.updDur();};}
  $('gm').checked=!!S.gm;$('gm').onchange=()=>{if(T.busy){$('gm').checked=!!S.gm;return;}S.gm=$('gm').checked;save();T.reset();};
  $('view').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(T.busy)return;S.view=b.dataset.v;save();viewUI();T.reset();});
  $('anim').checked=S.anim;$('anim').onchange=()=>{S.anim=$('anim').checked;save();if(S.id)build();};
  [['xgen','xgen',false],['spark','fxSpark',true],['punch','fxPunch',false]].forEach(([id,k,d])=>{if(S[k]===undefined)S[k]=d;$(id).checked=S[k];
    $(id).onchange=()=>{S[k]=$(id).checked;save();if(k==='xgen'&&S.id)build();};});
  $('tm').onchange=()=>{TM.on=$('tm').checked;tmBox.hidden=!TM.on;if(TM.on){TM.reset();requestAnimationFrame(tmFrame);}};
  $('tmbg').onchange=()=>{window.HBW_NOBG=$('tmbg').checked;if(T.bg)T.bg.style.visibility=window.HBW_NOBG?'hidden':'';};
  $('tmsh').onchange=()=>{T.layer.classList.toggle('zr-noshadow',$('tmsh').checked);};
  $('tmcull').onchange=()=>{TM.cull=$('tmcull').checked;if(!TM.cull&&TR)TR.nodes.forEach(n=>{if(n._culled){n._culled=false;const e=n.a;if(!(e.once&&e.atRest)){aniFresh(e).then(()=>e.el.classList.add('on'));}}});};
  $('tmreset').onclick=()=>{TM.reset();$('tmlog').value='';};
  $('tmshow').onclick=()=>{const l=$('tmlog');l.value=tmReport();l.hidden=false;};
  $('tmcopy').onclick=async()=>{const r=tmReport();$('tmlog').value=r;$('tmlog').hidden=false;try{await navigator.clipboard.writeText(r);$('tmcopy').textContent='Kopiert ✓';setTimeout(()=>$('tmcopy').textContent='Protokoll kopieren',1500);}catch(e){$('tmlog').select();}};
  if(S.small===undefined)S.small=false;$('small').checked=S.small;$('small').onchange=()=>{S.small=$('small').checked;save();if(S.id)build();};
  if(S.once===undefined)S.once=true;$('once').checked=S.once;$('once').onchange=()=>{S.once=$('once').checked;save();if(S.id)build();};
  $('h1').oninput=$('h2').oninput=()=>{S.h1=$('h1').value;S.h2=$('h2').value;save();titles();};
  $('shiny').onchange=()=>{S.shiny=$('shiny').checked;perTouch();if(S.id)build();};
  if(S.gforms===undefined)S.gforms=true;if(S.fgroup===undefined)S.fgroup=true;
  $('gforms').checked=S.gforms;$('gforms').onchange=()=>{S.gforms=$('gforms').checked;save();formsUI();T.reset();};
  if(S.teams===undefined)S.teams=true;$('teams').checked=S.teams;$('teams').onchange=()=>{S.teams=$('teams').checked;save();T.reset();};
  $('fgroup').checked=S.fgroup;$('fgroup').onchange=()=>{S.fgroup=$('fgroup').checked;save();T.reset();};
  $('female').checked=!!S.female;$('female').onchange=()=>{S.female=$('female').checked;perTouch();if(S.id)build();};
  /* ----- Presets: jedes Pokémon hat seine eigenen Stations-Einstellungen ----- */
  const PER_KEYS=['sel','link','com','forms'];
  // Standard: keine Kopplungen. Bestehende Presets behalten ihr bisheriges „automatisch“ (einmalig fest eingetragen).
  if(!S.linkV2){const fix=o=>{o.link=o.link||{};Object.keys(o.sel||{}).forEach(k=>{if(!o.link[k])o.link[k]='auto';});};
    Object.values(S.per||{}).forEach(fix);fix(S);S.linkV2=true;save();}
  if(!S.per){S.per={};S.defSel=Object.assign({},S.sel);if(S.id&&Object.keys(S.sel).length)S.per[S.id]={sel:{...S.sel},link:{...S.link},com:{...S.com},forms:{...S.forms},shiny:!!S.shiny,female:!!S.female,t0:Date.now()};save();}
  function perTouch(){if(!S.id)return;const o=S.per[S.id]||{t0:Date.now()};o.t=Date.now();PER_KEYS.forEach(k=>o[k]=JSON.parse(JSON.stringify(S[k]||{})));o.shiny=!!S.shiny;o.female=!!S.female;S.per[S.id]=o;save();presetUI();}
  function perApply(id){const o=S.per[id];
    if(o){PER_KEYS.forEach(k=>S[k]=JSON.parse(JSON.stringify(o[k]||{})));S.shiny=!!o.shiny;S.female=!!o.female;}
    else{S.sel=Object.assign({},S.defSel||{});S.link={};S.com={};S.forms={};}
    if(!Object.keys(S.sel).length)DEF_ON.forEach(k=>S.sel[k]=true);
    $('shiny').checked=!!S.shiny;$('female').checked=!!S.female;}
  function presetUI(){const L=$('preList'),ids=Object.keys(S.per).map(Number).sort((a,b)=>(S.per[a].t0||0)-(S.per[b].t0||0));
    $('preN').textContent=ids.length?ids.length:'';$('preNext').hidden=ids.length<2;
    if(!ids.length){L.innerHTML='<p class="hint" style="margin:4px 0">Noch keine – lade ein Pokémon und stell es ein.</p>';return;}
    L.innerHTML=ids.map(id=>{const o=S.per[id],n=Object.values(o.sel||{}).filter(Boolean).length,c=Object.values(o.link||{}).filter(v=>v&&v!=='auto').length,
      m=Object.values(o.com||{}).filter(v=>(v||'').trim()).length;
      return `<div class="zr-preI${id===S.id?' cur':''}" data-id="${id}"><img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${o.shiny?'shiny/':''}${id}.png" alt="">
        <span><b>${HBW.esc(HBW.nameOf(id))}</b><small>${n} Stationen${c?' · '+c+' 🪙':''}${m?' · '+m+' 💬':''}${o.shiny?' · ✨':''}${o.female?' · ♀':''}</small></span><button type="button" class="x" title="Preset löschen">✕</button></div>`;}).join('');
    L.querySelectorAll('.zr-preI').forEach(el=>{const id=+el.dataset.id;
      el.onclick=e=>{if(e.target.closest('.x')){if(confirmDel(el)){delete S.per[id];save();presetUI();}return;}if(id!==S.id&&!T.busy){$('q').value=HBW.nameOf(id);loadMon();}};});}
  // zweimal tippen statt Dialog (Browser-Dialoge stören die Aufnahme)
  function confirmDel(el){const b=el.querySelector('.x');if(b.classList.contains('sure'))return true;b.classList.add('sure');b.textContent='Löschen?';setTimeout(()=>{b.classList.remove('sure');b.textContent='✕';},2500);return false;}
  /* Austausch zwischen Geräten: exportieren = alle Presets (+ Positionen & Modellwahl), übernehmen = zusammenführen */
  $('preExp').onclick=()=>{const ids=Object.keys(S.per);if(!ids.length){$('preMsg').textContent='Noch keine Presets zum Exportieren.';return;}
    const adj={},sv={};Object.keys(S.adj||{}).forEach(k=>{if(ids.includes(k.split('/')[0]))adj[k]=S.adj[k];});ids.forEach(id=>{if(S.svSrc&&S.svSrc[id])sv[id]=S.svSrc[id];});
    const d=new Date(),ds=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    const txt=JSON.stringify({app:'handlebart',kind:'zeitreise-presets',version:1,date:d.toISOString(),per:S.per,adj,svSrc:sv});
    if(typeof hbSaveFile==='function')hbSaveFile('zeitreise-presets-'+ds+'.json',txt);
    else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download='zeitreise-presets-'+ds+'.json';a.click();}
    $('preMsg').textContent=ids.length+' Presets exportiert.';};
  $('preImp').onclick=()=>$('preFile').click();
  $('preFile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
    f.text().then(t=>{const j=JSON.parse(t);if(!j||j.kind!=='zeitreise-presets'||!j.per){$('preMsg').textContent='Das ist keine Zeitreise-Preset-Datei.';return;}
      let neu=0,upd=0,keep=0;const when=o=>o.t||o.t0||0;
      Object.keys(j.per).forEach(id=>{const inc=j.per[id],loc=S.per[id];
        if(loc&&when(loc)>=when(inc)){keep++;return;}
        loc?upd++:neu++;S.per[id]=inc;
        Object.keys(S.adj||{}).forEach(k=>{if(k.split('/')[0]===id)delete S.adj[k];});
        Object.keys(j.adj||{}).forEach(k=>{if(k.split('/')[0]===id)(S.adj=S.adj||{})[k]=j.adj[k];});
        if(j.svSrc&&j.svSrc[id])(S.svSrc=S.svSrc||{})[id]=j.svSrc[id];});
      save();presetUI();
      $('preMsg').textContent=`Übernommen: ${neu} neu, ${upd} aktualisiert, ${keep} unverändert (auf diesem Gerät gleich oder neuer).`;
      if(S.id&&S.per[S.id]&&!T.busy){perApply(S.id);save();build();}})
    .catch(()=>{$('preMsg').textContent='Datei konnte nicht gelesen werden.';});};
  if(S.id&&S.per[S.id])perApply(S.id);   // beim Start immer den Stand des Presets nehmen
  $('preNext').onclick=()=>{const ids=Object.keys(S.per).map(Number).sort((a,b)=>(S.per[a].t0||0)-(S.per[b].t0||0));if(!ids.length||T.busy)return;
    const i=ids.indexOf(S.id),nx=ids[(i+1)%ids.length];$('q').value=HBW.nameOf(nx);loadMon();};
  $('preDef').onclick=()=>{S.defSel=Object.assign({},S.sel);save();const b=$('preDef');b.textContent='Gemerkt ✓';setTimeout(()=>b.textContent='Auswahl als Standard für neue Pokémon',1500);};
  $('preReset').onclick=()=>{if(!S.id)return;delete S.per[S.id];Object.keys(S.adj||{}).forEach(k=>{if(k.startsWith(S.id+'/'))delete S.adj[k];});perApply(S.id);save();presetUI();build();};
  $('load').onclick=()=>loadMon();
  $('q').addEventListener('keydown',e=>{if(e.key==='Enter')loadMon();});
  $('one').onclick=()=>{S.sel={};DEF_ON.forEach(k=>S.sel[k]=true);perTouch();build();};
  $('all').onclick=()=>{S.sel={};AV.forEach(a=>S.sel[a.k]=true);perTouch();build();};

  const selected=()=>AV.filter(a=>S.sel[a.k]);
  /* ---------- Formen (Mega, Gigadynamax, Regionalformen …): erster Auftritt im Stil des Spiels ---------- */
  let FORMS=[];
  const FORM_LABEL=[[/-mega-x$/,'Mega X'],[/-mega-y$/,'Mega Y'],[/-mega$/,'Mega'],[/-gmax$/,'Gigadynamax'],[/-primal$/,'Protomorph'],
    [/-alola$/,'Alola-Form'],[/-galar$/,'Galar-Form'],[/-hisui$/,'Hisui-Form'],[/-paldea/,'Paldea-Form']];
  // Formen, die schon vor Gen 6 an ein bestimmtes Spiel gebunden waren: [Debüt-Station, deutscher Name]
  const GF={'deoxys-attack':['generation-iii/firered-leafgreen','Angriffsform'],'deoxys-defense':['generation-iii/firered-leafgreen','Verteidigungsform'],
    'deoxys-speed':['generation-iii/emerald','Initiativeform'],'castform-sunny':['generation-iii/ruby-sapphire','Sonnenform'],'castform-rainy':['generation-iii/ruby-sapphire','Regenform'],
    'castform-snowy':['generation-iii/ruby-sapphire','Schneeform'],'wormadam-sandy':['generation-iv/diamond-pearl','Sandumhang'],'wormadam-trash':['generation-iv/diamond-pearl','Lumpenumhang'],
    'giratina-origin':['generation-iv/platinum','Urform'],'shaymin-sky':['generation-iv/platinum','Zenitform'],'rotom-heat':['generation-iv/platinum','Hitze-Rotom'],
    'rotom-wash':['generation-iv/platinum','Wasch-Rotom'],'rotom-frost':['generation-iv/platinum','Frost-Rotom'],'rotom-fan':['generation-iv/platinum','Wirbel-Rotom'],
    'rotom-mow':['generation-iv/platinum','Schneid-Rotom'],'basculin-blue-striped':['generation-v/black-white','Blaustreif-Form'],'darmanitan-zen':['generation-v/black-white','Trance-Modus'],
    'meloetta-pirouette':['generation-v/black-white','Tanzform'],'tornadus-therian':['generation-v/black-white-2','Tiergeistform'],'thundurus-therian':['generation-v/black-white-2','Tiergeistform'],
    'landorus-therian':['generation-v/black-white-2','Tiergeistform'],'kyurem-black':['generation-v/black-white-2','Schwarzes Kyurem'],'kyurem-white':['generation-v/black-white-2','Weißes Kyurem'],
    'keldeo-resolute':['generation-v/black-white-2','Resolutform']};
  const PIKA={'pikachu-rock-star':'Rocker-Pikachu','pikachu-belle':'Damen-Pikachu','pikachu-pop-star':'Star-Pikachu','pikachu-phd':'Professor-Pikachu',
    'pikachu-libre':'Wrestler-Pikachu','pikachu-cosplay':'Cosplay-Pikachu','pikachu-original-cap':'Original-Kappe','pikachu-hoenn-cap':'Hoenn-Kappe',
    'pikachu-sinnoh-cap':'Sinnoh-Kappe','pikachu-unova-cap':'Einall-Kappe','pikachu-kalos-cap':'Kalos-Kappe','pikachu-alola-cap':'Alola-Kappe',
    'pikachu-partner-cap':'Partner-Kappe','pikachu-world-cap':'Weltkappe'};
  const formLabel=n=>{if(PIKA[n])return PIKA[n];if(GF[n])return GF[n][1];for(const[r,l]of FORM_LABEL)if(r.test(n))return l;const x=n.split('-').slice(1).join(' ');return x.charAt(0).toUpperCase()+x.slice(1);};
  const formDefault=n=>GF[n]?S.gforms!==false:FORM_LABEL.some(([r])=>r.test(n));
  async function findForms(id){
    let sp;try{sp=await HBW.species(id);}catch(e){return[];}
    const vars=(sp.varieties||[]).filter(v=>!v.is_default).map(v=>({name:v.pokemon.name,fid:+v.pokemon.url.split('/').filter(Boolean).pop()}));
    const later=ST.filter(st=>st.gen>=6).sort((a,b)=>a.year-b.year);   // Formen gibt es erst ab Gen 6 (ältere Ordner enthalten nur Fan-Sprites)
    const out=[];
    await Promise.all(vars.map(async v=>{
      if(GF[v.name]){const st=ST.find(x=>x.k===GF[v.name][0]);   // Spielform: Debüt fest vorgegeben (ältere Ordner sonst nicht vertrauenswürdig)
        if(st){let sh=S.shiny,base=stUrl(st,v.fid,sh,false),ok=await exists(base);if(!ok&&sh){sh=false;base=stUrl(st,v.fid,false,false);ok=await exists(base);}
          if(ok){let url=base;const an=st.once?S.once:S.anim&&st.aniDir;if(an){const u2=stUrl(st,v.fid,sh,true);if(await exists(u2))url=u2;}
            const isAni=!!(an&&/\/animated\//.test(url));   // Smaragd/Gen 4: Einlauf-Animation einmal, dann Ruhepose – wie bei der normalen Station
            out.push(Object.assign({},st,{k:'form/'+v.name,parentK:st.k,isForm:true,gform:true,fname:v.name,fid:v.fid,formLabel:formLabel(v.name),url,once:!!(st.once&&isAni),shinyMiss:S.shiny&&!sh,
              animated:isAni,pair:null,trim:null,el:null,decoded:false}));return;}}}
      for(const st of later){const an=S.anim&&(st.ani||st.aniDir||st.aniSd);
        // Debüt = erstes Spiel, in dessen EIGENEM Ordner die Form liegt (die Showdown-Sammlung gehört zu keinem Spiel)
        let sh=S.shiny,base=stUrl(st,v.fid,sh,false),ok=await exists(base);
        if(!ok&&sh){sh=false;base=stUrl(st,v.fid,false,false);ok=await exists(base);}
        if(!ok)continue;
        let url=base;if(an&&(st.aniDir||st.aniSd)){const u2=stUrl(st,v.fid,sh,true);if(await exists(u2))url=u2;}
        if(ok){out.push(Object.assign({},st,{k:'form/'+v.name,parentK:st.k,isForm:true,fname:v.name,fid:v.fid,formLabel:formLabel(v.name),url,
          animated:!!(an&&(st.ani||/\.gif$/.test(url)||/\/animated\//.test(url))),pair:null,trim:null,el:null,decoded:false}));break;}}
    }));
    return out.sort((a,b)=>a.year-b.year||a.fname.localeCompare(b.fname));
  }
  /* ---------- Gleiche Sprites koppeln (8er-Form): automatisch bei identischer Datei bzw. identischem Bild, oder von Hand ---------- */
  function sameImg(a,b){
    if(a.url===b.url)return true;
    if(a.animated||b.animated||!a.trim||!b.trim||a.pairShown||b.pairShown)return false;
    const t1=a.trim,t2=b.trim;if(t1.w!==t2.w||t1.h!==t2.h)return false;
    try{const d1=t1.cv.getContext('2d').getImageData(0,0,t1.w,t1.h).data,d2=t2.cv.getContext('2d').getImageData(0,0,t2.w,t2.h).data;
      for(let i=0;i<d1.length;i+=4){if(Math.abs(d1[i]-d2[i])>6||Math.abs(d1[i+1]-d2[i+1])>6||Math.abs(d1[i+2]-d2[i+2])>6||Math.abs(d1[i+3]-d2[i+3])>6)return false;}return true;}catch(e){return false;}
  }
  // Feste Kopplungen (gleiche Sprites/Modelle): S/W 2 → S/W; ORAS, Sonne & Mond, Ultrasonne & Ultramond → X & Y.
  // Fehlt der Partner (z. B. Gen-7-Pokémon ohne X & Y), nimmt das Tool den nächsten in der Liste. Nur „keinem“ an der Karte hebt sie auf.
  const FIXED_LINK={'generation-v/black-white-2':['generation-v/black-white'],'generation-vi/omega-ruby-alpha-sapphire':['generation-vi/x-y'],
    'generation-vii/sun-moon':['generation-vi/x-y'],'generation-vii/ultra-sun-ultra-moon':['generation-vi/x-y','generation-vii/sun-moon']};
  function linkOf(k){const v=S.link[k];if(v&&v!=='auto')return v;return FIXED_LINK[k]?'fixed':(v||LINK_DEF);}
  function couples(){   // liefert {Mitglied-Key: Leit-Key}
    const L=selected(),lead={},size={};
    L.forEach((a,i)=>{
      const m=linkOf(a.k);let t=null;
      if(m==='none')t=null;
      else if(m==='fixed'){for(const k of FIXED_LINK[a.k]){const b=L.find(x=>x.k===k);if(b&&L.indexOf(b)<i){t=b;break;}}}
      else if(m!=='auto'){const b=L.find(x=>x.k===m);if(b&&L.indexOf(b)<i&&(b.gen===a.gen||S.xgen||(FIXED_LINK[a.k]||[]).includes(b.k)))t=b;}
      else{for(let j=i-1;j>=0;j--){const b=L[j];if(b.gen===a.gen&&sameImg(b,a)){t=b;break;}}}
      if(t){const ld=lead[t.k]||t.k;if((size[ld]||1)<4){lead[a.k]=ld;size[ld]=(size[ld]||1)+1;}}
    });
    return lead;
  }
  /* Reihenfolge im Video: chronologisch. Gekoppelte kommen als Münzen; zeigt sich zwischendurch eine Form (Mega …), erscheint sie
     direkt nach ihrer Debüt-Station und die späteren Münzen kommen erst danach (eigener Schritt). */
  function seq(){
    const L=selected(),F=teamize(FORMS.filter(f=>S.forms[f.fname]!==undefined?S.forms[f.fname]:formDefault(f.fname))),out=[],cp=couples();
    L.forEach((a,i)=>{a.tl=i;a._same=false;a.grp=null;a.grpShow=null;a.leadK=cp[a.k]||null;});
    L.forEach(a=>{if(a.leadK){const ld=L.find(x=>x.k===a.leadK);(ld.grp=ld.grp||[ld]).push(a);}});
    const used=new Set();
    const grpOn=S.fgroup!==false&&isTree();
    const formsOf=st=>{const fs=F.filter(f=>f.parentK===st.k&&!used.has(f));fs.forEach(f=>{used.add(f);f.tl=st.tl;f.orphanOf=null;f._same=false;f.fgrp=null;});
      if(grpOn&&fs.length>1){fs[0].fgrp=fs.slice();out.push(fs[0]);}else fs.forEach(f=>out.push(f));return fs.length;};
    L.forEach(a=>{if(a.leadK)return;out.push(a);
      if(!a.grp){formsOf(a);return;}
      a.grp.sort((p,q)=>p.tl-q.tl);a.grpShow=[a];let cur=formsOf(a)?null:'lead';
      a.grp.slice(1).forEach(m=>{
        if(cur==='lead')a.grpShow.push(m);
        else if(cur)cur.coins.push(m),cur.tl=m.tl,cur.year=m.year;
        else{cur={coinStep:true,lead:a,coins:[m],k:'coins/'+m.k,tl:m.tl,year:m.year,gen:m.gen,name:m.name};out.push(cur);}
        if(formsOf(m))cur=null;});
      if(a.grpShow.length<2)a.grpShow=null;});
    // Form ohne eigene Station (z. B. Hisui-Tornupto: in Legenden: Arceus gab es nur die Hisui-Form): nach Erscheinungs-REIHENFOLGE einsortieren,
    // nicht nur nach Jahr (Legenden: Arceus und Karmesin & Purpur sind beide 2022). Die gestrichelte Linie kommt dann von der Station davor.
    const ord=x=>ST.findIndex(t=>t.v===x.v);
    F.filter(f=>!used.has(f)).forEach(f=>{let at=-1;out.forEach((x,i)=>{if(!x.isForm&&!x.coinStep&&ord(x)<=ord(f))at=i;});
      let ins=at+1;while(ins<out.length&&out[ins].isForm)ins++;f.tl=at>=0?out[at].tl:0;f.orphanOf=at>=0?out[at].k:null;f._same=false;f.fgrp=null;out.splice(ins,0,f);});
    return out;
  }
  /* ----- Pikachu-Teams: mehrere Formen derselben Station als EIN ovaler Kreis, aufgestellt wie ein Mannschaftsfoto ----- */
  const TEAMS={cosplay:{set:['pikachu-rock-star','pikachu-belle','pikachu-pop-star','pikachu-phd','pikachu-libre','pikachu-cosplay'],label:'Cosplay-Pikachu'},
    caps:{set:['pikachu-original-cap','pikachu-hoenn-cap','pikachu-sinnoh-cap','pikachu-unova-cap','pikachu-kalos-cap','pikachu-alola-cap','pikachu-partner-cap'],label:'Kappen-Pikachu'}};
  const teamCache=new Map();
  function teamize(F){if(S.teams===false)return F;let out=F.slice();
    Object.entries(TEAMS).forEach(([key,T0])=>{const ms=out.filter(f=>T0.set.includes(f.fname));if(ms.length<2)return;
      ms.sort((a,b)=>T0.set.indexOf(a.fname)-T0.set.indexOf(b.fname));
      const id=key+':'+ms.map(m=>m.fname).join(',');let t=teamCache.get(id);
      if(!t){const first=ms.slice().sort((a,b)=>ST.findIndex(x=>x.v===a.v)-ST.findIndex(x=>x.v===b.v))[0];
        t=Object.assign({},first,{k:'team/'+key,fname:'team-'+key,formLabel:T0.label,team:true,members:ms,trim:null,el:null,img:null,decoded:false,once:false,animated:true,url:null,fgrp:null});
        teamCache.set(id,t);}
      out=out.filter(f=>!ms.includes(f)).concat([t]);});
    return out;}
  async function prepTeam(t,noEl){
    if(!t.trim){await Promise.all(t.members.map(m=>prep(m,noEl)));
      // Aufstellung: alle gleich groß – hintere Reihe nur etwas höher und versetzt dahinter (wie ein Mannschaftsfoto)
      const ms=t.members,n=ms.length,nb=n<=3?0:Math.floor(n/2),back=ms.slice(0,nb),front=ms.slice(nb);
      const mw=Math.max(...ms.map(m=>m.trim.w)),mh=Math.max(...ms.map(m=>m.trim.h)),step=mw*.8,bs=1;
      const slots=[];
      front.forEach((m,i)=>slots.push({m,sc:1,cx:(i-(front.length-1)/2)*step,base:0,z:2}));
      back.forEach((m,i)=>slots.push({m,sc:bs,cx:(i-(back.length-1)/2)*step*bs+(front.length>back.length?0:step*.25),base:-mh*.3,z:1}));
      let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
      slots.forEach(o=>{const w=o.m.trim.w*o.sc,h=o.m.trim.h*o.sc;o.x=o.cx-w/2;o.y=o.base-h;o.w=w;o.h=h;x0=Math.min(x0,o.x);x1=Math.max(x1,o.x+w);y0=Math.min(y0,o.y);y1=Math.max(y1,o.y+h);});
      const CW=Math.ceil(x1-x0),CH=Math.ceil(y1-y0),c=document.createElement('canvas');c.width=CW;c.height=CH;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
      slots.sort((a,b)=>a.z-b.z).forEach(o=>{o.x-=x0;o.y-=y0;x.drawImage(o.m.trim.cv,o.x,o.y,o.w,o.h);});
      t.trim={cv:c,w:CW,h:CH,bx:0,by:0,bw:CW,bh:CH,cx:CW/2,team:true};t.img={naturalWidth:CW,naturalHeight:CH};t.slots=slots;t.px=false;}
    if(!noEl&&!t.el){await Promise.all(t.members.map(m=>prep(m,false)));const box=document.createElement('div');box.className='zr-ani zr-team';
      t.slots.forEach(o=>{const m=o.m,el=m.el;if(!el)return;const tr=m.trim,sc=o.w/tr.w;
        Object.assign(el.style,{position:'absolute',left:((o.x-tr.bx*sc)/t.trim.w*100)+'%',top:((o.y-tr.by*sc)/t.trim.h*100)+'%',
          width:(m.img.naturalWidth*sc/t.trim.w*100)+'%',height:(m.img.naturalHeight*sc/t.trim.h*100)+'%',zIndex:o.z,imageRendering:'auto'});
        el.classList.add('on');box.appendChild(el);});
      t.el=box;}
    if(t.el&&!noEl&&t.el.parentNode!==T.layer&&!t.el.closest('.zr-node'))T.layer.appendChild(t.el);
    t.decoded=true;return t;}
  const expand=L=>L.flatMap(a=>a.fgrp||[a]);   // gemeinsam aufgedeckte Formen wieder einzeln (für Aufbau & Laden)
  const probeCache=new Map();
  function exists(url){if(!probeCache.has(url))probeCache.set(url,fetch(url,{method:'HEAD'}).then(r=>r.ok).catch(()=>false));return probeCache.get(url);}
  async function loadMon(){
    for(let i=0;i<60&&T.busy&&!adjCur;i++)await HBW.sleep(50);   // kurz warten, falls gerade neu aufgebaut wird
    if(T.busy)return;
    await HBW.names().catch(()=>{});
    const id=HBW.idOf($('q').value)||(S.id&&!$('q').value.trim()?S.id:null);
    if(!id){T.status('Pokémon nicht gefunden – Namen aus der Liste wählen oder Nummer eingeben.');return;}
    if(id!==S.id){if(S.id&&S.per[S.id])perTouch();perApply(id);}
    S.id=id;S.q=HBW.nameOf(id);$('q').value=S.q;
    if(!Object.keys(S.sel).length)DEF_ON.forEach(k=>S.sel[k]=true);
    save();presetUI();await build();
  }
  function formsUI(){const c=$('forms');c.innerHTML='';c.className='zr-cards';
    if(!FORMS.length){c.className='';c.innerHTML='<p class="hint">Keine Formen gefunden.</p>';return;}
    FORMS.forEach(f=>c.appendChild(formCard(f)));
    if(0)FORMS.forEach(f=>{const on=S.forms[f.fname]!==undefined?S.forms[f.fname]:formDefault(f.fname);const r=document.createElement('div');r.className='zr-st'+(on?'':' off');
      r.innerHTML=`<input type="checkbox" ${on?'checked':''}><img src="${f.url}" alt=""><span class="l"><b>${HBW.esc(f.formLabel)}</b> <small>erstmals ${f.year} · ${HBW.esc(f.name)}${f.animated?' · animiert':''}</small></span>`;
      const cb=r.querySelector('input');cb.onchange=()=>{S.forms[f.fname]=cb.checked;r.classList.toggle('off',!cb.checked);save();T.reset();};adjUI(r,f);c.appendChild(r);});}
  /* ---------- Karten (Stationen & Formen) – angelehnt an die Karten der Pokémon-Region ---------- */
  const genCol=a=>a.gen>9?'#43a047':HBW.RC[(a.gen-1)%4];
  function cardSync(cd){const open=[...cd.querySelectorAll('.ced > [data-s]')].some(x=>!x.hidden)||[...cd.querySelectorAll('.ced > .zr-adj')].some(x=>!x.hidden);
    cd.classList.toggle('open',open);cd.querySelectorAll('.cbt button[data-a]').forEach(b=>{const sec=b.dataset.a==='adj'?cd.querySelector('.zr-adj'):cd.querySelector(`.ced > [data-s="${b.dataset.a}"]`);b.classList.toggle('act',!!sec&&!sec.hidden);});}
  function cardOpen(cd,name){cd.querySelectorAll('.ced > [data-s]').forEach(x=>{if(x.dataset.s!==name)x.hidden=true;});
    const sec=cd.querySelector(`.ced > [data-s="${name}"]`);if(sec)sec.hidden=!sec.hidden;
    if(name!=='adj'&&adjCur&&adjCur.p.closest('.zr-card')===cd)adjClose();
    cardSync(cd);if(cd.classList.contains('open'))setTimeout(()=>cd.scrollIntoView({block:'nearest',behavior:'smooth'}),30);}
  function cardShell(a,{title,sub,chips,on,img}){const cd=document.createElement('div');cd.className='zr-card'+(on?'':' off');cd.dataset.k=a.k;cd.style.setProperty('--gc',genCol(a));
    cd.innerHTML=`<div class="ci${a.px!==false&&a.gen<=5?' px':''}"><img src="${img||a.url}" alt="" loading="lazy"><span class="cy">${a.year||'–'}</span><span class="ctog" title="Im Video an/aus">${on?'✓':''}</span>${a.animated?'<span class="cani" title="animiert">▶</span>':''}</div>
      <div class="cbd"><div class="cn">${title}</div>${sub?`<div class="csub">${sub}</div>`:''}<div class="cm">${chips.join('')}<i class="det"></i></div></div>
      <div class="cbt"></div><div class="ced"></div>`;return cd;}
  const chip=(t,cls)=>`<em${cls?` class="${cls}"`:''}>${t}</em>`;
  function stationCard(a,wikiFail){const on=!!S.sel[a.k];
    const chips=[chip(a.gen>9?'Spin-off':'Gen '+a.gen),chip(MAIN.has(a.k)?'Hauptedition':KIND[a.k]==='ab'?'Ableger':KIND[a.k]==='jp'?'Japan-Original':'verzweigt')];
    if(a.wiki||a.emb)chips.push(chip('stehend · '+a.wsrc,'ok'));else if(a.v==='scarlet-violet'&&wikiFail)chips.push(chip('PokéWiki nicht erreichbar','bad'));
    if(a.small)chips.push(chip('verkleinert','ok'));if(a.smallFail)chips.push(chip('Verkleinern fehlgeschlagen','bad'));
    if(a.fem)chips.push(chip('♀'));if(a.shinyMiss)chips.push(chip('kein Shiny','bad'));
    const cd=cardShell(a,{title:HBW.esc(a.name),chips,on});const bt=cd.querySelector('.cbt'),ed=cd.querySelector('.ced');
    // Antippen der Karte (nicht der Knöpfe) = an/aus
    cd.querySelector('.ci').onclick=cd.querySelector('.cbd').onclick=()=>{if(T.busy)return;S.sel[a.k]=!S.sel[a.k];cd.classList.toggle('off',!S.sel[a.k]);cd.querySelector('.ctog').textContent=S.sel[a.k]?'✓':'';perTouch();T.reset();};
    // Kopplung
    const prevSame=AV.filter(b=>(b.gen===a.gen||S.xgen||(FIXED_LINK[a.k]||[]).includes(b.k))&&AV.indexOf(b)<AV.indexOf(a));
    if(prevSame.length){bt.insertAdjacentHTML('beforeend','<button type="button" data-a="link" title="Gleiches Sprite wie … (Münze)">🪙</button>');
      ed.insertAdjacentHTML('beforeend',`<div data-s="link" hidden><label>Gleiches Sprite wie <select></select></label><p class="hint">Gekoppelte Stationen werden gemeinsam aufgedeckt – als Münze hinter dem Kreis.</p></div>`);
      const sm=ed.querySelector('[data-s=link] select');
      sm.innerHTML=(FIXED_LINK[a.k]?'<option value="fixed">fest (Standard)</option>':'')+'<option value="auto">automatisch</option><option value="none">keinem (eigenes Bild)</option>'+prevSame.map(b=>`<option value="${b.k}">${HBW.esc(b.name)}</option>`).join('');
      sm.value=linkOf(a.k);sm.onchange=()=>{S.link[a.k]=sm.value;perTouch();T.reset();};}
    // Kommentar
    bt.insertAdjacentHTML('beforeend','<button type="button" data-a="com" title="Kommentar unter der Jahreszahl">💬</button>');
    ed.insertAdjacentHTML('beforeend','<div data-s="com" hidden><input type="text" placeholder="Kommentar unter der Jahreszahl (optional)"></div>');
    const ti=ed.querySelector('[data-s=com] input');ti.value=S.com[a.k]||'';
    const comMark=()=>bt.querySelector('[data-a=com]').classList.toggle('set',!!(S.com[a.k]||'').trim());
    ti.oninput=()=>{S.com[a.k]=ti.value;perTouch();comMark();};comMark();
    // Modell bei Karmesin & Purpur
    if(a.v==='scarlet-violet'&&S.anim){bt.insertAdjacentHTML('beforeend','<button type="button" data-a="src" title="Welches Modell">🧍</button>');
      ed.insertAdjacentHTML('beforeend','<div data-s="src" hidden><label>Modell <select><option value="archive">Archiv (Standard)</option><option value="wiki">stehend ('+(a.emb?'eingebaut':'PokéWiki/WikiDex')+')</option></select></label></div>');
      const se=ed.querySelector('[data-s=src] select');se.value=S.svSrc[S.id]||(a.emb?'wiki':'archive');se.onchange=()=>{S.svSrc[S.id]=se.value;perTouch();build();};}
    bt.querySelectorAll('button[data-a]').forEach(b=>b.onclick=e=>{e.stopPropagation();cardOpen(cd,b.dataset.a);});
    adjUI(cd,a);return cd;}
  function formCard(f){const on=S.forms[f.fname]!==undefined?S.forms[f.fname]:formDefault(f.fname);
    const cd=cardShell(f,{title:HBW.esc(f.formLabel),sub:'erstmals '+HBW.esc(f.name),chips:[chip(f.gform?'Spielform':'Form')],on});
    cd.classList.add('form');
    cd.querySelector('.ci').onclick=cd.querySelector('.cbd').onclick=()=>{if(T.busy)return;const v=!(S.forms[f.fname]!==undefined?S.forms[f.fname]:formDefault(f.fname));S.forms[f.fname]=v;
      cd.classList.toggle('off',!v);cd.querySelector('.ctog').textContent=v?'✓':'';perTouch();T.reset();};
    adjUI(cd,f);return cd;}
  /* ---------- Feinjustierung pro Station: Kamera fährt zum Kreis, Animation läuft, Regler wirken sofort ---------- */
  let adjCur=null;
  function adjTarget(a){if(a.isForm)return a;const L=selected();seq();const me=L.find(x=>x.k===a.k);return me&&me.leadK?L.find(x=>x.k===me.leadK)||a:a;}
  function adjUI(r,a0){let a=a0;
    const b=document.createElement('button');b.type='button';b.className='adjB';b.textContent='⚙ Position';
    const p=document.createElement('div');p.className='zr-adj';p.hidden=true;
    const row=(t,k,mi,ma)=>`<label>${t}<button type="button" class="nd" data-d="-1">−</button><input type="range" data-p="${k}" min="${mi}" max="${ma}" step="1"><button type="button" class="nd" data-d="1">+</button><output></output></label>`;
    p.innerHTML=row('Größe','s',25,300)+row('links / rechts','x',-100,100)+row('hoch / runter','y',-100,100)+`
<p class="hn hint"></p><div class="bar"><button type="button" class="rs">Zurücksetzen</button><button type="button" class="pri ok">Fertig</button></div>`;
    const ins=[...p.querySelectorAll('input')];
    p.querySelectorAll('.nd').forEach(bn=>bn.onclick=e=>{e.preventDefault();const i=bn.parentNode.querySelector('input');i.value=+i.value+(+bn.dataset.d);i.dispatchEvent(new Event('input'));});
    const fill=()=>{a=adjTarget(a0);const v=ADJ(a)||{};const hn=p.querySelector('.hn');if(hn)hn.textContent=a!==a0?'Gleiches Sprite wie '+a.name+' – die Einstellung gilt für beide.':'';ins.forEach(i=>{const k=i.dataset.p,val=k==='s'?Math.round((v.s||1)*100):k==='y'?-Math.round((v.y||0)*100)||0:Math.round((v.x||0)*100)||0;i.value=val;
      i.parentNode.querySelector('output').textContent=k==='s'?val+' %':(val>0?'+':'')+val;});
      b.classList.toggle('set',!!ADJ(a));};
    ins.forEach(i=>i.oninput=()=>{const o={s:+ins[0].value/100,x:+ins[1].value/100,y:-ins[2].value/100};
      if(o.s===1&&!o.x&&!o.y)delete S.adj[adjKey(a)];else S.adj[adjKey(a)]=o;perTouch();fill();adjApply();});
    p.querySelector('.rs').onclick=()=>{delete S.adj[adjKey(a)];save();fill();adjApply();};
    p.querySelector('.ok').onclick=()=>adjClose();
    b.onclick=async()=>{a=adjTarget(a0);if(adjCur&&adjCur.p===p){adjClose();return;}if(adjCur)adjClose(true);if(T.busy)return;
      T.busy=true;T.updFlow();document.querySelectorAll('#zeitreiseView .zr-adj').forEach(x=>x.hidden=true);p.hidden=false;
      const cd=p.closest('.zr-card');if(cd){cardOpen(cd,'adj');}
      fill();adjCur={a,p};await adjFocus(a);};
    const host=r.querySelector('.cbt');
    if(host){b.textContent='⚙';b.title='Position & Größe im Kreis';b.dataset.a='adj';host.prepend(b);r.querySelector('.ced').prepend(p);}
    else{r.querySelector('.l').after(b);r.appendChild(p);}fill();
  }
  async function adjFocus(a){
    await prep(a);
    T.layer.classList.remove('intro');yEl.style.visibility='hidden';comEl.style.visibility='hidden';
    if(isTree()&&TR){   // Szene frisch aufbauen – sonst steht z. B. noch das Finale (Pixelwolke) oder die Schlussfahrt im Bild
      cloudReset();world.style.opacity='';treeBuild(treeList());treeIdle();T.layer.classList.remove('intro');
      TR.nodes.forEach(m=>{m.el.classList.remove('on','sil');m.lab.classList.remove('on');m.shown=false;});
      let n=TR.byK[a.k];if(n&&n.member)n=n.twinOf;if(!n){adjCur.n=null;return;}
      adjCur.n=n;view={e:null,block:1,alpha:1,black:false};redraw();
      n.el.classList.remove('sil');n.el.classList.add('on');n.lab.classList.add('on');n.shown=true;coinsOut(n,0);
      adjApply();await camFly(camFor(n),700,0);}
    else{aniOff();const c=a.gen>9?'#43a047':HBW.RC[(a.gen-1)%4];spot.style.setProperty('--c',c);spot.classList.add('on');
      view={e:a,block:1,alpha:1,black:false};redraw();if(a.animated)aniOn(a);}
  }
  function adjApply(){if(!adjCur)return;const a=adjCur.a,n=adjCur.n;
    if(isTree()){if(!n)return;const e=n.a;
      if(e.animated&&e.el){if(e.el.parentNode!==n.el)n.el.appendChild(e.el);aniBox(e,e.el,n.w||n.size,n.size,0,0);e.el.classList.add('on');n.cv.getContext('2d').clearRect(0,0,n.cv.width,n.cv.height);}
      else nodeDraw(n,1,false);}
    else{if(a.animated&&a.el)aniPos(a);else{view={e:a,block:1,alpha:1,black:false};redraw();}}}
  function adjClose(keepBusy){if(!adjCur)return;adjCur.p.hidden=true;const cd=adjCur.p.closest('.zr-card');adjCur=null;if(cd)cardSync(cd);T.busy=false;T.updFlow();if(!keepBusy)T.reset();}
  function detUI(){const L=selected();seq();
    $('list').querySelectorAll('.zr-card').forEach(r=>{const a=L.find(x=>x.k===r.dataset.k),d=r.querySelector('.det');if(!d)return;
      if(a&&a.leadK){const ld=L.find(x=>x.k===a.leadK);d.textContent='🪙 mit '+(ld?ld.name:'');d.hidden=false;}else{d.textContent='';d.hidden=true;}
      const lb=r.querySelector('[data-a=link]');if(lb)lb.classList.toggle('set',!!(a&&a.leadK));});}
  /* Eignung fürs Short: Gut = seit dem Debüt in jeder Generation dabei, Mittel = Lücke, aber in Gen 9 zurück, Schwach = in keinem Gen-9-Spiel */
  function fitUI(id){const el=$('fit');if(!AV.length){el.hidden=true;return;}
    const name=HBW.nameOf(id),gens=new Set(AV.map(a=>a.gen)),g0=Math.min(...gens),miss=[];for(let g=g0;g<=9;g++)if(!gens.has(g))miss.push(g);
    const last=AV[AV.length-1],next=ST.find(st=>ST.indexOf(st)>ST.findIndex(x=>x.k===last.k)&&(st.year||0)>last.year),n=AV.length;
    const gameOf=g=>ST.filter(st=>st.gen===g).map(st=>st.name).join(', ');
    let lv,txt;
    if(!gens.has(9)){lv='schwach';txt=`<b>Schwach</b> – ${HBW.esc(name)} taucht ab <b>${HBW.esc(next?next.name:'Gen 9')}${next?' ('+next.year+')':''}</b> in keinem Spiel mehr auf. Letzter Auftritt: ${HBW.esc(last.name)} (${last.year}). Die Zeitreise endet also ${last.year}.`;}
    else if(miss.length){lv='mittel';txt=`<b>Mittel</b> – ${HBW.esc(name)} fehlt in ${miss.map(g=>'Gen '+g+' ('+HBW.esc(gameOf(g))+')').join(' und ')}, ist in Gen 9 aber wieder dabei.`;}
    else{lv='gut';txt=`<b>Gut</b> – ${HBW.esc(name)} ist seit seinem Debüt in jeder Generation dabei.`;}
    if(n<12)txt+=` Nur ${n} Stationen – für ein Short eher kurz.`;
    el.className='zr-fit '+lv;el.innerHTML=txt;el.hidden=false;}
  /* Karmesin & Purpur: das Archiv zeigt bei manchen Pokémon die Schwebe-Pose. PokéWiki hat die stehenden Modelle als GIF.
     Standard: PokéWiki, wenn vorhanden; sonst automatisch das Archiv. Umschaltbar an der Station. */
  // MD5 für den MediaWiki-Dateipfad (images/9/9c/…): direkte Adresse ohne Umleitung – und mit ?r=… beliebig viele frische Kopien
  function md5(str){const b=new TextEncoder().encode(str),n=((b.length+8>>6)+1)*16,w=new Array(n).fill(0);
    for(let i=0;i<b.length;i++)w[i>>2]|=b[i]<<(i%4*8);w[b.length>>2]|=0x80<<(b.length%4*8);w[n-2]=b.length*8;
    const K=[],R=[7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21];for(let i=0;i<64;i++)K[i]=Math.floor(Math.abs(Math.sin(i+1))*2**32)|0;
    let a0=0x67452301,b0=0xefcdab89|0,c0=0x98badcfe|0,d0=0x10325476;const rl=(x,c)=>x<<c|x>>>(32-c);
    for(let o=0;o<n;o+=16){let A=a0,B=b0,C=c0,D=d0;for(let i=0;i<64;i++){let F,g;
      if(i<16){F=B&C|~B&D;g=i;}else if(i<32){F=D&B|~D&C;g=(5*i+1)%16;}else if(i<48){F=B^C^D;g=(3*i+5)%16;}else{F=C^(B|~D);g=7*i%16;}
      const t=D;D=C;C=B;B=B+rl(A+F+K[i]+w[o+g]|0,R[(i>>4)*4+i%4])|0;A=t;}
      a0=a0+A|0;b0=b0+B|0;c0=c0+C|0;d0=d0+D|0;}
    return[a0,b0,c0,d0].map(v=>[0,8,16,24].map(s2=>((v>>>s2)&255).toString(16).padStart(2,'0')).join('')).join('');}
  const wikiUrl=(id,sh)=>{const f='Pokémonsprite_'+String(id).padStart(3,'0')+(sh?'_Schillernd':'')+'_KAPU.gif',h=md5(f);return 'https://www.pokewiki.de/images/'+h[0]+'/'+h.slice(0,2)+'/'+encodeURIComponent(f);};
  // Zweite Quelle: WikiDex (spanisches Wiki) mit Bildschirmaufnahmen aus dem Spiel, Dateiname = englischer Name + „EP“ (Escarlata/Púrpura)
  const dexUrl=(en,sh)=>'https://www.wikidex.net/wiki/Special:FilePath/'+encodeURIComponent((en+' EP'+(sh?' variocolor':'')+'.gif').replace(/ /g,'_'));
  async function enName(id){try{const sp=await HBW.species(id);const n=(sp.names||[]).find(x=>x.language&&x.language.name==='en');return n?n.name:null;}catch(e){return null;}}
  const wikiCache=new Map();
  function imgProbe(url){if(!wikiCache.has(url))wikiCache.set(url,new Promise(res=>{const i=new Image();const to=setTimeout(()=>res(false),12000);
    i.referrerPolicy='no-referrer';i.onload=()=>{clearTimeout(to);res(i.naturalWidth>1);};i.onerror=()=>{clearTimeout(to);res(false);};i.src=url;}));return wikiCache.get(url);}
  /* Schwere 3D-Modelle (Let's Go, Schwert & Schild bis Champions, PokéWiki/WikiDex) auf Wunsch über wsrv.nl verkleinert laden.
     Animierte GIF/WebP bleiben animiert (n=-1). Kommt nichts zurück, bleibt das Original. */
  const SMALL=384;
  const isHeavy=a=>a.animated&&!a.once&&!a.emb&&(a.gen>=8||/^lets-go/.test(a.v)||a.wiki);
  const wsrv=u=>'https://wsrv.nl/?url='+encodeURIComponent(u)+'&w='+SMALL+'&h='+SMALL+'&fit=inside&we&n=-1&output=webp';
  function probeLong(url){if(!wikiCache.has(url))wikiCache.set(url,new Promise(res=>{const i=new Image();i.crossOrigin='anonymous';const to=setTimeout(()=>res(false),30000);
    i.onload=()=>{clearTimeout(to);res(i.naturalWidth>1);};i.onerror=()=>{clearTimeout(to);res(false);};i.src=url;}));return wikiCache.get(url);}
  async function shrink(list,id){if(!S.small)return;const h=list.filter(isHeavy);if(!h.length)return;
    let done=0;T.status('Verkleinere '+h.length+' 3D-Modelle über wsrv.nl … (beim ersten Mal kann das dauern)');
    await Promise.all(h.map(async a=>{const u=wsrv(a.url);const ok=await probeLong(u);if(id!==S.id)return;
      if(ok){a.origUrl=a.url;a.url=u;a.small=true;}
      else{ // PokéWiki lässt den Dienst evtl. nicht rein – dann dasselbe Modell von WikiDex verkleinert versuchen
        for(const c of (a.alts||[])){const u2=wsrv(c.u);if(await probeLong(u2)){a.origUrl=a.url;a.url=u2;a.small=true;a.wsrc=c.src;break;}}
        if(!a.small)a.smallFail=true;}
      done++;T.status('Verkleinere 3D-Modelle … '+done+'/'+h.length);}));}
  async function build(){
    const id=S.id;T.status('Suche Sprites von '+HBW.nameOf(id)+' …');
    // Archiv enthält für Schwarz & Weiß auch Fan-Sprites späterer Pokémon (Nr. 650+) – Stationen nur, wenn es das Pokémon im Spiel gab
    const MAXID={1:151,2:251,3:386,4:493,5:649,6:721},maxFor=st=>st.v==='sun-moon'?802:st.v==='ultra-sun-ultra-moon'?807:/^lets-go/.test(st.v)||st.gen>7?1e9:MAXID[st.gen]||1e9;
    S.svSrc=S.svSrc||{};let wikiFail=false;
    const res2=await Promise.all(ST.map(async st=>{if(id>maxFor(st))return null;
      // Weibchen gewünscht und im Archiv vorhanden: Archiv-Modell statt stehendem PokéWiki-Modell (dort gibt es nur eins)
      const svFem=st.v==='scarlet-violet'&&S.female&&await exists(femOf(stUrl(st,id,S.shiny,true)));
      // fest eingebautes Modell (aktuell: Glurak, stehend) – darf ausgelesen werden, also saubere Wolke & Prägung
      const emb=(window.ZR_EMB||{})[id+'/'+st.v];
      if(emb&&S.anim&&!S.shiny&&!svFem&&S.svSrc[id]!=='archive')return Object.assign({},st,{url:emb,animated:true,emb:true,wsrc:'eingebaut',px:false,shinyMiss:false});
      if(st.v==='scarlet-violet'&&S.anim&&S.svSrc[id]==='wiki'&&!svFem){   // Standard ist das Archiv – PokéWiki nur, wenn an der Karte gewählt
        // Reihenfolge: PokéWiki → WikiDex → Archiv. Fehlt das Shiny, zuerst die Shinys aller Quellen, dann die normalen.
        const en=await enName(id),cands=[];
        [S.shiny,false].filter((v,i,a)=>a.indexOf(v)===i).forEach(sh=>{cands.push({u:wikiUrl(id,sh),src:'PokéWiki',sh});if(en)cands.push({u:dexUrl(en,sh),src:'WikiDex',sh});});
        for(const c of cands){if(await imgProbe(c.u))return Object.assign({},st,{url:c.u,shinyMiss:S.shiny&&!c.sh,animated:true,wiki:true,wsrc:c.src,px:false,alts:cands.filter(x=>x!==c&&x.sh===c.sh)});}
        wikiFail=true;}
      const an=st.once?S.once:S.anim&&(st.ani||st.aniDir||st.aniSd);
      let url=stUrl(st,id,S.shiny,an),ok=await exists(url),shinyMiss=false;
      if(!ok&&an&&(st.aniDir||st.aniSd)){url=stUrl(st,id,S.shiny,false);ok=await exists(url);}
      if(!ok&&S.shiny){shinyMiss=true;url=stUrl(st,id,false,an&&(st.aniDir||st.aniSd)?true:false);ok=await exists(url);if(!ok){url=stUrl(st,id,false,false);ok=await exists(url);}}
      let fem=false;if(ok&&S.female&&st.gen>=4){const fu=femOf(url);if(await exists(fu)){url=fu;fem=true;}}
      return ok?Object.assign({},st,{url,fem,shinyMiss,animated:!!(an&&(st.ani||/\.gif$/.test(url)||/\/animated\//.test(url))),once:!!(st.once&&an&&/\/animated\//.test(url))}):null;}));
    if(id!==S.id)return;
    T.layer.querySelectorAll('.zr-ani').forEach(x=>x.remove());aniCur=null;   // alte vorgeladene Modelle wegräumen
    AV=res2.filter(Boolean).sort((a,b)=>(a.year||9999)-(b.year||9999));
    await shrink(AV,id);if(id!==S.id)return;
    fitUI(id);
    FORMS=await findForms(id);if(id!==S.id)return;await shrink(FORMS,id);if(id!==S.id)return;formsUI();
    const L=$('list');L.innerHTML='';
    AV.forEach(a=>L.appendChild(stationCard(a,wikiFail)));
    if(0)AV.forEach(a=>{const r=document.createElement('div');r.className='zr-st'+(S.sel[a.k]?'':' off');
      r.innerHTML=`<input type="checkbox" ${S.sel[a.k]?'checked':''}><img src="${a.url}" alt=""><span class="l"><b>${a.year||'–'}</b> · ${a.name} <small>${a.wiki?'stehend · Quelle: '+a.wsrc+' · ':a.v==='scarlet-violet'&&wikiFail?'<span style="color:#ff8a65">PokéWiki/WikiDex nicht erreichbar – Archiv-Modell</span> · ':a.v==='scarlet-violet'&&S.svSrc[S.id]==='archive'?'Archiv-Modell · ':''}${a.gen>9?'':'Gen '+a.gen} · ${MAIN.has(a.k)?'Hauptedition':KIND[a.k]==='ab'?'Ableger':'verzweigt'}${a.animated?' · animiert':''}${a.small?' · <span style="color:#81c784">verkleinert</span>':''}${a.smallFail?' · <span style="color:#ff8a65">Verkleinern fehlgeschlagen – Original</span>':''}${a.fem?' · ♀ Weibchen':''}${a.shinyMiss?' · kein Shiny':''}</small></span>
        <label class="same" title="Gleiche Sprites werden gekoppelt: gemeinsam aufgedeckt, als 8er-Form aus zwei Kreisen">Gleiches Sprite wie <select></select> <i class="det"></i></label>
        <input type="text" placeholder="Kommentar (optional)">`;
      const cb=r.querySelector('input[type=checkbox]'),ti=r.querySelector('input[type=text]'),sm=r.querySelector('.same select');ti.value=S.com[a.k]||'';
      const prevSame=AV.filter(b=>(b.gen===a.gen||S.xgen)&&AV.indexOf(b)<AV.indexOf(a));
      sm.innerHTML='<option value="auto">automatisch</option><option value="none">keinem (eigenes Bild)</option>'+prevSame.map(b=>`<option value="${b.k}">${HBW.esc(b.name)}</option>`).join('');
      sm.value=S.link[a.k]||LINK_DEF;if(!prevSame.length)r.querySelector('.same').style.display='none';
      sm.onchange=()=>{S.link[a.k]=sm.value;save();T.reset();};r.dataset.k=a.k;
      cb.onchange=()=>{S.sel[a.k]=cb.checked;r.classList.toggle('off',!cb.checked);save();T.reset();};
      ti.oninput=()=>{S.com[a.k]=ti.value;save();};adjUI(r,a);
      if(a.v==='scarlet-violet'&&S.anim){const lb=document.createElement('label');lb.className='same';lb.innerHTML='Modell <select><option value="wiki">stehend (PokéWiki/WikiDex)</option><option value="archive">Archiv</option></select>';
        const se=lb.querySelector('select');se.value=S.svSrc[S.id]==='archive'?'archive':'wiki';se.onchange=()=>{S.svSrc[S.id]=se.value;save();build();};r.querySelector('.l').after(lb);}
      L.appendChild(r);});
    const n=selected().length;
    const big=selected().filter(a=>a.ext==='webp'&&a.animated).length;
    T.status(AV.length?`${HBW.nameOf(S.id)}: ${AV.length} Sprites gefunden, ${n} ausgewählt.`+(big?` ${big} animierte 3D-Modelle sind groß (je ca. 2–5 MB) – kurz laden lassen.`:'')+(AV.length<4?' Pokémon aus neueren Generationen haben nur wenige Stationen – am besten wirkt die Zeitreise mit Pokémon aus Gen 1 und 2.':''):'Keine Sprites gefunden.');
    T.reset();
  }

  /* ---------- Zeichnen ---------- */
  let CW=0,CH=0,dpr=1;
  function size(){
    const sb=spot.getBoundingClientRect(),stb=T.stage.getBoundingClientRect();
    cv.style.left=(sb.left-stb.left)+'px';cv.style.top=(sb.top-stb.top)+'px';cv.style.width=sb.width+'px';cv.style.height=sb.height+'px';
    dpr=Math.min(2,devicePixelRatio||1);const w=Math.max(2,Math.round(sb.width*dpr)),h=Math.max(2,Math.round(sb.height*dpr));
    if(w!==CW||h!==CH){CW=cv.width=w;CH=cv.height=h;}
    redraw();
  }
  const off=document.createElement('canvas'),ox=off.getContext('2d'),sil=document.createElement('canvas'),sx=sil.getContext('2d');
  /* gleiche Höhe für alle Stationen, waagrecht nach Schwerpunkt mittig (Schwanz zieht nicht zur Seite), Füße auf einer gemeinsamen Linie */
  // Breite Motive (z. B. Golbat mit ausgebreiteten Flügeln) werden über die Breite eingepasst und dann mittig gesetzt statt auf die Bodenlinie.
  // adj = Feinjustierung pro Station: s = Größe (Faktor), x/y = Versatz als Anteil der Fläche
  function fitBox(t,bw,bh,animated,adj){
    if(t.team){let s=Math.min(bh*.58/t.h,bw*.78/t.w);if(adj&&adj.s)s*=adj.s;const w=t.w*s,h=t.h*s;let x=bw/2-w/2,y=bh*.54-h/2;   // Team: ganz ins Oval
      if(adj){x+=(adj.x||0)*bw;y+=(adj.y||0)*bh;}return{s,x,y,w,h};}
    if(t.mot){let s=bh*0.66/t.mh;if(t.mw*s>bw*0.95)s=bw*0.95/t.mw;s=Math.min(s,bw*1.0/t.w,bh*1.0/t.h);if(adj&&adj.s)s*=adj.s;
      const w=t.w*s,h=t.h*s;let x=bw/2-w/2,y=bh*0.52-h/2;if(adj){x+=(adj.x||0)*bw;y+=(adj.y||0)*bh;}return{s,x,y,w,h};}
    let s=bh*(animated?0.66:0.74)/t.h,wide=false;if(t.w*s>bw*1.02){s=bw*1.02/t.w;wide=true;}
    if(adj&&adj.s)s*=adj.s;const w=t.w*s,h=t.h*s;
    let x=bw/2-t.cx*s;x=Math.max(-bw*0.01,Math.min(bw*1.01-w,x));let y=wide?bh*0.53-h/2:bh*0.86-h;
    if(adj){x+=(adj.x||0)*bw;y+=(adj.y||0)*bh;}return{s,x,y,w,h};}
  function geom(e){const f=fitBox(e.trim,CW,CH,e.animated,ADJ(e));return{x:f.x,y:f.y,w:f.w,h:f.h};}
  function draw(e,block,alpha,black){
    if(!e||!e.trim)return;const g=geom(e),src=(e.atRest&&e.restTrim||e.trim).cv;
    ctx.save();ctx.globalAlpha=alpha==null?1:alpha;
    let img=src;
    if(black){sil.width=src.width;sil.height=src.height;sx.clearRect(0,0,sil.width,sil.height);sx.globalCompositeOperation='source-over';sx.drawImage(src,0,0);
      sx.globalCompositeOperation='source-in';sx.fillStyle='#0b0b0d';sx.fillRect(0,0,sil.width,sil.height);sx.globalCompositeOperation='source-over';img=sil;}
    if(block>1.01){
      const w=Math.max(1,Math.round(g.w/block)),h=Math.max(1,Math.round(g.h/block));off.width=w;off.height=h;
      ox.imageSmoothingEnabled=true;ox.clearRect(0,0,w,h);ox.drawImage(img,0,0,w,h);
      ctx.imageSmoothingEnabled=false;ctx.drawImage(off,0,0,w,h,g.x,g.y,g.w,g.h);
    }else{ctx.imageSmoothingEnabled=!e.px;if(!e.px)ctx.imageSmoothingQuality='high';ctx.drawImage(img,g.x,g.y,g.w,g.h);}
    ctx.restore();
  }
  let view={e:null,block:1,alpha:1,black:false};
  function redraw(){ctx.clearRect(0,0,CW,CH);if(view.e)draw(view.e,view.block,view.alpha,view.black);}
  function tween(ms,fn){return new Promise(res=>{const t0=performance.now();function f(t){const k=Math.min(1,(t-t0)/ms);fn(k);if(k<1)requestAnimationFrame(f);else res();}requestAnimationFrame(f);});}
  const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;

  /* Vorladen: Bild laden + zuschneiden; animierte Modelle bekommen ein eigenes, fertig dekodiertes Bild-Element,
     das unsichtbar auf der Bühne mitläuft – beim Wechsel wird es nur noch eingeblendet (kein Nachladen, kein Ruckeln) */
  /* Bewegungsrahmen: Rahmen über alle Frames einer Animation (Flügelschlag, Sprünge …), damit nichts aus dem Kreis ragt.
     Braucht ImageDecoder (Chrome, neuere Safari-Versionen). Ergebnis wird pro Datei gespeichert. */
  const MB=(()=>{try{return JSON.parse(localStorage.getItem('hbw-zr-mbox2')||'{}');}catch(e){return{};}})();
  async function motionBox(a){
    if(MB[a.url])return MB[a.url];
    if(!('ImageDecoder' in window))return null;
    try{const r=await fetch(a.url);if(!r.ok)return null;
      const dec=new ImageDecoder({data:r.body,type:/\.gif$/.test(a.url)?'image/gif':/\.png$/.test(a.url)?'image/png':'image/webp'});await dec.tracks.ready;await dec.completed;
      const tr=dec.tracks.selectedTrack,n=tr?tr.frameCount:1;if(n<2){dec.close();return null;}
      const W=a.img.naturalWidth,H=a.img.naturalHeight,q=Math.min(1,220/Math.max(W,H)),cw=Math.ceil(W*q),ch=Math.ceil(H*q);
      const c=document.createElement('canvas');c.width=cw;c.height=ch;const x=c.getContext('2d',{willReadFrequently:true});
      let x0=cw,y0=ch,x1=-1,y1=-1;const step=Math.max(1,Math.ceil(n/40)),fw=[],fh=[];
      for(let i=0;i<n;i+=step){const {image}=await dec.decode({frameIndex:i});x.clearRect(0,0,cw,ch);x.drawImage(image,0,0,cw,ch);image.close();
        const d=x.getImageData(0,0,cw,ch).data;let a0=cw,b0=ch,a1=-1,b1=-1;
        for(let yy=0;yy<ch;yy++)for(let xx=0;xx<cw;xx++)if(d[(yy*cw+xx)*4+3]>12){if(xx<a0)a0=xx;if(xx>a1)a1=xx;if(yy<b0)b0=yy;if(yy>b1)b1=yy;}
        if(a1<0)continue;fw.push((a1-a0+1)/q);fh.push((b1-b0+1)/q);x0=Math.min(x0,a0);y0=Math.min(y0,b0);x1=Math.max(x1,a1);y1=Math.max(y1,b1);}
      dec.close();c.width=c.height=0;if(x1<0)return null;
      const med=v=>v.sort((p,q2)=>p-q2)[v.length>>1];
      const u=[Math.max(0,Math.floor(x0/q)-1),Math.max(0,Math.floor(y0/q)-1),0,0];u[2]=Math.min(W,Math.ceil((x1+1)/q)+1)-u[0];u[3]=Math.min(H,Math.ceil((y1+1)/q)+1)-u[1];
      const m={u,mw:med(fw),mh:med(fh)};MB[a.url]=m;try{const ks=Object.keys(MB);if(ks.length>400)delete MB[ks[0]];localStorage.setItem('hbw-zr-mbox2',JSON.stringify(MB));}catch(e){}
      return m;}catch(e){return null;}}
  // Nur wenn sich das Motiv deutlich bewegt (Rahmen über alle Frames >15 % größer als die typische Pose), wird anders eingepasst:
  // Größe nach der typischen Pose (Median), ganze Bewegung mittig im Kreis. Ruhig stehende Modelle bleiben exakt wie bisher.
  function motionTrim(t,mb){const m=mb.u;
    const X0=Math.min(t.bx,m[0]),Y0=Math.min(t.by,m[1]),X1=Math.max(t.bx+t.w,m[0]+m[2]),Y1=Math.max(t.by+t.h,m[1]+m[3]),w=X1-X0,h=Y1-Y0;
    if(w<=Math.max(t.w,mb.mw)*1.3&&h<=Math.max(t.h,mb.mh)*1.3)return t;
    const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(t.cv,t.bx-X0,t.by-Y0);
    return{cv:c,w,h,bx:X0,by:Y0,bw:w,bh:h,cx:w/2,mot:true,mw:mb.mw,mh:mb.mh};}
  /* Einlauf-Animationen: Gesamtdauer aus der Datei lesen (GIF: Verzögerung je Bild, APNG: fcTL), Animation bei jedem Zeigen frisch starten */
  // Dauer bis die Ruhepose erreicht ist: Summe aller Bildzeiten OHNE die Standzeit des letzten Bildes
  // (Gen 4 hängt dort z. B. 3 s an – das Einlaufen selbst ist längst vorbei)
  function aniDuration(buf){const b=new Uint8Array(buf),fr=[];
    if(b[0]===0x47){for(let i=0;i<b.length-6;i++)if(b[i]===0x21&&b[i+1]===0xF9&&b[i+2]===4){const d=b[i+4]|(b[i+5]<<8);fr.push((d<=1?10:d)*10);i+=6;}}
    else{let i=8;const dv=new DataView(buf);while(i+8<=b.length){const len=dv.getUint32(i),t=String.fromCharCode(b[i+4],b[i+5],b[i+6],b[i+7]);
      if(t==='fcTL'){const n=dv.getUint16(i+8+20),d=dv.getUint16(i+8+22)||100;fr.push(Math.max(10,n*1000/d));}i+=12+len;}}
    if(fr.length>1)fr.pop();const ms=fr.reduce((x,y)=>x+y,0);
    return ms||1000;}
  // Animation frisch ab dem ersten Bild starten: neue Blob-Adresse = neues Bild, Zeitachse beginnt bei 0.
  // Erst wenn es fertig dekodiert ist, wird im selben Bild das Canvas (erstes Bild) gegen die Animation getauscht – kein Doppelbild, kein Sprung.
  async function aniFresh(a){if(a&&a.team){await Promise.all(a.members.map(m=>m.el?aniFresh(m):null));a.members.forEach(m=>m.el&&m.el.classList.add('on'));return;}if(!a.el)return;const t0=performance.now();TM.set('Anim vorbereiten',1);try{await aniFresh0(a);}finally{TM.set('Anim vorbereiten',0);TM.dec.push({n:a.name+(a.isForm?' '+a.formLabel:''),ms:Math.round(performance.now()-t0),how:a.noBlob?'Kopie':'Blob'});TM.ev('Anim bereit: '+a.name);}}
  async function aniFresh0(a){if(!a.blob&&!a.noBlob){try{const r=await fetch(a.url,a.wiki?{referrerPolicy:'no-referrer'}:undefined);if(!r.ok)throw 0;a.blob=await r.blob();}catch(e){a.noBlob=true;}}
    if(a.noBlob){   // ohne Freigabe: vorab geladene frische Kopie einsetzen (startet bei Bild 1), dann die nächste Kopie im Hintergrund laden
      if(a.spare&&a.spareReady){const old=a.el,sp=a.spare;sp.className=old.className;sp.style.cssText=old.style.cssText;if(old.parentNode)old.parentNode.replaceChild(sp,old);a.el=sp;}
      spare(a);return;}
    const old=a._bu;a._bu=URL.createObjectURL(a.blob);a.el.src=a._bu;try{await a.el.decode();}catch(e){}if(old)setTimeout(()=>{try{URL.revokeObjectURL(old);}catch(e){}},2000);}
  const nextFrame=()=>new Promise(r=>requestAnimationFrame(()=>r()));
  function spare(a){a._rn=(a._rn||0)+1;const im=new Image();if(a.wiki)im.referrerPolicy='no-referrer';im.decoding='sync';im.alt='';
    a.spare=im;a.spareReady=false;im.onload=()=>{im.decode().catch(()=>{}).then(()=>{if(a.spare===im)a.spareReady=true;});};im.src=a.url+(a.url.includes('?')?'&':'?')+'r='+a._rn;}
  async function onceStart(a){await aniFresh(a);}
  /* Einlauf-Animationen wirklich nur EINMAL abspielen lassen: die Datei selbst umschreiben, statt per Zeitgeber abzuschneiden.
     GIF: Schleifen-Angabe (NETSCAPE2.0) entfernen → läuft einmal. APNG: num_plays = 1. Danach bleibt das letzte Bild stehen –
     bei Smaragd & Co. ist das genau das Standbild. So kann nichts mehr „nachzucken“, egal wie genau der Browser die Zeiten nimmt. */
  function playOnce(buf){const b=new Uint8Array(buf.slice(0));
    if(b[0]===0x47){for(let i=13;i<b.length-19;i++){if(b[i]===0x21&&b[i+1]===0xFF&&b[i+2]===0x0B&&String.fromCharCode(...b.subarray(i+3,i+14))==='NETSCAPE2.0'){
      const out=new Uint8Array(b.length-19);out.set(b.subarray(0,i));out.set(b.subarray(i+19),i);return out;}}return b;}
    const dv=new DataView(b.buffer);let i=8;
    while(i+12<=b.length){const len=dv.getUint32(i),t=String.fromCharCode(b[i+4],b[i+5],b[i+6],b[i+7]);
      if(t==='acTL'){dv.setUint32(i+12,1);let c=-1;for(let k=i+4;k<i+8+len;k++){c^=b[k];for(let j=0;j<8;j++)c=(c>>>1)^(0xEDB88320&-(c&1));}dv.setUint32(i+8+len,(c^-1)>>>0);break;}
      i+=12+len;}
    return b;}
  async function prep(a,noEl){
    if(a.team)return prepTeam(a,noEl);
    if(!a.trim){const img=await HBW.loadImg(a.url,a.wiki?{noRef:true}:undefined);a.img=img;a.trim=HBW.trim(img);
      if(a.animated&&!a.once){const m=await motionBox(a);if(m)a.trim=motionTrim(a.trim,m);}
      if(a.once){try{const buf=await (await fetch(a.url)).arrayBuffer();a.onceMs=aniDuration(buf);a.blob=new Blob([playOnce(buf)],{type:/\.gif$/.test(a.url)?'image/gif':'image/png'});}catch(e){a.once=false;a.animated=false;}
        try{const su=stUrl(a,a.isForm?a.fid:S.id,S.shiny&&!a.shinyMiss,false),si=await HBW.loadImg(a.fem?femOf(su):su);const t=a.trim,r=HBW.trim(si);
          // Standbild und Animation können unterschiedlich groß sein (Smaragd: 64 vs. 68 px) – beide liegen mittig übereinander
          const ox=Math.round((img.naturalWidth-si.naturalWidth)/2),oy=Math.round((img.naturalHeight-si.naturalHeight)/2);
          if(Math.abs(ox)<=12&&Math.abs(oy)<=12){const rb={cv:r.cv,bx:r.bx+ox,by:r.by+oy,w:r.w,h:r.h};
            const X0=Math.min(t.bx,rb.bx),Y0=Math.min(t.by,rb.by),w=Math.max(t.bx+t.w,rb.bx+rb.w)-X0,h=Math.max(t.by+t.h,rb.by+rb.h)-Y0;
            const mk=src=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(src.cv,src.bx-X0,src.by-Y0);return c;};
            a.trim={cv:mk(t),w,h,bx:X0,by:Y0,bw:w,bh:h,cx:t.cx+(t.bx-X0)};a.restTrim=Object.assign({},a.trim,{cv:mk(rb)});a.atRest=true;}}catch(e){}}
      if(a.pair){   // Gold & Silber: beide Sprites nebeneinander, falls sie sich unterscheiden
        try{const u2=stUrl(Object.assign({},a,{v:a.pair}),S.id,S.shiny&&!a.shinyMiss,false),i2=await HBW.loadImg(u2),t2=HBW.trim(i2),t1=a.trim;
          let same=t1.w===t2.w&&t1.h===t2.h;
          if(same){try{const d1=t1.cv.getContext('2d').getImageData(0,0,t1.w,t1.h).data,d2=t2.cv.getContext('2d').getImageData(0,0,t2.w,t2.h).data;for(let i=0;i<d1.length;i++)if(d1[i]!==d2[i]){same=false;break;}}catch(e){same=false;}}
          if(!same){const gap=Math.round(Math.max(t1.h,t2.h)*0.12),W=t1.w+gap+t2.w,H=Math.max(t1.h,t2.h),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
            x.drawImage(t1.cv,0,H-t1.h);x.drawImage(t2.cv,t1.w+gap,H-t2.h);a.trim={cv:c,w:W,h:H,bx:0,by:0,bw:W,bh:H,cx:W/2};a.pairShown=true;}}catch(e){}}}
    if(a.animated&&!noEl){
      if(!a.el){const el=document.createElement('img');el.className='zr-ani';el.alt='';el.decoding='sync';if(a.wiki)el.referrerPolicy='no-referrer';el.src=a.url;a.el=el;
        if(a.wiki&&!a.blob&&!a.noBlob){try{const r=await fetch(a.url,{referrerPolicy:'no-referrer'});if(!r.ok)throw 0;a.blob=await r.blob();}catch(e){a.noBlob=true;spare(a);}}}
      if(a.el.parentNode!==T.layer)T.layer.appendChild(a.el);
      a.el.classList.remove('on');a.el.style.position='absolute';
      if(!a.decoded){try{await a.el.decode();}catch(e){}a.decoded=true;}
    }
    return a;}
  let aniCur=null;
  function aniBox(a,el,boxW,boxH,offX,offY){   // animiertes Bild so platzieren, dass das erste Bild genau über dem Canvas-Motiv liegt
    const t=a.trim,img=a.img,f=fitBox(t,boxW,boxH,a.animated,ADJ(a)),sc=f.s,x=offX+f.x,y=offY+f.y;
    Object.assign(el.style,{left:(x-t.bx*sc)+'px',top:(y-t.by*sc)+'px',width:img.naturalWidth*sc+'px',height:img.naturalHeight*sc+'px',imageRendering:a.px?'pixelated':'auto'});}
  function aniPos(a){const r=cv.getBoundingClientRect(),st=T.stage.getBoundingClientRect();aniBox(a,a.el,r.width,r.height,r.left-st.left,r.top-st.top);}
  async function aniOn(a,fp){if(!a.el)return;aniCur=a;await (fp||aniFresh(a));if(aniCur!==a)return;aniPos(a);
    await nextFrame();if(aniCur!==a)return;a.el.classList.add('on');if(a.once)a.atRest=false;await nextFrame();await nextFrame();if(aniCur!==a)return;view={e:null,block:1,alpha:1,black:false};redraw();   // Animation liegt erst sichtbar über dem Standbild, dann Canvas weg
    if(a.once){clearTimeout(a._ot);a._ot=setTimeout(()=>{if(aniCur===a){a.atRest=true;}},a.onceMs+400);}}
  function aniOff(){if(!aniCur)return null;const e=aniCur;aniCur=null;e.el.classList.remove('on');return e;}
  async function show(a){TM.ev('Schritt: '+(a.isForm?a.formLabel:a.name));TM.set('Verpixeln',1);try{await show0(a);}finally{TM.set('Verpixeln',0);}}
  async function show0(a){
    const was=aniOff();if(was){view={e:was,block:1,alpha:1,black:false};redraw();}
    const D=(+S.dur||0.9)*1000,maxB=Math.max(6,Math.round(Math.min(CW,CH)/9)),prev=view.e&&!view.black?view.e:null,fp=a.animated&&a.el?aniFresh(a):null;
    if(S.trans==='pixel')zs('pixel',(prev?D:D*0.7)/1000);const fin=S.trans==='flash'?0:(prev&&S.trans==='pixel'?D:S.trans==='fade'?D:D*0.7)/1000;
    zs(a.isForm?'form':'reveal',a.gen,Math.max(0,fin-.08));cry(a,fin);
    if(S.trans==='pixel'){
      if(prev)await tween(D/2,k=>{view={e:prev,block:1+(maxB-1)*ease(k),alpha:1,black:false};redraw();});
      await tween(prev?D/2:D*0.7,k=>{view={e:a,block:maxB-(maxB-1)*ease(k),alpha:prev?1:Math.min(1,k*2.5),black:false};redraw();});
    }else if(S.trans==='fade'){
      await tween(D,k=>{ctx.clearRect(0,0,CW,CH);if(prev)draw(prev,1,1-k,false);draw(a,1,k,false);});
    }else{T.flash();await HBW.sleep(80);}
    view={e:a,block:1,alpha:1,black:false};redraw();cur=a;
    if(a.animated)await aniOn(a,fp);
  }

  /* ---------- Texte, Zeitleiste ---------- */
  function fill(t){const a=selected()[0];return String(t||'').replace(/\{name\}/g,S.id?HBW.nameOf(S.id):'').replace(/\{jahr\}/g,a&&a.year?a.year:'');}
  function titles(){ttl.querySelector('.a').textContent=fill(S.h1);ttl.querySelector('.b').textContent=fill(S.h2);}
  function buildTl(){
    tl.querySelectorAll('.dot,.lab').forEach(x=>x.remove());
    const L=selected(),n=L.length;tl.style.display=n>1?'':'none';
    L.forEach((a,i)=>{const p=n>1?i/(n-1)*100:50,c=a.gen>9?'#43a047':HBW.RC[(a.gen-1)%4];
      const d=document.createElement('div');d.className='dot';d.style.left=p+'%';d.style.setProperty('--c',c);tl.appendChild(d);
      const l=document.createElement('div');l.className='lab';l.style.left=p+'%';l.textContent=a.year||'Art';
      if(n>9&&i%2)l.style.top=(T.fmt==='shorts'?'-4.4cqw':'-2.6cqw');tl.appendChild(l);});
    q('.fill').style.width='0';
  }
  function setTl(i){const n=selected().length,f=q('.fill');f.style.width=(n>1?i/(n-1)*100:0)+'%';f.style.backgroundSize=tl.clientWidth+'px 100%';
    [...tl.querySelectorAll('.dot')].forEach((d,k)=>{d.classList.toggle('done',k<=i);d.classList.toggle('cur',k===i);});
    if(i<0){f.style.width='0';}
    [...tl.querySelectorAll('.lab')].forEach((d,k)=>d.classList.toggle('done',k<=i));}
  function pop(el){el.classList.remove('hbw-pop');void el.offsetWidth;el.classList.add('hbw-pop');}

  /* ---------- Familienfoto ---------- */
  async function family(){
    const L=seq().filter(a=>!a._same&&!a.coinStep);fam.innerHTML='';
    const w2=aniOff();if(w2){view={e:w2,block:1,alpha:1,black:false};}
    await tween(400,k=>{view.alpha=1-k;redraw();});view.e=null;redraw();
    yEl.style.visibility='hidden';comEl.style.visibility='hidden';spot.classList.remove('on');
    const fb=fam.getBoundingClientRect(),n=L.length,ratio=fb.width/fb.height;
    let best=1,bs=0;for(let c=1;c<=n;c++){const r=Math.ceil(n/c),s=Math.min(fb.width/c,fb.height/r/1.25)*0.86;if(s>bs){bs=s;best=c;}}
    for(const a of L){
      const it=document.createElement('div');it.className='it';it.style.width=bs+'px';
      const c=document.createElement('canvas');const t=a.trim;
      c.width=Math.round(bs*dpr);c.height=Math.round(bs*dpr);c.style.width=c.style.height=bs+'px';
      const y=document.createElement('div');y.className='yy hbw-t';y.textContent=a.isForm?a.formLabel:a.grp?a.grp[0].year+'/'+String(a.grp[a.grp.length-1].year).slice(-2):(a.year||'Artwork');
      if(a.animated&&a.el){const hold=document.createElement('div');hold.style.cssText=`position:relative;width:${bs}px;height:${bs}px`;const im=a.el;
        aniBox(a,im,bs,bs,0,0);hold.appendChild(im);im.classList.add('on');it.appendChild(hold);}
      else{const x=c.getContext('2d'),f=fitBox(t,c.width,c.height,false);x.imageSmoothingEnabled=!a.px;x.drawImage(t.cv,f.x,f.y,f.w,f.h);it.appendChild(c);}
      it.appendChild(y);fam.appendChild(it);pop(it);zs('fam',fam.children.length-1);await HBW.sleep(140);
    }
  }

  /* ---------- Ablauf ---------- */

  /* ===================== Einstieg mit offiziellem Artwork ===================== */
  let ART=null;
  const artObj=()=>{const url=HBW.art(S.id,S.shiny);if(!ART||ART.url!==url)ART={k:'artwork',url,px:false,animated:false,name:'Offizielles Artwork',gen:0};return ART;};
  async function introReveal(){const A=ART;titles();zs('intro');cry({gen:9},.85);
    await tween(900,k=>{ctx.clearRect(0,0,CW,CH);draw(A,1,1-k,true);draw(A,1,k,false);});view={e:A,block:1,alpha:1,black:false};redraw();T.flash();await HBW.sleep(250);}

  /* ===================== Modus „Verzweigung“ ===================== */
  const world=document.createElement('div');world.className='zr-world';T.layer.appendChild(world);
  const NS='http://www.w3.org/2000/svg';
  let TR=null;   // {nodes:[], byK:{}, cam:{x,y,s}}
  const treeList=()=>seq();
  // Generationen-Modus (nur Pixelwolke): ein Schritt = eine Zeile des Baums. Münzen gehören zur Generation ihres Kreises, Formen zu der ihrer Station.
  const GM=()=>S.view==='cloud'&&!!S.gm;
  function gsteps(){const L=seq(),m=new Map(),st={};L.forEach(x=>{if(!x.coinStep&&!x.isForm)st[x.k]=x;});
    const parGen=k=>{const a=AV.find(y=>y.k===k&&S.sel[y.k]);if(!a)return null;const ld=a.leadK&&AV.find(y=>y.k===a.leadK);return (ld||a).gen;};
    const keyOf=x=>x.coinStep?x.lead.gen:x.isForm?(parGen(x.parentK)||x.gen):x.gen;
    L.forEach(x=>{const g=keyOf(x);if(!m.has(g))m.set(g,{genStep:true,gen:g,k:'gen/'+g,items:[]});m.get(g).items.push(x);});
    return [...m.values()];}
  const steps=()=>GM()?gsteps():seq();
  function isTree(){return S.view==='tree'||S.view==='cloud';}
  function treeBuild(L){
    world.innerHTML='';const svg=document.createElementNS(NS,'svg');svg.setAttribute('class','zr-lines');world.appendChild(svg);
    const gm=GM(),hasF=L.some(a=>a.isForm),G=gm?(hasF?1000:900):hasF?690:540,SX=370,SX2=320,SY=180,SY2=150,NT=370,NSd=275,NF=215;
    const gens=[...new Set(L.map(a=>a.gen))].sort((a,b)=>a-b);
    const nodes=[],byK={},junc={},OV=0.2;   // OV = Überlappung der 8er-Kreise
    const stations=[];L.forEach(a=>{if(a.isForm||a.coinStep)return;stations.push(a);if(a.grp)a.grp.slice(1).forEach(m=>stations.push(m));});
    stations.sort((a,b)=>a.tl-b.tl);
    gens.forEach((g,ti)=>{
      // Münzen über Generationen (z. B. Sonne & Mond gekoppelt mit X & Y): hat ihre Generation sonst keine Station, sitzen sie in der Generation ihres Zwillings
      const genOf=a=>{if(a.leadK&&!gens.includes(a.gen)){const ld=stations.find(x=>x.k===a.leadK);if(ld)return ld.gen;}return a.gen;};
      const y=-ti*G,inGen=stations.filter(a=>genOf(a)===g),main=inGen.find(a=>MAIN.has(a.k)&&!a.leadK);
      junc[g]={x:0,y,ti};
      if(main){const n={a:main,x:0,y,size:main.pairShown?NT*1.15:NT,main:true,gen:g,ti};nodes.push(n);byK[main.k]=n;}
      // Ableger (dritte Edition) wachsen nach links, Remakes & Nachfolger nach rechts.
      // Gekoppelte (gleiches Sprite) sitzen direkt am Zwilling (8er-Form), die Kette läuft von dort aus weiter.
      [['ab',-1],['vz',1],['jp',1]].forEach(([kind,dir])=>{
        let prev=main?byK[main.k]:{x:0,y,size:0,main:true,isJ:true};
        // Fächer: jede Nebenedition zweigt DIREKT von der Hauptedition ab (nicht als Kette hintereinander) – neuere weiter oben
        const sideL=inGen.filter(a=>a!==main&&(KIND[a.k]||'vz')===kind),fanN=sideL.filter(a=>!a.leadK).length;
        // Generationen-Modus (Hochformat): Nebeneditionen schräg ÜBER der Hauptedition statt weit daneben – die ganze Generation passt größer ins Bild
        const P=(dx,dy)=>[Math.atan2(-dy,dx),Math.hypot(dx,dy)];
        const FAN=gm?(kind==='jp'?[P(360,40)]:fanN<=1?[P(250,-420)]:fanN===2?[P(470,-30),P(250,-420)]:[P(470,-30),P(580,-420),P(250,-420)]):kind==='jp'?[[-35*Math.PI/180,Math.hypot(SX,SY)]]:fanN<=1?[[Math.atan2(SY,SX),Math.hypot(SX,SY)]]:fanN===2?[[-2,685],[32,400]]:[[-30,760],[0,700],[32,400]];
        if(fanN>1&&!gm)FAN.forEach(f=>f[0]=f[0]*Math.PI/180);
        const base=prev;let fi=0;
        sideL.forEach((a,k)=>{
          const n={a,size:NSd,main:false,gen:g,ti,k,side:kind};
          const tw=a.leadK?byK[a.leadK]:null;
          if(tw){   // Münze: schaut halb hinter dem Zwilling hervor (Ableger links, verzweigt rechts)
            const sd=tw.x!==0?Math.sign(tw.x):dir,same=nodes.filter(m=>m.twinOf===tw&&m.sd===sd).length;
            n.size=Math.round(tw.size*(same?0.5:0.56));n.sd=sd;n.coin=true;n.member=true;n.twinOf=tw;n.prevNode=null;
            const ang=[-40,0,40][Math.min(same,2)]*Math.PI/180,R=tw.size/2+n.size*0.24;   // weitere Münzen fächern sich am Rand auf
            n.x=tw.x+sd*Math.cos(ang)*R;n.y=tw.y+Math.sin(ang)*R;
            tw.coinExt=tw.coinExt||{};tw.coinExt[sd]=Math.max(tw.coinExt[sd]||0,Math.abs(n.x-tw.x)+n.size/2-tw.size/2);
            nodes.push(n);byK[a.k]=n;return;}
          const ext=(base.coinExt&&base.coinExt[dir])||0,[fa,fr]=FAN[Math.min(fi++,FAN.length-1)];
          n.x=base.x+dir*(Math.cos(fa)*fr+ext);n.y=base.y-Math.sin(fa)*fr;n.prevNode=base.isJ?null:base;if(base.isJ)n.prevJ=true;
          nodes.push(n);byK[a.k]=n;prev=n;});
      });
      // Gekoppelte Hauptedition-Paare in derselben Generation (z. B. Ableger identisch mit Hauptedition) sind oben abgedeckt
    });
    // Formen: hängen am Sprite ihrer Debüt-Station (gestrichelt) – bei Hauptedition schräg nach unten, bei Zweigen weiter nach außen
    const fcount={};
    expand(L).filter(a=>a.isForm).forEach(f=>{
      const par=byK[f.parentK]||nodes.find(n=>n.main&&n.gen===f.gen)||{x:0,y:junc[f.gen]?junc[f.gen].y:0,size:0,main:true};
      const key=byK[f.parentK]?f.parentK:'gen'+f.gen,k=fcount[key]=(fcount[key]||0)+1,i=k-1;let x,y;
      if(par.x===0){const side=i%2?1:-1,step=Math.floor(i/2);x=side*(300+step*250);y=par.y+250+step*40;}
      else{const sg=Math.sign(par.x);x=par.x+sg*(260+i*240);y=par.y+190;}
      const n={a:f,x,y,size:f.team?Math.round(NF*1.3):NF,main:false,form:true,gen:f.gen,par,from:{x:par.x,y:par.y}};if(f.team)n.w=Math.round(n.size*(f.members.length>=6?1.85:1.65));nodes.push(n);byK[f.k]=n;});
    // Verbindungen: Stamm (Generation zu Generation) und Zweig (Stamm → 1. Nebenversion → 2. …)
    const prevTrunk=g=>{const i=gens.indexOf(g);return i>0?junc[gens[i-1]]:null;};
    nodes.forEach(n=>{
      if(n.form){const ln=document.createElementNS(NS,'line');[['x1',n.from.x],['y1',n.from.y],['x2',n.x],['y2',n.y]].forEach(([k,v])=>ln.setAttribute(k,v));
        ln.setAttribute('class','ln fm');svg.insertBefore(ln,svg.firstChild);n.ln=ln;n.len=0;return;}
      if(n.main){const p=prevTrunk(n.gen);n.from=p?{x:p.x,y:p.y}:null;}
      else if(n.member){n.from=null;}
      else{const sib=n.prevNode;n.from=sib?{x:sib.x,y:sib.y}:{x:0,y:junc[n.gen].y};}
      if(n.from){const ln=document.createElementNS(NS,'line');['x1','y1','x2','y2'].forEach((k,i)=>ln.setAttribute(k,[n.from.x,n.from.y,n.x,n.y][i]));
        const len=Math.hypot(n.x-n.from.x,n.y-n.from.y);n.len=len;svg.appendChild(ln);n.ln=ln;
        if(KIND[n.a.k]==='jp'){ln.setAttribute('class','ln jp');ln.dataset.x2=n.x;ln.dataset.y2=n.y;ln.setAttribute('x2',n.from.x);ln.setAttribute('y2',n.from.y);}   // gepunktet: wächst über den Endpunkt
        else{ln.setAttribute('class','ln'+(n.main?' tr':''));ln.style.strokeDasharray=len;ln.style.strokeDashoffset=len;}}
      // Stamm-Linie auch dann, wenn die Hauptedition fehlt (Seitenzweig hängt an einem Knotenpunkt)
    });
    gens.forEach((g,ti)=>{if(!nodes.some(n=>n.main&&n.gen===g)){const p=prevTrunk(g);if(p){const ln=document.createElementNS(NS,'line');
      [['x1',p.x],['y1',p.y],['x2',0],['y2',junc[g].y]].forEach(([k,v])=>ln.setAttribute(k,v));ln.setAttribute('class','ln tr');const len=Math.abs(junc[g].y-p.y);
      ln.style.strokeDasharray=len;ln.style.strokeDashoffset=len;svg.appendChild(ln);junc[g].ln=ln;junc[g].len=len;}}});
    // Kollisionen auflösen: jeder Knoten belegt Kreis + Beschriftung darunter; bewegliche Knoten (Formen, Zweige) rücken nach außen
    const box=n=>({l:n.x-Math.max((n.w||n.size)/2,n.main?190:150),r:n.x+Math.max((n.w||n.size)/2,n.main?190:150),t:n.y-n.size/2,b:n.y+n.size/2+(n.main?120:100)});
    const hit=(a,b)=>a.l<b.r+24&&a.r>b.l-24&&a.t<b.b+24&&a.b>b.t-24;
    // Editionen bleiben, wo sie sind. Nur Formen suchen sich rund um ihre Station den nächsten freien Platz (kleinster Abstand zuerst).
    const fixed=nodes.filter(n=>!n.form),placed=[];
    nodes.filter(n=>n.form).forEach(n=>{
      const p=n.par,out=p.x===0?0:Math.sign(p.x);
      // Formen einer Station möglichst auf EINER Seite (z. B. Mega-Glurak X und Y), gegenüber den Münzen
      const ce=p.coinExt||{},pref=p.fside||(ce[1]&&!ce[-1]?-1:ce[-1]&&!ce[1]?1:-1),Lf=[125,150,100,180,205,75,230],Rf=[55,30,80,0,-25,105,-50];
      const angs=out===0?(pref<0?Lf.concat(Rf):Rf.concat(Lf)):(out>0?[20,-20,50,-50,80,-80,110,140]:[160,200,130,230,100,260,70,40]);
      let best=null;
      for(const R of[300,380,470,570,690]){for(const g of angs){const r=g*Math.PI/180;n.x=p.x+Math.cos(r)*R;n.y=p.y+Math.sin(r)*R;
        const bn=box(n),onTrunk=bn.l<70&&bn.r>-70&&Math.abs(n.y-p.y)>p.size*.3;   // nie auf den Hauptstamm (senkrechte Linie bei x = 0)
        if(!onTrunk&&!fixed.concat(placed).some(m=>m!==p&&hit(bn,box(m)))&&!hit(bn,box(p))){best={x:n.x,y:n.y};break;}}if(best)break;}
      if(!best){const r=(out===0?(pref<0?160:20):out>0?20:160)*Math.PI/180;best={x:p.x+Math.cos(r)*690,y:p.y+Math.sin(r)*690};}
      n.x=best.x;n.y=best.y;placed.push(n);if(!p.fside)p.fside=n.x<p.x?-1:1;});
    nodes.forEach(n=>{if(n.form&&n.ln){n.ln.setAttribute('x2',n.x);n.ln.setAttribute('y2',n.y);}
      else if(n.ln){n.ln.setAttribute('x2',n.x);n.ln.setAttribute('y2',n.y);const len=Math.hypot(n.x-n.from.x,n.y-n.from.y);n.len=len;n.ln.style.strokeDasharray=len;n.ln.style.strokeDashoffset=len;}});
    // Zweig-Ketten: Linie vom Vorgänger aus aktualisieren, falls der Vorgänger verschoben wurde
    nodes.forEach(n=>{if(!n.main&&!n.form&&n.ln){const sib=n.prevNode;
      const fx=sib?sib.x:0,fy=sib?sib.y:junc[n.gen].y;n.ln.setAttribute('x1',fx);n.ln.setAttribute('y1',fy);const len=Math.hypot(n.x-fx,n.y-fy);n.len=len;n.ln.style.strokeDasharray=len;n.ln.style.strokeDashoffset=len;}
      if(n.form&&n.ln){n.ln.setAttribute('x1',n.par.x);n.ln.setAttribute('y1',n.par.y);}});
    // gepunktete Japan-Linie: Ende merken, Linie auf Länge 0 setzen (wächst dann über den Endpunkt, nicht über Striche)
    nodes.forEach(n=>{if(n.ln&&n.ln.classList.contains('jp')){const l=n.ln;l.dataset.x2=n.x;l.dataset.y2=n.y;l.setAttribute('x2',l.getAttribute('x1'));l.setAttribute('y2',l.getAttribute('y1'));
      l.style.strokeDasharray='';l.style.strokeDashoffset='';}});
    const labLayer=document.createElement('div');labLayer.className='zr-labs';
    nodes.forEach(n=>{const a=n.a,d=document.createElement('div');d.className='zr-node'+(n.main?' main':'');
      const nw=n.w||n.size;Object.assign(d.style,{left:(n.x-nw/2)+'px',top:(n.y-n.size/2)+'px',width:nw+'px',height:n.size+'px'});if(n.w)d.classList.add('oval');
      d.style.setProperty('--c',a.gen>9?'#43a047':HBW.RC[(a.gen-1)%4]);
      if(n.coin){d.className='zr-node coin';d.style.setProperty('--dx',(n.twinOf.x-n.x)+'px');d.style.setProperty('--dy',(n.twinOf.y-n.y)+'px');
        d.classList.add(n.sd>0?'r':'l');d.innerHTML=`<div class="disc"></div><canvas width="300" height="300"></canvas><div class="cn hbw-t"><span class="y">${HBW.esc(a.year||'')}</span><span class="g">${HBW.esc(a.name)}</span></div>`;
        d.querySelector('.cn').style.fontSize=Math.round(n.size*0.2)+'px';world.appendChild(d);n.el=d;n.cv=d.querySelector('canvas');n.lab=document.createElement('div');return;}
      d.innerHTML=`<div class="disc"></div><canvas class="emb" width="${n.w?Math.round(420*n.w/n.size):420}" height="420"></canvas><canvas width="${n.w?Math.round(420*n.w/n.size):420}" height="420"></canvas><div class="lab hbw-t"><span class="y">${HBW.esc(a.isForm?a.formLabel:(a.year||''))}</span><span class="g">${HBW.esc(a.isForm?a.year+' · '+a.name:a.name)}</span></div>`;
      if(n.form)d.classList.add('form');
      d.querySelector('.lab').style.fontSize=(n.main?40:n.form?28:30)+'px';
      world.appendChild(d);n.el=d;n.cv=d.querySelector('canvas:not(.emb)');n.emb=d.querySelector('canvas.emb');
      const lb=d.querySelector('.lab');lb.style.left=n.x+'px';lb.style.top=(n.y+n.size/2)+'px';labLayer.appendChild(lb);n.lab=lb;
      if(a.animated&&a.el){d.appendChild(a.el);a.el.classList.remove('on');aniBox(a,a.el,n.w||n.size,n.size,0,0);}
    });
    nodes.filter(n=>!n.member&&nodes.some(m=>m.twinOf===n)).forEach(n=>{const mem=nodes.filter(m=>m.twinOf===n),all=[n].concat(mem);
      n.members=mem;n.span={x0:Math.min(...all.map(m=>m.x-m.size/2)),x1:Math.max(...all.map(m=>m.x+m.size/2))};});
    world.appendChild(labLayer);
    TR={nodes,byK,junc,gens,cam:{x:0,y:0,s:1},act:null};
  }
  function coinDraw(m){const c=m.cv,x=c.getContext('2d'),e=m.twinOf?m.twinOf.a:m.a,W=c.width,H=c.height;x.clearRect(0,0,W,H);if(!e.trim)return;
    const f=fitBox(e.trim,W,H,false),img=e.trim.cv;sil.width=img.width;sil.height=img.height;sx.clearRect(0,0,sil.width,sil.height);
    sx.globalCompositeOperation='source-over';sx.drawImage(img,0,0);sx.globalCompositeOperation='source-in';sx.fillStyle='#fff';sx.fillRect(0,0,sil.width,sil.height);sx.globalCompositeOperation='source-over';
    x.save();x.beginPath();x.arc(W/2,H/2,W*0.45,0,Math.PI*2);x.clip();   // Prägung bleibt sauber innerhalb der Münze
    const k=0.78,w=f.w*k,h=f.h*k,cx=f.x+f.w/2+m.sd*W*0.08,cy=H*0.5;x.imageSmoothingEnabled=!e.px;x.globalAlpha=.13;x.drawImage(sil,cx-w/2,cy-h/2,w,h);x.restore();}
  // Münzwurf: jede Münze dreht sich heraus, schlägt am Kreis an (Ruck + Lichtring), optional Funken und Kamera-Punch.
  // Mehrere Münzen kommen als Kette, jede etwas schneller als die vorige.
  function coinsOut(n,delay,only){TM.ev('Münzen');const ms=(only||n.members||[]).filter(m=>m.el);let t=delay;
    ms.forEach((m,k)=>{coinDraw(m);m.el.classList.remove('out');m.el.classList.add('on');m.shown=true;
      const dur=Math.max(430,760-k*110);m.el.style.setProperty('--cd',dur+'ms');
      setTimeout(()=>{void m.el.offsetWidth;m.el.classList.add('out');zs('coin',k);setTimeout(()=>coinHit(n,m),dur*0.7);},t);t+=Math.max(260,520-k*90);});
    return t;}
  function coinHit(n,m){if(!n.el)return;zs('coinHit');n.el.classList.remove('thud');void n.el.offsetWidth;n.el.classList.add('thud');
    if(S.fxSpark!==false){const cx=n.x+(m.x-n.x)*0.55,cy=n.y+(m.y-n.y)*0.55;for(let i=0;i<9;i++){const sp=document.createElement('div');sp.className='zr-spark';
      const a=Math.random()*Math.PI*2,d=40+Math.random()*70;Object.assign(sp.style,{left:cx+'px',top:cy+'px'});sp.style.setProperty('--sx',Math.cos(a)*d+'px');sp.style.setProperty('--sy',Math.sin(a)*d+'px');
      world.appendChild(sp);setTimeout(()=>sp.remove(),700);}}
    if(S.fxPunch){T.layer.classList.remove('zr-punch');void T.layer.offsetWidth;T.layer.classList.add('zr-punch');}}
  function coinsIn(n){(n.members||[]).forEach(m=>{m.el.classList.remove('out','on');m.shown=false;});}
  function nodeDraw(n,block,black,alpha){const c=n.cv,x=c.getContext('2d'),e=n.a,W=c.width,H=c.height;x.clearRect(0,0,W,H);if(!e.trim)return;
    const f=fitBox(e.trim,W,H,e.animated,ADJ(e));let img=(e.atRest&&e.restTrim||e.trim).cv;
    x.save();x.globalAlpha=alpha==null?1:alpha;
    if(black){sil.width=img.width;sil.height=img.height;sx.clearRect(0,0,sil.width,sil.height);sx.globalCompositeOperation='source-over';sx.drawImage(img,0,0);
      sx.globalCompositeOperation='source-in';sx.fillStyle='#0b0b0d';sx.fillRect(0,0,sil.width,sil.height);sx.globalCompositeOperation='source-over';img=sil;}
    if(block>1.01){const w=Math.max(1,Math.round(f.w/block)),h=Math.max(1,Math.round(f.h/block));off.width=w;off.height=h;ox.imageSmoothingEnabled=true;ox.clearRect(0,0,w,h);ox.drawImage(img,0,0,w,h);
      x.imageSmoothingEnabled=false;x.drawImage(off,0,0,w,h,f.x,f.y,f.w,f.h);}
    else{x.imageSmoothingEnabled=!e.px;x.drawImage(img,f.x,f.y,f.w,f.h);}
    x.restore();}
  const camAnchor=()=>({cx:T.stage.clientWidth*(T.fmt==='shorts'?0.5:0.27),cy:T.stage.clientHeight*(T.fmt==='shorts'?0.5:0.5)});
  function camApply(){const c=TR.cam,an=camAnchor();world.style.transform=`translate(${an.cx-c.x*c.s}px,${an.cy-c.y*c.s}px) scale(${c.s})`;}
  function camFor(n){const W=T.stage.clientWidth,H=T.stage.clientHeight,frac=T.fmt==='shorts'?(n.main?0.5:n.form?0.4:0.44):(n.main?0.32:n.form?0.25:0.27);
    return{x:n.x,y:n.y+n.size*0.06,s:Math.min(W,H*1.2)*frac/n.size};}
  function camAll(list,maxS){const W=T.stage.clientWidth,H=T.stage.clientHeight;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
    list.forEach(n=>{const hw=(n.w||n.size)*.6;x0=Math.min(x0,n.x-hw);x1=Math.max(x1,n.x+hw);y0=Math.min(y0,n.y-n.size*.6);y1=Math.max(y1,n.y+n.size*.85);});
    const sh=T.fmt==='shorts',aw=W*(sh?.84:.46),ah=H*(sh?.52:.86),s=Math.min(aw/(x1-x0),ah/(y1-y0),maxS||1e9);
    const an=camAnchor(),midY=sh?H*0.555:H*0.5;return{x:(x0+x1)/2,y:(y0+y1)/2-(midY-an.cy)/s,s};}
  function camFly(to,ms,dip){TM.set('Kamera',1);TM.target=to;const a=Object.assign({},TR.cam);return tween(ms,k=>{const e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
    const ls=Math.log(a.s)+(Math.log(to.s)-Math.log(a.s))*e;TR.cam={x:a.x+(to.x-a.x)*e,y:a.y+(to.y-a.y)*e,s:Math.exp(ls)*(1-(dip||0)*Math.sin(Math.PI*k))};camApply();}).then(()=>{TM.set('Kamera',0);if(TM.target===to)TM.target=null;});}
  function grow(ln,len,ms){if(!ln)return HBW.sleep(0);
    if(ln.classList.contains('jp')){ln.style.opacity=1;const x1=+ln.getAttribute('x1'),y1=+ln.getAttribute('y1'),x2=+ln.dataset.x2,y2=+ln.dataset.y2;
      return tween(ms,k=>{const e=ease(k);ln.setAttribute('x2',x1+(x2-x1)*e);ln.setAttribute('y2',y1+(y2-y1)*e);});}ln.style.opacity=1;ln.style.transition=`stroke-dashoffset ${ms}ms cubic-bezier(.4,0,.2,1)`;void ln.getBoundingClientRect();ln.style.strokeDashoffset=0;return HBW.sleep(ms);}
  function treeIdle(){ttl.classList.remove('away');cloudReset();const L=treeList();if(!TR||!L.length)return;const n0=TR.byK[L[0].k];
    TR.nodes.forEach(n=>{n.el.classList.remove('on','sil','hbw-pop','out');n.lab.classList.remove('on');n.shown=false;if(n.a.el)n.a.el.classList.remove('on');});TR.act=null;
    world.querySelectorAll('.ln').forEach(l=>{l.style.transition='none';if(l.classList.contains('jp')){l.setAttribute('x2',l.getAttribute('x1'));l.setAttribute('y2',l.getAttribute('y1'));}else l.style.strokeDashoffset=l.style.strokeDasharray;l.style.opacity=0;});
    TR.cam=camFor(n0);camApply();
    if(S.intro){T.layer.classList.add('intro');size();view={e:ART,block:1,alpha:1,black:true};redraw();}
    else{T.layer.classList.remove('intro');n0.el.classList.add('on','sil');coinsIn(n0);nodeDraw(n0,1,true);}}
  async function treeRun(i){
    const L=treeList(),a=L[i];
    if(a.coinStep){const n=TR.byK[a.lead.k];if(!n)return;comEl.style.visibility='hidden';   // weitere Münzen am schon aufgedeckten Kreis
      const camN={x:(n.span.x0+n.span.x1)/2,y:n.y,size:Math.max(n.size,(n.span.x1-n.span.x0)*0.78),main:n.main};
      zs('cam',.7);await camFly(camFor(camN),700,0.08);const coins=a.coins.map(m=>TR.byK[m.k]).filter(Boolean);
      await HBW.sleep(coinsOut(n,0,coins)+500);return;}
    if(a.fgrp&&a.fgrp.length>1)return treeRunGroup(a);
    const n=TR.byK[a.k];if(!n)return;
    const com=(S.com[a.k]||'').trim();comEl.textContent=com;comEl.style.visibility=com?'visible':'hidden';if(com)pop(comEl);
    if(i===0&&S.intro){await tween(450,k=>{view.alpha=1-k;redraw();});view.e=null;redraw();T.layer.classList.remove('intro');}   // Artwork weg, Baum beginnt
    const tgt=n;
    const camN=n.members?{x:(n.span.x0+n.span.x1)/2,y:n.y,size:Math.max(n.size,(n.span.x1-n.span.x0)*0.78),main:n.main}:n;
    const fly=camFly(camFor(camN),1150,n.main?0.16:n.form?0.22:0.3);if(i>0||S.intro)zs('cam',1.15);
    // Linie wachsen lassen (bei fehlender Hauptedition zuerst den Stamm bis zum Knotenpunkt)
    const j=TR.junc[n.gen];if(!n.main&&j.ln&&!j.grown){j.grown=true;await grow(j.ln,j.len,450);}
    if(n.form){zs('form');if(n.ln){n.ln.style.transition='opacity .45s ease';n.ln.style.opacity=1;}await HBW.sleep(450);}
    else{if(n.ln)zs('line',.6);await grow(n.ln,n.len,600);}
    n.el.classList.remove('sil');n.el.classList.add('on');n.el.classList.remove('hbw-pop');void n.el.offsetWidth;n.el.classList.add('hbw-pop');n.shown=true;n.lab.classList.add('on');
    // Gleiches Sprite in weiteren Editionen: Münzen gleiten hinter dem Kreis hervor, sobald das Sprite steht
    if(a.grpShow)coinsOut(n,(+S.dur||0.9)*1000*0.7+120,a.grpShow.slice(1).map(m=>TR.byK[m.k]).filter(Boolean));
    TM.ev('Schritt: '+(a.isForm?a.formLabel:a.name));TM.set('Verpixeln',1);
    const D=(+S.dur||0.9)*1000,maxB=40,fp=a.animated&&a.el?aniFresh(a):null;   // Animation schon während des Verpixelns bereitmachen
    zs('pixel',D*0.7/1000);if(!n.form)zs('reveal',a.gen,D*0.62/1000);cry(a,D*0.66/1000);
    if(i===0&&!S.intro){await tween(D*0.7,k=>nodeDraw(tgt,maxB-(maxB-1)*ease(k),false,1));}   // aus der Silhouette heraus
    else await tween(D*0.7,k=>nodeDraw(tgt,maxB-(maxB-1)*ease(k),false,Math.min(1,k*2.5)));
    TM.set('Verpixeln',0);treeFreeze();
    // Übergabe direkt am Ende des Verpixelns – nicht erst warten, bis die Kamera steht
    if(a.animated&&a.el){await fp;await nextFrame();a.el.classList.add('on');TM.ev('Anim an: '+a.name);if(a.once)a.atRest=false;TR.act=tgt;await nextFrame();await nextFrame();tgt.cv.getContext('2d').clearRect(0,0,tgt.cv.width,tgt.cv.height);   // erst Animation sichtbar, dann Standbild weg
      if(a.once){clearTimeout(a._ot);a._ot=setTimeout(()=>{a.atRest=true;nodeDraw(tgt,1,false);},a.onceMs+400);}}
    await fly;
  }
  // Mehrere Formen derselben Station zweigen gleichzeitig ab (z. B. Deoxys Angriffs- + Verteidigungsform in Feuerrot/Blattgrün)
  async function treeRunGroup(a){
    const ns=a.fgrp.map(f=>TR.byK[f.k]).filter(Boolean);if(!ns.length)return;comEl.style.visibility='hidden';
    const par=ns[0].par,box=ns.concat(par&&par.size?[par]:[]);
    const fly=camFly(camAll(box),1150,0.18);zs('cam',1.15);
    const j=TR.junc[ns[0].gen];if(par&&!par.size&&j&&j.ln&&!j.grown){j.grown=true;await grow(j.ln,j.len,450);}
    zs('form');ns.forEach(n=>{if(n.ln){n.ln.style.transition='opacity .45s ease';n.ln.style.opacity=1;}});await HBW.sleep(450);
    ns.forEach(n=>{n.el.classList.remove('sil','hbw-pop');n.el.classList.add('on');void n.el.offsetWidth;n.el.classList.add('hbw-pop');n.shown=true;n.lab.classList.add('on');});
    TM.ev('Formen: '+a.fgrp.map(f=>f.formLabel).join(' + '));TM.set('Verpixeln',1);
    const D=(+S.dur||0.9)*1000,maxB=40,fps=ns.map(n=>n.a.animated&&n.a.el?aniFresh(n.a):null);
    zs('pixel',D*0.7/1000);cry(a,D*0.66/1000);
    await tween(D*0.7,k=>ns.forEach(n=>nodeDraw(n,maxB-(maxB-1)*ease(k),false,Math.min(1,k*2.5))));
    TM.set('Verpixeln',0);treeFreeze();
    for(let k=0;k<ns.length;k++){const n=ns[k],e=n.a;if(!(e.animated&&e.el))continue;await fps[k];}
    await nextFrame();ns.forEach(n=>{const e=n.a;if(e.animated&&e.el){e.el.classList.add('on');if(e.once)e.atRest=false;}});await nextFrame();await nextFrame();
    ns.forEach(n=>{const e=n.a;if(!(e.animated&&e.el))return;n.cv.getContext('2d').clearRect(0,0,n.cv.width,n.cv.height);
      if(e.once){clearTimeout(e._ot);e._ot=setTimeout(()=>{e.atRest=true;nodeDraw(n,1,false);},e.onceMs+400);}});
    await fly;}
  /* ===================== PIXELWOLKE (eigener Modus auf Basis der Verzweigung) =====================
     Station: Wolke fliegt an → Pokémon formt sich → Animation → Prägung wird gestanzt → beim nächsten Schritt zerfällt es wieder zur Wolke.
     Es läuft also immer nur EINE Animation. Ende: Rauszoom, erstes Sprite kehrt zurück, Baum fällt zusammen, erstes + letztes bleiben. */
  const PG=28;                                    // Wolken-Raster (Zellen über den Kreis)
  let pc=null,pcx=null;
  function pInit(){const host=world.parentNode;if(!pc){pc=document.createElement('canvas');pc.className='zr-pc';host.appendChild(pc);pcx=pc.getContext('2d');}
    const d=Math.min(2,devicePixelRatio||1),W=host.clientWidth,H=host.clientHeight;if(pc.width!==Math.round(W*d)||pc.height!==Math.round(H*d)){pc.width=Math.round(W*d);pc.height=Math.round(H*d);}
    pcx.setTransform(d,0,0,d,0,0);return{W,H};}
  function pClear(){if(pc){pcx.setTransform(1,0,0,1,0,0);pcx.clearRect(0,0,pc.width,pc.height);}}
  const SC=document.createElement('canvas');
  async function sampPrep(n){const e=n&&n.a;if(!e||!e.wiki||e.sampTrim!==undefined)return;e.sampTrim=null;
    try{const im=await HBW.loadImg(stUrl(e,e.isForm?e.fid:S.id,S.shiny&&!e.shinyMiss,false));e.sampTrim=HBW.trim(im);}catch(err){}}
  const srcTrim=e=>e.atRest&&e.restTrim||e.trim;
  // Farben eines Archiv-Sprites (für Bilder, die nicht ausgelesen werden dürfen – PokéWiki)
  function palette(e){if(e._pal)return e._pal;const pal=[];
    try{const t=e.sampTrim;if(t){SC.width=SC.height=24;const x=SC.getContext('2d',{willReadFrequently:true});x.clearRect(0,0,24,24);x.drawImage(t.cv,0,0,24,24);
      const d=x.getImageData(0,0,24,24).data;for(let i=0;i<d.length;i+=4)if(d[i+3]>150)pal.push([d[i],d[i+1],d[i+2]]);}}catch(err){}
    if(!pal.length)pal.push((genCol(e).match(/\w\w/g)||['88','88','88']).map(h=>parseInt(h,16)));return e._pal=pal;}
  function sample(n){const e=n.a,out=[],cs=n.size/PG,GW=Math.round(PG*(n.w||n.size)/n.size),nw=n.w||n.size;let f={x:GW*.2,y:PG*.15,w:GW*.6,h:PG*.7};
    try{if(!e.trim)throw 0;SC.width=GW;SC.height=PG;const x=SC.getContext('2d',{willReadFrequently:true});x.clearRect(0,0,GW,PG);
      f=fitBox(e.trim,GW,PG,e.animated,ADJ(e));const img=(e.atRest&&e.restTrim||e.trim).cv;x.imageSmoothingEnabled=true;x.drawImage(img,f.x,f.y,f.w,f.h);
      const d=x.getImageData(0,0,GW,PG).data;   // wirft bei Bildern ohne Freigabe (PokéWiki)
      for(let j=0;j<PG;j++)for(let i=0;i<GW;i++){const p=(j*GW+i)*4;if(d[p+3]<110)continue;out.push({x:n.x-nw/2+(i+.5)*cs,y:n.y-n.size/2+(j+.5)*cs,c:[d[p],d[p+1],d[p+2]],s:cs});}}
    catch(err){}
    if(out.length<12){   // Form unbekannt → weiche Wolke im Bildbereich, Farben vom Archiv-Sprite (keine falsche Pose!)
      const pal=palette(e),cx=f.x+f.w/2,cy=f.y+f.h/2,rx=f.w*.42,ry=f.h*.42;
      for(let j=0;j<PG;j++)for(let i=0;i<GW;i++){const dx=(i+.5-cx)/rx,dy=(j+.5-cy)/ry,r=dx*dx+dy*dy;if(r>1||Math.random()<r*.55)continue;
        out.push({x:n.x-nw/2+(i+.5)*cs,y:n.y-n.size/2+(j+.5)*cs,c:pal[Math.random()*pal.length|0],s:cs,soft:1});}}
    return out;}
  function scatter(dst,n){return dst.map(t=>({x:t.x+(Math.random()-.5)*n.size*1.8,y:t.y+(Math.random()-.2)*n.size*1.5,c:t.c,s:t.s*.5}));}
  // Flug: jede Ziel-Zelle bekommt ein Teilchen aus der Quelle; übrige Quell-Teilchen verglühen unterwegs.
  // Mehrere Wolken (z. B. Aufteilung in Mega X + Mega Y) werden in EINEM Durchgang gezeichnet – sonst wischt eine die andere weg.
  function cloudFlyN(list,ms){
    const P=[];
    list.forEach(({src,dst,fadeIn=false,fadeOut=false,spread=.4})=>{if(!src.length||!dst.length)return;
      const perm=src.slice().sort(()=>Math.random()-.5);
      const mk=(s,t,keep)=>{const dx=t.x-s.x,dy=t.y-s.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,b=(Math.random()-.5)*L*spread+L*.1;
        return{x0:s.x,y0:s.y,x1:t.x,y1:t.y,cx:(s.x+t.x)/2+nx*b,cy:(s.y+t.y)/2+ny*b-L*.06,c0:s.c,c1:t.c,s0:s.s,s1:t.s,d:Math.random()*.3,keep,fi:fadeIn,fo:fadeOut};};
      dst.forEach((t,j)=>P.push(mk(perm[j%perm.length],t,1)));
      perm.slice(dst.length).forEach(s=>P.push(mk(s,dst[Math.random()*dst.length|0],0)));});
    if(!P.length)return HBW.sleep(ms);
    TM.set('Wolke',1);
    return tween(ms,k=>{const{W,H}=pInit(),c=TR.cam,an=camAnchor();pcx.clearRect(0,0,W,H);
      for(const p of P){const kk=Math.min(1,Math.max(0,(k-p.d)/.7)),e=ease(kk),u=1-e;
        const wx=u*u*p.x0+2*u*e*p.cx+e*e*p.x1,wy=u*u*p.y0+2*u*e*p.cy+e*e*p.y1;
        const sx=an.cx+(wx-c.x)*c.s,sy=an.cy+(wy-c.y)*c.s;if(sx<-40||sy<-40||sx>W+40||sy>H+40)continue;
        const sz=Math.max(1.5,(p.s0+(p.s1-p.s0)*e)*c.s*(1+.55*Math.sin(Math.PI*kk)));
        let a=p.keep?1:1-kk;if(p.fi)a*=Math.min(1,k*3.5);if(p.fo)a*=1-Math.max(0,(kk-.75)/.25);if(a<=.02)continue;
        const r=p.c0[0]+(p.c1[0]-p.c0[0])*e|0,g=p.c0[1]+(p.c1[1]-p.c0[1])*e|0,b=p.c0[2]+(p.c1[2]-p.c0[2])*e|0;
        pcx.globalAlpha=a;pcx.fillStyle=`rgb(${r},${g},${b})`;pcx.fillRect(sx-sz/2,sy-sz/2,sz,sz);}
      pcx.globalAlpha=1;}).then(()=>TM.set('Wolke',0));}
  const cloudFly=(src,dst,ms,o={})=>cloudFlyN([Object.assign({src,dst},o)],ms);
  // Prägung: eingedrückte Silhouette PLUS innere Linien (Kanten & dunkle Konturen des Standbilds) – wie ein feiner Stempel
  const EC=document.createElement('canvas'),LC=document.createElement('canvas'),TC=document.createElement('canvas');
  function tintC(src,col){TC.width=src.width;TC.height=src.height;const t=TC.getContext('2d');t.clearRect(0,0,TC.width,TC.height);t.globalCompositeOperation='source-over';
    t.drawImage(src,0,0);t.globalCompositeOperation='source-in';t.fillStyle=col;t.fillRect(0,0,TC.width,TC.height);t.globalCompositeOperation='source-over';return TC;}
  function embLines(src,w,h,px){EC.width=w;EC.height=h;const ex=EC.getContext('2d',{willReadFrequently:true});ex.clearRect(0,0,w,h);ex.imageSmoothingEnabled=!px;ex.drawImage(src,0,0,w,h);
    const d=ex.getImageData(0,0,w,h).data,N=w*h,Lm=new Float32Array(N),A=new Float32Array(N);
    for(let i=0;i<N;i++){const a=d[i*4+3]/255;A[i]=a;Lm[i]=a>0.05?(0.3*d[i*4]+0.59*d[i*4+1]+0.11*d[i*4+2])/255:1;}
    LC.width=w;LC.height=h;const lx=LC.getContext('2d'),out=lx.createImageData(w,h),o=out.data;
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(A[i]<0.3)continue;
      const gx=-Lm[i-w-1]-2*Lm[i-1]-Lm[i+w-1]+Lm[i-w+1]+2*Lm[i+1]+Lm[i+w+1],gy=-Lm[i-w-1]-2*Lm[i-w]-Lm[i-w+1]+Lm[i+w-1]+2*Lm[i+w]+Lm[i+w+1];
      const edge=Math.min(1,Math.max(0,(Math.hypot(gx,gy)-(px?0.9:0.35))*(px?0.8:1.4))),dark=Math.min(1,Math.max(0,(0.3-Lm[i])/0.18));   // Pixel-Sprites: nur kräftige Kanten, sonst zeichnet das Raster mit
      const v=Math.max(edge,dark*0.9)*A[i];if(v<0.08)continue;o[i*4]=o[i*4+1]=o[i*4+2]=255;o[i*4+3]=v*255;}
    lx.putImageData(out,0,0);return LC;}
  function embDraw(n){const c=n.emb;if(!c)return;const x=c.getContext('2d'),e=n.a,W=c.width,H=c.height;x.clearRect(0,0,W,H);if(!e.trim)return;
    const f=fitBox(e.trim,W,H,e.animated,ADJ(e)),img=(e.atRest&&e.restTrim||e.trim).cv;
    x.save();x.beginPath();x.ellipse(W/2,H/2,W*.47,H*.47,0,0,Math.PI*2);x.clip();x.imageSmoothingEnabled=!e.px;
    const o=Math.max(2,H*.007);
    x.globalAlpha=.42;x.drawImage(tint('#000'),f.x-o,f.y-o,f.w,f.h);       // Rand: Schatten oben links (eingedrückt)
    x.globalAlpha=.2;x.drawImage(tint('#fff'),f.x+o,f.y+o,f.w,f.h);        // Rand: Lichtkante unten rechts
    x.globalAlpha=.3;x.drawImage(tint('#15161b'),f.x,f.y,f.w,f.h);         // Vertiefung
    let ln=null;try{ln=embLines(srcTrim(e).cv,Math.max(8,Math.round(f.w)),Math.max(8,Math.round(f.h)),e.px);}catch(err){}
    if(ln){const lo=o*.7;x.imageSmoothingEnabled=true;
      x.globalAlpha=.85;x.drawImage(tintC(ln,'#050507'),f.x-lo,f.y-lo,f.w,f.h);   // eingravierte Linien
      x.globalAlpha=.28;x.drawImage(tintC(ln,'#ffffff'),f.x+lo,f.y+lo,f.w,f.h);}  // Lichtkante der Linien
    x.restore();
    function tint(col){sil.width=img.width;sil.height=img.height;sx.clearRect(0,0,sil.width,sil.height);sx.globalCompositeOperation='source-over';sx.drawImage(img,0,0);
      sx.globalCompositeOperation='source-in';sx.fillStyle=col;sx.fillRect(0,0,sil.width,sil.height);sx.globalCompositeOperation='source-over';return sil;}}
  function dissolve(n){if(!n)return;clearTimeout(n.a._ot);n.cv.getContext('2d').clearRect(0,0,n.cv.width,n.cv.height);if(n.a.el)n.a.el.classList.remove('on');n.el.classList.add('emb');if(n.el.classList.contains('pressed'))n.el.classList.add('stamped');}
  async function stamp(n){embDraw(n);zs('stamp');n.el.classList.remove('press','thud');void n.el.offsetWidth;n.el.classList.add('press','thud','pressed');TM.ev('Prägung: '+n.a.name);await HBW.sleep(480);n.el.classList.remove('press');}
  const holdMs=a=>a.once&&a.animated?(a.onceMs||1500)+150:(S.cHold??1)*1000;
  async function landReveal(n,a,D,quiet){   // Wolke liegt als Raster im Kreis → zum scharfen Sprite verfeinern, dann Animation übernehmen
    const fp=a.animated&&a.el?aniFresh(a):null,B=420/PG;
    if(!quiet){zs(n.form?'form':'reveal',a.gen);cry(a,.05);}
    if(pc){pc.style.transition='opacity .28s ease';pc.style.opacity=0;setTimeout(()=>{pClear();pc.style.transition='none';pc.style.opacity=1;},300);}
    await tween(D*.6,k=>nodeDraw(n,B-(B-1)*ease(k),false,1));   // sofort voll deckend – nur die Wolke darüber blendet aus (kein Abdunkeln)
    if(a.animated&&a.el){await fp;await nextFrame();a.el.classList.add('on');if(a.once)a.atRest=false;TR.act=n;await nextFrame();await nextFrame();n.cv.getContext('2d').clearRect(0,0,n.cv.width,n.cv.height);
      if(a.once){clearTimeout(a._ot);a._ot=setTimeout(()=>{a.atRest=true;nodeDraw(n,1,false);},a.onceMs+400);}}}
  async function cloudRun(i){
    const L=treeList(),a=L[i];
    if(a.coinStep){if(TR.carrier)TR.carrier.el.classList.remove('split');return treeRun(i);}   // Münzen wie in der Verzweigung; Hülle färbt sich wieder ein
    const ns=a.fgrp&&a.fgrp.length>1?a.fgrp.map(f=>TR.byK[f.k]).filter(Boolean):[TR.byK[a.k]].filter(Boolean);if(!ns.length)return;
    const com=(S.com[a.k]||'').trim();comEl.textContent=com;comEl.style.visibility=com?'visible':'hidden';if(com)pop(comEl);
    if(i===0&&S.intro){await tween(450,k=>{view.alpha=1-k;redraw();});view.e=null;redraw();T.layer.classList.remove('intro');}
    const D=(+S.dur||0.9)*1000,car=TR.carrier;
    await Promise.all(ns.concat(car?[car]:[],TR.extra||[]).map(sampPrep));
    if(a.isForm&&car)return cloudForm(ns,car,D,i);
    const n=ns[0];TM.ev('Wolke → '+(a.isForm?a.formLabel:a.name));
    const camN=n.members?{x:(n.span.x0+n.span.x1)/2,y:n.y,size:Math.max(n.size,(n.span.x1-n.span.x0)*.78),main:n.main}:n;
    const fly=camFly(camFor(camN),1150,car?.12:0);zs('cloud',1.15);
    (async()=>{const j=TR.junc[n.gen];if(!n.main&&j&&j.ln&&!j.grown){j.grown=true;await grow(j.ln,j.len,450);}
      if(n.form){if(n.ln){n.ln.style.transition='opacity .45s ease';n.ln.style.opacity=1;}}else if(n.ln)await grow(n.ln,n.len,700);})();
    n.el.classList.remove('sil','emb','stamped','pressed');n.el.classList.add('on');n.el.classList.remove('hbw-pop');void n.el.offsetWidth;n.el.classList.add('hbw-pop');n.shown=true;n.lab.classList.add('on');
    const dst=sample(n);let src;
    if(car&&car!==n){src=sample(car);(TR.extra||[]).forEach(x=>{src=src.concat(sample(x));dissolve(x);});TR.extra=[];car.el.classList.remove('split');dissolve(car);}
    else{src=scatter(dst,n);}
    n.cv.getContext('2d').clearRect(0,0,n.cv.width,n.cv.height);
    await cloudFly(src,dst,1150,{fadeIn:!car});await fly;
    if(a.grpShow)coinsOut(n,D*.6+120,a.grpShow.slice(1).map(m=>TR.byK[m.k]).filter(Boolean));
    await landReveal(n,a,D);TR.carrier=n;
    await HBW.sleep(holdMs(a));await stamp(n);}
  // Formen: das Pokémon der Station teilt sich in Wolken und bleibt als blasse Hülle zurück; die Formen bleiben stehen.
  // Bei den Münzen (oder gleich danach, wenn keine kommen) färbt sich die Hülle wieder ein. Beim nächsten Schritt zerfallen alle gemeinsam.
  async function cloudForm(ns,car,D,i){
    const fly=camFly(ns.length>1?camAll(ns):camFor(ns[0]),1150,.22);zs('cloud',1.15);zs('form');
    ns.forEach(n=>{if(n.ln){n.ln.style.transition='opacity .45s ease';n.ln.style.opacity=1;}
      n.el.classList.remove('sil','emb','stamped','pressed');n.el.classList.add('on','hbw-pop');n.shown=true;n.lab.classList.add('on');n.cv.getContext('2d').clearRect(0,0,n.cv.width,n.cv.height);});
    const all=sample(car),parts=ns.map((n,k)=>all.filter((p,j)=>j%ns.length===k));
    car.el.classList.add('split');
    await cloudFlyN(ns.map((n,k)=>({src:parts[k].length?parts[k]:all,dst:sample(n)})),1150);await fly;
    for(const n of ns)landReveal(n,n.a,D);await HBW.sleep(D*.6+60);
    TR.extra=(TR.extra||[]).concat(ns);
    await HBW.sleep(Math.max(...ns.map(n=>holdMs(n.a))));
    await Promise.all(ns.map(n=>stamp(n)));
  }
  // Generationen-Modus: alle Kreise der vorigen Generation zerfallen gemeinsam, die Wolke teilt sich auf alle Stationen + Formen dieser Generation.
  // Formen bleiben gestrichelte Abzweigungen, Münzen drehen sich nach der Landung hinter ihrem Kreis heraus.
  async function cloudGen(g,i){
    const items=g.items,ns=[],coinJobs=[];
    items.forEach(x=>{
      if(x.coinStep){const n=TR.byK[x.lead.k];if(n)coinJobs.push([n,x.coins.map(m=>TR.byK[m.k]).filter(Boolean)]);return;}
      (x.fgrp||[x]).forEach(f=>{const n=TR.byK[f.k];if(n)ns.push(n);});
      if(x.grpShow){const n=TR.byK[x.k];if(n)coinJobs.push([n,x.grpShow.slice(1).map(m=>TR.byK[m.k]).filter(Boolean)]);}});
    if(!ns.length&&!coinJobs.length)return;
    const main=ns.find(n=>n.main)||ns.find(n=>!n.form)||ns[0]||coinJobs[0][0];
    const com=(S.com[main.a.k]||'').trim();comEl.textContent=com;comEl.style.visibility=com?'visible':'hidden';if(com)pop(comEl);
    if(i===0&&S.intro){await tween(450,k=>{view.alpha=1-k;redraw();});view.e=null;redraw();T.layer.classList.remove('intro');}
    const D=(+S.dur||0.9)*1000,prev=(TR.gprev||[]).filter(n=>!ns.includes(n));
    await Promise.all(ns.concat(prev).map(sampPrep));
    TM.ev('Generation '+g.gen+': '+ns.map(n=>n.a.isForm?n.a.formLabel:n.a.name).join(' + '));
    const box=ns.concat(...coinJobs.map(c=>[c[0]].concat(c[1])));
    const fly=camFly(camAll(box,camFor({size:370,main:true,x:0,y:0}).s),1150,prev.length?.12:0);zs('cloud',1.15);if(ns.some(n=>n.form))zs('form');   // Zoom nie größer als bei einer einzelnen Hauptedition
    (async()=>{const j=TR.junc[g.gen];if(!ns.some(n=>n.main)&&j&&j.ln&&!j.grown){j.grown=true;await grow(j.ln,j.len,450);}
      ns.forEach(n=>{if(!n.ln)return;if(n.form){n.ln.style.transition='opacity .45s ease';n.ln.style.opacity=1;}else grow(n.ln,n.len,700);});})();
    ns.forEach(n=>{n.el.classList.remove('sil','emb','stamped','pressed','hbw-pop');n.el.classList.add('on');void n.el.offsetWidth;n.el.classList.add('hbw-pop');n.shown=true;n.lab.classList.add('on');
      n.cv.getContext('2d').clearRect(0,0,n.cv.width,n.cv.height);});
    const dst=ns.map(sample);
    if(prev.length){   // Wolke der vorigen Generation: gemischt und nach Zielgröße aufgeteilt
      const all=[].concat(...prev.map(sample)).sort(()=>Math.random()-.5);prev.forEach(dissolve);
      const tot=dst.reduce((s,d)=>s+d.length,0)||1;let o=0;
      await cloudFlyN(ns.map((n,k)=>{const c=Math.max(1,Math.round(all.length*dst[k].length/tot)),part=all.slice(o,o+c);o+=c;return{src:part.length?part:all,dst:dst[k]};}),1150);}
    else await cloudFlyN(ns.map((n,k)=>({src:scatter(dst[k],n),dst:dst[k],fadeIn:true})),1150);
    await fly;
    coinJobs.forEach(([n,cs],k)=>coinsOut(n,D*.6+120+k*250,cs));
    await Promise.all(ns.map((n,k)=>landReveal(n,n.a,D,k>0)));
    TR.gprev=ns;const st=ns.filter(n=>!n.form);TR.carrier=st.length?st.reduce((p,q)=>q.a.tl>p.a.tl?q:p):main;TR.extra=[];   // fürs Finale: neueste Station der Generation (z. B. Champions statt Karmesin)
    const cw=coinJobs.length?coinJobs.reduce((t,c)=>t+c[1].reduce((u,m,k)=>u+Math.max(260,520-k*90),0),0)+250*(coinJobs.length-1):0;
    await HBW.sleep(Math.max(Math.max(0,cw-D*.6),...ns.map(n=>holdMs(n.a))));
    if(ns.length){zs('stamp');await Promise.all(ns.map(n=>{embDraw(n);n.el.classList.remove('press','thud');void n.el.offsetWidth;n.el.classList.add('press','thud','pressed');
      return HBW.sleep(480).then(()=>n.el.classList.remove('press'));}));}
  }
  // Finale: erstes Sprite wird schon VOR dem Rauszoom (außerhalb des Bildes) zurückgesetzt → Rauszoom → Mitte fällt weg,
  // gestrichelte Linie zwischen erstem (unten) und letztem (oben) → beide rücken zusammen, Anordnung wie im Baum
  // Gesamtbild fürs Finale: Überschrift ist schon weg → fast die ganze Höhe nutzen
  function camFit(list){const W=T.stage.clientWidth,H=T.stage.clientHeight;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
    list.forEach(n=>{x0=Math.min(x0,n.x-n.size*.55);x1=Math.max(x1,n.x+n.size*.55);y0=Math.min(y0,n.y-n.size*.55);y1=Math.max(y1,n.y+n.size*.75);});
    const s=Math.min(W*.92/(x1-x0),H*.88/(y1-y0)),an=camAnchor();return{x:(x0+x1)/2-(W/2-an.cx)/s*(T.fmt==='shorts'?0:1)*0,y:(y0+y1)/2,s};}
  function scrPos(n){const c=TR.cam,an=camAnchor();return{x:an.cx+(n.x-c.x)*c.s,y:an.cy+(n.y-c.y)*c.s,sz:n.size*c.s};}
  async function cloudEnd(){
    comEl.style.visibility='hidden';ttl.classList.add('away');
    const L=treeList().filter(x=>!x.coinStep&&!x.isForm),first=L.length&&TR.byK[L[0].k],last=TR.carrier||first;if(!first)return;
    if(first!==last){const{W,H}=pInit(),p=scrPos(first),vis=p.x+p.sz/2>0&&p.x-p.sz/2<W&&p.y+p.sz/2>0&&p.y-p.sz/2<H;
      first.el.classList.remove('emb','thud','stamped','pressed');
      if(vis)tween(400,k=>nodeDraw(first,1,false,k));else nodeDraw(first,1,false,1);
      if(first.a.animated&&first.a.el){aniFresh(first.a).then(async()=>{first.a.el.classList.add('on');await nextFrame();await nextFrame();first.cv.getContext('2d').clearRect(0,0,first.cv.width,first.cv.height);});}}
    await HBW.sleep(600);
    const sh=TR.nodes.filter(n=>n.shown);zs('overview',1.4);await camFly(camFit(sh),1400,0);await HBW.sleep(250);
    // Mitte fällt weg, gleichzeitig entsteht die gestrichelte Linie
    const fall=TR.nodes.filter(n=>n.shown&&n!==first&&n!==last);zs('collapse',1.2);
    world.querySelectorAll('.ln').forEach(l=>{l.style.transition='opacity .5s ease';l.style.opacity=0;});
    fall.sort((p,q)=>q.y-p.y).forEach((n,k)=>{const el=n.el,dl=k*35;el.classList.remove('thud','hbw-pop','press');
      el.style.transition=`transform .9s cubic-bezier(.55,0,.9,.5) ${dl}ms, opacity .8s ease ${dl+100}ms`;
      el.style.transform=`translate(${(Math.random()-.5)*n.size*.8}px,${n.size*2.6}px) rotate(${(Math.random()-.5)*80}deg) scale(.35)`;el.style.opacity=0;
      if(n.lab){n.lab.style.transition='opacity .35s';n.lab.classList.remove('on');}});
    [first,last].forEach(n=>{if(n.lab){n.lab.style.transition='opacity .35s';n.lab.classList.remove('on');}});
    let fl=null;
    if(first!==last){const svg=world.querySelector('svg.zr-lines');fl=document.createElementNS(NS,'line');fl.setAttribute('class','zr-finLn');
      fl.setAttribute('x1',first.x);fl.setAttribute('y1',first.y);fl.setAttribute('x2',last.x);fl.setAttribute('y2',last.y);svg.appendChild(fl);
      const cs=TR.cam.s;fl.style.strokeWidth=(5/cs)+'px';fl.style.strokeDasharray=`${16/cs} ${12/cs}`;
      fl.style.opacity=0;void fl.getBoundingClientRect();fl.style.transition='opacity .8s ease .3s';fl.style.opacity=1;}
    await HBW.sleep(950+fall.length*35);
    // zusammenrücken: letztes oben, erstes unten – wie im Baum
    const{W,H}=pInit(),c=TR.cam,an=camAnchor(),shorts=T.fmt==='shorts';
    const szT=shorts?Math.min(W*.5,H*.24):Math.min(H*.3,W*.25),pair=first===last?[first]:[last,first];
    const yT=pair.length===1?[H*.48]:shorts?[H*.27,H*.69]:[H*.24,H*.7];
    const st=pair.map((n,k)=>({n,p:scrPos(n),x:an.cx,y:yT[k]}));
    pair.forEach(n=>{n.el.classList.remove('thud','hbw-pop','press','emb');n.el.style.transition='none';});
    const back=t=>1-Math.pow(1-t,3)*(1-1.4*t*(1-t));   // leichtes Nachfedern
    await tween(1100,k=>{const e=back(k),w=[];
      st.forEach(o=>{const sx=o.p.x+(o.x-o.p.x)*e,sy=o.p.y+(o.y-o.p.y)*e,sz=o.p.sz+(szT-o.p.sz)*e,wx=c.x+(sx-an.cx)/c.s,wy=c.y+(sy-an.cy)/c.s;
        o.n.el.style.transform=`translate(${wx-o.n.x}px,${wy-o.n.y}px) scale(${sz/o.p.sz})`;w.push([wx,wy]);});
      if(fl&&w.length===2){fl.setAttribute('x1',w[1][0]);fl.setAttribute('y1',w[1][1]);fl.setAttribute('x2',w[0][0]);fl.setAttribute('y2',w[0][1]);}});
    zs('final');
    st.forEach(o=>{const d=document.createElement('div');d.className='zr-finLab hbw-t';
      d.innerHTML=`<div><span class="y">${HBW.esc(o.n.a.year||'')}</span><span class="g">${HBW.esc(o.n.a.name)}</span></div>`;
      Object.assign(d.style,{left:o.x+'px',top:(o.y+szT*.5)+'px',fontSize:Math.round(szT*.15)+'px'});world.parentNode.appendChild(d);pop(d.firstChild);});
    await HBW.sleep(500);}
  async function cloudLoop(){zs('loop',1);world.style.transition='opacity .45s';world.style.opacity=0;
    world.parentNode.querySelectorAll('.zr-finLab').forEach(x=>{x.style.transition='opacity .4s';x.style.opacity=0;});await HBW.sleep(480);
    cloudReset();treeBuild(treeList());treeIdle();world.style.opacity=1;await HBW.sleep(450);}
  function cloudReset(){pClear();if(TR){TR.extra=[];TR.gprev=null;}if(world.parentNode)world.parentNode.querySelectorAll('.zr-finLab').forEach(x=>x.remove());if(TR)TR.carrier=null;}

  // lange Namen (z. B. „Cosplay-Pikachu“, „Verteidigungsform“) passend verkleinern statt über den Rand laufen
  function yFit(){['.y','.g'].forEach(c=>{const e=yEl.querySelector(c);if(!e)return;e.style.fontSize='';e.style.whiteSpace='nowrap';
    const W=yEl.clientWidth;if(W&&e.scrollWidth>W){const f=parseFloat(getComputedStyle(e).fontSize);e.style.fontSize=(f*W/e.scrollWidth*.97)+'px';}});}
  function treeFreeze(){if(TR)TR.act=null;}   // animierte Sprites laufen im Baum weiter (nicht mehr einfrieren)
  async function treeOverview(){TM.ev('Übersicht');TM.set('Übersicht',1);try{await treeOverview0();}finally{TM.set('Übersicht',0);}}
  async function treeOverview0(){   // Kamerafahrt vom neuesten Spiel zurück bis 1996 – so groß, dass man die Sprites noch erkennt
    comEl.style.visibility='hidden';treeFreeze();
    ttl.classList.add('away');
    // Angehaltene Animationen JETZT nacheinander wieder anwerfen, solange die Kamera noch steht – nicht erst während der Fahrt,
    // wo das Nachladen großer Modelle als Ruckler sichtbar wäre. Höchstens ~1,8 s.
    TR.ovw=true;const t0=performance.now(),wake=TR.nodes.filter(n=>n._culled&&n.a&&n.a.el&&!(n.a.once&&n.a.atRest));
    for(const n of wake){if(performance.now()-t0>1800)break;if(!n._culled)continue;n._culled=false;n.a.el.classList.add('on');TM.ev('vorab weiter: '+n.a.name);
      await nextFrame();await nextFrame();n.cv.getContext('2d').clearRect(0,0,n.cv.width,n.cv.height);await HBW.sleep(140);}
    const rest=900-(performance.now()-t0);if(rest>0)await HBW.sleep(rest);   // Überschrift entspannt ausblenden, damit der ganze Baum frei liegt
    const sh=TR.nodes.filter(n=>n.shown);if(!sh.length)return;
    const H=T.stage.clientHeight,W=T.stage.clientWidth,G=Math.abs((TR.nodes.find(n=>n.main&&n.ti===1)||{y:-600}).y)||600;
    const span=T.fmt==='shorts'?3.1:2.3;let s=Math.min(H*(T.fmt==='shorts'?.62:.8)/(span*G),W*(T.fmt==='shorts'?.98:.62)/1500);
    const topY=Math.min(...sh.map(n=>n.y)),botY=Math.max(...sh.map(n=>n.y)),half=(H*0.3)/s;
    const from={x:0,y:topY+half*0.6,s},to={x:0,y:botY-half*0.6,s};
    await camFly(from,1100,0);
    const gens=Math.max(1,(botY-topY)/G),ovMs=Math.min(9000,900+gens*650);zs('overview',(1100+ovMs)/1000);await camFly(to,ovMs,0);await HBW.sleep(250);}
  async function treeLoop(){ttl.classList.remove('away');if(TR)TR.ovw=false;zs('loop',1.3);   // zurück in den Startzustand: alles außer dem ersten Knoten ausblenden, Kamera zurück, Silhouette
    const L=treeList(),n0=TR.byK[L[0].k];comEl.style.visibility='hidden';
    if(S.intro){   // mit Einstieg: ganzer Baum verschwindet, Artwork-Silhouette kommt zurück
      TR.nodes.forEach(n=>{n.el.classList.remove('hbw-pop','on','out');n.lab.classList.remove('on');if(n.a.el)n.a.el.classList.remove('on');});TR.act=null;
      world.querySelectorAll('.ln').forEach(l=>{l.style.transition='stroke-dashoffset .9s ease,opacity .3s ease .9s';l.style.strokeDashoffset=l.style.strokeDasharray;l.style.opacity=0;});
      const fly=camFly(camFor(n0),1300,0);await HBW.sleep(600);
      T.layer.classList.add('intro');size();await tween(600,k=>{view={e:ART,block:1,alpha:k,black:true};redraw();});
      await fly;TR.nodes.forEach(n=>n.shown=false);return;}
    const keep=new Set([n0]);coinsIn(n0);TR.nodes.forEach(n=>{n.el.classList.remove('hbw-pop');if(!keep.has(n)){n.el.classList.remove('on');n.lab.classList.remove('on');if(n.a.el)n.a.el.classList.remove('on');}});TR.act=null;
    world.querySelectorAll('.ln').forEach(l=>{l.style.transition='stroke-dashoffset .9s ease,opacity .3s ease .9s';l.style.strokeDashoffset=l.style.strokeDasharray;l.style.opacity=0;});
    const fly=camFly(camFor(n0),1300,0);
    if(n0.a.el)n0.a.el.classList.remove('on');
    const t0=n0;
    await tween(700,k=>nodeDraw(t0,1,false,1-k));n0.el.classList.add('sil');n0.lab.classList.remove('on');nodeDraw(t0,1,true,0);await tween(500,k=>nodeDraw(t0,1,true,k));
    await fly;TR.nodes.forEach(n=>n.shown=false);
  }

  /* ===================== Endlosschleife im Standard-Modus ===================== */
  async function stdLoop(){
    const L=selected();comEl.style.visibility='hidden';zs('loop',1.4);
    const items=[...fam.children];items.forEach((it,k)=>{it.style.transition='opacity .4s,transform .4s';it.style.transitionDelay=(k*40)+'ms';it.style.opacity=0;it.style.transform='scale(.7)';});
    const was=aniOff();if(was){view={e:was,block:1,alpha:1,black:false};}
    if(view.e)await tween(500,k=>{view.alpha=1-k;redraw();});
    yEl.style.visibility='hidden';spot.classList.remove('on');setTl(-1);q('.fill').style.width='0';
    await HBW.sleep(items.length?450:0);fam.innerHTML='';
    T.layer.querySelectorAll('.zr-ani').forEach(x=>{if(x.parentNode!==T.layer)T.layer.appendChild(x);x.classList.remove('on');});
    const first=S.intro?ART:L[0];await tween(500,k=>{view={e:first,block:1,alpha:k,black:true};redraw();});cur=null;
  }

  /* ===================== TON: Effekte + Rufe ===================== */
  // Eigener Audio-Kontext. iPhone: erst nach einem Tippen erlaubt; audioSession „playback“ = klingt auch bei Stummschalter.
  const ZS={ctx:null,master:null,cry:null,noise:null,buf:new Map()};
  function zsAudio(){
    try{
      if(navigator.audioSession&&navigator.audioSession.type!=='playback'){try{navigator.audioSession.type='playback';}catch(e){}}
      if(ZS.ctx&&ZS.ctx.__dead){ZS.ctx=null;ZS.buf=new Map();}
      if(!ZS.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ZS.ctx=new C();
        const comp=ZS.ctx.createDynamicsCompressor();comp.threshold.value=-10;comp.ratio.value=4;comp.connect(ZS.ctx.destination);
        ZS.master=ZS.ctx.createGain();ZS.master.gain.value=(S.sVol??70)/100;ZS.master.connect(comp);
        ZS.cry=ZS.ctx.createGain();ZS.cry.gain.value=(S.cVol??70)/100;ZS.cry.connect(comp);
        const n=ZS.ctx.createBuffer(1,ZS.ctx.sampleRate*2,ZS.ctx.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;ZS.noise=n;}
      if(ZS.ctx.state!=='running'){ZS.ctx.resume();const b=ZS.ctx.createBuffer(1,1,22050),s=ZS.ctx.createBufferSource();s.buffer=b;s.connect(ZS.ctx.destination);s.start(0);}
    }catch(e){return null;}
    zsState();return ZS.ctx;}
  function zsState(){const el=$('sState');if(!el)return;const st=ZS.ctx?ZS.ctx.state:'none';
    el.textContent=st==='running'?'● Ton bereit':st==='none'?'○ Ton startet beim ersten Tippen':'○ Ton pausiert – einmal in die Bedienung tippen';
    el.style.color=st==='running'?'#5dd47a':'#e8a04a';}
  const zsWant=()=>S.sOn||S.cOn;
  T.view.addEventListener('pointerdown',()=>{if(zsWant()&&(!ZS.ctx||ZS.ctx.state!=='running'))zsAudio();},true);
  T.view.addEventListener('touchend',()=>{if(zsWant()&&(!ZS.ctx||ZS.ctx.state!=='running'))zsAudio();},true);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')zsState();});
  function zEnv(g,t,a,d,peak){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(peak,.0002),t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d);}
  function zTone(t,f,dur,{type='sine',vol=.3,to=null,a=.005}={}){const c=ZS.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
    if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);zEnv(g,t,a,dur,vol);o.connect(g);g.connect(ZS.master);o.start(t);o.stop(t+a+dur+.05);}
  function zNoise(t,dur,{type='bandpass',f=1000,to=null,q=1,vol=.3,a=.01}={}){const c=ZS.ctx,src=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();
    src.buffer=ZS.noise;fl.type=type;fl.Q.value=q;fl.frequency.setValueAtTime(f,t);if(to)fl.frequency.exponentialRampToValueAtTime(to,t+dur);
    zEnv(g,t,a,dur,vol);src.connect(fl);fl.connect(g);g.connect(ZS.master);src.start(t,Math.random());src.stop(t+a+dur+.05);}
  function zSwell(t,dur,f0,f1,{q=1.2,vol=.5}={}){const c=ZS.ctx,src=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();
    src.buffer=ZS.noise;fl.type='bandpass';fl.Q.value=q;fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(f1,t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+dur*.55);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    src.connect(fl);fl.connect(g);g.connect(ZS.master);src.start(t,Math.random());src.stop(t+dur+.05);}
  const ZP=[0,2,4,7,9,12,14,16,19,21,24];
  // 8-Bit-Arpeggio für alte Generationen, weicher Glanz für neue – das Aufdecken klingt nach seiner Zeit
  const ZSOUNDS={
    reveal:{name:'Station wird aufgedeckt',v:[
      ['Passend zur Generation',(t,g=1)=>{if(g<=5){const b=g<=2?523:g<=4?587:659;[0,4,7,12].forEach((s,k)=>zTone(t+k*.055,b*Math.pow(2,s/12),.09,{type:'square',vol:.06,a:.002}));}
        else{zTone(t,784,.5,{type:'triangle',vol:.12,a:.01});zTone(t+.05,1175,.45,{vol:.06,a:.02});zNoise(t,.4,{type:'highpass',f:6500,vol:.04,a:.05});}}],
      ['8-Bit-Pling (immer)',(t,g=1)=>{[0,7,12].forEach((s,k)=>zTone(t+k*.06,659*Math.pow(2,s/12),.1,{type:'square',vol:.06,a:.002}));}],
      ['Schimmer (dezent)',t=>{zTone(t,1046,.55,{type:'triangle',vol:.1,a:.02});zTone(t+.06,1568,.45,{vol:.05,a:.02});zNoise(t,.45,{type:'highpass',f:7000,vol:.04,a:.05});}],
      ['Plopp',t=>{zTone(t,180,.1,{to:460,vol:.28});}]]},
    pixel:{name:'Verpixeln (Pixel setzen sich zusammen)',v:[
      ['Pixel-Rieseln',(t,d=.6)=>{const n=Math.round(d*26);for(let k=0;k<n;k++)zTone(t+k*d/n,1800-k*900/n+Math.random()*300,.02,{type:'square',vol:.025,a:.001});}],
      ['Digital-Sweep',(t,d=.6)=>{zTone(t,300,d,{to:1500,type:'square',vol:.035,a:.02});}]]},
    line:{name:'Linie wächst',v:[
      ['Zeichenstrich (leise)',(t,d=.6)=>{zSwell(t,d,900,2600,{q:2.5,vol:.18});}],
      ['Gleiten',(t,d=.6)=>{zTone(t,330,d,{to:660,type:'triangle',vol:.07,a:.05});}]]},
    cam:{name:'Kamerafahrt',v:[
      ['Wusch (dezent)',(t,d=1.1)=>{zSwell(t,d,500,2200,{vol:.28});}],
      ['Swoosh tief',(t,d=1.1)=>{zSwell(t,d,250,1200,{q:.8,vol:.35});zTone(t,90,d,{to:140,vol:.08,a:.2});}]]},
    coin:{name:'Münze dreht heraus',v:[
      ['Münz-Kling',(t,k=0)=>{const f=1760*Math.pow(2,(k%4)/12);zTone(t,f,.5,{type:'sine',vol:.09,a:.002});zTone(t,f*2.76,.3,{vol:.04,a:.002});zTone(t,f*5.4,.15,{vol:.02,a:.001});}],
      ['Dreh-Surren',(t,k=0)=>{for(let i=0;i<8;i++)zNoise(t+i*.05,.02,{type:'bandpass',f:3000+i*150,q:6,vol:.08,a:.001});}]]},
    coinHit:{name:'Münze schlägt an',v:[
      ['Klack + Nachklang',t=>{zNoise(t,.05,{type:'bandpass',f:2400,q:2,vol:.35,a:.001});zTone(t,2093,.35,{vol:.06,a:.001});zTone(t,120,.12,{to:60,vol:.25,a:.002});}],
      ['Weicher Tock',t=>{zTone(t,220,.12,{to:110,vol:.3,a:.002});}],
      ['Arcade-Coin',t=>{zTone(t,988,.07,{type:'square',vol:.07,a:.001});zTone(t+.07,1319,.25,{type:'square',vol:.07,a:.001});}]]},
    form:{name:'Form erscheint (gestrichelt)',v:[
      ['Magie-Glitzer',t=>{for(let k=0;k<7;k++)zTone(t+k*.05,1046*Math.pow(2,ZP[k+2]/12),.25,{vol:.08});zNoise(t,.6,{type:'highpass',f:7500,vol:.05,a:.05});}],
      ['Energie-Aufladen',t=>{zTone(t,200,.7,{to:900,type:'sawtooth',vol:.05,a:.1});zSwell(t,.7,400,4000,{vol:.25});zTone(t+.7,1318,.3,{type:'triangle',vol:.1});}]]},
    intro:{name:'Artwork wird enthüllt',v:[
      ['Ta-da',t=>{zTone(t,784,.12,{type:'square',vol:.06});[1046,1318,1568].forEach(f=>zTone(t+.13,f,.6,{type:'triangle',vol:.09}));}],
      ['Enthüllungs-Swell',t=>{zSwell(t,.9,300,3000,{vol:.35});zTone(t+.85,1046,.6,{type:'triangle',vol:.1});}]]},
    flash:{name:'Weißer Blitz',v:[
      ['Kamera-Blitz',t=>{zNoise(t,.08,{type:'highpass',f:3000,vol:.25,a:.001});zTone(t,2600,.08,{vol:.04,a:.001});}]]},
    overview:{name:'Schlussfahrt',v:[
      ['Langer Swell',(t,d=4)=>{zSwell(t,d,200,1600,{q:.7,vol:.3});zTone(t,110,d,{to:165,vol:.06,a:d*.4});}],
      ['Zeitreise-Rauschen',(t,d=4)=>{zSwell(t,d*.5,1800,400,{vol:.25});zSwell(t+d*.45,d*.55,400,2400,{vol:.28});}]]},
    loop:{name:'Zurück zum Anfang',v:[
      ['Zurückspulen',(t,d=1.3)=>{const n=Math.round(d*30);for(let k=0;k<n;k++)zTone(t+k*d/n,900+k*1400/n,.02,{type:'square',vol:.03,a:.001});}],
      ['Swoosh rückwärts',(t,d=1.3)=>{zSwell(t,d,2600,300,{vol:.3});}]]},
    cloud:{name:'Pixelwolke fliegt (Pixelwolke)',v:[
      ['Glitzer-Wolke',(t,d=1.1)=>{zSwell(t,d,1200,5200,{q:3,vol:.2});for(let k=0;k<16;k++)zTone(t+k*d/16,1600+Math.random()*2600,.05,{vol:.025,a:.002});}],
      ['Wusch',(t,d=1.1)=>{zSwell(t,d,450,2200,{vol:.3});}]]},
    stamp:{name:'Prägung wird gestanzt (Pixelwolke)',v:[
      ['Prägestempel',t=>{zTone(t,150,.18,{to:60,vol:.38,a:.002});zNoise(t,.06,{type:'bandpass',f:1900,q:1.5,vol:.3,a:.001});zTone(t+.03,1568,.45,{vol:.05,a:.002});}],
      ['Weicher Druck',t=>{zTone(t,190,.22,{to:95,vol:.3,a:.003});}]]},
    collapse:{name:'Baum fällt zusammen (Pixelwolke)',v:[
      ['Zusammenfallen',(t,d=1.2)=>{for(let k=0;k<11;k++){zNoise(t+k*.085,.09,{type:'lowpass',f:700-k*35,vol:.2,a:.003});zTone(t+k*.085,320-k*18,.08,{vol:.06,a:.002});}}],
      ['Rutschen',(t,d=1.2)=>{zSwell(t,d,1800,220,{vol:.32});}]]},
    final:{name:'Erstes & letztes Sprite (Pixelwolke)',v:[
      ['Akkord',t=>{[523,784,1046,1318].forEach((f,k)=>zTone(t+k*.07,f,1.2,{type:'triangle',vol:.09}));}],
      ['8-Bit-Fanfare',t=>{[0,4,7,12,7,12].forEach((st,k)=>zTone(t+k*.09,523*Math.pow(2,st/12),.12,{type:'square',vol:.06,a:.002}));}]]},
    fam:{name:'Familienfoto (Standard-Ansicht)',v:[
      ['Plopp-Tonleiter',(t,i=0)=>{const f=523*Math.pow(2,ZP[i%11]/12);zTone(t,f,.14,{type:'triangle',vol:.14});}],
      ['Klick',(t,i=0)=>{zTone(t,1400,.03,{type:'square',vol:.05,a:.001});}]]},
  };
  const ZS_ORDER=['intro','flash','cam','line','pixel','reveal','coin','coinHit','form','cloud','stamp','overview','collapse','final','loop','fam'];
  const ZS_DEF={pixel:'off',line:'off'};
  function zs(kind,arg,at){try{if(!S.sOn)return;const c=zsAudio();if(!c)return;const v=(S.sSel||{})[kind]??ZS_DEF[kind]??0;if(v==='off')return;
    ZSOUNDS[kind].v[+v][1](c.currentTime+.01+(at||0),arg);}catch(e){}}
  /* ----- Rufe aus der PokéAPI (alt = bis Gen 5, neu = ab X & Y) ----- */
  const CRY='https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/';
  function cryKind(a){const m=S.cMode||'gen';if(m==='new')return 'latest';if(m==='old')return 'legacy';return (a.gen||9)<=5?'legacy':'latest';}
  async function cryBuf(url){if(!ZS.buf.has(url))ZS.buf.set(url,(async()=>{const c=ZS.ctx||zsAudio();if(!c)return null;
      const r=await fetch(url);if(!r.ok)return null;const ab=await r.arrayBuffer();return await new Promise(res=>{try{const p=c.decodeAudioData(ab,res,()=>res(null));if(p&&p.catch)p.catch(()=>res(null));}catch(e){res(null);}});})().catch(()=>null));
    return ZS.buf.get(url);}
  function cryUrls(a){const k=cryKind(a),id=S.id,f=a.isForm?a.fid:null,u=[];
    if(f)u.push(CRY+'latest/'+f+'.ogg');u.push(CRY+k+'/'+id+'.ogg');if(k==='legacy')u.push(CRY+'latest/'+id+'.ogg');return u;}
  async function cryFor(a){for(const u of cryUrls(a)){const b=await cryBuf(u);if(b)return b;}return null;}
  function cryPreload(list){if(!S.cOn||!ZS.ctx)return;list.forEach(a=>{if(a&&!a.coinStep)cryFor(a);});}
  async function cry(a,delay){if(!S.cOn||!a)return;const c=zsAudio();if(!c)return;const b=await cryFor(a);if(!b)return;
    const s=c.createBufferSource();s.buffer=b;s.connect(ZS.cry);s.start(c.currentTime+(delay||0));}

  {S.sVol=S.sVol??70;S.cVol=S.cVol??70;$('sOn').checked=!!S.sOn;$('cOn').checked=!!S.cOn;$('sVol').value=S.sVol;$('cVol').value=S.cVol;$('cMode').value=S.cMode||'gen';
    const L=$('sList');
    ZS_ORDER.forEach(k=>{const Z=ZSOUNDS[k],r=document.createElement('div');r.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 8px;align-items:center;margin:10px 0';
      r.innerHTML=`<span style="grid-column:1/-1;font-size:13px;color:#a9adb8">${Z.name}</span><select style="width:100%">${Z.v.map((v,i)=>`<option value="${i}">${v[0]}</option>`).join('')}<option value="off">Aus</option></select><button type="button" title="Probehören">▶</button>`;
      L.appendChild(r);const sel=r.querySelector('select');sel.value=String((S.sSel||{})[k]??ZS_DEF[k]??0);
      sel.onchange=()=>{S.sSel=S.sSel||{};S.sSel[k]=sel.value;save();if(sel.value!=='off')zsTest(k);};
      r.querySelector('button').onclick=()=>zsTest(k);});
    $('sOn').onchange=()=>{S.sOn=$('sOn').checked;save();if(S.sOn)zsAudio();zsState();};
    $('cOn').onchange=()=>{S.cOn=$('cOn').checked;save();if(S.cOn){zsAudio();cryPreload(list());}zsState();};
    $('sVol').oninput=()=>{S.sVol=+$('sVol').value;save();if(ZS.master)ZS.master.gain.value=S.sVol/100;};
    $('cVol').oninput=()=>{S.cVol=+$('cVol').value;save();if(ZS.cry)ZS.cry.gain.value=S.cVol/100;};
    $('cMode').onchange=()=>{S.cMode=$('cMode').value;save();cryPreload(list());};
    const tc=async old=>{if(!S.id)return;const was=S.cOn;S.cOn=true;zsAudio();await cry({gen:old?1:9});S.cOn=was;};
    $('cTest').onclick=()=>tc(true);$('cTest2').onclick=()=>tc(false);
    zsState();}
  function zsTest(k){const was=S.sOn;S.sOn=true;
    if(k==='coin'){for(let i=0;i<3;i++)zs('coin',i,i*.3);zs('coinHit',0,.45);}else if(k==='fam'){for(let i=0;i<6;i++)zs('fam',i,i*.14);}
    else if(k==='reveal'){zs('reveal',1);zs('reveal',4,.7);zs('reveal',9,1.4);}else zs(k);S.sOn=was;}
  { const fl=T.flash;T.flash=()=>{fl();zs('flash');}; }

  /* ===================== Ablauf ===================== */
  const list=()=>seq();
  const introOff=()=>S.intro?1:0;
  const count=()=>{const n=steps().length;return n?n+introOff()+(S.fam?1:0)+(S.loop?1:0):0;};
  // geschätzte Dauer eines Schritts in ms (für die Gesamtdauer-Anzeige / Zieldauer) – entspricht den Zeiten in treeRun & Co.
  let estL=null,estT=0;
  function estimate(i){const now=performance.now();if(!estL||now-estT>60){estL=steps();estT=now;}const L=estL,tree=isTree(),D=(+S.dur||0.9)*1000;
    if(S.intro){if(i===0)return 1150;i--;}
    if(S.view==='cloud'){
      if(i>=L.length){if(S.fam&&i===L.length){const n=GM()?seq().filter(a=>!a.coinStep).length:L.filter(a=>!a.coinStep).length;return 600+1400+250+950+n*35+1100+500;}return 930;}
      const a=L[i];
      if(a.genStep){const its=expand(a.items.filter(x=>!x.coinStep)),cj=a.items.filter(x=>x.coinStep).map(x=>x.coins).concat(a.items.filter(x=>x.grpShow).map(x=>x.grpShow.slice(1)));
        const cw=cj.length?cj.reduce((t,c)=>t+c.reduce((u,m,k)=>u+Math.max(260,520-k*90),0),0)+250*(cj.length-1):0;
        return 1150+D*.6+(its.length?Math.max(cw-D*.6,...its.map(holdMs))+480:cw);}
      if(a.coinStep){let t=0;a.coins.forEach((m,k)=>t+=Math.max(260,520-k*90));return 700+t+500;}
      const g=a.fgrp||[a],h=Math.max(...g.map(x=>holdMs(x)));return 1150+D*.6+h+480;}
    if(i>=L.length){
      if(S.fam&&i===L.length){if(tree){const g=new Set(L.map(a=>a.gen)).size;return 900+1100+Math.min(9000,900+Math.max(1,g-1)*1.05*650)+250;}
        return 400+L.filter(a=>!a._same&&!a.coinStep).length*140+300;}
      return tree?1300:1450;}
    const a=L[i];
    if(tree){if(a.coinStep){let t=0;a.coins.forEach((m,k)=>t+=Math.max(260,520-k*90));return 700+t+500;}
      return Math.max(1150,(a.isForm?450:600)+D*0.7+60);}
    if(a.coinStep||a._same)return 350;
    return S.trans==='flash'?100:S.trans==='fade'?D:(i===0&&!S.intro?D*0.7:D);}
  T.flow({
    count,estimate,
    label:i=>{const L=steps();if(S.intro){if(i===0)return 'Offizielles Artwork aufdecken';i--;}
      if(i<L.length&&L[i].genStep)return 'Gen '+L[i].gen+': '+L[i].items.map(x=>x.coinStep?'Münze '+x.coins.map(c=>c.name).join(' + '):x.fgrp?x.fgrp.map(f=>f.formLabel).join(' + '):x.isForm?x.formLabel:x.grpShow?x.grpShow.map(c=>c.name).join(' + '):x.name).join(' · ');
      if(i<L.length){const x=L[i],g=x.coinStep?x.coins:x.grpShow;if(x.fgrp)return 'Formen: '+x.fgrp.map(f=>f.formLabel).join(' + ');return (g?(x.coinStep?'Münze: ':'')+g.map(g=>`${g.year} ${g.name}`).join(' + '):x.isForm?`${x.formLabel} (${x.name})`:`${x.year||''} ${x.name}`).trim();}
      if(S.fam&&i===L.length)return S.view==='cloud'?'Finale: erstes & letztes Sprite':isTree()?'Gesamtbild':'Familienfoto';return 'Zurück zum Anfang (Schleife)';},
    reset:async()=>{
      AV.forEach(x=>{if(x._own){Object.assign(x,x._own);delete x._own;}});
      AV.concat(FORMS).forEach(x=>{x.atRest=!!x.restTrim;clearTimeout(x._ot);});
      aniOff();cur=null;fam.innerHTML='';comEl.style.visibility='hidden';cloudReset();world.style.opacity='';
      const tree=isTree();T.layer.classList.toggle('tree',tree);
      T.layer.querySelectorAll('.zr-ani').forEach(x=>x.classList.remove('on'));yEl.style.visibility='hidden';spot.classList.remove('on');titles();buildTl();size();
      view={e:null,block:1,alpha:1,black:false};redraw();
      if(!tree){world.innerHTML='';TR=null;}
      const ALL=selected().concat(expand(seq()).filter(a=>a.isForm));
      if(!ALL.length)return;
      let done=0;const n=ALL.length,upd=()=>T.status(`Lade Sprites ${done}/${n} …`+(ALL.some(a=>a.animated&&!a.decoded)?' (animierte 3D-Modelle brauchen etwas)':''));upd();
      try{
        await Promise.all(ALL.map(a=>prep(a,true).then(()=>{done++;upd();})).concat(S.intro?[prep(artObj())]:[]));   // 1) Bilder + Zuschnitt (für den Gleich-Vergleich)
        const L0=expand(list()).filter(a=>!a.coinStep);await Promise.all(L0.map(a=>prep(a)));
        for(const x of L0){if(!x.grp||new Set(x.grp.map(g=>g.gen)).size<2)continue;   // über Generationen gekoppelt: neuestes Modell zeigen
          const nw=x.grp[x.grp.length-1];await prep(nw);const keys=['url','img','trim','restTrim','el','animated','decoded','once','onceMs','blob','px','pairShown'];
          x._own={};keys.forEach(k=>x._own[k]=x[k]);keys.forEach(k=>x[k]=nw[k]);}                                                        // 2) animierte Modelle nur für das, was wirklich gezeigt wird
        T.status(`Bereit – alle ${n} Stationen vorgeladen.`);if(S.cOn){zsAudio();cryPreload(list());}}
      catch(e){T.status('Ein Sprite konnte nicht geladen werden – Verbindung prüfen und „Zurück auf Anfang“ drücken.');}
      const L=list();detUI();
      T.layer.classList.remove('intro');
      if(tree){treeBuild(L);treeIdle();}
      else view={e:S.intro?ART:L[0],block:1,alpha:1,black:true},redraw();   // Teaser: Silhouette (Artwork bzw. erste Station)
    },
    run:async i=>{
      const L=steps(),tree=isTree();
      if(S.intro){if(i===0)return introReveal();i--;}
      if(i>=L.length){
        if(S.fam&&i===L.length)return S.view==='cloud'?cloudEnd():tree?treeOverview():family();
        return S.view==='cloud'?cloudLoop():tree?treeLoop():stdLoop();
      }
      if(L[i].genStep)return cloudGen(L[i],i);
      if(S.view==='cloud')return cloudRun(i);
      if(tree)return treeRun(i);
      if(L[i].coinStep){if(aniCur!==L[i].lead&&view.e!==L[i].lead)await show(L[i].lead);const g=L[i].coins,y0=g[0].year,y1=g[g.length-1].year;   // gleiches Bild, weitere Editionen: Jahr & Namen wechseln
        yEl.querySelector('.y').textContent=y0===y1?y0:y0+'–'+y1;yEl.classList.toggle('grp',g.length>1);yEl.querySelector('.g').textContent=g.map(x=>x.name).join(' · ');yFit();pop(yEl);
        comEl.style.visibility='hidden';setTl(L[i].tl);zs('coin',0);zs('coinHit',0,.3);await HBW.sleep(350);return;}
      const a=L[i];if(!a.trim)await prep(a);
      const c=a.gen>9?'#43a047':HBW.RC[(a.gen-1)%4];spot.style.setProperty('--c',c);spot.classList.add('on');
      const gS=a.grpShow;if(gS){const y0=gS[0].year,y1=gS[gS.length-1].year;yEl.querySelector('.y').textContent=y0===y1?y0:y0+'–'+y1;}else yEl.querySelector('.y').textContent=a.isForm?a.formLabel:(a.year||'Heute');
      yEl.classList.toggle('grp',!!gS);yEl.querySelector('.g').textContent=gS?gS.map(g=>g.name).join(' · '):a.isForm?`erstmals ${a.year} · ${a.name}`:a.name;yEl.style.visibility='visible';yFit();pop(yEl);
      const com=(S.com[a.k]||'').trim();comEl.textContent=com;comEl.style.visibility=com?'visible':'hidden';if(com)pop(comEl);
      setTl(gS?gS[gS.length-1].tl:a.tl);
      if(a._same){await HBW.sleep(350);return;}   // Bild bleibt, nur Jahr & Zeitleiste weiter
      await show(a);
    }
  });
  T.onResize(()=>{size();if(aniCur)aniPos(aniCur);if(TR&&isTree())camApply();buildTl();const si=T.stepIdx-(S.intro?1:0),Lq=seq();if(si>=0&&si<Lq.length)setTl(Lq[si].tl);});
  T.onFormat(()=>{requestAnimationFrame(()=>{size();buildTl();if(T.steps&&!T.busy)T.reset();});});
  T.onActive(on=>{if(on){HBW.names().then(presetUI).catch(()=>{});presetUI();if(!AV.length&&S.id)loadMon();else size();}});
  titles();viewUI();
})();
