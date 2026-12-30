# Farmspiel im gemalten Märchenstil

Der vollständige Auftrag mit allen Regeln steht in `files/NEUSTART_PROMPT.md`. Zuerst lesen.

## Zusammenarbeit
- Deutsch, kurz, ohne Fachbegriffe. Eine Aufgabe auf einmal, höchstens ein Bild-Prompt pro Antwort.
- Bei ALLEM zuerst ansehen, wie andere Spiele es machen (Nutzer, 2026-12-29). Nicht alles umsetzen, was er sagt: Spricht die Recherche dagegen, ihm das mit den Gründen sagen.
- Nach jedem Schritt auf Freigabe warten. Nichts veröffentlichen ohne Erlaubnis.
- Das alte Projekt `xJustSmileee/fairy-bloom` nur lesen, nie ändern.

## Zwei Arbeitsorte (seit 2026-12-28)
- Alles liegt im Repo `xJustSmileee/BloomFairy`. Seit 2026-12-29 auf Wunsch des Nutzers öffentlich, damit der Testlink geht. Sonst nichts ohne Erlaubnis veröffentlichen.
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
- PC arbeitet auf dem Zweig `grafik`, er baut auf dem Cloud-Stand `claude/peaceful-tesla-ptkpce` auf. `main` ist noch der alte Stand, zusammenführen nur mit Erlaubnis.
- Schritt 1 (Grafiktest): erste Mühle mit Sockel (`grafik/muehle/`) abgelehnt.
- Zauberbaum-Mühle: Design vom Nutzer angenommen. Gültiges Bild `grafik/muehle2/muehle2_gemalt_v2.png`, eingepasst `muehle2_eingepasst.png`, Ansicht `wiese/auf_wiese.png`.
- Winkel in v2 mit `grafik/winkel_muehle2.py` korrigiert: Tür 26,6 und Vordach 26,5 Grad (Soll 26,6). Kleine Winkelfehler so am Bild beheben statt neu malen lassen, dann bleiben die Details.
- Brioche-Bäckerei fertig: `grafik/baeckerei/baeckerei_gemalt_v2.png`, eingepasst `baeckerei_eingepasst.png` (Größe 0.80, Mitte 560/835), neue Winkelprüfung bestanden. Beide zusammen: `grafik/muehle_und_baeckerei.png`. Vom Nutzer freigegeben.
- Eichel-Lagerhaus fertig und im Spiel: `grafik/lagerhaus/lagerhaus_gemalt_v2.png` (Größe 0.77, Mitte 512/820), Winkelprüfung bestanden. Alle drei: `grafik/drei_gebaeude.png`. Der Nutzer ging danach mit der Auftragstafel weiter.
- Pilzhut-Auftragstafel fertig und im Spiel: `grafik/tafel/tafel_gemalt_v2.png` (Größe 0.42, Mitte 512/838), Winkelprüfung bestanden. Alle vier: `grafik/vier_gebaeude.png`. Der Nutzer ging danach mit dem Gehege weiter.
- Eierhaus-Hühnergehege (3 x 3) fertig und im Spiel: `grafik/gehege/gehege_gemalt_v2.png` (Größe 0.92, Mitte 640/859), Winkelprüfung ohne Korrektur bestanden. Ein Bild für alles; `grafik/gehege_teile.py` (erst `fuss`, dann `wiese.py`, dann `teilen`) trennt den vorderen Zaun ab und malt den Hofboden mit Stroh. Laufbereich der Hühner frei halten: x -.95 bis .95, y -1.05 bis -.2. Der Nutzer ging danach mit den Hühnern weiter.
- Drei Hühner (weiß mit Gänseblümchen, karamell mit Halstuch, lavendelgrau mit Strohhut), je Laufen, Picken, Schlafen, im Spiel: `grafik/huhn/huhn_gemalt.png` mit `huhn.json`, eingebaut mit `grafik/figuren.py`. Der Nutzer ging danach mit dem Weizen weiter.
- Weizen in vier Stufen samt Symbol im Spiel: `grafik/weizen/weizen_gemalt.png` mit `weizen.json`. Der Nutzer ging danach mit den Möhren weiter.
- Möhren in vier Stufen im Spiel: `grafik/karotte/karotte_gemalt.png` mit `karotte.json`. Der Nutzer ging danach mit der Ackererde weiter. Das Möhren-Symbol ist noch Platzhalter (kommt mit dem Bogen „Waren“).
- Ackererde im Spiel: `grafik/feld/feld_gemalt.png`, zerlegt mit `grafik/acker.py` in 5 Feldsorten (`feld` bis `feld_5`, die letzte selten mit Regenwurm), je 4 Furchen, überlappen leicht und schließen nahtlos an. `feld_rand_vorn` und `feld_rand_hinten` sind Grasränder, die das Spiel nur an Seiten ohne Nachbarfeld zeigt. Furchenkämme liegen bei y = ±.12 und ±.36 (2 Reihen: `versatz` .12 in der Einstellung für `beete.py`). Freigabe steht aus. Weiter mit `spiel/GRAFIKLISTE.md` von oben (Waren und Münze).
- **Erste ZIP eingebaut (2026-12-29):** Bild 1 bis 38 (alle Symbole, Menüteile, Wiese, Bäume, Büsche, Steine, 17 Feldpflanzen, Mondkühe, Schweine, Schafe, Ziegen) sind im Spiel. Auf Wunsch des Nutzers geht das Malen weiter, sobald ChatGPT wieder Kontingent hat, bis er „Stopp“ sagt. Offene Aufträge in `grafik/AUFTRAEGE_OFFEN.md`, Anordnung der Bögen in `grafik/BOEGEN.md`. ChatGPT-Kontingent kann leer sein, dann warten, nie Upgrade oder Credits kaufen.
- **Zweite ZIP eingebaut (2026-12-29, Freigabe steht aus):** Bild 39 bis 69 sind im Spiel: Raupen, Haustiere, alle Leute, Obst, Deko, Teich, Schiff, Steg, Angelhütte, Karren, 5 Gehege, 2 Baustellen, Kornspeicher, Futterküche, Molkerei, Zuckermühle, Grill. Originale in `grafik/deko`, `obst`, `leute`, `haustiere`, `tier_raupe`, `gehege_neu`, `gebaeude`.
- **Dritte ZIP eingebaut (2026-12-30, Freigabe steht aus):** Bild 70 bis 104, damit ist ALLES gemalt. 14 Werkstätten und Orte, Brunnen, Pavillon, Dorfdinge, Fundstücke, Tränke, Zeigehand (`ui/bilder/hand.webp`, Fingerspitze bei 39 % Breite). `grafik/ufer.py` macht aus `grafik/ufer/rand.png` und `see.png` Fluss, Straße (je zwei Stücke im Wechsel) und See, dazu die Büschel `busch_fruehling/sommer/herbst/winter`, die `jahresschmuck` in `karte.ts` je nach Monat an Straße, Fluss und See streut.
- **Alles muss glaubwürdig stehen (Nutzer, 2026-12-30, Freigabe steht aus):** Bei jedem Einbau prüfen: Worauf steht jedes Bein, wie kommt man hin, was liegt davor und dahinter? Vor dem Ausliefern Bilder aus dem Spiel ChatGPT zeigen und erst weitergeben, wenn es „READY“ sagt (Wunsch des Nutzers). Was zusammengehört (See, Hütte, Steg), als EIN Bild malen lassen (`grafik/ufer/angelsee.png`), nie aus Einzelteilen zusammensetzen. `grafik/ufer.py` baut See, Fluss, Straße, dazu Wege (`pfad`), Ladeplatz, Schiffssteg `anleger` (Pfähle im Fluss) und `planke`.
- **Bewegtes Wasser, Uferpflanzen, Wiesenkraut (2026-12-30, Freigabe steht aus):** `welt/wasser.ts` malt den fließenden Fluss (unter den Ufern `fluss`, die in der Mitte ein Loch haben) und bewegt im See nur das Wasser (`see_maske`). Bögen: `grafik/ufer/bueschel.png` (16 Kräuter), `uferpflanzen.png` (8), `wasser.png` (nahtlos). Reihenfolge: `grafik/pflanzen.py`, dann `grafik/ufer.py`; `wiese_kacheln.py` nimmt Blumen und Klee aus dem Wiesenbild, sonst werden sie beim Überblenden durchsichtig. Verteilt wird in `karte.ts` (`wiesenkraut`, `uferpflanzen`), die genaue Uferlinie steht in `src/ufer.json`. Was im Wasser steht, endet frei (kein Grasfuß) und hat ein zweites Bild `<name>_s` mit Ringen und Spiegelbild.
- **Fehlende Bilder (2026-12-30):** Kommt ein Bild bei schlechtem Netz nicht an, holt das Spiel es von selbst noch einmal (`holen` in `welt/grafik.ts`, Menübilder und fliegende Waren in `ui/vorrat.ts`). Alle Warenbilder werden nach dem Start im Hintergrund bereitgelegt. Die Vorschau `farm` laufen lassen, solange der Nutzer dort spielt, sonst fehlen ihm Bilder.
- **Fertiges und Wünsche (2026-12-30, Freigabe steht aus):** Eine Klasse `Blase` in `welt/figur.ts` für alles. Golden mit Haken (`fertig: true`) = abholen, Zahl = Menge ab 2; weiß = Wunsch oder Hinweis. Fertige Ware liegt nie mehr am Boden, dort sah sie aus wie Deko und verschwand hinter Nachbarhäusern. Größe in Bildschirmpunkten (64 bis 94), liegt vor allen Gebäuden, rutscht ins Bild, wenn das Dach nicht zu sehen ist. Kein Dauerhüpfen, kein Dauerleuchten. Bilder: `grafik/blasen.py` aus `grafik/blasen/blasen_gemalt.png`.
- **Wiesenkraut weicht Gebautem:** `imWeg` in `karte.ts`, Tests in `tests/kraut.test.ts`.
- **Kleine Wunder und Wunderbuch (2026-12-30, Freigabe steht aus):** Erster Schritt aus `IDEEN_LANGZEIT.md`, sechs Wunder. Bedingungen und Texte in `src/regeln/daten/wunder.ts` (eine Liste), Regel in `teile/wunder.ts` (`lage` sagt, was fehlt), Szenen in `welt/wunder.ts` (`SZENEN`), Buch in `ui/fenster/wunder.ts`, Bilder mit `grafik/wunder.py` aus `grafik/wunder/`. Neues Wunder = Eintrag, Szene, Bild `wunder_<id>`. Beim ersten Mal erscheint ein Zettel, Antippen fährt hin; danach wiederholen sie sich still. Kein Lohn, nichts verpasst man. Die Nacht lässt sich im Buch herbeirufen (`leben.zurZeit`), weil ein Farmtag bei jedem Start morgens beginnt. Spielstand Version 11. Figuren vor bunten Häusern brauchen einen weichen hellen Schimmer (`rand`).
- **Aufgeräumt und bequemer (2026-12-30, Freigabe steht aus):** Schritt 2 aus `IDEEN_LANGZEIT.md`. Spielstand Version 12.
  - Tagesgeschenk und Glücksrad sind eins: sechs Geschenke, das siebte (`radTag`) ist das Rad. In der Summe so viel wie vorher (Test in `freude.test.ts`).
  - Rote Zahl am Knopf „Geschenke“ nur fürs Tagesgeschenk, Aufgaben und Erfolge melden sich mit goldenem Punkt (Klasse `leise`).
  - Lieblingswaren (`stand.schutz`): im Lager antippen, Herz. Alles, was die Farm verlässt, läuft in den Regeln über `k.hergeben` und in den Fenstern über `ui.hergeben`. Beim ersten Tippen sagt der Knopf „Trotzdem“ (`ui.fragt`), erst das zweite gibt her. Für Rezepte bleiben sie frei.
  - „Noch einmal“ (`nochmal`, `ding.vorhin`): nach dem Einsammeln auf der Farm und in der Werkstatt, so viel wie Zutaten und Plätze reichen.
