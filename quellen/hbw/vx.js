/* Video-Export (v637, Idee des Nutzers): Kamera-Clip = unterste Ebene, Einblendungen Bild für Bild darüber, Ton neu gemischt → fertige Videodatei statt Bildschirmaufnahme.
   Nicht live mitgeschnitten: jedes Bild wird in Ruhe gerechnet, Ruckler des Geräts landen nicht im Video.
   Datei = MOV mit H.264 (VideoEncoder) + unkomprimiertem Ton (PCM „sowt“). PCM bewusst: braucht keinen AudioEncoder (erst Safari 26) und hat keinen Versatz am Anfang.
   HBWVX.run({file,W,H,fps,name,prep(offlineCtx,clipDauer),step(t),draw(x,t),more(t),prog(0–1,Zeichenfläche),stop()}) → {file,info}.
   step(t) stellt das Tool auf Zeit t (darf warten), draw malt die Einblendungen über das Clip-Bild. more(t): nach dem Clipende weitermachen, solange true (höchstens TAIL s).
   Töne plant das Tool während der Schritte in den Offline-Kontext, gerechnet werden sie ganz am Ende. */
window.HBWVX=(()=>{
  const fail=m=>{const e=new Error(m);e.own=1;throw e;};
  /* ---------- MOV schreiben ---------- */
  const enc=t=>[...t].map(c=>c.charCodeAt(0)),U4=n=>[n>>>24&255,n>>>16&255,n>>>8&255,n&255],U2=n=>[n>>8&255,n&255];
  const cat=p=>{let n=0;for(const x of p)n+=x.length;const r=new Uint8Array(n);n=0;for(const x of p){r.set(x,n);n+=x.length;}return r;};
  const box=(t,...p)=>{const b=cat(p);return cat([U4(b.length+8),enc(t),b]);};
  const u32s=a=>{const d=new DataView(new ArrayBuffer(a.length*4));a.forEach((x,i)=>d.setInt32(i*4,x|0));return new Uint8Array(d.buffer);};
  const runs=a=>{const r=[];for(const x of a){const l=r[r.length-1];if(l&&l[1]===x)l[0]++;else r.push([1,x]);}return r;};
  // V = [{d,key,pts}] in Reihenfolge des Encoders, pts in Bildern; A = Int16Array (Stereo, verschachtelt)
  // G = fertige Bild-Stücke zu je q Bildern (Blobs, damit lange Videos nicht komplett im Arbeitsspeicher liegen)
  function mov({V,G,avcC,cs,W,H,fps,A,sr}){
    const TS=fps*512,n=V.length,sh=Math.max(0,...V.map((f,i)=>i-f.pts)),ctts=V.map((f,i)=>(f.pts-i+sh)*512),mts=sr,vd=Math.round(n/fps*mts),na=A.length/2,pcm=new Uint8Array(A.buffer,A.byteOffset,A.byteLength);
    // je halbe Sekunde ein Stück Bild, dann ein Stück Ton
    const parts=[],vOff=[],aOff=[],vN=[],aN=[],q=Math.max(1,Math.round(fps/2));let at=0,s=0;
    for(let i=0;i<n;i+=q){vOff.push(at);let k=0;parts.push(G[i/q]);for(;k<q&&i+k<n;k++)at+=V[i+k].n;vN.push(k);
      const e=i+q>=n?na:Math.min(na,Math.round((i+q)/fps*sr));if(e>s){aOff.push(at);aN.push(e-s);const b=pcm.subarray(s*4,e*4);parts.push(b);at+=b.length;s=e;}}
    const mat=[0x10000,0,0,0,0x10000,0,0,0,0x40000000];
    // Tonkurve immer als BT.709 kennzeichnen: Die Bildwerte sind dieselben wie im Clip. Safari meldet sRGB (13) – damit rechnete iOS das Video beim Umwandeln dunkler (v638).
    const PR={bt709:1,bt470bg:5,smpte170m:6,bt2020:9,smpte432:12},TR={bt709:1,smpte170m:6,'iec61966-2-1':1},MX={bt709:1,bt470bg:5,smpte170m:6,'bt2020-ncl':9},c=cs||{};
    const tk=(id,w,h,vol,med)=>box('trak',box('tkhd',u32s([15,0,0,id,0,vd,0,0]),U2(0),U2(0),U2(vol),U2(0),u32s(mat),u32s([w<<16,h<<16])),...med);
    const el=(d,mt)=>box('edts',box('elst',u32s([0,1,d,mt,0x10000])));
    const md=(ts,du,ty,na2,hd,stbl)=>box('mdia',box('mdhd',u32s([0,0,0,ts,du]),U2(0x55c4),U2(0)),box('hdlr',U4(0),enc('mhlr'),enc(ty),new Uint8Array(12),[na2.length],enc(na2)),box('minf',hd,box('hdlr',U4(0),enc('dhlr'),enc('url '),new Uint8Array(12),[0]),box('dinf',box('dref',u32s([0,1]),box('url ',U4(1)))),stbl));
    const stsc=a=>{const r=[];a.forEach((x,i)=>{if(!i||a[i-1]!==x)r.push([i+1,x,1]);});return box('stsc',u32s([0,r.length,...r.flat()]));};
    const avc1=box('avc1',new Uint8Array(6),U2(1),new Uint8Array(16),U2(W),U2(H),u32s([0x480000,0x480000,0]),U2(1),new Uint8Array(32),U2(24),U2(65535),box('avcC',avcC),box('colr',enc('nclc'),U2(PR[c.primaries]||1),U2(TR[c.transfer]||1),U2(MX[c.matrix]||1)));
    const sowt=box('sowt',new Uint8Array(6),U2(1),new Uint8Array(8),U2(2),U2(16),U4(0),U2(sr),U2(0));
    const keys=V.map((f,i)=>f.key?i+1:0).filter(Boolean),cr=runs(ctts);
    const build=o=>box('moov',box('mvhd',u32s([0,0,0,mts,vd,0x10000]),U2(256),new Uint8Array(10),u32s(mat),new Uint8Array(24),U4(3)),
      tk(1,W,H,0,[el(vd,sh*512),md(TS,n*512,'vide','Video',box('vmhd',u32s([1]),new Uint8Array(8)),box('stbl',box('stsd',u32s([0,1]),avc1),box('stts',u32s([0,1,n,512])),
        ...(sh?[box('ctts',u32s([0,cr.length,...cr.flat()]))]:[]),box('stss',u32s([0,keys.length,...keys])),stsc(vN),box('stsz',u32s([0,0,n,...V.map(f=>f.n)])),box('stco',u32s([0,vOff.length,...vOff.map(x=>x+o)]))))]),
      tk(2,0,0,256,[el(Math.min(vd,na),0),md(sr,na,'soun','Ton',box('smhd',u32s([0,0])),box('stbl',box('stsd',u32s([0,1]),sowt),box('stts',u32s([0,1,na,1])),stsc(aN),box('stsz',u32s([0,4,na])),box('stco',u32s([0,aOff.length,...aOff.map(x=>x+o)]))))]));
    const ft=box('ftyp',enc('qt  '),U4(0x200),enc('qt  ')),ln=build(0).length;
    return[ft,build(ft.length+ln+8),new Uint8Array([...U4(at+8),...enc('mdat')]),...parts];}

  /* ---------- Ton ---------- */
  /* Wie viele Tonwerte schneidet dieses Gerät am Anfang einer AAC-Datei ohne Schnittliste selbst ab? (Safari: 2112, Chromium: meist 0/1024.)
     Gemessen an einer winzigen Testdatei mit einem Knacks an bekannter Stelle (CALP). Ohne das lag die Stimme am iPhone 44 ms zu früh (v637). */
  const CAL='AAAAHGZ0eXBNNEEgAAACAE00QSBpc29taXNvMgAAAAhmcmVlAAABRW1kYXQBGCAHARggBwEYIAcBGCAHARggBwEYQAcBGJk0Pb9v0PQAPu+33GXnPAJiB13vDOgSAg+CZnyeEmIPy9xZUAQEL95NuQwExCs8ExfqCARXYHJP0smEWBh1H4wQALHguId/kwCJiB4vqzOgSAg+CaXyeEmIP4ulsqAICF+8nnJryMqiAABGjNIwxgABR324AACVKcSjIAACuzkYs4AACNKgRkMtwZKFMAAAAACVGiSlwP7ZF8oAAAAAIxYxGGv2QkV4AAAAASn0iU6NQyCJ4pGdSI0JIAAAAAAAFEmycolCjEo0Gzk3ScAAAAAAAAiMxE5axB0MSEYkcoAAAAAAABJw5TCRZDIxopGAb0QkqESjRgAAAAAAAAAA4AEY4AcBGCAHARggBwEYIAcBGCAHARggBwEYIAcBGCAHARggBwAAAxZtb292AAAAbG12aGQAAAAAAAAAAAAAAAAAAAPoAAABLAABAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAACZXRyYWsAAABcdGtoZAAAAAMAAAAAAAAAAAAAAAEAAAAAAAABLAAAAAAAAAAAAAAAAQEAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAACRlZHRzAAAAHGVsc3QAAAAAAAAAAQAAASwAAAQAAAEAAAAAAd1tZGlhAAAAIG1kaGQAAAAAAAAAAAAAAAAAALuAAAA8QFXEAAAAAAAtaGRscgAAAAAAAAAAc291bgAAAAAAAAAAAAAAAFNvdW5kSGFuZGxlcgAAAAGIbWluZgAAABBzbWhkAAAAAAAAAAAAAAAkZGluZgAAABxkcmVmAAAAAAAAAAEAAAAMdXJsIAAAAAEAAAFMc3RibAAAAGpzdHNkAAAAAAAAAAEAAABabXA0YQAAAAAAAAABAAAAAAAAAAAAAQAQAAAAALuAAAAAAAA2ZXNkcwAAAAADgICAJQABAASAgIAXQBUAAAAAAPoAAAAe1AWAgIAFEYhW5QAGgICAAQIAAAAgc3R0cwAAAAAAAAACAAAADwAABAAAAAABAAAAQAAAABxzdHNjAAAAAAAAAAEAAAABAAAAEAAAAAEAAABUc3RzegAAAAAAAAAAAAAAEAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAQEAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAUc3RjbwAAAAAAAAABAAAALAAAABpzZ3BkAQAAAHJvbGwAAAACAAAAAf//AAAAHHNiZ3AAAAAAcm9sbAAAAAEAAAAQAAAAAQAAAD11ZHRhAAAANW1ldGEAAAAAAAAAIWhkbHIAAAAAAAAAAG1kaXJhcHBsAAAAAAAAAAAAAAAACGlsc3Q=',CALP=7024;
  let cut=null;
  async function prime(){if(cut!=null)return cut;const f=new File([Uint8Array.from(atob(CAL),c=>c.charCodeAt(0))],'k.m4a'),r=await window.HBW_TON.convert(f,()=>{},1),C=window.OfflineAudioContext||window.webkitOfflineAudioContext;
    const d=(await new C(1,48000,48000).decodeAudioData(await r.file.arrayBuffer())).getChannelData(0);let k=0;for(let i=1;i<d.length;i++)if(Math.abs(d[i])>Math.abs(d[k]))k=i;
    const c=CALP-k;if(Math.abs(d[k])<.05||c<-64||c>4096)fail('Messung unklar ('+c+')');return cut=c;}
  async function voice(ac,file){const r=await window.HBW_TON.convert(file,()=>{},1),e=r.edit||{sil:0,mt:0};let c=0,warn='';
    if(!r.pcm)try{c=await prime();}catch(x){c=/Chrom/.test(navigator.userAgent)?0:2112;warn='Ton-Lage geschätzt';}
    const b=await ac.decodeAudioData(await r.file.arrayBuffer()),n=ac.createBufferSource(),at=e.sil-e.mt+c/r.sr;n.buffer=b;n.connect(ac.destination);at>=0?n.start(at):n.start(0,-at);return{cut:c,warn};}
  async function mix(o,ac,N){let v={},err='';
    try{v=await voice(ac,o.file);}catch(e){err=e&&e.message||String(e);}   // Clip ohne lesbaren Ton: Video trotzdem erzeugen, aber melden
    const r=await ac.startRendering(),L=r.getChannelData(0),R=r.getChannelData(1),A=new Int16Array(N*2);
    const lim=x=>{const a=Math.abs(x);return a<=.9?x:Math.sign(x)*(.9+.1*Math.tanh((a-.9)/.1));};   // Stimme + Töne: weich begrenzen statt übersteuern
    for(let i=0;i<N;i++){A[i*2]=Math.round(lim(L[i])*32767);A[i*2+1]=Math.round(lim(R[i])*32767);}
    return{A,voice:err,cut:v.cut||0,warn:v.warn||''};}

  /* ---------- Bild ---------- */
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  // Clip in einem eigenen Video-Element. Muss direkt im Tipp aufgerufen werden: play() + pause() weckt am iPhone den Decoder.
  function open(file){const v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.preload='auto';
    v.style.cssText='position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-1';v.src=URL.createObjectURL(file);document.body.appendChild(v);
    const ready=(async()=>{const p=v.play();await Promise.race([p,wait(8000).then(()=>fail('Der Clip ließ sich nicht öffnen.'))]);v.pause();if(!v.videoWidth)fail('Der Clip hat kein lesbares Bild.');})();ready.catch(()=>{});
    return{v,ready,close(){try{v.pause();}catch(e){}URL.revokeObjectURL(v.src);v.removeAttribute('src');try{v.load();}catch(e){}v.remove();}};}
  const seek=(v,t)=>new Promise((res,rej)=>{let T0;const ok=()=>{clearTimeout(T0);v.removeEventListener('seeked',ok);res();};v.addEventListener('seeked',ok);
    T0=setTimeout(()=>{v.removeEventListener('seeked',ok);const e=new Error('Der Clip blieb bei '+t.toFixed(1).replace('.',',')+' s stehen.');e.own=1;rej(e);},6000);v.currentTime=t;});
  async function codec(W,H,fps,bitrate){if(!window.VideoEncoder||!window.VideoFrame)fail('Dieses iOS kann in der App keine Videos schreiben (nötig ist mindestens iOS 16.4).');
    for(const codec of['avc1.64002A','avc1.640033','avc1.4D402A','avc1.42E02A'])for(const hw of['no-preference','prefer-hardware']){const c={codec,width:W,height:H,bitrate,framerate:fps,latencyMode:'quality',hardwareAcceleration:hw,avc:{format:'avc'}};
      try{if((await VideoEncoder.isConfigSupported(c)).supported)return c;}catch(e){}}
    fail('Das Gerät bietet für '+W+' × '+H+' keinen passenden Video-Encoder an.');}

  const TAIL=12;
  async function run(o){const t0=performance.now(),W=o.W,H=o.H,fps=o.fps||60,sr=48000,src=open(o.file),v=src.v;let en=null,lock=null,hid=false;const vis=()=>{if(document.hidden)hid=true;};document.addEventListener('visibilitychange',vis);
    try{try{lock=await navigator.wakeLock.request('screen');}catch(e){}
      const cfg=await codec(W,H,fps,o.bitrate||24e6);await src.ready;
      const dur=Math.min(o.dur||Infinity,v.duration);if(!isFinite(dur)||dur<=0)fail('Die Länge des Clips ist nicht lesbar.');
      const N0=Math.max(1,Math.round(dur*fps)),NM=o.more?N0+TAIL*fps:N0,OC=window.OfflineAudioContext||window.webkitOfflineAudioContext,ac=new OC(2,Math.round(NM/fps*sr),sr);
      if(o.prep)await o.prep(ac,dur);
      let cf=30;try{cf=await window.HBW_TON.fps(o.file)||30;}catch(e){}
      const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{alpha:false}),k=Math.max(W/v.videoWidth,H/v.videoHeight),w=v.videoWidth*k,h=v.videoHeight*k;
      // letztes Clip-Bild merken: bei 60 Bildern/s gehört ein 30er-Clip-Bild zu zwei Ausgabe-Bildern, gespult wird nur einmal
      const base=document.createElement('canvas');base.width=W;base.height=H;const bx=base.getContext('2d',{alpha:false});
      const sg=document.createElement('canvas');sg.width=sg.height=24;const sx=sg.getContext('2d',{willReadFrequently:true});let last=-1,ls='',seeks=0,same=0,sk=0,stale=0;
      const grab=()=>{bx.drawImage(v,(W-w)/2,(H-h)/2,w,h);sx.drawImage(base,0,0,24,24);const g=sx.getImageData(0,0,24,24).data;let z='';for(let p=0;p<g.length;p+=4)z+=String.fromCharCode(g[p]+g[p+1]*256);return z;};
      const V=[],G=[],q=Math.max(1,Math.round(fps/2));let buf=[],avcC=null,cs=null,err=null;const pack=()=>{if(buf.length){G.push(new Blob(buf));buf=[];}};
      en=new VideoEncoder({error:e=>{err=e;},output:(ch,m)=>{const d=new Uint8Array(ch.byteLength);ch.copyTo(d);V.push({n:d.length,key:ch.type==='key',pts:Math.round(ch.timestamp*fps/1e6)});buf.push(d);if(buf.length===q)pack();
        const p=m&&m.decoderConfig;if(p&&p.description&&!avcC){const s=p.description;avcC=new Uint8Array(s instanceof ArrayBuffer?s.slice(0):s.buffer.slice(s.byteOffset,s.byteOffset+s.byteLength));cs=p.colorSpace;}}});
      en.configure(cfg);const chk=()=>{if(o.stop&&o.stop())fail('Abgebrochen.');if(hid)fail('Die App war im Hintergrund – dabei hält iOS das Rechnen an. Bitte offen lassen und nochmal starten.');if(err)throw err;};
      let i=0;const t1=performance.now();
      for(;i<N0||(i<NM&&o.more&&o.more(i/fps));i++){chk();
        const t=i/fps,f=Math.floor(Math.min(t,dur-.5/cf)*cf+1e-4);let sp=null,s0=0;
        if(f!==last){s0=performance.now();sp=seek(v,Math.min((f+.5)/cf,Math.max(0,v.duration-.001)));sp.catch(()=>{});}   // spulen, während das Tool rechnet
        if(o.step)await o.step(t);
        if(sp){await sp;let z=grab();
          // Safari meldet „fertig gespult“ manchmal, bevor das neue Bild da ist (v637: 3 von 150 Bildern zu früh). Exakt gleiches Bild → kurz warten und nochmal holen.
          for(let r=0;r<3&&z===ls;r++){await wait(12);z=grab();if(z!==ls)stale++;}
          if(z===ls)same++;ls=z;last=f;seeks++;sk+=performance.now()-s0;}
        x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.drawImage(base,0,0);x.save();await o.draw(x,t,base);x.restore();
        const fr=new VideoFrame(c,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)});en.encode(fr,{keyFrame:i%(fps*2)===0});fr.close();
        while(en.encodeQueueSize>4&&!err)await wait(2);
        if(i%6===0){o.prog&&o.prog(Math.min(1,i/N0),c,(performance.now()-t1)/1000);await wait(0);}}
      await en.flush();chk();pack();const N=i;if(!avcC||V.length!==N)fail('Der Encoder lieferte '+V.length+' von '+N+' Bildern.');
      const vMs=performance.now()-t0,m=await mix(o,ac,Math.round(N/fps*sr)),name=(o.name||'Short')+'.mov';c.width=c.height=base.width=base.height=1;
      const file=new File(mov({V,G,avcC,cs,W,H,fps,A:m.A,sr}),name,{type:'video/quicktime'});
      return{file,info:{sec:N/fps,frames:N,took:(performance.now()-t0)/1000,video:vMs/1000,seek:sk/seeks,clipFps:cf,clipFrames:seeks,same,stale,voice:m.voice,cut:m.cut,warn:m.warn,codec:cfg.codec,W,H}};
    }finally{document.removeEventListener('visibilitychange',vis);try{if(en&&en.state!=='closed')en.close();}catch(e){}try{lock&&lock.release();}catch(e){}src.close();}}

  /* ---------- „🎞 Video erstellen“ für Werkzeuge mit HTML-Bühne (v640): Angeklagt, Szenario-Team, Ringe (Shorts) ----------
     Bühne läuft unsichtbar in der künstlichen Uhr (HBWCK), HBWPAINT zeichnet sie über das Clip-Bild. o:
     after = Element, hinter das der Knopf kommt · file() · name() · check() → Meldung, wenn es nicht geht · root = Bühne (540 × 960) · skip(el) = nicht zeichnen · clip = <video> der Bühne (Wackeln)
     fix(an) = Bühnengröße festsetzen · begin() = Ausgangszustand herstellen (echte Zeit) · start() = Uhr läuft · at(t,ms,ende) = Takt der Clip-Zeit · under/over(x,clipbild) = von Hand unter/über der Bühne zeichnen (1080 × 1920) · pend(t,dauer) = läuft noch etwas · busy() · end() = aufräumen · note() */
  const z=(n,k=1)=>n.toFixed(k).replace('.',',');
  function tool(o){const CK=window.HBWCK,d=document.createElement('div');d.className='hbw-vxb';
    d.innerHTML='<div class="bar"><button class="pri">🎞 Video erstellen</button></div><p class="hint">Rechnet Clip + getippten Ablauf + Töne als fertiges 9:16-Video. Keine Bildschirmaufnahme nötig.</p><video controls playsinline hidden></video><div class="bar"><button class="pri" hidden>⇪ Teilen / Sichern</button></div>';
    o.after.after(d);const[go,sh]=d.querySelectorAll('button'),say=m=>{d.querySelector('p').textContent=m;},vd=d.querySelector('video'),O=document.createElement('div');O.className='hbw-vxo';O.hidden=true;
    O.innerHTML='<canvas width="270" height="480"></canvas><b></b><div class="b"><i></i></div><p>App offen und Bildschirm an lassen.</p><button>✕ Abbrechen</button>';document.body.appendChild(O);const ob=O.querySelector('b'),oi=O.querySelector('i'),oc=O.querySelector('canvas').getContext('2d');
    const St={on:false,stop:false,file:null,url:null,info:null};O.querySelector('button').onclick=()=>{St.stop=true;ob.textContent='Breche ab …';};
    sh.onclick=async()=>{const f=St.file;if(!f)return;try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return;}}catch(e){if(e&&e.name==='AbortError')return;}const a=document.createElement('a');a.href=St.url;a.download=f.name;document.body.appendChild(a);a.click();a.remove();};
    go.onclick=async()=>{if(St.on||CK.t!=null)return;const no=o.check();if(no)return say('⚠ '+no);St.on=true;St.stop=false;sh.hidden=vd.hidden=true;say('');oi.style.width='0';ob.textContent='Bereite vor …';oc.fillStyle='#111';oc.fillRect(0,0,270,480);O.hidden=false;
      let P=null,over=null,dur=0;const note=o.note&&o.note();
      try{const r=await run({file:o.file(),W:1080,H:1920,fps:window.__vxFps||60,name:o.name(),stop:()=>St.stop,
          prog:(p,c,s)=>{const q=s/p*(1-p);ob.textContent=St.stop?'Breche ab …':p>=1?'Letzte Schritte und Ton …':`${Math.round(p*100)} %`+(p>.03?` · noch ca. ${q>90?Math.ceil(q/60)+' min':Math.ceil(q)+' s'}`:'');oi.style.width=p*100+'%';oc.drawImage(c,0,0,270,480);},
          prep:async(ac,q)=>{dur=q;o.root.classList.add('hbw-vxs');o.fix(true);await o.begin();P=window.HBWPAINT.make(o.root,{skip:o.skip,now:()=>CK.performance.now()});
            const c=document.createElement('canvas');c.width=108;c.height=192;await P.frame(c.getContext('2d'));P.reset();   // Bilder und Schriften einmal anfordern
            await document.fonts.ready;if(St.stop)return;CK.start(o.root,CK.audio(ac));o.start();},
          step:t=>{const ms=CK.t0+t*1000;return CK.frame(ms,()=>o.at(t,ms,t>=dur));},
          draw:async(x,t,base)=>{const v=o.clip,m=v&&getComputedStyle(v).transform;if(m&&m!=='none'){const q=new DOMMatrix(m),f=1080/v.offsetWidth;x.fillStyle='#000';x.fillRect(0,0,1080,1920);x.save();x.translate(540,960);x.transform(q.a,q.b,q.c,q.d,q.e*f,q.f*f);x.drawImage(base,-540,-960);x.restore();}
            if(o.under)o.under(x,base);x.save();await P.frame(x);x.restore();if(o.over)o.over(x,base);if(window.__vxT)await window.__vxT(t,x.canvas,o.root);},   // __vxT nur für test/vx3.py
          more:t=>{if(o.pend(t,dur)){over=1;return true;}if(over==null)return false;over=over===1?t+1.2:over;return t<over;}});   // Schritte am Clipende laufen zu Ende, danach 1,2 s stehen lassen
        St.file=r.file;if(St.url)URL.revokeObjectURL(St.url);St.url=URL.createObjectURL(r.file);vd.src=St.url;vd.hidden=sh.hidden=false;const i=r.info;St.info=i;if(P.unsup.size)console.warn('Maler:',[...P.unsup].join(', '));
        say(`✓ Fertig: ${z(i.sec)} s Video in ${z(i.took,0)} s gerechnet · ${z(r.file.size/1e6,0)} MB · Clip ${z(i.clipFps,0)} B/s · ${Math.round(i.seek)} ms je Clip-Bild · nachgeholt ${i.stale} · doppelt ${i.same} von ${i.clipFrames} · Ton-Ausgleich ${i.cut}`+(i.warn?' · ⚠ '+i.warn:'')+(i.voice?` · ⚠ Clip-Ton fehlt (${i.voice})`:'')+(P.missing?' · ⚠ Ein Bild ließ sich nicht laden':'')+(note?' · ⚠ '+note:''));}
      catch(e){if(!St.stop)console.error(e);say(St.stop?'Abgebrochen.':'⚠ Ging nicht: '+(e&&e.message||e)+(e&&e.own?'':' – bitte Bescheid geben.'));}
      finally{try{if(CK.t!=null)for(let k=0;k<400&&o.busy();k++)await CK.frame(CK.t+100);}catch(e){console.error(e);}CK.stop();if(P)P.free();
        try{o.root.classList.remove('hbw-vxs');o.fix(false);await o.end();}catch(e){console.error(e);}O.hidden=true;St.on=false;if(!vd.hidden)vd.scrollIntoView({block:'center',behavior:'smooth'});}};
    St.go=go;St.cancel=()=>{if(St.on)St.stop=true;};return St;}
  // Werkzeuge aus dem HBW-Grundgerüst (Clip-Takt: T.clipSim)
  function hbw(T,o){const sim=T.clipSim,St=tool({after:T.$('cBox'),file:()=>T.clipFile(),name:o.name,root:T.stage,clip:T.stage.querySelector('.hbw-clip'),skip:e=>e.tagName==='VIDEO'||e.classList.contains('hbw-safe')||e.classList.contains('hbw-bgHost')||e.classList.contains('hbw-vig')||e.classList.contains('hbw-still'),
      check:()=>!T.clipFile()?'Erst oben einen Clip laden.':T.fmt!=='shorts'?'Geht nur im Shorts-Format.':T.busy||T.autoOn||T.clipBusy()?'Erst den laufenden Ablauf stoppen.':!sim.ready()?'Erst „Zeiten mittippen“ – daraus entsteht das Video.':o.check?o.check():null,
      fix:on=>{T.fix=on?[540,960]:null;T.fit();},begin:async()=>{if(o.begin)await o.begin();await T.reset2();},start:()=>sim.start(),at:(t,ms,end)=>sim.at(t,ms,end),
      pend:(t,dur)=>{if(sim.pend())return true;if(t<=dur+.02){sim.at(t,window.HBWCK.t,true);return sim.pend();}return false;},busy:()=>T.busy,end:async()=>{sim.stop();await T.reset2();if(o.end)await o.end();},
      note:()=>{const m=sim.miss();return m?m+' Schritt(e) ohne Zeit fehlen im Video':'';}});T.onActive(on=>{if(!on)St.cancel();});return T.vx=St;}
  return{run,tool,hbw};
})();
