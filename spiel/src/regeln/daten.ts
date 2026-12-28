// ALLE Zahlen des Spiels an einer Stelle. Zeiten in Sekunden.
export type Ware = 'weizen' | 'karotte' | 'ei' | 'mehl' | 'futter' | 'brot' | 'kuchen';
export type Pflanze = 'weizen' | 'karotte';
export type Werk = 'muehle' | 'baeckerei';
export type Menge = Partial<Record<Ware, number>>;

export const WAREN: Record<Ware, { name: string; einzahl?: string; wert: number }> = {
  weizen: { name: 'Weizen', wert: 2 },
  karotte: { name: 'Möhren', einzahl: 'Möhre', wert: 5 },
  ei: { name: 'Eier', einzahl: 'Ei', wert: 11 },
  mehl: { name: 'Mehl', wert: 8 },
  futter: { name: 'Hühnerfutter', wert: 0 },
  brot: { name: 'Brot', wert: 22 },
  kuchen: { name: 'Möhrenkuchen', wert: 48 },
};
export const PFLANZEN: Record<Pflanze, { dauer: number; ernte: number; saat: number }> = {
  weizen: { dauer: 25, ernte: 3, saat: 0 }, // Weizen ist immer kostenlos, so steckt man nie fest
  karotte: { dauer: 60, ernte: 2, saat: 2 },
};
export interface Rezept { ware: Ware; anzahl: number; braucht: Menge; dauer: number }
export const WERKE: Record<Werk, { name: string; plaetze: number; rezepte: Rezept[] }> = {
  muehle: { name: 'Zauberbaum-Mühle', plaetze: 4, rezepte: [
    { ware: 'mehl', anzahl: 1, braucht: { weizen: 3 }, dauer: 15 },
    { ware: 'futter', anzahl: 3, braucht: { weizen: 2, karotte: 1 }, dauer: 20 },
  ] },
  baeckerei: { name: 'Brioche-Bäckerei', plaetze: 4, rezepte: [
    { ware: 'brot', anzahl: 1, braucht: { mehl: 2 }, dauer: 30 },
    { ware: 'kuchen', anzahl: 1, braucht: { mehl: 1, karotte: 2, ei: 1 }, dauer: 60 },
  ] },
};
export const HUEHNER = { anzahl: 3, dauer: 45 };
export const FELDER = 6;
export const LAGER = { start: 50, jeStufe: 25, kosten: (stufe: number) => 120 * stufe };
export const TAFEL = { plaetze: 3, neuNachLiefern: 4, neuNachAblehnen: 12 };
export const START: { muenzen: number; lager: Menge } = { muenzen: 20, lager: { weizen: 4, karotte: 2, futter: 3 } };
