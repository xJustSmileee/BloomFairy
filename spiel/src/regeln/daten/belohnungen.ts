// Tägliche Geschenke (jedes siebte ist das Glücksrad), Überraschungstruhen, Erfolge. Alles nur zum Freuen, nichts verfällt.
import type { Typ } from './objekte';
export interface Preis { muenzen?: number; splitter?: number; material?: number; ep?: number; /** Sternenstaub für Zaubertränke */ staub?: number; /** kommt in den Schuppen */ deko?: Typ }
/** Münzen passen zum Level */
const m = (stufe: number, k: number) => Math.round((30 + 18 * stufe) * k / 5) * 5;
/** 20 Stunden statt 24, damit sich die Uhrzeit nicht jeden Tag weiter nach hinten schiebt */
export const TAG = 20 * 3600;
/** sieben Geschenke, danach geht es von vorn los. Wer einen Tag auslässt, macht einfach weiter. Beim siebten dreht sich dazu das Glücksrad. */
export const geschenke = (stufe: number): Preis[] => [{ muenzen: m(stufe, 2) }, { splitter: 3 }, { material: 3 }, { muenzen: m(stufe, 5) }, { splitter: 4 }, { material: 5, muenzen: m(stufe, 2) }, { splitter: 8 }];
/** ist das nächste Geschenk das Glücksrad? */
export const radTag = (tag: number) => tag % 7 === 6;
/** acht Felder im Uhrzeigersinn, chance = Gewicht. Das Rad kommt nur einmal in sieben Geschenken, deshalb sind die Gewinne groß. */
export const RAD: { chance: number; preis: (stufe: number) => Preis }[] = [
  { chance: 20, preis: (s) => ({ muenzen: m(s, 4) }) }, { chance: 14, preis: () => ({ splitter: 4 }) }, { chance: 18, preis: () => ({ material: 4 }) }, { chance: 12, preis: (s) => ({ muenzen: m(s, 7) }) },
  { chance: 13, preis: (s) => ({ ep: 40 + 24 * s }) }, { chance: 4, preis: () => ({ splitter: 12 }) }, { chance: 12, preis: () => ({ material: 6 }) }, { chance: 7, preis: (s) => ({ muenzen: m(s, 12) }) }];
export const TRUHE = { ab: 2, /** Stunden bis zur nächsten */ pause: [2, 5], orte: 8 };
export interface Erfolg { name: string; text: string; ziele: number[] }
/** Der Schlüssel ist der Zähler im Spielstand. {n} im Text wird zur Zahl. Stern i bringt ERFOLG_LOHN[i] Splitter. */
export const ERFOLGE = {
  ernte: { name: 'Fleißige Hände', text: 'Ernte {n} Felder', ziele: [50, 500, 3000] }, fruechte: { name: 'Baumfreund', text: 'Pflücke {n} Mal Früchte', ziele: [15, 100, 600] }, tiere: { name: 'Tierfreund', text: 'Sammle {n} Tiergaben', ziele: [25, 250, 1500] },
  waren: { name: 'Meisterhand', text: 'Stelle {n} Waren her', ziele: [30, 300, 2000] }, auftraege: { name: 'Schneckenpost', text: 'Liefere {n} Bestellungen', ziele: [15, 150, 800] }, kisten: { name: 'Leinen los', text: 'Fülle {n} Schiffskisten', ziele: [9, 90, 400] },
  besucher: { name: 'Guter Gastgeber', text: 'Erfülle {n} Besucherwünsche', ziele: [10, 80, 400] }, verkauft: { name: 'Marktplatz', text: 'Verkaufe {n} Waren am Stand', ziele: [20, 250, 1500] }, muenzen: { name: 'Goldregen', text: 'Verdiene {n} Münzen', ziele: [1000, 25000, 400000] },
  funde: { name: 'Finderglück', text: 'Finde {n} Mal Material', ziele: [10, 100, 600] }, gebaut: { name: 'Baumeister', text: 'Feiere {n} Richtfeste', ziele: [2, 8, 18] }, land: { name: 'Weites Land', text: 'Kaufe {n} Stücke Land', ziele: [1, 8, 32] },
  geraeumt: { name: 'Platz da', text: 'Räume {n} Hindernisse weg', ziele: [5, 50, 200] }, haustier: { name: 'Streichelzeit', text: 'Verwöhne Haustiere {n} Mal', ziele: [5, 50, 300] }, graben: { name: 'Tief im Berg', text: 'Grabe {n} Mal in der Mine', ziele: [5, 60, 300] },
  honig: { name: 'Summ, summ', text: 'Ernte {n} Mal Honig', ziele: [3, 40, 200] }, geschenke: { name: 'Treue Seele', text: 'Öffne {n} Tagesgeschenke', ziele: [3, 20, 100] }, truhen: { name: 'Schatzsuche', text: 'Finde {n} Überraschungstruhen', ziele: [3, 30, 150] },
  herzen: { name: 'Herzensfreund', text: 'Gewinne {n} Herzen im Dorf', ziele: [3, 12, 30] }, fundarten: { name: 'Schatzkammer', text: 'Entdecke {n} Fundstücke', ziele: [5, 15, 25] }, projekte: { name: 'Dorfheld', text: 'Schaffe {n} Projekte im Dorf', ziele: [1, 3, 6] },
  fische: { name: 'Petri Heil', text: 'Fange {n} Fische', ziele: [10, 80, 400] }, fischarten: { name: 'Fischkenner', text: 'Entdecke {n} Fischarten', ziele: [2, 5, 8] }, woche: { name: 'Wochenheld', text: 'Schaffe {n} Wochenaufgaben', ziele: [5, 30, 120] },
} satisfies Record<string, Erfolg>;
export type ErfolgArt = keyof typeof ERFOLGE;
export const ERFOLG_LOHN = [2, 5, 12];
