import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:70],s.count(a)); s=s.replace(a,b)
import os
H=os.path.join(os.path.dirname(os.path.abspath(__file__)),'hbw')+'/'
css=open(H+'base.css').read()
tools=[t for t in sys.argv[3:]]
for t in tools: css+=open(H+t+'.css').read()
sys.path.insert(0,H);import zrcard as ZRC
import cscard as CSC
import kqcard as KQC
import szcard as SZC
import agcard as AGC
import toncard as TOC
css+=ZRC.CSS+CSC.CSS+KQC.CSS+AGC.CSS+SZC.CSS+TOC.CSS
rep('</style>\n</head>', css+'</style>\n</head>')
# Werkstatt im Tool-Menü
rep('''  <button id="backupLink">⇅ Sicherung</button>''','''  <button id="backupLink">⇅ Sicherung</button>''')
rep('''        <h2>Pokémon-Region</h2><p>Long-Format · Spielwelt-Karte mit Routen</p>
      </div></button>
    </div>''','''        <h2>Pokémon-Region</h2><p>Long-Format · Spielwelt-Karte mit Routen</p>
      </div></button>
'''+ZRC.card()+'''
'''+CSC.card()+'''
'''+KQC.card()+'''
'''+SZC.card()+'''
'''+AGC.card()+'''
'''+TOC.card()+'''
    </div>
    <div id="werkstatt" hidden><div class="wsPop" hidden><span class="wsLabel">Werkstatt · Tools in Arbeit</span><div class="wsList"></div></div>
      <button id="wsIcon" aria-label="Werkstatt"><span class="wsIn"><svg viewBox="0 0 100 100"><rect width="100" height="100" rx="12" fill="#3b2a17"/>
<g class="wsGear"><path fill="#6b7080" d="M50 22l5 1 2 7 6 3 7-3 4 4-3 7 3 6 7 2 1 5-1 5-7 2-3 6 3 7-4 4-7-3-6 3-2 7-5 1-5-1-2-7-6-3-7 3-4-4 3-7-3-6-7-2-1-5 1-5 7-2 3-6-3-7 4-4 7 3 6-3 2-7z"/><circle cx="50" cy="50" r="10" fill="#3b2a17"/></g>
<g transform="rotate(-45 50 50)"><rect x="45" y="18" width="10" height="56" rx="4" fill="#fdd835" stroke="#111" stroke-width="3"/><path d="M40 12h20v12a10 10 0 0 1-20 0z" fill="#fb8c00" stroke="#111" stroke-width="3"/><rect x="47" y="5" width="6" height="12" fill="#3b2a17"/></g>
<g transform="rotate(45 50 50)"><rect x="46.5" y="30" width="7" height="46" rx="2" fill="#cfd3dc" stroke="#111" stroke-width="3"/><rect x="43" y="66" width="14" height="24" rx="5" fill="#e53935" stroke="#111" stroke-width="3"/></g></svg></span><b>Werkstatt</b></button></div>''')
# Werkstatt-Icon: Liste auf- und zuklappen
rep('<script>\n/* ===== Datei speichern: Teilen-Menü','''<script>
(function(){const w=document.getElementById('werkstatt'),b=document.getElementById('wsIcon'),p=w.querySelector('.wsPop');
  b.addEventListener('click',e=>{e.stopPropagation();p.hidden=!p.hidden;w.classList.toggle('open',!p.hidden);});
  document.addEventListener('click',e=>{if(!p.hidden&&!w.contains(e.target)){p.hidden=true;w.classList.remove('open');}});
  w.querySelector('.wsList').addEventListener('click',()=>{p.hidden=true;w.classList.remove('open');});})();
</script>
<script>
/* ===== Datei speichern: Teilen-Menü''')
# Künstliche Uhr (HBWCK, seit v640) vor allem anderen: die Ringe holen sich ihre Zeitgeber daraus
rep('<script>\n/* ===== POKEMON-RINGE JS','<script>\n'+open(H+'clock.js').read()+'\n</script>\n<script>\n/* ===== POKEMON-RINGE JS')
# Tool-Scripts vor dem Speichern-Script
js='<div id="hbwAnchor"></div>\n<script>\n'+open(H+'base.js').read()+'\n</script>\n'
js+='<script>\n'+open(H+'zremb.js').read()+'\n</script>\n'
js+='<script>\n'+open(H+'paint.js').read()+'\n</script>\n'   # Bühnen-Maler (HBWPAINT, seit v640)
js+='<script>\n'+open(H+'vx.js').read()+'\n</script>\n'   # Video-Export (HBWVX, seit v637)
for t in tools:
    if os.path.exists(H+t+'data.js'): js+='<script>\n'+open(H+t+'data.js').read()+'\n</script>\n'   # eingebaute Daten eines Tools (z. B. kqdata.js)
    if os.path.exists(H+t+'mask.js'): js+='<script>\n'+open(H+t+'mask.js').read()+'\n</script>\n'   # Flächen-Karten (csmask.js, seit v646)
    js+='<script>\n'+open(H+t+'.js').read()+'\n</script>\n'
rep('<script>\n/* ===== Datei speichern: Teilen-Menü', js+'<script>\n/* ===== Datei speichern: Teilen-Menü')
# Muster-Loop: Werkstatt-Tools dürfen den Canvas-Loop erzwingen
rep("  if(Math.min(screen.width,screen.height)<600){","  if(!opt.canvas&&Math.min(screen.width,screen.height)<600){")
# Ansichten umschalten
rep("  const map={start:'startView',tools:'toolsView',pokemonRinge:'pokemonRingeView',auslese:'ausleseView',region:'regionView'};",
    "  const map=Object.assign({start:'startView',tools:'toolsView',pokemonRinge:'pokemonRingeView',auslese:'ausleseView',region:'regionView'},window.HBW_VIEWS||{});")
rep("  if(typeof window.auslSetActive==='function')window.auslSetActive(view==='auslese');",
    "  if(typeof window.auslSetActive==='function')window.auslSetActive(view==='auslese');\n  for(const[k,f]of Object.entries(window.HBW_ACT||{}))f(view===k);")
rep("document.body.style.overflow=(view==='start'||view==='tools'||view==='region')?'hidden':'';",
    "document.body.style.overflow=(view==='start'||view==='tools'||view==='region'||(window.HBW_VIEWS&&window.HBW_VIEWS[view]))?'hidden':'';")
import re
v=re.search(r'<div id="verTag">Version (\d+)</div>',s);n=int(v.group(1))
s=s.replace(v.group(0),f'<div id="verTag">Version {n+1}</div>')
open(dst,'w',encoding='utf-8').write(s)
print('ok version',n+1)
