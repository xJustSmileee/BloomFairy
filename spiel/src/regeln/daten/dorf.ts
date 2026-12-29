// Das Dorf Lindenwinkel: Freundschaften, Dorfbau, Fundstücke und Zaubertränke. Nichts davon läuft ab oder geht verloren.
import type { Preis } from './belohnungen';
import type { Typ } from './objekte';
import type { Menge, Ware } from './waren';
export const DORF_NAME = 'Lindenwinkel';

// ---------- Freundschaft. Die Reihenfolge ist dieselbe wie in BESUCHER. ----------
/** herzen = so viele Punkte braucht jedes Herz. mehr = Aufschlag je Herz, wenn dieser Freund bei dir einkauft. */
export const FREUND = { ab: 3, herzen: [40, 110, 240, 450, 800], wunsch: 10, liebling: 30, geschenk: 12, /** Sekunden bis zum nächsten Geschenk */ pause: 20 * 3600, mehr: .02 };
/** liebt: das erste Lieblingsding kennt man sofort, das zweite ab einem Herz, das dritte ab drei Herzen. sagt[i] = Geschichte zu Herz i + 1 */
export const FREUNDE: { liebt: [Ware, Ware, Ware]; beruf: string; dank: string; sagt: string[] }[] = [
  { liebt: ['karotte', 'maisbrot', 'ofenkartoffel'], beruf: 'Nachbar mit dem krummen Zaun', dank: 'Potzblitz, genau mein Geschmack!', sagt: [
    'Weißt du, warum mein Zaun krumm ist? Ein Igel wohnt darunter. Den wollte ich nicht wecken.',
    'Früher habe ich mit deiner Großtante um die dickste Möhre gewettet. Sie hat jedes Mal gewonnen.',
    'Mein Traktor heißt Mathilde. Sie springt nur an, wenn ich ihr etwas vorsinge.',
    'Ich verrate dir ein Geheimnis: Unter der Dorflinde liegt mein Glücksstein. Seit vierzig Jahren.',
    'Du bist für mich Familie. Der Igel hat übrigens Junge. Eines heißt jetzt wie du!'] },
  { liebt: ['weizen', 'kekse', 'lavendel'], beruf: 'malt alles, was blüht', dank: 'Oh, das male ich gleich, bevor ich es esse!', sagt: [
    'Ich habe deine Farm gemalt. Das Huhn mit dem Strohhut wollte unbedingt in die Mitte.',
    'Für Lila zerdrücke ich Lavendel, für Gelb nehme ich Weizenstaub. Nur Blau bekomme ich nie hin.',
    'Gestern saß ein Schmetterling auf meiner Leinwand. Ich habe drei Stunden stillgehalten.',
    'Stell dir vor: Der Bürgermeister möchte mein Bild ins Rathaus hängen. Meine Knie sind ganz weich!',
    'Das hier ist für dich. Das Blau darin? Das ist der Himmel über deiner Farm. Ich habe es endlich gefunden.'] },
  { liebt: ['ei', 'kuchen', 'wolle'], beruf: 'strickt für das ganze Dorf', dank: 'Ach, Schätzchen, das wäre doch nicht nötig gewesen!', sagt: [
    'Setz dich, Kind. Ich stricke gerade Socken für die Hühner. Sie haben ja ständig kalte Füße.',
    'Mein Wilhelm hat mir den ersten Kuchen verbrannt. Den zweiten auch. Beim dritten habe ich ihn geheiratet.',
    'Jede Masche ist ein guter Gedanke. Dein Schal hat schon sehr viele.',
    'Nachts höre ich die Linde summen. Die anderen lachen darüber. Du nicht, das habe ich gemerkt.',
    'Hier, Wilhelms alter Kochlöffel. Er hat zu jeder guten Geschichte im Dorf umgerührt. Jetzt rührt er in deiner.'] },
  { liebt: ['brot', 'milch', 'apfelsaft'], beruf: 'Händler mit dem bunten Karren', dank: 'Das tausche ich gegen nichts auf der Welt!', sagt: [
    'Ich war schon in elf Dörfern. In keinem riecht es morgens so gut wie hier.',
    'Diese Glocke hat mir eine Seiltänzerin geschenkt. Sie läutet nur bei Leuten, denen man trauen kann. Hörst du?',
    'Mein Karren hat hinten ein Geheimfach. Darin liegt ein Brief, den ich mich nie abzuschicken traute.',
    'Ich habe den Brief abgeschickt! An meinen Bruder. Du hast mir Mut gemacht.',
    'Mein Bruder kommt zu Besuch! Und ich, der nie lange blieb, habe mir im Dorf ein Haus gemietet.'] },
  { liebt: ['erbse', 'apfel', 'himbeere'], beruf: 'wohnt in der hohlen Wurzel', dank: 'Für mich? Ganz allein für mich? Hui!', sagt: [
    'Pssst. Ich bin gar kein Mensch. Ich bin ein Wichtel! Das hat noch niemand gemerkt, oder?',
    'Nachts poliere ich die Tautropfen auf deinen Feldern. Einer muss es ja tun.',
    'Erbsen sind für Wichtel wie Kürbisse. Aus einer Schale habe ich ein Boot gebaut!',
    'Die Truhen am Rand deiner Farm? Ich weiß nicht, wer die versteckt. Bestimmt kein Wichtel. Hihi.',
    'Wichtel schenken nur einmal im Leben ihren Namen her. Meiner ist Pipperlin Tautropf. Jetzt gehört er auch dir.'] },
  { liebt: ['mehl', 'kuerbis', 'honig'], beruf: 'hört dem Wind zu', dank: 'Hm. Gut. Sehr gut sogar.', sagt: [
    'Deine Mühle klingt gesund. Ein Müller hört so etwas.',
    'Ich rede nicht viel. Der Wind redet genug für uns beide.',
    'Als Junge bin ich in den Mühlbach gefallen. Ein Fisch hat mich ausgelacht. Glaubt mir keiner.',
    'Ich habe dir ein Windspiel gebaut. Es klingt, wenn du an deine Farm denkst. Oder wenn Wind weht.',
    'Der Wind hat mir heute etwas erzählt. Er sagt, seit du hier bist, weht er am liebsten bei uns.'] },
];
/** Lohn für das Herz i (0 bis 4) */
export const herzLohn = (i: number, stufe: number): Preis => [{ splitter: 2, staub: 4 }, { material: 3, staub: 4 }, { splitter: 4, staub: 6 }, { muenzen: 200 + 60 * stufe, material: 4 }, { splitter: 12, staub: 15 }][i];

