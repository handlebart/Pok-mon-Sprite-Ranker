# Menü-Karte Custom-Shiny: Pokéball, dessen obere Hälfte als Farbe über ihn läuft (Farbwechsel), mit Shiny-Funkeln und Pinsel
def card():
    svg='''<svg viewBox="0 0 200 200">
      <defs>
        <linearGradient id="csG" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#ff5d8f"><animate attributeName="stop-color" values="#ff5d8f;#ffb347;#5ee38a;#4fc3f7;#b388ff;#ff5d8f" dur="6s" repeatCount="indefinite"/></stop>
          <stop offset="1" stop-color="#4fc3f7"><animate attributeName="stop-color" values="#4fc3f7;#b388ff;#ff5d8f;#ffb347;#5ee38a;#4fc3f7" dur="6s" repeatCount="indefinite"/></stop>
        </linearGradient>
        <clipPath id="csC"><circle cx="96" cy="104" r="58"/></clipPath>
      </defs>
      <rect x="0" y="0" width="200" height="200" rx="18" fill="#17324d"/>
      <circle cx="96" cy="104" r="58" fill="#f4f4f4"/>
      <g clip-path="url(#csC)">
        <path class="csFl" d="M30 40 H170 V104 H30Z" fill="url(#csG)"/>
        <path class="csDr" d="M52 104 q4 18 8 0 M84 104 q5 26 10 0 M120 104 q4 14 8 0" fill="url(#csG)"/>
      </g>
      <circle cx="96" cy="104" r="58" fill="none" stroke="#0e1a26" stroke-width="7"/>
      <rect x="38" y="99" width="116" height="10" fill="#0e1a26"/>
      <circle cx="96" cy="104" r="17" fill="#0e1a26"/><circle cx="96" cy="104" r="9.5" fill="#fff"/>
      <g class="csBr"><rect x="138" y="30" width="12" height="50" rx="5" transform="rotate(35 144 55)" fill="#c58b4a" stroke="#0e1a26" stroke-width="3"/>
        <path d="M128 72 q-10 12 -2 20 q10 -4 14 -14 z" transform="rotate(0)" fill="url(#csG)" stroke="#0e1a26" stroke-width="3" stroke-linejoin="round"/></g>
      <g class="csSp" fill="#fff8c4"><path d="M40 52 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z"/><path class="s2" d="M160 140 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z"/><path class="s3" d="M150 96 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z"/></g>
    </svg>'''
    return f'''      <button class="toolCard" data-view="shiny"><div class="in">
        <div class="prev prevShiny">{svg}</div>
        <h2>Custom-Shiny</h2><p>Shorts · Eigene Shiny-Farben für jedes Pokémon</p>
      </div></button>'''
CSS='''
.prevShiny .csFl{animation:csFl 3s ease-in-out infinite}
@keyframes csFl{0%,100%{transform:translateY(-18px)}50%{transform:translateY(0)}}
.prevShiny .csDr{animation:csDr 3s ease-in-out infinite;transform-origin:center 104px}
@keyframes csDr{0%,30%{transform:scaleY(0)}60%,90%{transform:scaleY(1)}100%{transform:scaleY(0)}}
.prevShiny .csSp path{animation:csTw 1.8s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.prevShiny .csSp .s2{animation-delay:.6s}.prevShiny .csSp .s3{animation-delay:1.2s}
@keyframes csTw{0%,100%{transform:scale(.3);opacity:.2}50%{transform:scale(1);opacity:1}}
.prevShiny .csBr{animation:csBr 3s ease-in-out infinite;transform-origin:150px 60px}
@keyframes csBr{0%,100%{transform:rotate(0)}50%{transform:rotate(-10deg)}}
'''
CSS+='''
/* fünf Karten: Querformat eine Reihe, Hochformat 3 + 2 */
#toolCards{max-width:1440px}
.toolCard{flex:1 1 200px;max-width:270px}
.prev{width:150px;height:150px}
@media (max-width:1000px){#toolCards{max-width:700px}.toolCard{flex:1 1 28%;max-width:none}}
@media (max-width:600px){
  #toolCards{gap:9px}
  .toolCard{flex:1 1 30%;max-width:33%}
  .toolCard .in{padding:9px 5px 10px;gap:6px}
  .prev{width:min(24vw,96px);height:min(24vw,96px)}
  .toolCard h2{font-size:13px}
  .toolCard p{font-size:9.5px;line-height:1.25}
}
'''
