// Lindenwinkel zum Hinfahren: Kutsche, Gäste, Läden, Ansehen, Geschichten, Begegnungen.
import { describe, expect, it } from 'vitest';
import { ANFANG, ANSEHEN, BEGEGNUNGEN, BEGEGNUNG_NAMEN, LAEDEN, OBJEKTE, ORT, ORT_PLATZ, WAREN, epBis, verkaeuflich, type Typ, type Ware } from '../src/regeln/daten';
import { lesen, neuesDing, tu, uhrFaellig, type Stand } from '../src/regeln/kern';
import { erfuellbar, heimAb, kannErzaehlen, ortFest, willErzaehlen } from '../src/regeln/teile/ort';
import { gesund, grund, H, ja, MIN, reich, S, T } from './hilfe';
/** Farm mit allen Werkstätten, Tieren und vollem Lager */
function gross(saat = 1): Stand {
  const s = reich(ORT.ab, saat); s.ep = 0; s.lagerStufe = 40; s.speicherStufe = 40; let x = 0;
  for (const [t, o] of Object.entries(OBJEKTE)) if (['werk', 'gehege', 'bienen', 'baum'].includes(o.gruppe) && !ANFANG.some((a) => a.typ === t)) { const d = neuesDing(s.naechsteNr++, t as Typ, (x % 7) * 3, 20 + Math.floor(x++ / 7) * 3, T); if (d.tiere) d.tiere = [null]; s.dinge.push(d); }
  for (const w of Object.keys(WAREN) as Ware[]) if (WAREN[w].ort !== 'kiste' && verkaeuflich(w)) s.lager[w] = 12; return s;
}
const los = (saat = 1) => ja(gross(saat), { art: 'kutscheFlott' }).stand, uhr = (s: Stand, t: number) => ja(s, { art: 'uhr' }, t).stand;
/** allen alles geben */
const bewirten = (s: Stand, t: number) => { for (const g of s.ort.gaeste) g.wunsch.forEach((w, i) => { if (!w.bis) { s = structuredClone(s); s.lager[w.ware] = 20; s = ja(s, { art: 'gastGeben', nr: g.nr, i }, t).stand; } }); return s; };

