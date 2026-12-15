# handlebart – Pokémon-Tool-Hub

Stand: 15.12.2026 · letzte ausgelieferte Version: **573**

## 1. Was ist handlebart?

**handlebart** ist ein deutschsprachiger YouTube-Kanal über Pokémon.

Kernformat sind **Themen-Teams**, Reihe „Pokémon-Team aber NUR …“:
- Zu einem Thema (Asterix, Entenhausen, Skyrim …) wird ein ganzer Kader von Pokémon aufgestellt.
- Daraus entsteht ein Team, mit allen Verbindungen und Auswahlkriterien.

Daneben laufen:
- Shorts, darunter „Wie viele Runden überlebst du?“ und Custom-Shiny-Shorts.
- Long-Format-Videos (10–20 Min).

Wichtig für die Arbeit an den Tools:

- **Nur iPhone und iPad, kein Computer.** Alles muss in Safari auf iOS laufen. Der Nutzer nimmt die Bühne per Bildschirmaufnahme auf und schneidet in CapCut.
- **Sprache:** Nutzer und Oberfläche sind deutsch. Es gelten immer die **deutschen Pokémon-Namen** (Glurak, Gengar, Bisaflor …).
- **Hosting:** GitHub Pages, Repo `handlebart/pok-mon-sprite-ranker`. Der Hub läuft dort als **eine einzige `index.html`** und wird als Home-Bildschirm-Web-App „handlebart“ genutzt.
- **Versionsnummern laufen fortlaufend** über alle Tool-HTMLs seit Beginn, das Archiv eingeschlossen. Die Nummer steht in `<div id="verTag">Version N</div>`. 
- **Kommunikation:** kurz und konkret, ohne Ausschweifen. Widerspruch ist erwünscht, wo er hilft.

## 2. Aufbau und Build

Im Repo-Hauptordner liegt die **gebaute** `index.html` (das ist, was GitHub Pages ausliefert). Die Quellen liegen in `quellen/`:

```
quellen/build.py           # baut die index.html: Basis + HBW-Tools (CSS/JS werden eingesetzt)
quellen/index413.html      # Basis-Hub (Version 413): Startseite, Tool-Menü, Ringe, Auslese, Region, Archiv – handgeschrieben, alles in einer Datei
quellen/hbw/base.js/.css   # HBW-Framework für neuere Short-Tools (HBW.create, T.flow, T.group, T.$, Speichern/Laden)
quellen/hbw/zremb.js       # eingebettete Daten für die Sprite-Zeitreise
quellen/hbw/zr.*           # Sprite-Zeitreise
quellen/hbw/zl.*           # Pokémon in Zahlen (Werkstatt)
quellen/hbw/gv.*           # Größenvergleich (Werkstatt)
quellen/hbw/cs.*           # Custom-Shiny; csdata.js = Sonderformen (Mega, Regional, Gigadynamax, andere) mit deutschen Namen, erzeugt mit hbw/csdata.py
quellen/hbw/kq.*           # Kategorie-Quiz (Hauptmenü); kqdata.js = eingebaute Pokémon-Daten, erzeugt mit hbw/kqdata.py
quellen/hbw/zrcard.py, cscard.py, kqcard.py   # Menükarten mit SVG-Icon für das Hauptmenü
quellen/test/              # Playwright-Tests (Python, Chromium), common.py leitet PokeAPI-Aufrufe auf Testdaten um
```

**Versionsnummer: bei JEDER ausgelieferten Änderung um genau 1 erhöhen.** Der Nutzer sieht daran in der App, wie oft schon geändert wurde. Die aktuelle Nummer steht in `index.html` in `<div id="verTag">Version N</div>`.

**Ablauf bei Änderungen (vom Nutzer so festgelegt):** Quellen in `quellen/` ändern → `index.html` mit Version +1 bauen → Tests → committen und **direkt auf `main` pushen**. GitHub Pages liefert `main` aus, die Version ist damit sofort live. Der Nutzer lädt nichts mehr manuell hoch. Bei Problemen auf die vorige Version zurücksetzen (`git revert`).

**Bauen** (im Ordner `quellen/`, N = neue Versionsnummer):
```
python3 build.py index413.html ../index.html zr zl gv cs kq
sed -i 's#<div id="verTag">Version 414</div>#<div id="verTag">Version N</div>#' ../index.html
```
Liegt neben einem Tool eine Datei `hbw/<tool>data.js`, baut `build.py` sie vor dem Tool-Skript ein.
`build.py` zählt die Version der Basis nur um eins hoch (413 → 414). Deshalb wird die echte Nummer danach mit `sed` gesetzt. Kontrolle: Mit N=502 entsteht aus den Quellen von v502 eine byte-identische `index.html`.

**Testen** (im Ordner `quellen/`):
```
python3 build.py index413.html out.html zr zl gv cs kq
cd test && python3 cs15.py            # weitere: kq1.py, kgo.py, pxv.py, snd.py, cs11.py 6, pxflow.py 6 platinum, stress2.py 6,94,249
```
- Die Tests lesen `quellen/out.html` (änderbar über `HB_OUT`) und legen Screenshots in `test/shots/` ab (`HB_SHOTS`).
- Python-Playwright nötig (`pip install playwright`). In der Claude-Code-Umgebung wird das vorinstallierte Chromium unter `/opt/pw-browsers/chromium` genutzt (änderbar über `HB_CHROMIUM`), kein `playwright install`.
- `cut4.py` braucht einen vorübergehenden Test-Hook (`window.__cutq`) in `cs.js`, siehe unten.
- Getestet wird nur in Chromium. Der Nutzer prüft am Ende selbst auf iPhone/iPad (Safari).

**Weitere Hinweise:**
- Ein HBW-Tool mit `menu:true` bekommt eine eigene Karte im Hauptmenü. Ohne `menu:true` landet es in der Werkstatt, dem Bereich für Tools in Arbeit: ein kleines Icon unten rechts (über „Archiv“, Schraubenschlüssel + Schraubenzieher vor drehendem Zahnrad, Regenbogen-Rand wie die Karten). Antippen klappt die Liste nach oben auf; Tippen daneben schließt sie. Markup + Klapp-Script in `build.py`, Stil in `base.css` (`#werkstatt`, `#wsIcon`, `.wsPop`).
- Jedes Tool speichert seinen Stand in `localStorage` unter `hbw-<key>`. **Dasselbe Objekt nutzt auch das Grundgerüst** (`fmt`, `bg` = Bühnen-Hintergrund, `safe`, `autoSec`, `clips`, `target`). Tools speichern deshalb mit `T.saveOwn(S)`, das diese Schlüssel auslässt, und dürfen keinen eigenen Wert mit diesen Namen anlegen (v519: Custom-Shiny-Musik hieß `bg` → Fehler „BGM[type][1]“, jetzt `S.bgm`). Die Custom-Shiny-Presets liegen in `hbw-shiny`.
- **Gruppen einklappbar (seit v540, alle HBW-Tools):** Überschrift antippen klappt die Gruppe zu/auf (`.grp.fold`, ▾/▸). Welche zu sind, steht unter `fold` (Grundgerüst-Schlüssel in `BASEK`). `T.order(titel[],standardZu[])` sortiert die Gruppen (Teiltreffer im Titel) und klappt beim allerersten Mal die genannten zu. `T.unfold(el)` öffnet die Gruppe eines Elements (z. B. wenn ein Tipp auf die Bühne dorthin scrollt). Custom-Shiny: Pokémon → Bearbeiten → Short → Ton → Ablauf → Clip → Bühne; Ton und Bühne anfangs zu. Tests, die in einer zugeklappten Gruppe klicken, müssen sie erst öffnen (`snd.py`). Test: `test/fold1.py`.
- **Eingabefelder (seit v541, alle HBW-Tools):** Felder ohne `type` (Suche, Titel) haben jetzt dasselbe Aussehen wie die übrigen; alle Felder und Auswahllisten mit **16 px Schrift** – darunter zoomt Safari am iPhone beim Antippen ins Bild. Auswahllisten mit eigenem Pfeil (`appearance:none`).
- **Ton-Wächter (seit v544, `base.js` oben, gilt für ALLE Tools inkl. Ringe/Auslese in `index413.html`):** Nutzer-Meldung: nach Ruckler, App im Hintergrund oder Sperrbildschirm kein Ton mehr bis zum App-Neustart. `window.AudioContext` wird durch eine Unterklasse ersetzt, die jeden Kontext merkt. Bei jedem Tippen (`pointerdown/touchend/keydown`, document, capture): pausierte Kontexte fortsetzen + stiller Puffer; steht die Uhr nach 1 s immer noch → Kontext `__dead` + `close()`. Nach ≥ 0,8 s versteckt (`visibilitychange`) bzw. `pageshow` aus dem Cache: alle Kontexte verwerfen. Die Tools legen beim nächsten Ton einen frischen an – **jeder Ton-Getter muss `ctx.__dead` prüfen** (`au()` in cs, `ac()` in kq, `zsAudio()` in zr, `rsAudio()`/`audio()` in index413). Neue Tools mit Ton genauso. Test: `test/audio1.py`.
- **Heller Hintergrund (seit v568, Wunsch des Nutzers):** helles Muster (fast weiß `#f3f4f6`, Logos hellgrau) als `window.MU_PAT_SRC_L` neben `MU_PAT_SRC` in `index413.html`; `muLoop(host,{light:()=>bool})` schaltet live um (alle drei Wege: Handy-CSS, Canvas, Rückfall). HBW-Tools: Hintergrund „Hell bewegt“/„Hell still“ (`bg:'light'|'lightStill'`), Bühne bekommt `.hbw-light` (hellere Vignette), `T.light()`. Tools passen Texte darüber an (Zeitreise-Zeitstrahl in `zr.css`; Custom-Shiny seit v569: Ringe, Farbanteil-Stiele und Verbindungslinien dunkler über `lc()`/`LCOL` in `cs.js` – Weiß → Grau `#4a4e5c`, Gelb → `#d4a000`, Lila → `#8b5fd0`; Namen bleiben farbig mit Kontur). Ringe: „Hell-Loop (bewegt/still)“ (`loopL`/`loopLStill`, Klasse `loopbgL`, sonst Stil wie „Hell“). Startseite/Tool-Menü unverändert dunkel. Tests: `test/light1.py` (Handy), `test/light2.py` (iPad-Canvas, Zeitreise + Ringe).
- **Keine Presets verlieren.** Der Nutzer fürchtet, durch Speicherüberlauf Presets zu verlieren. Speicher am iPhone deshalb sparsam nutzen.
- **Test-Hooks:** Hooks nur vorübergehend in `cs.js` einsetzen und nur in eine Test-Ausgabe (`out.html`) bauen, danach die saubere Datei wiederherstellen (`git checkout quellen/hbw/cs.js`). Hooks nie mit `sed` einsetzen, wenn sie `&` enthalten.

## 3. Die Tools

**Im Hauptmenü** (ältere Tools liegen in `index413.html`):
- **Pokémon-Ringe:**
  - Hauptwerkzeug für die Long-Format-Themen-Teams: Mittelkreis, vier farbige Ringe, Teamer und Steckbrief-Ansicht.
  - Video 16:9 und Shorts 9:16, mit einem Aufnahme-Modus (Bühne fest, Bedienung scrollt darunter).
- **Pokémon-Auslese:** für das Short-Format „Wie viele Runden überlebst du?“. Pro Runde fliegen Pokémon raus, Farben Rot → Orange → Gelb → Grün. Dein Ton kommt aus dem Kamera-Clip.
  - **Kamera-Clip statt Magenta (seit v573, Wunsch des Nutzers):** Modus „Intro-Aufnahme“ (Magenta-Bühne zum Chroma-Key in CapCut) und Voiceover-Datei entfernt. Gruppe „Clip & Takt“: 🎬 Clip laden (nur pro Sitzung, nie gespeichert; `CL` in `index413.html`), `<video id="au-clip">` liegt unter allen Bühnen-Ebenen – sichtbar, solange Hintergrund `'clip'` (= keine Ebene) ist. „Intro mit Kamera-Clip“: Silhouetten-Intro direkt über dem Clip, danach deckt der Schnurrbart-Übergang den Clip ab, Ton läuft weiter. Intro-Variante zusätzlich „Nichts (nur Clip)“. „● Mittippen“ startet den Clip im Tipp (iOS), Uhr = `currentTime` des Clips; „▶ Abspielen“ läuft synchron zum Clip (kein Blitz/Vorlauf mehr). Takt in der Folge: `{ev,dur,intro,cd,cdSpeed,clip}` (`clip` = Dateiname, nur Hinweis). Ohne Takt (Hand-Ablauf mit „Start/Weiter“) startet der Clip mit dem ersten Schritt.
  - **Countdown „3 · 2 · 1 einzeln mittippen“** (`cdSpeed:'tap'`, `stepsFor`): Regel-Runde wird zu Überschrift → 3 → 2 → 1 → Regel + Auskreuzen. Beim Abspielen dauert jede Zahl so lange wie der getippte Abstand (`cdHint`, 0,25–2,5 s; Aufploppen/Ausblenden gleich schnell), beim Mittippen/Hand bleibt sie stehen bis zur nächsten. Alte Abläufe (fester Countdown) unverändert.
  - Alte Voiceovers bleiben in der IndexedDB `auslese-vo` (Sicherung erfasst sie weiter), werden aber nicht mehr benutzt. Test: `test/au1.py <video.webm>` (≥ 30 s).
