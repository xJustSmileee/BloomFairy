// Deko, Wege, Schönheit, Farmname
import { describe, expect, it } from 'vitest';
import { OBJEKTE, SCHOEN, type Typ } from '../src/regeln/daten';
import { blumen, dingVon, schoenBonus, schoenheit, tu } from '../src/regeln/kern';
import { freierPlatz } from '../src/regeln/kern';
import { gesund, grund, ja, reich, T } from './hilfe';
const deko = (Object.keys(OBJEKTE) as Typ[]).filter((t) => OBJEKTE[t].gruppe === 'deko' && OBJEKTE[t].preis(0) > 0);
describe('Deko', () => {
  it('alles lässt sich kaufen, einlagern und gratis wieder aufstellen', () => {
    for (const typ of deko) {
      const s = reich(40), p = freierPlatz(s, OBJEKTE[typ].b)!, e = ja(s, { art: 'kaufen', typ, ...p }), nr = e.stand.dinge.at(-1)!.nr; expect(-e.muenzen, typ).toBe(OBJEKTE[typ].preis(0)); expect(schoenheit(e.stand)).toBe(OBJEKTE[typ].schoen); expect(e.stand.dinge.at(-1)!.bau).toBeUndefined();
      const l = ja(e.stand, { art: 'einlagern', ding: nr }); expect(l.muenzen).toBe(0); expect(l.stand.kiste[typ]).toBe(1); expect(schoenheit(l.stand)).toBe(0); const w = ja(l.stand, { art: 'kaufen', typ, ...p }); expect(w.muenzen).toBe(0); expect(w.stand.kiste[typ]).toBeUndefined(); expect(gesund(w.stand)).toEqual([]);
      expect(grund(reich(OBJEKTE[typ].ab - 1 || 1), { art: 'kaufen', typ, ...p }), typ).toBe(OBJEKTE[typ].ab > 1 ? 'stufeZuNiedrig' : 'ok');
    }
  });
  it('Beete locken Bienen an, der Schönheitsaufschlag hat eine Grenze', () => {
    const s = reich(20); s.dinge.push({ nr: 800, typ: 'bienenstock', x: 24, y: 10, honig: null }); const b = dingVon(s, 800)!, vor = blumen(s, b); s.dinge.push({ nr: 801, typ: 'beet_rosen', x: 25, y: 10 }); expect(blumen(s, b)).toBe(vor + 1);
    expect(schoenBonus(s)).toBeLessThan(.02); for (let i = 0; i < 60; i++) s.dinge.push({ nr: 900 + i, typ: 'pavillon', x: 0, y: 0 }); expect(schoenBonus(s)).toBe(SCHOEN.bonus);
  });
});
describe('Farmname', () => {
  it('wird gesäubert und gekürzt', () => {
    const n = (name: string) => { const e = tu(reich(3), { art: 'umbenennen', name }, T); return e.ok ? e.stand.name : null; };
    expect(n('  Hof   Sonnenschein ')).toBe('Hof Sonnenschein'); expect(n('<b>"Hof"&</b>')).toBe('bHof/b'); expect(n('x'.repeat(99))!.length).toBe(20); expect(n('Grün & Süß')).toBe('Grün Süß'); expect(n('🌻'.repeat(30))).toBe('🌻'.repeat(20)); for (const q of ['', '   ', '<>', '\u0000\u200b']) expect(n(q), JSON.stringify(q)).toBeNull();
  });
});
