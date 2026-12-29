// Feldfrüchte. dauer in Sekunden, saat = Preis einer Aussaat, wert = Wert eines Stücks. bluete = lockt Bienen an.
export interface PflanzeInfo { name: string; einzahl?: string; ab: number; dauer: number; ernte: number; saat: number; wert: number; bluete?: true }
const MIN = 60, H = 3600;
const DATEN = {
  weizen: { name: 'Weizen', ab: 1, dauer: 25, ernte: 3, saat: 0, wert: 2 }, // Weizen ist immer kostenlos, so steckt man nie fest
  karotte: { name: 'Möhren', einzahl: 'Möhre', ab: 1, dauer: 60, ernte: 2, saat: 2, wert: 5 },
  mais: { name: 'Goldmais', ab: 2, dauer: 3 * MIN, ernte: 2, saat: 3, wert: 6 },
  erbse: { name: 'Erbsen', einzahl: 'Erbse', ab: 4, dauer: 6 * MIN, ernte: 3, saat: 4, wert: 6 },
  ruebe: { name: 'Zuckerrüben', einzahl: 'Zuckerrübe', ab: 6, dauer: 10 * MIN, ernte: 2, saat: 4, wert: 9 },
  flachs: { name: 'Flachs', ab: 8, dauer: 15 * MIN, ernte: 2, saat: 5, wert: 11 },
  kuerbis: { name: 'Kürbisse', einzahl: 'Kürbis', ab: 9, dauer: 25 * MIN, ernte: 2, saat: 6, wert: 14 },
  kartoffel: { name: 'Kartoffeln', einzahl: 'Kartoffel', ab: 11, dauer: 35 * MIN, ernte: 3, saat: 8, wert: 13 },
  lavendel: { name: 'Lavendel', ab: 12, dauer: 30 * MIN, ernte: 2, saat: 7, wert: 15, bluete: true },
  tomate: { name: 'Tomaten', einzahl: 'Tomate', ab: 14, dauer: 1 * H, ernte: 3, saat: 10, wert: 17 },
  erdbeere: { name: 'Erdbeeren', einzahl: 'Erdbeere', ab: 16, dauer: 1.5 * H, ernte: 3, saat: 12, wert: 20 },
  sonnenblume: { name: 'Sonnenblumen', einzahl: 'Sonnenblume', ab: 18, dauer: 1.25 * H, ernte: 2, saat: 11, wert: 21, bluete: true },
  kohl: { name: 'Krautköpfe', einzahl: 'Krautkopf', ab: 19, dauer: 2 * H, ernte: 2, saat: 13, wert: 26 },
  zwiebel: { name: 'Zwiebeln', einzahl: 'Zwiebel', ab: 21, dauer: 2.5 * H, ernte: 3, saat: 15, wert: 25 },
  feuerschote: { name: 'Feuerschoten', einzahl: 'Feuerschote', ab: 24, dauer: 3 * H, ernte: 3, saat: 18, wert: 29 },
  mondblume: { name: 'Mondblumen', einzahl: 'Mondblume', ab: 26, dauer: 4 * H, ernte: 2, saat: 22, wert: 40, bluete: true },
  silberreis: { name: 'Silberreis', ab: 28, dauer: 5 * H, ernte: 4, saat: 25, wert: 32 },
  sternmelone: { name: 'Sternmelonen', einzahl: 'Sternmelone', ab: 31, dauer: 6 * H, ernte: 2, saat: 30, wert: 56 },
  drachenwurz: { name: 'Drachenwurz', ab: 35, dauer: 8 * H, ernte: 2, saat: 38, wert: 68 },
} satisfies Record<string, PflanzeInfo>;
export const PFLANZEN: Record<keyof typeof DATEN, PflanzeInfo> = DATEN;