- **Pokémon-Region:** spielweltartige Alpen-Karte mit Routen. Als Nächstes geplant: Island.
- **Sprite-Zeitreise** (HBW, `zr`):
  - Ein Pokémon durch alle Generationen.
  - Gen 9 nutzt standardmäßig das Archiv-Modell.
  - Spiele, die immer zusammenhängen: Schwarz/Weiß mit S/W 2, sowie ΩR/αS und Sonne/Mond/USUM mit X/Y.
  - **📚 Generationen-Modus (seit v566, nur bei ✨ Pixelwolke, `S.gm`, Standard aus; Idee des Nutzers):** ein Schritt = eine Generation (Zeile des Baums, `gsteps()`): alle Kreise der vorigen Generation zerfallen gemeinsam, die Wolke wird gemischt und nach Zielgröße auf alle Stationen + Formen der Generation aufgeteilt (`cloudGen`, `cloudFlyN`). Formen bleiben gestrichelte Abzweigungen, Münzen drehen sich nach der Landung heraus (Nutzer: „Abzweigung bleibt Abzweigung, Münze bleibt Münze“). Münzen zählen zur Generation ihres Kreises (z. B. ΩR/αS + S/M + US/UM mit X/Y in Gen 6), Formen zur Generation ihrer Station. Kamera rahmt die ganze Generation (`camAll(list,maxS)`, nie größer als eine einzelne Hauptedition). **Anordnung nur im Gen-Modus kompakter fürs Hochformat:** Nebeneditionen schräg über der Hauptedition (±250/−420 statt ±370/−180, zweite in gleicher Richtung 470/−30), Japan rechts daneben, Zeilenabstand 900/1000 – Zoom ca. 0,37 statt 0,29. Nur ein Ton/Ruf je Schritt (`landReveal(…,quiet)`). Glurak-Preset: 11 Schritte, ca. 61 s. Andere Modi unverändert (Lagen/Kamera vorher/nachher gleich). Nur Shorts-Format im Blick (Nutzer: „kein Querformat-Tool mehr“). Test: `test/zrgen1.py` (Hook im Kopf).
- **Custom-Shiny** (HBW, `cs`): siehe Abschnitt 4. Am 09.12.2026 aus der Werkstatt ins Hauptmenü geholt.
- **Kategorie-Quiz** (HBW, `kq`, seit v504, seit v515 im Hauptmenü): Nachfolger von „Kannst du dieses Team bauen?“ aus dem Archiv. Siehe Abschnitt 4b.

**In der Werkstatt:**
- Pokémon in Zahlen (`zl`).
- Größenvergleich (`gv`), mit absurden selbst gewählten Vergleichen wie Glurak gegen Cent-Stücke.

**Archiv:** Alte Tools sind über ein kleines „Archiv“ erreichbar. Das Hauptmenü wird per Tipp-Code entsperrt.

## 4. Custom-Shiny im Detail (zuletzt bearbeitet)

### Zweck
Eigene Shiny-Farben für ein Pokémon auf drei Quellen:
- offizielles Artwork
- Pixel-Sprite
- neuestes 3D-Modell, z. B. Champions

Daraus entsteht ein Short-Ablauf von unten nach oben, im Stil der Zeitreise:

> Original → Shiny → Custom·Artwork → Custom·Pixel → Custom·3D → Überblick

- Welche Stationen vorkommen, steuern die Karten (seit v538 Menü ⋯ je Karte).
- **Modus „Abstimmung“ (Varianten A/B/… nebeneinander, Aufruf zum Kommentieren) seit v537 entfernt** – Nutzer verwendet ihn nicht. Es gibt nur noch den Stationen-Ablauf; `S.mode/vote/showOrig` werden beim Start aus `hbw-shiny` gelöscht. Varianten bleiben (für Stationen mit verschiedenen Farben).
- Übergang: **Liquid** oder **Pixelwolke**, umschaltbar.
- Bedienung über Karten. Seit v531 ist **jede Karte eine Station des Shorts** (siehe Stationen-Liste); antippen = auf der Bühne bearbeiten, der Bearbeitungsbereich erscheint darunter.
- Farbwahl über ein großes Farbrad mit zuletzt benutzten Farben.
- **🎨 Farbanteile als Abzweigung** (seit v517, `S.pal`, Standard aus): An jeder Station wächst **rechts** ein Ast mit bis zu 5 Kreisen in den Farben des Bildes; Kreis**fläche** ∝ Flächenanteil. Seit v520 aus den **erkannten Farbflächen des Tools** (`palSurf`): Original, Shiny und Custom·Artwork zeigen dieselben Artwork-Flächen in gleicher Zahl, Größe und Reihenfolge, nur die Farbe wechselt (Original `f.m`, Shiny = Mittel der `g.s`, Custom = `applyX(xform(f,t),f.m)` wie im Farbfeld). Seit v525 zeigt **jede Station alle eigenen Farbflächen** ihrer Quelle (Pixel/3D also eigene Anzahl; vorher bestimmte das Artwork die Anzahl für alle – Nutzer: „ergibt keinen Sinn“). Weggelassen werden nur Schwarz/Dunkelgrau unter 3 % (= Linien) und Reste unter 0,15 %; höchstens 16. Prozente im Farbfeld unter 1 % mit Nachkomma (`pctTxt`), seit v526 – Lugias Zunge ist 0,5 % (unabhängig am Artwork nachgezählt: 0,45 %), wurde vorher als „0%“ angezeigt. Anteile seit v521 aus **echten Pixeln** (`surfCounts(src)`: Bild 1 der Quelle klassifizieren und je Fläche zählen, gecacht; 3D live hat keine Einzelbilder → `g.n`). Seit v523 beim **Liquid**-Übergang: ca. 25 % zusätzliche Farbtropfen spalten sich vom Strom ab und fließen in die Kreise der nächsten Station (Menge je Kreis ∝ Kreisfläche, Zielfarbe = Kreisfarbe; Tropfen mit `pal:1` in `jLiquid`), die Kreise wachsen dabei (`b.pk` folgt dem Fließen); `palGrow` überspringt danach. Seit v524 kommen diese Tropfen aus den **Kreisen der alten Station** (die zerfließen mit dem Bild), fließen erst in den Hauptstrom (Weg: 0–35 % zur Strommitte, mit dem Strom hoch, ab 62 % abzweigen) und gehen oben in die neuen Kreise – Wunsch des Nutzers: mit der Masse hochfließen statt getrennt. Nur wenn Farbanteile an sind; Pixelwolke unverändert. Test: `test/palliq.py`. Rückfall ohne Flächen: `palOf` (k-means auf dem gezeichneten Bild). Grund: Nutzer fand unterschiedliche Kreiszahlen pro Station komisch. Ist der Schalter an, rückt die Reise nach links und die Stationen werden etwas kleiner (`PAL` in `jView`); Name der Station wandert mit. Wunsch des Nutzers: alles auf eine Seite. **◌ Umrandung (seit v554, Nutzer: Hundemons schwarze Linien 6 % bekamen einen großen Kreis – Größe stimmte, Kreis-Fläche ∝ Anteil):** Fläche wählen → „◌ Umrandung – kein Farbkreis“: markiert alle Gruppen der Fläche (`g.ol=1`, im Preset gespeichert), `palSurf0` lässt Flächen weg, deren Gruppen alle `ol` haben; die übrigen Kreise teilen sich den Platz. Färbt nichts anders; im Farbfeld steht „◌“. Nochmal tippen = aufheben. Automatisch nichts geändert (bestehende Shorts bleiben). Test: `test/sil1.py` (Hooks im Kopf). **Anordnung wählbar** (`S.palL`, seit v518): ┃ Gerade (Standard, Stiel neben der Station), ◜ Bogen (Kreise liegen außen am Ring, Station bleibt am größten), 🍇 Traube (dicht gepackt, hängt am kurzen Stiel), ⟋ Zweig (schräg nach rechts oben, Kreise abwechselnd links/rechts). `palLay` berechnet die Lage und verkleinert die Kreise, bis alles in `PAL.xm[mode]` (Breite) und `PAL.ym` (Höhe, damit nichts in die Nachbar-Station ragt) passt. Test: `test/pal1.py [id] [line|arc|grape|twig]`.

### Sonderformen (seit v527)
- Mega-Entwicklungen, Regionalformen (Alola/Galar/Hisui/Paldea), Gigadynamax und andere Formen (Rotom, Coronospa, Ogerpon …) lassen sich einfärben. In der PokéAPI haben sie eigene Nummern ab 10001; Artwork, Shiny-Artwork und 3D-Modelle liegen im Sprite-Repo unter genau dieser Nummer.
- `hbw/csdata.js` (318 Formen, 11 KB, aus den PokéAPI-CSV: `pokemon`, `pokemon_forms`, `pokemon_form_names`, `pokemon_species_names`): `[Nummer, Art, deutscher Name, m|r|g|a]`. Fehlende deutsche Namen ergänzt `csdata.py` (Mega-…, Paldea-Tauros-Rassen, einige Gen-9-Formen per `FIX`), doppelte Namen bekommen „(2)“.
- Bedienung: Bei Arten mit Formen erscheint unter der Suche eine Auswahl „Form“ (Normalform + Gruppen 💎 Mega / 🗺 Regionalform / ⬆ Gigadynamax / ✦ Andere Form). Im Suchfeld kann man auch den Formnamen tippen (z. B. „Alola Raichu“). Name im Titel über `nm(id)`, Suchfeld zeigt die Art (`spOf`).
- **Shiny-Artwork oft nicht deckungsgleich (v532):** Bei vielen Formen ist das Shiny-Artwork ein anderer Bildausschnitt (größer/verschoben, gleiche Pose): Umriss-Deckung nur 50–79 % (Mega-Glurak X/Y, Gigadynamax-Glurak, Alola-/Galar-Formen …). Die Erkennung verglich dadurch Körper-Pixel mit Flügel-Pixeln → eine Farbe zerfiel in viele Flächen (Nutzer bemerkte es an Mega-Glurak X: viele Grau-Flächen). `alignShiny(n,s)` beim Laden des Artworks: Deckung der Umrisse < 93 % → Maßstab aus den Umriss-Rechtecken (nur wenn Seitenverhältnis gleich), Feinsuche ±3 % / ±6 px, Shiny neu zeichnen, wenn die Deckung danach ≥ 88 % ist. Ergebnis 97–99 %. Normale Pokémon haben ~99–100 % und bleiben unberührt. Mega-Glurak X: 11 → 8 Flächen, Körper (alle Grautöne → Türkis) eine Fläche. Alte Presets solcher Formen: am Artwork einmal „Flächen neu erkennen“.
- Presets laufen über die Formnummer, also eigenes Preset je Form. **Pixel gibt es für Formen nicht** (Nummer > 649), nur Artwork und 3D.
- Test: `test/form1.py`.