// ---------- Dorfbau: sechs Projekte nacheinander, jedes mit drei Körben ----------
export type Vorteil = 'felder' | 'werke' | 'karren' | 'markt' | 'lager' | 'ep';
/** so stark hilft jedes fertige Projekt, für immer */
export const VORTEIL: Record<Vorteil, { wert: number; text: string }> = {
  felder: { wert: .08, text: 'Alle Felder wachsen 8 % schneller.' }, werke: { wert: .08, text: 'Alle Werkstätten arbeiten 8 % schneller.' }, karren: { wert: .3, text: 'Der Schneckenkarren ist 30 % schneller zurück.' },
  markt: { wert: .25, text: 'Am Marktstand verkaufst du 25 % schneller.' }, lager: { wert: 30, text: 'Beide Lager haben 30 Plätze mehr.' }, ep: { wert: .05, text: 'Du bekommst überall 5 % mehr Erfahrung.' } };
export interface Projekt { id: string; name: string; ab: number; /** dieser Dorfbewohner kümmert sich darum */ wer: number; bitte: string; fertig: string; vorteil: Vorteil; deko: Typ; koerbe: { name: string; will: Menge }[] }
export const PROJEKTE: Projekt[] = [
  { id: 'linde', name: 'Die alte Dorflinde', ab: 5, wer: 4, vorteil: 'felder', deko: 'dorflinde', bitte: 'Unsere Linde lässt die Blätter hängen! Alle packen mit an. Hilfst du auch?', fertig: 'Die Linde blüht wieder! Ihr Duft zieht bis über deine Felder.',
    koerbe: [{ name: 'Stärkung', will: { brot: 4, ei: 6, milch: 2 } }, { name: 'Aus dem Garten', will: { weizen: 20, karotte: 12, mais: 10 } }, { name: 'Für die Helfer', will: { kuchen: 2, griess: 2, erbse: 8 } }] },
  { id: 'backhaus', name: 'Das kalte Backhaus', ab: 9, wer: 2, vorteil: 'werke', deko: 'backofen', bitte: 'Seit Jahren brennt im Backhaus kein Feuer mehr. Dabei gehörte der Samstag immer dem Kuchen!', fertig: 'Das Backhaus raucht wieder. Jetzt tauschen alle Rezepte, und du lernst die besten Kniffe.',
    koerbe: [{ name: 'Backstube', will: { mehl: 10, zucker: 3, butter: 2 } }, { name: 'Zum Belegen', will: { apfel: 12, sahne: 3, kaese: 2 } }, { name: 'Probebacken', will: { maisbrot: 2, kekse: 2, kuerbis: 6 } }] },
  { id: 'bruecke', name: 'Die wackelige Brücke', ab: 13, wer: 3, vorteil: 'karren', deko: 'wegweiser', bitte: 'Über diese Brücke traut sich keine Schnecke mehr. Mein Karren erst recht nicht!', fertig: 'Die Brücke steht fest. Der Schneckenkarren nimmt jetzt den kurzen Weg.',
    koerbe: [{ name: 'Brotzeit', will: { ofenkartoffel: 2, ruehrei: 2, apfelsaft: 2 } }, { name: 'Vorräte', will: { kartoffel: 14, ruebe: 12, himbeere: 6 } }, { name: 'Einweihung', will: { apfelstrudel: 2, sirup: 3, lavendel: 10 } }] },
  { id: 'markthalle', name: 'Die leere Markthalle', ab: 18, wer: 1, vorteil: 'markt', deko: 'staffelei', bitte: 'Ich möchte die Markthalle bunt anmalen. Aber ohne volle Stände sieht das Bild so einsam aus.', fertig: 'In der Markthalle ist Leben! Alle kommen, und deine Waren gehen weg wie warme Semmeln.',
    koerbe: [{ name: 'Tuch und Garn', will: { leinen: 3, garn: 2, wolle: 4 } }, { name: 'Im Glas', will: { erdbeermarmelade: 2, himbeermarmelade: 2, honig: 4 } }, { name: 'Frisch vom Feld', will: { tomate: 14, kirsche: 8, erdbeere: 12 } }] },
  { id: 'scheune', name: 'Die Scheune ohne Dach', ab: 24, wer: 0, vorteil: 'lager', deko: 'heuwagen', bitte: 'Mir regnet es ins Heu! Mit einem Dach hätten wir alle Platz. Du auch.', fertig: 'Die Scheune ist dicht! In der hinteren Ecke steht jetzt dein Name.',
    koerbe: [{ name: 'Warme Suppe', will: { kuerbissuppe: 2, krautsuppe: 2, fischsuppe: 1 } }, { name: 'Für die Nacht', will: { honigkerze: 3, kissen: 1, wolldecke: 1 } }, { name: 'Richtfest', will: { flammkuchen: 2, limonade: 2, zwiebel: 14 } }] },
  { id: 'sternwarte', name: 'Die schlafende Sternwarte', ab: 30, wer: 5, vorteil: 'ep', deko: 'fernrohr', bitte: 'Oben auf dem Hügel steht ein Fernrohr. Es schläft. Ich glaube, es wartet auf uns.', fertig: 'Zum ersten Mal seit hundert Jahren leuchten die Sterne im Fernrohr. Ganz Lindenwinkel schaut nach oben. Und dann zu dir.',
    koerbe: [{ name: 'Licht', will: { mondkerze: 2, lavendelkerze: 3, sonnenoel: 3 } }, { name: 'Lange Nacht', will: { mondtee: 2, sonnentee: 3, lavendeltee: 3 } }, { name: 'Sternenschmaus', will: { nusseis: 1, erdbeertorte: 2, reistopf: 2 } }] },
];
export const korbLohn = (stufe: number): Preis => ({ splitter: 2, ep: 20 + 10 * stufe });
export const projektLohn = (stufe: number, deko: Typ): Preis => ({ muenzen: 150 + 60 * stufe, splitter: 8, staub: 10, deko });
/** so viel Freundschaft bringt ein gefüllter Korb bei dem, der das Projekt leitet */
export const KORB_FREUDE = 20;

