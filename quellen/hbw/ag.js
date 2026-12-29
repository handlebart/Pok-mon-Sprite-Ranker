/* ===================== ANGEKLAGT (seit v619, seit v622 im Hauptmenü) =====================
   Short-Format „Diese 3 Pokémon gehören ins Gefängnis“: Pokémon stehen wegen ihrer eigenen Pokédex-Einträge vor Gericht.
   Ablauf (vom Nutzer): Pokémon stehen ab Sekunde 0 da → Gitter kracht runter → je Fall Akte (Polizeifoto + Delikt), Beweis (Schlüsselstelle
   erst geschwärzt), Strafe (Stempel), Ball (öffnet sich, saugt das Pokémon ein, Urteil = Ball) → alle hinter Gittern + Frage → Ausbruch,
   danach steht alles wieder wie im ersten Bild (Short läuft im Kreis).
   Prozesse (Presets) als Trio (bis 3 Pokémon) oder Einzelfall (n:1, v634) in hbw-angeklagt, je Pokémon 1–3 Beweise (b/e + weitere in b2). Kamera-Clip liegt die ganze Zeit darunter (clipBg + clipPre). */
(function(){
  const {setTimeout,clearTimeout,performance}=window.HBWCK;   // echte Zeit, im Video-Export die künstliche Uhr (clock.js)
  const T=HBW.create({key:'angeklagt',title:'Angeklagt',icon:'⚖️',menu:true,autoSec:1.4,clip:true,clipBg:true,clipPre:true,
    desc:'Pokémon vor Gericht – angeklagt wegen ihrer eigenen Pokédex-Einträge. Nur Shorts.'});
  const E=HBW.esc,$=T.$,W=ms=>window.HBWCK.sleep(ms);
  {const st=document.createElement('style');st.textContent=`@font-face{font-family:'AgType';src:url(${window.AG_FONT}) format('woff2');font-display:block}`;document.head.appendChild(st);}
  /* ---------- Pokémon (eingebaute Daten aus kqdata.js: Name, Größe) ---------- */
  const ALL=window.KQ_DATA.map(r=>({id:r[0],n:r[1],h:r[2]/10})),BY=new Map(ALL.map(p=>[p.id,p]));
  const nm=id=>BY.has(id)?BY.get(id).n:'#'+id;
  /* ---------- Bälle = Urteile ---------- */
  const BL={bew:{n:'Bewährungsball',s:'auf Bewährung',c:'#ffd02e'},knast:{n:'Knastball',s:'im Knastball',c:'#ff7a1a'},hoch:{n:'Hochsicherheitsball',s:'im Hochsicherheitsball',c:'#ff3b30'},frei:{n:'Freispruchball',s:'unschuldig',c:'#ffd54a'}};
  const BK=Object.keys(BL);
  /* ---------- Vorgemerkte Fälle (Belege 21.12.2026 in der PokéAPI geprüft); *…* = geschwärzte Stelle.
     [Nr, Delikt, Beweis, Edition, Strafe, Ball, Entlastung, Edition, [weitere Beweise – nur im Einzelfall übernommen, stehen vor dem Hauptbeweis]] ---------- */
  const LIB=[
    [702,'Stromdiebstahl','Fällt die *Stromrechnung* mal unerwartet hoch aus, ist *Dedenne schuld.*','Ultrasonne','6 Monate','bew'],
    [130,'Brandstiftung','In alten Schriften wird von einem Garados berichtet, das *ein Dorf niedergebrannt* haben soll, in dem ein Streit ausgebrochen war.','Leuchtende Perle','20 Jahre','knast','','',[['Aufzeichnungen belegen, dass die *Zerstörungswut* dieses Pokémon *einen ganzen Monat* anhalten kann.', 'Alpha Saphir'], ['Es hat Aufzeichnungen zufolge in alten Zeiten *ganze Städte in Schutt und Asche* gelegt.', 'Let’s Go, Pikachu!']]],
    [94,'Mord','Gengar *raubt Menschen das Leben,* um einen Begleiter an seiner Seite zu haben, der wie es selbst einmal ein Mensch war.','Mond','Lebenslang','hoch','','',[['Es versteckt sich im Schatten der Menschen und *absorbiert deren Wärme,* sodass die Menschen frieren.', 'Y'], ['*Unartige Kinder holt sich Gengar.* So heißt es weltweit in mündlichen Überlieferungen.', 'Ultrasonne']]],
    [509,'Trickdiebstahl','Lenkt Leute mit seinem süßen Verhalten ab und *stiehlt ihnen ihr Hab und Gut,* nur um ihren verdutzten Blick zu sehen.','Schwarz 2','2 Jahre','knast'],
    [215,'Bandenraub','Diese raffinierten Pokémon arbeiten bisweilen zu zweit, um *Nester auszurauben.* Während eines die Eltern weglockt, *holt sich das andere die Eier.*','Purpur','5 Jahre','knast','','',[['Dieses äußerst grausame Pokémon stellt seinen Angriff erst dann ein, wenn *der Gegner sich nicht mehr rührt.*', 'Leuchtende Perle']]],
    [425,'Kindesentführung','Es heißt, dass es kleine Kinder an die Hand nehme und *ins Jenseits zerre.*','Sonne','Freispruch','frei','Es versucht, Kinder an der Hand ins Jenseits zu zerren, wird jedoch letztlich stets *von ihnen durch die Gegend gezogen.*','Leuchtende Perle',[['So manches *kleine Kind soll schon verschwunden sein,* weil es ein Driftlon festhielt, das es mit einem Ballon verwechselt hatte.', 'Karmesin'], ['Sein runder Körper ist mit vielen Seelen gefüllt. Jedes Mal, wenn es *jemanden entführt, wird es größer.*', 'Ultrasonne']]],
    [593,'Piraterie','Dringt ein Schiff in sein Revier ein, *bringt es dieses zum Kentern* und saugt die *Lebensenergie aus der Besatzung.*','Schwarz','30 Jahre','hoch','','',[['Es heißt, am Meeresboden gebe es *einen Palast aus Schiffen, die es versenkt hat.*', 'Schwarz 2'], ['Man sagt, es würde *Menschen in die Tiefen des Meeres hinabzerren* und ihnen das Leben rauben.', 'Ultramond']]],
    [478,'Serientäter','Menschen und Pokémon, die ihm gefallen, *friert es mit eisiger Luft ein.* Dann nimmt es sie mit in seinen Bau und *stellt sie dort aus.*','Karmesin','Lebenslang','hoch','','',[['Legenden zufolge belegt es Männer, die Böses tun, mit einem *tödlichen Fluch.*', 'Legenden: Arceus'], ['Es frisst am liebsten *Männerseelen.*', 'Mond']]],
    [430,'Bandenchef','Untergebene Kramurx, die beim Beutefang versagen und Kramshef damit enttäuschen, *jagt es bis ans Ende der Welt,* um sie zu bestrafen.','Mond','Lebenslang','hoch'],
    [687,'Drahtzieher','Seine hypnotischen Kräfte sind unfassbar stark. Hat es sich ein Opfer gefügig gemacht, *verliert dieses jegliche Erinnerung* an den Vorfall.','Karmesin','15 Jahre','hoch','','',[['Man erzählt sich, dass die hypnotischen Kräfte dieses Pokémon mit einigen *geschichtsträchtigen Ereignissen* in Verbindung stehen.', 'Schild']]],
    [97,'Entführung','Es trägt ein Pendel. Man berichtet von einem Vorfall, bei dem es *ein Kind mitnahm,* das es zuvor hypnotisiert hatte.','X','1 Jahr','bew','Manchmal *unterstützt es das medizinische Personal* in Krankenhäusern, wenn Patienten an Schlaflosigkeit leiden.','Ultramond',[['Wenn es hungrig ist, versetzt es die Menschen, die es trifft, in Schlaf, *um ihre Träume zu fressen.*', 'HeartGold']]],
    [859,'Einbruch','Es *schleicht sich in Häuser ein* und geht dort auf *Diebeszug.*','Schild','3 Jahre','knast'],
    [778,'Mord','Ein Trainer, der durch einen Windstoß Mimigmas wahre Gestalt unter seinem Lumpen erblickte, *starb am selben Abend einen qualvollen Tod.*','Ultramond','10 Jahre','bew','Es versteckt seine schreckliche Gestalt unter einem Lumpen, um sich Menschen und anderen Pokémon zu nähern. *Oft fühlt es sich einsam.*','Mond',[['Niemand weiß, wie es wirklich aussieht. Ein Forscher, der unter seinen Lumpen blickte, soll sich *buchstäblich zu Tode erschreckt* haben.','Sonne']]],
    [608,'Seelenraub','Es *streift durch Krankenhäuser* und wartet darauf, *dass Menschen verscheiden.*','Purpur','25 Jahre','hoch','','',[['Es gibt sich als Lampe aus und lungert in Städten herum. Entdeckt es einen Menschen, *dessen Todesstunde naht, folgt es ihm leise.*','Schild'],['Es erscheint im Augenblick des Todes und *verschlingt die Seele des Verblichenen* sofort, nachdem sie den Körper verlassen hat.','Karmesin']]],
    [709,'Menschenfresser','Es wird dafür gefürchtet, *Menschen zu fressen,* die Bäume im Wald fällen.','Schwert','Lebenslang','hoch','Es ist *nett zu allen Lebewesen,* die im Wald leben.','Sonne',[['Wer einen Baum im Wald eines Trombork fällt, wird *tödlich verflucht.*','Mond']]],
    [93,'Mordversuch','Dieses Pokémon wird versuchen, *an dir zu lecken und dein Leben zu stehlen.*','Omega Rubin','15 Jahre','hoch','','',[['In mondlosen Nächten sucht es nach Opfern, die es *mit einem Fluch belegen* kann.','Ultrasonne']]],
    [607,'Seelenraub','Es entzündet ein Licht und gibt vor, anderen den Weg zu weisen, doch eigentlich *saugt es ihnen dabei die Lebensenergie aus.*','Purpur','12 Jahre','knast','','',[['Wer vom Weg abkommt, wird von ihm *an der Hand genommen und ins Jenseits gelockt.*','Schwert']]],
    [609,'Seelenraub','Es *saugt die Seelen seiner Opfer aus und verbrennt sie.*','Schwarz','Lebenslang','hoch'],
    [292,'Seelendiebstahl','Ein weggeworfener Käferpanzer, der zum Leben erwachte. Schaut man hinein, *stiehlt es einem die Seele.*','Diamant','9 Jahre','knast'],
    [302,'Seelendiebstahl','Es ist gefürchtet, da man sagt, *es stehle die Seelen der Menschen,* wenn seine Edelsteinaugen furchterregend funkeln.','Mond','9 Jahre','knast'],
    [679,'Mordversuch','Es wickelt ein blaues Tuch um den Arm von Menschen, die seinen Schwertgriff ergreifen, und *absorbiert deren Lebensenergie, bis sie zusammenbrechen.*','Y','18 Jahre','hoch'],
    [770,'Serientäter','Kleine Pokémon *verschluckt es lebendig* und saugt ihnen die Lebensenergie aus.','Ultrasonne','Lebenslang','hoch'],
    [1013,'Hinterhalt','Es *gibt sich als Tee aus* und versucht jenen, die es versehentlich trinken, *die Lebensenergie auszusaugen.*','Karmesin','4 Jahre','bew','Allerdings wird es *oft durchschaut.*','Karmesin'],
    [711,'Entführung','In Neumondnächten klopft Pumpdjinn an die Eingangstüren der Häuser. *Wer sie ihm öffnet,* wird von ihm *ins Jenseits entführt.*','Schild','20 Jahre','hoch'],
    [477,'Auftragsentführung','Über Radiowellen empfängt es *Befehle aus dem Jenseits, Menschen und Pokémon zu entführen.*','Schwert','25 Jahre','hoch','In seltenen Fällen nimmt es *versehentlich* auch jene mit, deren Zeit noch nicht gekommen ist.','Legenden: Arceus',[['Es verschluckt Beute im Ganzen mit dem Maul an seinem Bauch, *verspeist aber nur ihre Seele.* Den Körper *spuckt es wieder aus.*','Schild']]],
    [575,'Kindesentführung','Es *lullt Kinder mittels Hypnose in den Schlaf und entführt sie.*','Karmesin','20 Jahre','hoch'],
    [355,'Verschleppung','Man sagt, es suche sich *unartige Kinder und verschleppe sie* nachts an einen unbekannten Ort.','HeartGold','15 Jahre','knast','','',[['In tiefster Nacht durchstreift es auf der Suche nach Kindern die Stadt. *Ihre Lebensenergie ist seine Leibspeise.*','Karmesin']]],
    [55,'Selbstjustiz','Alten Legenden zufolge werden jene Menschen, die es wagen, seinen Fluss zu verschmutzen, von Entoron *ins Wasser gezerrt und entführt.*','Schild','2 Jahre','bew'],
    [615,'Verschleppung','Mit seinen Ketten aus Eis *friert es jeden ein,* der ihm über den Weg läuft. Dann *verschleppt es sein Opfer* an einen unbekannten Ort.','Schwert','16 Jahre','hoch'],
    [720,'Schlossdiebstahl','Legenden zufolge hat es einst *ein ganzes Schloss gestohlen,* weil es den darin versteckten Schatz für sich haben wollte.','Omega Rubin','50 Jahre','hoch'],
    [198,'Juwelenraub','Dieses Pokémon hat ein großes Interesse an allem, was funkelt und glitzert. *Es stiehlt auch Ringe von Frauen.*','Omega Rubin','3 Jahre','knast'],
    [52,'Diebstahl','Es liebt glitzernde, runde Gegenstände und *stiehlt diese bei jeder Gelegenheit.*','Let’s Go, Pikachu!','8 Monate','bew'],
    [828,'Diebstahl','Es *markiert heimlich die Beute,* auf die es ein Auge geworfen hat. Dann folgt es dem Geruch und *stiehlt sie,* wenn sich die Gelegenheit bietet.','Schwert','3 Jahre','knast'],
    [414,'Honigdiebstahl','Nachts fliegt es emsig umher und *stiehlt, während Wadribie schläft,* Honig aus dessen Nest.','Y','6 Monate','bew'],
    [589,'Muschelraub','Es *stiehlt die Muschel eines Schnuthelms* und vollendet damit seine Ganzkörperrüstung.','Schwert','2 Jahre','knast'],
    [959,'Plünderung','Es *schleppt alles mit sich nach Hause,* was ihm gefällt.','Purpur','4 Jahre','knast'],
    [780,'Brandstiftung','Wenn eines der Kinder, mit denen es befreundet ist, von jemandem gehänselt wird, sucht es *das Haus des Übeltäters auf und brennt es nieder.*','Ultrasonne','2 Jahre','bew','Es ist *sehr freundlich und liebt Kinder.* Häufig kommt es aus den Bergen herab in die Städte, um mit seinen kleinen Freunden zu spielen.','Mond'],
    [797,'Waldbrand','Diese Ultrabestie wurde dabei gesichtet, wie sie mithilfe des Gases, das aus ihren beiden Armen strömt, *große Waldflächen niederbrannte.*','Mond','30 Jahre','hoch'],
    [635,'Zerstörungswut','In zahlreichen alten Sagen wird von Trikephalo berichtet, die *ganze Dörfer in Schutt und Asche* gelegt haben.','Schwert','Lebenslang','hoch'],
    [623,'Zerstörungswut','Löst sich das Siegel auf seiner Brust, gerät es völlig außer Kontrolle und *legt ganze Städte in Schutt und Asche.*','Ultramond','25 Jahre','hoch'],
    [248,'Sachbeschädigung','Berge, die ihm im Weg stehen, reißt es ein und *Häuser macht es dem Erdboden gleich.*','Ultramond','20 Jahre','hoch'],
    [399,'Sachbeschädigung','Bisweilen spazieren sie seelenruhig ins Dorf und *nagen die dortigen Häuser an.*','Legenden: Arceus','3 Monate','bew'],
    [1025,'Giftanschlag','Es gibt anderen *giftige Mochi zu essen,* die Kräfte und Begierden wecken, kettet sie so an sich und *kontrolliert sie.*','Karmesin','Lebenslang','hoch'],
    [318,'Piraterie','Dieses Pokémon hat *schon viele Boote versenkt.*','Omega Rubin','7 Jahre','knast'],
    [691,'Piraterie','Dringen Tankschiffe in sein Revier ein, *versenkt es diese mithilfe eines Giftes,* das selbst Metall zum Korrodieren bringt.','Schwert','15 Jahre','hoch'],
    [571,'Massenbetrug','Es kann nicht nur seine Gestalt verändern, sondern auch Illusionen erzeugen, um *auf einen Schlag mehrere Hundert Menschen zu täuschen.*','Ultrasonne','5 Jahre','bew','Es kann auf einen Schlag große Massen von Menschen täuschen und kreiert Illusionen, *um sein Revier zu schützen.*','Purpur'],
    [758,'Freiheitsberaubung','Zuerst benebelt es Gegner mit Giftgas, um sie danach mit fesselnden Körperbewegungen zu betören und *zu ergebenen Dienern zu machen.*','Karmesin','6 Jahre','knast'],
    [57,'Körperverletzung','Es *verprügelt jeden, der es nervt,* auch wenn es ihn *bis ans Ende der Welt verfolgen* muss.','Kristall','4 Jahre','knast'],
    [38,'Verfluchung','Dieses Pokémon ist sehr rachsüchtig. Wer seinen Groll provoziert, den verfolgt bis in seine Nachkommenschaft *ein tausendjähriger Fluch.*','Ultrasonne','1000 Jahre','hoch'],
    [81,'Sabotage','Da Magnetilo *Stromausfälle verursacht,* werden in vielen Kraftwerken Radiowellen ausgesendet, die es nicht leiden kann, um es zu vertreiben.','Ultrasonne','9 Monate','bew'],
    [359,'Katastrophen','Jedes Mal, wenn Absol sich den Menschen zeigt, *endet dies in einer Katastrophe* wie Erdbeben oder Sturmflut.','Omega Rubin','Freispruch','frei','Es heißt, Absol sei ein Unheilsbote, doch in Wahrheit hat es ein sanftes Wesen. *Es warnt die Menschen* vor drohenden Katastrophen.','Mond'],
    [125,'Stromausfall','Für die *Hälfte aller plötzlichen Stromausfälle* sind Elektek verantwortlich. Sie belagern gerne Kraftwerke und *zapfen ihnen Strom ab.*','Sonne','Freispruch','frei','Es wird oft für Stromausfälle verantwortlich gemacht, doch viel häufiger handelt es sich um eine Folge *menschlichen Fehlverhaltens.*','Ultramond'],
    [491,'Folter','Es vertreibt Eindringlinge aus seinem Revier, indem es sie in Schlaf versetzt und *mit Alpträumen quält.*','X','Freispruch','frei','Verursacht bei in der Nähe Stehenden Alpträume. Dies tut es aber *nur, um sich zu schützen.*','Schwarz']];
  const words=t=>String(t||'').trim().split(/\s+/).filter(Boolean);
  function star(t){let on=false;const w=[],m=[];words(t).forEach((x,i)=>{if(x[0]==='*'){on=true;x=x.slice(1);}let off=false;if(x.endsWith('*')){off=true;x=x.slice(0,-1);}w.push(x);if(on)m.push(i);if(off)on=false;});return{t:w.join(' '),m};}
  const NOCASE=()=>({p:null,d:'',b:{t:'',m:[]},e:'',s:'',k:'knast',x:{t:'',m:[]},xe:''});
  // Beweise eines Falls als Liste (v634): erster in b/e (wie vor v634), weitere in b2 – der schlimmste steht zuletzt
  const MAXB=3,PS=c=>[{t:c.b.t,m:c.b.m,e:c.e}].concat(Array.isArray(c.b2)?c.b2:[]),PF=c=>PS(c).filter(b=>b.t);
  function setPS(c,a){a=a.slice(0,MAXB);const f=a[0]||{t:'',m:[],e:''};c.b={t:f.t,m:f.m||[]};c.e=f.e||'';if(a.length>1)c.b2=a.slice(1);else delete c.b2;}
  const fromLib=(l,all)=>{const c={p:l[0],d:l[1],b:star(l[2]),e:l[3],s:l[4],k:l[5],x:star(l[6]),xe:l[7]||''};
    if(all&&l[8])setPS(c,l[8].concat([[l[2],l[3]]]).map(b=>Object.assign(star(b[0]),{e:b[1]})));return c;};
  const lib=(id,all)=>fromLib(LIB.find(l=>l[0]===id),all);
  const QS='Diese # Pokémon gehören ins Gefängnis',QE='Welches Urteil war falsch?',QS1='Gehört dieses Pokémon ins Gefängnis?',QE1='War das Urteil gerecht?';
  const demo=()=>({t:'Knast-Trio 1',q:QS,f:QE,c:[lib(702),lib(130),lib(94)]});

  let S=T.load({list:null,cur:0,lay:{},snd:true,rv:false,ti:true,px:true,th:{}});
  if(!Array.isArray(S.list)||!S.list.length){S.list=[demo()];S.cur=0;}
  S.list.forEach(s=>{if(!Array.isArray(s.c))s.c=[];s.c=s.c.slice(0,3).map(c=>Object.assign(NOCASE(),c));while(s.c.length<3)s.c.push(NOCASE());});
  if(!(S.cur>=0&&S.cur<S.list.length))S.cur=0;
  if(!S.lay||typeof S.lay!=='object')S.lay={};if(!S.th||typeof S.th!=='object')S.th={};
  const save=()=>T.saveOwn({list:S.list,cur:S.cur,lay:S.lay,snd:S.snd,rv:S.rv,ti:S.ti,px:S.px,th:S.th});
  const PR=()=>S.list[S.cur],solo=()=>PR().n===1,vis=s=>s.n===1?s.c.slice(0,1):s.c,CS=()=>vis(PR()).filter(c=>c.p);   // Einzelfall zeigt nur den ersten Platz, die anderen bleiben gespeichert
  const title=()=>(PR().q||'').replace('#',CS().length||3);
  const pen=c=>c.s||(c.k==='frei'?'Freispruch':'Schuldig');

  /* ---------- Ton (WebAudio, nur Geräusche; Ton-Wächter: __dead prüfen) ---------- */
  let AC=null;const ac=()=>{if(window.HBWCK.ac)return window.HBWCK.ac;if(!AC||AC.__dead){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){AC=null;}}return AC;};
  function tone(f0,f1,d,type,v,dl){if(!S.snd)return;const c=ac();if(!c)return;try{if(c.state!=='running')c.resume();
    const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+(dl||0);o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v||.25,t+.012);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d+.05);}catch(e){}}
  let NB=null;
  function sw(d,f0,f1,v,q,dl){if(!S.snd)return;const c=ac();if(!c)return;try{if(c.state!=='running')c.resume();
    if(!NB||NB.ctx!==c){const n=c.sampleRate*2,bf=c.createBuffer(1,n,c.sampleRate),x=bf.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;NB={ctx:c,b:bf};}
    const t=c.currentTime+(dl||0),s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=NB.b;fl.type='bandpass';fl.Q.value=q||1.1;
    fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(f1,t+d*.6);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.02,d*.3)+(d>.25?d*.25:0));g.gain.exponentialRampToValueAtTime(0.0001,t+d);
    s.connect(fl).connect(g).connect(c.destination);s.start(t,Math.random()*1.2);s.stop(t+d+.05);}catch(e){}}
  const metal=(v,dl,k)=>{[311,523,787,1240,1873].forEach((f,i)=>tone(f*(k||1),f*(k||1)*.985,.7-i*.1,'triangle',v*(1-i*.15),dl));};
  const SND={
    gate:()=>{sw(.16,2600,500,.8,.7);tone(95,38,.4,'sine',.6);metal(.16);metal(.06,.13,1.07);},
    file:()=>{sw(.42,500,2600,.5);sw(.08,1400,500,.35,.7,.4);},
    shot:()=>{sw(.05,5000,2500,.55,.8);sw(.09,3200,1500,.4,.8,.07);},
    slam:()=>{sw(.14,900,180,.8,.6);tone(120,42,.28,'sine',.5);},
    paper:()=>sw(.24,1800,4200,.35,.8),
    mark:()=>sw(.2,2600,5200,.28,1.6),
    stamp:()=>{sw(.2,700,130,1,.5);tone(85,34,.45,'sine',.75);sw(.05,2200,900,.4,.8);},
    fly:()=>sw(.36,500,2800,.5),
    open:()=>{sw(.07,3000,1200,.5,.9);sw(.4,900,3600,.4,1.4,.05);},
    suck:()=>{sw(.62,300,4600,.65,2.2);tone(170,900,.55,'sine',.12);},
    shut:()=>{sw(.06,1700,600,.7,.8);tone(180,80,.12,'sine',.4);},
    wob:()=>{sw(.08,900,400,.45,.9);tone(140,90,.09,'sine',.22);},
    lock:()=>{sw(.03,4200,3000,.6,2);metal(.09,.04,1.6);},
    siren:()=>{[0,.5].forEach(d=>{tone(560,930,.26,'sawtooth',.09,d);tone(930,560,.26,'sawtooth',.09,d+.25);});},
    heavy:()=>{tone(75,28,.6,'sine',.85);sw(.25,500,110,.9,.5);metal(.12,0,.6);},
    free:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,f,.5,'triangle',.13,i*.07));sw(.5,3000,8000,.2,1);},
    out:()=>{sw(.5,400,120,1,.4);tone(70,26,.8,'sine',.9);metal(.18,0,.8);metal(.12,.12,1.25);sw(.6,800,4200,.5,.8,.08);}};

  /* ---------- Bühne: drei anordbare Elemente (Überschrift, Gitter + Pokémon, Akte). Maße in em, 1em = 1 % Bühnenbreite × Größe ---------- */
  const bars=b=>{let s='';for(let i=0;i<8;i++){const x=22+i*53.7,k=b?({2:-30,3:-46,4:46,5:30}[i]||0):0,d=`M${x} 8Q${x+k*1.6} 152 ${x} 298`;
      s+=`<path d="${d}" stroke="#22242a" stroke-width="19"/><path d="${d}" stroke="#8b96a6" stroke-width="12"/><path d="${d}" stroke="#d3dae4" stroke-width="3.5" transform="translate(-2.5)"/>`;}
    for(const y of[3,285])s+=`<rect x="3" y="${y}" width="414" height="18" rx="4" fill="#5b626e" stroke="#22242a" stroke-width="4"/>`+[0,1,2,3,4,5,6].map(i=>`<circle cx="${49+i*53.7}" cy="${y+9}" r="3.5" fill="#d3dae4"/>`).join('');
    return `<svg viewBox="0 0 420 306" fill="none" class="${b?'x':'n'}">${s}</svg>`;};
  T.layer.innerHTML=`<div class="ag-red"></div><div class="ag-ti" data-l="ti"><span></span></div>
    <div class="ag-cage" data-l="cage"><div class="ag-pks"></div><div class="ag-bs"></div><div class="ag-bars">${bars(0)}${bars(1)}</div><div class="ag-labs"></div></div>
    <div class="ag-ak" data-l="ak"><div class="ag-row"></div><div class="ag-fh"></div><div class="ag-fx"></div></div>`;
  const L=s=>T.layer.querySelector(s);
  const ti=L('.ag-ti'),cage=L('.ag-cage'),pks=L('.ag-pks'),bsE=L('.ag-bs'),barE=L('.ag-bars'),labs=L('.ag-labs'),ak=L('.ag-ak'),rowE=L('.ag-row'),fh=L('.ag-fh'),fx=L('.ag-fx'),red=L('.ag-red');
  const EL={ti,cage,ak},LK=['ti','cage','ak'],LN={ti:'Überschrift',cage:'Gitter + Pokémon',ak:'Akte + Ball'};
  const layGet=k=>S.lay[k]||(S.lay[k]={x:0,y:0,s:1});
  function applyLay(){LK.forEach(k=>{const v=S.lay[k]||{},e=EL[k];e.style.setProperty('--lx',(v.x||0)+'cqw');e.style.setProperty('--ly',(v.y||0)+'cqh');e.style.setProperty('--ls',v.s||1);});}

  /* Bilder: sichtbarer Ausschnitt je Artwork, damit Größe und Stand stimmen */
  const TR=new Map();
  const load=id=>TR.has(id)?Promise.resolve():HBW.loadImg(HBW.art(id)).then(im=>{const t=HBW.trim(im);TR.set(id,{im,W:im.naturalWidth,H:im.naturalHeight,bx:t.bx,by:t.by,bw:t.bw,bh:t.bh});}).catch(()=>{});
  // Gen-5-Pixel-Sprites (v621) für alle Szenen außerhalb der Akte, seit v622 wählbar: S.px (Bühne), S.th.px (Thumbnail). Ab #650 von Fans gezeichnet, liegen im selben Sprite-Archiv.
  // Animiert; fehlt das GIF (nur Xerneas #716): Standbild, sonst Artwork.
  const PX=new Map(),pxU=id=>[HBW.SPR+'versions/generation-v/black-white/animated/'+id+'.gif',HBW.SPR+'versions/generation-v/black-white/'+id+'.png'];
  const loadPx=async id=>{if(PX.has(id))return;for(const u of pxU(id))try{const im=await HBW.loadImg(u),t=HBW.trim(im);PX.set(id,{u,im,W:im.naturalWidth,H:im.naturalHeight,bx:t.bx,by:t.by,bw:t.bw,bh:t.bh});return;}catch(e){}};
  const loadAll=()=>Promise.all(CS().flatMap(c=>[load(c.p),loadPx(c.p)]));
  // Pokémon-Element, eingepasst in w×h (em)
  // px = Pixel-Sprite statt Artwork, kM = größte erlaubte Pixelgröße (em)
  const pkT=(id,px)=>(px&&PX.get(id))||TR.get(id)||{W:475,H:475,bx:0,by:0,bw:475,bh:475};
  function pk(id,w,h,px,kM){const t=pkT(id,px),k=Math.min(w/t.bw,h/t.bh,t.u&&kM||1e9),d=document.createElement('div');d.className='ag-pk'+(t.u?' px':'');d.dataset.p=id;
    d._w=t.bw*k;d._h=t.bh*k;d.style.width=d._w+'em';d.style.height=d._h+'em';
    d.innerHTML=`<img src="${t.u||HBW.art(id)}" alt="" style="width:${t.W*k}em;left:${-t.bx*k}em;top:${-t.by*k}em">`;return d;}
  const ball=k=>{const d=document.createElement('div');d.className='ag-b k-'+k;const b=window.AG_BALLS[k];
    d.innerHTML=`<img class="u" src="${b.u}" alt=""><i class="ey"></i><img class="d" src="${b.d}" alt="">`;return d;};
  // Schrift verkleinern, bis sie in w×h (em der Elternfläche) passt
  function fit(el,max,min,w,h){if(!h){el.style.width='max-content';el.style.margin='0 auto';}const u=parseFloat(getComputedStyle(el.parentElement).fontSize)||1;let f=max;
    for(let i=0;i<40;i++){el.style.fontSize=f+'em';if((el.scrollWidth<=w*u+1&&(!h||el.scrollHeight<=h*u+1))||f<=min)break;f=Math.max(min,f*.94);}}
  function setTitle(t,cls){const s=ti.firstElementChild;s.textContent=t;ti.className='ag-ti '+(cls||'');ti.style.display=S.ti===false&&cls!=='end'?'none':'';fit(s,9.4,4,85,19);}

  /* ---------- Bilder der Bühne (auch als Vorschau) ---------- */
  const CX=n=>n===1?[37.2]:n===2?[20,54.4]:[13.5,37.2,61];
  function buildCage(){const c=CS(),n=c.length,X=CX(n);pks.innerHTML='';bsE.innerHTML='';labs.innerHTML='';
    const mx=n===1?46:n===2?32:26,SZ=c.map((o,i)=>{const h=(BY.get(o.p)||{h:1}).h,f=Math.max(.72,Math.min(1.28,Math.pow(h/1.4,.22)));return[Math.min(mx*1.25,mx*f*(n===3&&i===1?1.12:1)),n===1?46:Math.min(44,30*f)];});
    // Pixelgröße der Sprites angleichen: kein Sprite mit mehr als 1,5-mal so großen Pixeln wie das feinste
    const ks=c.map((o,i)=>{const t=S.px!==false&&PX.get(o.p);return t?Math.min(SZ[i][0]/t.bw,SZ[i][1]/t.bh):1e9;}),kM=Math.min(...ks)*1.5;
    c.forEach((o,i)=>{const p=pk(o.p,SZ[i][0],SZ[i][1],S.px!==false,kM);
      p.style.left=(X[i]-p._w/2)+'em';p.style.top=(49-p._h)+'em';p.style.zIndex=n===3&&i===1?1:2;pks.appendChild(p);
      const b=ball(o.k);b.style.left=(X[i]-13)+'em';b.style.top='8.5em';bsE.appendChild(b);
      const l=document.createElement('div');l.className='ag-lab';l.style.left=(X[i]-12)+'em';l.innerHTML='<b></b>';l.firstChild.textContent=pen(o);labs.appendChild(l);
      if(o.k==='frei'){b.classList.add('fr');l.classList.add('fr');}});}
  function buildRow(k){rowE.innerHTML='';CS().forEach((o,i)=>{const s=document.createElement('i');if(i<k)s.appendChild(ball(o.k));rowE.appendChild(s);});}
  const niceT=v=>{const p=Math.pow(10,Math.floor(Math.log10(v))),m=v/p;return(m<1.5?1:m<3.5?2:m<7.5?5:10)*p;};
  const mtr=v=>v<1?Math.round(v*100)+' cm':HBW.num(v,Math.abs(v-Math.round(v))<.01?0:1)+' m';
  function fileEl(o){const d=document.createElement('div');d.className='ag-f';const hh=(BY.get(o.p)||{h:1}).h;
    const p=pk(o.p,33,30),em=p._h/hh,st=niceT(40/em/4.6);let li='';   // Messlatte im Maßstab: Pokémon-Höhe im Bild = echte Größe
    for(let v=st;v*em<35;v+=st)li+=`<s style="bottom:${2+v*em}em"><u>${mtr(v)}</u></s>`;
    d.innerHTML=`<div class="tab">Akte Nr. ${String(o.p).padStart(3,'0')}</div><div class="foto"><div class="wl">${li}</div></div>
      <div class="sch g"><b>${E(nm(o.p))}</b><span>#${String(o.p).padStart(3,'0')}</span><span>${mtr(hh)}</span></div>
      <div class="sch k"><b>${E(nm(o.p))}</b><span>${E(o.d||'')}</span></div>
      ${PF(o).map((b,j)=>`<div class="pap p${j}"></div>`).join('')}<div class="pap x"></div><div class="del"><b>${E(o.d?o.d+'!':'Angeklagt!')}</b></div>
      <div class="st${o.k==='frei'?' fr':''}"><b>${E(pen(o))}</b><span>${E(BL[o.k].s)}</span></div>`;
    p.style.left=(24.5-p._w/2)+'em';p.style.bottom='2em';d.querySelector('.foto').appendChild(p);
    PF(o).forEach((b,j)=>paper(d.querySelector('.pap.p'+j),'Beweisstück '+'ABC'[j],b,b.e));if(o.x&&o.x.t)paper(d.querySelector('.pap.x'),'Entlastung',o.x,o.xe);
    return d;}
  function paper(el,h,b,ed){const w=words(b.t),m=new Set(b.m||[]);let out='',i=0;
    while(i<w.length){if(m.has(i)){let j=i;while(j+1<w.length&&m.has(j+1))j++;out+=`<mark>${E(w.slice(i,j+1).join(' '))}</mark> `;i=j+1;}else{out+=E(w[i])+' ';i++;}}
    el.innerHTML=`<h5>${h}</h5><p>„${out.trim()}“</p><small>${ed?'Pokédex, '+E(ed):'Pokédex'}</small>`;}
  function fitFile(d){fit(d.querySelector('.del b'),17,5,68);fit(d.querySelector('.st b'),11.5,5,50);fit(d.querySelector('.st span'),5.2,3,50);
    fit(d.querySelector('.sch.g b'),5,2.2,19.5);fit(d.querySelector('.sch.k b'),4.4,2.2,24);fit(d.querySelector('.sch.k span'),3,1.7,24);
    d.querySelectorAll('.pap p').forEach(p=>fit(p,5.4,2.3,36.5,31.5));}
  function buildFile(i,st){const o=CS()[i];fh.innerHTML='';fx.innerHTML='';if(!o)return null;const d=fileEl(o);fh.appendChild(d);ak.classList.add('on');fitFile(d);if(st)d.classList.add(...st.split(' '));return d;}
  const pap=(d,j)=>d&&d.querySelector('.pap.p'+j),papOn=(d,j,op)=>{const p=pap(d,j);if(p){p.classList.add('on');if(op)p.classList.add('op');}};
  function clear(){T.layer.querySelectorAll('.ag-cf').forEach(e=>e.remove());pks.className='ag-pks';bsE.className='ag-bs';labs.className='ag-labs';barE.className='ag-bars';ak.className='ag-ak';fh.className='ag-fh';fh.innerHTML='';fx.innerHTML='';red.className='ag-red';}
  // Grundbild = Sekunde 0 (und Bild nach dem Ausbruch)
  function build(){applyLay();clear();buildCage();buildRow(0);setTitle(title());pks.classList.add('on');}
  function endPic(){pks.classList.remove('on');bsE.classList.add('on');labs.classList.add('on');barE.classList.add('on');ak.className='ag-ak';labs.querySelectorAll('b').forEach(b=>fit(b,5.6,2.4,24));setTitle(PR().f||'','end');}
  const idle=()=>!T.busy&&!T.autoOn&&!(T.clipBusy&&T.clipBusy())&&T.stepIdx<0;
  let PV='s',PVN=0,PVO=0,ARR=false,sel='ak';
  function draw(){build();
    if(ARR){if(sel==='ak'){pks.classList.remove('on');buildRow(1);const d=buildFile(0,'sm st');if(d)PF(CS()[0]).forEach((b,j)=>papOn(d,j,1));}else barE.classList.add('on');return;}
    if(PV==='e'){endPic();if(PVO&&PR().o)setTitle(PR().o,'end');}else if(PV!=='s'){const i=CS().indexOf(PR().c[+PV]);if(i>=0){pks.classList.remove('on');buildRow(i);const c=PR().c[+PV],n=PF(c).length,d=buildFile(i,n?'sm':'de');if(n){const j=PF(c).findIndex(b=>b.t===(PS(c)[PVN]||{}).t);for(let k=0;k<=(PVX?n-1:Math.max(0,j));k++)papOn(d,k,1);}if(PVX&&c.x.t)d.classList.add('sm','px');}}}
  let PVX=false,pvT=0;
  function preview(now){clearTimeout(pvT);pvT=setTimeout(()=>{if(!idle()||!T.active)return;draw();loadAll().then(()=>{if(idle()&&T.active)draw();});},now?0:60);}

  /* ---------- Bewegungen ---------- */
  const an=(el,k,d,e,o)=>el.animate(k,Object.assign({duration:d,easing:e||'ease-out'},o||{})).finished.catch(()=>{});
  function shake(a,d){const k=[];for(let i=0;i<9;i++){const f=1-i/8;k.push({transform:`translate(${(Math.random()*2-1)*a*f}%,${(Math.random()*2-1)*a*f*.6}%) scale(${1+.018*a*f})`});}k.push({transform:'none'});
    T.layer.animate(k,{duration:d||380});const v=T.stage.querySelector('.hbw-clip');if(v&&!v.hidden)v.animate(k,{duration:d||380});}
  function gateDown(){SND.gate&&setTimeout(SND.gate,210);barE.classList.add('on');setTimeout(()=>shake(2.2,420),215);
    return an(barE,[{transform:'translateY(-190%)'},{transform:'translateY(0)',offset:.42,easing:'ease-out'},{transform:'translateY(-4%)',offset:.62,easing:'ease-in'},{transform:'none'}],520,'cubic-bezier(.6,0,1,.8)');}
  async function fileIn(i){const old=fh.firstElementChild;
    if(old){an(old,[{transform:'none',opacity:1},{transform:'translate(-120%,6%) rotate(-14deg)',opacity:.6}],300,'ease-in',{fill:'forwards'});await W(220);}
    const d=buildFile(i);SND.file();rowE.style.opacity=1;
    await an(d,[{transform:'translate(120%,20%) rotate(16deg)'},{transform:'translate(-2%,0) rotate(-2.5deg)',offset:.75},{transform:'rotate(-1.2deg)'}],430,'cubic-bezier(.2,.8,.3,1)');
    d.classList.add('fl');SND.shot();await W(230);
    d.classList.add('de');SND.slam();shake(1.4,300);await an(d.querySelector('.del'),[{transform:'rotate(-6deg) scale(2.6)',opacity:0},{transform:'rotate(-6deg) scale(.93)',opacity:1,offset:.6},{transform:'rotate(-6deg)'}],260,'ease-in');}
  const file=()=>fh.lastElementChild;
  function reveal(d,j,quiet){const p=pap(d,j);if(!p||p.classList.contains('op'))return;p.classList.add('op');if(!quiet)SND.mark();}
  const showAll=d=>d&&d.querySelectorAll('.pap:not(.x)').forEach((p,j)=>{papOn(d,j);reveal(d,j,1);});
  let rvT=0;
  async function run(k){const st=STEPS[k];if(!st)return;
    if(st.a==='gate'){clear();buildCage();buildRow(0);setTitle(title());pks.classList.add('on');
      const p=gateDown();await W(215);pks.querySelectorAll('.ag-pk').forEach((e,i)=>{an(e,[{transform:'none'},{transform:'translateY(-9%) scale(1.06,.96)'},{transform:'translateY(0) scale(.98,1.03)'},{transform:'none'}],420);
        const x=document.createElement('b');x.className='ag-ex';x.textContent='!';x.style.left=(e.offsetLeft+e.offsetWidth/2)/cage.clientWidth*100+'%';x.style.top=Math.max(1,(e.offsetTop/cage.clientHeight*100-13))+'%';labs.appendChild(x);setTimeout(()=>x.remove(),900+i*60);});await p;await W(250);return;}
    const d=file();
    if(st.a==='file'){clearTimeout(rvT);
      if(st.i===0){barE.classList.remove('on');pks.classList.remove('on');labs.querySelectorAll('.ag-ex').forEach(x=>x.remove());
        an(cage,[{opacity:1},{opacity:1}],10);}
      ak.classList.add('on');await fileIn(st.i);return;}
    if(st.a==='proof'){clearTimeout(rvT);for(let k=0;k<st.j;k++)reveal(d,k,1);SND.paper();d.classList.add('sm');papOn(d,st.j);await W(420);
      if(!S.rv){clearTimeout(rvT);rvT=setTimeout(()=>reveal(d,st.j),1100);}return;}
    if(st.a==='open'){reveal(d,st.j);await W(300);return;}
    if(st.a==='exo'){clearTimeout(rvT);showAll(d);SND.paper();d.classList.add('sm');d.classList.add('px');await W(420);SND.mark();return;}
    if(st.a==='pen'){clearTimeout(rvT);d.classList.add('sm');showAll(d);d.classList.add('st');SND.stamp();setTimeout(()=>shake(2,360),120);if(PR().f&&st.i===CS().length-1)askTitle();
      await an(d.querySelector('.st'),[{transform:'rotate(-11deg) scale(3)',opacity:0},{transform:'rotate(-11deg) scale(.9)',opacity:1,offset:.45},{transform:'rotate(-11deg) scale(1.04)',offset:.7},{transform:'rotate(-11deg)'}],360,'ease-in');return;}
    if(st.a==='ball'){await ballRun(st.i,d);return;}
    if(st.a==='ask'){await askRun();return;}
    if(st.a==='out'){await outRun();return;}
  }
  async function ballRun(i,d){const o=CS()[i],b=ball(o.k);b.classList.add('big');fx.innerHTML='';fx.appendChild(b);fh.classList.add('dim');SND.fly();
    await an(b,[{transform:'translate(70%,60%) rotate(200deg) scale(.4)'},{transform:'translate(0,-6%) rotate(-8deg)',offset:.75},{transform:'none'}],400,'cubic-bezier(.2,.8,.3,1)');
    SND.open();b.classList.add('op');await W(210);
    // Einsaugen: Pokémon löst sich aus dem Foto, wird hell und klein, Bogen in die Öffnung
    fx.insertAdjacentHTML('afterbegin','<svg class="ag-beam" viewBox="0 0 74 47"><defs><linearGradient id="agBeam" x1="0" x2="1"><stop offset="0" stop-color="#ff5a4d" stop-opacity=".12"/><stop offset="1" stop-color="#fff3b0" stop-opacity=".95"/></linearGradient></defs><path d="M3 3Q34 2 63 25L49 25Q30 26 3 27Z" fill="url(#agBeam)"/></svg>');
    const src=d.querySelector('.foto .ag-pk'),g=pk(o.p,33*.6,30*.6);g.classList.add('gh');g.style.left=(17.2-g._w/2)+'em';g.style.top=(26-g._h)+'em';fx.insertBefore(g,b);src.style.visibility='hidden';
    SND.suck();const u=parseFloat(getComputedStyle(fx).fontSize),gx=(56-17.2)*u,gy=(25-(26-g._h/2))*u;
    await an(g,[{transform:'none',filter:'brightness(1)'},{transform:`translate(${gx*.12}px,${-3*u}px) scale(1.08,.94) rotate(10deg)`,filter:'brightness(1.6)',offset:.3},{transform:`translate(${gx*.7}px,${gy*.4-5*u}px) scale(.5,.34) rotate(50deg)`,filter:'brightness(2.4)',offset:.75},{transform:`translate(${gx}px,${gy}px) scale(.04) rotate(90deg)`,filter:'brightness(4)'}],560,'cubic-bezier(.5,0,.8,.6)',{fill:'forwards'});
    g.remove();const bm=fx.querySelector('.ag-beam');if(bm)bm.remove();b.classList.remove('op');SND.shut();await W(130);
    const wob=async()=>{SND.wob();await an(b,[{transform:'none'},{transform:'translateX(-5%) rotate(-15deg)'},{transform:'translateX(5%) rotate(15deg)'},{transform:'none'}],270,'ease-in-out');await W(60);};
    if(o.k==='hoch'){red.classList.add('on');SND.siren();await wob();await an(b,[{transform:'none'},{transform:'translateY(-26%)',offset:.55},{transform:'none'}],330,'ease-in');SND.heavy();shake(3,460);await W(330);red.classList.remove('on');}
    else if(o.k==='bew'){await wob();b.classList.add('pe');SND.open();await W(620);b.classList.remove('pe');SND.lock();await W(120);}
    else if(o.k==='frei'){await wob();b.classList.add('op');SND.free();confetti();const p=pk(o.p,24,24,S.px!==false);p.classList.add('gh');p.style.left=(56-p._w/2)+'em';p.style.top=(23-p._h)+'em';fx.appendChild(p);p.style.zIndex=3;
      await an(p,[{transform:'translateY(60%) scale(.1)'},{transform:'translateY(-22%) scale(1.12)',offset:.55},{transform:'none'}],480,'cubic-bezier(.2,.8,.3,1)');await W(520);an(p,[{opacity:1},{opacity:0,transform:'translateY(-40%)'}],240,'ease-in',{fill:'forwards'});b.classList.remove('op');await W(150);}
    else{await wob();await wob();await wob();SND.lock();await W(120);}
    // in die Reihe
    const sl=rowE.children[i],a=b.getBoundingClientRect(),q=sl.getBoundingClientRect(),z=T.stage.getBoundingClientRect().width/(T.stage.offsetWidth||1);SND.fly();
    await an(b,[{transform:'none'},{transform:`translate(${(q.left+q.width/2-a.left-a.width/2)/z}px,${(q.top+q.height/2-a.top-a.height/2)/z}px) rotate(360deg) scale(${sl.offsetWidth*1.5/b.offsetWidth})`}],360,'cubic-bezier(.5,0,.5,1)',{fill:'forwards'});
    sl.appendChild(ball(o.k));fx.innerHTML='';fh.classList.remove('dim');}
  function confetti(){const C=['#ffd52e','#ff5a4d','#35f078','#5ab0ff','#ffffff','#d9b8ff'];for(let i=0;i<34;i++){const c=document.createElement('i');c.className='ag-cf';c.style.background=C[i%6];fx.appendChild(c);
      const a=-Math.PI/2+(Math.random()-.5)*2.4,r=500+Math.random()*1500;an(c,[{transform:'translate(0,0) rotate(0)'},{transform:`translate(${Math.cos(a)*r}%,${Math.sin(a)*r}%) rotate(${Math.random()*500}deg)`,offset:.45,easing:'ease-in'},{transform:`translate(${Math.cos(a)*r*1.3}%,${Math.sin(a)*r+1500}%) rotate(${Math.random()*1000}deg)`,opacity:0}],1000+Math.random()*350,'cubic-bezier(.1,.8,.4,1)').then(()=>c.remove());}}
  // Schlussfrage (seit v648 zusammen mit der letzten Strafe, sonst bliebe sie zu kurz stehen)
  function askTitle(){setTitle(PR().f||'','end');an(ti,[{transform:'scale(1.5)',opacity:0},{transform:'none',opacity:1}],230);}
  async function askRun(){const old=file();clearTimeout(rvT);
    if(old){SND.file();rowE.animate([{opacity:1},{opacity:0}],{duration:200});await an(old,[{transform:'none'},{transform:'translate(-120%,6%) rotate(-14deg)'}],260,'ease-in',{fill:'forwards'});}
    ak.classList.remove('on');fh.innerHTML='';pks.classList.remove('on');bsE.classList.add('on');
    const B=[...bsE.children];await Promise.all(B.map(async(b,i)=>{b.style.visibility='hidden';await W(i*110);b.style.visibility='';setTimeout(SND.wob,200);await an(b,[{transform:'translateY(-170%) rotate(-160deg)'},{transform:'translateY(0) rotate(0)',offset:.55,easing:'ease-out'},{transform:'translateY(-14%)',offset:.75,easing:'ease-in'},{transform:'none'}],430,'cubic-bezier(.5,0,.9,.7)');}));
    const p=gateDown();await W(230);labs.classList.add('on');labs.querySelectorAll('b').forEach(b=>fit(b,5.6,2.4,24));if(!ti.classList.contains('end'))askTitle();await p;
    const w=[...B].reverse().find(b=>!b.classList.contains('fr'))||B[B.length-1];if(w)w.classList.add('wo');}
  async function outRun(){const B=[...bsE.children],P=[...pks.children];
    B.forEach(b=>b.classList.add('wo','fa'));SND.wob();setTimeout(SND.wob,130);setTimeout(SND.wob,250);await W(380);
    B.forEach(b=>{b.classList.remove('wo','fa');b.classList.add('op');});SND.out();T.flash();shake(3.4,620);barE.classList.add('be');labs.classList.remove('on');
    // v647: Überschrift wechselt schon im Blitz zurück, damit sie am Loop-Punkt längst ruhig steht (vorher erst 0,3 s vor Schluss). Eigener Satz: bleibt bis kurz nach der Landung
    const own=!!PR().o;if(own){setTitle(PR().o,'end');an(ti,[{transform:'scale(1.5)',opacity:0},{transform:'none',opacity:1}],200);}else W(70).then(()=>setTitle(title()));
    pks.classList.add('on','fr');
    await Promise.all(P.map((p,i)=>{const b=B[i],dx=(b.offsetLeft+b.offsetWidth/2)-(p.offsetLeft+p.offsetWidth/2),dy=(b.offsetTop+b.offsetHeight*.5)-(p.offsetTop+p.offsetHeight/2);
      return an(p,[{transform:`translate(${dx}px,${dy}px) scale(.08)`,filter:'brightness(4)'},{transform:`translate(${dx*.3}px,${dy*.6-p.offsetHeight*.35}px) scale(1.15) rotate(${i%2?7:-7}deg)`,filter:'brightness(1)',offset:.5},{transform:'translateY(0) scale(1.04,.94)',offset:.85},{transform:'none'}],620+i*50,'cubic-bezier(.2,.7,.4,1)');}));
    const tb=own?Promise.all([an(ti,[{opacity:1},{opacity:0,offset:.5},{opacity:0,offset:.6},{opacity:1}],380,'linear'),W(208).then(()=>setTitle(title()))]):null;
    await W(420);
    // zurück ins erste Bild – Short läuft im Kreis
    await Promise.all([tb,an(barE,[{transform:'none',opacity:1},{transform:'translateY(60%) rotate(5deg)',opacity:0}],300,'ease-in',{fill:'none'}),an(bsE,[{opacity:1},{opacity:0,transform:'translateY(40%)'}],290,'ease-in')].concat([W(285).then(()=>{barE.className='ag-bars';bsE.className='ag-bs';B.forEach(b=>b.classList.remove('op'));})]));
    pks.classList.remove('fr');}

  /* ---------- Ablauf ---------- */
  let STEPS=[];
  function steps(){const c=CS();if(!c.length)return[];const st=[{a:'gate',l:'Gitter kracht runter'}];
    c.forEach((o,i)=>{const n=nm(o.p);st.push({a:'file',i,l:'Akte: '+n});const B=PF(o);B.forEach((b,j)=>{const z=B.length>1?' '+(j+1):'';st.push({a:'proof',i,j,l:'Beweis'+z+': '+n});if(S.rv&&b.m.length)st.push({a:'open',i,j,l:'Schwärzung weg'+(z&&' (Beweis'+z+')')+': '+n});});
      if(o.x&&o.x.t)st.push({a:'exo',i,l:'Entlastung: '+n});st.push({a:'pen',i,l:'Strafe'+(PR().f&&i===c.length-1?' + Frage':'')+': '+pen(o)});st.push({a:'ball',i,l:BL[o.k].n+': '+n});});
    st.push({a:'ask',l:'Hinter Gittern'});st.push({a:'out',l:'Ausbruch (zurück zum ersten Bild)'});return st;}
  const EST={gate:780,file:1000,proof:430,open:310,exo:430,pen:370,ask:1500,out:2000},EB={bew:3250,knast:2900,hoch:3200,frei:3500};
  T.flow({count:()=>STEPS.length,label:i=>STEPS[i]?STEPS[i].l:'',estimate:i=>{const s=STEPS[i];return !s?0:s.a==='ball'?EB[CS()[s.i].k]:s.a==='file'&&s.i?1220:EST[s.a];},
    reset:async()=>{clearTimeout(rvT);STEPS=steps();if(ARR)setArr(false);PV='s';pvUI();build();await Promise.race([loadAll(),W(2500)]);build();},
    run:async i=>run(i)});

  /* ---------- Bedienung ---------- */
  T.group('Prozesse',`<div id="angeklagt-list" class="ag-list"></div>
    <div class="bar"><button class="pri" id="angeklagt-new">＋ Trio</button><button class="pri" id="angeklagt-new1">＋ Einzelfall</button><button id="angeklagt-dup">⧉ Kopie</button><button id="angeklagt-del">✕ Löschen</button></div>
    <p class="hint">Antippen lädt, Änderungen werden direkt gespeichert.</p>
    <div class="bar">Art: <span class="seg" id="angeklagt-n"><button data-n="3">👥 Trio</button><button data-n="1">👤 Einzelfall</button></span></div>
    <div class="bar"><label style="flex:1 1 100%">Name <input id="angeklagt-t" style="width:100%"></label>
      <label style="flex:1 1 100%">Überschrift am Anfang <input id="angeklagt-q" style="width:100%"></label>
      <label style="flex:1 1 100%">Frage am Ende <input id="angeklagt-f" style="width:100%"></label>
      <label style="flex:1 1 100%">Satz beim Ausbruch <input id="angeklagt-o" style="width:100%" placeholder="leer = gleich wieder die Überschrift"></label></div>
    <p class="hint"># in der Überschrift = Anzahl der Angeklagten.</p>`);
  T.group('Angeklagte',`<div class="bar">Bühne zeigt: <span class="seg" id="angeklagt-pv"></span></div>
    <div class="bar"><label>Pokémon als <select id="angeklagt-px"><option value="1">👾 Pixel-Sprite</option><option value="0">🎨 Artwork</option></select></label></div><p class="hint">In der Akte immer Artwork.</p><div id="angeklagt-cs"></div>`);
  T.group('Anordnen',`<div class="bar"><button class="pri" id="angeklagt-arr">✥ Anordnen</button><label><input type="checkbox" id="angeklagt-snd"> Ton</label><label><input type="checkbox" id="angeklagt-ti2"> Überschrift</label><label><input type="checkbox" id="angeklagt-rv"> Schwärzung per eigenem Tipp aufdecken</label></div>
    <div id="angeklagt-arrBox" hidden><div class="bar"><span class="seg" id="angeklagt-arrSel"></span></div>
      <div class="bar"><label style="flex:1 1 200px">Größe <input type="range" id="angeklagt-arrS" min="40" max="160" step="1" style="width:100%"></label><b id="angeklagt-arrSv"></b></div>
      <div class="bar"><button id="angeklagt-arrC">⇔ mittig</button><button id="angeklagt-arrR">↺ Element</button><button id="angeklagt-arrRA">↺ Alles</button></div></div>
    <p class="hint">Element wählen, auf der Bühne ziehen, zwei Finger = Größe.</p>`);
  T.group('Thumbnail',`<div class="bar"><span class="seg" id="angeklagt-thF"><button data-x="yt">▶ YouTube</button><button data-x="tt">♪ TikTok</button></span></div>
    <div class="bar"><label>Pokémon als <select id="angeklagt-thPx"><option value="0">🎨 Artwork</option><option value="1">👾 Pixel-Sprite</option></select></label><label style="flex:1 1 140px">Motiv <select id="angeklagt-thM" style="width:100%"></select></label>
      <label>Hintergrund <select id="angeklagt-thBg"><option value="d">Dunkel</option><option value="l">Hell</option></select></label></div>
    <div class="bar"><label style="flex:1 1 100%">Große Zeile <input id="angeklagt-thA" style="width:100%"></label><label style="flex:1 1 100%">Zweite Zeile <input id="angeklagt-thB" style="width:100%"></label></div>
    <div class="bar"><button class="pri" id="angeklagt-thGo">🖼 Thumbnail erzeugen</button><button id="angeklagt-thSh" disabled>⇪ Teilen / Sichern</button></div>
    <p class="hint" id="angeklagt-thInfo">Unten bleibt Platz für dein Gesicht. Bild lange drücken → „Zu Fotos hinzufügen“.</p>
    <img id="angeklagt-thImg" hidden alt="Thumbnail" style="width:min(100%,320px);display:block;margin:6px auto;border-radius:12px;box-shadow:0 4px 18px rgba(0,0,0,.5)">`);
  T.order(['Ablauf','Prozesse','Angeklagte','Clip','Thumbnail','Anordnen','Bühne'],['Bühne']);
  const busyMsg=()=>T.status('Erst den Ablauf beenden (⟲ Zurück auf Anfang).');
  const touched=()=>{save();if(idle()){STEPS=steps();T.updFlow();}listUI();pvUI();thUI();preview();};
  function listUI(){$('list').innerHTML=S.list.map((s,i)=>{const c=vis(s).filter(o=>o.p);return `<button class="ag-pc${i===S.cur?' on':''}" data-i="${i}"><b>${E(s.t||'Prozess')}</b><div class="tm">${c.map(o=>`<span><img src="${HBW.art(o.p)}" alt="" loading="lazy"><i style="background:${BL[o.k].c}"></i></span>`).join('')||'<em>noch niemand angeklagt</em>'}</div></button>`;}).join('');
    $('list').querySelectorAll('.ag-pc').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(i===S.cur)return;if(!idle()){busyMsg();return;}S.cur=i;all();});}
  function all(){PV='s';headUI();casesUI();thReset();touched();}
  const TH0='Wer muss in den Knast?',TH1='Schuldig oder nicht?';
  // Trio ↔ Einzelfall: Standardtexte wechseln mit, eigene bleiben; Angeklagte gehen nie verloren
  function setN(n){const s=PR();if((s.n===1)===(n===1))return;if(n===1)s.n=1;else delete s.n;
    const sw=(k,a,b)=>{if(s[k]===(n===1?a:b))s[k]=n===1?b:a;};sw('q',QS,QS1);sw('f',QE,QE1);if(s.th&&s.th.b===(n===1?TH0:TH1))delete s.th.b;if(s.th)delete s.th.m;all();}
  $('n').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(!idle()){busyMsg();return;}setN(+b.dataset.n);});
  function headUI(){const s=PR();$('n').querySelectorAll('button').forEach(b=>b.classList.toggle('on',(+b.dataset.n===1)===solo()));$('t').value=s.t||'';$('q').value=s.q||'';$('f').value=s.f||'';$('o').value=s.o||'';}
  $('t').oninput=()=>{PR().t=$('t').value;save();listUI();};
  $('q').oninput=()=>{PR().q=$('q').value;PV='s';touched();};$('f').oninput=()=>{PR().f=$('f').value;PV='e';PVO=0;touched();};
  $('o').oninput=()=>{const v=$('o').value;if(v)PR().o=v;else delete PR().o;PV='e';PVO=1;touched();};
  const guard=f=>()=>{if(!idle()){busyMsg();return;}f();};
  const mk=one=>guard(()=>{const w=one?'Einzelfall ':'Prozess ';let n=S.list.length+1;while(S.list.some(s=>s.t===w+n))n++;const s={t:w+n,q:one?QS1:QS,f:one?QE1:QE,c:[NOCASE(),NOCASE(),NOCASE()]};if(one)s.n=1;S.list.push(s);S.cur=S.list.length-1;all();T.status(one?'Neuer Einzelfall – jetzt den Angeklagten wählen.':'Neuer Prozess – jetzt die Angeklagten wählen.');});
  $('new').onclick=mk(0);$('new1').onclick=mk(1);
  $('dup').onclick=guard(()=>{const c=JSON.parse(JSON.stringify(PR()));c.t=(c.t||'')+' (Kopie)';S.list.splice(S.cur+1,0,c);S.cur++;all();});
  $('del').onclick=guard(()=>{if(!confirm('Prozess „'+(PR().t||'')+'“ löschen?'))return;S.list.splice(S.cur,1);if(!S.list.length)S.list=[demo()];S.cur=Math.max(0,S.cur-1);all();});
  function pvUI(){const o=[['s','Anfang']].concat(vis(PR()).map((c,i)=>c.p?[String(i),nm(c.p)]:null).filter(Boolean),[['e','Finale']]);if(!o.some(x=>x[0]===PV))PV='s';
    $('pv').innerHTML=o.map(([k,n])=>`<button data-k="${k}" class="${k===PV?'on':''}">${E(n)}</button>`).join('');
    $('pv').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(!idle()){busyMsg();return;}PV=b.dataset.k;PVX=false;PVN=PVO=0;pvUI();preview(1);});}

  /* ---------- Pokédex ---------- */
  const ED={red:'Rot',blue:'Blau',yellow:'Gelb',gold:'Gold',silver:'Silber',crystal:'Kristall',ruby:'Rubin',sapphire:'Saphir',emerald:'Smaragd',firered:'Feuerrot',leafgreen:'Blattgrün',diamond:'Diamant',pearl:'Perl',platinum:'Platin',
    heartgold:'HeartGold',soulsilver:'SoulSilver',black:'Schwarz',white:'Weiß','black-2':'Schwarz 2','white-2':'Weiß 2',x:'X',y:'Y','omega-ruby':'Omega Rubin','alpha-sapphire':'Alpha Saphir',sun:'Sonne',moon:'Mond','ultra-sun':'Ultrasonne','ultra-moon':'Ultramond',
    'lets-go-pikachu':'Let’s Go, Pikachu!','lets-go-eevee':'Let’s Go, Evoli!',sword:'Schwert',shield:'Schild','brilliant-diamond':'Strahlender Diamant','shining-pearl':'Leuchtende Perle','legends-arceus':'Legenden: Arceus',scarlet:'Karmesin',violet:'Purpur','legends-za':'Legenden: Z-A'};
  const clean=t=>t.replace(/\u00ad\s*/g,'').replace(/\s+/g,' ').replace(/([a-zäöüß])- (?!und\b|oder\b|bzw)([a-zäöüß])/g,'$1$2').trim();
  const CRIME=/(st[ie]*hl|stahl|klau|raub|rauben|dieb|beute|opfer|töt|tödlich|mord|leben|seele|jenseits|entführ|verschw[iau]nd|verschlepp|zerr|kinder|kind\b|gift|brenn|brannt|zerstör|vernicht|verwüst|angreif|greift|attack|fr[ie]ss|frisst|verschling|versenk|kentern|hypnot|fluch|flüche|grausam|brutal|hinterhält|heimtück|täusch|betrüg|lüg|reißt|zerreiß|zerfetz|erstick|würg|lock|falle|gefäng|quäl|wüt|rache|streich|gefähr|schreck|blut|schuld)/i;
  let DX=null;   // offenes Pokédex-Fenster {i,id,L}: bleibt beim Übernehmen offen, damit mehrere Beweise nacheinander gehen
  const dexOpen=i=>DX&&DX.i===i&&DX.id===PR().c[i].p&&DX.pr===PR();
  function dexHTML(i){const c=PR().c[i],B=PS(c),L=DX.L;if(!L)return'<p class="hint">Lade Pokédex-Einträge …</p>';
    return L.length?`<p class="hint">Verdächtige Einträge zuerst 🚨 · bis zu ${MAXB} Beweise antippen, der schlimmste am besten zuletzt.</p>`+L.map((e,j)=>{const n=B.findIndex(b=>b.t===e.t),x=c.x.t===e.t;
      return `<div class="ag-dx"><p>${e.c?'🚨 ':''}${E(e.t).split(' ').map(w=>CRIME.test(w)?`<b>${w}</b>`:w).join(' ')}</p><small>${E(e.v.join(', '))}</small><div class="bar"><button data-j="${j}" data-w="b" class="${n>=0?'on':''}">${n>=0?'✓ Beweis '+'ABC'[n]:'＋ Beweis'}</button><button data-j="${j}" data-w="x" class="${x?'on':''}">${x?'✓ Entlastung':'Als Entlastung'}</button></div></div>`;}).join(''):'<p class="hint">Keine deutschen Einträge gefunden.</p>';}
  function dexUse(i,j,w){const e=DX.L[j],c=PR().c[i],v=e.v[e.v.length-1];let msg='Übernommen. Jetzt die Wörter antippen, die geschwärzt starten sollen.',n=0;
    if(w==='x'){if(c.x.t===e.t){c.x={t:'',m:[]};c.xe='';msg='Entlastung entfernt.';}else{c.x={t:e.t,m:[]};c.xe=v;}}
    else{const B=PS(c).filter(b=>b.t),k=B.findIndex(b=>b.t===e.t);
      if(k>=0){B.splice(k,1);msg='Beweis entfernt.';}else if(B.length>=MAXB){T.status('Höchstens '+MAXB+' Beweise je Pokémon – erst einen mit ✓ abwählen.');return;}else{B.push({t:e.t,m:[],e:v});n=B.length-1;}
      setPS(c,B);}
    casesUI();show(i,w==='x'&&!!c.x.t,n);T.status(msg);}
  async function dex(i){if(dexOpen(i)){DX=null;casesUI();return;}const id=PR().c[i].p;if(!id)return;const me=DX={i,id,pr:PR(),L:null};casesUI();
    try{const s=await HBW.species(id),m=new Map();s.flavor_text_entries.filter(f=>f.language.name==='de').forEach(f=>{const t=clean(f.flavor_text);if(!m.has(t))m.set(t,[]);m.get(t).push(ED[f.version.name]||f.version.name);});
      if(DX!==me)return;me.L=[...m].map(([t,v])=>({t,v,c:(t.match(new RegExp(CRIME.source,'gi'))||[]).length})).sort((a,b)=>b.c-a.c);dexFill(i);
    }catch(e){if(DX!==me)return;DX=null;const box=$('cs').querySelector(`.ag-case[data-i="${i}"] .db`);if(box)box.innerHTML='<p class="hint">Pokédex konnte nicht geladen werden – Internet prüfen und nochmal tippen.</p>';}}
  function dexFill(i){const box=$('cs').querySelector(`.ag-case[data-i="${i}"] .db`);if(!box||!dexOpen(i))return;box.innerHTML=dexHTML(i);
    box.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(!idle()){busyMsg();return;}dexUse(i,+b.dataset.j,b.dataset.w);});}
  const show=(i,x,n)=>{PV=String(i);PVX=!!x;PVN=n||0;touched();};
  const keep=(o,t)=>{const a=words(o.t),n=words(t),m=[];(o.m||[]).forEach(i=>{   // Markierungen beim Umschreiben am selben Wort halten
      let k=n[i]===a[i]?i:-1;if(k<0){const d=n.length-a.length;if(n[i+d]===a[i])k=i+d;}if(k>=0&&!m.includes(k))m.push(k);});return{t,m:m.sort((p,q)=>p-q)};};
  const LIBS=LIB.slice().sort((a,b)=>nm(a[0]).localeCompare(nm(b[0]),'de'));
  function casesUI(){const H=$('cs');H.innerHTML=vis(PR()).map((c,i)=>{const B=PS(c),chips=(o,w)=>o.t?`<div class="ag-w" data-w="${w}">${words(o.t).map((x,j)=>`<button data-j="${j}" class="${o.m.includes(j)?'on':''}">${E(x)}</button>`).join('')}</div>`:'';
    return `<div class="ag-case" data-i="${i}"><div class="bar hd"><span class="nr">${i+1}</span>${c.p?`<img src="${HBW.art(c.p)}" alt="">`:''}<b>${c.p?E(nm(c.p)):'Noch frei'}</b>
        ${solo()?'':`<button class="up"${i?'':' disabled'} title="nach oben">↑</button>`}<button class="rm"${c.p?'':' disabled'} title="Fall leeren">✕</button></div>
      <div class="bar"><input class="pq" placeholder="${c.p?'Anderes Pokémon suchen …':'Pokémon suchen (Name oder Nummer) …'}" autocomplete="off" autocorrect="off" style="flex:1 1 150px">
        <select class="lb"><option value="">Vorgemerkte Fälle …</option>${LIBS.map(l=>`<option value="${l[0]}">${E(nm(l[0]))} – ${E(l[1])}${solo()&&l[8]?' · '+(l[8].length+1)+' Beweise':''}</option>`).join('')}</select></div><div class="pr" hidden></div>
      ${c.p?`<div class="bar"><label style="flex:1 1 100%">Delikt <input class="d" value="${E(c.d)}" placeholder="z. B. Stromdiebstahl" style="width:100%"></label></div>
      <div class="bar"><button class="dx">📖 Pokédex-Einträge ansehen</button></div><div class="db"></div>
      ${B.map((b,j)=>`<div class="ag-pf" data-n="${j}"><div class="bar"><b>Beweis ${B.length>1?'ABC'[j]:''}</b>${B.length>1?`<button class="pu"${j?'':' disabled'} title="früher zeigen">↑</button><button class="px" title="Beweis entfernen">✕</button>`:''}</div>
        <textarea class="b" rows="3" placeholder="Pokédex-Text – oben ansehen und übernehmen">${E(b.t)}</textarea>${chips(b,j)}
        <div class="bar"><label style="flex:1 1 150px">Edition <input class="e" value="${E(b.e||'')}" placeholder="z. B. Ultrasonne" style="width:100%"></label></div></div>`).join('')}
      ${PF(c).length?'<p class="hint">Wörter antippen = starten geschwärzt, werden dann gelb aufgedeckt.</p>':''}
      ${B.length<MAXB&&B.every(b=>b.t)?`<div class="bar"><button class="pa">＋ Weiterer Beweis (${B.length} von ${MAXB})</button></div>`:''}
      <details${c.x.t?' open':''}><summary>Entlastung (optional, zweiter Eintrag)</summary><textarea class="x" rows="2" placeholder="z. B. für Freispruch oder Bewährung">${E(c.x.t)}</textarea>${chips(c.x,'x')}<input class="xe" value="${E(c.xe)}" placeholder="Edition" style="width:100%"></details>
      <div class="ag-bk">${BK.map(k=>`<button data-k="${k}" class="${c.k===k?'on':''}"><span class="ag-b k-${k}"><img class="u" src="${window.AG_BALLS[k].u}" alt=""><img class="d" src="${window.AG_BALLS[k].d}" alt=""></span>${BL[k].n.replace('ball','&shy;ball').replace('Hochsicherheits','Hoch&shy;sicherheits')}</button>`).join('')}</div>
      <div class="bar"><label style="flex:1 1 150px">Strafe <input class="s" value="${E(c.s)}" placeholder="${c.k==='frei'?'Freispruch':'z. B. 2 Jahre'}" style="width:100%"></label><span class="hint">${E(BL[c.k].s)}</span></div>`:''}</div>`;}).join('');
    H.querySelectorAll('.ag-case').forEach(r=>{const i=+r.dataset.i,c=()=>PR().c[i],q=s=>r.querySelector(s),pq=q('.pq'),pr=q('.pr');
      const lock=f=>(...a)=>{if(!idle()){busyMsg();return;}f(...a);};
      const pick=id=>{const o=c();if(o.p!==id){const n=NOCASE();n.p=id;n.k=o.k;PR().c[i]=n;}casesUI();show(i);T.status(nm(id)+' ist angeklagt. Über 📖 einen Beweis aussuchen.');};
      const find=()=>{const v=pq.value.trim().toLowerCase();if(!v){pr.hidden=true;return;}const num=/^#?\d+$/.test(v)?+v.replace('#',''):null;
        const R=num?ALL.filter(p=>p.id===num):ALL.filter(p=>p.n.toLowerCase().startsWith(v)).concat(ALL.filter(p=>p.n.toLowerCase().indexOf(v)>0)).slice(0,12);
        pr.hidden=false;pr.innerHTML=R.map(p=>`<button data-p="${p.id}"><img src="${HBW.art(p.id)}" alt="">${E(p.n)}</button>`).join('')||'<p class="hint">Nichts gefunden.</p>';
        pr.querySelectorAll('button').forEach(b=>b.onclick=lock(()=>pick(+b.dataset.p)));};
      pq.oninput=find;pq.onkeydown=e=>{if(e.key==='Enter'){const b=pr.querySelector('button');if(b)b.click();}};
      q('.lb').onchange=e=>{const v=+e.target.value;e.target.value='';if(!v)return;if(!idle()){busyMsg();return;}PR().c[i]=lib(v,solo());casesUI();show(i);T.status(nm(v)+' übernommen.');};
      if(q('.up'))q('.up').onclick=lock(()=>{const C=PR().c;[C[i-1],C[i]]=[C[i],C[i-1]];casesUI();touched();});
      q('.rm').onclick=lock(()=>{if((c().b.t||c().d)&&!confirm(nm(c().p)+' aus dem Prozess nehmen?'))return;PR().c[i]=NOCASE();PV='s';casesUI();touched();});
      if(!c().p)return;
      q('.dx').onclick=()=>dex(i);dexFill(i);
      const pf=(j,f)=>{const B=PS(c());f(B[j],B);setPS(c(),B);};   // Beweis j ändern
      r.querySelectorAll('.ag-pf').forEach(p=>{const j=+p.dataset.n,x=s=>p.querySelector(s);
        x('.b').oninput=()=>{pf(j,(b,B)=>{B[j]=Object.assign(keep(b,x('.b').value),{e:b.e});});show(i,0,j);};x('.b').onchange=()=>casesUI();
        x('.e').oninput=()=>{pf(j,b=>{b.e=x('.e').value;});show(i,0,j);};
        if(x('.px'))x('.px').onclick=lock(()=>{pf(j,(b,B)=>B.splice(j,1));casesUI();show(i);});
        if(x('.pu'))x('.pu').onclick=lock(()=>{pf(j,(b,B)=>{[B[j-1],B[j]]=[B[j],B[j-1]];});casesUI();show(i,0,j-1);});});
      if(q('.pa'))q('.pa').onclick=lock(()=>{const B=PS(c());B.push({t:'',m:[],e:''});setPS(c(),B);casesUI();T.status('Über 📖 einen Eintrag antippen oder den Text selbst eintragen.');});
      [['.d','d'],['.s','s'],['.xe','xe']].forEach(([s,k])=>q(s).oninput=()=>{c()[k]=q(s).value;show(i,k==='xe');});
      const chipB=()=>r.querySelectorAll('.ag-w button').forEach(b=>b.onclick=()=>{const w=b.parentElement.dataset.w,o=w==='x'?c().x:+w?c().b2[+w-1]:c().b,j=+b.dataset.j,k=o.m.indexOf(j);if(k<0)o.m.push(j);else o.m.splice(k,1);o.m.sort((a,b)=>a-b);b.classList.toggle('on',k<0);show(i,w==='x',+w||0);});chipB();
      ['x'].forEach(w=>{q('.'+w).oninput=()=>{c()[w]=keep(c()[w],q('.'+w).value);show(i,w==='x');};q('.'+w).onchange=()=>casesUI();});
      r.querySelectorAll('.ag-bk button').forEach(b=>b.onclick=()=>{c().k=b.dataset.k;casesUI();show(i);});});}

  /* ---------- ✥ Anordnen (wie Szenario-Team) ---------- */
  let drag=null,pinch=null;const ptrs=new Map(),r1=v=>Math.round(v*10)/10;
  function selUI(){$('arrSel').innerHTML=LK.map(k=>`<button data-k="${k}" class="${k===sel?'on':''}">${LN[k]}</button>`).join('');
    $('arrSel').querySelectorAll('button').forEach(b=>b.onclick=()=>{sel=b.dataset.k;selUI();draw();});
    LK.forEach(k=>EL[k].classList.toggle('ag-sel',ARR&&k===sel));T.view.classList.toggle('ag-a2',ARR&&sel==='ak');
    const v=S.lay[sel]||{s:1};$('arrS').value=Math.round((v.s||1)*100);$('arrSv').textContent=Math.round((v.s||1)*100)+' %';}
  function setArr(on){if(on&&!idle()){busyMsg();return;}ARR=on;T.view.classList.toggle('ag-arr',on);$('arrBox').hidden=!on;$('arr').textContent=on?'✓ Fertig':'✥ Anordnen';$('arr').classList.toggle('pri',!on);
    if(on)draw();else preview();selUI();mark();}
  const mark=()=>LK.forEach(k=>EL[k].classList.toggle('ag-sel',ARR&&k===sel));
  {const d0=draw;draw=function(){d0();mark();};}   // Klassen der Kästen werden beim Zeichnen zurückgesetzt
  $('arr').onclick=()=>setArr(!ARR);
  T.layer.addEventListener('pointerdown',e=>{if(!ARR)return;e.preventDefault();ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});try{T.layer.setPointerCapture(e.pointerId);}catch(_){}
    if(ptrs.size===2){drag=null;const[a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)||1,s:layGet(sel).s||1};return;}
    const sr=EL[sel].getBoundingClientRect(),ins=e.clientX>=sr.left&&e.clientX<=sr.right&&e.clientY>=sr.top&&e.clientY<=sr.bottom,el=ins?EL[sel]:e.target.closest('[data-l]');if(!el)return;
    if(el!==EL[sel]){sel=el.dataset.l;selUI();draw();}const r=T.stage.getBoundingClientRect(),v=layGet(sel);drag={k:sel,id:e.pointerId,sx:e.clientX,sy:e.clientY,x:v.x||0,y:v.y||0,w:r.width,h:r.height};});
  T.layer.addEventListener('pointermove',e=>{if(!ARR||!ptrs.has(e.pointerId))return;e.preventDefault();ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch&&ptrs.size>=2){const[a,b]=[...ptrs.values()],v=layGet(sel);v.s=Math.max(.4,Math.min(1.6,Math.round(pinch.s*Math.hypot(a.x-b.x,a.y-b.y)/pinch.d*100)/100));applyLay();selUI();return;}
    if(!drag||e.pointerId!==drag.id)return;const v=layGet(drag.k);let x=r1(drag.x+(e.clientX-drag.sx)/drag.w*100),y=r1(drag.y+(e.clientY-drag.sy)/drag.h*100);if(Math.abs(x)<1.2)x=0;if(Math.abs(y)<1.2)y=0;v.x=x;v.y=y;applyLay();});
  const endP=e=>{if(!ptrs.delete(e.pointerId))return;if(ptrs.size<2)pinch=null;if(drag&&e.pointerId===drag.id)drag=null;if(!ptrs.size)save();};
  T.layer.addEventListener('pointerup',endP);T.layer.addEventListener('pointercancel',endP);
  $('arrS').oninput=()=>{layGet(sel).s=+$('arrS').value/100;$('arrSv').textContent=$('arrS').value+' %';applyLay();save();};
  $('arrC').onclick=()=>{const v=layGet(sel),e=EL[sel];v.x=r1((v.x||0)+(T.layer.offsetWidth/2-e.offsetLeft-e.offsetWidth/2)/T.layer.offsetWidth*100);if(Math.abs(v.x)<.3)v.x=0;applyLay();save();};
  $('arrR').onclick=()=>{delete S.lay[sel];applyLay();selUI();save();};
  $('arrRA').onclick=()=>{if(!confirm('Alle Elemente zurück an ihren Platz?'))return;S.lay={};applyLay();selUI();save();};
  $('snd').checked=S.snd;$('snd').onchange=()=>{S.snd=$('snd').checked;save();};
  $('ti2').checked=S.ti!==false;$('ti2').onchange=()=>{S.ti=$('ti2').checked;save();preview();};
  $('px').value=S.px===false?'0':'1';$('px').onchange=()=>{if(!idle()){$('px').value=S.px===false?'0':'1';busyMsg();return;}S.px=$('px').value==='1';save();if(PV!=='s'){PV='s';pvUI();}preview(1);};
  $('thPx').value=S.th.px?'1':'0';$('thPx').onchange=()=>{S.th.px=$('thPx').value==='1';save();};
  $('rv').checked=!!S.rv;$('rv').onchange=()=>{if(!idle()){$('rv').checked=!!S.rv;busyMsg();return;}S.rv=$('rv').checked;touched();};

  /* ---------- 🖼 Thumbnail (Kanal-Stil wie Custom-Shiny/Ringe: Muster, Bangers gelb/weiß mit schwarzer Kontur, unten frei fürs Gesicht) ---------- */
  let TF=null,TU=null,thRun=false;
  // v645 Format: TikTok = gleiche Anordnung, auf 88 % verkleinert in den mittleren 3:4-Ausschnitt (y 240–1680) des Profil-Rasters. S.th.f='tt', fehlt = YouTube.
  function thFUI(){$('thF').querySelectorAll('button').forEach(b=>b.classList.toggle('on',(b.dataset.x==='tt')===(S.th.f==='tt')));}
  $('thF').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x==='tt')S.th.f='tt';else delete S.th.f;save();thFUI();if(TF&&!thRun)thMake();};thFUI();
  function thReset(){const s=PR(),h=s.th||{};$('thA').value=h.a??'Angeklagt!';$('thB').value=h.b??(solo()?TH1:TH0);$('thM').dataset.v=h.m||'a';$('thImg').hidden=true;$('thSh').disabled=true;TF=null;}
  function thUI(){const c=CS(),m=$('thM'),v=m.dataset.v||'a';m.innerHTML=`<option value="a">Alle ${c.length>1?c.length:''}</option>`+(c.length>1?c.map((o,i)=>`<option value="${i}">Nur ${E(nm(o.p))}</option>`).join(''):'');m.value=[...m.options].some(o=>o.value===v)?v:'a';$('thGo').disabled=!c.length;$('thBg').value=S.th.bg==='l'?'l':'d';}
  const thSave=()=>{PR().th={a:$('thA').value,b:$('thB').value,m:$('thM').value};$('thM').dataset.v=$('thM').value;save();};
  $('thA').oninput=$('thB').oninput=$('thM').onchange=thSave;$('thBg').onchange=()=>{S.th.bg=$('thBg').value;save();};
  const im=src=>new Promise(res=>{if(!src)return res(null);const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src;});
  async function thMake(){const L0=CS(),mv=$('thM').value,c=mv==='a'?L0:[L0[+mv]].filter(Boolean);if(!c.length)return;const tt=S.th.f==='tt';thRun=true;$('thGo').disabled=true;$('thInfo').textContent='Erzeuge Thumbnail …';
    try{const l=$('thBg').value==='l',tp=!!S.th.px;await Promise.all(c.flatMap(o=>tp?[load(o.p),loadPx(o.p)]:[load(o.p)]));if(c.some(o=>!TR.has(o.p)))throw new Error('bild');
      try{await Promise.all([document.fonts.load("80px Bangers"),document.fonts.load("40px AgType")]);}catch(e){}
      const [pat,...B]=await Promise.all([im(l?window.MU_PAT_SRC_L:window.MU_PAT_SRC)].concat(c.flatMap(o=>[im(window.AG_BALLS[o.k].u),im(window.AG_BALLS[o.k].d)])));
      const Wd=1080,H=1920,cv=document.createElement('canvas');cv.width=Wd;cv.height=H;const x=cv.getContext('2d');
      x.fillStyle=l?'#f3f4f6':'#26272c';x.fillRect(0,0,Wd,H);if(pat){const t=Math.round(Wd*.34);for(let b=0;b<H;b+=t)for(let a=0;a<Wd;a+=t)x.drawImage(pat,a,b,t,t);}
      const vg=x.createRadialGradient(Wd/2,H/2,Wd*.35,Wd/2,H/2,H*.62);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,l?'rgba(60,64,80,.18)':'rgba(0,0,0,.55)');x.fillStyle=vg;x.fillRect(0,0,Wd,H);
      const word=(s,cx,y,max,fill,rot,mw,sw)=>{if(!s)return;x.save();x.font=`${max}px Bangers, 'Luckiest Guy', system-ui`;const w=x.measureText(s).width,f=w>mw?max*mw/w:max;x.font=`${f}px Bangers, 'Luckiest Guy', system-ui`;x.translate(cx,y);x.rotate(rot*Math.PI/180);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
        x.fillStyle=x.strokeStyle='rgba(0,0,0,.75)';x.lineWidth=f*.17;x.strokeText(s,f*.05,f*.06);x.fillText(s,f*.05,f*.06);x.strokeStyle=sw||'#000';x.lineWidth=f*.16;x.strokeText(s,0,0);x.fillStyle=fill;x.fillText(s,0,0);x.restore();};
      if(tt){x.save();x.translate(Wd*.06,202);x.scale(.88,.88);}
      // Zelle
      const n=c.length,X0=60,Y0=n===1?566:520,CW=960,CH=n===1?770:760;   // v649 Einzelfall: Pokémon frei in der Zelle, Ball + Delikt als eigene Zeile darunter
      x.save();x.shadowColor=l?'rgba(40,44,60,.45)':'rgba(255,190,60,.45)';x.shadowBlur=80;x.fillStyle='#14161b';x.fillRect(X0,Y0,CW,CH);x.restore();
      const g=x.createRadialGradient(Wd/2,Y0+CH*.45,30,Wd/2,Y0+CH*.45,CW*.6);g.addColorStop(0,'#6b7382');g.addColorStop(1,'#23262e');x.fillStyle=g;x.fillRect(X0,Y0,CW,CH);
      x.strokeStyle='rgba(255,255,255,.16)';x.lineWidth=5;for(let i=1;i<6;i++){x.beginPath();x.moveTo(X0,Y0+i*CH/6);x.lineTo(X0+CW,Y0+i*CH/6);x.stroke();}
      const PX=n===1?[540]:n===2?[310,770]:[225,540,855],ord=n===3?[1,0,2]:c.map((_,i)=>i);
      const box=i=>{const h=(BY.get(c[i].p)||{h:1}).h,f=Math.max(.8,Math.min(1.15,Math.pow(h/1.4,.16))),mw=(n===2?470:390)*f,mh=(n===2?600:500)*f;return n===1?[740,590]:[mw,mh];};
      const km=Math.min(...c.map((o,i)=>{const t=pkT(o.p,tp),[a,b]=box(i);return t.u?Math.min(a/t.bw,b/t.bh):1e9;}))*1.5;   // Pixelgröße angleichen wie auf der Bühne
      ord.forEach(i=>{const t=pkT(c[i].p,tp),[mw,mh]=box(i),k=t.u?Math.max(1,Math.floor(Math.min(mw/t.bw,mh/t.bh,km))):Math.min(mw/t.bw,mh/t.bh,1.9),w=t.bw*k,hh=t.bh*k;
        x.save();x.shadowColor='rgba(0,0,0,.7)';x.shadowBlur=34;x.shadowOffsetY=14;x.imageSmoothingEnabled=!t.u;x.drawImage(t.im,t.bx,t.by,t.bw,t.bh,Math.max(X0+16,Math.min(X0+CW-16-w,PX[i]-w/2)),n===1?Y0+26+(CH-52-hh)*.56:Y0+CH-50-hh,w,hh);x.restore();});
      if(n===1){   // sechs Stäbe, die mittleren nach außen gebogen: das Gesicht bleibt frei
        const N=6,mid=(N-1)/2,ym=Y0+CH*.46;for(let i=0;i<N;i++){const bx=X0+34+i*(CW-68)/(N-1),d=i-mid,o=Math.sign(d)*(Math.abs(d)<1?150:Math.abs(d)<2?62:0);
          const bar=(dx,w,f)=>{x.beginPath();x.moveTo(bx+dx,Y0);x.bezierCurveTo(bx+dx,Y0+CH*.2,bx+o+dx,ym-CH*.2,bx+o+dx,ym);x.bezierCurveTo(bx+o+dx,ym+CH*.2,bx+dx,Y0+CH*.8,bx+dx,Y0+CH);x.lineWidth=w;x.strokeStyle=f;x.stroke();};
          bar(0,36,'#22242a');bar(0,24,'#7f8a9a');bar(-1,15,'#b4bece');bar(-4,6,'#e8edf4');}
      }else {const N=9;for(let i=0;i<N;i++){const bx=X0+34+i*(CW-68)/(N-1);x.fillStyle='#22242a';x.fillRect(bx-18,Y0,36,CH);const bg=x.createLinearGradient(bx-12,0,bx+12,0);bg.addColorStop(0,'#9aa5b5');bg.addColorStop(.3,'#e2e8f0');bg.addColorStop(1,'#6b7585');x.fillStyle=bg;x.fillRect(bx-12,Y0,24,CH);}}
      for(const y of[Y0-22,Y0+CH-26]){x.fillStyle='#22242a';x.fillRect(X0-14,y-6,CW+28,60);x.fillStyle='#5b626e';x.fillRect(X0-8,y,CW+16,48);x.fillStyle='#d3dae4';for(let i=0;i<8;i++){x.beginPath();x.arc(X0+88+i*112,y+24,8,0,7);x.fill();}}
      word($('thA').value.toUpperCase(),Wd/2,n===1?196:205,220,'#ffd628',-3,Wd*.9);word($('thB').value.toUpperCase(),Wd/2,n===1?404:400,n===1?112:120,'#ffffff',-3,Wd*(n===1?.8:.88));
      // Bälle auf dem unteren Balken + Delikt
      const ball=(i,cx,cy,bs)=>{x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=22;x.shadowOffsetY=10;x.drawImage(B[i*2],cx-bs/2,cy-bs/2,bs,bs);x.restore();x.drawImage(B[i*2+1],cx-bs/2,cy-bs/2,bs,bs);};
      if(n===1){const s=c[0].d?c[0].d.toUpperCase()+'?':'',bs=330,gap=4,y=Y0+CH+176;x.font="100px Bangers, 'Luckiest Guy', system-ui";
        // lange Delikte zweizeilig, Ball + Text gemeinsam mittig
        let L=[s];if(s.includes(' ')&&x.measureText(s).width>560){const w=s.split(' ');let b=1e9;for(let q=1;q<w.length;q++){const l=[w.slice(0,q).join(' '),w.slice(q).join(' ')],m=Math.max(...l.map(t=>x.measureText(t).width));if(m<b){b=m;L=l;}}}
        const m=Math.max(...L.map(t=>x.measureText(t).width))/100,f=Math.min(L.length>1?112:160,620/(m||1)),w=s?m*f:0,x0=(Wd-bs-(s?gap+w:0))/2;ball(0,x0+bs/2,y,bs);
        if(s)L.forEach((t,q)=>word(t,x0+bs+gap+w/2,y+(q-(L.length-1)/2)*f*1.12,f,'#ff4b3a',-3,1e9,'#fff'));
      }else{const bs=n===2?380:330;c.forEach((o,i)=>{const yb=Y0+CH+78;ball(i,PX[i],yb,bs);if(o.d)word(o.d.toUpperCase(),PX[i],yb+bs*.42,74,'#ff4b3a',-3,n===2?430:274,'#fff');});}
      if(tt)x.restore();
      const blob=await new Promise(r=>cv.toBlob(r,'image/png'));if(!blob)throw new Error('png');
      TF=new File([blob],`thumbnail-${tt?'tiktok-':''}angeklagt-${(PR().t||'prozess').toLowerCase().replace(/[^a-z0-9äöüß]+/g,'-')}.png`,{type:'image/png'});if(TU)URL.revokeObjectURL(TU);TU=URL.createObjectURL(blob);$('thImg').src=TU;$('thImg').hidden=false;$('thSh').disabled=false;
      $('thInfo').textContent='Fertig · '+(tt?'TikTok · ':'')+'1080 × 1920 · Bild lange drücken → „Zu Fotos hinzufügen“ oder ⇪ Teilen.';
    }catch(e){console.error(e);$('thInfo').textContent='Thumbnail ließ sich nicht erzeugen – Internet prüfen und nochmal tippen.';}
    finally{thRun=false;$('thGo').disabled=false;}
    if(TF&&tt!==(S.th.f==='tt'))return thMake();}   // während des Rechnens umgeschaltet
  $('thGo').onclick=thMake;
  $('thSh').onclick=async()=>{if(!TF)return;try{if(navigator.canShare&&navigator.canShare({files:[TF]})){await navigator.share({files:[TF]});return;}}catch(e){if(e&&e.name==='AbortError')return;}
    const a=document.createElement('a');a.href=TU;a.download=TF.name;document.body.appendChild(a);a.click();a.remove();};

  T.onFormat(()=>{if(idle())preview();});T.onResize(()=>{if(idle())preview();});
  T.onActive(on=>{if(!on){clearTimeout(rvT);if(ARR)setArr(false);return;}
    STEPS=steps();T.updFlow();T.reset2();if(document.fonts)Promise.all([document.fonts.load("40px AgType"),document.fonts.load("40px Bangers")]).then(()=>preview()).catch(()=>{});});
  window.HBWVX.hbw(T,{name:()=>'Angeklagt '+(PR().t||''),check:()=>!STEPS.length?'Erst einen Prozess mit Pokémon wählen.':null});   // 🎞 Video erstellen (v640)
  applyLay();listUI();headUI();casesUI();thReset();thUI();pvUI();STEPS=steps();T.updFlow();
})();
