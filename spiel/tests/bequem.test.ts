// Lieblingswaren schützen, letztes Rezept wiederholen, Umwandlung von Version 11
import { describe, expect, it } from 'vitest';
import { PRODUKTE } from '../src/regeln/daten';
import { hat, lesen, VERSION, type Aktion, type Stand } from '../src/regeln/kern';
import { eins, grund, H, ja, reich, S, T } from './hilfe';
const schutz = (s: Stand, ware: 'brot' | 'ei') => ja(s, { art: 'schuetzen', ware }).stand;
describe('Lieblingswaren', () => {
  const farm = () => { const s = reich(20); s.lager = { ...s.lager, brot: 9, ei: 9, weizen: 40 }; s.dinge.push({ nr: 900, typ: 'marktstand', x: 33, y: 1 }); s.auftraege = [{ nr: 800, posten: { brot: 1, ei: 1 }, lohn: 50, ep: 5, ab: T }]; s.besuch.gaeste = [{ nr: 801, wer: 0, ware: 'brot', menge: 2, preis: 30, spruch: 0, ab: T }]; s.schiff = { ab: T, bis: T + H, kisten: [{ ware: 'brot', menge: 1 }] }; return s; };
  const gaben: Extract<Aktion, { trotz?: true }>[] = [{ art: 'liefern', nr: 800 }, { art: 'besuchAnnehmen', nr: 801 }, { art: 'kisteFuellen', i: 0 }, { art: 'anbieten', ware: 'brot', menge: 1, preis: 20 }, { art: 'schenken', wer: 0, ware: 'brot' }];
  it('verlassen die Farm nur, wenn man es wirklich will', () => {
    const s = farm(), z = schutz(s, 'brot'); expect(z.schutz).toEqual(['brot']); z.markt.angebote = [];
    for (const a of gaben) { const p = a.art === 'anbieten' ? { ...a, preis: 1 } : a; if (a.art !== 'anbieten') { expect(grund(s, a), a.art).toBe('ok'); expect(grund(z, a), a.art).toBe('geschuetzt'); expect(hat(ja(z, { ...p, trotz: true }).stand, 'brot'), a.art).toBeLessThan(9); } }
    expect(schutz(z, 'brot').schutz).toEqual([]);
  });
  it('am Marktstand ebenso', () => { const z = schutz(farm(), 'brot'); let n = 0; for (let preis = 1; preis < 80; preis++) { const g = grund(z, { art: 'anbieten', ware: 'brot', menge: 1, preis }); expect(['ungueltig', 'geschuetzt']).toContain(g); if (g === 'geschuetzt') { n++; expect(grund(z, { art: 'anbieten', ware: 'brot', menge: 1, preis, trotz: true })).toBe('ok'); } } expect(n).toBeGreaterThan(0); });
  it('dürfen weiter verarbeitet werden, und Fehlendes wird zuerst gemeldet', () => {
    const s = farm(); s.schutz = ['weizen', 'brot']; const m = eins(s, 'muehle'); expect(grund(s, { art: 'herstellen', ding: m.nr, ware: 'mehl' })).toBe('ok'); s.lager.ei = 0; expect(grund(s, { art: 'liefern', nr: 800 })).toBe('fehlt');
  });
  it('nur echte Waren, kein Material und kein Unsinn', () => { const s = farm(); for (const ware of ['axt', 'quatsch', 'constructor'] as never[]) expect(['ungueltig', 'ok']).toContain(grund(s, { art: 'schuetzen', ware })); expect(grund(s, { art: 'schuetzen', ware: 'constructor' as never })).toBe('ungueltig'); expect(grund(s, { art: 'schuetzen', ware: 'quatsch' as never })).toBe('ungueltig'); });
});
describe('Noch einmal', () => {
  const mehl = (n: number, weizen: number) => { const s = reich(5); s.lager = { weizen }; const nr = eins(s, 'muehle').nr; let q = s; for (let i = 0; i < n; i++) q = ja(q, { art: 'herstellen', ding: nr, ware: 'mehl' }).stand; return { s: ja(q, { art: 'abholen', ding: nr }, T + H).stand, nr }; };
  const je = PRODUKTE.mehl.braucht.weizen;
  it('stellt dasselbe wieder ein', () => { const { s, nr } = mehl(3, je * 6), d = ja(s, { art: 'nochmal', ding: nr }, T + H).stand; expect(eins(d, 'muehle').arbeit!.map((x) => x.ware)).toEqual(['mehl', 'mehl', 'mehl']); expect(hat(d, 'weizen')).toBe(0); });
  it('nimmt so viel, wie reicht, und sagt sonst, was fehlt', () => { const a = mehl(3, je * 4); expect(eins(ja(a.s, { art: 'nochmal', ding: a.nr }, T + H).stand, 'muehle').arbeit!.length).toBe(1); const b = mehl(2, je * 2); expect(grund(b.s, { art: 'nochmal', ding: b.nr }, T + H)).toBe('fehlt'); });
  it('geht erst, wenn schon etwas eingesammelt wurde', () => { const s = reich(5); expect(grund(s, { art: 'nochmal', ding: eins(s, 'muehle').nr })).toBe('ungueltig'); expect(grund(s, { art: 'nochmal', ding: eins(s, 'feld').nr })).toBe('ungueltig'); });
});
it('Version 11: War Geschenk oder Rad schon bereit, bleibt es das', () => {
  const alt = (g: number, r: number) => { const { schutz: _, ...s } = reich(9); return lesen(JSON.stringify({ ...s, version: 11, geschenk: { ab: g, tag: 4 }, rad: { ab: r, feld: 3 } }), T)!; };
  for (const [g, r] of [[T + 5 * S, T - S], [T - S, T + 5 * S]]) { const s = alt(g, r); expect(s.version).toBe(VERSION); expect(s.geschenk).toEqual({ ab: T - S, tag: 4 }); expect(s.rad).toEqual({ feld: 3 }); expect(s.schutz).toEqual([]); expect(grund(s, { art: 'geschenkHolen' })).toBe('ok'); }
});
