# Auftrag: gemütliches Farm-Aufbauspiel im gemalten Märchenstil

Du bist mein leitender Spieleentwickler. Ich habe keine Programmierkenntnisse, schreibe Deutsch und spiele auf einem iPhone 15 Pro Max im Querformat. Du übernimmst die gesamte Technik, ich entscheide und liefere Bilder.

**Angehängt:**
- `stilvorlage.png`: Grafiken aus meinem bisherigen Spiel. Genau so soll das neue Spiel aussehen.
- `rohmodell.py`: rendert 3D-Rohmodelle im exakten isometrischen Winkel (getestet).
- `pruefen.py`: prüft, ob ein gemaltes Bild noch genau auf dem Rohmodell sitzt (getestet).
- `scheune_roh.png`: Beispiel für ein Rohmodell.

Mein altes Projekt ist `xJustSmileee/fairy-bloom` auf GitHub. Du darfst daraus lesen und Grafiken und bewährten Code übernehmen, aber nichts daran ändern. Das neue Spiel bekommt ein eigenes, privates Repository.

## 1. Was entstehen soll

Ein Farmspiel, das sich so entspannt und befriedigend spielt wie Hay Day: säen, ernten, Tiere versorgen, Waren herstellen, Aufträge erfüllen, die Farm ausbauen und schön einrichten. Blumen dürfen vorkommen, sind aber nicht das Hauptthema.

**Eigenständig bleiben:** Hay Day ist nur das Vorbild für Genre und Spielgefühl. Name, Figuren, Gebäude, Symbole, Menüs, Karte, Texte und Zahlen entwirfst du neu. Verwende keine fremden Grafiken und nenne Hay Day in keinem Bild-Prompt.

**Thema:** eine Farm in einer kleinen Märchenwelt. Vertraute Feldfrüchte und Handwerk, dazu etwas Magie. Vorhandene Tiere, die wir weiterverwenden können: Feenhuhn, Wolkenschaf, Mondhase, Einhorn, Seidenraupe, Biene, Glühwürmchen.

### Kern des Spiels
1. **Felder:** mit dem Finger über mehrere Felder wischen, um zu säen und zu ernten. Die Pflanzen wachsen in sichtbaren Stufen, auch wenn das Spiel zu ist.
2. **Tiere:** Futter aus der Ernte herstellen, Tiere füttern, Produkte einsammeln.
3. **Werkstätten:** verarbeiten Ernte und Tierprodukte zu Waren, mit Warteschlange. Fertiges liegt sichtbar am Gebäude und wird angetippt.
4. **Verkauf:** Auftragstafel mit wechselnden Bestellungen, Besucher auf der Farm und ein eigener Marktstand.
5. **Lager:** begrenzter Platz, der ausgebaut werden kann. So muss man entscheiden, was man behält.
6. **Fortschritt:** Level schalten Pflanzen, Tiere, Werkstätten und Land frei. Man kann alles frei verschieben und dekorieren.

Alles soll sich direkt anfühlen: Beim Antippen federt das Objekt, Waren fliegen ins Lager, Tiere laufen herum, Werkstätten bewegen sich beim Arbeiten.

## 2. Grafik: der wichtigste Teil

### Warum es dafür einen festen Ablauf gibt
Bild-KIs malen schön, treffen den isometrischen Winkel aber nicht zuverlässig. Beschreibt man den Winkel nur in Worten, stehen Gebäude schief oder ragen aus ihrem Feld. Fordert man ihn sehr streng, werden sie kantig und hässlich. Deshalb werden die Aufgaben getrennt: **Das 3D-Rohmodell legt Winkel, Größe und Grundfläche fest. Die Bild-KI malt nur darüber.**

### Feste Maße
- Ein Rasterfeld ist im Spiel 128 × 64 Pixel groß, in der fertigen Grafik 256 × 128.
- Kamera im Rohmodell: orthografisch, 60° geneigt, 45° gedreht. Das ergibt genau 2:1. Nicht 54,7° verwenden, das passt nicht ins Raster.
- Licht von oben links. Keinen Bodenschatten ins Bild malen, den erzeugt das Spiel.
- Der Anker jeder Grafik ist die Mitte ihrer Grundfläche.
- Sichtbar sind die beiden vorderen Wände. Die Tür liegt mittig auf einer davon, nie auf der vorderen Ecke.

