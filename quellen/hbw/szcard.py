# Menü-Karte Szenario-Team: Rollen-Karten fächern auf (Feuer, Wasser, Schutz), darüber die Szenario-Insel, unten steigt die Überlebens-Leiste
def card():
    IC=['<path d="M0-17c3 8 12 11 12 21a12 12 0 0 1-24 0c0-5 3-8 5-11 1 4 3 5 5 5 2-5-1-9 2-15z" fill="#fff"/>',
        '<path d="M0-16c6 9 11 15 11 21a11 11 0 0 1-22 0c0-6 5-12 11-21z" fill="#fff"/>',
        '<path d="M0-16l13 5c0 14-4 22-13 28-9-6-13-14-13-28z" fill="#fff"/>']
    C=['#fb8c00','#2f8fe0','#43a047'];cs=''
    for i in range(3):
        cs+=f'<g class="szC szC{i}"><rect x="72" y="58" width="56" height="78" rx="9" fill="{C[i]}" stroke="#15171c" stroke-width="5"/><rect x="78" y="64" width="44" height="66" rx="5" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2.5"/><g transform="translate(100 97)">{IC[i]}</g></g>'
    svg=f'''<svg viewBox="0 0 200 200">
      <rect width="200" height="200" rx="18" fill="#0f5257"/>
      <g fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="5" stroke-linecap="round"><path class="szW" d="M-20 128q12-9 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0"/></g>
      <g stroke="#15171c" stroke-width="4" stroke-linejoin="round"><circle cx="160" cy="36" r="13" fill="#fdd835"/><path d="M66 54c6-15 62-15 70 0z" fill="#f2d08a"/><path d="M97 44c-1-9 1-14 5-19l6 3c-4 4-5 9-4 16z" fill="#a8703a"/><path d="M105 27c-8-9-19-8-25-1 9-1 14 1 25 1zM105 27c1-11 11-15 21-11-9 3-12 6-21 11zM105 27c10-4 20 1 22 10-7-5-12-7-22-10z" fill="#5ccf6b"/></g>
      {cs}
      <rect x="28" y="160" width="144" height="19" rx="9.5" fill="#15171c"/><rect class="szB" x="32" y="164" width="136" height="11" rx="5.5" fill="#43a047"/>
    </svg>'''
    return f'''      <button class="toolCard" data-view="szenario"><div class="in">
        <div class="prev prevSz">{svg}</div>
        <h2>Szenario-Team</h2><p>Shorts · Wen nimmst du mit?</p>
      </div></button>'''
CSS='''
.prevSz .szC{transform-origin:100px 170px}
.prevSz .szC0{animation:szc0 6s cubic-bezier(.3,1.4,.5,1) infinite}.prevSz .szC1{animation:szc1 6s cubic-bezier(.3,1.4,.5,1) infinite}.prevSz .szC2{animation:szc2 6s cubic-bezier(.3,1.4,.5,1) infinite}
@keyframes szc0{0%,5%{transform:rotate(70deg) scale(.6);opacity:0}14%,28%{transform:none;opacity:1}40%,92%{transform:rotate(-32deg);opacity:1}100%{transform:rotate(-32deg);opacity:0}}
@keyframes szc1{0%,24%{transform:rotate(70deg) scale(.6);opacity:0}34%,92%{transform:none;opacity:1}100%{transform:none;opacity:0}}
@keyframes szc2{0%,44%{transform:rotate(70deg) scale(.6);opacity:0}54%,92%{transform:rotate(32deg);opacity:1}100%{transform:rotate(32deg);opacity:0}}
.prevSz .szB{transform-box:fill-box;transform-origin:left;animation:szcB 6s ease-out infinite}
@keyframes szcB{0%,10%{transform:scaleX(.06);fill:#e53935}18%,30%{transform:scaleX(.33);fill:#fb8c00}38%,50%{transform:scaleX(.66);fill:#fdd835}58%,94%{transform:none;fill:#43a047}100%{transform:scaleX(.06);fill:#e53935}}
.prevSz .szW{animation:szcW 4s ease-in-out infinite}
@keyframes szcW{50%{transform:translateX(12px)}}
/* acht Karten (v622): 4 + 4, iPhone hoch 3 + 3 + 2 (unten rechts bleibt Platz fürs Werkstatt-Icon) */
#toolCards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px;max-width:1120px}
.toolCard,.toolCard:nth-child(n){max-width:none;width:100%}
@media (min-width:601px){.toolCard .in{padding:16px 10px 15px;gap:9px}.toolCard h2{font-size:21px}.toolCard p{font-size:12.5px}.prev{width:min(150px,17vh,16vw);height:min(150px,17vh,16vw)}}
@media (min-width:601px) and (max-width:1000px){#toolCards{gap:14px}.toolCard h2{font-size:17px}.toolCard p{font-size:11.5px}}
@media (min-width:601px) and (min-height:501px){#toolsInner{padding-bottom:96px}}
@media (max-width:600px){#toolCards{grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}#toolsInner{gap:2vh;padding:max(14px,env(safe-area-inset-top)) 14px 62px}}
@media (max-width:600px) and (max-height:760px){.toolCard p{display:none}.toolCard .in{padding:8px 4px}.prev{width:min(23vw,12vh);height:min(23vw,12vh)}#toolsHead img{height:38px}}
/* iPhone quer: nur Symbol + Name */
@media (min-width:601px) and (max-height:500px){#toolsInner{gap:8px;padding:8px max(100px,calc(env(safe-area-inset-right) + 84px)) 52px;justify-content:flex-start}#toolsHead img{height:28px}#toolCards{gap:8px;max-width:620px}.toolCard p{display:none}.toolCard{border-radius:14px}.toolCard .in{padding:6px 4px;gap:4px;border-radius:12px}.toolCard h2{font-size:13px}.prev{width:20vh;height:20vh}}
'''
