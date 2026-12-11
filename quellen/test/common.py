import json,os
_HERE=os.path.dirname(os.path.abspath(__file__))
# Test-Ausgabe: python3 build.py index413.html out.html zr zl gv cs  (im Projektordner)
OUT=os.environ.get('HB_OUT',os.path.join(_HERE,'..','out.html'))
SHOTS=os.environ.get('HB_SHOTS',os.path.join(_HERE,'shots'));os.makedirs(SHOTS,exist_ok=True)
# vorinstalliertes Chromium nutzen, falls vorhanden (Claude-Code-Umgebung)
_CR=os.environ.get('HB_CHROMIUM','/opt/pw-browsers/chromium')
LAUNCH={'executable_path':_CR} if os.path.exists(_CR) else {}
B='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/'
def sprites(i):
    v=lambda p:B+p
    return {"front_default":v(f"{i}.png"),"other":{"home":{"front_default":v(f"other/home/{i}.png"),"front_shiny":v(f"other/home/shiny/{i}.png")},
      "official-artwork":{"front_default":v(f"other/official-artwork/{i}.png"),"front_shiny":v(f"other/official-artwork/shiny/{i}.png")}},
     "versions":{"generation-i":{"red-blue":{"front_default":v(f"versions/generation-i/red-blue/{i}.png"),"front_transparent":v(f"versions/generation-i/red-blue/transparent/{i}.png")},
        "yellow":{"front_default":v(f"versions/generation-i/yellow/{i}.png"),"front_transparent":v(f"versions/generation-i/yellow/transparent/{i}.png")}},
      "generation-ii":{"gold":{"front_default":v(f"versions/generation-ii/gold/{i}.png"),"front_transparent":v(f"versions/generation-ii/gold/transparent/{i}.png"),"front_shiny":v(f"versions/generation-ii/gold/shiny/{i}.png")},
        "silver":{"front_default":v(f"versions/generation-ii/silver/{i}.png")},"crystal":{"front_default":v(f"versions/generation-ii/crystal/{i}.png"),"front_transparent":v(f"versions/generation-ii/crystal/transparent/{i}.png")}},
      "generation-iii":{"ruby-sapphire":{"front_default":v(f"versions/generation-iii/ruby-sapphire/{i}.png")},"emerald":{"front_default":v(f"versions/generation-iii/emerald/{i}.png")},"firered-leafgreen":{"front_default":v(f"versions/generation-iii/firered-leafgreen/{i}.png")}},
      "generation-iv":{"diamond-pearl":{"front_default":v(f"versions/generation-iv/diamond-pearl/{i}.png")},"platinum":{"front_default":v(f"versions/generation-iv/platinum/{i}.png")},"heartgold-soulsilver":{"front_default":v(f"versions/generation-iv/heartgold-soulsilver/{i}.png")}},
      "generation-v":{"black-white":{"front_default":v(f"versions/generation-v/black-white/{i}.png")}},
      "generation-vi":{"x-y":{"front_default":v(f"versions/generation-vi/x-y/{i}.png")}},
      "generation-vii":{"ultra-sun-ultra-moon":{"front_default":None}}}}
NAMES={1:'Bisasam',4:'Glumanda',6:'Glurak',7:'Schiggy',25:'Pikachu',143:'Relaxo',321:'Wailord',384:'Rayquaza',150:'Mewtu',94:'Gengar',129:'Karpador',130:'Garados'}
def names(): return [[i,NAMES.get(i,f'Poke{i}')] for i in range(1,1026)]
async def setup(pg):
    async def route(r):
        u=r.request.url
        if '/api/v2/pokemon/' in u:
            i=int(u.rstrip('/').split('/')[-1])
            await r.fulfill(status=200,content_type='application/json',body=json.dumps({"id":i,"sprites":sprites(i),"height":17,"weight":905}))
        else: await r.fulfill(status=503,body='')
    await pg.route('**/pokeapi.co/**',route)
    await pg.route('**/graphql**',lambda r:r.fulfill(status=503,body=''))
    await pg.route('**/fonts.g*/**',lambda r:r.fulfill(status=404,body=''))
