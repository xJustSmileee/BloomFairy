// Land dazukaufen und aufräumen
import { describe, expect, it } from 'vitest';
import { HINDERNISSE, LAND, landLevel, landPreis, OBJEKTE, wildwuchs, type Typ, type Ware } from '../src/regeln/daten';
import { frei, freierPlatz, objektVon, type Stand } from '../src/regeln/kern';
import { gekauft, landFrei, landKosten } from '../src/regeln/teile/land';
import { gesund, grund, ja, reich } from './hilfe';
const alleParzellen = Array.from({ length: 36 }, (_, i) => `${i % 6},${Math.floor(i / 6)}`);
const voll = (s: Stand) => { s.lager = { ...s.lager, ...Object.fromEntries(Object.keys(landKosten(s).material).map((w) => [w, 99])) }; return s; };
describe('Land', () => {
  it('nur direkt neben eigenem Land, nur mit Level, Münzen und Material', () => {
    const s = reich(4); for (const p of ['0,0', '4,0', '6,0', '-1,0', '4,9', '4', '', 'x', '4,1,2']) expect(grund(s, { art: 'landKaufen', p }), p).toBe('ungueltig');
    expect(landFrei(s, '3,0')).toBe(true); expect(landFrei(s, '3,2')).toBe(false); expect(grund(s, { art: 'landKaufen', p: '3,0' })).toBe('fehlt'); voll(s);
    expect(grund({ ...s, stufe: 3 }, { art: 'landKaufen', p: '3,0' })).toBe('stufeZuNiedrig'); expect(grund({ ...s, muenzen: 0 }, { art: 'landKaufen', p: '3,0' })).toBe('zuWenigMuenzen');
    const e = ja(s, { art: 'landKaufen', p: '3,0' }); expect(e.muenzen).toBe(-landPreis(0)); expect(e.stand.land).toContain('3,0'); expect(grund(e.stand, { art: 'landKaufen', p: '3,0' })).toBe('ungueltig');
    expect(e.stand.dinge.length - s.dinge.length).toBe(wildwuchs('3,0').length); expect(landKosten(e.stand).muenzen).toBeGreaterThan(landPreis(0));
  });
  it('das ganze Land lässt sich kaufen und aufräumen', () => {
    let s = reich(60); let n = 0; while (gekauft(s) < 32 && n++ < 99) { const p = alleParzellen.find((q) => landFrei(s, q))!; s.muenzen = 1e6; s = ja(voll(s), { art: 'landKaufen', p }).stand; }
    expect(s.land.length).toBe(36); expect(gesund(s)).toEqual([]); expect(landLevel(31)).toBeLessThanOrEqual(50);
    for (const d of s.dinge.filter((x) => objektVon(x)?.hindernis)) { expect(grund(s, { art: 'verschieben', ding: d.nr, x: 24, y: 0 })).toBe('ungueltig'); const w = HINDERNISSE[objektVon(d)!.hindernis!].werkzeug; s.lager[w] = 0; expect(grund(s, { art: 'raeumen', ding: d.nr })).toBe('fehlt'); s.lager[w] = 1; const e = ja(s, { art: 'raeumen', ding: d.nr }); expect(e.ep).toBeGreaterThan(0); s = e.stand; expect(s.lager[w as Ware]).toBe(0); }
    expect(s.dinge.some((d) => objektVon(d)?.hindernis)).toBe(false); expect(grund(s, { art: 'raeumen', ding: s.dinge[0].nr })).toBe('ungueltig'); expect(freierPlatz(s, 3)).not.toBeNull();
  });
  it('Bewuchs liegt immer in seiner Parzelle und überschneidet sich nicht', () => {
    for (const p of alleParzellen) { const s = reich(1); s.land = [p]; s.dinge = []; const l = wildwuchs(p); expect(l).toEqual(wildwuchs(p)); expect(l.length).toBeGreaterThan(5); for (const [i, h] of l.entries()) { expect(frei(s, h.x, h.y, HINDERNISSE[h.typ].b), p).toBe(true); s.dinge.push({ nr: i, typ: h.typ as Typ, x: h.x, y: h.y }); } }
    expect(LAND.start.length).toBe(4);
  });
  it('Hindernisse kann man nicht kaufen', () => { for (const t of Object.keys(HINDERNISSE) as Typ[]) { expect(OBJEKTE[t].max(60)).toBe(0); expect(grund(reich(60), { art: 'kaufen', typ: t, x: 33, y: 2 })).toBe('genug'); } });
});
