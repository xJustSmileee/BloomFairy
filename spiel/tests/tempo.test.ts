// Bewacht das Spieltempo: Ein gemütlicher Spieler soll weder warten noch auf einem Berg unbezahlter Gebäude sitzen.
import { describe, expect, it } from 'vitest';
import { spieleTage } from './tempo';
import { gesund } from './hilfe';
describe('Spieltempo', () => {
  for (const saat of [1, 2]) it(`eine gemütliche Woche, Farm ${saat}`, () => {
    const { m, tage } = spieleTage('gemuetlich', saat, 7), leer = (von: number, bis: number) => { let r = 0, a = 0; for (let i = von; i <= bis; i++) { r += m.je[i]?.ruhig ?? 0; a += m.je[i]?.aktiv ?? 0; } return r / Math.max(1, a); };
    expect(gesund(m.s)).toEqual([]);
    expect(tage[0].stufe).toBeGreaterThanOrEqual(8); expect(tage[0].stufe).toBeLessThanOrEqual(13); expect(tage[6].stufe).toBeGreaterThanOrEqual(17); expect(tage[6].stufe).toBeLessThanOrEqual(24);
    for (const t of tage) expect(t.offen.split(' ').filter(Boolean).length, `Tag ${t.tag}: ${t.offen}`).toBeLessThanOrEqual(4);
    expect(leer(1, 5)).toBeLessThan(.2); expect(leer(6, 9)).toBeLessThan(.3); expect(leer(10, 30)).toBeLessThan(.08); // seit alles Futter aus der eigenen Futtermühle kommt, ist man um Level 14 einmal kurz mit allem fertig
    expect(m.laengste).toBeLessThan(75_000);
  }, 40_000);
});