// ---------- Fundstücke ----------
export type Fundort = 'acker' | 'wald' | 'see' | 'berg' | 'himmel';
/** chance je Handgriff */
export const FUNDORTE: Record<Fundort, { name: string; ab: number; wo: string; deko: Typ; dinge: string[] }> = {
  acker: { name: 'Aus dem Acker', ab: 4, wo: 'Beim Ernten auf deinen Feldern', deko: 'fund_acker', dinge: ['hufeisen', 'tonkrug', 'zinnknopf', 'holzpferd', 'goldtaler'] },
  wald: { name: 'Aus dem Wald', ab: 7, wo: 'Beim Pflücken und beim Räumen im wilden Land', deko: 'fund_wald', dinge: ['eulenfeder', 'tannenzapfen', 'schneckenhaus', 'bernstein', 'goldeichel'] },
  himmel: { name: 'Vom Wind gebracht', ab: 9, wo: 'In Truhen, im Schneckenkarren und beim Beladen des Schiffs', deko: 'fund_himmel', dinge: ['traumfaenger', 'windspiel', 'papierdrachen', 'wolkenglas', 'sternschnuppe'] },
  see: { name: 'Aus dem See', ab: 13, wo: 'Beim Angeln', deko: 'fund_see', dinge: ['flaschenpost', 'muschel', 'schluessel', 'nixenkamm', 'perle'] },
  berg: { name: 'Aus dem Berg', ab: 14, wo: 'Beim Graben in der Kristallmine', deko: 'fund_berg', dinge: ['farnstein', 'ammonit', 'grubenlampe', 'kristallei', 'drachenzahn'] },
};
export const FUNDORT_NAMEN = Object.keys(FUNDORTE) as Fundort[];
/** gewicht je Platz in der Reihe: das letzte Stück ist am seltensten. Fehlendes kommt neu-mal so oft. */
export const FUNDSTUECK = { gewicht: [30, 26, 20, 14, 10], neu: 2, chance: { ernten: .02, pfluecken: .05, raeumen: .2, truhe: .25, karren: .03, kiste: .04, angeln: .09, graben: .11 }, /** Sternenstaub für ein doppeltes Stück */ doppelt: 2, ep: (stufe: number) => 10 + 4 * stufe, reihe: { splitter: 8, staub: 10 } as Preis };
export const FUND_TEXTE: Record<string, [string, string]> = {
  hufeisen: ['Hufeisen', 'Es bringt Glück, sagt Hanno. Dem Pferd fehlt es seit hundert Jahren.'], tonkrug: ['Tonkrug', 'Innen klebt noch etwas Honig. Sehr alter Honig.'], zinnknopf: ['Zinnknopf', 'Er gehörte zu einer Uniform oder zu einem sehr feinen Teddybären.'], holzpferd: ['Holzpferdchen', 'Jemand hat ihm ein Lächeln geschnitzt.'], goldtaler: ['Goldtaler', 'Auf der Rückseite ist eine Schnecke mit Krone.'],
  eulenfeder: ['Eulenfeder', 'Sie macht kein Geräusch. Nicht einmal beim Fallen.'], tannenzapfen: ['Silberzapfen', 'Der Baum dazu wurde nie gefunden.'], schneckenhaus: ['Buntes Schneckenhaus', 'Zu vermieten. Zwei Zimmer, Blick auf die Wiese.'], bernstein: ['Bernstein', 'Darin schläft eine winzige Biene.'], goldeichel: ['Goldeichel', 'Das Eichhörnchen sucht sie immer noch.'],
  traumfaenger: ['Traumfänger', 'Darin hängt noch ein Traum von Pfannkuchen.'], windspiel: ['Windspiel', 'Es kennt genau ein Lied.'], papierdrachen: ['Papierdrachen', 'Auf dem Schwanz steht: Bitte wieder steigen lassen.'], wolkenglas: ['Wolke im Glas', 'Manchmal regnet es darin.'], sternschnuppe: ['Sternschnuppe', 'Noch warm. Der Wunsch ist noch frei.'],
  flaschenpost: ['Flaschenpost', 'Darin steht nur: Schönes Wetter hier!'], muschel: ['Rauschmuschel', 'Wer lauscht, hört Oles Schnarchen.'], schluessel: ['Rostiger Schlüssel', 'Er passt in kein Schloss, aber gut in die Hand.'], nixenkamm: ['Nixenkamm', 'Es hängt ein grünes Haar darin.'], perle: ['Mondperle', 'Bei Vollmond wird sie ein bisschen größer.'],
  farnstein: ['Farnstein', 'Ein Blatt, das sehr, sehr lange stillgehalten hat.'], ammonit: ['Ammonit', 'Die Ururgroßmutter aller Schnecken.'], grubenlampe: ['Zwergenlampe', 'Sie brennt noch. Niemand weiß, warum.'], kristallei: ['Kristallei', 'Wilma hat sicherheitshalber ein Söckchen dafür gestrickt.'], drachenzahn: ['Drachenzahn', 'Ein Milchzahn. Der Drache war also noch klein.'],
};

