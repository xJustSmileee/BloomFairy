// Wochenaufgaben und Jahreszeiten. Nichts davon setzt unter Druck: Fertiges wird immer gutgeschrieben, Jahreszeiten kommen jedes Jahr wieder.
import type { Preis } from './belohnungen';
import type { Typ } from './objekte';
export interface Aufgabe { text: string; /** Satz für die Zahl 1 */ eins?: string; /** ab diesem Level */ ab: number; /** Ziel = basis + jeLevel * Level */ basis: number; jeLevel: number; /** dieses Gebäude muss stehen */ braucht?: Typ }
/** Der Schlüssel ist der Zähler im Spielstand */
export const AUFGABEN = {
  ernte: { text: 'Ernte {n} Felder', ab: 1, basis: 40, jeLevel: 6 }, tiere: { text: 'Sammle {n} Tiergaben', ab: 1, basis: 15, jeLevel: 3 }, waren: { text: 'Stelle {n} Waren her', ab: 1, basis: 15, jeLevel: 3 }, auftraege: { text: 'Liefere {n} Bestellungen', eins: 'Liefere eine Bestellung', ab: 1, basis: 10, jeLevel: .8 },
  besucher: { text: 'Erfülle {n} Besucherwünsche', eins: 'Erfülle einen Besucherwunsch', ab: 4, basis: 5, jeLevel: .3 }, muenzen: { text: 'Verdiene {n} Münzen', ab: 4, basis: 300, jeLevel: 120 }, truhen: { text: 'Finde {n} Überraschungstruhen', eins: 'Finde eine Überraschungstruhe', ab: 4, basis: 3, jeLevel: 0 }, fruechte: { text: 'Pflücke {n} Mal Früchte', eins: 'Pflücke einmal Früchte', ab: 10, basis: 8, jeLevel: .5 },
  verkauft: { text: 'Verkaufe {n} Waren am Stand', ab: 7, basis: 10, jeLevel: 1, braucht: 'marktstand' }, kisten: { text: 'Fülle {n} Schiffskisten', eins: 'Fülle eine Schiffskiste', ab: 13, basis: 9, jeLevel: .3 }, fische: { text: 'Fange {n} Fische', eins: 'Fange einen Fisch', ab: 14, basis: 6, jeLevel: .4 }, graben: { text: 'Grabe {n} Mal in der Mine', eins: 'Grabe einmal in der Mine', ab: 15, basis: 6, jeLevel: .3, braucht: 'mine' }, verschenkt: { text: 'Beschenke {n} Dorfbewohner', eins: 'Beschenke jemanden im Dorf', ab: 4, basis: 5, jeLevel: 0 },
} satisfies Record<string, Aufgabe>;
export type AufgabenArt = keyof typeof AUFGABEN;
export const WOCHE = { ab: 4, anzahl: 5, lohn: (stufe: number): Preis => ({ splitter: 2, material: 1, ep: 20 + 8 * stufe }), alle: (stufe: number): Preis => ({ splitter: 6, muenzen: 100 + 50 * stufe }) };

/** Drei kleine Aufgaben für heute: ein Sechstel der Wochenaufgabe. Morgens gibt es neue. */
export const TAGE = { ab: 6, anzahl: 3, teiler: 6, lohn: (stufe: number): Preis => ({ staub: 3, ep: 8 + 3 * stufe }), alle: (stufe: number): Preis => ({ staub: 4, splitter: 1, muenzen: 20 + 10 * stufe }) };

export type Saison = 'fruehling' | 'sommer' | 'herbst' | 'winter';
export const SAISON: Record<Saison, { name: string; zeichen: string; mehrzahl: string; deko: Typ }> = {
  fruehling: { name: 'Blütenfest', zeichen: 'bluete', mehrzahl: 'Festblüten', deko: 'maibaum' }, sommer: { name: 'Sonnenfest', zeichen: 'sonne', mehrzahl: 'Sonnentaler', deko: 'sonnenschirm' },
  herbst: { name: 'Laubfest', zeichen: 'blatt', mehrzahl: 'Goldblätter', deko: 'vogelscheuche' }, winter: { name: 'Lichterfest', zeichen: 'schneestern', mehrzahl: 'Schneesterne', deko: 'schneemann' } };
export const SAISONS = Object.keys(SAISON) as Saison[];
export const saisonVon = (jetzt: number): Saison => (['winter', 'winter', 'fruehling', 'fruehling', 'fruehling', 'sommer', 'sommer', 'sommer', 'herbst', 'herbst', 'herbst', 'winter'] as const)[new Date(jetzt).getUTCMonth()];
/** Zeichen gibt es nebenbei für das, was man sowieso tut (Schlüssel = Zähler) */
export const SAISON_PUNKTE: Record<string, number> = { auftraege: 3, besucher: 2, kisten: 1, truhen: 2, fische: 1, woche: 5 };
/** Ziele und Preise. Nach dem letzten ist das Fest geschafft. */
export const SAISON_ZIELE: { punkte: number; preis: (stufe: number, deko: Typ) => Preis }[] = [
  { punkte: 10, preis: (s) => ({ muenzen: 50 + 25 * s }) }, { punkte: 30, preis: () => ({ splitter: 3 }) }, { punkte: 60, preis: (_s, deko) => ({ deko }) }, { punkte: 100, preis: () => ({ material: 4 }) },
  { punkte: 150, preis: (s) => ({ muenzen: 100 + 60 * s }) }, { punkte: 210, preis: (_s, deko) => ({ deko }) }, { punkte: 280, preis: () => ({ splitter: 8 }) }, { punkte: 360, preis: (s, deko) => ({ deko, splitter: 10, muenzen: 200 + 100 * s }) }];
