import { describe, expect, it } from 'vitest';
import { hinter, ordnen, type Flaeche } from '../src/regeln/reihenfolge';
const f = (id: string, x0: number, y0: number, b: number, h: number): Flaeche => ({ id, x0, y0, x1: x0 + b, y1: y0 + h });
const ids = (l: Flaeche[]) => ordnen(l).map((x) => x.id);
describe('Zeichenreihenfolge', () => {
  it('rechts unten liegt vorn, rechts oben hinten', () => { expect(ids([f('vorn', 2, 0, 1, 1), f('hinten', 0, 0, 1, 1)])).toEqual(['hinten', 'vorn']); expect(ids([f('vorn', 0, 0, 1, 1), f('hinten', 0, 1, 1, 1)])).toEqual(['hinten', 'vorn']); });
  it('langer Zaun: die Mitte allein wäre falsch', () => {
    // Der Zaun reicht weit nach vorn, sein Mittelpunkt liegt vor dem Huhn. Trotzdem steht das Huhn vor ihm.
    const zaun = f('zaun', 0, 5, 12, .2), huhn = f('huhn', 1, 4, .5, .5);
    expect((zaun.x0 + zaun.x1 - zaun.y0 - zaun.y1) > (huhn.x0 + huhn.x1 - huhn.y0 - huhn.y1)).toBe(true); expect(ids([huhn, zaun])).toEqual(['zaun', 'huhn']);
  });
  it('300 zufällige Karten ohne Überschneidung: jede Paarregel stimmt', () => {
    let z = 9; const r = (n: number) => { z = (z * 48271) % 2147483647; return z % n; };
    for (let k = 0; k < 300; k++) {
      const l: Flaeche[] = [];
      for (let i = 0; i < 40; i++) { const n = f('o' + i, r(14), r(14), 1 + r(4), 1 + r(4)); if (!l.some((q) => n.x0 < q.x1 && q.x0 < n.x1 && n.y0 < q.y1 && q.y0 < n.y1)) l.push(n); }
      const o = ordnen(l); expect(o.length).toBe(l.length);
      for (let i = 0; i < o.length; i++) for (let j = i + 1; j < o.length; j++) expect(hinter(o[j], o[i])).toBe(false);
    }
  });
});
