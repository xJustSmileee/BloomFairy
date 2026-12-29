# Farmspiel im gemalten Märchenstil

Der vollständige Auftrag mit allen Regeln steht in `files/NEUSTART_PROMPT.md`. Zuerst lesen.

## Zusammenarbeit
- Deutsch, kurz, ohne Fachbegriffe. Eine Aufgabe auf einmal, höchstens ein Bild-Prompt pro Antwort.
- Nach jedem Schritt auf Freigabe warten. Nichts veröffentlichen ohne Erlaubnis.
- Das alte Projekt `xJustSmileee/fairy-bloom` nur lesen, nie ändern.

## Zwei Arbeitsorte (seit 2026-12-28)
- Alles liegt im privaten Repo `xJustSmileee/BloomFairy`. Repo bleibt privat, nichts wird veröffentlicht.
- **Cloud-Sitzung:** baut Features nach `BAUPLAN.md`, ohne auf Freigabe zu warten, bis der Nutzer „Stop“ sagt. Neue Grafiken dort nur als Platzhalter.
- **PC:** hier entstehen die gemalten Grafiken (Blender, ChatGPT im Browser). Vorher den neuesten Stand aus dem Repo holen.
- Befehle mit `r.sh`, Blender und Windows-Pfaden gelten nur am PC. In der Cloud: `cd spiel && npm ci && npm test && npm run build`.

## Regeln für Gebäude (vom Nutzer, gehen dem Auftrag vor)
- KEIN Sockel, keine Bodenplatte. Gebäude stehen direkt in der Wiese, der Übergang muss perfekt sein.
- Sehr viele kleine, liebevolle Details, die etwas erzählen. Besondere, eigene Formen.
- Vorbild anderer Farmspiele: Wände direkt im Gras, weicher Schatten, einzelne Steine mit Gras dazwischen, Kleinzeug an der Kante.
- ChatGPT bedient Claude selbst im eingebauten Browser. Der Nutzer bestätigt nur das Speichern-Fenster. Er wünscht sich, dass Claude das selbst klickt; das geht nicht (Fenster gehört zur Claude-App, Zugriff ist gesperrt, nicht erneut versuchen). Ausweg nur mit seiner Zustimmung: ChatGPT in seinem Chrome über die Claude-Erweiterung.

## Alle Grafiken neu (vom Nutzer am 2026-12-28 festgelegt, geht dem Auftrag vor)
- KEINE Grafik aus fairy-bloom oder dem Ordner Dokumente/FairyBloom ins neue Spiel übernehmen: keine Wiese, Bäume, Tiere, Symbole, Menürahmen.
- `files/stilvorlage.png` dient nur als Vorbild für den Malstil beim Malenlassen.
- Fehlendes bekommt einen selbst gebauten 3D-Platzhalter und einen Eintrag mit fertigem Prompt in der Grafikliste.

## Stand
- Schritt 1 (Grafiktest): erste Mühle mit Sockel (`grafik/muehle/`) abgelehnt.
- Zauberbaum-Mühle: Design vom Nutzer angenommen. Gültiges Bild `grafik/muehle2/muehle2_gemalt_v2.png`, eingepasst `muehle2_eingepasst.png`, Ansicht `wiese/auf_wiese.png`.
- Winkel in v2 mit `grafik/winkel_muehle2.py` korrigiert: Tür 26,6 und Vordach 26,5 Grad (Soll 26,6). Kleine Winkelfehler so am Bild beheben statt neu malen lassen, dann bleiben die Details.
- Brioche-Bäckerei fertig: `grafik/baeckerei/baeckerei_gemalt_v2.png`, eingepasst `baeckerei_eingepasst.png` (Größe 0.80, Mitte 560/835), neue Winkelprüfung bestanden. Beide zusammen: `grafik/muehle_und_baeckerei.png`. Vom Nutzer freigegeben.
- Eichel-Lagerhaus fertig und im Spiel: `grafik/lagerhaus/lagerhaus_gemalt_v2.png` (Größe 0.77, Mitte 512/820), Winkelprüfung bestanden. Alle drei: `grafik/drei_gebaeude.png`. Der Nutzer ging danach mit der Auftragstafel weiter.
- Pilzhut-Auftragstafel fertig und im Spiel: `grafik/tafel/tafel_gemalt_v2.png` (Größe 0.42, Mitte 512/838), Winkelprüfung bestanden. Alle vier: `grafik/vier_gebaeude.png`. Der Nutzer ging danach mit dem Gehege weiter.
- Eierhaus-Hühnergehege (3 x 3) fertig und im Spiel: `grafik/gehege/gehege_gemalt_v2.png` (Größe 0.92, Mitte 640/859), Winkelprüfung ohne Korrektur bestanden. Ein Bild für alles; `grafik/gehege_teile.py` (erst `fuss`, dann `wiese.py`, dann `teilen`) trennt den vorderen Zaun ab und malt den Hofboden mit Stroh. Laufbereich der Hühner frei halten: x -.95 bis .95, y -1.05 bis -.2. Freigabe steht aus. Weiter mit `spiel/GRAFIKLISTE.md` von oben (Huhn).
- Kleine Dinge (1 Feld): Rohmodell doppelt so groß bauen, damit Platz für Details ist, und mit eigener `<name>_spiel.json` einpassen (1 Feld, `fuss_ab`, `fuss_hoch`).
- ChatGPT malte die ganze Giebelseite zu flach (19 statt 26,6 Grad). Lösung: in `kanten.json` eine Korrektur über die volle Bildhöhe (y -2001 bis 3001, starr 3000), dann wandert alles am Boden richtig mit.
- Schritt 2 (spielbarer Kern) läuft in `spiel/` (Teil des Repos BloomFairy). Freigabe des Nutzers steht aus. Danach Schritt 3: Level, Shop, Verschieben, Land.
- Alle 18 Pakete aus `BAUPLAN.md` samt Schlussprüfung sind in der Cloud gebaut (2026-12-29), Freigabe steht aus. Neue Bilder daraus sind Platzhalter, Prompts in `spiel/GRAFIKLISTE.md`, gebaut mit `grafik/platzhalter2.py`.