// ---------- Zaubertränke: wirken für eine Anzahl Handgriffe, nicht auf Zeit ----------
export type Trank = 'sonne' | 'fleiss' | 'freundschaft' | 'stern' | 'glueck';
export const TRANK_AB = 8;
export const TRAENKE: Record<Trank, { name: string; ab: number; staub: number; /** so viele Handgriffe */ male: number; text: string; bild: string }> = {
  sonne: { name: 'Sonnentrank', ab: 8, staub: 8, male: 20, text: 'Die nächsten {n} Felder wachsen doppelt so schnell.', bild: 'trank_sonne' },
  fleiss: { name: 'Fleißtrank', ab: 10, staub: 10, male: 10, text: 'Die nächsten {n} Waren sind doppelt so schnell fertig.', bild: 'trank_fleiss' },
  freundschaft: { name: 'Plaudertee', ab: 12, staub: 8, male: 6, text: 'Die nächsten {n} Wünsche und Geschenke bringen doppelte Freundschaft.', bild: 'trank_freundschaft' },
  stern: { name: 'Sternentrank', ab: 14, staub: 12, male: 10, text: 'Die nächsten {n} Bestellungen bringen doppelte Erfahrung.', bild: 'trank_stern' },
  glueck: { name: 'Glückstrank', ab: 16, staub: 12, male: 30, text: 'Bei den nächsten {n} Handgriffen findest du dreimal so oft etwas.', bild: 'trank_glueck' },
};
/** so viele Füllungen passen in ein Fläschchen */
export const TRANK_VOLL = 3;
