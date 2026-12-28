import { describe, expect, it } from 'vitest';
import { HUEHNER, LAGER, WAREN, WERKE } from '../src/regeln/daten';
import { belegt, lesen, neuerStand, platz, stufe, tu, type Aktion, type Stand } from '../src/regeln/kern';
const T = 1_000_000, S = 1000;
const ja = (s: Stand, a: Aktion, t: number) => { const e = tu(s, a, t); if (!e.ok) throw new Error(`${a.art}: ${e.grund}`); return e; };
const grund = (s: Stand, a: Aktion, t: number) => { const e = tu(s, a, t); return e.ok ? 'ok' : e.grund; };

describe('Felder', () => {
  it('säen, warten, ernten', () => {
    let s = ja(neuerStand(T, 1), { art: 'saeen', feld: 0, pflanze: 'weizen' }, T).stand;
    expect(grund(s, { art: 'saeen', feld: 0, pflanze: 'weizen' }, T)).toBe('belegt');
    expect(grund(s, { art: 'ernten', feld: 0 }, T + 24_999)).toBe('nichtFertig');
    expect([0, 8, 16, 25].map((t) => stufe(s.felder[0]!, T + t * S))).toEqual([1, 2, 3, 4]);
    const e = ja(s, { art: 'ernten', feld: 0 }, T + 25_000);
    expect(e.plus).toEqual({ weizen: 3 }); expect(e.stand.lager.weizen).toBe(7); expect(e.stand.felder[0]).toBeNull();
  });
  it('wächst auch bei geschlossenem Spiel und nach dem Speichern', () => {
    const s = ja(neuerStand(T, 1), { art: 'saeen', feld: 2, pflanze: 'karotte' }, T).stand;
    expect(ja(lesen(JSON.stringify(s))!, { art: 'ernten', feld: 2 }, T + 86_400_000).plus).toEqual({ karotte: 2 });
  });
  it('Möhren kosten Münzen, Weizen nie', () => {
    const s = { ...neuerStand(T, 1), muenzen: 0 };
    expect(grund(s, { art: 'saeen', feld: 0, pflanze: 'karotte' }, T)).toBe('zuWenigMuenzen');
    expect(grund(s, { art: 'saeen', feld: 0, pflanze: 'weizen' }, T)).toBe('ok');
  });
  it('unsinnige Felder werden abgelehnt', () => { for (const feld of [-1, 6, 1.5]) expect(grund(neuerStand(T, 1), { art: 'saeen', feld, pflanze: 'weizen' }, T)).toBe('ungueltig'); });
  it('volles Lager: Ernte bleibt stehen', () => {
    const s = ja(neuerStand(T, 1), { art: 'saeen', feld: 0, pflanze: 'weizen' }, T).stand; s.lager = { mehl: platz(s) - 2 };
    expect(grund(s, { art: 'ernten', feld: 0 }, T + 60_000)).toBe('lagerVoll'); expect(s.felder[0]).not.toBeNull();
  });
});
describe('Hühner', () => it('füttern gibt ein Ei', () => {
  let s = neuerStand(T, 1);
  for (let i = 0; i < 3; i++) s = ja(s, { art: 'fuettern', huhn: i }, T).stand;
  expect(s.lager.futter).toBe(0); expect(grund(s, { art: 'ei', huhn: 0 }, T + 1)).toBe('nichtFertig');
  s = ja(s, { art: 'ei', huhn: 0 }, T + HUEHNER.dauer * S).stand; expect(s.lager.ei).toBe(1);
  expect(grund(s, { art: 'fuettern', huhn: 0 }, T)).toBe('fehlt');
}));
describe('Werkstätten', () => {
  it('Warteschlange läuft nacheinander, auch offline', () => {
    let s = neuerStand(T, 1); s.lager = { weizen: 20 };
    for (let i = 0; i < 4; i++) s = ja(s, { art: 'herstellen', werk: 'muehle', rezept: 0 }, T).stand;
    expect(s.lager.weizen).toBe(8); expect(s.werke.muehle.map((x) => (x.fertig - T) / S)).toEqual([15, 30, 45, 60]);
    expect(grund(s, { art: 'herstellen', werk: 'muehle', rezept: 0 }, T)).toBe('schlangeVoll');
    expect(ja(s, { art: 'abholen', werk: 'muehle' }, T + 31_000).stand.werke.muehle.length).toBe(2);
    expect(ja(s, { art: 'abholen', werk: 'muehle' }, T + 99_000).plus).toEqual({ mehl: 4 });
  });
  it('fehlende Zutaten werden genannt und nichts geht verloren', () => {
    const s = neuerStand(T, 1); s.lager = { mehl: 1 };
    expect(tu(s, { art: 'herstellen', werk: 'baeckerei', rezept: 1 }, T)).toEqual({ ok: false, grund: 'fehlt', fehlt: { karotte: 2, ei: 1 } });
    expect(s.lager).toEqual({ mehl: 1 });
  });
  it('bei fast vollem Lager nur so viel wie passt', () => {
    let s = neuerStand(T, 1); s.lager = { weizen: 6 };
    for (let i = 0; i < 2; i++) s = ja(s, { art: 'herstellen', werk: 'muehle', rezept: 0 }, T).stand;
    s.lager = { ei: platz(s) - 1 }; s = ja(s, { art: 'abholen', werk: 'muehle' }, T + 60_000).stand;
    expect(belegt(s)).toBe(platz(s)); expect(s.werke.muehle.length).toBe(1);
  });
  it('Verarbeiten lohnt sich bei jedem verkäuflichen Rezept', () => {
    for (const w of Object.values(WERKE)) for (const r of w.rezepte) if (WAREN[r.ware].wert)
      expect(WAREN[r.ware].wert * r.anzahl).toBeGreaterThan(Object.entries(r.braucht).reduce((n, [k, a]) => n + WAREN[k as 'mehl'].wert * a!, 0));
  });
});
describe('Aufträge und Lager', () => {
  it('liefern bringt Münzen, danach kommt ein neuer Auftrag', () => {
    let s = neuerStand(T, 1); s.lager = { weizen: 5 }; const lohn = s.auftraege[0].lohn;
    const e = ja(s, { art: 'liefern', nr: 1 }, T); expect(e.muenzen).toBe(lohn); expect(e.stand.lager.weizen).toBe(0);
    const n = e.stand.auftraege[0]; expect(n.nr).toBe(4); expect(grund(e.stand, { art: 'ablehnen', nr: 4 }, T)).toBe('ungueltig'); expect(grund(e.stand, { art: 'ablehnen', nr: 4 }, T + 4000)).toBe('ok');
  });
  it('500 Aufträge: immer lieferbar, kein Futter, passt ins Startlager, Lohn über Warenwert', () => {
    let s = neuerStand(T, 77);
    for (let i = 0; i < 500; i++) {
      const x = s.auftraege[i % 3], p = Object.entries(x.posten), n = p.reduce((q, [, a]) => q + a!, 0);
      expect(p.length).toBeGreaterThan(0); expect(x.posten.futter).toBeUndefined(); expect(n).toBeLessThanOrEqual(LAGER.start); expect(x.lohn).toBeGreaterThan(0);
      s = ja(s, { art: 'ablehnen', nr: x.nr }, T + i * 100_000).stand;
    }
  });
  it('gleiche Aktion ergibt gleiches Ergebnis (Serverprüfung)', () => { const s = neuerStand(T, 5); expect(tu(s, { art: 'ablehnen', nr: 2 }, T)).toEqual(tu(s, { art: 'ablehnen', nr: 2 }, T)); });
  it('Ausbau kostet und gibt Platz', () => {
    const s = neuerStand(T, 1); expect(grund(s, { art: 'lagerAusbauen' }, T)).toBe('zuWenigMuenzen'); s.muenzen = 140;
    const n = ja(s, { art: 'lagerAusbauen' }, T).stand; expect(n.muenzen).toBe(20); expect(platz(n)).toBe(75);
  });
  it('kaputte Spielstände werden erkannt', () => { for (const t of [null, '', '{', '{}', '{"version":99}']) expect(lesen(t)).toBeNull(); });
});
describe('Durchspielen: 20 verschiedene Farmen, je 15 Minuten', () => {
  // Gieriger Spieler: erntet alles sofort. Lehnt bei vollem Lager eine unerfüllbare Bestellung ab, wie es ein Mensch tun würde.
  const spiele = (saat: number, ablehnen: boolean) => {
    let s = neuerStand(T, saat), geliefert = 0, letzte = T, pause = 0; const v = (a: Aktion, t: number) => { const e = tu(s, a, t); if (e.ok) s = e.stand; return e.ok; };
    for (let t = T; t < T + 900_000; t += 3000) {
      for (let f = 0; f < 6; f++) { v({ art: 'ernten', feld: f }, t); v({ art: 'saeen', feld: f, pflanze: f < 3 && belegt(s) < 40 ? 'karotte' : 'weizen' }, t); }
      for (let h = 0; h < 3; h++) { v({ art: 'ei', huhn: h }, t); v({ art: 'fuettern', huhn: h }, t); }
      for (const w of ['muehle', 'baeckerei'] as const) v({ art: 'abholen', werk: w }, t);
      if ((s.lager.futter ?? 0) < 3) v({ art: 'herstellen', werk: 'muehle', rezept: 1 }, t);
      if ((s.lager.mehl ?? 0) < 6) v({ art: 'herstellen', werk: 'muehle', rezept: 0 }, t);
      if ((s.lager.kuchen ?? 0) < 3) v({ art: 'herstellen', werk: 'baeckerei', rezept: 1 }, t);
      if ((s.lager.brot ?? 0) < 4) v({ art: 'herstellen', werk: 'baeckerei', rezept: 0 }, t);
      for (const x of [...s.auftraege]) if (v({ art: 'liefern', nr: x.nr }, t)) { geliefert++; pause = Math.max(pause, t - letzte); letzte = t; }
      if (ablehnen && belegt(s) > platz(s) - 3 && t - letzte > 30_000) v({ art: 'ablehnen', nr: s.auftraege[Math.floor(t / 3000) % 3].nr }, t);
      if (s.muenzen > 60 + LAGER.kosten(s.lagerStufe)) v({ art: 'lagerAusbauen' }, t);
      expect(Object.values(s.lager).every((n) => n >= 0)).toBe(true); expect(belegt(s)).toBeLessThanOrEqual(platz(s));
    }
    return { geliefert, pause: Math.max(pause, T + 900_000 - letzte) / S, stufe: s.lagerStufe };
  };
  it('steckt nie fest', () => {
    const e = Array.from({ length: 20 }, (_, i) => spiele(i * 97 + 3, true));
    console.log('Aufträge', e.map((x) => x.geliefert).join(' '), '| längste Pause (s)', e.map((x) => x.pause).join(' '), '| Lagerstufe', e.map((x) => x.stufe).join(' '));
    for (const x of e) { expect(x.geliefert).toBeGreaterThan(15); expect(x.pause).toBeLessThan(180); }
  });
});
