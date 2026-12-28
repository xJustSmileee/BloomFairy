// Zeichenreihenfolge nach Grundfläche. x läuft nach rechts unten, y nach rechts oben.
export interface Flaeche { id: string; x0: number; y0: number; x1: number; y1: number }
const E = 1e-6;
const tiefe = (f: Flaeche) => (f.x0 + f.x1 - f.y0 - f.y1) / 2;
/** true: a liegt sicher hinter b */
export function hinter(a: Flaeche, b: Flaeche): boolean {
  const ja = a.x1 <= b.x0 + E || a.y0 >= b.y1 - E, nein = b.x1 <= a.x0 + E || b.y0 >= a.y1 - E;
  return ja && !nein;
}
/** von hinten nach vorn sortiert */
export function ordnen(l: Flaeche[]): Flaeche[] {
  const rest = [...l].sort((a, b) => tiefe(a) - tiefe(b) || (a.id < b.id ? -1 : 1)), aus: Flaeche[] = [];
  while (rest.length) {
    const i = Math.max(0, rest.findIndex((f) => !rest.some((g) => g !== f && hinter(g, f))));
    aus.push(...rest.splice(i, 1));
  }
  return aus;
}
