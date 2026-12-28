// Feldfrüchte. dauer in Sekunden, saat = Preis einer Aussaat, wert = Wert eines Stücks.
export interface PflanzeInfo { name: string; einzahl?: string; ab: number; dauer: number; ernte: number; saat: number; wert: number }
const DATEN = {
  weizen: { name: 'Weizen', ab: 1, dauer: 25, ernte: 3, saat: 0, wert: 2 }, // Weizen ist immer kostenlos, so steckt man nie fest
  karotte: { name: 'Möhren', einzahl: 'Möhre', ab: 1, dauer: 60, ernte: 2, saat: 2, wert: 5 },
} satisfies Record<string, PflanzeInfo>;
export const PFLANZEN: Record<keyof typeof DATEN, PflanzeInfo> = DATEN;
