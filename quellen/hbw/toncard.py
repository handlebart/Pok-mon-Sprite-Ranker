# Menü-Karte Ton aus Video: Filmstreifen läuft durch, darunter schlägt die Tonwelle aus
def card():
    fr=''.join(f'<g transform="translate({x} 34)"><rect width="56" height="58" rx="5" fill="{c}"/><path d="M22 18l18 11-18 11z" fill="#fff"/></g>' for x,c in((-46,'#43a047'),(20,'#e53935'),(86,'#fb8c00'),(152,'#2f8fe0'),(218,'#43a047')))
    ho=''.join(f'<rect x="{x}" y="{y}" width="11" height="8" rx="2" fill="#f4f4f4"/>' for x in range(-54,280,22) for y in(20,98))
    H=[22,40,62,34,70,48,76,38,58,30,44,20]
    wv=''.join(f'<rect class="toW" style="animation-delay:{-i*.17:.2f}s" x="{23+i*13}" y="{150-h/2:g}" width="8" height="{h}" rx="4" fill="#fdd835"/>' for i,h in enumerate(H))
    svg=f'''<svg viewBox="0 0 200 200"><defs><clipPath id="toR"><rect width="200" height="200" rx="18"/></clipPath></defs>
      <rect width="200" height="200" rx="18" fill="#2b2f6b"/><g clip-path="url(#toR)"><rect y="14" width="200" height="98" fill="#15171c"/><g class="toF">{ho}{fr}</g>{wv}</g></svg>'''
    return f'''      <button class="toolCard" data-view="ton"><div class="in">
        <div class="prev prevTo">{svg}</div>
        <h2>Ton aus Video</h2><p>Helfer · Originalton als M4A</p>
      </div></button>'''
CSS='''
.prevTo .toF{animation:toF 5s linear infinite}
@keyframes toF{to{transform:translateX(-66px)}}
.prevTo .toW{transform-box:fill-box;transform-origin:center;animation:toW 1.1s ease-in-out infinite}
@keyframes toW{50%{transform:scaleY(.35)}}
/* neun Karten (v632): iPad quer 5 + 4, iPad/iPhone hoch 3 + 3 + 3, iPhone quer 5 + 4 */
@media (min-width:601px){#toolCards{grid-template-columns:repeat(5,minmax(0,1fr))}}
@media (min-width:601px) and (max-width:1000px) and (min-height:501px){#toolCards{grid-template-columns:repeat(3,minmax(0,1fr))}}
/* iPhone hoch: volle dritte Reihe, darunter Platz fürs Werkstatt-Icon (Safe-Area unten mitgerechnet) */
@media (max-width:600px){#toolsInner{gap:1.4vh;padding-bottom:calc(max(24px,calc(env(safe-area-inset-bottom) + 6px)) + 98px)}.prev{width:min(21vw,8.6vh);height:min(21vw,8.6vh)}.toolCard .in{padding:9px 5px;gap:6px}.toolCard p{font-size:10.5px}}
@media (max-width:600px) and (max-height:760px){.prev{width:min(20vw,9.5vh);height:min(20vw,9.5vh)}.toolCard .in{padding:6px 4px;gap:5px}#toolsInner{padding-bottom:104px}}
'''
