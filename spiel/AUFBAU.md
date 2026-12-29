# So ist das Spiel aufgebaut

- `src/regeln/`: reine Spielregeln, ohne Anzeige. `kern.ts` hat `tu(stand, aktion, jetzt)`. Jeder Bereich hat eine Datei in `teile/` und trägt dort seine Aktionen ein. `kontext.ts` ist das Werkzeug für alle Aktionen (nehmen, geben, Zufall mit Saat). `stand.ts` beschreibt den Spielstand.
- `src/regeln/daten/`: alle Zahlen. Neue Pflanze = eine Zeile in `pflanzen.ts`, neues Rezept = eine Zeile in `werke.ts`, neues Gebäude = eine Zeile in `objekte.ts`. Der Wert hergestellter Waren wird aus Zutaten und Zeit berechnet.
- `src/regeln/umwandeln.ts`: alte Spielstände. Bei jeder Änderung am Aufbau `VERSION` in `anfang.ts` erhöhen, einen Schritt ergänzen und einen echten Stand der alten Version unter `tests/staende/` ablegen. Zeitangaben müssen so heißen wie in `ZEITEN`.
- `src/welt/`: `szene.ts` gleicht Spielstand und Bild ab, `ansichten.ts` zeichnet jedes Ding, `baumodus.ts` ist das Umbauen, `grafik.ts` lädt Bilder erst bei Bedarf.
- `src/ui/`: `ui.ts` ist der Rahmen, jedes Menü liegt in `fenster/`, Bausteine wie Wischseiten in `bausteine.ts`.
- Land: 36 x 36 Felder in Parzellen von 6 x 6. Der Hof beginnt in der unteren Ecke (x 24 bis 35, y 0 bis 11).
- Platzhalter: `grafik/platzhalter2.py <ordner> <namen>` baut sie, `grafik/platzhalter_ins_spiel.py` bringt nur neue ins Spiel, `grafik/grafikliste.py` schreibt die Prompts.