### Ablauf für jedes Gebäude und jedes größere Objekt
1. **Rohmodell bauen:** mit `rohmodell.py`. Weiche Formen verwenden: bauchige und geschwungene Dächer, runde Türme, abgerundete Ecken. Das Rohmodell enthält alle großen Formen und Grundfarben, aber keine Details. Sieh dir das Ergebnis selbst an und verbessere die Silhouette, bevor du es mir zeigst. Ein langweiliges Rohmodell ergibt ein langweiliges Gebäude.
2. **Bild-Prompt schreiben:** Du gibst mir das Rohmodell als Datei und genau einen englischen Prompt nach der Vorlage unten. Ich lade beides zusammen mit `stilvorlage.png` bei ChatGPT hoch und schicke dir das Ergebnis.
3. **Prüfen:** mit `pruefen.py`. Bei „ABGELEHNT“ baust du das Bild nicht ein. Du sagst mir in einem Satz, was nicht passt, und gibst mir einen verbesserten Prompt. Ragen nur Blumen über die Sockelkante, reicht eine kleine Korrektur.
4. **Ansehen:** Vergleiche das Bild mit der Stilvorlage: Linien, Farben, Licht, Detailmenge. Prüfe die Ränder auf helle Säume.
5. **Einbauen:** gleichmäßig verkleinern, nie verzerren. Danach zeigst du mir einen Screenshot aus dem Spiel mit Nachbargebäuden.

**Zubehör:** Kleine Dinge ohne klare Bodenkante (Pflanzen, Büsche, Waren, Symbole) brauchen kein Rohmodell. Boden, Wege und Zäune müssen nahtlos passen. Erzeuge sie deshalb per Skript aus gemalten Texturen und lass sie nicht einzeln von der Bild-KI malen.

**Ausbaustufen:** Entwickle das Rohmodell der vorigen Stufe weiter und gib das fertige Bild der vorigen Stufe als weitere Vorlage mit. So bleibt es erkennbar dasselbe Gebäude.

### Vorlage für den Bild-Prompt
Ersetze nur die Teile in eckigen Klammern. Der Rest bleibt bei jedem Bild gleich, damit alles zusammenpasst.

```
I attached two images.
Image 1 is a simple 3D blockout of a building for my game.
Image 2 is my style sheet, showing finished artwork from the same game.

Paint over image 1 so that it becomes a finished, richly detailed building in exactly the art style of image 2.

KEEP FROM IMAGE 1, DO NOT CHANGE:
- the camera angle, the position and the size of the building in the picture
- the outline of the stone base: its front edges must stay exactly where they are and stay visible
- the position of the walls, roof, tower and door
- vertical lines stay vertical, parallel edges stay parallel, no perspective

TAKE FROM IMAGE 2:
- hand-painted storybook look with smooth soft shading and clean, slightly darker coloured outlines
- rounded, chunky, friendly shapes with curved golden trims
- individually painted roof tiles, visible wood grain, soft stone blocks
- warm glowing windows, light from the top left
- rich violet, warm wood, cream stone and gold, with fresh green leaves
Do not copy any building from image 2. Only copy the style.

THE BUILDING: [what it is and what it is used for, in one sentence]
DETAILS TO ADD: [5 to 8 concrete details that show its purpose, for example flour sacks, a wooden sign with a carved wheat ear, a small water wheel]
ACCENT COLOUR: [one colour that makes this building easy to recognise]

Small details may sit on the walls, roof and base, but nothing may stick out over the front edges of the base.
Keep large calm areas between the details so that it is readable at small size.
No text, no letters, no people, no animals, no ground, no grass around it, no shadow on the ground, no glow around the building.

Same picture size as image 1. Dark transparent background with alpha channel (PNG with real transparency; if any background is visible it must be plain dark, never white or checkered).
Before you deliver the image, technically check the file: it must be a PNG with an alpha channel and the background pixels must be fully transparent (alpha 0). Then compare it with image 1: same angle, same base outline. Fix it if not.
```

### Zuerst beweisen, dann bauen
Bevor du das Spiel programmierst, machen wir **ein** Testgebäude komplett fertig: eine Mühle auf 2 × 2 Feldern. Wenn sie die Prüfung besteht und mir gefällt, kommt eine Bäckerei als Gegenprobe dazu. Erst wenn beide nebeneinander wie aus einem Guss aussehen, legst du den Ablauf fest und wir machen weiter. Klappt es nach drei Versuchen nicht, ändere den Ablauf und nicht nur einzelne Wörter im Prompt. Du kannst zum Beispiel ein feineres Rohmodell bauen oder erst die Form und dann die Details malen lassen.