### Stationen-Liste (seit v528, seit v538 nur noch als Karten)
- **v538: Die Liste `#shiny-stl` unter „Short“ ist weg** (doppelte Bedienung zu den Karten, Wunsch des Nutzers). Datenmodell (`S.stl`, `stlGet`/`stlSave`, `norm`) unverändert; an/aus, ↱ Abzweig, Variante und Entfernen sitzen im Karten-Menü ⋯ (siehe Karten). Was unten zur Liste steht, beschreibt die frühere Bedienung.
- **Bühnen-Name Pixel (v547, Wunsch des Nutzers):** auf der Bühne nur „Custom · Pixel“, ohne Sprite/Gen (`stName(o,stage)`, `stStage`). Karte (Untertitel), Menü ⋯ und Warnungen nennen das Sprite weiter – nötig, um mehrere Pixel-Stationen zu unterscheiden.
- Statt Häkchen eine Liste (`#shiny-stl`): ☰ ziehen = Reihenfolge, Häkchen = an/aus, ✕ = Form-Station entfernen. Ziehen über `pointerdown` am Griff und `pointermove/up` am **document** (Pointer-Capture ging beim Umsortieren im DOM verloren).
- **＋ Form-Station:** Form der Art wählen (auch die Normalform, wenn man gerade eine Form lädt) + Art: Custom·Artwork, Custom·3D, Original, Shiny. Beliebig viele, auch mehrere Formen.
- Speicher: Grund-Reihenfolge + an/aus für alle Pokémon in `S.stnOrd`/`S.stn`; enthält die Liste Form-Stationen, wird sie pro Pokémon in `S.stl[id]` abgelegt (`stlGet`/`stlSave`).
- Form-Stationen nutzen das **eigene Preset der Form** (`buildP(id)` aus `S.per[id]`, sonst frische Erkennung; `withP(Q,fn)` tauscht `P` kurz, auch für `palSurf`/`surfCounts`). Ohne Preset bleibt die Form original → Hinweis „⚠ Noch ohne eigene Farben: …“ im Status.
- Test: `test/stl1.py`.
- **Seit v529 frei:** „＋ Station“ = Pokémon/Form + Rolle·Quelle (Custom/Original/Shiny × Artwork/Pixel/3D, Pixel nur ≤ #649) + Farbvariante (A–D, nur wenn das Ziel mehrere hat). So gehen z. B. 2× Artwork (Variante A und B) + 1× 3D oder 3× Pixel. Gleiche Quelle mit verschiedenen Farben braucht vorher eine weitere Variante unter „Varianten“ (Farben je Variante und Quelle getrennt). Seit v530 auch verschiedene Pixel-Sprites (z. B. Kristall + Platin + Gen 5) mit je eigenen Farben, siehe Pixel.
- Eintrag: Grund-Station `{k,on}` oder frei `{f?,r,s,v?,on}`, beide optional `v` (Variante, Knopf A/B in der Zeile schaltet durch; blass = folgt der gerade bearbeiteten Variante) und `side`. `norm(o)` → `{f,r,s,v}`. Per-Pokémon-Liste, sobald ein Eintrag frei ist oder `v`/`side` hat.
- **↱ Abzweig** (`side`): Station hängt rechts neben dem Hauptast; Weg: vorige Station → geschwungen nach rechts oben → Abzweig → geschwungen hoch zur nächsten Station am Hauptast; der Hauptast dazwischen wird blasser mitgezeichnet (`tr`). Mehrere Abzweige hintereinander bilden eine Kette rechts, seit v535 mit vollem Stationsabstand `SP` (vorher `0,8·SP` → Name „Mega-Glurak Y“ vom Kreis darüber abgeschnitten, Nutzer-Screenshot). `jPlace` (Lage, `x` je Station; mit Farbanteilen weiter rechts, damit die Kreise Platz haben), `jPath` (Bézier-Linienzug), `jLine`. Kamera folgt jetzt auch seitlich (`J.camX`), Überblick passt Breite und Höhe ein. Bühnen-Name bei Formen kurz (`stStage`).
- Test: `test/stl2.py [pal 0|1] [liquid|cloud]`.

### Karten = Stationen (seit v531, Wunsch des Nutzers)
- Gruppe „Bearbeiten“: eine Karte je Station (`cardsUI`, Vorschaubild so, wie die Station im Short erscheint: `cardThumb`, auch Form-Karten über `buildP`), dazu eine **＋-Karte** → Feld „Neue Station“ (Pokémon/Form, Custom/Original/Shiny × Artwork/Pixel/3D, Pixel-Sprite, Variante inkl. „＋ neue Variante“). Neue Custom-Karte öffnet sich gleich zum Bearbeiten.
- **Antippen** = bearbeiten (`editCard`): lädt bei Form-Karten die Form als `P`, setzt Quelle, Pixel-Sprite (`setPxv(k,quiet)`) und Variante. Original/Shiny-Karten nur mit Hinweis. **Gedrückt halten (380 ms) und ziehen** = Reihenfolge (Ereignisse am document, `touchmove` am Kartenfeld nicht-passiv → iOS scrollt beim Ziehen nicht). ✕ auf freien Karten = entfernen.
- **`HOME`** (`S.home`, `HM()`): Pokémon, dem der Short gehört (Stationen, Titel im Ablauf, Formauswahl oben). `P` = gerade bearbeitete Karte, kann eine Form daraus sein. `go(id)` (Suche, Zufall, Formauswahl, Preset) setzt HOME neu; `editCard` nicht. `jNodes` baut aus HOME, nimmt `P` direkt, wenn die Station zu `P` gehört, sonst `buildP`.
- Aktive Karte (`activeIdx`) = gleiches Pokémon, gleiche Quelle (Pixel: gewähltes Sprite), gleiche Variante. Beim Antippen werden Karten, die bisher „folgten“ (ohne `v`/`pv`), auf den jetzigen Stand festgelegt (`pin`), sonst würden sie beim Wechsel mitspringen. ⇄ unter den Karten wechselt nur das Sprite der aktiven Karte.
- **Menü ⋯ je Karte (seit v538, `menuUI`, `MENU` = Index, Feld `#shiny-cMenu`):** ☑ Im Short / ☐ Ausgeblendet, ↱ Abzweig (nicht bei der ersten Karte), ✕ Entfernen (nur freie Karten), Variante A/B/… (Custom-Karten mit mehreren Varianten), Fertig. Das ✕ auf der Karte ist damit weg. Karte mit offenem Menü hat Klasse `mo`. **Seit v548** (Nutzer: am iPhone öffnete ⋯ nie das Menü, immer die Karte): kein `onclick` mehr auf `.mn` und kein `preventDefault` im `pointerdown` – das Menü wird im `pointerup` der Karte umgeschaltet, wenn der Finger auf ⋯ oder in der Ecke oben rechts (44 × 40 px) aufsetzte; dort startet auch kein Anheben/Ziehen. ⋯ etwas größer (34 × 28). Test: `test/menu1.py` (iPhone-13-Nachbildung mit Touch); `cmenu` in `common.py` schickt jetzt `pointerdown/up` statt `click()`.
- **Farbvarianten im Bearbeiten-Feld (seit v538):** Gruppe „Varianten“ entfernt; oben im Bearbeiten-Feld „Farbvariante [A][B] ＋ ⧉ ✕“. Wechseln/Neu/Kopieren = `cardVar(j)`: die aktive Karte bekommt Variante j, Karten, die bisher folgten, werden vorher festgelegt (`pin`) → andere Karten springen nicht mit. Löschen biegt Karten mit der gelöschten Variante auf die vorige um, höhere rücken nach. Schalter „getrennt einfärben“ nur noch sichtbar, wenn eine alte Variante `sep:false` hat (`#shiny-sepBar`).
- Test-Helfer in `test/common.py`: `CROWS` (Karten als Zeilen), `cmenu(pg,text,'on'|'side'|'del'|'x'|'v:<i>')`, `cdrag(pg,von,nach)`; `stl1/stl2/px3` nutzen sie.
- **Ladekreis (seit v542):** Karten tragen beim Aufbau die Klasse `ld` (drehender Ring über dem Vorschaubild, `::before`), `cardThumb` nimmt sie im `finally` ab. `thumbs(1)` zeichnet außer den Karten von `P` auch alle, die noch `ld` haben (vorher konnte ein schnelles `thumbs(1)` den vollen Durchlauf abbrechen → leere Karten). Test: `test/ld1.py`.
- Render-Zwischenspeicher für Custom-Bilder von 6 auf 10 erhöht (mehr Karten). Test: `test/cards1.py`.
- **✓ Fertig-Markierung (seit v551, Wunsch des Nutzers – Überblick bei vielen Shorts):** Knopf ○/✓ in jeder Zeile der gespeicherten Shorts; fertige Zeile grün (`.cs-preI.done`), „✓ fertig“ im Untertitel, darunter „x von y fertig“. Gespeichert in `S.done[home]=Zeit` (nicht in `S.per`, das `perTouch` komplett neu schreibt); Löschen entfernt die Markierung; Export trägt `done` mit, Import übernimmt sie für vorhandene Shorts. Test: `test/done1.py`.
- **🎬 Gedreht / Archiv (seit v564, Wunsch des Nutzers: aufgenommene oder hochgeladene Shorts aus dem Blickfeld, Presets bleiben):** Knopf 🎬 in jeder Zeile der gespeicherten Shorts → `S.shot[home]=Zeit` (wie `S.done` getrennt von `S.per`). Solche Shorts stehen nicht mehr in der Liste, sondern unter „▸ Archiv – gedreht (n)“ (aufklappbar, `ARCH`, nur Sitzung; neueste zuerst, gestrichelt, „🎬 TT.MM.“). Antippen lädt wie gewohnt, ↩ holt zurück, ✕ löscht wie bisher (entfernt auch `shot`). Nur Anzeige – Preset und Stationen unberührt. Export trägt `shot`, Import übernimmt es für vorhandene Shorts. Liste seit v564 mit Spalten ab 180 px (drei Knöpfe ○ 🎬 ✕; am iPhone eine Spalte). Test: `test/stx2.py`.
- **＋ Anderes Pokémon als Station (seit v564, Nutzer: im Bisasam-Short noch Bisaflor zeigen, bei Solgaleo die Necrozma-Fusion):** In „Neue Station“ unter Pokémon/Form „＋ Anderes Pokémon …“ → Namensfeld (`#shiny-stxQ`, Liste `#shiny-allN` = alle Arten + alle Formen aus `csdata.js`, erst beim Öffnen gefüllt), „Übernehmen“/Enter → `idOfQ` → steht als Auswahl in `stxF` (`STXX`). Technisch wie eine Form-Station (`o.f`): eigenes Preset `S.per[f]`, steht unter dem Short („+ Bisaflor“), wird mit dem Short gelöscht/exportiert (Regeln wie Formen – hat das Pokémon eigene Stationen, bleibt es eigener Short). Pokémon, die schon als Station im Short stecken, stehen danach direkt in der Auswahl (`formCands` ergänzt `S.stl[home]`-`f`). Pixel nur bis #649 wie immer. Test: `test/stx2.py`.
- **Gespeicherte Shorts (seit v538, vorher „Vorbereitete Pokémon“):** Wunsch des Nutzers – mit Mega X/Y im Glurak-Short gab es drei Glurak-Presets. Jetzt ein Eintrag je Short (`shorts()`): Formen, die in `S.stl[home]` als Station stecken und keine eigenen Stationen haben, stehen unter ihrem Short („+ Mega-Glurak Y, Mega-Glurak X“, lila), nicht einzeln. Daten bleiben getrennt (`S.per[form]`, nötig wegen eigener Flächen). Löschen (`delShort`) entfernt Preset, Stationen und die Formen darin, sofern kein anderer Short sie nutzt. Export trägt `stl` mit; Import übernimmt Stationen eines Shorts, wenn sie lokal fehlen oder das Preset neuer war. Test: `test/shorts1.py`.
- **`P` nie über Wartezeiten umstellen (v535).** `withP(Q,fn)` stellt `P` nur für den synchronen Start von `fn` um; `render` merkt sich `P` beim Aufruf (`Q`, Helfer `at`) und rechnet jeden Frame damit, `ensureSrc(src,force,Q)` ebenso. Vorher blieb `P` während `buildP`/`render` einer Form-Station umgestellt; die gleichzeitig laufende Pixel-Animation (wartet alle 6 Frames) las dann die Flächen der Form (keine) → einzelne Frames im Original, Station flackerte (Nutzer-Video: Glurak-Pixel mit Mega X/Y als Abzweig). Test: `test/flick1.py` (Hooks `window.__rend=()=>rendered;` nach `const rendered=new Map();` und `window.__race` vor `async function jNodes(){` – siehe Testkopf; alt 66/72 Original-Frames, neu 0).

### Farbmodell
- Die Farben werden in OKLab/OKLCH berechnet.
- Jede Fläche bekommt eine eigene Umrechnung. Der Farbton wird zum Ziel gezogen, die Abweichung einzelner Pixel ist auf ±15° gedämpft.
- Die Sättigung wird gestaucht (`TC·rel^0.7`), die Helligkeit verschoben.
- Farblose Flächen werden über eine Verschiebung eingefärbt: Helligkeit wird verschoben, Farbe = Zielfarbe + nur noch 25 % (`TINT`) des eigenen Farbstichs eines Pixels (seit v534; vorher 100 % → Mega-Glurak X: marineblaue Schatten im grauen Körper blieben blau, während der Rest die Zielfarbe annahm; Nutzer-Video). Gleiche Rechnung im 3D-Shader (`app`, Modus 2: `Pp` = dL, Ziel-a/b; `Q` = Mittel-a/b der Fläche).

### Flächen-Erkennung
- **Merkmale:** Erkannt wird nach einem lichtunabhängigen Merkmalsvektor (`feat`, 7 Werte). Darin stecken Farbton normal, Farbton Shiny, Sättigungs- und Helligkeitsverhältnis Normal↔Shiny sowie die Helligkeit nur bei farblosen Tönen. So zerfällt ein Körper nicht in Licht und Schatten, und der **Abgleich mit dem Shiny** trennt die Teile.
- **Gruppen:** k-means (`clustersF`) über Stichproben aus bis zu 24 Frames, mit **16 Gruppen**. Das ist die Höchstzahl, weil der 3D-Shader nicht mehr verarbeitet.
- **Ausreißer-Durchgang:** Pixel, die schlecht zu ihrer Gruppe passen, bekommen eine eigene Gruppe, z. B. Lugias Rückenflossen.
- **Flächen:** `surfacesF` fasst ähnliche Gruppen zu Flächen zusammen. Die Zahl der Flächen ergibt sich dadurch von selbst, es gibt keine feste Grenze.
- **Helle, fast farblose Töne** werden zusammengefasst, wenn sie im Shiny dasselbe tun (seit v500, Fix für Lugias weiße Pixel-Schnipsel). Diese Regel gilt nur für helle Töne (L > 0,72). Sonst ketten sich über die Zusammenfassung Grau und Schwarz zusammen, und bei Gengar wurde alles eine Fläche.
- **Dunkle Schatten grauer Körper (v533):** Im Normal grau, im Shiny gleicher Farbton wie der Körper, aber dunkel und blass (Mega-Glurak X: Nacken, hinteres Bein → dunkles Türkis, C 0,055–0,077 statt 0,09–0,11). Der Sättigungs-Vergleich (`feat[4]`, bei grauem Normal eine harte Stufe bei Shiny-C 0,04) trennte sie vom Körper. `surfacesF`: bei grauem Normal + Shiny-Farbton auf beiden Seiten deutlich (`sA,sB>0,3`) und < 30° auseinander wird `feat[4]` nicht verglichen. Im Container war die Schattenpartie schon beim Körper, am iPhone (Nutzer-Video, v532) als eigene Fläche „3 Stufen · 7 %“, die beim Würfeln grau blieb – genaue iPhone-Gruppen nicht nachgestellt (Export vom Nutzer erbeten). Ausweg von Hand: Fläche wählen → „⛓ Mit anderer Fläche verbinden“.
- **Keine Ketten über Übergangs-Töne (v545, Nutzer-Video Hundemon 3D):** Körper grau → im Shiny bläulich, Knochen/Hörner weiß → bleiben weiß; trotzdem eine Fläche „10 Stufen · 92 %“. Grund: `surfacesF` legt per Union-Find paarweise zusammen; graue Rand-Gruppen (Shiny leicht bläulich, `sv≈0,5`) passten über die Schatten-Regel zum Körper und über das fehlende Sättigungsplus zu den Knochen → Kette. Jetzt wird nur zusammengelegt, wenn **kein Mitglied** der einen Fläche mit einem der anderen im Widerspruch steht: beide im Normal farblos (`|f[0..1]|<0,6`), Shiny-Farbigkeit `|f[2..3]|` unterscheidet sich um > 0,45. **3D (v545/546) und seit v547 auch Artwork** (`surfacesF(g,soft)`, `soft = !isPx(src)`; Anlass Mega-Hundemon-Artwork, Nutzer-Video: am iPhone landeten helle Körperstellen – Kopf, Rücken, Schwanzspitze – in der Knochen-Fläche. Im Container mit Start-Wert 0 sauber; mit 16 anderen Start-Werten (`id*7919+1+13·k`) ohne Regel 1× komplett verkettet, mit Regel 0×. Die Regel greift nur bei diesem Widerspruch, also gezielt bei Pokémon mit grauem Körper, der im Shiny Farbe bekommt, und weißen Teilen, die weiß bleiben. Artwork-Flächen von 6, 25, 94, 229, 249, 359, 10034, 10048 unverändert): bei Pixel hätte die Regel Lugias Weiß wieder zerteilt (v500, Glanz-Weiß ↔ blaue Schatten). Geprüft an 6, 25, 94, 229, 249, 10034 (Artwork, 3D, Pixel): nur Hundemon 3D ändert sich (11+2+2 → 6+5+2+2). Bestehende Presets: am 3D einmal „Flächen neu erkennen“.
- **Blasses Grün ↔ Weiß bei 3D (v552, Nutzer-Video Sen-Long #780 3D: grüne Mähne/Hals und weißer Körper eine Fläche „11 Stufen“; Mega klappte):** Die Weiß-Regel (v500, „helle, gleich getönte Schattierungen von Weiß“, Lab-Farbton < 45°) verband eine blassgrüne Gruppe (Lab-C 0,04, nach Merkmalen klar farbig, `|f[0..1]|` 0,82) mit einer weißen mit Blaustich (0,40) – Farbton-Abstand 44°. Darüber hing das ganze Grün am Körper. Jetzt gilt die Weiß-Regel **nur bei 3D** nicht, wenn eine Seite nach den Merkmalen farbig (> 0,6) und die andere farblos ist (Abstand > 0,3). `surfacesF(g,soft)`: `soft` = 0 Pixel, 1 Artwork, 2 3D. Geprüft (3D): 780, 10302, 6, 25, 94, 229, 249, 10034, 10115, 105, 384, 10048 – nur Sen-Long ändert sich (10+2+1+1 → 5+5+2+1+1); Artwork 6, 25, 94, 249, 105 unverändert. Bestehende Presets: am 3D einmal „Flächen neu erkennen“. Test: `test/sen1.py` (Hook im Kopf).
- **Getöntes Dunkelgrau ↔ farbloser Schädel bei 3D (v553, Nutzer-Video Alola-Knogga #10115 3D: Stirn-Symbol „gehört zu keiner Fläche“):** Am iPhone 3 Flächen statt 4 – das Symbol (im Normal dunkles Lila-Grau, nach Merkmalen getönt 0,82; im Shiny grau 0,05) steckte in der Schädel-Fläche „10 Stufen“; beim Einfärben des hellen Schädels blieb es dunkel. Im Container mit Start-Wert 0 getrennt, mit 12 Start-Werten 6× im Schädel: Kette über halb getönte Schatten-Stufen (L 0,55, getönt 0,58 → 0,48 → Schädel). Jetzt in der Ketten-Prüfung `ok` **nur bei 3D** (`soft===2`): beide im Shiny grau (< 0,25), im Normal eine klar getönt (> 0,75), die andere farblos (< 0,3) → nie in einer Fläche. Ergebnis 12/12 getrennt. Geprüft: 16 Pokémon (780, 10302, 6, 25, 94, 229, 249, 10034, 10115, 105, 384, 10048, 9, 150, 151, 359) mit Start-Wert 0 unverändert, 6/249/229/780 auch mit 5 Start-Werten. Bestehende Presets: am 3D einmal „Flächen neu erkennen“. Test: `test/kn3d1.py` (Hooks im Kopf, Start-Wert über `localStorage.seedOff`).
- **„👁 Augen antippen“ (seit v549, Artwork und Pixel; Nutzer-Screenshot Mega-Hundemon: rote Augen wurden trotz Schutz umgefärbt):** Der automatische Schutz („Augen & Glanzpunkte original lassen“) schützt nur Flächen, die zu ≥ 40 % aus Details bestehen – bei Mega-Hundemon liegt das Augenweiß in der Knochen-, die Iris in der Schnauzen-Fläche, also nie geschützt. Jetzt: 👁 antippen (Bild steht, Lupe wie beim Abtrennen), Auge antippen → alles innerhalb des dunklen Umrisses bleibt **exakt original** (wie geschützte Details: `od=d`), egal welche Fläche; nochmal antippen = freigeben, „✕ Augen freigeben“ = alle weg. Wirkt unabhängig vom Schutz-Schalter.
  - Speicher: je Bild-Quelle, Artwork `P.ey`, Pixel/3D `P.S[src].ey` (wandert beim Sprite-Wechsel mit, bleibt beim „Flächen neu erkennen“), im Preset `per.ey` / `per.S[src].ey`. Eintrag `{c:[x,y] relativ zum Umriss-Rechteck, n: Größe/Pokémon, l: OKLab des hellsten Augen-Pixels}`. Ohne `ey` ändert sich nichts → bestehende Shorts unberührt.
  - Erkennung je Bild (`eyeRun`/`eyeCell`/`eyeFlood` vor `process`): Füllen über helle Pixel, Grenze = dunkel (L < Schwelle). Artwork-Umrisse sind weich und oft offen → Schwelle stufenweise 0,30/0,36/0,42/0,48, bis der Bereich ≤ 1,5 % des Pokémon ist (und bei gespeicherter Größe ×¼…×4). Eingeschlossene dunkle Stellen (Pupille) und dunkle Linien mit ≥ 2 Nachbarn im Auge gehören dazu, der Körper ringsum nicht. Bei Animationen: Startpunkt = nächster Pixel in Augenweiß-Farbe im Umkreis 15 % (Kopf bewegt sich gegenüber dem Rechteck), bis 6 Kandidaten.
  - Ergebnis: Mega-Hundemon-Artwork beide Augen (53/41 Pixel) original. Hundemon-Pixel (57 Bilder): Auge in 53 gefunden, beim Bellen (4 Bilder) nicht → dort kurz umgefärbt. **3D seit v556**, siehe Abschnitt 3D.
  - Test: `test/eye1.py [id] [src] x,y …` (Hooks im Testkopf).
- **👁 Augen als Farbkreis (v558, Wunsch des Nutzers: Augen bleiben original, z. B. weiß, hingen aber als Anteil an der farbigen Fläche):** nur bei **Custom**-Stationen. `surfCounts` zählt Augen-Pixel je Fläche (Maske aus `process` mit `ey`, Schlüssel enthält die Augen) und ihre Originalfarbe (`c.eye`); `palSurf0` zieht sie von den Flächen ab und hängt Augen-Kreise an (gleiche Farben zusammengefasst, Artwork/Pixel: Teile < 8 % des Auges oder dunkel = Pupille/Rand weggelassen, nicht unter die 0,15-%-Grenze; 3D: jeder Teil ein Kreis – dort wird jede Farbe einzeln angetippt (v560, Nutzer: Knogga 3D ohne Augen-Kreise; Iris 16 Pixel = 12 % fiel unter die alte 15-%-Grenze). Findet die Zählung das Auge im Bild nicht (oder keine Zählung): aus den Augen-Einträgen (`n`, `l`). Test 3D: `test/eyepal3d.py`. Kreise sind flächentreu und deshalb winzig (Mega-Hundemon: Weiß 0,1 %, Iris 0,07 %). Original/Shiny unverändert. Test: `test/eyepal1.py` (Hooks im Kopf).
- **„🪄 Stelle abtrennen“ am Artwork = ganzer umrandeter Bereich (seit v551, Nutzer: Knogga – Kopf, Knochen in der Hand und Bauch eine Fläche, weil im Shiny alle weiß/creme bleiben; Abtrennen zog nur Pixel-Brocken = eine Farbstufe):** `doArea`: Füllen ab der Tippstelle über Pixel derselben Fläche (Gruppen `gs` zum Zeitpunkt des Schnitts), Grenze = dunkler Umriss (Schwelle 0,30 → 0,48 stufenweise, kleinere Teile ≤ 70 % der Fläche zuerst, dann ≤ 95 %); eingeschlossene Linien (Bauch-Streifen) und der weiche Rand gehören dazu. Neue Gruppe mit `reg.ar={c,gs,th,n}`; `process` wendet sie nach der alten `reg`-Zuordnung an (`areaCell`), die alte überspringt `ar`. Findet sich kein abgegrenzter Teil (oder es wäre die ganze Fläche), bleibt das alte Verhalten. **Pixel unverändert** (alte Verfolgung über Nachbarn), 3D seit v557 (siehe Abschnitt 3D). Knogga: Kopf, oberer Knochen, rechter Knochen, Bauch je eine Fläche, nach Neuladen gleich. Knochen-Stücke an der Hand sind eigene umrandete Teile → einzeln abtrennen und mit ⛓ verbinden. Test: `test/cut5.py` (Hooks im Kopf).
- **„🪄 Stelle abtrennen“** (Pixel; bis v550 auch Artwork):
  - Halten friert die Animation ein und zeigt eine Lupe, Loslassen schneidet die Stelle ab.
  - Die abgetrennte Stelle wird über die Frames verfolgt: über die Nachbarflächen (Anteil ≥ 40 %) und die Position.

- **Artwork-Merkmale im Preset (v550, Nutzer: Mega-Hundemon sauber eingefärbt, andere Karte bearbeitet, im Ablauf andere Flächen – ohne Zutun):** `process` ordnet Pixel nach Merkmalen zu, wenn die Gruppen `f` haben (`fd`), sonst nach reiner Farbe (`jd`). `perTouch` speicherte `f` für Pixel/3D, **für das Artwork aber nicht**. Frisch erkannt (in der Sitzung) also Merkmale, aus dem Speicher (App-Neustart, Form-Station im Ablauf über `buildP`, Kartenwechsel über `loadMon`) Farbe → 7 % der Pixel von Mega-Hundemon in anderer Fläche. Jetzt wird `f` auch fürs Artwork gespeichert (4 Nachkommastellen); Bild nach Neuladen pixelgleich. **Alte Presets ohne `f` bleiben absichtlich bei der Farb-Zuordnung** (so wurden sie eingefärbt und abgenommen – Grundsatz). Ein Preset, das schon falsch aussieht (Mega-Hundemon), heilt nur über „Flächen neu erkennen“ am Artwork. Vermutlich war das auch der Grund, warum die Mega-Hundemon-Flächen am iPhone (v547) anders aussahen als im Container.
- **Shiny-Bild fehlt (v550):** Ließ sich das Shiny nicht laden, lief alles still ohne Shiny weiter (Zuordnung ohne Abgleich → Flächen verrutschen), und das für die ganze Sitzung (gemerkt in `media`). Jetzt `tryS`: bis zu 3 Versuche; 404 = gibt es wirklich nicht (kein Fehler); sonst `pr.miss` → Warnung im Status, Paar und Bild werden nicht gemerkt (nächster Aufruf lädt neu), und **ohne Shiny wird nie erkannt** (`detectArt`/`ensureSrc` werfen `shiny`, Meldung über `lerr`) – sonst würde eine schlechte Einteilung gespeichert. Test: `test/reload1.py` (Hooks im Kopf).

**Grundsatz für neue Erkennungs-Regeln (Nutzer, 12.12.2026):**
- **Bestehende Shorts dürfen sich nie ändern.** Das ist durch die Speicherung gesichert: Ein Preset (`S.per[id]`) enthält Gruppen und Flächen jeder Quelle (`g/F`, `S[src].g/F`); `loadMon`/`buildP` übernehmen sie und erkennen nicht neu. Neue Regeln wirken nur bei frischer Erkennung (neues Pokémon, Quelle zum ersten Mal geöffnet) oder „Flächen neu erkennen“. **Keine Migration einbauen, die gespeicherte Flächen neu berechnet** (wie früher `sv!==2` → `recalc`), ohne den Nutzer zu fragen.
- **Regeln nur dort, wo das Problem auftrat:** nur die betroffene Quelle (3D / Pixel / Artwork), nicht pauschal. Betrifft es erkennbar nur ein Pokémon, lieber Pokémon-spezifisch lösen (Ausnahme je Nummer) als eine allgemeine Regel, die andere verändert.
- **Vor dem Ausliefern abwägen und prüfen:** Flächen-Zahlen vorher/nachher für mehrere Pokémon und alle Quellen vergleichen (zuletzt 6, 25, 94, 229, 249, 10034); jede Änderung außerhalb des Ziels erklären oder vermeiden.

**Flächenanteile (%):** `g.n` sind Stichproben-Zählungen der Erkennung, keine Pixelzahlen. Bis v520 bekam eine abgetrennte Stelle („Stelle abtrennen“) die volle Pixelzahl als `n` und wirkte dadurch viel zu groß (Prozente im Farbfeld und Farbanteile falsch; Nutzer bemerkte es an den Kreisen). Seit v521: Prozente im Farbfeld und Farbanteile zählen echte Pixel (`surfCounts`), Abtrennen rechnet `n` in den Stichproben-Maßstab um und zieht es von der Ursprungsgruppe ab. Alte Presets mit falschem `n` zeigen dadurch automatisch richtige Prozente. Test: `test/anteil1.py`.

### Jede Quelle für sich
- „Getrennt einfärben“ ist Standard.
- Artwork, Pixel und 3D haben jeweils eigene Gruppen, eigene Flächen, eigene Farben und eigene Sperren. Daten: `P.g/P.Fa/P.FA` für das Artwork, `P.S[src]` für Pixel und 3D.
- „Flächen neu erkennen“ wirkt nur auf die aktuelle Quelle und setzt deren Farben zurück.
- **Nie Farben einer Quelle in eine andere übernehmen.** Der Knopf „Farben vom Artwork übernehmen“ wurde bewusst entfernt.

### 3D
- Das neueste Modell (`newest3d`) wird geladen. Die Einzelbilder bleiben als WebP gespeichert und werden erst beim Abspielen entschlüsselt, mit 5 Bildern Vorlauf.
- Das Einfärben macht WebGL live pro Pixel. Ergebnis: rund 27 fps bei voller Schärfe, ohne den Speicher zu sprengen.
- **✨ Sprenkel glätten (v555, Nutzer-Video Sen-Long 3D nach v552: gelbe Punkte auf der roten Schnauze und an der Hals-Innenseite):** Der Shader ordnet jeden Pixel einzeln zu; cremefarbene Stellen liegen zwischen blassem Grün und Weiß, Pixel kippten nesterweise. Jetzt: `grp` liefert neben der besten Gruppe die nächste Gruppe einer **anderen Fläche** (`i2/d2`, Flächen je Gruppe als `uSf`; `i2/d2` wird bei 3D sonst nicht genutzt, `uSoft` ist dort 0 → ohne Glättung pixelgleich wie vorher). Nur unsichere Pixel (`d1 > 0,15·d2`) fragen 16 Nachbarn (Ringe 3 und 6 Pixel); liegen ≥ 70 % (bei ≥ 12 gültigen) in einer anderen Fläche und ist der Pixel deren nächster Gruppe nicht viel ferner (`d1 > 0,04·d`), übernimmt er sie. Pupillen, Glanzpunkte, Knoggas Symbol, Pikachus Backen bleiben (geprüft 780, 10115, 6, 229, 25). Rechenzeit im Container +40 % (Software-WebGL; anfangs mit Extra-Schleife +260 % → in die Hauptschleife gelegt). Gespeichert als `P.S['3d'].dn` (im Preset `S['3d'].dn`): **frisch erkannte 3D-Modelle an, bestehende Shorts aus** (Grundsatz) – Schalter „✨ Sprenkel glätten (3D)“ unter dem Farbfeld (`#shiny-dnW`, nur bei 3D). Sen-Long: Hals sauber, an der Wangenfalte bleiben wenige Pixel (dort ist das Modell wirklich weißlich). Test: `test/dn1.py` (Hook im Kopf).
- **👁 Augen antippen bei 3D (v556, Nutzer-Screenshot Knogga #105 3D: Augenweiß wurde mit dem Schädel gelb):** 3D-Augen haben keinen dunklen Umriss → statt Füllen bis zur Linie **Farb-Füllen** (`eyeCellC`): ab der Tippstelle über Pixel, deren OKLab-Abstand zur gemerkten Farbe ≤ t ist; t steigt stufenweise (`EYT` 0,001…0,011), Abbruch, wenn der Bereich auf einmal > 1,8× wächst (sonst läuft Weiß in Glanzlichter am Schädel aus). Gemerkte Stufe `t` gilt als Obergrenze für die anderen Bilder; Startpunkt wie bei Animationen: nächster Pixel in Augenfarbe im Umkreis. Eintrag `{c,n,l,t,m:'c'}` in `P.S['3d'].ey`. Deshalb **Augenweiß und Iris je einzeln antippen** (bei Knogga trennt die Iris das Weiß in zwei Teile → ggf. drittes Mal). Bild steht beim Antippen (`liveTick` überspringt `MAIN.r.live` bei `MAIN.freeze`; `liveFrame` holt das aktuelle Bild aus `L.n.fx`). Shader: Maske als Textur (Einheit 2, `uEye`, Rechteck `uEyR`, `uEyOn`) → maskierte Pixel exakt original; `eyeLive(L,par)` rechnet die Maske einmal je Bild `k` (Cache `L.eyC`), 1 Pixel ausgedehnt (sonst gelber Saum an der Iris). Ohne `ey` alles wie vorher → bestehende Shorts unberührt. Knogga: Maske in jedem Bild, ~95 % des Augenweiß exakt original, nach Neuladen gleich. **Offen:** gelbe Lichtkante an den Modellrändern (Arme/Beine; weißes Randlicht des Modells fällt in die Körperfläche). Test: `test/eye3d1.py [id] [x,y,x,y]` (Hooks im Kopf).
- **🪄 Stelle abtrennen bei 3D (v557, Nutzer: Knogga 3D nur 2 Flächen – Schädel+Knochen, Bauch+Körper; „sollte eigentlich passieren“):** Erkennung kann es nicht trennen (Schädel und Knochen bleiben im Shiny beide weiß; Bauch und Körper gleicher Farbton, Helligkeit wird bewusst ignoriert) – im Container mit 6 Start-Werten 6× 2 Flächen. Daher von Hand über die Lage: Fläche wählen → 🪄 → Stelle antippen (Bild steht). `regCell`/`regGrow`/`regFlood`: Füllen ab der Tippstelle über Pixel, deren Farbe (nur a/b, `abd`) nahe der Startfarbe liegt (Toleranz stufenweise `RGT` 0,015…0,03, Abbruch bei sprunghaftem Wachstum, seit v561 ×3 statt ×1,8 – Nutzer: Knochen 2 % statt 5 %; Tipp auf den Knubbel ergab bei t 0,015 nur den Knubbel, bei 0,02 den ganzen Knochen = ×2,1 → galt als Auslaufen. Alte Stellen behalten ihre Toleranz `t` (Grundsatz) → neu abtrennen) **und** ohne Sprung zum Nachbarpixel (OKLab ≤ 0,045, `RGS`) – so trennen harte Kanten (Knochen/Hand, Bauch/Körper), die dunklen Streifen im Bauch nicht. Gespeichert als **eigene Gruppe mit `r3`** `{c,n,l,t}` (Lage relativ zum Umriss, Größe, mittlere Farbe, Toleranz) + eigene Fläche (`doCut3d`, `remap` wie `doArea`); `g.n` aus dem Anteil, von der Ursprungsfläche abgezogen. Höchstens 8. Gruppen mit `r3` werden nie per Farbe zugeordnet (`K=1e9` im Shader, übersprungen in `process` und beim Antippen), sondern nur über die **Maske**: `eyeLive` baut je Einzelbild eine Maske (Wert 255 = Auge, 1…8 = Stelle; Zwischenspeicher je Masken-Art, `L.eyC` Map), Verfolgung in anderen Bildern: bis 8 Startpunkte in Stellenfarbe im Umkreis 15 % der gemerkten Lage, genommen wird der Bereich mit passender Größe (×⅓…×3; Knochen ~4 000 Pixel, Schädel ~33 000 – beide weiß). Shader: Maskenwert 1…8 → Umrechnung `uRP/uRQ` dieser Stelle (`liveParams` → `RP/RQ/rg`, auch für Hervorhebung/Schutz). Antippen einer Stelle wählt ihre Fläche. Rückgängig: Fläche wählen → ⛓ mit der alten verbinden. Knogga: Knochen 5 %, Bauch 25 %, in jedem Bild verfolgt, nach Neuladen gleich. **Anteile (v559, Nutzer: Stelle immer „< 0,1 %“):** `surfCounts` klassifiziert Bild 1 per Farbe, `r3`-Gruppen bekamen dort nie Pixel → zählt jetzt die Stellen wie der Shader über `regCell` in diesem Bild (Augen gehen vor), gleiche Reihenfolge, höchstens 8. Ohne `r3` ändert sich nichts. Test: `test/cut3d1.py` (Hooks im Kopf).
- **✨ Lichtkante glätten (v557, Schalter unter dem Farbfeld, `P.S['3d'].ek`, Standard aus):** Weißes Randlicht der Modelle (1–4 Pixel am Umriss, L ≈ 0,99, im Shiny genauso weiß) landet in der weißen Fläche → farbiger Saum (Knogga: Arme/Beine in Schädelfarbe). Shader (`uEdg`): Pixel ≤ 4 Pixel vom durchsichtigen Rand, auf einer Achse 2–4 Pixel beidseits nicht seine Fläche, auf einer Seite Fläche B (sonst Rand), und heller als B → übernimmt B. **Bewusst nicht automatisch:** Randlicht ist nicht von kleinen weißen Teilen am Rand unterscheidbar – mit der Regel für alle wurden Hundemons Zehenkrallen und Gluraks Flügelkanten umgefärbt; Versuche über Farbabstand und Shiny-Änderung (Randlicht bleibt im Shiny weiß) oder Form (Streifen entlang der Kante) halfen nicht. Ohne Schalter pixelgleich wie vorher.
- **Mehrere 3D-Modelle gleichzeitig (v550, Nutzer: Sen-Long + Mega-Sen-Long froren ein):** Früher gab es einen einzigen Zeiger `LIVE` = zuletzt geladenes Modell, nur das wurde weitergeschaltet. Sobald ein zweites geladen war (Karte, Ablauf), stand das andere – beim Bearbeiten und im Ablauf. Jetzt schaltet `liveTick` jedes Modell weiter, das in einer Ansicht (`slots`: Bühne, Stationen) steht, jedes mit eigenem Takt (`liveStep`); frisch geladene holen ihr erstes Bild über `PEND`. Test: `test/live1.py` (Sen-Long #780 + Mega-Sen-Long #10302; alter Stand: Mega steht, Sen-Long steht nach Kartenwechsel und im Ablauf – wie beim Nutzer; neuer: alles läuft; mehrfach messen, 75 Bilder = genau 2,5 s). **Warum erst jetzt:** Es braucht zwei verschiedene 3D-Modelle im selben Short (Form-Station mit Quelle 3D); vorher war immer nur ein Modell geladen.

### Pixel
- Pixel-Sprites gibt es nur bis Gen 5 (#649). Ab Gen 6 wird das 3D-Modell gezeigt.
- Seit v499 gibt es auf der Pixel-Karte **„⇄ Ausweichen“**:
  - Statt des animierten Gen-5-Sprites lässt sich ein **Standbild** wählen: Gen 5 still, Platin, HGSS, D/P, Smaragd, FR/BG oder Kristall. Angezeigt wird nur, was es für das jeweilige Pokémon gibt.
  - Die Wahl wird pro Pokémon gespeichert (`S.pxv` und `per[id].pv`), auch beim Export.
  - Danach erkennt das Tool die Flächen am gewählten Bild neu.
  - **Seit v530 behält jedes Sprite seine Flächen und Farben.** `'px'` ist immer das gerade gewählte Sprite (wird bearbeitet); beim Wechsel per ⇄ wandert es nach `P.S['px:<k>']` bzw. `v.ts/v.locks['px:<k>']`, das neue wird von dort zurückgeholt (sonst frisch erkannt). Vorher wurde beim Wechsel alles gelöscht (Nutzer: „jedes wird doch für sich erkannt“ – stimmte, lag nur am einen Speicherplatz). Helfer `pxK`, `isPx`, `pxO(id,src)`; `srcInfo`/`getPair`/`render` verstehen `'px:<k>'`.
  - Stationen: freie Pixel-Station trägt `pv` (Sprite); `norm` macht daraus `'px'` (wenn gerade gewählt) oder `'px:<k>'`. Noch nicht eingefärbtes Sprite → Hinweis im Status. Test: `test/px3.py`.
- Seit v501 werden Pixel-**Standbilder** im Kreis nach ihrem weitesten sichtbaren Punkt eingepasst (`rad`), nicht nach dem umgebenden Rechteck. Vorher ragten sie aus dem Kreis.

### Shorts-Randbereiche (v557, Nutzer-Screenshot Mega-Sen-Long: „Mega-Sen-Long · 3D“ bis an den linken Rand, Farbkreise rechts unter den YouTube-Buttons)
- Zonen wie die Hilfe „Shorts-Sicherheitszonen“ in `base.js` (`.hbw-safe`): Buttons rechts 17 % breit von 42 % bis 82 % Höhe, Kopfzeile 13 %, Titel unten 18 %; dazu Rand links/rechts (`SAFE.side`, seit v558 8 %, vorher 5 %; in der Hilfe als dunkle Streifen). Ob YouTube 9:16-Shorts am iPhone seitlich beschneidet, ist nicht belegt (Suche ergebnislos). Rechnung: iPhone ≈ 9:19,5; Shorts-Bereich über der Leiste unten ≈ 0,51 breit/hoch, 9:16 = 0,5625 → füllt YouTube die Höhe, fallen je Seite ~4–9 % weg. Nutzer kann es prüfen: eigenes Short am iPhone mit dem Original vergleichen. Der Stationskreis selbst reicht mit Farbanteilen bis ~3 % an den linken Rand (nicht geändert).
- Stationsname (`labPos` für `.cs-lab`, Weltnamen in `jDraw`): wird in den sicheren Bereich geschoben, ist er zu breit, kleiner (`labEl._w` gemessene Breite je Text).
- Farbkreise (`palLay`): bei Shorts darf kein Kreis in die Buttons-Zone der Nahansicht (`jView().sz`, in Stations-Koordinaten). Bogen dreht nach oben (bis 70°), Zweig steiler, Gerade/Traube rücken hoch; erst danach werden die Kreise kleiner. Zwischenspeicher je Zone (`palKey`). „Gerade“ wird dadurch in Shorts deutlich kleiner (Spalte liegt genau an der Zonengrenze) – Bogen/Traube/Zweig empfehlen. Video-Format unverändert.
- Test: `test/safe1.py` (Screenshots je Station mit eingeblendeten Zonen + Prüfung der Namenslage).

### Ton (v502, neu)
- Eigene Gruppe „Ton“ mit sieben Ereignissen: Original, Shiny, Custom, Pixel-Station/Variante, Liquid, Pixelwolke, Überblick (seit v536 achtes: Farbkreise erscheinen).
- Jedes Ereignis hat 3–4 Klänge plus „aus“, eine eigene Lautstärke und ▶ zum Probehören.
- **Klangstile** setzen alle Klänge auf einmal: Retro, Magisch, Weich, Druckvoll.
- **Seit v541 aufgeräumt:** sichtbar nur Ton an + Gesamt, Klangstil, Musik + Lautstärke. Die Einzelklänge liegen in „Klänge einzeln anpassen“ (`<details id="shiny-sndMore">`, rechts „Standard“ / „eigene Mischung“ / leer, wenn ein Stil passt). Wer einen Stil vor v536 gewählt hat (ohne `pal`), bekommt den Farbkreis-Ton des Stils ergänzt, damit der Stil markiert bleibt.
- **Hintergrundmusik:** Klangteppich, Lo-Fi, 8-Bit, Spieluhr oder Episch.
  - Sie startet mit dem ersten Schritt und klingt nach dem Überblick aus.
- Alles wird live mit WebAudio erzeugt, es gibt keine Audiodateien.
- **Farbkreise erscheinen** (seit v536, Ereignis `pal`, Zeile nur sichtbar mit 🎨 Farbanteile): Aufsteigend / Blasen / Harfe / 8-Bit / aus. Ein Ton je Kreis, im Takt des Aufploppens (`palDraw`: Kreis i bei d·(0,25+i·0,6/n), d = `300+n·170` ms), Tonhöhe steigt (Pentatonik `PENT`). Spielt nur, wenn `palGrow` die Kreise selbst aufploppen lässt: bei Liquid nur an der ersten Station (danach fließen sie mit dem Blubbern hinein), bei Pixelwolke an jeder Station; im Überblick nie (`palGrow(n,1)`). Wunsch des Nutzers. Test: `test/palsnd.py [liquid|cloud]` (Hook `(window.__ev=window.__ev||[]).push(k);` am Anfang von `playEv`).
- Die Klänge der Übergänge sind so lang wie die Animation. Liquid: 0,55 s Zerfließen plus 1,9 s Fließen. Pixelwolke: etwa 1,73 s.

## 4b. Kategorie-Quiz im Detail

**Format:** Short mit zwei Personen im Bild. Die Freundin des Nutzers stellt 6 Kategorien (z. B. „Sekundärtyp Käfer“, „Pokédex #58 bis #93“), der Nutzer nennt je ein passendes Pokémon. Lebt vom Gespräch, deshalb **keine reine Grafik-Bühne**. Bestes Format laut Kanaldaten (Median ca. 9.500 Aufrufe), aber bisher nur 4 Videos, weil der Schnitt Stunden dauerte (Raster per Chroma Key freistellen – frisst Pokémon-Farben – und alle Pop-ins/Typ-Abzeichen in CapCut von Hand).

**Lösung: zwei Modi.**
- **🎬 Dreh** (Handy der Freundin): Challenge würfeln (16 Kategorien aus dem alten Tool + Generation, Entwicklungsstufe; nur Vorgaben mit 3–450 passenden Pokémon), „● Start“ spielt einen **Piepton** (Synchron-Zeichen für die Kamera). Jeder Tipp (Feld aufdecken, Antwort, keine Antwort) wird mit Zeit gespeichert. Danach „⇪ Ablauf teilen“ → AirDrop.
- **✂️ Fertigstellen** (iPad): eigenes Video laden, zur Piepton-Stelle spulen, „Ist hier“. Das Tool spielt das Video als Hintergrund mit allen Einblendungen synchron ab: Raster oben, Zähler, große Kategorie-Karte, Pop-in des Pokémon mit **Beleg** (Typ-Abzeichen, BST, Dex-Nr., Größe …), bei Falsch ✗ + „z. B. …“, Einstiegstext, Ergebnis. **Kein Freistellen mehr:** Großansicht + Bildschirmaufnahme, in CapCut nur auf 9:16 zuschneiden.
- **Feinschliff:** jedes Ereignis ±0,1/0,5 s oder „⤓ hier“ auf die aktuelle Videostelle.
- **Falsch = falsch**, kein zweiter Versuch („↶ Letzten Tipp zurück“ nur für Bedienfehler). Bei Falsch erscheint 0,5 s später klein in der Ecke „z. B. <Pokémon>“ (niedrigste Dex-Nr., die passt; eigenes Element `.kq-exb`, abschaltbar).
- **✥ Anordnen** (seit v505, Gruppe „Anordnen“ in Fertigstellen): hält an, zeigt alle Einblendungen als Standbild; Elemente (Raster, Zähler, Kategorie, Pokémon, z. B., Text) mit dem Finger verschieben, Größe 50–160 %, „⇔ mittig“, zurücksetzen, Vorlagen. Gespeichert je Format in `S.lay.shorts/video` als `{x,y,s}` (cqw/cqh, über CSS `translate`/`scale`), im Ablauf-Export als `lay` (nur wenn verändert).

**Technik:**
- Die Bühne wird immer aus (Challenge, Ereignisse, Zeit t) berechnet (`render(t)`), dadurch stimmt sie auch beim Spulen. Animationen bekommen beim Erzeugen `--e` = vergangene Zeit als negative `animation-delay`; pausiert wird alles neu gezeichnet.
- Pokémon-Daten fest eingebaut (`kqdata.js`, 59 KB, aus den PokéAPI-CSV auf GitHub) – kein Laden beim Start, auch ohne Netz. Artworks kommen weiter von raw.githubusercontent.com.
- Zeiten: Pop-in 2,6 s, Landung im Feld nach 2,1 s (`POP`, `LAND` in `kq.js`).
- Ablauf + gespeicherte Abläufe in `hbw-kq` (klein). Videos werden nicht gespeichert, nur pro Sitzung geladen.
- Chromium im Container spielt kein MP4 – für Tests das Video mit ffmpeg nach WebM wandeln.

**Stapel (seit v509, Wunsch des Nutzers, um Platz zu sparen):** Kein Raster mehr; nur die Kategorie-Karte kommt. Jede beantwortete Kategorie landet als runder Kreis oben links (`.kq-stack`, Kreise `.kq-sc`, überlappend), **auch falsche** (rot mit ✗), Zähler klein daneben. Richtung **waagrecht oder senkrecht** wählbar (`S.dir`). Am Ende zieht sich der Stapel zur Team-Reihe auseinander (`.end`, `kqSpH/kqSpV`). `S.look`: `stack` (Standard) oder `grid` (altes Raster + Zähler). Stapel ist im Anordnen-Modus verschiebbar.

**Rückmeldung Nutzer (v505):** Anordnen funktioniert. Elemente wirkten noch unausgereift – Vergleichs-Karte hatte winzige Artworks unter großem Text → v508. Weitere Kategorien noch nicht alle gesehen.

**Offen:** auf iPhone/iPad testen (Piepton laut genug? Video-Wiedergabe großer Dateien, Bildschirmaufnahme-Qualität). Ideen: Countdown während des Überlegens, Solo-Variante „Kannst DU es?“, Piepton automatisch im Video finden.

## 4c. Clip-Einstieg & Voiceover (HBW, seit v507)

**Format des Nutzers:** Shorts beginnen mit ihm selbst vor der Kamera (Wiedererkennung), z. B. Custom-Shiny: „Welches Pokémon könnte eigentlich mal einen Shiny-Look vertragen? Heute schauen wir uns xy an“ (oder „ihr habt mir in den Kommentaren gesagt …“). Danach wechselt das Bild zur Bühne, **sein Ton läuft weiter** als Voiceover. Rohmaterial schneidet er vorher in CapCut, im Tool nur noch einbinden → **eine Bildschirmaufnahme = fertiges Short**.

**Technik (`base.js`, `clipSetup`, aktiv mit `HBW.create({clip:true})` – Custom-Shiny und Zeitreise):**
- `<video class="hbw-clip">` liegt über der Bühne (z-index 30, unter dem Blitz). Ab `sw` bekommt es `.off` (opacity 0), der Ton läuft weiter; ab `out` (optional) wieder sichtbar.
- Schritt i startet, sobald `currentTime ≥ ts[i]` und der vorige Schritt fertig ist (`T.next`). Abspielen immer von vorn; `T.reset2()` läuft parallel zum Clip-Anfang (Kamera deckt ab). `play()` direkt im Tipp, wegen iOS.
- **Mittippen:** 1. Tipp = Wechsel, dann je Schritt ein Tipp, danach optional „zurück zur Kamera“. Tippen auf Knopf oder Bühne. Feinschliff ±0,1/0,5 s; Warnung, wenn ein Schritt länger dauert als bis zum nächsten Tipp (`estimate`).
- Wechsel: Schnitt / Blitz / Blende. Zeiten pro Clip-Dateiname in `hbw-<key>.clips` (max. 15). Video selbst wird nicht gespeichert.
- **Großansicht** (`T.setBig`, `.hbw-big`, `.hbw-float` mit ▶/■/✕) jetzt im Grundgerüst; „⏺ Für Aufnahme“ öffnet sie.
- Test: `test/clip1.py <video.webm>` (Video ≥ 10 s, sonst reichen die Schritte nicht).
- **Neu mittippen / Zurücksetzen (v543, Nutzer-Meldung „Clip beginnt nicht von vorn“):** Vorher lief der Clip bei „⟲ Zurück auf Anfang“ einfach weiter (nur die Bühne sprang zurück, Probe holte die Schritte sofort nach), und während des Mittippens gab es keinen Ausweg außer alle Tipps zu Ende – die alten Zeiten waren ab dem ersten Tipp weg. Jetzt: „Zurück auf Anfang“ hält einen laufenden Clip an und setzt ihn an den Anfang (`T.clipStop`, auch während eines Schritts bedienbar). Beim Mittippen wird „▶ Probe“ zu **✕ Abbrechen** (alte Zeiten zurück aus `D0`), nach dem letzten Schritt zu **■ Fertig** (speichern ohne Rückkehr zur Kamera). Start spult mit `pause()` + `currentTime=0`; ignoriert iOS das (Clip steht > 0,8 s weiter als die vergangene Zeit), wird in `tick` nochmal zurückgespult. Verlassen des Tools bricht ab statt halbe Zeiten zu speichern. Test: `test/clip2.py <video.webm>`.
- **Wechsel „🔥 Pokémon“ (seit v539, Idee des Nutzers):** Knopf nur sichtbar, wenn das Tool `T.clipMonOK` setzt (Custom-Shiny). Beim Wechsel bleibt das Kamerabild erst stehen (`setCam` merkt sich `monAt`); Schritt 1 startet sofort (Mittippen: Wechsel-Tipp setzt auch `ts[0]`, Probe: `due ≥ 1` ab `sw`). Custom-Shiny (`jIntro`): Zeichenfläche der ersten Station fliegt von unten herein und wächst, bis ihre dichteste Stelle (Abstandskarte auf dem Alpha, 120 px) die Bühnen-Diagonale abdeckt → `T.clipHide()` (Kamerabild aus, Ton läuft weiter), 90 ms bedeckt, dann 650 ms Schrumpfen in den Kreis, Ring schließt sich. Ebene `.cs-intro` (z-index 35 über dem Video 30). Klang: Wusch (`whoosh`, Lautstärke von „Original erscheint“). Fallback: Kommt das Tool nicht binnen 4 s dazu, normaler Schnitt. Dauer-Schätzung Schritt 1: 1,4 s (`T.clipMonSel`). Test: `test/clipmon1.py <video.webm> [art|px]`.

## 5. Zuletzt geändert (v497–v573)

- **v497:** Artwork nutzt die lichtunabhängige Erkennung mit Shiny-Abgleich wie das 3D-Modell.
- **v498:** 16 Gruppen, Ausreißer-Durchgang, kleinere Mindestgröße für Gruppen. Lugias Rückenflossen werden dadurch eine eigene Fläche.
- **v499:** Pixel „⇄ Ausweichen“ auf Standbilder aus Gen 2–5.
- **v500:** Helle, fast farblose Töne werden zu einer Fläche zusammengefasst. Das behebt die weißen Pixel-Schnipsel bei Lugia.
  - Wer Lugia schon gespeichert hat, muss beim Pixel-Sprite und beim Artwork einmal „Flächen neu erkennen“ drücken.
- **v501:** Pixel-Standbilder passen in den Kreis.
- **v502:** komplette Ton-Kulisse neu, siehe oben.
- **v503:** Sicherung enthält jetzt auch Voiceovers und Bilder (IndexedDB). Erste Version aus Claude Code.
- **v504:** Neues Werkstatt-Tool Kategorie-Quiz (siehe 4b).
- **v505:** Kategorie-Quiz: „z. B.“ klein in der Ecke bei Falsch, Anordnen-Modus.
- **v506:** `navigator.storage.persist()` beim Start; Status steht im Sicherungs-Fenster.
- **v507:** Clip-Einstieg + Voiceover für Custom-Shiny und Sprite-Zeitreise (siehe 4c), Großansicht für die Aufnahme im HBW-Grundgerüst.
- **v508:** Kategorie-Quiz: Vergleichs-Kategorien (größer/kleiner, schwerer/leichter, gleicher Typ, mehr Statuswert) als große Bild-Gleichung `[Pokémon] < ? < [Pokémon]` mit kleinem Text darunter (`vis` in `build`). Im Anordnen-Modus „Kategorie-Karte ansehen“: jede Kategorie gezielt als Vorschau.
- **v509:** Kategorie-Quiz: **Stapel** statt Raster (Standard, Raster bleibt als Option unter Einblendungen → Darstellung).
- **v510:** Pop-in fliegt genau in seinen Kreis im Stapel (bzw. sein Feld im Raster): `aim()` berechnet Ziel `--fx/--fy/--fs` aus den echten Positionen inkl. Anordnen; Flug 70–80 % von `kqLife`, Landung bei `LAND`.
- **v511:** Stapel überlappt etwas mehr (−5,2 statt −4 cqmin; Wert auch in `aim()`), damit das Auseinanderziehen am Ende mehr wirkt.
- **v512:** Kategorie-Quiz: Erscheinen des Artworks wählbar (`S.fx`: **Pixel** = Standard, Blöcke → scharf per Canvas `pxDraw`; **Silhouette** = schwarz, Farbe flutet von unten; **Pop** = bisher). Richtig: goldener Ring + Funken; falsch: Glitch, Riss (SVG), grau, danach ✗. **„Auch richtig“** (`S.alt`, abschaltbar): bei Richtig 1–2 weitere passende Pokémon klein in der Ecke (gleiches Element wie „z. B.“, gelber Rand); Auswahl fest pro Antwort (`alts()`). Wunsch aus Kommentaren („wäre xy auch richtig?“).
- **v513:** „Auch richtig“ heißt jetzt „z. B. auch richtig“ (es gibt meist viele Antworten). **Sitzung** (`S.sess`): am Drehtag (5–10 Shorts) keine Vorgabe doppelt – jede Vorgabe hat Kennungen (`sigs()`: Buchstabe, Typ, Farbe, Bezugs-Pokémon, Dex-/Größen-Bereich …); beim „● Start“ werden sie gesperrt, Kategorien, die schon oft dran waren, kommen seltener (`pickKind`). Neue Sitzung per Knopf oder automatisch nach 12 h.
- **v514:** **Karten für gedrehte Abläufe** (`S.runs`): jeder Dreh wird beim Beenden automatisch eine Karte mit Team-Bild (Kreise wie im Stapel), Datum + Startzeit (zum Zuordnen der Handy-Aufnahme in Fotos) und Ergebnis. Antippen = laden; die geladene Karte (`S.cur`) wird bei jeder Änderung mitgespeichert. Umbenennen, Löschen. Export/Import trägt `id/at/name` mit, Import legt die Karte an bzw. aktualisiert sie. Alte benannte Speicherstände (`S.saved`) werden einmalig zu Karten.
- **v515:** Kategorie-Quiz raus aus der Werkstatt: eigene Menü-Karte (`hbw/kqcard.py`, animiert: Stapel ploppt auf und zieht sich auseinander), `menu:true`. Hauptmenü hat jetzt 6 Karten (Querformat eine Reihe, Hochformat 3 + 3). Gruppe „🎞 Gedrehte Abläufe“ steht in Fertigstellen ganz oben (vor Video), im Dreh-Modus unter „Dreh“.
- **v516:** Werkstatt ist jetzt ein kleines eigenes Icon unten rechts statt der Pillen unter den Karten; Antippen öffnet die Liste als Popup.
- **v517:** Custom-Shiny: Farbanteile als Abzweigung an jeder Station (abschaltbar, siehe Abschnitt 4).
- **v518:** Farbanteile: vier Anordnungen zur Auswahl (Gerade, Bogen, Traube, Zweig).
- **v519:** Fix: Custom-Shiny-Musik und Bühnen-Hintergrund überschrieben sich gegenseitig (gleicher Name `bg`) → Fehlermeldung „BGM[type][1]“. Musik heißt jetzt `bgm` (alter Wert wird übernommen), Tools speichern Grundgerüst-Werte nicht mehr mit (`T.saveOwn`). Test: `test/bgm1.py`.
- **v520:** Farbanteile kommen aus den erkannten Farbflächen: jede Station gleich viele Kreise, Original/Shiny/Custom·Artwork mit gleichen Größen.
- **v521:** Fix Flächenanteile: abgetrennte Stellen zählten viel zu groß. Prozente im Farbfeld und Farbanteil-Kreise rechnen jetzt mit echten Pixeln.
- **v522:** Hauptmenü: „Version“ und „Archiv“ wurden am iPhone von den runden Bildschirmecken abgeschnitten → weiter nach innen/oben (≥ 28 px seitlich, ≥ 24 px bzw. Safe-Area unten); Sicherung und Werkstatt-Icon rücken mit.
- **v523:** Farbanteile + Liquid: ein Teil der Farbe spaltet sich ab und fließt in die Farbkreise der nächsten Station.
- **v524:** Farbkreise zerfließen beim Liquid-Übergang mit, schließen sich dem Hauptstrom an und zweigen oben wieder in die neuen Kreise ab.
- **v525:** Farbanteile: jede Station zeigt alle ihre eigenen Farben; nur Schwarz unter 3 % (Linien) fällt weg.
- **v526:** Prozente unter 1 % mit Nachkomma (statt „0%“); Farbkreise schon ab 0,15 %.
- **v527:** Custom-Shiny: Sonderformen (Mega, Regionalformen, Gigadynamax, andere Formen) einfärbbar, Auswahl „Form“ unter der Suche.
- **v528:** Custom-Shiny: Stationen als Liste mit Drag & Drop; zusätzliche Form-Stationen (z. B. Alola-Knogga im Knogga-Short), frei wählbar Artwork/3D/Original/Shiny.
- **v529:** Custom-Shiny: Stationen frei hinzufügen (Quelle + Farbvariante, auch mehrfach) und als Abzweig rechts anbinden (↱).
- **v530:** Custom-Shiny: jedes Pixel-Sprite (Gen 2–5) behält eigene Flächen und Farben; mehrere Sprites als Stationen in einem Short.
- **v531:** Custom-Shiny: Karten = Stationen. ＋-Karte zum Hinzufügen, antippen = bearbeiten (auch Formen, ohne den Short zu wechseln), gedrückt halten + ziehen = Reihenfolge.
- **v532:** Custom-Shiny: Shiny-Artwork wird deckungsgleich gemacht, wenn es ein anderer Bildausschnitt ist (viele Formen, z. B. Mega-Glurak X) – vorher zerfielen Farben in viele Flächen.
- **v533:** Custom-Shiny: dunkle Schatten eines grauen Körpers bleiben bei der Körperfläche, wenn sie im Shiny denselben Farbton haben.
- **v534:** Custom-Shiny: graue Flächen nehmen die Zielfarbe gleichmäßig an – Pixel mit eigenem Farbstich (z. B. blaue Schatten) behalten ihn nur noch zu 25 % (Artwork, Pixel und 3D).
- **v535:** Custom-Shiny: Pixel-Station zeigte kurz Original-Frames, wenn Form-Stationen im Short waren (interner Umschalter blieb zu lange auf der Form). Zwei Abzweige hintereinander haben mehr Abstand, Namen werden nicht mehr verdeckt.
- **v536:** Custom-Shiny: eigener aufsteigender Ton, wenn die Farbkreise aufploppen (erste Station bzw. bei Pixelwolke jede), unter „Ton“ wählbar.
- **v537:** Custom-Shiny: Modus „Abstimmung“ entfernt (wurde nicht genutzt).
- **v538:** Custom-Shiny: „Gespeicherte Shorts“ statt einzelner Pokémon (Formen eines Shorts stehen darunter, werden mit gelöscht/exportiert). Stationen-Liste unter „Short“ und Gruppe „Varianten“ entfernt: an/aus, Abzweig und Variante jetzt im Menü ⋯ jeder Karte, Farbvarianten oben im Bearbeiten-Feld.
- **v539:** Clip-Wechsel „🔥 Pokémon“: das Pokémon der ersten Station fliegt riesig herein, deckt kurz die ganze Bühne ab (dabei verschwindet das Kamerabild) und landet in seinem Kreis.
- **v540:** Gruppen lassen sich per Tipp auf die Überschrift einklappen (gemerkt, alle HBW-Tools). Custom-Shiny: Reihenfolge nach Arbeitsablauf (Pokémon, Bearbeiten, Short, Ton, Ablauf, Clip, Bühne), Ton + Bühne anfangs zu.
- **v541:** Custom-Shiny-Ton aufgeräumt (Einzelklänge eingeklappt unter „Klänge einzeln anpassen“). Eingabefelder einheitlich und mit 16 px Schrift (kein Hineinzoomen am iPhone mehr).
- **v542:** Erklärtexte auf je eine Zeile gekürzt (Custom-Shiny + Grundgerüst: Karten, Farbrad, Abtrennen, Zieldauer, Clip, Mittippen …). Schutz-Schalter heißt „Augen & Glanzpunkte original lassen“. Ladekreis auf Karten, solange das Vorschaubild entsteht.
- **v543:** Clip: „Zurück auf Anfang“ hält den Clip an und setzt ihn an den Anfang; beim Mittippen „✕ Abbrechen“ (alte Zeiten bleiben) bzw. nach dem letzten Schritt „■ Fertig“; Zurückspulen am iPhone abgesichert.
- **v544:** Ton-Wächter für alle Tools: Ton kommt nach Sperrbildschirm, App-Wechsel oder Ruckler von selbst wieder (beim nächsten Tippen), kein App-Neustart mehr nötig.
- **v545:** Flächen-Erkennung (3D/Artwork): Körper und weiße Teile (Hundemons Knochen/Hörner) wurden über graue Übergangs-Töne zu einer Fläche verkettet – jetzt getrennt.
- **v546:** Regel aus v545 gilt nur noch für 3D (nicht Artwork) – Grundsatz: Regeln nur dort, wo das Problem auftrat; gespeicherte Shorts bleiben immer unverändert.
- **v547:** Anti-Ketten-Regel auch fürs Artwork (Mega-Hundemon: helle Körperstellen landeten bei den Knochen). Pixel-Station heißt auf der Bühne nur noch „Custom · Pixel“.
- **v548:** Karten-Menü ⋯ lässt sich am iPhone antippen (größere Trefferfläche oben rechts, reagiert beim Loslassen statt auf Klick).
- **v549:** Custom-Shiny: „👁 Augen antippen“ – angetippte Augen bleiben exakt original, auch wenn sie in großen Flächen liegen (Artwork + Pixel, 3D noch nicht).
- **v550:** Custom-Shiny: zwei 3D-Modelle (z. B. Sen-Long + Mega) laufen beide weiter statt einzufrieren. Flächen verschoben sich nach Neustart/Kartenwechsel/im Ablauf (Artwork-Merkmale wurden nicht gespeichert) – behoben für neu erkannte Artworks; Shiny-Bild wird bei Ladefehler neu versucht statt still weggelassen.
- **v551:** Custom-Shiny: gespeicherte Shorts als ✓ fertig markieren (grün). „Stelle abtrennen“ am Artwork nimmt den ganzen umrandeten Bereich (Knogga: Kopf, Knochen, Bauch einzeln).
- **v552:** Custom-Shiny 3D: Sen-Longs grüne Mähne/Hals wurden mit dem weißen Körper zu einer Fläche verbunden – jetzt getrennt (Regel nur für 3D).
- **v553:** Custom-Shiny 3D: Alola-Knoggas Stirn-Symbol landete am iPhone in der Schädel-Fläche (blieb beim Einfärben dunkel) – jetzt eigene Fläche (Regel nur für 3D).
- **v554:** Custom-Shiny: Fläche als „◌ Umrandung“ markieren → bekommt keinen Farbkreis (z. B. dicke schwarze Linien).
- **v555:** Custom-Shiny 3D: „✨ Sprenkel glätten“ – einzelne falsch eingefärbte Pixel (Sen-Longs Schnauze/Hals) übernehmen die Fläche ringsum. Neu erkannte 3D-Modelle an, bestehende Shorts per Schalter.
- **v556:** Custom-Shiny: „👁 Augen antippen“ jetzt auch beim 3D-Modell (Augenweiß und Iris je einzeln antippen; bleiben in allen Bildern original).
- **v557:** Custom-Shiny 3D: „🪄 Stelle abtrennen“ geht jetzt auch beim 3D-Modell (Knogga: Knochen, Bauch eigene Flächen), Schalter „✨ Lichtkante glätten“ gegen den hellen Saum am Umriss. Bühne: Stationsname und Farbkreise bleiben aus den YouTube-Shorts-Randbereichen (Buttons rechts, 5 % Rand).
- **v558:** Stationsname hält 8 % Abstand zum Seitenrand (iPhone schmaler als 9:16 → YouTube schneidet evtl. seitlich ab); Hilfe „Shorts-Sicherheitszonen“ zeigt den Rand. Angetippte Augen bekommen bei Custom eigene Farbkreise in Originalfarbe.
- **v559:** Custom-Shiny 3D: abgetrennte Stellen zeigten im Farbfeld immer „< 0,1 %“ – jetzt richtiger Anteil (Knogga: Bauch 24 %, Knochen 5 %).
- **v560:** Custom-Shiny 3D: angetippte Augen bekommen auch beim 3D-Modell Farbkreise (Iris fehlte; ohne Fund im gezählten Bild fehlten alle).
- **v561:** Custom-Shiny 3D: „Stelle abtrennen“ am oberen Ende von Knoggas Knochen nahm nur den Knubbel (2 %) statt des ganzen Knochens (5 %).
- **v562:** Custom-Shiny 3D „Klumpen“ (Nutzer: Kappalores #272 3D nur eine Fläche 98 %): `surfacesF` erkennt bei 3D erst wie bisher (`surfacesK(…,false)`); nur wenn EINE Fläche ≥ 90 % des Pokémon ist, wird neu erkannt mit Zusatzregel in `ok()` (`kl`): beide Gruppen farbig in Normal und Shiny, Farbton normal > 30° auseinander und Shiny-Verschiebung unterschiedlich (> 25°) → nicht zusammen (Hut 130°→175°, Körper 65–92° bleibt; Übergangstöne 116°/104° ketteten). Ohne Schwelle hätte die Regel 13 von 34 geprüften Pokémon verändert → Grundsatz. Mit Schwelle ändern sich nur 272 (Hut/Hände/Füße/Maske vs. Körper), Bisasam #1 (Knolle vom Körper getrennt) und Pikachu #25 (rote Backen eigene Fläche) – alle 31 anderen exakt gleich. Gespeicherte Presets unverändert (erst „Flächen neu erkennen“). Braune Zickzack-Streifen + Ananas-Zapfen blieben in der Körperfläche → seit v563 getrennt. Hinweis Test-Skript: 🪄 auf durchsichtigen Pixel tut still nichts. Test: `test/klumpen3d.py` (Hook `__P`).
- **v563:** 3D-Klumpen Teil 2 (Nutzer: Galar-Arktos #10169 3D eine Fläche 100 %, „am Ende ein großer gelber Kreis“). Zwei weitere Regeln, ebenfalls NUR im `kl`-Modus (eine Fläche ≥ 90 %): a) Verhältnis Shiny-Helligkeit ÷ Normal-Helligkeit (lichtunabhängig) unterscheidet sich um > Faktor 1,6 → getrennt (schwarzer Hals/Beine → Shiny weiß); b) beide getönt (Normal + Shiny), Farbton normal > 20°, Helligkeit > 0,1 UND Shiny-Farbton > 10° auseinander → getrennt (dunkellila Schweif/Kamm ↔ helllila Federn; Kappalores braune Streifen + Ananas-Zapfen ↔ Fell). Ohne die Shiny-Bedingung spaltete Bisasams Körperschatten ab (Normal-Farbton driftet 170°→190°, Shiny bleibt 134–140°). Ergebnis: Galar-Arktos 3 Flächen (Federn, Hals/Beine/Gesicht, Schweif+Kamm), Kappalores 5 (Streifen+Zapfen jetzt eigene Fläche), Pikachu +1 kleine; alle anderen 31 geprüften unverändert, Bisasam wie v562. Test: `test/klumpen3d.py`.
- **v564:** Custom-Shiny: gespeicherte Shorts als „🎬 gedreht“ markieren → wandern ins aufklappbare Archiv (Presets bleiben, ↩ holt zurück). „Neue Station“: „＋ Anderes Pokémon …“ – beliebiges Pokémon oder Form als Station im Short (z. B. Bisaflor im Bisasam-Short, Necrozma-Fusion bei Solgaleo).
- **v565:** Custom-Shiny 3D Gorgasonn #864 (Nutzer-Video: rosa Augen am iPhone in der blass-lila Fläche, erst nach „Stufen einzeln“ eigene 2 %; dazu Schale/Sockel und Äste fleckig vermischt). Neu: `STRICT3` (Menge von Pokémon-Nummern) → `surfacesF(G,soft,id)` gibt `kx` an `surfacesK` weiter; nur dann zwei Regeln in `ok()`: a) kräftig getönt (C > 0,06) ↔ blass getönt (0,012 < C < 0,045) mit Farbton normal > 25° → getrennt (Augen C 0,097/−11° ↔ Lila 0,02–0,04/−46…−52°, im Container knapp unter, am iPhone über der 38°-Grenze); b) in Normal und Shiny farblos, Verhältnis Shiny÷Normal-Helligkeit > 0,2 auseinander → getrennt (Schale 0,52–0,66 ↔ Äste 0,85–1,0; Ast-Gruppe 0,85 hing an der Schale, Toleranz in `same` 0,42). **Für alle 3D-Modelle hätten die Regeln 22 von 49 geprüften verändert → nur per Nummer** (Grundsatz). Gorgasonn jetzt bei 10 Startwerten stabil: Schale+Sockel ~60 %, Äste+Körper ~44 %, Augen ~2,4 % (manchmal 1–2 kleine Reste extra). Alle anderen 48 unverändert. Bestehendes Preset: „Flächen neu erkennen“. Test: `test/klumpen3d.py`. **Weitere Pokémon mit ähnlichem Problem: Nummer in `STRICT3` eintragen und vorher/nachher prüfen.**

- **v566:** Sprite-Zeitreise: 📚 Generationen-Modus für die Pixelwolke – ein Tipp deckt eine ganze Generation auf, die Wolke teilt sich auf alle Stationen und Formen, Münzen drehen sich heraus; kompaktere Anordnung fürs Hochformat.

- **v567:** Generationen-Modus: Finale zeigt die neueste Station der letzten Generation (Champions), nicht die Hauptedition (Karmesin) – `TR.carrier` = Station mit höchstem `tl` der Generation (Formen ausgenommen). Test `zrgen1.py` prüft das Finale.

- **v568:** Heller Hintergrund: „Hell bewegt/still“ in allen HBW-Tools (Custom-Shiny, Zeitreise, Quiz, Werkstatt) und „Hell-Loop“ in den Ringen – fast weiß mit dunkleren Logos.

- **v569:** Custom-Shiny auf hellem Hintergrund: Stationsringe, Stiele der Farbkreise und Verbindungslinien dunkler (Original grau, Shiny goldgelb, Custom lila).

- **v570:** Custom-Shiny: Varianten-Buchstabe (A/B …) im Stationsnamen auf der Bühne nur noch, wenn im Short eine weitere eingeschaltete Custom-Station desselben Pokémon mit derselben Quelle und anderer Variante steckt (`varDup` in `cs.js`, wirkt in `stName(o,1)`/`stStage`; Karten und Menü ⋯ zeigen den Buchstaben weiter). Nutzer: Solgaleo „Custom · 3D A“ ohne zweites 3D. Test: `test/stv1.py` (Hook nur in `out.html`, siehe Testkopf).

- **v571:** Custom-Shiny: drei Effekte unter Short → „Effekte“, alle Standard aus (`S.fxW/fxH/fxP`, fehlt der Schlüssel = aus → bestehende Shorts unverändert; Idee 3/5/8 aus der Vorschlagsliste). ◐ **Vorher/Nachher-Wischer** (nur Custom-Stationen): nach dem Landen zieht eine weiße Linie mit Griff durch den Kreis, links Original derselben Quelle (`n.ro` aus `jNodes`, Slot `WSL` übernimmt `fi/t` → Pixel-Animation synchron), 650 ms hin, 320 ms halten, 560 ms zurück (`fxWipe`/`fxWipeDraw`); `estimate` +1,53 s je Custom-Station. 🌈 **Holo-Glanz**: Regenbogen-Streifen gleitet diagonal über das Pokémon (`fxHolo`/`fxHoloDraw`, Offscreen `HO`, `source-in` + `screen`), nach dem Landen jeder Custom-Station und gestaffelt im Überblick. 💥 **Kamera-Ruck** (`punch`, `J.pk`): 380 ms kurzer Zoom + Wackeln bei jeder Landung (schwächer bei Original). Test: `test/fx1.py [liquid|cloud] [light]`.

- **v572:** Wischer nicht mehr global, sondern **je Station** (Nutzer: „würde ich selten allgemein anhaben“): Karten-Menü ⋯ „◐ Vorher/Nachher“ (nur Custom-Karten) → `o.wp=1` im Stationseintrag (`stlSave` speichert die Liste dann pro Pokémon), Karte zeigt ◐ (`.wpm`). Globaler Schalter `S.fxW` entfernt (wird beim Start gelöscht). Unter Short → Effekte nur noch das **Aussehen** (`S.fxWs`): 🌈 Regenbogen-Kante (Standard; Regenbogen-Linie mit Schein und funkelnden ✦-Sternen), 💧 Flüssig (Kante wellt sich lila, Tropfen lösen sich ab – passt zu Liquid), │ Linie mit Griff (alt, Nutzer mochte die Pfeile nicht). Test: `test/fx1.py [liquid|cloud] [light] [rb|liq|line]` (Artwork per Speicher, 3D per Menü ⋯).

- **v573:** Pokémon-Auslese: Magenta-Intro und Voiceover-Datei raus, stattdessen Kamera-Clip (Silhouetten über dem Clip, Schnurrbart-Übergang, Ton läuft weiter), Mittippen + Abspielen synchron zur Clip-Zeit; Countdown 3·2·1 einzeln mittippbar (Zahlen folgen deinem Zählen).

## 6. Entscheidungen und Gründe

**Erkennung**
- **Erkennen über Merkmale statt reiner Farbe.** Licht und Schatten auf derselben Fläche dürfen nicht getrennt werden, echte Teile wie die Flamme und der Bauch schon. Der Shiny-Abgleich liefert dafür die Information.
- **Bis zu 16 Gruppen.** Grund ist die Grenze im 3D-Shader. Die Zahl der Flächen ist trotzdem frei. Der Nutzer fragte ausdrücklich, warum es überhaupt eine feste Grenze gibt.

**Quellen**
- **Jede Quelle eigenständig.** Der Nutzer bearbeitet hauptsächlich das Artwork. Übernommene Farben führten zu Fehlern in anderen Quellen, und im Short sollen die Customs ruhig unterschiedlich aussehen.
- **3D immer das neueste Modell in voller Auflösung.** Die Frames werden erst beim Abspielen entschlüsselt, damit der Speicher reicht. Live-Einfärben per WebGL verhindert ein unscharfes oder ruckeliges Bild.

**Pixel-Sprite**
- **Problem:** Das animierte Pixel-Sprite lässt sich oft schwer sauber einfärben. Der Zeichner nutzt dieselbe Palettenfarbe für verschiedene Teile, bei Glurak etwa für Flamme und Bauch. Weil das Shiny nur die Palette tauscht, gibt es keine Information, um die Teile zu trennen.
- **Lösung:** Deshalb gibt es „Stelle abtrennen“ und das Ausweichen auf Standbilder. Auf einem Standbild bleibt ein Schnitt einfach dort, wo man ihn setzt.

**Übergänge und Bedienung**
- **Liquid:**
  - Das Bild verflüssigt sich an Ort und Stelle und fließt direkt in den nächsten Kreis.
  - Kein Kriechen, keine „Raupe“, keine Pfütze: Das hat der Nutzer ausdrücklich abgelehnt.
  - Die Pixelwolke bleibt als Alternative.
- **Custom-Shiny ist raus aus der Werkstatt** und hat eine eigene View mit Icon: Pokéball mit fließender Farbe, Pinsel und Funkeln.

**Technik**
- **Safari-Eigenheiten:**
  - Frames liegen als eigene Canvases vor, sonst zeigt Safari beim Umweg über eine gemeinsame Hilfsfläche alte Bilder.
  - Die Canvases der Stationen werden wiederverwendet, um den Canvas-Speicher von iOS zu schonen.
  - `getImageData` nicht nochmal „ent-multiplizieren“, das verursachte weiße Flecken im Liquid.

## 7. Offen / Ideen / Baustellen

**Custom-Shiny**
- Der neue Ton (v502) ist noch nicht vom Nutzer gehört. Rückmeldung abwarten und Klänge oder Musik nachschärfen.
- Feedback zu v499–v501 abwarten: Ausweichen, Lugia-Fix, Kreisgröße.
- Pixel-Animationen bleiben je nach Pokémon schwierig. Die Verfolgung einer abgetrennten Stelle über Frames mit Verformung ist noch nicht perfekt.
- Gespeicherte Flächen aus älteren Versionen werden nicht automatisch neu erkannt. Möglicher Ausbau: Migration oder ein Hinweis im Tool.
- „Flächen neu erkennen“ beim Artwork: Der Nutzer meldete, es passiere nichts. In Tests funktionierte es. Falls es wieder auftaucht, ein deutliches Feedback nach dem Neu-Erkennen einbauen.

**Weitere Tools**
- Werkstatt-Tools sind noch nicht fertig: Pokémon in Zahlen, Größenvergleich. Größenvergleich mit Waage, auf der ein Pokémon gegen viele leichte Pokémon steht.
- Die Tool-Idee „Nahrungskette“ ist noch nicht gebaut. Die Stammbaum-Idee ist verworfen, weil sie am Ende doch ein Themen-Team ist.
- Ringe-Tool:
  - Voiceover-synchroner Ablauf: Zeiten mitklopfen, einzeln verschieben, als Preset abspielen.
  - Zoom auf ein Pokémon mit Steckbrief-Übergang.
  - Schärfere Aufnahme beim Vergrößern.
- Region-Tool: Routen Schritt für Schritt, als nächste Region Island.

**Kanal-Ideen (keine Tools)**
- Solo-Variante des PokeQuiz „Kannst du dieses Team bauen?“.
- Format „Familien-Duell“: raten, was Leuten zuerst zu einem Pokémon einfällt. Dafür fehlen bisher die Daten.
- Ein neues Long-Format parallel zu den Themen-Teams wird gesucht.

## 8. Bekannte Schwachstellen (Analyse in Claude Code, 11.12.2026)

- ~~Sicherung unvollständig~~ → **behoben in v503.** Die Sicherung (Format `version:2`) enthält jetzt auch die IndexedDB-Daten (`idb`: Voiceovers und Bilder als Data-URL). Die Liste `BK_DBS` in `index413.html` muss zu den Datenbanken der Tools passen (`pring-vo` v2: `vo`, `img`; `auslese-vo` v1: `vo`). **Kommt eine neue IndexedDB dazu, dort eintragen.** Die Sicherung wird schon beim Öffnen des Fensters vorbereitet, weil iOS das Teilen-Menü nur direkt nach einem Tipp öffnet. Alte Sicherungen (`version:1`) lassen sich weiter importieren.
- ~~Kein `navigator.storage.persist()`~~ → **seit v506** wird beim Start dauerhafter Speicher angefragt (`bkAskPersist` in `index413.html`); das Sicherungs-Fenster zeigt, ob iOS zugestimmt hat. Die Home-Bildschirm-App hat einen eigenen Speicher, getrennt von Safari.
- **Archiv-Passwort steht im Klartext im Code** (öffentlich lesbar, falls das Repo öffentlich ist).
- **Pokémon-Region** steckt als Base64-kodierte eigene HTML-Seite in `index413.html` (`REGION_SRC`) und läuft in einem iframe. Grund: globale Namen, eigenes CSS für `html/body` und Klassen-Kollisionen (`app`, `bar`, `grp`, `hint`, `pri`, `wide`). Im Code werden 34 Funktionen nachträglich überschrieben (z. B. `presNext` 6×). Ein Umbau zum normalen Tool ist möglich (IDs mit Vorsilbe, CSS unter `#regionView`, Code kapseln, `body.rec/presenting` auf die View verlegen, An-/Abmelde-Signal).
- **Doppelungen:** Das Laden der deutschen Namen ist 4× fast gleich implementiert. Mehrere Bilder liegen mehrfach als Base64 in der Datei (ca. 370 KB).
- Viele leere `catch(e){}` verschlucken Fehler.
