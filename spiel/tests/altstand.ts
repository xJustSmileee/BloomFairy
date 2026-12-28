// Prüft einen echten alten Spielstand: umwandeln, nichts verlieren, weiterspielen.
import { expect } from 'vitest';
import { belegt, lesen, platz, VERSION } from '../src/regeln/kern';
import type { Ware } from '../src/regeln/daten';
import { Bot } from './bot';
import { alle, gesund, H, T } from './hilfe';
export function altstand(n: string, alt: { lager: object }) {
  const jetzt = Math.max(T, ...JSON.stringify(alt).match(/"(?:ab|zuletzt)":\d+/g)!.map((x) => Number(x.split(':')[1]))), s = lesen(JSON.stringify(alt), jetzt)!; expect(s, n).not.toBeNull(); expect(s.version).toBe(VERSION); expect(gesund(s), n).toEqual([]); expect(alle(s, 'kornspeicher').length + (s.kiste.kornspeicher ?? 0)).toBe(1);
  for (const [w, a] of Object.entries(alt.lager)) expect(s.lager[w as Ware], w).toBe(a); for (const o of ['ernte', 'lager'] as const) expect(belegt(s, o)).toBeLessThanOrEqual(platz(s, o));
  const b = new Bot(s, jetzt).spiele(3 * H, 10_000); expect(b.geliefert, n).toBeGreaterThan(20); expect(gesund(b.s), n).toEqual([]);
}
