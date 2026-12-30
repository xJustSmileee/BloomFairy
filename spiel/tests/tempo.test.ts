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
  it('Lindenwinkel bleibt ein kurzer Ausflug, die Farm die Hauptsache', () => {
    const { m, tage } = spieleTage('gemuetlich', 1, 38), f = m.fahrten, ab = m.dorfstufen[1], danach = tage.filter((t) => t.tag > ab);
    expect(gesund(m.s)).toEqual([]); expect(ab).toBeLessThanOrEqual(29); expect(m.dorfstufen[2] - ab).toBeLessThanOrEqual(1);
    expect(m.dorfstufen[5] - ab).toBeGreaterThanOrEqual(4); expect(m.dorfstufen[5] - ab).toBeLessThanOrEqual(10);
    expect(Math.max(...f.map((x) => x.s))).toBeLessThan(240); // höchstens vier Minuten je Besuch
    const dorf = f.reduce((n, x) => n + x.muenzen, 0) / danach.reduce((n, t) => n + t.verdient, 0); expect(dorf).toBeGreaterThan(.08); expect(dorf).toBeLessThan(.35);
    for (const t of danach) expect(Number(t.voll.split(' ')[1].split('/')[0]), `Lager an Tag ${t.tag}`).toBeGreaterThan(25); // die Gäste kaufen es nicht leer
    expect(m.s.ort.gehoert[6]).toBe(4);
  }, 90_000);
});
