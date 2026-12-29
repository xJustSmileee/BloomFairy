// Zeichenreihenfolge nach Grundfläche. x läuft nach rechts unten, y nach rechts oben.
export interface Flaeche { id: string; x0: number; y0: number; x1: number; y1: number }
const E = 1e-6;
const tiefe = (f: Flaeche) => (f.x0 + f.x1 - f.y0 - f.y1) / 2;
/** true: a liegt sicher hinter b */
export function hinter(a: Flaeche, b: Flaeche): boolean {
  const ja = a.x1 <= b.x0 + E || a.y0 >= b.y1 - E, nein = b.x1 <= a.x0 + E || b.y0 >= a.y1 - E;
  return ja && !nein;
}
/** von hinten nach vorn sortiert. Jedes Paar wird nur einmal verglichen, so bleibt es auch bei großen Farmen schnell. */
export function ordnen(l: Flaeche[]): Flaeche[] {
  const f = [...l].sort((a, b) => tiefe(a) - tiefe(b) || (a.id < b.id ? -1 : 1)), n = f.length;
  const warten = new Array<number>(n).fill(0), davor: number[][] = f.map(() => []), fertig = new Array<boolean>(n).fill(false), aus: Flaeche[] = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    if (hinter(f[i], f[j])) { davor[i].push(j); warten[j]++; } else if (hinter(f[j], f[i])) { davor[j].push(i); warten[i]++; }
  }
  let erstes = 0;
  while (aus.length < n) {
    while (fertig[erstes]) erstes++;
    let i = erstes; while (i < n && (fertig[i] || warten[i] > 0)) i++;
    if (i === n) i = erstes; // Ringschluss kann nur bei überlappenden Flächen vorkommen
    fertig[i] = true; aus.push(f[i]); for (const j of davor[i]) warten[j]--;
  }
  return aus;
}
