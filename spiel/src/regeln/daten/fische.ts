// Der Angelsee. gewicht = wie oft, cm = kleinster und größter Fisch.
export const SEE_REGELN = { ab: 13, koeder: 10, start: 5, /** Sekunden bis zum nächsten Köder */ neu: 8 * 60, /** Köder für einen Sternensplitter */ jeSplitter: 3, /** genau getroffen: manchmal ein zweiter Fisch */ doppelt: .3, /** genau getroffen: so viel größer */ mehr: 1.15 };
const F = {
  silberling: { name: 'Silberlinge', einzahl: 'Silberling', wert: 28, ab: 13, gewicht: 34, cm: [8, 18] }, moorbarsch: { name: 'Moorbarsche', einzahl: 'Moorbarsch', wert: 42, ab: 13, gewicht: 26, cm: [15, 38] },
  sonnenkarpfen: { name: 'Sonnenkarpfen', wert: 65, ab: 14, gewicht: 17, cm: [25, 70] }, rosenforelle: { name: 'Rosenforellen', einzahl: 'Rosenforelle', wert: 90, ab: 16, gewicht: 12, cm: [20, 55] },
  laternenwels: { name: 'Laternenwelse', einzahl: 'Laternenwels', wert: 140, ab: 19, gewicht: 7, cm: [50, 160] }, mondaal: { name: 'Mondaale', einzahl: 'Mondaal', wert: 200, ab: 22, gewicht: 4.5, cm: [40, 120] },
  sternrochen: { name: 'Sternfische', einzahl: 'Sternfisch', wert: 290, ab: 26, gewicht: 2.5, cm: [30, 95] }, kronenfisch: { name: 'Kronenfische', einzahl: 'Kronenfisch', wert: 450, ab: 30, gewicht: 1.2, cm: [12, 34] },
};
export type Fisch = keyof typeof F;
export const FISCHE: Record<Fisch, { name: string; einzahl?: string; wert: number; ab: number; gewicht: number; cm: number[] }> = F;
