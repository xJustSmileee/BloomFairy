// Ein Bot spielt viele Farmen durch. Niemand darf stecken bleiben.
import { describe, expect, it } from 'vitest';
import { LAGER } from '../src/regeln/daten';
import { belegt, neuerStand, platz, tu, type Aktion } from '../src/regeln/kern';
import { alle, eins, gesund, S, T } from './hilfe';
describe('Durchspielen: 20 verschiedene Farmen, je 15 Minuten', () => {
  // Gieriger Spieler: erntet alles sofort. Lehnt bei vollem Lager eine unerfüllbare Bestellung ab, wie es ein Mensch tun würde.
  const spiele = (saat: number) => {
    let s = neuerStand(T, saat), geliefert = 0, letzte = T, pause = 0; const v = (a: Aktion, t: number) => { const e = tu(s, a, t); if (e.ok) s = e.stand; return e.ok; };
    const g = eins(s, 'gehege_huhn').nr, m = eins(s, 'muehle').nr, b = eins(s, 'baeckerei').nr;
    for (let t = T; t < T + 900_000; t += 3000) {
      alle(s, 'feld').forEach((f, i) => { v({ art: 'ernten', ding: f.nr }, t); v({ art: 'saeen', ding: f.nr, pflanze: i < 3 && belegt(s) < 40 ? 'karotte' : 'weizen' }, t); });
      for (let h = 0; h < 3; h++) { v({ art: 'einsammeln', ding: g, tier: h }, t); v({ art: 'fuettern', ding: g, tier: h }, t); }
      v({ art: 'abholen', ding: m }, t); v({ art: 'abholen', ding: b }, t);
      if ((s.lager.futter ?? 0) < 3) v({ art: 'herstellen', ding: m, ware: 'futter' }, t);
      if ((s.lager.mehl ?? 0) < 6) v({ art: 'herstellen', ding: m, ware: 'mehl' }, t);
      if ((s.lager.kuchen ?? 0) < 3) v({ art: 'herstellen', ding: b, ware: 'kuchen' }, t);
      if ((s.lager.brot ?? 0) < 4) v({ art: 'herstellen', ding: b, ware: 'brot' }, t);
      for (const x of [...s.auftraege]) if (v({ art: 'liefern', nr: x.nr }, t)) { geliefert++; pause = Math.max(pause, t - letzte); letzte = t; }
      if (belegt(s) > platz(s) - 3 && t - letzte > 30_000) v({ art: 'ablehnen', nr: s.auftraege[Math.floor(t / 3000) % 3].nr }, t);
      if (s.muenzen > 60 + LAGER.kosten(s.lagerStufe)) v({ art: 'lagerAusbauen' }, t);
      expect(gesund(s)).toEqual([]); expect(belegt(s)).toBeLessThanOrEqual(platz(s));
    }
    return { geliefert, pause: Math.max(pause, T + 900_000 - letzte) / S, stufe: s.stufe };
  };
  it('steckt nie fest', () => {
    const e = Array.from({ length: 20 }, (_, i) => spiele(i * 97 + 3));
    console.log('Aufträge', e.map((x) => x.geliefert).join(' '), '| längste Pause (s)', e.map((x) => x.pause).join(' '), '| Level', e.map((x) => x.stufe).join(' '));
    for (const x of e) { expect(x.geliefert).toBeGreaterThan(15); expect(x.pause).toBeLessThan(240); } // der Bot kauft keine weiteren Felder, obwohl die Bestellungen mit dem Level etwas größer werden
  });
});
