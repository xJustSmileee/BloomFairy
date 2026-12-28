// Tiere und ihre Gehege. dauer in Sekunden.
export interface TierInfo { name: string; mehrzahl: string; ab: number; dauer: number; futter: string; gibt: string; preis: number }
const DATEN = {
  huhn: { name: 'Feenhuhn', mehrzahl: 'Feenhühner', ab: 1, dauer: 45, futter: 'futter', gibt: 'ei', preis: 30 },
} satisfies Record<string, TierInfo>;
export const TIERE: Record<keyof typeof DATEN, TierInfo> = DATEN;
export type Tier = keyof typeof TIERE;
