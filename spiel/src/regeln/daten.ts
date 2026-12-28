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

/** Kornspeicher und Lagerhaus wachsen getrennt. stueck = so viel braucht man von jedem der drei Baumaterialien */
export const LAGER = { start: 50, jeStufe: 25, stueck: (stufe: number) => Math.min(15, stufe) };
export type Speicher = 'ernte' | 'lager';
export const TAFEL = { plaetze: 3, neuNachLiefern: 4, neuNachAblehnen: 12 };
export const START: { muenzen: number; splitter: number; lager: Menge } = { muenzen: 20, splitter: 5, lager: { weizen: 4, karotte: 2, futter: 3 } };
export const SPLITTER = { /** ein Sternensplitter überspringt so viele Sekunden */ sekunden: 480 };
export * from './daten/neu';