describe('Kutsche', () => {
  it('kommt mit Level 34, kostet Münzen und bringt gleich drei Gäste mit', () => {
    expect(grund(reich(ORT.ab - 1), { art: 'kutscheFlott' })).toBe('stufeZuNiedrig'); expect(grund({ ...reich(ORT.ab), muenzen: 5 }, { art: 'kutscheFlott' })).toBe('zuWenigMuenzen');
    const s = los(); expect(s.muenzen).toBe(1_000_000 - ORT.kutsche); expect(s.ort.gaeste).toHaveLength(3); expect(grund(s, { art: 'kutscheFlott' })).toBe('ungueltig'); expect(gesund(s)).toEqual([]);
    expect(BEGEGNUNGEN.brueder.wer.every((w) => s.ort.gaeste.some((g) => g.wer === w))).toBe(true);
  });
  it('vorher passiert im Dorf nichts', () => { const s = gross(); expect(grund(s, { art: 'ortRaeumen', stelle: 0 })).toBe('ungueltig'); expect(grund(s, { art: 'ortFeiern' })).toBe('ungueltig'); expect(uhr(s, T + 99 * H).ort.gaeste).toHaveLength(0); });
  it('bringt alle drei Stunden neue Gäste, aber nie mehr als Platz ist', () => {
    let s = los(); expect(uhr(s, T + ORT.takt * S - 1).ort.gaeste).toHaveLength(3); s = uhr(s, T + ORT.takt * S); expect(s.ort.gaeste).toHaveLength(5);
    s = uhr(s, T + 30 * 24 * H); expect(s.ort.gaeste).toHaveLength(5); expect(uhrFaellig(s, T + 30 * 24 * H)).toBe(false);
  });
  it('ist das Dorf voll, wartet die nächste Kutsche und kommt, sobald jemand heimfährt', () => {
    let s = uhr(los(), T + 9 * H); const t = T + 9 * H; expect(s.ort.gaeste).toHaveLength(5); const alt = s.ort.gaeste.map((g) => g.nr); s = bewirten(s, t); s = uhr(s, t + 10 * MIN);
    expect(s.ort.pakete).toBe(5); expect(s.ort.gaeste.length).toBeGreaterThan(0); expect(s.ort.gaeste.some((g) => alt.includes(g.nr))).toBe(false); expect(s.ort.ab).toBeGreaterThan(t + 2 * H); expect(gesund(s)).toEqual([]);
  });
});
describe('Gäste', () => {
  it('Münzen kommen sofort, danach genießt der Gast und lässt ein Päckchen da', () => {
    const s = los(), g = s.ort.gaeste[0], w = g.wunsch[0], e = ja(s, { art: 'gastGeben', nr: g.nr, i: 0 }); expect(e.muenzen).toBe(w.preis); expect(e.stand.lager[w.ware]).toBe(12 - w.menge); expect(e.stand.ort.punkte).toBe(ORT.punkte.wunsch);
    expect(grund(e.stand, { art: 'gastGeben', nr: g.nr, i: 0 })).toBe('ungueltig'); expect(grund(e.stand, { art: 'heimreise', nr: g.nr })).toBe('ungueltig');
    const bis = heimAb(e.stand.ort.gaeste[0]); expect(bis - T).toBeLessThanOrEqual(ORT.sitzen[1] * S); const n = uhr(e.stand, bis); expect(n.ort.pakete).toBe(1); expect(n.ort.gaeste.some((q) => q.nr === g.nr)).toBe(false);
    const p = ja(n, { art: 'paketeHolen' }, bis); expect(p.stand.ort.pakete).toBe(0); expect(Object.keys(p.plus)).toHaveLength(1); expect(p.stand.ort.punkte).toBe(ORT.punkte.wunsch + ORT.punkte.paket); expect(grund(p.stand, { art: 'paketeHolen' }, bis)).toBe('leer');
  });
  it('zahlen besser als die Auftragstafel, wollen wenig und nur, was es im Laden gibt', () => {
    let stueck = 0, n = 0, doppelt = 0, gaeste = 0; for (let saat = 1; saat < 60; saat++) { let s = los(saat); s.ort.stufe = 2; s = ja(s, { art: 'ladenOeffnen', laden: 'blueten' }).stand; s = uhr(s, T + 4 * H); for (const g of s.ort.gaeste) { if (g.ab > T) { gaeste++; if (g.wunsch.length > 1) doppelt++; } for (const w of g.wunsch) {
      expect(LAEDEN[w.laden].will).toContain(w.ware); const f = w.preis / (WAREN[w.ware].wert * w.menge); expect(f).toBeGreaterThan(1.3); expect(f).toBeLessThan(1.65); stueck += WAREN[w.ware].ort === 'ernte' ? w.menge / ORT.ernteMal : w.menge; n++; } } }
    expect(stueck / n).toBeLessThan(1.7); expect(doppelt / gaeste).toBeGreaterThan(.15); expect(doppelt / gaeste).toBeLessThan(.45);
  });
  it('wünschen sich nichts, wofür die Werkstatt fehlt, auch auf einer kleinen Farm', () => { const s = ja(reich(ORT.ab), { art: 'kutscheFlott' }).stand; for (const g of s.ort.gaeste) for (const w of g.wunsch) expect(['kuchen', 'kekse', 'brot', 'mehl']).toContain(w.ware); });
  it('fragen nicht nach geschützten Waren. Wird später etwas geschützt, fragt das Spiel nach.', () => {
    const s = gross(); s.schutz = LAEDEN.teehaus.will.filter((w) => w !== 'kekse' && w !== 'honig'); for (const g of ja(s, { art: 'kutscheFlott' }).stand.ort.gaeste) expect(['kekse', 'honig']).toContain(g.wunsch[0].ware);
    const t = los(), g = t.ort.gaeste[0]; t.schutz = [g.wunsch[0].ware]; expect(grund(t, { art: 'gastGeben', nr: g.nr, i: 0 })).toBe('geschuetzt'); expect(grund(t, { art: 'gastGeben', nr: g.nr, i: 0, trotz: true })).toBe('ok');
  });
  it('lassen sich freundlich heimschicken', () => { const s = los(), g = s.ort.gaeste[1], n = ja(s, { art: 'heimreise', nr: g.nr }).stand; expect(n.ort.gaeste).toHaveLength(2); expect(n.ort.pakete).toBe(0); expect(n.muenzen).toBe(s.muenzen); });
});
describe('Läden und Ansehen', () => {
  it('der Platz ist frei, und beim ersten Besuch gibt es schon das erste Fest', () => {
    let s = los(); for (let i = 0; i < ORT_PLATZ; i++) s = ja(s, { art: 'ortRaeumen', stelle: i }).stand; expect(grund(s, { art: 'ortRaeumen', stelle: 0 })).toBe('ungueltig'); expect(grund(s, { art: 'ortRaeumen', stelle: ORT_PLATZ })).toBe('ungueltig');
    expect(ortFest(s)).toBe(false); s = bewirten(s, T); expect(ortFest(s)).toBe(true); const e = ja(s, { art: 'ortFeiern' }); expect(e.stand.ort.stufe).toBe(2); expect(e.splitter).toBe(ANSEHEN[1].lohn.splitter); expect(grund(e.stand, { art: 'ortFeiern' })).toBe('nichtFertig');
  });
  it('die Blütenstube öffnet mit Ansehen und Münzen', () => {
    const s = los(); expect(grund(s, { art: 'ladenOeffnen', laden: 'blueten' })).toBe('stufeZuNiedrig'); s.ort.stufe = 2; const e = ja(s, { art: 'ladenOeffnen', laden: 'blueten' }); expect(e.muenzen).toBeLessThanOrEqual(-LAEDEN.blueten.preis); expect(e.stand.ort.gaeste.some((g) => g.wunsch.some((w) => w.laden === 'blueten'))).toBe(true);
    expect(grund(e.stand, { art: 'ladenOeffnen', laden: 'blueten' })).toBe('ungueltig'); expect(grund(s, { art: 'ladenOeffnen', laden: 'quatsch' as 'blueten' })).toBe('ungueltig');
  });
  it('Stufen steigen, die letzte Stufe hört einfach auf', () => { const s = los(); s.ort.punkte = 99999; let n = s; for (let i = 1; i < ANSEHEN.length; i++) n = ja(n, { art: 'ortFeiern' }).stand; expect(n.ort.stufe).toBe(ANSEHEN.length); expect(grund(n, { art: 'ortFeiern' })).toBe('nichtFertig'); expect(uhr(n, T + 9 * H).ort.gaeste).toHaveLength(6); });
});
describe('Geschichten und Begegnungen', () => {
  it('Nuri erzählt beim 1., 3., 6. und 10. Besuch weiter', () => {
    const s = los(); expect(willErzaehlen(s, 6)).toBe(true); let n = ja(s, { art: 'erzaehlen', wer: 6 }).stand; expect(willErzaehlen(n, 6)).toBe(false); expect(grund(n, { art: 'erzaehlen', wer: 6 })).toBe('ungueltig'); expect(grund(n, { art: 'erzaehlen', wer: 3 })).toBe('ungueltig');
    const zahlen = [0, 1, 2, 3, 4, 5, 8, 9, 30].map((b) => { n = structuredClone(n); n.ort.besuche[6] = b; return kannErzaehlen(n, 6); }); expect(zahlen).toEqual([1, 1, 2, 2, 2, 3, 3, 4, 4]);
  });
  it('eine Begegnung braucht beide Gäste und zählt einmal', () => { const s = los(), n = ja(s, { art: 'begegnen', id: 'brueder' }).stand; expect(n.staub).toBe(s.staub + 5); expect(grund(n, { art: 'begegnen', id: 'brueder' })).toBe('ungueltig'); expect(grund(s, { art: 'begegnen', id: 'stille' })).toBe('ungueltig'); });
  it('wer regelmäßig vorbeischaut, erlebt alle Begegnungen und hört Nuris ganze Geschichte', () => {
    for (const saat of [1, 2, 3]) { let s = los(saat), t = T; for (let i = 0; i < 60; i++) { for (const b of BEGEGNUNG_NAMEN) if (grund(s, { art: 'begegnen', id: b }, t) === 'ok') s = ja(s, { art: 'begegnen', id: b }, t).stand; s = bewirten(s, t); t += 8 * H; s = uhr(s, t); expect(gesund(s)).toEqual([]); }
      expect(Object.keys(s.ort.treffen)).toHaveLength(BEGEGNUNG_NAMEN.length); expect(s.ort.besuche[6]).toBeGreaterThanOrEqual(10); }
  });
});
describe('Spielstand', () => {
  it('Version 12 bekommt ein leeres Dorf dazu', () => { const s = gross() as unknown as Record<string, unknown>; delete s.ort; s.version = 12; const n = lesen(JSON.stringify(s), T)!; expect(n.version).toBe(13); expect(n.ort.flott).toBe(false); expect(n.dinge.length).toBe((s.dinge as unknown[]).length); });
  it('überlebt Speichern, Kaputtes wird repariert', () => {
    const s = bewirten(los(), T); expect(lesen(JSON.stringify(s), T)!.ort).toEqual(s.ort); const k = JSON.parse(JSON.stringify(s)); k.ort.gaeste.push({ nr: 1 }, null, k.ort.gaeste[0]); k.ort.platz = ['x', 3, 99]; k.ort.stufe = 77; k.ort.laeden = { quatsch: 1 }; k.ort.pakete = -4; k.ort.treffen = 5;
    const n = lesen(JSON.stringify(k), T)!; expect(n.ort.gaeste).toHaveLength(3); expect(n.ort.platz).toEqual([3]); expect(n.ort.laeden).toEqual({ teehaus: 1 }); expect(gesund(n)).toEqual([]);
    for (const q of [null, 5, [], {}]) { const m = lesen(JSON.stringify({ ...k, ort: q }), T)!; expect(gesund(m)).toEqual([]); expect(tu(m, { art: 'uhr' }, T + H).ok).toBe(true); }
  });
  it('Level steigen im Dorf wie überall', () => { const s = los(); s.ep = epBis(ORT.ab) - 1; const g = s.ort.gaeste[0]; expect(ja(s, { art: 'gastGeben', nr: g.nr, i: 0 }).aufstieg).toEqual([ORT.ab + 1]); });
  it('beim ersten Besuch kann man gleich helfen, wenn etwas Passendes im Lager liegt', () => {
    for (let i = 1; i < 30; i++) { const s = gross(i); for (const w of LAEDEN.teehaus.will) s.lager[w] = 1; expect(erfuellbar(ja(s, { art: 'kutscheFlott' }).stand)).toBe(3); }
  });
});
