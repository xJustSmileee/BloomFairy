# Bauplan: alle Features der Hauptwelt

Der Nutzer hat am 2026-12-28 festgelegt: Eine Cloud-Sitzung baut nacheinander alle Features ein, die ein großes Farmspiel in seiner Hauptwelt hat, ohne zwischendurch auf Freigabe zu warten, **bis der Nutzer „Stop“ sagt**. Danach wird der ganze Code einmal auf Fehler geprüft und verbessert. Die Grafiken malt der Nutzer mit Claude an seinem PC weiter.

## Feste Regeln
- Zuerst `CLAUDE.md` und `files/NEUSTART_PROMPT.md` lesen. Neuere Nutzerregeln in `CLAUDE.md` gehen vor.
- **Eigenständig bleiben:** Das bekannte Vorbild liefert nur Genre und Spielmechanik. Namen, Figuren, Texte, Symbole, Menüaufbau und Zahlen selbst entwerfen, passend zur Märchenwelt. Keine fremden Grafiken, Geräusche oder Texte.
- **Keine Grafik aus dem alten Projekt fairy-bloom**, das alte Projekt nicht verändern.
- **Kein Echtgeld**, keine Werbung, keine Kaufaufforderungen. Edelsteine (Arbeitstitel „Sternensplitter“) gibt es nur im Spiel zu verdienen.
- **Nichts veröffentlichen:** kein Deployment, keine Webseite, Repo bleibt privat, keine Zugangsdaten im Code.
- Fertige Gebäudegrafiken und die Skripte dafür (`grafik/muehle2`, `baeckerei`, `lagerhaus`, `tafel`, `gehege`, `fuers_spiel.py`) nicht verändern, damit es keine Konflikte mit der Malarbeit am PC gibt. Nur neue Dateien ergänzen.
- Texte im Spiel auf Deutsch, kurz, ohne Emojis. Handy quer (932 x 430), sichere Ränder, große Knöpfe, Seiten zum Wischen.
- Spielregeln bleiben rein und prüfbar: `tu(stand, aktion, jetzt)` ohne Anzeige, Zufall nur über die Saat im Spielstand, alle Zahlen in `daten.ts` (bei Bedarf in mehrere Datendateien teilen).
- Spielstand: `VERSION` erhöhen und **alte Stände umwandeln, nie wegwerfen**. Es gibt einen echten Stand der Version 1. Dafür Tests schreiben.

## Platzhalter für neue Grafiken
- Selbst gebaut, schlicht, erkennbar. Erste Wahl: 3D mit `grafik/platzhalter.py` (`pip install bpy`, falls das in der Cloud geht). Sonst eigene SVG-Zeichnungen per Skript.
- Jeder Platzhalter liegt als `grafik/platzhalter/<kennung>.png` plus `<kennung>.json` (`anker`), dann übernimmt ihn `fuers_spiel.py` später von selbst. Zusätzlich die fertige webp nach `spiel/public/grafik/` und den Eintrag in `spiel/src/grafik.json`, ohne vorhandene Einträge zu ändern.
- Für jede neue Kennung einen Eintrag mit fertigem englischem Prompt in `grafik/grafikliste.py`, Regeln wie bei den vorhandenen (kein Sockel, keine Marken nennen).

## Pakete in dieser Reihenfolge
Nach jedem Paket: Tests, Typprüfung, Build, im Browser in Handygröße ansehen, committen, pushen, hier abhaken und einen Satz dazu schreiben.

