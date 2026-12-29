// Tiere und ihre Gehege, Bienen und Haustiere. dauer in Sekunden.
export interface TierInfo { name: string; mehrzahl: string; ab: number; dauer: number; futter: string; gibt: string; preis: number }
const MIN = 60, H = 3600;
const DATEN = {
  huhn: { name: 'Feenhuhn', mehrzahl: 'Feenhühner', ab: 1, dauer: 45, futter: 'futter', gibt: 'ei', preis: 30 },
  mondkuh: { name: 'Mondkuh', mehrzahl: 'Mondkühe', ab: 5, dauer: 6 * MIN, futter: 'kuhfutter', gibt: 'milch', preis: 100 },
  schwein: { name: 'Trüffelschwein', mehrzahl: 'Trüffelschweine', ab: 11, dauer: 40 * MIN, futter: 'schweinefutter', gibt: 'trueffel', preis: 450 },
  schaf: { name: 'Wolkenschaf', mehrzahl: 'Wolkenschafe', ab: 14, dauer: 1 * H, futter: 'schaffutter', gibt: 'wolle', preis: 800 },
  ziege: { name: 'Kräuterziege', mehrzahl: 'Kräuterziegen', ab: 20, dauer: 1.5 * H, futter: 'ziegenfutter', gibt: 'ziegenmilch', preis: 1700 },
  raupe: { name: 'Seidenraupe', mehrzahl: 'Seidenraupen', ab: 26, dauer: 3 * H, futter: 'raupenfutter', gibt: 'seide', preis: 3500 },
} satisfies Record<string, TierInfo>;
export type Tier = keyof typeof DATEN;
export const TIERE: Record<Tier, TierInfo> = DATEN;
/** Bienen brauchen Blumen in der Nähe. Je mehr blüht, desto schneller sind sie. */
export const BIENEN = { dauer: 1.5 * H, umkreis: 6, jeBlume: .15, hoechstens: 8, honig: 2 };
/** Haustiere wohnen in ihrem Körbchen, spazieren umher und schenken Erfahrung, wenn man sie verwöhnt. */
export interface HaustierInfo { name: string; ab: number; preis: number; futter: string; menge: number; ep: number; ruhe: number }
const HAUS = {
  katze: { name: 'Samtpfote Mimi', ab: 6, preis: 300, futter: 'milch', menge: 1, ep: 12, ruhe: 2 * H },
  hund: { name: 'Wuschelhund Bodo', ab: 13, preis: 1400, futter: 'brot', menge: 2, ep: 30, ruhe: 3 * H },
  mondhase: { name: 'Mondhase Lunaro', ab: 19, preis: 3600, futter: 'karotte', menge: 6, ep: 55, ruhe: 4 * H },
  fuchs: { name: 'Funkelfuchs Rubin', ab: 27, preis: 9000, futter: 'himbeere', menge: 3, ep: 110, ruhe: 6 * H },
  einhorn: { name: 'Fohlen Sternchen', ab: 36, preis: 24000, futter: 'apfel', menge: 6, ep: 220, ruhe: 8 * H },
} satisfies Record<string, HaustierInfo>;
export type Haustier = keyof typeof HAUS;
export const HAUSTIERE: Record<Haustier, HaustierInfo> = HAUS;
