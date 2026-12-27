/* ===== Künstliche Uhr für den Video-Export (v640) =====
   Normal ist alles die echte Zeit. Beim Export stellt HBWVX die Uhr Bild für Bild weiter (C.t): Zeitgeber, requestAnimationFrame und CSS-/WAAPI-Animationen
   laufen dann in dieser Zeit – egal, wie lange das Gerät je Bild rechnet. Werkzeuge nehmen am Anfang ihres Skripts
     const {setTimeout,clearTimeout,requestAnimationFrame,cancelAnimationFrame,performance}=window.HBWCK;
   und schreiben danach wie gewohnt. Custom-Shiny hat seine eigene, ältere Fassung (CK in cs.js). */
window.HBWCK=(function(){
  const w=window,P=w.performance,R={st:w.setTimeout.bind(w),ct:w.clearTimeout.bind(w),raf:w.requestAnimationFrame.bind(w),caf:w.cancelAnimationFrame.bind(w)};
  const C={t:null,t0:0,ac:null,root:null};let tm=[],rf=[],id=0,AN=new Map();
  C.performance={now:()=>C.t??P.now()};
  C.setTimeout=(fn,ms)=>{if(C.t==null)return R.st(fn,ms);const q={at:C.t+Math.max(0,+ms||0),id:++id,fn};tm.push(q);return -q.id;};   // negative Nummer = künstlicher Zeitgeber
  C.clearTimeout=n=>{if(n<0)tm=tm.filter(q=>q.id!==-n);else R.ct(n);};
  C.requestAnimationFrame=fn=>{if(C.t!=null){const q={id:++id,fn};rf.push(q);return -q.id;}return R.raf(t=>{if(C.t!=null)rf.push({id:++id,fn});else fn(t);});};
  C.cancelAnimationFrame=n=>{if(n<0)rf=rf.filter(q=>q.id!==-n);else R.caf(n);};
  C.sleep=ms=>new Promise(r=>C.setTimeout(r,ms));
  const mc=new MessageChannel();let wq=[];mc.port1.onmessage=()=>wq.splice(0).forEach(f=>f());
  C.rest=()=>new Promise(r=>{wq.push(r);mc.port2.postMessage(0);});   // Ketten aus await/then zu Ende laufen lassen
  /* Animationen der Bühne: anhalten und von Hand auf die künstliche Zeit setzen */
  function grab(){if(!C.root)return;for(const a of C.root.getAnimations({subtree:true})){if(AN.has(a)||a.playState==='finished'||a.playState==='paused'||!a.effect)continue;
    a.pause();const e=a.effect.getComputedTiming().endTime;AN.set(a,{b:C.t,end:C.t+(+e)});a.currentTime=0;}}
  function sync(){for(const[a,o]of AN){if(o.fin)continue;if(!a.effect||a.playState==='idle'){AN.delete(a);continue;}a.currentTime=Math.max(0,Math.min(C.t,o.end)-o.b);}}
  C.start=(root,ac)=>{C.root=root;C.ac=ac||null;tm=[];rf=[];AN=new Map();C.t0=C.t=P.now();grab();};
  C.frame=async function(ms,mid){grab();
    for(let g=0;g<4000;g++){let q=null,e=null;for(const x of tm)if(x.at<=ms&&(!q||x.at<q.at||x.at===q.at&&x.id<q.id))q=x;
      for(const[a,o]of AN)if(!o.fin&&o.end<=ms&&(!e||o.end<e[1].end))e=[a,o];
      if(!q&&!e)break;
      if(e&&(!q||e[1].end<=q.at)){C.t=Math.max(C.t,e[1].end);e[1].fin=1;try{if(e[0].playState!=='idle')e[0].finish();}catch(x){}}
      else{C.t=Math.max(C.t,q.at);tm.splice(tm.indexOf(q),1);try{q.fn();}catch(x){console.error(x);}}
      await C.rest();grab();}
    C.t=ms;if(mid){mid();await C.rest();grab();}
    const f=rf;rf=[];for(const q of f)try{q.fn(ms);}catch(x){console.error(x);}
    if(f.length)await C.rest();grab();sync();};
  C.stop=()=>{const f=rf,q=tm;for(const[a,o]of AN)if(!o.fin&&a.playState==='paused')try{a.play();}catch(x){}
    C.t=null;C.ac=null;C.root=null;rf=[];tm=[];AN=new Map();f.forEach(x=>C.requestAnimationFrame(x.fn));q.forEach(x=>R.st(x.fn,0));};
  C.busy=()=>tm.length>0;
  /* Ton-Kontext des Exports: nimmt Knoten des OfflineAudioContext, currentTime = künstliche Zeit seit Beginn */
  C.audio=ac=>new Proxy(ac,{get(o,k){if(k==='currentTime')return Math.max(0,(C.t-C.t0)/1000);if(k==='state')return'running';if(k==='resume')return()=>Promise.resolve();if(k==='__dead')return 0;const v=o[k];return typeof v==='function'?v.bind(o):v;}});
  return C;
})();
