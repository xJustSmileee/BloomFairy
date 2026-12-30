// Lage des Dorfplatzes. Gleiche Felder wie auf der Farm: x läuft nach rechts unten, y nach rechts oben. In der Mitte steht die Linde.
import type { Laden } from '../regeln/daten';
import { bild, wuerfel, type Zier } from './karte';
export type P = [number, number];
export const LINDE: P = [10, 10], STRASSE_X = 16, KUTSCHE_Y = 10.6;
/** spiegel = Tür zeigt nach rechts unten statt nach links unten. sitze = Plätze an den Tischchen, wer = dort steht der Besitzer */
export const HAEUSER: Record<Laden, { x: number; y: number; bild: string; spiegel: boolean; sitze: P[]; wer: P }> = {
  teehaus: { x: 10.7, y: 15.3, bild: 'teehaus', spiegel: false, sitze: [[9.4, 13.45], [12.1, 13.35], [8.4, 13.2]], wer: [10.8, 13.75] },
  blueten: { x: 4.7, y: 9.3, bild: 'bluetenstube', spiegel: true, sitze: [[6.75, 10.7], [6.65, 8], [6.8, 11.7]], wer: [6.3, 9.3] },
};
export const WOHNHAEUSER: { x: number; y: number; bild: string; spiegel: boolean }[] = [{ x: 4.9, y: 15, bild: 'wohnhaus_1', spiegel: false }, { x: 13, y: 18.4, bild: 'wohnhaus_2', spiegel: false }, { x: 1.6, y: 6.9, bild: 'wohnhaus_3', spiegel: true }];
export const HALTESTELLE = { x: 14.15, y: 13, spiegel: true };
/** Pflaster: der runde Platz und die Wege zu Häusern und Straße */
export const PFLASTER: P[] = [];
for (let x = 7; x <= 13; x++) for (let y = 7; y <= 13; y++) if (!((x === 7 || x === 13) && (y === 7 || y === 13))) PFLASTER.push([x, y]);
PFLASTER.push([5, 13], [6, 13], [7, 13], [13, 13], [13, 14], [13, 15], [13, 16], [5, 7], [6, 7], [7, 7], [4, 7], [14, 10], [14, 11], [14, 12], [14, 13], [14, 14]);
/** hier warten Gäste, bis sie bekommen, was sie sich wünschen */
export const PLAETZE: P[] = [[10.9, 6.9], [13.1, 9.1], [12.9, 11.1], [8.9, 7.1], [11, 12.9], [7.2, 9.1]];
/** hier treffen sich zwei zum Reden: links, rechts */
export const TREFF: [P, P] = [[11.2, 7.9], [12.1, 8.8]];
export const AUSGANG: P[] = [[13, 10.5], [15, 10.4]];
/** Ringweg um die Linde, damit niemand durch den Stamm läuft */
const RING: P[] = Array.from({ length: 12 }, (_, i) => [LINDE[0] + 2.35 * Math.cos(i * Math.PI / 6), LINDE[1] + 2.35 * Math.sin(i * Math.PI / 6)]);
const nah = (p: P) => RING.reduce((g, q, i) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(RING[g][0] - p[0], RING[g][1] - p[1]) ? i : g), 0);
/** Weg von a nach b außen um die Linde herum, auf der kürzeren Seite */
export function wegUm(a: P, b: P): P[] {
  const i = nah(a), j = nah(b), n = RING.length; if (i === j) return [b]; const vor = (j - i + n) % n, rechts = vor <= n / 2, l: P[] = [];
  for (let k = i; ; k = (k + (rechts ? 1 : n - 1)) % n) { l.push(RING[k]); if (k === j) break; } return [...l, b];
}
/** Zugewucherte Stellen. wild = das räumt man weg, dann = das steht dort später, ab dieser Stufe */
export const STELLEN: { x: number; y: number; wild: string; gross: number; dann: string; ab: number; spiegel?: boolean }[] = [
  { x: 7.1, y: 7.5, wild: 'busch', gross: 1.05, dann: 'bank', ab: 3, spiegel: true }, { x: 12.7, y: 12.9, wild: 'fels', gross: 1, dann: 'bank', ab: 3 },
  { x: 12.8, y: 7.2, wild: 'busch_2', gross: 1.1, dann: 'beet_rosen', ab: 3 }, { x: 14, y: 8.7, wild: 'baum_tot', gross: .95, dann: 'laterne', ab: 4 },
  { x: 8.5, y: 6.1, wild: 'fels_2', gross: .95, dann: 'laterne', ab: 4 }, { x: 10.2, y: 5.7, wild: 'busch_3', gross: 1.1, dann: 'beet_tulpen', ab: 3 },
  { x: 14.2, y: 14.6, wild: 'busch_tot', gross: 1.1, dann: 'beet_veilchen', ab: 3 }, { x: 5.6, y: 5.4, wild: 'fels_3', gross: 1, dann: 'brunnen', ab: 5 },
];
/** Wildwuchs rund um eine Stelle, reicht bis auf das Pflaster */
export function gestruepp(i: number): Zier[] {
  const s = STELLEN[i], r = wuerfel(90 + i), l: Zier[] = []; for (let n = 0; n < 80 && l.length < 6; n++) { const a = r() * 6.28, w = .55 + r() * .95, x = s.x + Math.cos(a) * w, y = s.y + Math.sin(a) * w; if (Math.abs(x - STRASSE_X) < 1.5 || PLAETZE.some((p) => Math.hypot(p[0] - x, p[1] - y) < .5) || l.some((q) => Math.hypot(q.x - x, q.y - y) < .5) || Math.hypot(x - LINDE[0], y - LINDE[1]) < 2.2) continue; l.push({ id: `g${i}.${n}`, bild: ['busch_2', 'busch', 'busch_3', 'uferfarn', 'busch_tot', 'busch'][l.length], x, y, gross: .85 + r() * .35 }); }
  return l;
}
/** Steht dort schon etwas? r = so viel Abstand braucht das Neue */
export function besetzt(x: number, y: number, r: number) {
  const haus = [...Object.values(HAEUSER).map((h) => ({ ...h, b: 1.55 })), ...WOHNHAEUSER.map((h) => ({ ...h, b: 1.5 })), { x: HALTESTELLE.x, y: HALTESTELLE.y, b: 1 }];
  return Math.abs(x - STRASSE_X) < 1.4 + r || haus.some((h) => Math.abs(h.x - x) < h.b + r && Math.abs(h.y - y) < h.b + r) || PFLASTER.some(([a, b]) => Math.abs(a - x) < .5 + r && Math.abs(b - y) < .5 + r) || STELLEN.some((s) => Math.hypot(s.x - x, s.y - y) < 1.1 + r);
}
const rel = (x: number, y: number) => { const p = bild(x, y), m = bild(...LINDE); return { x: p.x - m.x, y: p.y - m.y }; };
/** sichtbarer Bereich in Spielpixeln */
export const RAHMEN = (() => { const m = bild(...LINDE); return { x0: m.x - 900, x1: m.x + 900, y0: m.y - 500, y1: m.y + 370 }; })();
/** Wald rundherum: hinten hohe Bäume, vorn nur Büsche, damit der Platz frei zu sehen ist */
export function dorfwald(): Zier[] {
  const r = wuerfel(77), l: Zier[] = [], baum = ['baum_1', 'baum_2', 'baum_1', 'baum_3', 'baum_2', 'baum_1', 'baum_4'];
  for (let i = 0; i < 6000 && l.length < 130; i++) {
    const x = -10 + r() * 40, y = -10 + r() * 40, p = rel(x, y), a = r(); if (Math.abs(p.x) > 1080 || p.y < -560 || p.y > 520) continue;
    const innen = Math.hypot((x - 10) / 6.4, (y - 10) / 6.4), vorn = p.y > 60 && Math.abs(p.x) < 760; if (innen < 1 || (innen < 1.5 && r() < .6) || besetzt(x, y, vorn ? .4 : .75) || l.some((q) => Math.hypot(q.x - x, q.y - y) < 1.25)) continue;
    const hoch = a < .74 && !vorn; if (vorn && r() < .55) continue; l.push({ id: 'w' + i, bild: hoch ? baum[Math.floor(r() * baum.length)] : ['busch', 'busch_2', 'busch_3', 'fels_2'][Math.floor(r() * 4)], x, y, gross: (hoch ? 1.02 : .72) + r() * .3 });
  }
  return l;
}
/** Kräuter und Blumen auf der Wiese. Zum Schluss kommt Unkraut zwischen den Steinen dazu: Es verschwindet mit der Stelle, zu der es gehört. */
export function dorfkraut(): (Zier & { stelle?: number })[] {
  const r = wuerfel(31), l: (Zier & { stelle?: number })[] = [];
  for (let i = 0; i < 3000 && l.length < 120; i++) { const x = -6 + r() * 32, y = -6 + r() * 32, p = rel(x, y); if (Math.abs(p.x) > 940 || Math.abs(p.y) > 520 || besetzt(x, y, .12) || l.some((q) => Math.hypot(q.x - x, q.y - y) < .9)) continue; l.push({ id: 'k' + i, bild: 'kraut_' + (1 + Math.floor(r() * 16)), x, y, gross: .85 + r() * .3 }); }
  STELLEN.forEach((s, n) => { const nahe = PFLASTER.filter(([x, y]) => Math.hypot(x - LINDE[0], y - LINDE[1]) > 1.5).sort((a, b) => Math.hypot(a[0] - s.x, a[1] - s.y) - Math.hypot(b[0] - s.x, b[1] - s.y)); for (const [x, y] of nahe.slice(0, 9)) l.push({ id: `u${n}.${x}.${y}`, bild: 'kraut_' + (1 + Math.floor(r() * 6)), x: x + (r() < .5 ? -.45 : .45), y: y + r() * .8 - .4, gross: .8 + r() * .25, stelle: n }); });
  return l;
}