- **Lindenwinkel zum Hinfahren, Teil 1 (2026-12-30, Freigabe steht aus):** Plan in `DORFPLAN.md`, der Nutzer spielt jetzt und entscheidet, ob es weitergeht. Neue Ideen immer daran messen: nah am klassischen Farmspiel bleiben (Zauberpflanzen waren ihm zu weit weg von Hay Day). Spielstand Version 13.
  - Zahlen und Texte `src/regeln/daten/ort.ts`, Regeln `teile/ort.ts`, Tests `ort.test.ts`; `tempo.test.ts` bewacht: Besuch unter 4 Minuten, 8 bis 35 % der Münzen, Lager wird nicht leer. Wünsche aus dem Lager verlangen nie mehr, als dort liegt.
  - Anzeige: `welt/buehne.ts` ist die gemeinsame Grundlage von Farm und Dorf, `welt/dorf.ts` das Dorf, `welt/dorfkarte.ts` wo was steht, `welt/reise.ts` die Fahrt (Farm schläft, Dorfbilder werden danach freigegeben). In `ui.ts` ist `ui.dorf` das Dorf oder null und `ui.buehne` das, was gerade zu sehen ist. Fenster: `gast.ts`, `gaestebuch.ts`, `kutsche.ts`.
  - Bilder sind Platzhalter aus `grafik/platzhalter4.py`, Malaufträge 143 bis 149 in `spiel/GRAFIKLISTE.md`.
  - Zum Ausprobieren: `?dorf` hinter der Adresse öffnet eine getrennte Probefarm auf Level 34 (`src/probefarm.json`, vom Testspieler gebaut), geht auch online. Der eigene Spielstand bleibt unberührt.
