// Besucher, Marktstand, Zeitung und die Frage: kann man durch Kaufen und Verkaufen endlos reich werden?
import { describe, expect, it } from 'vitest';
import { BESUCH, eintraege, MARKT, SCHIFF, SCHOEN, WAREN, ZEITUNG, type Ware } from '../src/regeln/daten';
import { hat, type Stand } from '../src/regeln/kern';
import { preisSpanne } from '../src/regeln/teile/markt';
import { gesund, grund, H, ja, reich, T } from './hilfe';
const uhr = (s: Stand, t = T) => ja(s, { art: 'uhr' }, t).stand;
const mitMarkt = (stufe: number, saat = 1) => { const s = reich(stufe, saat); s.dinge.push({ nr: s.naechsteNr++, typ: 'marktstand', x: 33, y: 1 }); s.lagerStufe = s.speicherStufe = 40; return uhr(s); };
describe('Besucher', () => {
  it('kommen ab ihrem Level, höchstens drei, auch nach langer Pause', () => { expect(uhr(reich(2), T + 99 * H).besuch.gaeste.length).toBe(0); const s = uhr(uhr(reich(5)), T + 500 * H); expect(s.besuch.gaeste.length).toBe(3); expect(new Set(s.besuch.gaeste.map((g) => g.wer)).size).toBe(3); expect(uhr(s, T + 999 * H).besuch.gaeste).toEqual(s.besuch.gaeste); });
  it('annehmen, ablehnen, danach kommt später jemand Neues', () => {
    const s = uhr(uhr(reich(12)), T + 9 * H), [g, h] = s.besuch.gaeste, t = T + 9 * H; s.lager = {}; expect(grund(s, { art: 'besuchAnnehmen', nr: g.nr }, t)).toBe('fehlt'); s.lager = { [g.ware]: g.menge };
    const e = ja(s, { art: 'besuchAnnehmen', nr: g.nr }, t); expect(e.muenzen).toBe(g.preis); expect(e.ep).toBeGreaterThan(0); expect(hat(e.stand, g.ware)).toBe(0); expect(grund(e.stand, { art: 'besuchAnnehmen', nr: g.nr }, t)).toBe('ungueltig');
    const f = ja(e.stand, { art: 'besuchAblehnen', nr: h.nr }, t); expect(f.muenzen).toBe(0); expect(f.stand.besuch.gaeste.length).toBe(1); expect(f.stand.besuch.ab).toBeGreaterThan(t); expect(uhr(f.stand, t + H).besuch.gaeste.length).toBe(3);
  });
});
describe('Marktstand', () => {
  it('anbieten, verkauft sich auch offline, Münzen abholen', () => {
    let s = mitMarkt(10); s.lager = { brot: 20 }; const p = preisSpanne('brot', 5); s = ja(s, { art: 'anbieten', ware: 'brot', menge: 5, preis: p.normal }).stand; expect(hat(s, 'brot')).toBe(15); const q = s.markt.angebote[0];
    const zurueck = ja(s, { art: 'marktHolen', nr: q.nr }, q.fertig - 1); expect(zurueck.muenzen).toBe(0); expect(hat(zurueck.stand, 'brot')).toBe(20);
    const e = ja(s, { art: 'marktHolen', nr: q.nr }, q.fertig + 99 * H); expect(e.muenzen).toBe(p.normal); expect(e.stand.markt.angebote).toEqual([]); expect(grund(e.stand, { art: 'marktHolen', nr: q.nr })).toBe('ungueltig');
  });
  it('unmögliche Angebote gehen nicht', () => {
    const s = mitMarkt(10); s.lager = { brot: 50, futter: 5, axt: 5 }; const p = preisSpanne('brot', 1);
    for (const [ware, menge, preis] of [['brot', 0, 1], ['brot', -3, 20], ['brot', 11, 200], ['brot', 1.5, 30], ['brot', 1, p.bis + 1], ['brot', 1, p.von - 1], ['brot', 1, 22.5], ['futter', 1, 1], ['axt', 1, 1], ['quatsch', 1, 1]] as const) expect(grund(s, { art: 'anbieten', ware: ware as Ware, menge, preis }), `${ware} ${menge} ${preis}`).toBe('ungueltig');
    expect(grund(reich(10), { art: 'anbieten', ware: 'brot', menge: 1, preis: 22 })).toBe('ungueltig'); let v = s; for (let i = 0; i < MARKT.plaetze; i++) v = ja(v, { art: 'anbieten', ware: 'brot', menge: 1, preis: p.normal }).stand; expect(grund(v, { art: 'anbieten', ware: 'brot', menge: 1, preis: p.normal })).toBe('schlangeVoll');
    while (v.markt.plaetze < MARKT.max) v = ja(v, { art: 'marktPlatz' }).stand; expect(grund(v, { art: 'marktPlatz' })).toBe('genug');
  });
  it('billig geht schneller weg als teuer', () => { const s = mitMarkt(10), d = (preis: number) => { let n = 0; for (let i = 0; i < 40; i++) { const q = structuredClone(s); q.saat = i * 99; q.lager = { brot: 9 }; const a = ja(q, { art: 'anbieten', ware: 'brot', menge: 5, preis }).stand.markt.angebote[0]; n += a.fertig - a.ab; } return n; }, p = preisSpanne('brot', 5); expect(d(p.von)).toBeLessThan(d(p.normal) / 3); expect(d(p.bis)).toBeGreaterThan(d(p.normal) * 3); });
  it('Zeitung: kaufen geht einmal, sie erneuert sich', () => {
    const s = mitMarkt(25), z = s.zeitung!; expect(z.angebote.length).toBe(ZEITUNG.anzeigen); expect(new Set(z.angebote.map((a) => a.von)).size).toBe(z.angebote.length); const e = ja(s, { art: 'zeitungKaufen', i: 0 }); expect(-e.muenzen).toBe(z.angebote[0].preis); expect(e.stand.lager[z.angebote[0].ware]).toBeGreaterThanOrEqual(z.angebote[0].menge);
    expect(grund(e.stand, { art: 'zeitungKaufen', i: 0 })).toBe('belegt'); for (const i of [-1, 99, .5]) expect(grund(s, { art: 'zeitungKaufen', i })).toBe('ungueltig'); expect(grund({ ...s, muenzen: 0 }, { art: 'zeitungKaufen', i: 1 })).toBe('zuWenigMuenzen'); expect(uhr(s, z.bis).zeitung!.angebote).not.toEqual(z.angebote); expect(gesund(e.stand)).toEqual([]);
  });
});
describe('Keine Endlosgewinne', () => {
  it('Einkaufen ist immer teurer als jeder Verkaufsweg', () => {
    const verkauf = Math.max(MARKT.faktor[1], BESUCH.faktor[1] * (1 + SCHOEN.bonus), 1.4, SCHIFF.kiste + SCHIFF.bonus); expect(ZEITUNG.faktor[0]).toBeGreaterThan(verkauf);
    for (let i = 0; i < 40; i++) for (const a of mitMarkt(5 + i, i).zeitung!.angebote) if (WAREN[a.ware].wert) expect(a.preis, a.ware).toBeGreaterThan(preisSpanne(a.ware, a.menge).bis);
  });
  it('Bestellungen zahlen nie mehr als das 1,4-fache', () => { const s = uhr(reich(40)); for (const a of s.auftraege) expect(a.lohn).toBeLessThanOrEqual(Math.ceil(eintraege(a.posten).reduce((n, [w, k]) => n + WAREN[w].wert * k, 0) * 1.4)); });
});
