"""Erzeugt hbw/csdata.js: alle Sonderformen (Mega, Regionalformen, Gigadynamax, andere Formen) für Custom-Shiny,
mit deutschem Namen und zugehöriger Art. Formen haben in der PokéAPI eigene Nummern ab 10001; Artwork, Shiny und
3D-Modelle liegen im Sprite-Repo unter genau dieser Nummer.

Quelle: CSV-Tabellen der PokéAPI auf GitHub.  Aufruf (im Ordner quellen/):  python3 hbw/csdata.py [csv-ordner]
"""
import csv, io, json, os, sys, urllib.request

BASE = 'https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/'
FIX = {'Female': '♀', 'Male': '♂', 'MALE': '♂', 'FEMALE': '♀', 'Three Segment': '(Dreisegmentform)', 'Hero': '(Heldenform)',
       'Family Of Three': '(Dreierfamilie)', 'Droopy': '(Hängeform)', 'Stretchy': '(Streckform)', 'Blue Plumage': '(Blaues Gefieder)',
       'Yellow Plumage': '(Gelbes Gefieder)', 'White Plumage': '(Weißes Gefieder)', 'Roaming': '(Wanderform)'}
BREED = {'combat': 'Gefechtsrasse', 'blaze': 'Flammenrasse', 'aqua': 'Flutenrasse'}
REGION = {'alola': 'Alola', 'galar': 'Galar', 'hisui': 'Hisui', 'paldea': 'Paldea'}


def table(name, local):
    if local:
        with open(os.path.join(local, name + '.csv'), encoding='utf-8') as f:
            return list(csv.DictReader(f))
    with urllib.request.urlopen(BASE + name + '.csv') as r:
        return list(csv.DictReader(io.StringIO(r.read().decode('utf-8'))))


def main():
    local = sys.argv[1] if len(sys.argv) > 1 else None
    pokemon = table('pokemon', local)
    forms = table('pokemon_forms', local)
    fnames = {r['pokemon_form_id']: r for r in table('pokemon_form_names', local) if r['local_language_id'] == '6'}
    snames = {r['pokemon_species_id']: r['name'] for r in table('pokemon_species_names', local) if r['local_language_id'] == '6'}
    deff = {f['pokemon_id']: f for f in forms if f['is_default'] == '1'}
    out = []
    for p in pokemon:
        pid = int(p['id'])
        if pid <= 10000:
            continue
        f = deff.get(p['id'])
        if not f:
            continue
        fi = f['form_identifier'] or p['identifier']
        sp = snames.get(p['species_id'], p['identifier'])
        n = fnames.get(f['id'], {})
        name = (n.get('pokemon_name') or '').strip()
        if not name and fi.startswith('mega'):
            name = 'Mega-' + sp + (' ' + fi.split('-', 1)[1].upper() if '-' in fi else '')
        if not name and fi.endswith('-breed'):
            name = 'Paldea-' + sp + ' (' + BREED.get(fi.split('-')[-2], fi) + ')'
        if not name:
            lab = next((v for k, v in REGION.items() if k in fi), None)
            rest = fi
            for k in REGION:
                rest = rest.replace(k, '').strip('-')
            extra = (' ' + (n.get('form_name') or rest.replace('-', ' ').title())).rstrip() if rest or n.get('form_name') else ''
            name = (lab + ' ' if lab else '') + sp + (extra if not lab or rest else '')
        for k, v in FIX.items():
            if name.endswith(' ' + k):
                name = name[:-len(k)] + v
        name = name.replace('Paldea Felino', 'Paldea-Felino')
        kind = 'm' if (f['is_mega'] == '1' or fi.startswith('mega') or fi == 'primal') else \
               'r' if any(k in fi for k in REGION) and 'cap' not in fi else 'g' if fi == 'gmax' else 'a'
        out.append([pid, int(p['species_id']), name, kind])
    seen = {}
    for x in out:   # gleiche Namen (z. B. zwei Mega-Magearna) unterscheidbar machen
        seen[x[2]] = seen.get(x[2], 0) + 1
        if seen[x[2]] > 1:
            x[2] += ' (' + str(seen[x[2]]) + ')'
    js = ('/* Erzeugt von hbw/csdata.py – Sonderformen für Custom-Shiny: [Nummer, Art, deutscher Name, Art der Form ' +
          '(m=Mega/Proto, r=Regional, g=Gigadynamax, a=andere)] */\nwindow.CS_FORMS=' +
          json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'csdata.js'), 'w', encoding='utf-8') as fo:
        fo.write(js)
    print(len(out), 'Formen,', len(js.encode()), 'Bytes')


if __name__ == '__main__':
    main()
