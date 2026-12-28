// Auftragsplätze, seltene Extras, Lieferschiff
import { describe, expect, it } from 'vitest';
import { SCHIFF, TAFEL, WAREN } from '../src/regeln/daten';
import { hat, tu, uhrFaellig, type Stand } from '../src/regeln/kern';
import { amSteg, kisteLohn, schiffBonus } from '../src/regeln/teile/schiff';
import { gesund, grund, H, ja, reich, T } from './hilfe';
const uhr = (s: Stand, t = T) => ja(s, { art: 'uhr' }, t).stand;
describe('Mehr Auftragsplätze', () => {
  it('wachsen mit dem Level von 3 bis 9, Zettel kommen von selbst dazu', () => { expect(TAFEL.plaetze(1)).toBe(3); expect(TAFEL.plaetze(60)).toBe(9); for (const n of [1, 9, 18, 60]) { const s = reich(n); if (n > 2) expect(uhrFaellig(s, T)).toBe(true); const q = uhr(s); expect(q.auftraege.length).toBe(TAFEL.plaetze(n)); expect(uhrFaellig(q, T)).toBe(false); } });
  it('seltene Extras kommen mit dem Lohn', () => {
    let s = uhr(reich(20)), t = T, n = 0; for (let i = 0; i < 300; i++) { t += H; const x = s.auftraege[i % 9]; if (x.extra || x.splitter) { n++; s.lager = { ...s.lager, ...x.posten }; const w = Object.keys(x.extra ?? {})[0] as keyof typeof WAREN | undefined, vor = w ? hat(s, w) : s.splitter; s = ja(s, { art: 'liefern', nr: x.nr }, t).stand; s = ja(s, { art: 'karrenLeeren' }, t + H / 2).stand; expect(w ? hat(s, w) : s.splitter).toBeGreaterThan(vor); } else s = ja(s, { art: 'ablehnen', nr: x.nr }, t).stand; }
    expect(n).toBeGreaterThan(15); expect(n).toBeLessThan(90);
  });
});
describe('Lieferschiff', () => {
  it('kommt erst ab seinem Level und fährt von selbst wieder', () => {
    expect(uhr(reich(SCHIFF.ab - 1)).schiff).toBeNull(); let s = uhr(reich(SCHIFF.ab)); expect(amSteg(s, T)).toBe(true); expect(s.schiff!.kisten.length).toBe(9);
    const bis = s.schiff!.bis; s = uhr(s, bis); expect(amSteg(s, bis)).toBe(false); expect(s.schiff!.ab).toBe(bis + SCHIFF.pause * 1000); expect(grund(s, { art: 'kisteFuellen', i: 0 }, bis)).toBe('ungueltig'); expect(grund(s, { art: 'schiffAblegen' }, bis)).toBe('ungueltig');
    s = uhr(s, bis + 500 * H); expect(amSteg(s, bis + 500 * H)).toBe(true); expect(s.schiff!.bis - s.schiff!.ab).toBe(SCHIFF.bleibt * 1000);
  });
  it('Kisten füllen, Bonus nur wenn alle voll sind', () => {
    let s = uhr(reich(25)); const f = s.schiff!; for (const q of f.kisten) s.lager[q.ware] = 999; const vor = s.splitter, bonus = schiffBonus(f);
    const halb = ja(ja(s, { art: 'kisteFuellen', i: 0 }).stand, { art: 'schiffAblegen' }); expect(halb.muenzen).toBe(0);
    for (const [i, q] of f.kisten.entries()) { const e = ja(s, { art: 'kisteFuellen', i }); expect(e.muenzen).toBe(kisteLohn(q)); expect(grund(e.stand, { art: 'kisteFuellen', i })).toBe('belegt'); s = e.stand; }
    for (const i of [-1, 9, .5]) expect(grund(s, { art: 'kisteFuellen', i })).toBe('ungueltig');
    const e = ja(s, { art: 'schiffAblegen' }); expect(e.muenzen).toBe(bonus); expect(e.stand.splitter).toBe(vor + SCHIFF.splitter); expect(Object.keys(e.plus).length).toBeGreaterThan(0); expect(gesund(e.stand)).toEqual([]); expect(grund(e.stand, { art: 'schiffAblegen' })).toBe('ungueltig');
  });
  it('gleiche Aktion, gleiches Ergebnis auch mit Uhr', () => { const s = reich(30); expect(tu(s, { art: 'uhr' }, T)).toEqual(tu(s, { art: 'uhr' }, T)); });
});
