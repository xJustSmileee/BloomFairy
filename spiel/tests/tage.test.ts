// Viele simulierte Tage in jedem Levelbereich: fünfmal am Tag eine Viertelstunde spielen, dazwischen Pause.
import { describe, expect, it } from 'vitest';
import { belegt, neuerStand, platz, type Stand } from '../src/regeln/kern';
import { Bot } from './bot';
import { gesund, H, MIN, T } from './hilfe';
function start(stufe: number): Stand { const s = neuerStand(T, stufe * 7 + 1); if (stufe > 1) Object.assign(s, { stufe, muenzen: stufe * 2500, lagerStufe: Math.round(stufe / 2), speicherStufe: Math.round(stufe / 2), land: [...new Set([...neuerStand(T, 1).land, ...Array.from({ length: 36 }, (_, i) => `${5 - i % 6},${Math.floor(i / 6)}`).slice(0, Math.round(stufe / 2))])] }); return s; }
describe('Viele Tage', () => {
  for (const [stufe, tage, mehr] of [[1, 5, 12], [15, 4, 1], [30, 4, 1], [48, 4, 0]] as const) it(`ab Level ${stufe}: ${tage} Tage, niemand bleibt stecken`, () => {
    const b = new Bot(start(stufe), T);
    for (let tag = 0; tag < tage; tag++) {
      const vor = b.geliefert, verdient = b.s.zaehler.muenzen ?? 0;
      for (let i = 0; i < 5; i++) { b.letzte = b.t; b.spiele(15 * MIN, 45_000); expect(gesund(b.s)).toEqual([]); for (const o of ['ernte', 'lager'] as const) expect(belegt(b.s, o)).toBeLessThanOrEqual(platz(b.s, o)); b.t += i < 4 ? 2.75 * H : 10 * H; }
      expect(b.geliefert - vor, `Tag ${tag + 1}`).toBeGreaterThan(4); expect((b.s.zaehler.muenzen ?? 0) - verdient, `Tag ${tag + 1}`).toBeGreaterThan(500);
    }
    expect(b.s.stufe - stufe).toBeGreaterThanOrEqual(mehr); expect(b.s.land.length).toBeLessThanOrEqual(36);
  }, 40_000);
});
