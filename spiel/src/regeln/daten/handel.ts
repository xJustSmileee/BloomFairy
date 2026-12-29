// Besucher, Marktstand, Zeitung. faktor = Preis im Verhältnis zum Warenwert.
// Wichtig: Einkaufen kostet immer mehr, als irgendjemand fürs Verkaufen zahlt. Sonst gäbe es Endlosgewinne.
export const BESUCH = { ab: 3, plaetze: 3, pause: [150, 420], faktor: [.85, 1.3], ep: .7 };
export const BESUCHER = ['Bauer Hanno', 'Lisbet', 'Oma Wilma', 'Tarek', 'Wichtel Pip', 'Müller Bertram'];
/** sprueche[i] sagt der Besucher, {w} = Menge und Ware */
export const SPRUECHE = ['Hättest du wohl {w} für mich?', 'Ich suche {w}. Man sagt, deine sind die besten!', 'Zu Hause warten alle auf {w}. Hilfst du mir?', 'Mir fehlt noch {w} fürs Dorffest.', 'Der Weg war weit. Für {w} hat er sich gelohnt!', 'Darf ich dir {w} abkaufen?'];
export const MARKT = { ab: 7, plaetze: 4, max: 10, /** nächster Platz in Sternensplittern */ kosten: (n: number) => 2 + (n - 4) * 2, faktor: [.5, 1.5], menge: 10, /** so lange dauert es beim normalen Preis, in Sekunden */ dauer: 240 };
export const ZEITUNG = { neu: 20 * 60, anzeigen: 9, faktor: [1.6, 2.2], /** Anteil Baumaterial und Werkzeug */ material: .3, materialPreis: (stufe: number) => 60 + 14 * stufe };
/** erfundene Nachbarn. Später können hier echte Spieler stehen: Anzeige und Käufer tragen nur eine Kennung. */
export const NACHBARN = ['Rosalie vom Apfelhang', 'Korbinian Kiesel', 'Tilda Honigtau', 'Opa Wurzel', 'Fine Löwenzahn', 'Mira Sternkraut', 'Jolanda Butterblum', 'Hein Regenwetter', 'Lotte Haselmaus', 'Balduin Moosbart', 'Suse Pusteblume', 'Ansgar vom Steg'];
