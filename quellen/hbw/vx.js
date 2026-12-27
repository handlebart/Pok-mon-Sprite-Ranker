/* Video-Export (v637, Idee des Nutzers): Kamera-Clip = unterste Ebene, Einblendungen Bild für Bild darüber, Ton neu gemischt → fertige Videodatei statt Bildschirmaufnahme.
   Nicht live mitgeschnitten: jedes Bild wird in Ruhe gerechnet, Ruckler des Geräts landen nicht im Video.
   Datei = MOV mit H.264 (VideoEncoder) + unkomprimiertem Ton (PCM „sowt“). PCM bewusst: braucht keinen AudioEncoder (erst Safari 26) und hat keinen Versatz am Anfang.
   HBWVX.run({file,dur,W,H,fps,draw(x,t,frei),sound(offlineCtx),prog(0–1),stop()}) → {file,info}. */
window.HBWVX=(()=>{
  const fail=m=>{const e=new Error(m);e.own=1;throw e;};
  /* ---------- MOV schreiben ---------- */
  const enc=t=>[...t].map(c=>c.charCodeAt(0)),U4=n=>[n>>>24&255,n>>>16&255,n>>>8&255,n&255],U2=n=>[n>>8&255,n&255];
  const cat=p=>{let n=0;for(const x of p)n+=x.length;const r=new Uint8Array(n);n=0;for(const x of p){r.set(x,n);n+=x.length;}return r;};
  const box=(t,...p)=>{const b=cat(p);return cat([U4(b.length+8),enc(t),b]);};
  const u32s=a=>{const d=new DataView(new ArrayBuffer(a.length*4));a.forEach((x,i)=>d.setInt32(i*4,x|0));return new Uint8Array(d.buffer);};
  const runs=a=>{const r=[];for(const x of a){const l=r[r.length-1];if(l&&l[1]===x)l[0]++;else r.push([1,x]);}return r;};
  // V = [{d,key,pts}] in Reihenfolge des Encoders, pts in Bildern; A = Int16Array (Stereo, verschachtelt)
  function mov({V,avcC,cs,W,H,fps,A,sr}){
    const TS=fps*512,n=V.length,sh=Math.max(0,...V.map((f,i)=>i-f.pts)),ctts=V.map((f,i)=>(f.pts-i+sh)*512),mts=sr,vd=Math.round(n/fps*mts),na=A.length/2,pcm=new Uint8Array(A.buffer,A.byteOffset,A.byteLength);
    // je halbe Sekunde ein Stück Bild, dann ein Stück Ton
    const parts=[],vOff=[],aOff=[],vN=[],aN=[],q=Math.max(1,Math.round(fps/2));let at=0,s=0;
    for(let i=0;i<n;i+=q){vOff.push(at);let k=0;for(;k<q&&i+k<n;k++){parts.push(V[i+k].d);at+=V[i+k].d.length;}vN.push(k);
      const e=i+q>=n?na:Math.min(na,Math.round((i+q)/fps*sr));if(e>s){aOff.push(at);aN.push(e-s);const b=pcm.subarray(s*4,e*4);parts.push(b);at+=b.length;s=e;}}
    const mat=[0x10000,0,0,0,0x10000,0,0,0,0x40000000];
    const PR={bt709:1,bt470bg:5,smpte170m:6,bt2020:9,smpte432:12},TR={bt709:1,smpte170m:6,'iec61966-2-1':13},MX={bt709:1,bt470bg:5,smpte170m:6,'bt2020-ncl':9},c=cs||{};
    const tk=(id,w,h,vol,med)=>box('trak',box('tkhd',u32s([15,0,0,id,0,vd,0,0]),U2(0),U2(0),U2(vol),U2(0),u32s(mat),u32s([w<<16,h<<16])),...med);
    const el=(d,mt)=>box('edts',box('elst',u32s([0,1,d,mt,0x10000])));
    const md=(ts,du,ty,na2,hd,stbl)=>box('mdia',box('mdhd',u32s([0,0,0,ts,du]),U2(0x55c4),U2(0)),box('hdlr',U4(0),enc('mhlr'),enc(ty),new Uint8Array(12),[na2.length],enc(na2)),box('minf',hd,box('hdlr',U4(0),enc('dhlr'),enc('url '),new Uint8Array(12),[0]),box('dinf',box('dref',u32s([0,1]),box('url ',U4(1)))),stbl));
    const stsc=a=>{const r=[];a.forEach((x,i)=>{if(!i||a[i-1]!==x)r.push([i+1,x,1]);});return box('stsc',u32s([0,r.length,...r.flat()]));};
    const avc1=box('avc1',new Uint8Array(6),U2(1),new Uint8Array(16),U2(W),U2(H),u32s([0x480000,0x480000,0]),U2(1),new Uint8Array(32),U2(24),U2(65535),box('avcC',avcC),box('colr',enc('nclc'),U2(PR[c.primaries]||1),U2(TR[c.transfer]||1),U2(MX[c.matrix]||1)));
    const sowt=box('sowt',new Uint8Array(6),U2(1),new Uint8Array(8),U2(2),U2(16),U4(0),U2(sr),U2(0));
    const keys=V.map((f,i)=>f.key?i+1:0).filter(Boolean),cr=runs(ctts);
    const build=o=>box('moov',box('mvhd',u32s([0,0,0,mts,vd,0x10000]),U2(256),new Uint8Array(10),u32s(mat),new Uint8Array(24),U4(3)),
      tk(1,W,H,0,[el(vd,sh*512),md(TS,n*512,'vide','Video',box('vmhd',u32s([1]),new Uint8Array(8)),box('stbl',box('stsd',u32s([0,1]),avc1),box('stts',u32s([0,1,n,512])),
        ...(sh?[box('ctts',u32s([0,cr.length,...cr.flat()]))]:[]),box('stss',u32s([0,keys.length,...keys])),stsc(vN),box('stsz',u32s([0,0,n,...V.map(f=>f.d.length)])),box('stco',u32s([0,vOff.length,...vOff.map(x=>x+o)]))))]),
      tk(2,0,0,256,[el(Math.min(vd,na),0),md(sr,na,'soun','Ton',box('smhd',u32s([0,0])),box('stbl',box('stsd',u32s([0,1]),sowt),box('stts',u32s([0,1,na,1])),stsc(aN),box('stsz',u32s([0,4,na])),box('stco',u32s([0,aOff.length,...aOff.map(x=>x+o)]))))]));
    const ft=box('ftyp',enc('qt  '),U4(0x200),enc('qt  ')),ln=build(0).length;
    return[ft,build(ft.length+ln+8),new Uint8Array([...U4(at+8),...enc('mdat')]),...parts];}

  /* ---------- Ton ---------- */
  async function mix(o,sr){const N=Math.round(o.dur*sr),C=window.OfflineAudioContext||window.webkitOfflineAudioContext,ac=new C(2,N,sr);let voice='';
    try{const r=await window.HBW_TON.convert(o.file,()=>{});const b=await ac.decodeAudioData(await r.file.arrayBuffer());const n=ac.createBufferSource();n.buffer=b;n.connect(ac.destination);n.start(0);}
    catch(e){voice=e&&e.message||String(e);}   // Clip ohne lesbaren Ton: Video trotzdem erzeugen, aber melden
    o.sound(ac);const r=await ac.startRendering(),L=r.getChannelData(0),R=r.getChannelData(1),A=new Int16Array(N*2);
    const lim=x=>{const a=Math.abs(x);return a<=.9?x:Math.sign(x)*(.9+.1*Math.tanh((a-.9)/.1));};   // Stimme + Wusch: weich begrenzen statt übersteuern
    for(let i=0;i<N;i++){A[i*2]=Math.round(lim(L[i])*32767);A[i*2+1]=Math.round(lim(R[i])*32767);}
    return{A,voice};}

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

  async function run(o){const t0=performance.now(),W=o.W,H=o.H,fps=o.fps||60,src=open(o.file),v=src.v;let en=null,lock=null;
    try{try{lock=await navigator.wakeLock.request('screen');}catch(e){}
      const cfg=await codec(W,H,fps,o.bitrate||24e6);await src.ready;if(o.prep)await o.prep();
      const dur=Math.min(o.dur,isFinite(v.duration)?v.duration:o.dur),N=Math.max(1,Math.round(dur*fps));
      let cf=30;try{cf=await window.HBW_TON.fps(o.file)||30;}catch(e){}
      const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{alpha:false}),k=Math.max(W/v.videoWidth,H/v.videoHeight),w=v.videoWidth*k,h=v.videoHeight*k;
      // letztes Clip-Bild merken: bei 60 Bildern/s gehört ein 30er-Clip-Bild zu zwei Ausgabe-Bildern, gespult wird nur einmal
      const base=document.createElement('canvas');base.width=W;base.height=H;const bx=base.getContext('2d',{alpha:false});
      const sg=document.createElement('canvas');sg.width=sg.height=24;const sx=sg.getContext('2d',{willReadFrequently:true});let last=-1,ls='',seeks=0,same=0,sk=0;
      const V=[];let avcC=null,cs=null,err=null;
      en=new VideoEncoder({error:e=>{err=e;},output:(ch,m)=>{const d=new Uint8Array(ch.byteLength);ch.copyTo(d);V.push({d,key:ch.type==='key',pts:Math.round(ch.timestamp*fps/1e6)});
        const q=m&&m.decoderConfig;if(q&&q.description&&!avcC){const s=q.description;avcC=new Uint8Array(s instanceof ArrayBuffer?s.slice(0):s.buffer.slice(s.byteOffset,s.byteOffset+s.byteLength));cs=q.colorSpace;}}});
      en.configure(cfg);
      for(let i=0;i<N;i++){if(o.stop&&o.stop())fail('Abgebrochen.');if(err)throw err;
        const t=i/fps,f=Math.floor(t*cf+1e-4);
        if(f!==last){last=f;const s0=performance.now();await seek(v,Math.min((f+.5)/cf,Math.max(0,v.duration-.001)));sk+=performance.now()-s0;seeks++;bx.drawImage(v,(W-w)/2,(H-h)/2,w,h);
          // Fingerabdruck: liefert das Gerät beim Spulen immer wieder dasselbe Bild, soll man es in der Meldung sehen
          sx.drawImage(base,0,0,24,24);const g=sx.getImageData(0,0,24,24).data;let z='';for(let p=0;p<g.length;p+=4)z+=String.fromCharCode(g[p]+g[p+1]*256);if(z===ls)same++;ls=z;}
        x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.drawImage(base,0,0);x.save();o.draw(x,t);x.restore();
        const fr=new VideoFrame(c,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)});en.encode(fr,{keyFrame:i%(fps*2)===0});fr.close();
        while(en.encodeQueueSize>4&&!err)await wait(2);
        if(i%6===0){o.prog&&o.prog(i/N);await wait(0);}}
      await en.flush();if(err)throw err;if(!avcC||V.length!==N)fail('Der Encoder lieferte '+V.length+' von '+N+' Bildern.');
      c.width=c.height=base.width=base.height=1;
      const vMs=performance.now()-t0,sr=48000,m=await mix({...o,dur:N/fps},sr),name=(o.name||'Short')+'.mov';
      const file=new File(mov({V,avcC,cs,W,H,fps,A:m.A,sr}),name,{type:'video/quicktime'});
      return{file,info:{sec:N/fps,frames:N,took:(performance.now()-t0)/1000,video:vMs/1000,seek:sk/seeks,clipFps:cf,clipFrames:seeks,same,voice:m.voice,codec:cfg.codec,W,H}};
    }finally{try{if(en&&en.state!=='closed')en.close();}catch(e){}try{lock&&lock.release();}catch(e){}src.close();}}
  return{run};
})();