## Spiel (`spiel/`)
- Node.js liegt in `C:/Program Files/nodejs` (in Git Bash erst in den PATH nehmen). Starten: Vorschau `farm` aus `.claude/launch.json`, Port 5199. Prüfen: `npm test`, `npm run typen`, `npm run build`.
- Beim Entwickeln: `?probe` = eigener Test-Spielstand (immer benutzen, damit der Stand des Nutzers heil bleibt), `?zeit=6` = schnellere Zeit, `?schaerfe=2.5` = Handyschärfe. Im Browser hilft `window.farm`.
- `src/regeln/daten.ts`: alle Zahlen. `src/regeln/daten/` und `src/regeln/teile/`: Listen und Regeln je Thema. `src/regeln/kern.ts`: `tu(stand, aktion, jetzt)`, reine Regeln ohne Anzeige, später vom Server nachprüfbar. `src/regeln/reihenfolge.ts`: Zeichenreihenfolge nach Grundfläche. `src/welt/karte.ts`: wo was steht. `src/ui/ui.ts`: Menüs.
- Spielstand hat eine Versionsnummer (`VERSION`). Bei Änderungen am Aufbau umwandeln, nie wegwerfen.
- Grafiken: `grafik/platzhalter.py` baut Platzhalter, `grafik/fuers_spiel.py spiel` wandelt alles um (Kennung bleibt gleich), `grafik/grafikliste.py` schreibt `spiel/GRAFIKLISTE.md` mit den Prompts.
- Bilder zum Spiegeln mit negativem Maßstab umdrehen, nicht mit `flipX` (sonst springen sie neben ihren Anker).

## Ablauf ohne Sockel
1. Rohmodell: `grafik/muehle2.py` (schreibt auch den Fußabdruck).
2. Malen lassen: in ChatGPT Rohmodell, ein fertiges Gebäude (Mühle v2) und `stilvorlage.png` hochladen. Im Prompt die Winkel von Tür und Öffnungen in Grad nennen.
3. `grafik/winkel.py` mit einer `kanten.json` je Gebäude: misst gerade Kanten (Soll 26,6 Grad, erlaubt 2 Grad) und korrigiert sie. Kantenpunkte vorher am vergrößerten Bild ablesen, Ergebnis immer auch ansehen.
4. `grafik/einpassen.py`: gleichmäßig verkleinern. ChatGPT malt oft größer als das Rohmodell. Größe so wählen, dass Türen und Säcke zu den anderen Gebäuden passen.
5. `grafik/wiese.py` erzeugt `boden.png` (unter dem Gebäude) und `gras.png` (davor). `grafik/szene.py` stellt mehrere Gebäude aufs gemeinsame Raster.
- `pruefen.py` gilt nur für Gebäude mit Sockel und wird nicht mehr benutzt.

## Rohmodelle
- Läuft im installierten Blender 5.3 statt mit `pip install bpy`:
  `blender --background --factory-startup --python grafik/start.py -- <skript.py> [argumente]`
- `pruefen.py` läuft auf demselben Weg.
- Pillow liegt außerhalb von Blender; die Umgebungsvariable `BLENDERLIB` zeigt auf den Ordner
  (`pip install --no-deps --target <ordner> pillow` mit dem Python von Blender).
- `grafik/formen.py`: weiche Zusatzformen. `grafik/vergleich.py`: Ansicht in Spielgröße.
- Mühle: Bild 1024 x 1024, 2 x 2 Felder, Anker (512, 790).

## Offen
- Drehende Mühlenflügel brauchen später ein eigenes Bild, getrennt vom Gebäude.
