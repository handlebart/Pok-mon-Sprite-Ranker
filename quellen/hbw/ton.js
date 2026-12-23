/* Ton aus Video (v632): kopiert die AAC-Tonspur eines Videos (MOV/MP4) unverändert in eine M4A – nichts wird neu kodiert, also auch kein Knistern durch Umwandeln.
   Gelesen werden nur das Inhaltsverzeichnis (moov) und die Tonstücke, nie das ganze Video → wenig Speicher auch bei mehreren GB. */
(function(){
  const KEY='ton',esc=HBW.esc,view=document.createElement('div');view.id=KEY+'View';view.className='app-view hidden-view hbw-view';
  view.innerHTML=`<button class="menu-back-button">← Tools</button><div class="hbw-root"><div class="hbw-ctrl ton-ctrl">
    <section class="grp"><h2>Ton aus Video</h2><p class="hint">Holt den Originalton als M4A heraus, ohne ihn neu umzuwandeln. Mehrere Videos auf einmal gehen auch.</p>
      <div class="bar"><button class="pri big" id="ton-pick">🎬 Videos wählen</button><button id="ton-all" hidden>⇪ Alle teilen / sichern</button><button id="ton-clear" hidden>Liste leeren</button></div>
      <input type="file" id="ton-file" accept="video/*,video/quicktime,video/mp4,.mov,.mp4,.m4v" multiple hidden></section>
    <div id="ton-list"></div></div></div>`;
  document.body.insertBefore(view,document.getElementById('hbwAnchor'));
  view.querySelector('.menu-back-button').onclick=()=>showMainAppView('menu');
  const $=id=>document.getElementById('ton-'+id),L=[];let busy=false;

  /* ---------- MOV/MP4 lesen ---------- */
  const fail=m=>{const e=new Error(m);e.own=1;throw e;};
  const read=async(f,a,n)=>new DataView(await f.slice(a,a+n).arrayBuffer());
  const typ=(d,o)=>String.fromCharCode(d.getUint8(o),d.getUint8(o+1),d.getUint8(o+2),d.getUint8(o+3));
  const u64=(d,o)=>d.getUint32(o)*4294967296+d.getUint32(o+4);
  // Kästen (Atome) zwischen a und b: {t, a = Anfang, d = Inhalt, e = Ende}
  function boxes(v,a,b){const r=[];while(a+8<=b){let n=v.getUint32(a),h=8;const t=typ(v,a+4);if(n===1){if(a+16>b)break;n=u64(v,a+8);h=16;}else if(n===0)n=b-a;if(n<h||a+n>b)break;r.push({t,a,d:a+h,e:a+n});a+=n;}return r;}
  const kid=(v,p,...path)=>{for(const t of path){p=p&&boxes(v,p.d,p.e).find(x=>x.t===t);}return p||null;};
  async function moov(f){let p=0,frag=false;while(p+8<=f.size){const d=await read(f,p,16);if(d.byteLength<8)break;let n=d.getUint32(0);const t=typ(d,4);if(n===1&&d.byteLength>=16)n=u64(d,8);else if(n===0)n=f.size-p;if(n<8)break;
      if(t==='moov'){if(n>2e8)break;return read(f,p,n);}if(t==='moof')frag=true;p+=n;}
    fail(frag?'Dieses Videoformat (Streaming-MP4) geht leider nicht.':'Kein lesbares MOV/MP4-Video.');}
  // esds steht in MOV-Dateien meist in einem „wave“-Kasten, in MP4 direkt im Eintrag
  function esdsOf(v,a,e){const ver=v.getUint16(a+16),q=ver===1?52:ver===2?72:36;for(const o of[q,36]){for(const b of boxes(v,a+o,e)){if(b.t==='esds')return b;if(b.t==='wave'){const w=boxes(v,b.d,b.e).find(x=>x.t==='esds');if(w)return w;}}}return null;}
  function track(v){const root={d:8,e:v.byteLength},hd=v.getUint32(0)===1?16:8;root.d=hd;const other=[];
    for(const tk of boxes(v,root.d,root.e).filter(b=>b.t==='trak')){const md=kid(v,tk,'mdia'),h=kid(v,md,'hdlr');if(!h||typ(v,h.d+8)!=='soun')continue;
      const st=kid(v,md,'minf','stbl'),sd=kid(v,st,'stsd');if(!sd)continue;const a=sd.d+8,e=a+v.getUint32(a),t=typ(v,a+4);
      if(t!=='mp4a'){other.push(t.trim());continue;}const es=esdsOf(v,a,e);if(!es)continue;
      return{tk,md,st,es,mvhd:kid(v,root,'mvhd'),ch:v.getUint16(a+24),sr:v.getUint16(a+32),ver:v.getUint16(a+16),a};}
    fail(other.length?'Der Ton ist nicht als AAC gespeichert ('+other.join(', ')+') – das geht hier noch nicht.':'In diesem Video ist keine Tonspur.');}

  /* ---------- M4A schreiben ---------- */
  const enc=t=>[...t].map(c=>c.charCodeAt(0)),U4=n=>[n>>>24&255,n>>>16&255,n>>>8&255,n&255],U2=n=>[n>>8&255,n&255];
  const cat=p=>{let n=0;for(const x of p)n+=x.length;const r=new Uint8Array(n);n=0;for(const x of p){r.set(x,n);n+=x.length;}return r;};
  const box=(t,...p)=>{const b=cat(p);return cat([U4(b.length+8),enc(t),b]);};
  const u32s=a=>{const d=new DataView(new ArrayBuffer(a.length*4));a.forEach((x,i)=>d.setUint32(i*4,x));return new Uint8Array(d.buffer);};
  async function convert(f,prog){
    const v=await moov(f),T=track(v),raw=b=>new Uint8Array(v.buffer,b.a,b.e-b.a),sub=(p,t)=>{const b=kid(v,p,t);if(!b)fail('Die Tonspur ist unvollständig.');return b;};
    // Zeitangaben: Kopf der Spur (Version 0 oder 1)
    const times=b=>v.getUint8(b.d)===1?{ts:v.getUint32(b.d+20),du:u64(v,b.d+24)}:{ts:v.getUint32(b.d+12),du:v.getUint32(b.d+16)};
    const mv=times(T.mvhd),mdT=times(sub(T.md,'mdhd')),th=sub(T.tk,'tkhd'),tkDu=v.getUint8(th.d)===1?u64(v,th.d+28):v.getUint32(th.d+20);
    // Größen je Tonpaket, Pakete je Stück, Lage der Stücke im Video
    const sz=sub(T.st,'stsz'),fix=v.getUint32(sz.d+4),ns=v.getUint32(sz.d+8),size=i=>fix||v.getUint32(sz.d+12+i*4);
    const c4=kid(v,T.st,'stco'),c8=kid(v,T.st,'co64'),co=c4||c8;if(!co||!ns)fail('Die Tonspur ist leer.');
    const nc=v.getUint32(co.d+4),off=i=>c4?v.getUint32(co.d+8+i*4):u64(v,co.d+8+i*8),sc=sub(T.st,'stsc'),nsc=v.getUint32(sc.d+4),S=[];
    for(let i=0;i<nsc;i++)S.push([v.getUint32(sc.d+8+i*12),v.getUint32(sc.d+12+i*12)]);
    const ck=[];let s=0,j=0;for(let c=0;c<nc&&s<ns;c++){while(j+1<nsc&&S[j+1][0]<=c+1)j++;let n=0;for(let k=0;k<S[j][1]&&s<ns;k++)n+=size(s++);ck.push([off(c),n]);}
    if(s!==ns)fail('Die Tonspur ist unvollständig.');
    // nur die Tonstücke lesen; dicht beieinander liegende in einem Zug
    const data=[];let tot=0,last=0;for(let i=0;i<ck.length;){let k=i,end=ck[i][0]+ck[i][1];while(k+1<ck.length&&ck[k+1][0]>=end&&ck[k+1][0]-end<32768&&ck[k+1][0]-ck[i][0]<4e6){k++;end=ck[k][0]+ck[k][1];}
      const a0=ck[i][0],b=new Uint8Array(await f.slice(a0,end).arrayBuffer());if(b.length!==end-a0)fail('Das Video ist abgeschnitten (Ton endet zu früh).');
      for(;i<=k;i++){const o=ck[i][0]-a0;data.push(b.slice(o,o+ck[i][1]));tot+=ck[i][1];}
      if(performance.now()-last>120){last=performance.now();prog(i/ck.length);await new Promise(r=>setTimeout(r));}}
    const mat=[0x10000,0,0,0,0x10000,0,0,0,0x40000000],big=x=>Math.min(4294967295,Math.round(x)),ch=T.ver===2?2:T.ch,sr=T.ver===2?mdT.ts:T.sr;
    const mvhd=box('mvhd',u32s([0,0,0,mv.ts,big(tkDu),0x10000]),U2(256),new Uint8Array(10),u32s(mat),new Uint8Array(24),U4(2));
    const tkhd=box('tkhd',u32s([7,0,0,1,0,big(tkDu),0,0]),U2(0),U2(0),U2(256),U2(0),u32s(mat),u32s([0,0]));
    const ed=kid(v,T.tk,'edts'),mdhd=box('mdhd',u32s([0,0,0,mdT.ts,big(mdT.du)]),U2(0x55c4),U2(0)),hdlr=box('hdlr',u32s([0,0]),enc('soun'),new Uint8Array(12),enc('SoundHandler\0'));
    const entry=box('mp4a',new Uint8Array(6),U2(1),new Uint8Array(8),U2(ch),U2(16),U4(0),U2(sr),U2(0),raw(T.es));
    const stsc=u32s([0,nsc,...S.flatMap(x=>[x[0],x[1],1])]);
    const build=base=>{let o=base;const pos=ck.map(c=>{const p=o;o+=c[1];return p;});
      const stbl=box('stbl',box('stsd',u32s([0,1]),entry),raw(sub(T.st,'stts')),box('stsc',stsc),raw(sz),box('stco',u32s([0,pos.length]),u32s(pos)));
      return box('moov',mvhd,box('trak',tkhd,...(ed?[raw(ed)]:[]),box('mdia',mdhd,hdlr,box('minf',box('smhd',u32s([0,0])),box('dinf',box('dref',u32s([0,1]),box('url ',U4(1)))),stbl))));};
    const ftyp=box('ftyp',enc('M4A '),U4(0),enc('M4A mp42isom')),len=build(0).length;
    const name=(f.name||'Video').replace(/\.[^.]*$/,'')+'.m4a';
    return{file:new File([ftyp,build(ftyp.length+len+8),new Uint8Array([...U4(tot+8),...enc('mdat')]),...data],name,{type:'audio/mp4'}),dur:mdT.du/mdT.ts,sr,ch};
  }

  /* ---------- Bedienung ---------- */
  const mb=n=>(n/1e6).toFixed(n<1e7?1:0).replace('.',',')+' MB',ms=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  async function share(files){try{if(navigator.canShare&&navigator.canShare({files})){await navigator.share({files});return;}}catch(e){if(e&&e.name==='AbortError')return;}
    for(const f of files){const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);}}
  function row(it){const e=it.el;e.className='grp ton-it'+(it.err?' bad':it.r?' ok':'');
    if(it.err){e.innerHTML=`<b>${esc(it.f.name)}</b><p class="hint">⚠ ${esc(it.err)}</p>`;return;}
    if(!it.r){e.innerHTML=`<b>${esc(it.f.name)}</b><p class="hint">${it.p==null?'wartet …':'Ton wird kopiert …'}</p><div class="ton-bar"><i style="width:${(it.p||0)*100}%"></i></div>`;return;}
    e.innerHTML=`<b>${esc(it.r.file.name)}</b><p class="hint">${ms(it.r.dur)} · ${mb(it.r.file.size)} · ${it.r.sr/1000} kHz · ${it.r.ch===1?'Mono':'Stereo'}</p><audio controls preload="metadata" src="${it.url}"></audio><div class="bar"><button class="pri">⇪ Teilen / Sichern</button></div>`;
    e.querySelector('button').onclick=()=>share([it.r.file]);}
  function ui(){const ok=L.filter(x=>x.r).length;$('all').hidden=busy||ok<2;$('clear').hidden=busy||!L.length;$('pick').disabled=busy;}
  $('pick').onclick=()=>$('file').click();
  $('all').onclick=()=>share(L.filter(x=>x.r).map(x=>x.r.file));
  $('clear').onclick=()=>{L.forEach(x=>{x.el.remove();if(x.url)URL.revokeObjectURL(x.url);});L.length=0;ui();};
  $('file').onchange=async()=>{const fs=[...$('file').files];if(!fs.length||busy)return;busy=true;
    const neu=fs.map(f=>{const it={f,el:document.createElement('section')};$('list').appendChild(it.el);row(it);L.push(it);return it;});ui();
    for(const it of neu){it.p=0;row(it);try{it.r=await convert(it.f,p=>{it.p=p;const i=it.el.querySelector('.ton-bar i');if(i)i.style.width=p*100+'%';});it.url=URL.createObjectURL(it.r.file);}
      catch(e){it.err=e&&e.own?e.message:'Das Video ließ sich nicht lesen ('+(e&&e.message||e)+').';}row(it);}
    $('file').value='';busy=false;ui();};
  window.HBW_VIEWS[KEY]=view.id;
  window.HBW_ACT[KEY]=on=>{if(!on)view.querySelectorAll('audio').forEach(a=>a.pause());};
})();
