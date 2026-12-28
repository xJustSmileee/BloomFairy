// Ein Bot spielt viele Farmen durch. Niemand darf stecken bleiben.
import { describe, expect, it } from 'vitest';
import { belegt, neuerStand, platz } from '../src/regeln/kern';
import { Bot } from './bot';
import { gesund, S, T } from './hilfe';
describe('Durchspielen', () => {
  it('20 verschiedene Farmen, je 15 Minuten: steckt nie fest', () => {
    const e = Array.from({ length: 20 }, (_, i) => new Bot(neuerStand(T, i * 97 + 3), T).spiele(900_000, 4000, (s) => { expect(gesund(s)).toEqual([]); for (const o of ['ernte', 'lager'] as const) expect(belegt(s, o)).toBeLessThanOrEqual(platz(s, o)); }));
    console.log('Aufträge', e.map((x) => x.geliefert).join(' '), '| längste Pause (s)', e.map((x) => x.pause / S).join(' '), '| Level', e.map((x) => x.s.stufe).join(' '));
    for (const x of e) { expect(x.geliefert).toBeGreaterThan(12); expect(x.pause).toBeLessThan(300 * S); }
  }, 30_000);
});
