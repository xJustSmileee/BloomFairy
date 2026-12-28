// Werkstätten und alle Rezepte. dauer in Sekunden.
type Zutaten = Record<string, number>;
export interface ProduktInfo { name: string; einzahl?: string; werk: string; ab: number; dauer: number; anzahl: number; braucht: Zutaten; wert?: number }
const DATEN = {
  mehl: { name: 'Mehl', werk: 'muehle', ab: 1, dauer: 15, anzahl: 1, braucht: { weizen: 3 }, wert: 8 },
  futter: { name: 'Hühnerfutter', werk: 'muehle', ab: 1, dauer: 20, anzahl: 3, braucht: { weizen: 2, karotte: 1 }, wert: 0 },
  brot: { name: 'Brot', werk: 'baeckerei', ab: 1, dauer: 30, anzahl: 1, braucht: { mehl: 2 }, wert: 22 },
  kuchen: { name: 'Möhrenkuchen', werk: 'baeckerei', ab: 1, dauer: 60, anzahl: 1, braucht: { mehl: 1, karotte: 2, ei: 1 }, wert: 48 },
} satisfies Record<string, ProduktInfo>;
export const PRODUKTE: Record<keyof typeof DATEN, ProduktInfo> = DATEN;
export const WERKE = {
  muehle: { name: 'Zauberbaum-Mühle' },
  baeckerei: { name: 'Brioche-Bäckerei' },
} satisfies Record<string, { name: string }>;
export type Werk = keyof typeof WERKE;
/** Rezepte einer Werkstatt in der Reihenfolge der Freischaltung */
export const rezepte = (w: Werk) => (Object.entries(PRODUKTE) as [keyof typeof PRODUKTE, ProduktInfo][]).filter(([, p]) => p.werk === w).sort((a, b) => a[1].ab - b[1].ab);
export const SCHLANGE = { start: 4 };
