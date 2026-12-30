// Kleine Wunder: Was ist schon da, was fehlt noch? Und merken, was der Spieler erlebt hat.
import { WUNDER, WUNDER_LISTE, kantenlaengeVon, objekt, type Muster, type Wunder, type WunderId } from '../daten';
import type { Regeln } from '../kontext';
import type { Ding, Stand } from '../stand';
export type WunderAktion = { art: 'wunderErlebt'; id: WunderId };
const passt = (d: Ding, m: Muster) => !d.bau && (m === 'bluete' || m === 'weg' ? !!objekt(d.typ)?.[m] : d.typ === m);
/** freie Felder zwischen zwei Dingen, 0 = sie berühren sich, auch über Eck */
export function luecke(a: Ding, b: Ding): number {
  const p = kantenlaengeVon(a.typ), q = kantenlaengeVon(b.typ); return Math.max(0, a.x - b.x - q, b.x - a.x - p, a.y - b.y - q, b.y - a.y - p);
}
export interface Lage { /** alles steht bereit, es fehlt höchstens noch die Tageszeit */ bereit: boolean; /** hier passiert es, und wer noch mitspielt */ haupt?: Ding; partner: Ding[]; hinweis: string }
/** Wie weit ist der Spieler mit diesem Wunder? */
export function lage(s: Stand, id: WunderId, jetzt: number): Lage {
  const w: Wunder = WUNDER[id], haupt = s.dinge.filter((d) => passt(d, w.haupt)); let best: Lage & { n: number } = { bereit: false, partner: [], hinweis: w.raetsel, n: -1 };
  if (!haupt.length && w.halb && w.dabei?.some((q) => s.dinge.some((d) => passt(d, q.was)))) return { bereit: false, partner: [], hinweis: w.halb };
  for (const h of haupt) {
    let hinweis = '', n = 0; const partner: Ding[] = [];
    for (const q of w.dabei ?? []) { const p = s.dinge.filter((d) => d !== h && passt(d, q.was) && luecke(h, d) <= q.weit).sort((a, b) => luecke(h, a) - luecke(h, b))[0]; if (p) { partner.push(p); n++; } else hinweis ||= q.fehlt; }
    if (w.satt && (h.tiere ?? []).filter((t) => t && t.fertig > jetzt).length < w.satt.n) hinweis ||= w.satt.fehlt;
    if (w.arbeitet && !h.arbeit?.some((a) => a.fertig > jetzt)) hinweis ||= w.arbeitet.fehlt;
    if (!hinweis) return { bereit: true, haupt: h, partner, hinweis: '' };
    if (n > best.n) best = { bereit: false, haupt: h, partner, hinweis, n };
  }
  return best;
}
export const erlebt = (s: Stand) => WUNDER_LISTE.filter((id) => s.wunder[id]).length;
export const wunder: Regeln<WunderAktion> = {
  wunderErlebt(k, a) {
    if (!Object.hasOwn(WUNDER, a.id)) return 'ungueltig'; if (k.s.wunder[a.id]) return 'belegt'; if (!lage(k.s, a.id, k.jetzt).bereit) return 'nichtFertig';
    k.s.wunder[a.id] = { ab: k.jetzt }; k.zaehle('wunder');
  },
};
