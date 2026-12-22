# Menü-Karte Angeklagt: gestreifter Knastball rüttelt, das Gitter kracht herunter, roter Stempel „Schuldig“
def card():
    bars=''.join(f'<rect x="{x}" y="22" width="11" height="140" rx="3" fill="#aab4c2" stroke="#15171c" stroke-width="3.5"/><rect x="{x+2.8}" y="26" width="2.6" height="132" fill="#e6ecf4"/>' for x in(34,64,95,126,156))
    svg=f'''<svg viewBox="0 0 200 200">
      <defs><clipPath id="agC"><circle cx="100" cy="98" r="50"/></clipPath><clipPath id="agR"><rect width="200" height="200" rx="18"/></clipPath></defs>
      <rect width="200" height="200" rx="18" fill="#5a1f24"/>
      <g clip-path="url(#agR)">
      <g class="agBall"><circle cx="100" cy="98" r="50" fill="#f4f4f4"/>
        <g clip-path="url(#agC)"><path d="M40 48h120v50H40z" fill="#ff7a1a"/><g stroke="#23262e" stroke-width="10"><path d="M52 112h96M52 131h96"/><path d="M52 62h96M52 81h96"/></g></g>
        <path d="M50 98h100" stroke="#15171c" stroke-width="9"/><circle cx="100" cy="98" r="50" fill="none" stroke="#15171c" stroke-width="7"/>
        <circle cx="100" cy="98" r="15" fill="#15171c"/><circle cx="100" cy="98" r="8" fill="#fff"/></g>
      <g class="agGate">{bars}<g fill="#6b7585" stroke="#15171c" stroke-width="3.5"><rect x="20" y="18" width="160" height="15" rx="4"/><rect x="20" y="151" width="160" height="15" rx="4"/></g></g>
      <g class="agSt"><g transform="rotate(-10 100 142)"><rect x="24" y="120" width="152" height="44" rx="8" fill="#fff" stroke="#e53935" stroke-width="6"/>
        <text x="100" y="153" text-anchor="middle" textLength="128" lengthAdjust="spacingAndGlyphs" font-family="'Lilita One',system-ui,sans-serif" font-weight="900" font-size="29" fill="#e53935">SCHULDIG</text></g></g>
      </g></svg>'''
    return f'''      <button class="toolCard" data-view="angeklagt"><div class="in">
        <div class="prev prevAg">{svg}</div>
        <h2>Angeklagt</h2><p>Shorts · Pokémon vor Gericht</p>
      </div></button>'''
CSS='''
.prevAg .agGate,.prevAg .agBall,.prevAg .agSt{transform-box:fill-box;transform-origin:center}
.prevAg .agGate{animation:agcG 6s infinite}
@keyframes agcG{0%,14%{transform:translateY(-190px);animation-timing-function:ease-in}21%{transform:none}23%{transform:translateY(-7px)}25%,93%{transform:none;animation-timing-function:ease-in}100%{transform:translateY(-190px)}}
.prevAg .agBall{animation:agcB 6s infinite}
@keyframes agcB{0%,19%{transform:none}21%{transform:translateY(-9px)}24%,68%{transform:none}71%,79%{transform:translateX(-6px) rotate(-14deg)}75%,83%{transform:translateX(6px) rotate(14deg)}87%,100%{transform:none}}
.prevAg .agSt{animation:agcS 6s infinite}
@keyframes agcS{0%,38%{transform:scale(2.4);opacity:0;animation-timing-function:ease-in}43%{transform:scale(.92);opacity:1}46%,91%{transform:none;opacity:1}95%,100%{transform:none;opacity:0}}
'''
