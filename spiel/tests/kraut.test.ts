import { expect, test } from 'vitest';
import { imWeg, wiesenkraut } from '../src/welt/karte';
const feld = [{ id: 'a', x0: 10, x1: 11, y0: 10, y1: 11 }];
test('Kräuter weichen allem, was gebaut ist, auch wenn nur Rand oder Spitze anstößt', () => {
  expect(imWeg(10.5, 10.5, 1, feld)).toBe(true);
  expect(imWeg(10.5, 11.05, 1, feld)).toBe(true);   // Fuß am hinteren Rand
  expect(imWeg(11.3, 10.3, 1, feld)).toBe(true);    // davor, die Spitze ragt ins Feld
  expect(imWeg(10.5, 11.16, 1, feld)).toBe(true);   // knapp dahinter, der Grasrand des Ackers schnitte den Fuß ab
  expect(imWeg(9.2, 11.9, 1, feld)).toBe(false);
  expect(imWeg(12.5, 9, 1, feld)).toBe(false);
});
test('auf einer leeren Wiese steht alles', () => { const k = wiesenkraut(); expect(k.length).toBeGreaterThan(300); expect(k.some((z) => imWeg(z.x, z.y, z.gross, []))).toBe(false); });
