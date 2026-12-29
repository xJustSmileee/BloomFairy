// Erfahrung und Level.
export const STUFE_MAX = 60;
/** Erfahrung, die man von diesem Level bis zum nächsten braucht */
export const epBis = (stufe: number) => Math.round(6 * stufe ** 2 + 12 * stufe);
export const belohnung = (stufe: number) => ({ muenzen: 10 + 15 * stufe, splitter: stufe % 5 ? 2 : 5 });
