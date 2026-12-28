// Lage der Welt. x läuft nach rechts unten, y nach rechts oben, Angaben in Feldern. Der Bauernhof beginnt in der unteren Ecke des Landes.
import { LAND, kantenlaengeVon } from '../regeln/daten';
import type { Flaeche } from '../regeln/reihenfolge';
import type { Ding } from '../regeln/kern';
export const FW = 128, FH = 64;
export const bild = (x: number, y: number) => ({ x: (x + y) * FW / 2, y: (x - y) * FH / 2 });
export const feldAn = (px: number, py: number) => ({ x: px / FW + py / FH, y: px / FW - py / FH });
export const mitte = (d: { typ: string; x: number; y: number }) => { const b = kantenlaengeVon(d.typ) / 2; return bild(d.x + b, d.y + b); };
/** etwas kleiner als das Feld, damit Nachbarn sich nie berühren */
export const flaeche = (d: Ding): Flaeche => { const b = kantenlaengeVon(d.typ), r = .02; return { id: 'd' + d.nr, x0: d.x + r, x1: d.x + b - r, y0: d.y + r, y1: d.y + b - r }; };

/** sichtbarer Bereich in Spielpixeln: das eigene Land mit etwas Rand */
export function rahmen(land: string[]) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; const p = LAND.parzelle;
  for (const l of land) { const [i, j] = l.split(',').map(Number); for (const [a, b] of [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]]) { const q = bild(a * p, b * p); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); } }
  return { x0: x0 - 420, x1: x1 + 420, y0: y0 - 330, y1: y1 + 300 };
}

export interface Zier { id: string; bild: string; x: number; y: number; gross: number }
/** fester Zufall: derselbe Ort sieht immer gleich aus */
export function wuerfel(saat: number) { let z = (saat * 7919 + 20261228) % 2147483647 || 1; return () => (z = (z * 48271) % 2147483647) / 2147483647; }
/** Wald rund um das Land */
export function waldrand(): Zier[] {
  const r = wuerfel(1), l: Zier[] = [], n = LAND.groesse, w = 7;
  for (let i = 0; i < 9000 && l.length < 420; i++) {
    const x = -w + r() * (n + 2 * w), y = -w + r() * (n + 2 * w), aussen = Math.max(-x, -y, x - n, y - n);
    if (aussen < .8 || l.some((q) => Math.abs(q.x - x) < .95 && Math.abs(q.y - y) < .95)) continue;
    const a = r(), baum = a < .76;
    l.push({ id: 'w' + i, bild: baum ? 'baum_' + (1 + Math.floor(r() * 2.35)) : a < .92 ? 'busch' : 'fels', x, y, gross: (baum ? 1.05 : .75) + r() * .35 });
  }
  return l;
}
/** Wildwuchs auf einer noch nicht gekauften Parzelle */
export function wildnis(parzelle: string): Zier[] {
  const [i, j] = parzelle.split(',').map(Number), r = wuerfel(100 + i * 31 + j * 7), l: Zier[] = [], p = LAND.parzelle;
  for (let k = 0; k < 60 && l.length < 9; k++) {
    const x = (i + r()) * p, y = (j + r()) * p; if (l.some((q) => Math.abs(q.x - x) < 1.1 && Math.abs(q.y - y) < 1.1)) continue;
    const a = r(), baum = a < .62;
    l.push({ id: `p${parzelle}.${k}`, bild: baum ? 'baum_' + (1 + Math.floor(r() * 2.35)) : a < .85 ? 'busch' : 'fels', x, y, gross: (baum ? 1 : .75) + r() * .3 });
  }
  return l;
}