- **Ideen für langen Spielspaß (2026-12-30, Schritt 1 und 2 gebaut, Rest noch nicht beschlossen):** `IDEEN_LANGZEIT.md`. Gemessen: Ab Level 37 (gemütlich nach 30 Tagen) kommt nichts Neues mehr.
- Der Browser im Hintergrund hält Bewegungen an, dann wirkt das Spiel beim Testen langsam. Das ist kein Fehler im Spiel.
- Einbau über 3D-Vorlagen: `grafik/vorlage_ein.py <json>` (Bögen und einzelne Gebäude, `boden: true` macht Erde und Gras, `scher` richtet eine zu flache linke Hausseite), `grafik/gehege_ein.py <json>` (Gehege in hinten/vorn/Boden/Gras teilen). Beide dürfen parallel laufen, danach einmal `grafik/vorlage_ein.py sammeln`. Mit `pruefen` nur Kontrollbild. Dauert Sekunden statt Minuten.
- Bildnamen für Haltungen: Leute `_geht`, `_h`, `_h_geht`, Haustiere `_sitzt`, `_schlaeft`, dazu `korb_<tier>`. Das Spiel erkennt sie von selbst.
- ZIP holen: in einem NEUEN Instant-Chat um alle heutigen Bilder aus der Bildersammlung („image library“) bitten, neueste zuerst, nummeriert. Das geht auch bei leerem Kontingent. Reihenfolge ist genau rückwärts zur Malreihenfolge. Der Nutzer klickt einmal auf Speichern.
- Menüs: Teile in `grafik/menue/`, geschnitten mit `grafik/menueteile.py` nach `spiel/src/ui/bilder/`, Aussehen in `spiel/src/ui/rahmen.css` (Größen und Anordnung bleiben in `stil.css`). Kein `filter` auf gedrehten Zetteln, sonst verschwinden dort Texte. Rahmenregeln mit `#ui` davor schreiben, sonst löscht ein späteres `border` das Bild.
- Wiese: `grafik/wiese_kacheln.py` macht sie nahtlos und gleicht die Farbe an `wiese_neu/farbe.webp` an. Viele Einbauten auf einmal: `grafik/mehrere.py <liste.txt>`, nie zwei gleichzeitig (beide schreiben `grafik.json`), dauert etwa 6 Minuten, im Hintergrund laufen lassen.
- Werkzeuge dafür: `symbole.py` (Symbolbögen), `natur.py` (Bäume, Büsche, Steine), `beete.py` mit `bogenzeilen`/`ab` (zwei Pflanzen je Bogen), `figuren.py` (Tiere), `vorlagenbogen.py` (3D-Vorlagen für Deko, Gehege, Schiff nach `grafik/vorlagen/`).
- Feldpflanzen: einzelne Büschel malen lassen (4 Spalten = Stufen, 3 Zeilen = Varianten: schlicht, Kornblume, Mohn mit Marienkäfer). `grafik/beete.py <json> pruefen` pflanzt daraus Felder und schreibt `vorschau.png`, ohne `pruefen` kommt es ins Spiel. Seltenes (Blumen, Käfer) mit `vorn` an feste Plätze am vorderen Rand setzen, höchstens einmal je Feld. Mit `rar` entsteht ein zweites reifes Bild (`_4b`), das nur auf etwa jedem vierten Feld erscheint. Bei Früchten am Boden locker pflanzen (`reihen` 2), sonst verdeckt das Laub die Ernte und reif sieht aus wie unreif.
- Figuren und Tiere: alle Charaktere und Haltungen auf EINEM Bogen malen lassen (Zeilen = Figuren, Spalten = Haltungen), Blick nach rechts. `figuren.py <json> pruefen` misst und schreibt `kontrolle.png`, ohne `pruefen` kommt es ins Spiel. Bildnamen `<tier>_<nr>`, `_pickt`, `_schlaeft` erkennt das Spiel von selbst.
- Kleine Dinge (1 Feld): Rohmodell doppelt so groß bauen, damit Platz für Details ist, und mit eigener `<name>_spiel.json` einpassen (1 Feld, `fuss_ab`, `fuss_hoch`).
- ChatGPT malte die ganze Giebelseite zu flach (19 statt 26,6 Grad). Lösung: in `kanten.json` eine Korrektur über die volle Bildhöhe (y -2001 bis 3001, starr 3000), dann wandert alles am Boden richtig mit.
- Schritt 2 (spielbarer Kern) läuft in `spiel/` (Teil des Repos BloomFairy). Freigabe des Nutzers steht aus. Danach Schritt 3: Level, Shop, Verschieben, Land.
- Alle 18 Pakete aus `BAUPLAN.md` samt Schlussprüfung sind in der Cloud gebaut (2026-12-29), Freigabe steht aus. Neue Bilder daraus sind Platzhalter, Prompts in `spiel/GRAFIKLISTE.md`, gebaut mit `grafik/platzhalter2.py`.

