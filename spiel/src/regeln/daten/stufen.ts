// Erfahrung und Level.
export const STUFE_MAX = 60;
/** Erfahrung, die man von diesem Level bis zum nächsten braucht. Ab Level 6 langsam bis zu 40 % mehr, sonst kommen neue Gebäude schneller, als man sie bezahlen kann. */
export const epBis = (stufe: number) => Math.round((6 * stufe ** 2 + 12 * stufe) * (1 + Math.min(.4, Math.max(0, stufe - 5) * .05)));
export const belohnung = (stufe: number) => ({ muenzen: 10 + 15 * stufe, splitter: stufe % 5 ? 2 : 5 });
