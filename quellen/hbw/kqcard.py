# Menü-Karte Kategorie-Quiz: Kategorie-Karte mit „?“, darüber baut sich der Stapel aus Kreisen auf und zieht sich am Ende auseinander
def card():
    C=[('#5bbf6a',0),('#f08a3a',0),('#4fa3e0',1),('#f2c94c',0)]   # Farbe, falsch?
    circ=''
    for i,(col,no) in enumerate(C):
        x=48+i*21
        inner=(f'<circle cx="{x}" cy="54" r="15" fill="#2a2e38" stroke="#ff5252" stroke-width="3.5"/><circle cx="{x}" cy="56" r="7" fill="{col}" opacity=".35"/>'
               f'<path d="M{x-6} 48 l12 12 M{x+6} 48 l-12 12" stroke="#ff5252" stroke-width="4" stroke-linecap="round"/>') if no else \
              (f'<circle cx="{x}" cy="54" r="15" fill="#2a2e38" stroke="#fff" stroke-width="3.5"/><circle cx="{x}" cy="57" r="8" fill="{col}"/>'
               f'<circle cx="{x-3}" cy="50" r="4" fill="{col}"/><circle cx="{x+4}" cy="50" r="3" fill="{col}"/>')
        circ+=f'<g class="kqSp" style="--i:{i}"><g class="kqC kqC{i}">{inner}</g></g>'
    svg=f'''<svg viewBox="0 0 200 200">
      <defs><linearGradient id="kqR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e53935"/><stop offset=".4" stop-color="#fb8c00"/><stop offset=".7" stop-color="#fdd835"/><stop offset="1" stop-color="#43a047"/></linearGradient></defs>
      <rect x="0" y="0" width="200" height="200" rx="18" fill="#2b1d3f"/>
      <g class="kqCard"><rect x="30" y="96" width="140" height="66" rx="13" fill="#17191f" stroke="url(#kqR)" stroke-width="5"/>
        <rect x="62" y="108" width="76" height="7" rx="3.5" fill="#fdd835"/>
        <text class="kqQ" x="100" y="152" text-anchor="middle" font-family="'Lilita One',system-ui,sans-serif" font-size="34" fill="#fff" stroke="#111" stroke-width="3" paint-order="stroke">? ? ?</text></g>
      {circ}
      <text class="kqN" x="150" y="61" font-family="'Lilita One',system-ui,sans-serif" font-size="20" fill="#fff" stroke="#111" stroke-width="3" paint-order="stroke">3/4</text>
    </svg>'''
    return f'''      <button class="toolCard" data-view="kq"><div class="in">
        <div class="prev prevKq">{svg}</div>
        <h2>Kategorie-Quiz</h2><p>Shorts · Zu zweit: 6 Kategorien, ein Team</p>
      </div></button>'''
# Kreise ploppen nacheinander auf, ziehen sich auseinander, verschwinden – Schleife 6 s
CSS='''
.prevKq .kqC{transform-box:fill-box;transform-origin:center}
.prevKq .kqSp{animation:kqcSp 6s ease-in-out infinite}
@keyframes kqcSp{0%,62%{transform:none}70%,92%{transform:translateX(calc(var(--i) * 8px))}100%{transform:none}}
.prevKq .kqN{animation:kqcN 6s infinite}
@keyframes kqcN{0%,55%{opacity:0}60%,94%{opacity:1}100%{opacity:0}}
.prevKq .kqQ{animation:kqcQ 1.5s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes kqcQ{50%{transform:scale(1.08)}}
'''+''.join(f'''.prevKq .kqC{i}{{animation:kqc{i} 6s cubic-bezier(.3,1.5,.5,1) infinite}}
@keyframes kqc{i}{{0%,{4+i*12}%{{transform:scale(0)}}{9+i*12}%,92%{{transform:scale(1)}}97%,100%{{transform:scale(0)}}}}
''' for i in range(4))
CSS+='''
/* sechs Karten: Querformat eine Reihe, Hochformat 3 + 3 */
@media (min-width:1001px){#toolCards{max-width:1600px}.toolCard{flex:1 1 180px;max-width:250px}}
'''
