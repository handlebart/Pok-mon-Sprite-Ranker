"""Erzeugt hbw/kqdata.js: alle Daten, die das Kategorie-Quiz braucht, fest eingebaut.

Quelle: die CSV-Tabellen der PokéAPI auf GitHub (dieselben Daten wie die API).
So muss das Tool beim Start nichts laden und läuft auch ohne Netz.

Aufruf (im Ordner quellen/):  python3 hbw/kqdata.py
Optional mit lokalem CSV-Ordner:  python3 hbw/kqdata.py /pfad/zu/csv
"""
import csv, io, json, os, sys, urllib.request

BASE = 'https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/'
MAX_ID = 1025
TYPES = ['normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting', 'poison', 'ground', 'flying',
         'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy']
COLORS = ['black', 'blue', 'brown', 'gray', 'green', 'pink', 'purple', 'red', 'white', 'yellow']
# Arten, deren "Formen" nur technisch sind (Typ-Platten, Speicher, Modi) – zählen als 1 Form (wie im alten Quiz)
TECH_FORMS = {'koraidon', 'miraidon', 'arceus', 'silvally', 'genesect'}


def table(name, local):
    if local:
        with open(os.path.join(local, name + '.csv'), encoding='utf-8') as f:
            return list(csv.DictReader(f))
    with urllib.request.urlopen(BASE + name + '.csv') as r:
        return list(csv.DictReader(io.StringIO(r.read().decode('utf-8'))))


def main():
    local = sys.argv[1] if len(sys.argv) > 1 else None
    pokemon = table('pokemon', local)
    ptypes = table('pokemon_types', local)
    pstats = table('pokemon_stats', local)
    species = table('pokemon_species', local)
    names = table('pokemon_species_names', local)
    forms = table('pokemon_forms', local)
    types = {r['id']: r['identifier'] for r in table('types', local)}
    colors = {r['id']: r['identifier'] for r in table('pokemon_colors', local)}

    de = {int(r['pokemon_species_id']): r['name'] for r in names if r['local_language_id'] == '6'}
    sp = {int(r['id']): r for r in species}
    default = {int(r['species_id']): r for r in pokemon if r['is_default'] == '1'}
    poke_by_id = {int(r['id']): r for r in pokemon}

    tmap = {}
    for r in ptypes:
        tmap.setdefault(int(r['pokemon_id']), []).append((int(r['slot']), types[r['type_id']]))
    smap = {}
    for r in pstats:
        smap.setdefault(int(r['pokemon_id']), {})[int(r['stat_id'])] = int(r['base_stat'])

    # Entwicklungen: Stufe (0 = Basis) und ob es sich weiterentwickeln kann
    parent = {i: int(r['evolves_from_species_id']) for i, r in sp.items() if r['evolves_from_species_id']}
    has_child = set(parent.values())

    def stage(i):
        n = 0
        while i in parent:
            i = parent[i]
            n += 1
        return n

    # Formen je Art: Varianten (eigene Pokémon-Einträge) + Formen, ohne Gigadynamax
    fnames = {}
    for r in pokemon:
        fnames.setdefault(int(r['species_id']), set()).add(r['identifier'])
    for r in forms:
        p = poke_by_id.get(int(r['pokemon_id']))
        if p:
            fnames.setdefault(int(p['species_id']), set()).add(r['identifier'])

    rows = []
    for i in range(1, MAX_ID + 1):
        p, s = default[i], sp[i]
        pid = int(p['id'])
        t = [x[1] for x in sorted(tmap[pid])]
        st = [smap[pid][k] for k in range(1, 7)]
        f = {n for n in fnames.get(i, ()) if '-gmax' not in n}
        nforms = 1 if p['identifier'] in TECH_FORMS else max(1, len(f))
        leg = 2 if s['is_mythical'] == '1' else 1 if s['is_legendary'] == '1' else 0
        rows.append([
            i, de.get(i, p['identifier'].capitalize()),
            int(p['height']), int(p['weight']),
            TYPES.index(t[0]), TYPES.index(t[1]) if len(t) > 1 else -1,
            *st, int(s['generation_id']), COLORS.index(colors[s['color_id']]),
            stage(i), 1 if i in has_child else 0, nforms, leg,
        ])

    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kqdata.js')
    with open(out, 'w', encoding='utf-8') as f:
        f.write('/* Kategorie-Quiz: Pokémon-Daten, erzeugt von kqdata.py aus den PokéAPI-Tabellen.\n'
                '   Spalten: id, Name, Größe (dm), Gewicht (hg), Typ1, Typ2 (-1 = keiner), KP, Angriff, Verteidigung,\n'
                '   Sp.-Angriff, Sp.-Verteidigung, Initiative, Generation, Farbe, Entwicklungsstufe, kann sich entwickeln,\n'
                '   Anzahl Formen, legendär (1) / mysteriös (2). Typ- und Farbnamen: siehe KQ_TYPES / KQ_COLORS. */\n')
        f.write('window.KQ_TYPES=' + json.dumps(TYPES) + ';\n')
        f.write('window.KQ_COLORS=' + json.dumps(COLORS) + ';\n')
        f.write('window.KQ_DATA=' + json.dumps(rows, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print('ok', len(rows), 'Pokémon →', out, os.path.getsize(out) // 1024, 'KB')


if __name__ == '__main__':
    main()