- [x] 1. **Erfahrung und Level:** Punkte für Ernte, Tiere, Waren, Aufträge. Stufenaufstieg mit Belohnung und Übersicht, was neu ist. Freischaltungen für alles Weitere.
- [x] 2. **Shop und Bauen:** Gebäude, Felder, Gehege, Bäume, Deko kaufen und platzieren. Bearbeiten-Modus: verschieben, drehen, einlagern. Raster, Kollision, Vorschau in grün/rot. Bauzeit für Gebäude mit Richtfest zum Antippen.
- [x] 3. **Mehr Felder und Pflanzen:** mindestens 15 Sorten mit eigenen Zeiten, von Minuten bis Stunden. Saatgut-Rad zum Wischen.
- [x] 4. **Bäume und Büsche:** mehrmals ernten, danach verdorrt, Wiederbeleben oder Entfernen.
- [x] 5. **Mehr Tiere:** eigene Märchentiere mit Gehegen und eigenem Futter (zum Beispiel Mondkuh, Wolkenschaf, Trüffelschwein, Kräuterziege), Gehege-Platz wächst mit dem Level. Bienenstock mit Blumen in der Nähe. Haustiere, die Erfahrung bringen.
- [x] 6. **Mehr Werkstätten:** mindestens 12 mit Rezeptketten (Molkerei, Zuckermühle, Näherei, Grill, Saftpresse, Marmelade und so weiter). Warteschlange erweitern, Fertigstellen beschleunigen, Meistersterne durch Benutzung.
- [x] 7. **Lager getrennt:** Speicher für Ernte und Lagerhaus für Waren. Ausbau mit Baumaterial, das man beim Spielen findet.
- [x] 8. **Grundstück erweitern:** Land in Parzellen kaufen (Münzen, Level und Landmaterial). Hindernisse wie Bäume, Felsen und Tümpel mit Werkzeug wegräumen. Neues Land sichtbar mit Nebel oder Zaun abgegrenzt.
- [x] 9. **Aufträge ausbauen:** mehr Plätze, Lieferwagen mit Hin- und Rückfahrt, Erfahrung als Lohn, seltene Extras. Dazu ein Lieferschiff mit mehreren Kisten und Frist.
- [x] 10. **Besucher:** Dorfbewohner kommen auf die Farm und möchten etwas kaufen, annehmen oder freundlich ablehnen.
- [x] 11. **Marktstand:** eigene Waren mit Preis einstellen, Käufer kommen mit der Zeit auch offline. Dazu eine Zeitung mit Angeboten von erfundenen Nachbarn. So bauen, dass später echte Spieler dazukommen können.
- [x] 12. **Mine und Schmelze:** Werkzeug, Erze, Barren, Schmuck.
- [x] 13. **Belohnungen:** tägliche Geschenke, Glücksrad, Überraschungskisten auf der Farm, Erfolge mit Stufen.
- [x] 14. **Helfer:** ein Botenjunge oder eine Botin, die Waren besorgt, gegen Münzen und mit Ruhezeit.
- [x] 15. **Deko und Wege:** Wege, Zäune, Hecken, Blumen, Laternen, Brunnen. Farmname und Farm-Übersicht mit Statistik.
- [x] 16. **Leben:** Tag und Nacht, Wetter, Tieranimationen, selbst erzeugte Geräusche und leise Musik (per Programm, keine fremden Dateien), Einstellungen für Ton.
- [x] 17. **Einführung und Aufgaben:** sanfter Einstieg für neue Spieler, Hilfeseiten, Wochenaufgaben, Jahreszeiten-Ereignisse ohne Zeitdruck.
- [x] 18. **Angelsee** als eigener kleiner Bereich am Rand der Farm.

## Paket 19: Dorf Lindenwinkel (gebaut am PC, 2026-12-29)
- Vorbilder: Freundschaft und Dorfaufbau aus gemütlichen Farmspielen, Tagesaufgaben, Sammlungen und Verstärker. Eigene Namen, Texte und Zahlen.
- **Freunde** (ab 3): die sechs Besucher haben je 5 Herzen, 1 Geschenk alle 20 Stunden, 3 Lieblingswaren, 5 Geschichten. Je Herz 2 % mehr Lohn.
- **Dorfbau** (ab 5, 9, 13, 18, 24, 30): sechs Projekte mit je drei Körben, danach ein Vorteil für immer und eigene Deko.
- **Sammlung** (ab 4): 25 Fundstücke an 5 Orten, volle Reihe gibt Deko, Doppeltes wird Sternenstaub.
- **Zaubertränke** (ab 8): wirken für eine Anzahl Handgriffe, nie auf Zeit, damit nichts verfällt.
- **Heute** (ab 6): drei Tagesaufgaben. **Farm ansehen**: Menüs aus, Bild speichern.
- Spielstand Version 9.

Nicht jetzt: Stadt, Tal, echte Nachbarschaften, Freunde, Handel mit echten Spielern. Dafür braucht es einen Server und die Freigabe des Nutzers.

## Zum Schluss: ganzer Code auf Fehler prüfen
- [x] Regeln: Zufallsbots spielen viele simulierte Tage in jedem Levelbereich, niemand bleibt stecken, keine negativen Mengen, keine doppelten Belohnungen, Zeit rückwärts und lange Pausen.
- [x] Umwandlung aller alten Spielstände, kaputte Stände, voller Speicher.
- [x] Wirtschaft: Fortschritt pro Level und Verdienst prüfen, keine Endlosgewinne durch Kaufen und Verkaufen.
- [x] Anzeige: jedes Menü in 932 x 430 und kleiner, nichts überlappt, keine Konsolenfehler, Zeichenreihenfolge, Speicherverbrauch und Bildrate mit großer Farm.
- [x] Gefundene Fehler beheben und mit einem Test absichern. Ergebnis unten eintragen, auch was nicht getestet werden konnte.