- **Dorf Lindenwinkel (2026-12-29, Freigabe steht aus):** Freunde, Dorfbau, Sammlung, Zaubertränke, Tagesaufgaben, Fotomodus. Zahlen und Texte in `src/regeln/daten/dorf.ts`, Regeln in `teile/dorf.ts`, Menü in `ui/fenster/dorf.ts`, Tests in `tests/dorf.test.ts`. Platzhalter aus `grafik/platzhalter3.py`, Malaufträge 90 bis 104.

## Spiel (`spiel/`)
- Node.js liegt in `C:/Program Files/nodejs` (in Git Bash erst in den PATH nehmen). Starten: Vorschau `farm` aus `.claude/launch.json`, Port 5199. Prüfen: `npm test`, `npm run typen`, `npm run build`.
- Einführung: Schritte und Sätze in `src/ui/schritte.ts` (reine Logik, `tests/einfuehrung.test.ts` spielt sie durch), Hand und Anzeige in `einfuehrung.ts` und `ui.ts` (`zeigeHilfe`). Regeln: sofort ernten, eine Sache auf einmal, kurze Sätze, nichts sperren, beim Warten etwas zu tun geben, Hand zeigt auch in Fenstern. Neues bei späteren Leveln steht dort in `NEUES`.
- Beim Entwickeln: `?probe` = eigener Test-Spielstand (immer benutzen, damit der Stand des Nutzers heil bleibt), `?zeit=6` = schnellere Zeit, `?schaerfe=2.5` = Handyschärfe. Im Browser hilft `window.farm`.
- **Online zum Testen (Nutzer, 2026-12-29):** `https://xjustsmileee.github.io/BloomFairy/` über GitHub Pages vom Zweig `gh-pages` (nur der Inhalt von `spiel/dist` und `.nojekyll`). Das Repo ist dafür auf Wunsch des Nutzers öffentlich, also nie Privates hineinschreiben. Der Link aktualisiert sich nicht von selbst: bauen, `dist` auf `gh-pages` hochladen, nur wenn der Nutzer es will. Später soll das Spiel in den App Store.
- **Web-App (2026-12-29):** `npm run build` legt in `spiel/dist` die fertige App ab, sie läuft unter jeder https-Adresse, auch im Unterordner. `src/app/dienst.js` hält alle Dateien für das Spielen ohne Internet bereit, die Liste setzt `vite.config.js` ein. Neue Fassungen werden übernommen, sobald das Spiel im Hintergrund ist. Anleitung fürs iPhone in `ui/fenster/app.ts`, erscheint einmal beim ersten Start (beim Entwickeln mit `?apple`). Fertige App testen: Vorschau `app`, Port 5198. Safari und die App auf dem Startbildschirm haben getrennte Spielstände, eine neue Adresse auch.
- **Spieltempo (2026-12-29, Freigabe steht aus):** `tests/tempo.ts` spielt wie ein Mensch (Handgriffe kosten Zeit, spart auf Gebäude, verkauft Überschuss) in drei Arten: kurz, gemütlich, fleißig. `tests/tempo.test.ts` bewacht es: höchstens 4 unbezahlte Gebäude, kaum Leerlauf. Bei neuen Gebäuden oder Preisen immer laufen lassen. Ein Gebäude, das etwas liefert, muss billiger sein als das, das es verarbeitet (Kuhstall vor Molkerei). Rezepte in Mühle und Futtermühle am Anfang kurz halten.
- **Zweite Rückmeldung vom Handy (2026-12-29, Freigabe steht aus):**
  - Alles Flache (Äcker, Wege) bekommt seine Tiefe aus der Lage (`flachTiefe` in `ansichten.ts`), nie aus der Reihenfolge des Bauens. Weiter vorn liegt oben.
  - Wege: `grafik/wege.py` (über `r.sh`) macht aus den Originalen in `grafik/deko/wege_original/` nahtlose Platten. Verzierung nur an offenen Rändern (`weg_rand_*`) und selten (`weg_blume_*`), nie an jeder Nahtstelle.
  - Einführung: Begrüßung in der Mitte (`fenster/gruss.ts`), Sprechblase groß oben, nur beim Säen unten. `beleuchten` in `ui.ts` dunkelt alles außer dem Ziel ab, sperrt nichts, geht beim Antippen für 5 Sekunden weg.
  - Futtermühle (Kennung bleibt `futterkueche`) steht von Anfang an da und macht ALLES Tierfutter. Spielstand Version 10. `futterTipp` in `schritte.ts` zeigt bei neuen Tieren dorthin.
  - Fertiges: Blase mit der Ware über der Werkstatt, von weitem größer, selbst antippbar. Beim Fertigwerden hüpft das Haus.
