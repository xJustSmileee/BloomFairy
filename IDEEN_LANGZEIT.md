# Damit man auch nach Monaten gern spielt (Schritt 1 und 2 gebaut, der Rest ist ein Vorschlag)

Am 2026-12-30 mit ChatGPT besprochen und mit anderen Spielen verglichen. Schritt 1 (Wunderbuch und die sechs Wunder der ersten Woche) und Schritt 2 (Aufräumen und Bequemes) sind gebaut, über den Rest entscheidet der Nutzer.

## Was gemessen wurde
Testspieler aus `spiel/tests/tempo.ts`, 30 Tage, je ein Durchlauf (Saat 1):
- Gemütlich (rund 30 Minuten am Tag): Level 18 nach 5 Tagen, 28 nach 15, 37 nach 30.
- Fleißig (rund eine Stunde am Tag): Level 22 nach 5 Tagen, 34 nach 15, 44 nach 30.
- Das letzte wirklich neue Ding (Gebäude, Pflanze, Rezept, Deko) kommt bei Level 36. Danach gibt es bis Level 60 nur noch mehr vom Gleichen.

## Schwächen
1. Nach etwa einem Monat kommt nichts Neues mehr.
2. Fast alles endet gleich: herstellen, warten, abgeben, Lohn.
3. Die Farm wird nicht persönlich genug. Geschichten der Freunde und Sammlungen sind irgendwann zu Ende.

## Säule 1: Der Hof der kleinen Wunder (das Besondere an unserem Spiel)
Man stellt Dinge schön zusammen, dann passiert ein kleines Wunder. Ein Buch merkt es sich mit Bild und Datum. Kein Lohn, der wichtig ist, nichts verpasst man, jedes Wunder kommt immer wieder.
Hinweise im Buch: Umriss und Rätselsatz. Ist ein Teil geschafft, wird der Hinweis deutlicher. Ist alles da, steht dort, worauf das Wunder noch wartet (Nacht, Regen), und beim nächsten Mal kommt es sicher.
Technik: eine Liste mit Bedingungen, nicht 24 einzelne Programme. Kurze Szenen am Ort, keine neuen Laufwege.

| Wann | Wunder | Was man braucht | Was passiert |
|---|---|---|---|
| Woche 1 | Der erste Blütentanz | Blumenbeet am Weg | drei Schmetterlinge tanzen |
| | Das goldene Frühstück | Bäckerei arbeitet am Tag | eine Fee schnuppert am Brot |
| | Das Hühnerkonzert | drei Hühner | sie gackern im Takt |
| | Das müde Kätzchen | Katze nahe einer Bank | sie schläft darauf ein |
| | Der Laternenzauber | zwei Laternen am Weg, Nacht | Lichter wandern hin und her |
| | Die fleißigen Blütenfeen | Bienen am Blumenbeet | sie fliegen ein Herz |
| Woche 2 bis 4 | Der verzauberte Weiher | Teich mit drei Beeten | Libellen tanzen |
| | Die singende Mühle | Mühle arbeitet neben reifem Feld | goldene Noten |
| | Der Regenbogenbrunnen | Brunnen, Regen am Tag | kleiner Regenbogen |
| | Das Apfelversteck | Hund, Obstbaum, Hecke | er bringt einen Apfel |
| | Die Mondkaninchenwiese | Mondkaninchen, zwei Beete, Nacht | silberne Blumen |
| | Das stille Ufer | Laterne am Ruderboot, Nacht | schwimmende Lichter |
| Monat 2 und 3 | Der Tanz der Mondkühe | zwei Mondkühe, Nacht | leuchtende Sicheln |
| | Das Seidenballett | Raupen, zwei Obstbäume | Seidenbänder in den Zweigen |
| | Die Wolkenschafe | drei Schafe, Regen | Wölkchen über der Wolle |
| | Das Schweineparadies | Schweine am Teich, Regen | sie platschen in Pfützen |
| | Das Feenpicknick | Pavillon, Bänke, Beete | zwei Dorfbewohner sitzen zusammen |
| | Die Sternenfähre | Schiff am Steg, Nacht | Sterne spiegeln sich |
| Monat 4 bis 6 | Der Garten der tausend Lichter | Pavillon, Brunnen, vier Laternen, vier Beete, Wege, Nacht | Lichterwelle |
| | Das Wintermärchen | Schnee, drei Obstbäume, zwei Laternen, Bank | Schneefee baut ein Schloss |
| | Das Fest der kleinen Freunde | Katze, Hund, Kaninchen am Pavillon | sie tanzen |
| | Die verzauberte Ernte | vier Sorten reif neben Mühle und Bäckerei | Erntefeen |
| | Die Melodie des Bauernhofs | alle Hoftiere | ihre Stimmen werden ein Lied |
| | Die Nacht der sechs Wünsche | alle sechs Freunde mit vollen Herzen, Pavillon, Brunnen, sechs Laternen, Nacht | sechs Lichter steigen auf |

Vor dem Bauen prüfen: Liegt das Ruderboot nahe genug an Bauland für eine Laterne?

## Säule 2: Zauberpflanzen züchten (verworfen)
Der Nutzer am 2026-12-30: weicht zu stark vom klassischen Farmspiel ab. Stattdessen das Dorf zum Hinfahren, Plan in `DORFPLAN.md`.
Ab Level 25 bis 30 zwei Samen kreuzen, zum Beispiel Mondlavendel oder Regenbogenmöhre. Zwölf Sorten zu entdecken, ein Zuchtbuch gibt Hinweise, passende Paare klappen immer. Die schönsten erst nach Level 36, damit dort wieder Neues kommt.

## Säule 3: Freunde, die sich erinnern
Nach dem fünften Herz reden sie weiter: über Wetter, Jahreszeit, das Haustier, gemeinsame Erlebnisse. Etwa 30 Sätze je Person, keine neuen Bilder nötig.

## Aufräumen
- Tagesgeschenk und Glücksrad zu einem zusammenlegen.
- Aufgaben behalten, aber leiser anzeigen, keine roten Zahlen dafür.
- Bequemes früh geben: Lieblingswaren vor dem Verkaufen schützen, letztes Rezept wiederholen.

## Bewusst nicht
- Hofberufe mit „10 % schneller“: langweilig, das machen schon Meistersterne, Dorf und Tränke.
- Einfach mehr Erfahrung je Level verlangen: Das streckt nur.
- Ranglisten, Anmelde-Serien, Kampfpässe, verdorrende Ernte, kranke Tiere, Energie, von vorn anfangen, noch hundert Rezepte.

## Reihenfolge
1. Sechs Wunder für die erste Woche mit Buch, dann vom Nutzer spielen lassen.
2. Aufräumen und Bequemes.
3. Das Dorf zum Hinfahren (`DORFPLAN.md`), statt der Zauberpflanzen.
4. Die übrigen 18 Wunder und die Sätze der Freunde.