## Protokoll
(pro Paket eine Zeile: Datum, was drin ist, was offen ist)
- 2026-12-28, Paket 1: Erfahrung, 60 Level, Belohnung (Münzen und Sternensplitter), Aufstiegsfenster und Übersicht mit den nächsten 12 Leveln. Der Spielstand hat jetzt Version 2: alles auf der Farm ist ein frei verschiebbares „Ding“. Ein echter Stand der Version 1 wird umgewandelt, das alte Original bleibt als Sicherheitskopie liegen. Offen: die Zahlen werden zum Schluss mit allen Inhalten noch einmal abgestimmt.
- 2026-12-28, Paket 2: Laden mit drei Reitern, Bauen mit grün/roter Vorschau, Bauzeit, Richtfest, Beschleunigen, Umbauen (verschieben, spiegeln, einlagern), langes Drücken nimmt ein Ding direkt in die Hand. Einlagern geht bisher nur bei leeren Feldern, Deko folgt in Paket 15. Getestet mit Maus im Browser, nicht mit echten Fingern.
- 2026-12-28, Paket 3: 19 Pflanzen von 25 Sekunden bis mehrere Stunden. Saatgut-Band zum Wischen: waagerecht blättern, aus dem Band ziehen sät.
- 2026-12-28, Paket 4: 4 Bäume und 3 Büsche, fünfmal pflücken (auch durch Darüberwischen), dann verdorrt, Beleben (noch 2 Ernten) oder Entfernen.
- 2026-12-28, Paket 5: 5 neue Tierarten mit eigenem Gehege und Futter, Bienenstock (schneller mit mehr Blüten im Umkreis), 5 Haustiere mit Körbchen, die umherlaufen und Erfahrung schenken.
- 2026-12-28, Paket 6: 16 Werkstätten mit über 60 Rezepten, Plätze dazukaufen (4 bis 9), laufendes Stück sofort fertigstellen, Meistersterne (schneller und mehr Erfahrung). Antippen trifft jetzt nur noch gemalte Stellen, dadurch sind Dinge hinter hohen Dächern erreichbar. Offen: alle neuen Bilder sind einfache Platzhalter.
- 2026-12-28, Paket 7: Kornspeicher (Ernte und Früchte) und Lagerhaus (alles andere) getrennt, Ausbau mit je drei Baumaterialien, die man beim Spielen findet. Fehlendes gibt es gegen Sternensplitter. Werkzeugkiste als dritter Reiter. Spielstand Version 3, geprüft mit echten Ständen der Versionen 1 und 2.
- 2026-12-28, Paket 8: 32 weitere Parzellen kaufen (Münzen, Level, drei Landmaterialien). Wildes Land liegt unter Nebel hinter einem Zaun, kaufbare Stücke haben ein Schild. Bäume, Gestrüpp, Felsen und Tümpel stehen danach genau dort, wo man sie vorher sah, und werden mit Säge, Axt, Donnerpulver und Schaufel weggeräumt.
- 2026-12-28, Paket 9: 3 bis 9 Bestellungen je nach Level, der Schneckenkarren fährt auf einer Straße weg und bringt den Lohn zurück, manchmal mit einem Extra. Ab Level 12 legt ein Lieferschiff am Steg im Fluss an (9 Kisten, 14 Stunden Zeit, Bonus für volle Ladung). Spielstand Version 4.
- 2026-12-28, Paket 10: Ab Level 3 kommen sechs Dorfbewohner die Straße herunter, höchstens drei gleichzeitig. Sie warten ohne Zeitdruck, man verkauft oder lehnt freundlich ab.
- 2026-12-28, Paket 11: Marktstand ab Level 7 (4 bis 10 Plätze, Menge und Preis selbst wählen, teuer dauert länger, verkauft auch offline). Zeitung mit Angeboten erfundener Nachbarn, alle 20 Minuten neu. Einkaufen ist immer teurer als jeder Verkaufsweg, das prüft ein Test. Angebote tragen nur eine Kennung für den Nachbarn, so können später echte Spieler dazukommen. Spielstand Version 5.
- 2026-12-28, Paket 12: Kristallmine ab Level 14 (mit den Händen gratis mit Pause, mit Spitzhacke jederzeit), Schmelzofen ab 15, Goldschmiede ab 19 mit fünf Schmuckstücken. Erze werden nie bestellt, weil ihr Fund Glückssache ist.
- 2026-12-28, Paket 13: Tagesgeschenk in sieben Schritten (Auslassen schadet nicht), Glücksrad mit acht Feldern, Überraschungstruhen am Rand der Farm, 18 Erfolge mit je drei Sternen. Alles hinter dem neuen Knopf „Geschenke“ unten rechts, mit roter Zahl.
- 2026-12-28, Paket 14: Baumhaus der Botin ab Level 10. Sie besorgt Waren gegen Münzen und ruht danach 40 Minuten. Sie kostet immer mehr, als man beim Verkaufen bekommt. Spielstand Version 6.
- 2026-12-28, Paket 15: 18 Dekosachen (Wege, Zaun, Hecke, Beete, Laterne, Brunnen, Pavillon und mehr), einlagerbar, Wege laufen beim Setzen in einer Linie weiter. Schönheitspunkte bringen bei Besuchern bis zu 10 Prozent mehr. Neuer Knopf „Farm“ mit Farmname und Statistik. Spielstand Version 7.
- 2026-12-28, Paket 16: Ein Farmtag dauert 24 Minuten mit Abendrot, Nacht, leuchtenden Laternen und Glühwürmchen. Sonne, Wolken, Regen oder Schnee, Blätter je nach Jahreszeit, Schmetterlinge, schlafende Tiere. Alle Geräusche und die leise Musik entstehen im Programm. Einstellungen für Ton, Musik, Tag und Nacht, Wetter. Offen: Klang nur technisch geprüft (kein Übersteuern), nicht mit Ohren und nicht auf dem iPhone.
- 2026-12-28, Paket 17: Marlene begleitet neue Spieler mit kurzen Sätzen und einem Pfeil durch Säen, Ernten, Mahlen, Liefern, Füttern und Einkaufen (überspringt Bekanntes, abschaltbar), dazu Hinweise beim Aufstieg und 15 Hilfekarten unter „Farm“. Fünf Wochenaufgaben ab Level 4, Fertiges wird immer gutgeschrieben. Vier Jahreszeitenfeste mit je acht Preisen und eigener Deko, Gesammeltes verfällt nie.
- 2026-12-28, Paket 18: Angelsee mit Fischer Ole hinter der Straße, ab Level 13. Köder wachsen nach, beim Biss zieht man im grünen Bereich. Acht Fische, Fischbuch mit Rekorden, zwei Fischgerichte, zwei neue Erfolge. Spielstand Version 8. Offen: ob das Tempo beim Ziehen mit dem Finger angenehm ist, muss auf dem iPhone probiert werden.
- 2026-12-29, Schlussprüfung Regeln: Alle Spielregeln noch einmal gelesen. Neue Dauertests: wildes Tippen mit unsinnigen Angaben und Zeitsprüngen, simulierte Tage ab Level 1, 15, 30 und 48, doppelte Belohnungen. Gefunden und behoben: Bestellungen für Waren, deren Zutaten man noch gar nicht herstellen kann (Butter ohne Mondkuh), Absturz beim Graben mit beschädigtem Spielstand, ungültige Namen bei Saat und Rezepten.
- 2026-12-29, Schlussprüfung Spielstände: Einzelne kaputte Stellen werden jetzt repariert, statt die ganze Farm zu verwerfen. Zusätzlich gibt es eine Sicherung vom letzten guten Stand. Wird die Uhr mitten im Spiel zurückgestellt, wandern die Wartezeiten sofort mit. Kann das Handy nicht speichern, kommt eine Warnung.
- 2026-12-29, Schlussprüfung Wirtschaft: Ein fleißiger Testspieler (fünfmal eine Viertelstunde am Tag) ist nach einem Tag etwa Level 11, nach einer Woche 22, nach zwei Wochen 26. Land in späten Leveln wurde günstiger. Einkaufen kostet immer mehr, als ein Verkauf bringt.
- 2026-12-29, Schlussprüfung Anzeige: Jedes Menü und jede Seite in 932 x 430, 844 x 390 und 667 x 375 geprüft. Zu hohe Fenster werden jetzt automatisch verkleinert, lange Wörter getrennt, die Kopfleiste überlappt auf kleinen Handys nicht mehr. Bauleiste blieb stehen, wenn beim Weiterbauen kein Platz mehr war: behoben. Große Farm mit 576 Dingen: 0,5 Tausendstelsekunden Rechenzeit je Bild, rund 290 MB Bildspeicher, nach 25 Runden Menüs öffnen und Umbauen kein Anwachsen. Gebaute Fassung läuft ohne Fehler.
- Nicht prüfbar in der Cloud: echtes iPhone (Bildrate, Fingergefühl, Safari), Klang mit Ohren, wirklich vergangene Tage. Gebäude und Figuren aus der Cloud sind Platzhalter, siehe `spiel/GRAFIKLISTE.md`.
- 2026-12-29, Einführung überarbeitet (nach Vergleich mit anderen Farmspielen): Drei Felder sind am Anfang schon reif, eine Hand macht jede Bewegung vor (auch in Fenstern und beim Aufstellen), die Kamera fährt zum Ziel, Fortschrittsbalken, Level 2 nach etwa einer Minute, später kurze Hinweise bei Level 4, 5, 7, 10 und 14. Neue Felder schließen beim Kauf an den Acker an. Geprüft in 932 x 430 und 667 x 375.