- **Rückmeldungen vom Handy eingebaut (2026-12-29, Freigabe steht aus):**
  - Schärfe: In `start.ts` muss `pixelArt: false` stehen, sonst schaltet Phaser bei `zoom` ungleich 1 heimlich auf grobe Pixel. Bild so fein wie der Bildschirm (bis 3-fach), Kamera rastet auf ganze Bildpunkte, `welt/scharf.ts` zeichnet knackiger. Die Bildbremse in `szene.ts` braucht etwas Luft (`- 6`), sonst fällt jedes dritte Bild aus. Grafiken müssen Zweierpotenz-Größen haben.
  - Fenster: Der Rahmen steht fest, solange ein Fenster offen ist, nur `.inhalt` wird bei Bedarf kleiner (`passen` in `ui.ts`). `ui/abgleich.ts` ändert nur, was anders ist. Knöpfe mit eigenem `onpointerdown` brauchen eine eigene `id`.
  - Kurze Wörter nie trennen: Namen in Karten mit `ganz()` aus `bausteine.ts` ausgeben.
  - Fehlt Futter, zeigt das Gehege Rezept und Knopf zur Werkstatt. Einführung: Schritte `futter`, `gemischt`, `satt`. Lagerfenster erklärt, woher Baumaterial kommt.
  - Schnee in `welt/schnee.ts`: drei Tiefen, Wind, Flocken schmelzen auf der Wiese.
- `src/regeln/daten.ts`: alle Zahlen. `src/regeln/daten/` und `src/regeln/teile/`: Listen und Regeln je Thema. `src/regeln/kern.ts`: `tu(stand, aktion, jetzt)`, reine Regeln ohne Anzeige, später vom Server nachprüfbar. `src/regeln/reihenfolge.ts`: Zeichenreihenfolge nach Grundfläche. `src/welt/karte.ts`: wo was steht. `src/ui/ui.ts`: Menüs.
- Spielstand hat eine Versionsnummer (`VERSION`). Bei Änderungen am Aufbau umwandeln, nie wegwerfen.
- Grafiken: `grafik/platzhalter.py` baut Platzhalter, `grafik/platzhalter_ins_spiel.py` und `grafik/figuren.py` bringen Einzelnes ins Spiel (Kennung bleibt gleich). `grafik/fuers_spiel.py` nicht mehr ganz laufen lassen, es würde die Bilder aus der Cloud aus der Liste werfen, `grafik/grafikliste.py` schreibt `spiel/GRAFIKLISTE.md` mit den Prompts.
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
