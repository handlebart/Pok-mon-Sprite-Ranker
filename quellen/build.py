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
css+=ZRC.CSS+CSC.CSS+KQC.CSS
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
    </div>
    <div id="werkstatt" hidden><span class="wsLabel">🔧 Werkstatt</span><div class="wsList"></div></div>''')
# Tool-Scripts vor dem Speichern-Script
js='<div id="hbwAnchor"></div>\n<script>\n'+open(H+'base.js').read()+'\n</script>\n'
js+='<script>\n'+open(H+'zremb.js').read()+'\n</script>\n'
for t in tools:
    if os.path.exists(H+t+'data.js'): js+='<script>\n'+open(H+t+'data.js').read()+'\n</script>\n'   # eingebaute Daten eines Tools (z. B. kqdata.js)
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
