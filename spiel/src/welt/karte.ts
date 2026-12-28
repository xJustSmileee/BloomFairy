// Aufbau der Farm. x läuft nach rechts unten, y nach rechts oben, Angaben in Feldern (Mitte der Grundfläche).
import type { Flaeche } from '../regeln/reihenfolge';
export const FW = 128, FH = 64;
export const bild = (x: number, y: number) => ({ x: (x + y) * FW / 2, y: (x - y) * FH / 2 });
export const feldAn = (px: number, py: number) => ({ x: px / FW + py / FH, y: px / FW - py / FH });
export type Art = 'muehle' | 'baeckerei' | 'speicher' | 'tafel' | 'gehege' | 'feld' | 'deko';
export interface Ding { id: string; art: Art; bild: string; x: number; y: number; b: number; nr?: number; gross?: number }
export const flaeche = (d: Ding): Flaeche => ({ id: d.id, x0: d.x - d.b / 2, x1: d.x + d.b / 2, y0: d.y - d.b / 2, y1: d.y + d.b / 2 });

export const DINGE: Ding[] = [
  { id: 'speicher', art: 'speicher', bild: 'speicher', x: -3.7, y: -2.5, b: 2 },
  { id: 'muehle', art: 'muehle', bild: 'muehle', x: -3, y: 0.6, b: 2 },
  { id: 'baeckerei', art: 'baeckerei', bild: 'baeckerei', x: -1.6, y: 3.6, b: 2 },
  { id: 'gehege', art: 'gehege', bild: 'gehege_hinten', x: 1.7, y: 4.7, b: 2.9 },
  { id: 'tafel', art: 'tafel', bild: 'tafel', x: -0.6, y: -3.6, b: 1 },
];
for (let i = 0; i < 6; i++) DINGE.push({ id: 'feld' + i, art: 'feld', bild: 'feld', nr: i, x: 0.6 + Math.floor(i / 3) * 1.06, y: -1.5 + (i % 3) * 1.06, b: 1 });

/** halbe Breite und Höhe der sichtbaren Welt in Spielpixeln */
export const RAND = { x: 1000, y: 560 };
// Wald und Kleinzeug rundherum: fester Zufall, damit die Farm immer gleich aussieht
let z = 20261228; const r = () => (z = (z * 48271) % 2147483647) / 2147483647;
const frei = (x: number, y: number, a: number) => DINGE.every((d) => Math.abs(d.x - x) > d.b / 2 + a || Math.abs(d.y - y) > d.b / 2 + a);
for (let i = 0, n = 0; i < 6000 && n < 150; i++) {
  const px = (r() * 2 - 1) * 1290, py = (r() * 2 - 1) * 800, q = Math.hypot(px / 760, (py + 20) / 400);
  if (q < 1) continue;
  const { x, y } = feldAn(px, py), w = r(), baum = q > 1.12 && w < .74;
  if (!frei(x, y, baum ? .62 : .5)) continue;
  DINGE.push({ id: 'd' + i, art: 'deko', bild: baum ? 'baum_' + (1 + Math.floor(r() * 2.35)) : w < .9 ? 'busch' : 'fels', x, y, b: .56, gross: (baum ? 1.05 : .75) + r() * .35 }); n++;
}
for (const [b, x, y, g] of [['busch', -5.6, -3.4, .8], ['fels', 1.2, -4.1, .7], ['busch', 3.4, -1.4, .75], ['baum_3', -6.4, 1.2, 1.1], ['busch', .3, 5.6, .7], ['baum_2', 4.3, .2, 1], ['busch', -2.4, -4.6, .7]] as const)
  if (frei(x, y, .3)) DINGE.push({ id: `k${x}${y}`, art: 'deko', bild: b, x, y, b: .56, gross: g });
