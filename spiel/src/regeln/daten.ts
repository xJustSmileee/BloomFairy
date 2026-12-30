// Alle Zahlen des Spiels: die großen Listen liegen im Ordner daten, der Rest steht hier. Zeiten in Sekunden.
import type { Menge } from './daten/waren';
export * from './daten/waren';
export { PFLANZEN, type PflanzeInfo } from './daten/pflanzen';
export { PRODUKTE, WERKE, SCHLANGE, MEISTER, rezepte, type Werk, type ProduktInfo } from './daten/werke';
export * from './daten/tiere';
export * from './daten/baeume';
export * from './daten/material';
export * from './daten/stufen';
export * from './daten/objekte';
export * from './daten/land';
export * from './daten/handel';
export * from './daten/belohnungen';
export * from './daten/helfer';
export * from './daten/deko';
export * from './daten/aufgaben';
export * from './daten/fische';
export * from './daten/dorf';
export * from './daten/wunder';
export * from './daten/ort';

/** Kornspeicher und Lagerhaus wachsen getrennt. stueck = so viel braucht man von jedem der drei Baumaterialien */
export const LAGER = { start: 50, jeStufe: 25, stueck: (stufe: number) => Math.min(15, stufe) };
export type Speicher = 'ernte' | 'lager';
export const TAFEL = { plaetze: (stufe: number) => Math.min(9, 3 + Math.floor(stufe / 2)), neuNachLiefern: 4, neuNachAblehnen: (stufe: number) => Math.min(300, 6 + 6 * stufe), /** so oft liegt ein seltenes Extra bei */ extra: .16 };
/** Der Schneckenkarren bringt eine Bestellung weg und kommt mit dem Lohn zurück. */
export const KARREN = { dauer: (stufe: number) => Math.min(120, 6 + 3 * stufe) };
/** Lieferschiff: bleibt eine Weile am Steg, will Kisten gefüllt haben und kommt später wieder. */
export const SCHIFF = { ab: 12, bleibt: 14 * 3600, pause: 3 * 3600, sorten: 3, jeSorte: 3, /** Anteil vom Warenwert je Kiste und als Bonus für alle */ kiste: .75, bonus: .7, splitter: 2, material: 2 };
export const START: { muenzen: number; splitter: number; lager: Menge } = { muenzen: 20, splitter: 5, lager: { weizen: 4, karotte: 2, futter: 3 } };
export const SPLITTER = { /** ein Sternensplitter überspringt so viele Sekunden */ sekunden: 480 };
export * from './daten/neu';