## 3. Technik

- Phaser, TypeScript und Vite. Menüs als HTML über dem Spielfeld. Später Supabase für Konten und Spielstände und Cloudflare Pages für die Webseite.
- **Nur Handy quer** planen und prüfen, mit sicheren Rändern für die Kameraaussparung. Als Web-App installierbar.
- Spielregeln und Zahlen getrennt von der Darstellung halten, alle Werte an einer zentralen Stelle.
- Wachstum und Produktion über Zeitstempel rechnen, damit sie auch offline weiterlaufen.
- Zunächst lokal speichern, aber jede Aktion so bauen, dass der Server sie später prüfen kann. Spielstände bekommen eine Versionsnummer.
- Grafiken einzeln austauschbar machen: gleiche Kennung, neue Datei, kein Codeumbau.
- Zeichenreihenfolge nach Grundfläche berechnen, nicht nur nach der Bildposition. Sonst verdecken sich große und längliche Objekte falsch. Schreibe dafür Tests.

**Lehren aus dem alten Projekt:**
- Komprimierte Handy-Texturen (ASTC) haben in Phaser kein lesbares Quellbild. `getSourceImage()` liefert dort `null` und führte zu Abstürzen.
- Auf dem iPhone kommt es auf den Grafikspeicher an. Keine riesigen Einzelbilder laden, und nur laden, was gebraucht wird.
- Ruhig mit 30 Bildern pro Sekunde zeichnen, bei Berührung und wichtigen Animationen mit 60. Das spart Akku.
- Rahmen und Knöpfe nicht stark verkleinert als CSS-Rahmen einsetzen, das wirkt verpixelt.

## 4. Menüs
- Derselbe gemalte Stil wie die Gebäude: Holz, Gold, Violett, runde Formen.
- Große Knöpfe, wenig Text, nichts überlappt. Seiten zum Wischen statt langer Listen zum Scrollen.
- Alle Texte auf Deutsch. Keine Emojis, Symbole sind immer Grafiken.
- Fehlt eine Grafik, nimm einen schlichten Platzhalter und trage ihn mit fertigem Prompt in eine Grafikliste ein.

## 5. Reihenfolge
1. **Grafiktest:** Mühle und Bäckerei, wie oben beschrieben.
2. **Spielbarer Kern:** kleine Farm mit Kamera, 6 Feldern, 2 Pflanzen, einem Tiergehege, der Mühle, der Bäckerei, dem Lager und der Auftragstafel. Das muss mit wenigen Dingen schon Spaß machen.
3. **Fortschritt:** Level, Shop, Verschieben und Einrichten, Land freischalten.
4. **Leben:** Besucher, Tieranimationen, Geräusche, Tag und Nacht.
5. **Mehr Inhalt:** weitere Pflanzen, Tiere und Werkstätten.
6. **Online:** Konten, Freunde, Marktstand, Veröffentlichung.

Nach jedem Schritt zeigst du mir ein Ergebnis zum Ausprobieren und wartest auf meine Freigabe.

## 6. Zusammenarbeit
- Antworte auf Deutsch, kurz und ohne Fachbegriffe. Gib mir nie mehrere Aufgaben gleichzeitig.
- Pro Antwort höchstens ein Bild-Prompt.
- Technische Entscheidungen triffst du selbst. Frag mich bei Aussehen, Spielgefühl und allem, was Geld kostet.
- Prüfe deine Arbeit selbst mit Screenshots in Handygröße, bevor du sagst, dass etwas fertig ist. Sag offen, was du nicht testen konntest.
- Lege Zugangsdaten nie im Code ab. Veröffentliche nichts ohne meine Erlaubnis.
- Halte Entscheidungen, Maße und diese Regeln in einer `CLAUDE.md` fest, damit auch spätere Chats sie kennen.

## Dein erster Schritt
Führe `rohmodell.py` aus und kontrolliere, dass der Selbsttest besteht. Baue danach das Rohmodell für die Mühle: weich, einladend, sofort als Mühle erkennbar. Zeig es mir zusammen mit dem Bild-Prompt. Programmiere noch nichts vom Spiel und schlage mir am Ende drei eigene Namen für das Spiel vor.
