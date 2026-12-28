// Das ganze Land: 36 x 36 Felder in Parzellen von 6 x 6. x läuft nach rechts unten, y nach rechts oben.
import type { Material } from './material';
export const LAND = { groesse: 36, parzelle: 6, start: ['4,0', '5,0', '4,1', '5,1'] };
/** Kosten der nächsten Parzelle. n = so viele hat man schon dazugekauft */
export const landLevel = (n: number) => Math.min(48, 4 + Math.round(n * 1.35));
export const landPreis = (n: number) => Math.round(150 * (n + 1) ** 1.75 / 10) * 10;
export const landMaterial = (n: number) => Math.min(9, 1 + Math.floor(n * .45));
/** Was auf wildem Land steht. Es wird mit Werkzeug weggeräumt. */
export interface HindernisInfo { name: string; b: number; werkzeug: Material; ep: number; tun: string }
export const HINDERNISSE = {
  wildbaum: { name: 'Alter Baum', b: 1, werkzeug: 'saege', ep: 12, tun: 'Absägen' },
  gestruepp: { name: 'Gestrüpp', b: 1, werkzeug: 'axt', ep: 8, tun: 'Weghacken' },
  felsbrocken: { name: 'Felsbrocken', b: 1, werkzeug: 'donnerpulver', ep: 12, tun: 'Sprengen' },
  tuempel: { name: 'Tümpel', b: 2, werkzeug: 'schaufel', ep: 20, tun: 'Zuschütten' },
} satisfies Record<string, HindernisInfo>;
export type Hindernis = keyof typeof HINDERNISSE;
/** Jede Parzelle ist immer gleich bewachsen, egal in welchem Spielstand. */
export function wildwuchs(parzelle: string): { typ: Hindernis; x: number; y: number }[] {
  const [i, j] = parzelle.split(',').map(Number), p = LAND.parzelle, l: { typ: Hindernis; x: number; y: number }[] = []; let z = (1000 + i * 97 + j * 13) * 7919 % 2147483647;
  const w = () => (z = (z * 48271) % 2147483647) / 2147483647, voll = (x: number, y: number, b: number) => l.some((q) => { const c = HINDERNISSE[q.typ].b; return q.x < x + b && x < q.x + c && q.y < y + b && y < q.y + c; });
  for (let k = 0; k < 90 && l.length < 9; k++) {
    const a = w(), typ: Hindernis = !l.length && a < .45 ? 'tuempel' : a < .55 ? 'wildbaum' : a < .82 ? 'gestruepp' : 'felsbrocken', b = HINDERNISSE[typ].b, x = i * p + Math.floor(w() * (p - b + 1)), y = j * p + Math.floor(w() * (p - b + 1));
    if (!voll(x, y, b)) l.push({ typ, x, y });
  }
  return l;
}
