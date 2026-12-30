// Lage der Welt. x läuft nach rechts unten, y nach rechts oben, Angaben in Feldern. Der Bauernhof beginnt in der unteren Ecke des Landes.
import { HINDERNISSE, LAND, kantenlaengeVon, wildwuchs } from '../regeln/daten';
import type { Flaeche } from '../regeln/reihenfolge';
import type { Ding } from '../regeln/kern';
import bilder from '../grafik.json';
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
/** Rand der Farm: Straße rechts, Fluss links unten, See hinter der Straße. Mitten in Feldern. */
export const STRASSE = 37.5, FLUSS = -3, SEE = { x: 43.4, y: 6.4 };
/** hier darf nichts wachsen (0), nur Niedriges (1) oder alles (2) */
function bewuchs(x: number, y: number) {
  const see = Math.hypot((x - SEE.x) / 4.2, (y - SEE.y) / 4.5);
  if ((x > 35.8 && x < 38.7 && y > -1.6) || (y < -.8 && y > -5.1) || see < 1 || (x > 30.5 && x < 39.4 && y > -1.6 && y < .3) || (x > 38 && x < 42 && y > 7.2 && y < 9.2) || (x > 36 && x < 41 && y > 1.5 && y < 11)) return 0;
  return (x > 36 && x < 41 && y > -1.6) || (y < 0 && y > -7.6) || see < 1.7 ? 1 : 2;
}
/** gewöhnliche Bäume oft, Blütenbaum seltener, die alte Eiche mit der Eule ganz selten */
/** fehlt ein Bild noch, steht dort die erste Sorte */
const da = (l: string[]) => l.map(n => n in bilder ? n : l[0]);
const BAUMSORTEN = da(['baum_1', 'baum_2', 'baum_1', 'baum_2', 'baum_3', 'baum_1', 'baum_2', 'baum_1', 'baum_2', 'baum_3', 'baum_1', 'baum_4']);
const BUSCHSORTEN = da(['busch', 'busch_2', 'busch_3']), FELSSORTEN = da(['fels', 'fels_2', 'fels_3']);
/** Wald rund um das Land */
export function waldrand(): Zier[] {
  const r = wuerfel(1), l: Zier[] = [], n = LAND.groesse, w = 7;
  for (let i = 0; i < 9000 && l.length < 420; i++) {
    const x = -w + r() * (n + 2 * w), y = -w + r() * (n + 2 * w), aussen = Math.max(-x, -y, x - n, y - n);
    if (aussen < .8 || l.some((q) => Math.abs(q.x - x) < .95 && Math.abs(q.y - y) < .95)) continue;
    const wo = bewuchs(x, y), a = r(), baum = a < .76 && wo === 2; if (!wo || (wo === 1 && r() < .55)) continue;
    l.push({ id: 'w' + i, bild: baum ? BAUMSORTEN[Math.floor(r() * BAUMSORTEN.length)] : (a < .92 ? BUSCHSORTEN : FELSSORTEN)[i % 3], x, y, gross: (baum ? 1.05 : .75) + r() * .35 });
  }
  return l;
}
/** Kleine Büschel der Jahreszeit an Straße, Fluss und See: Blüten, Gänseblümchen, Herbstlaub oder Schnee */
export function jahresschmuck(zeit: string): Zier[] {
  const r = wuerfel(5), l: Zier[] = [], n = LAND.groesse;
  for (let i = 0; i < 4000 && l.length < 70; i++) {
    const x = -6 + r() * (n + 12), y = -7 + r() * (n + 8);
    if (bewuchs(x, y) !== 1 || Math.max(-x, -y, x - n, y - n) < .25 || l.some((q) => Math.hypot(q.x - x, q.y - y) < 1.7)) continue;
    l.push({ id: 'j' + i, bild: 'busch_' + zeit, x, y, gross: .85 + r() * .4 });
  }
  return l;
}
/** Bild eines Hindernisses. Bäume wechseln je nach Standort. */
export const hindernisBild = (typ: string, x: number, y: number) => typ === 'wildbaum' ? BAUMSORTEN[(x * 5 + y * 7) % 12] : typ === 'gestruepp' ? BUSCHSORTEN[(x + y * 2) % 3] : typ === 'felsbrocken' ? FELSSORTEN[(x + y * 2) % 3] : typ;
/** So sieht eine noch nicht gekaufte Parzelle aus: genau das, was man nach dem Kauf wegräumen kann */
export const wildnis = (parzelle: string): Zier[] => wildwuchs(parzelle).map((h) => { const b = HINDERNISSE[h.typ].b / 2; return { id: `p${parzelle}.${h.x}.${h.y}`, bild: hindernisBild(h.typ, h.x, h.y), x: h.x + b, y: h.y + b, gross: 1.1 }; });
/** Zaun an der Grenze zum wilden Land. y = der Zaun läuft in y-Richtung */
export function grenze(land: string[]): { x: number; y: number; laengs: boolean; /** liegt die Wildnis davor, gehört der Zaun knapp aufs eigene Land */ vorn: number[] }[] {
  const p = LAND.parzelle, n = LAND.groesse / p, l: { x: number; y: number; laengs: boolean; /** liegt die Wildnis davor, gehört der Zaun knapp aufs eigene Land */ vorn: number[] }[] = [], da = new Set(land);
  for (const q of land) { const [i, j] = q.split(',').map(Number); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    if (i + a < 0 || j + b < 0 || i + a >= n || j + b >= n || da.has(`${i + a},${j + b}`)) continue;
    for (let k = 0; k < p; k++) l.push(a ? { x: (i + Number(a > 0)) * p, y: j * p + k + .5, laengs: true, vorn: [a > 0 ? -1 : 0, 0] } : { x: i * p + k + .5, y: (j + Number(b > 0)) * p, laengs: false, vorn: [0, b < 0 ? 1 : 0] });
  } }
  return l;
}
