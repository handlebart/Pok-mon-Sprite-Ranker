# Menü-Karte der Sprite-Zeitreise: Zeitpfeil, auf dem ein Pokéball von grob verpixelt bis gestochen scharf wird
import math
def pixball(cx,cy,r,n):
    """Pokéball aus n×n Pixeln (je kleiner n, desto gröber)"""
    out=[];c=2*r/n
    for j in range(n):
        for i in range(n):
            x=-r+(i+.5)*c;y=-r+(j+.5)*c;d=math.hypot(x,y)
            if d>r:continue
            if d>r-c*0.9: col='#111'                      # Umriss
            elif d<r*0.30: col='#111' if d>r*0.18 else '#fff'   # Knopf
            elif abs(y)<r*0.10: col='#111'                # Mittelband
            else: col='#e53935' if y<0 else '#f4f4f4'
            out.append(f'<rect x="{cx-r+i*c:.2f}" y="{cy-r+j*c:.2f}" width="{c+.35:.2f}" height="{c+.35:.2f}" fill="{col}"/>')
    return ''.join(out)
def sharpball(cx,cy,r):
    return (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#f4f4f4" stroke="#111" stroke-width="{r*.12:.1f}"/>'
            f'<path d="M{cx-r} {cy} A{r} {r} 0 0 1 {cx+r} {cy}Z" fill="#e53935" stroke="#111" stroke-width="{r*.12:.1f}"/>'
            f'<rect x="{cx-r}" y="{cy-r*.09:.1f}" width="{2*r}" height="{r*.18:.1f}" fill="#111"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r*.3:.1f}" fill="#111"/><circle cx="{cx}" cy="{cy}" r="{r*.17:.1f}" fill="#fff"/>'
            f'<path d="M{cx-r*.55:.1f} {cy-r*.55:.1f} a{r*.75:.1f} {r*.75:.1f} 0 0 1 {r*.45:.1f} {-r*.25:.1f}" fill="none" stroke="#fff" stroke-width="{r*.1:.1f}" stroke-linecap="round" opacity=".8"/>')
def card():
    # Pfeil von links unten nach rechts oben; vier Bälle: 6×6 → 9×9 → 14×14 Pixel → glatt
    balls=[(40,150,16,6),(78,124,20,9),(116,94,23,14),(148,62,25,0)]
    g=''
    for k,(x,y,r,n) in enumerate(balls):
        inner=pixball(x,y,r,n) if n else sharpball(x,y,r)
        g+=f'<g class="tb" style="animation-delay:{k*0.45:.2f}s;transform-origin:{x}px {y}px">{inner}</g>'
    years=''
    svg=f'''<svg viewBox="0 0 200 200">
          <rect x="0" y="0" width="200" height="200" rx="18" fill="#5b3aa8"/>
          <path d="M20 176 C70 160 120 120 176 34" fill="none" stroke="#2c1b5c" stroke-width="13" stroke-linecap="round"/>
          <path class="ta" d="M20 176 C70 160 120 120 176 34" fill="none" stroke="#fdd835" stroke-width="6" stroke-linecap="round" stroke-dasharray="10 9"/>
          <path d="M163 36 L182 22 L184 46Z" fill="#fdd835" stroke="#2c1b5c" stroke-width="3" stroke-linejoin="round"/>
          <g class="ty">{years}</g>
          {g}
        </svg>'''
    return f'''      <button class="toolCard" data-view="zeitreise"><div class="in">
        <div class="prev prevTime">{svg}</div>
        <h2>Sprite-Zeitreise</h2><p>Shorts · Ein Pokémon durch alle Generationen</p>
      </div></button>'''
CSS='''
.prevTime .ta{animation:taflow 1.6s linear infinite}
@keyframes taflow{to{stroke-dashoffset:-38}}
.prevTime .tb{animation:tbpop 4s cubic-bezier(.3,1.6,.5,1) infinite}
@keyframes tbpop{0%,4%{transform:scale(.6);opacity:0}14%{transform:scale(1.12);opacity:1}22%,86%{transform:scale(1);opacity:1}96%,100%{transform:scale(.6);opacity:0}}
.prevTime .ty text{font:800 11px system-ui,-apple-system,sans-serif;fill:#e9e2ff;opacity:.85}
/* gleich dicker Rahmen: Innenteil füllt die (auf Reihenhöhe gestreckte) Karte ganz aus */
.toolCard{display:flex;align-items:stretch}
.toolCard .in{flex:1 1 auto;width:100%;box-sizing:border-box;justify-content:flex-start}
/* vier Karten: Querformat eine Reihe, sonst 2 × 2 */
#toolCards{max-width:1320px;gap:22px}
.toolCard{flex:1 1 230px;max-width:300px}
.toolCard .in{padding:22px 16px 20px;gap:12px}
.toolCard h2{font-size:25px}
.toolCard p{font-size:13px}
.prev{width:170px;height:170px}
@media (max-width:1000px){#toolCards{max-width:640px}.toolCard{flex:1 1 40%}}
@media (max-width:600px){
  #toolsInner{gap:2vh;padding:14px}
  #toolCards{gap:12px}
  .toolCard{flex:1 1 40%;border-radius:18px}
  .toolCard .in{padding:12px 8px 12px;gap:8px;border-radius:15px}
  .prev{width:min(32vw,130px);height:min(32vw,130px)}
  .toolCard h2{font-size:16px}
  .toolCard p{font-size:11px}
}
'''
