// Wochenaufgaben, Jahreszeiten, Angelsee
import { describe, expect, it } from 'vitest';
import { AUFGABEN, FISCHE, SAISON, SAISON_ZIELE, SAISONS, SEE_REGELN, saisonVon, WAREN, WOCHE, type Fisch } from '../src/regeln/daten';
import { moeglich, zeitHeilen, type Stand } from '../src/regeln/kern';
import { geschafft, naechsterMontag, wocheFertig } from '../src/regeln/teile/aufgaben';
import { bestellbar } from '../src/regeln/teile/auftraege';
import { gesund, grund, H, ja, MIN, reich, S, T } from './hilfe';
const TAG = 24 * H, uhr = (s: Stand, t = T) => ja(s, { art: 'uhr' }, t).stand;
describe('Wochenaufgaben', () => {
  it('fünf verschiedene, neue immer am Montag', () => {
    expect(uhr(reich(3)).woche).toBeNull(); const s = uhr(reich(20)), w = s.woche!; expect(w.aufgaben.length).toBe(WOCHE.anzahl); expect(new Set(w.aufgaben.map((a) => a.id)).size).toBe(WOCHE.anzahl);
    expect(new Date(w.bis).getUTCDay()).toBe(1); expect(w.bis).toBeGreaterThan(T); expect(w.bis - T).toBeLessThanOrEqual(7 * TAG); expect(naechsterMontag(w.bis)).toBe(w.bis + 7 * TAG); expect(naechsterMontag(w.bis - 1)).toBe(w.bis);
    for (let i = 0; i < 40; i++) for (const a of uhr(reich(20, i)).woche!.aufgaben) { expect(['graben', 'verkauft']).not.toContain(a.id); expect(a.ziel).toBeGreaterThan(0); expect(Number.isInteger(a.ziel)).toBe(true); }
    expect(uhr(s, w.bis - 1).woche).toEqual(w); expect(uhr(s, w.bis + 30 * TAG).woche!.bis).toBeGreaterThan(w.bis + 30 * TAG);
  });
  it('zählt erst ab Wochenbeginn, jede Belohnung nur einmal, Fertiges verfällt nicht', () => {
    let s = reich(20); s.zaehler = Object.fromEntries(Object.keys(AUFGABEN).map((k) => [k, 5000])); s = uhr(s); for (const a of s.woche!.aufgaben) expect(geschafft(s, a)).toBe(0); expect(grund(s, { art: 'aufgabeHolen', i: 0 })).toBe('nichtFertig'); for (const i of [-1, 9, .5]) expect(grund(s, { art: 'aufgabeHolen', i })).toBe('ungueltig');
    for (const a of s.woche!.aufgaben) s.zaehler[a.id] = a.start + a.ziel; const offen = structuredClone(s);
    for (let i = 0; i < WOCHE.anzahl; i++) { expect(grund(s, { art: 'wocheHolen' })).toBe('nichtFertig'); const e = ja(s, { art: 'aufgabeHolen', i }); expect(e.splitter).toBeGreaterThanOrEqual(2); s = e.stand; expect(grund(s, { art: 'aufgabeHolen', i })).toBe('ungueltig'); }
    expect(wocheFertig(s)).toBe(true); const e = ja(s, { art: 'wocheHolen' }); expect(e.splitter).toBe(6); expect(grund(e.stand, { art: 'wocheHolen' })).toBe('nichtFertig');
    const spaet = uhr(offen, offen.woche!.bis + TAG); expect(spaet.splitter - offen.splitter).toBeGreaterThanOrEqual(WOCHE.anzahl * 2 + 6); expect(spaet.woche!.aufgaben.some((a) => a.geholt)).toBe(false); expect(spaet.zaehler.woche).toBe(5005 - 5000 + (offen.zaehler.woche ?? 0));
  });
});
describe('Jahreszeiten', () => {
  const am = (m: number) => Date.UTC(2026, m, 15);
  it('Zeichen gehören zur aktuellen Jahreszeit, Preise bleiben für immer abholbar', () => {
    expect([0, 3, 6, 9, 11].map((m) => saisonVon(am(m)))).toEqual(['winter', 'fruehling', 'sommer', 'herbst', 'winter']);
    let s = reich(20); s.lagerStufe = 90; s.truhe = { ab: 0, ort: 1 }; s = ja(s, { art: 'truheOeffnen' }, am(6)).stand; expect(s.saison.punkte).toEqual({ sommer: 2 });
    for (const z of SAISONS) { let q = structuredClone(s); expect(grund(q, { art: 'saisonHolen', saison: z }, am(0))).toBe('nichtFertig'); q.saison.punkte[z] = 9999; for (let i = 0; i < SAISON_ZIELE.length; i++) q = ja(q, { art: 'saisonHolen', saison: z }, am(0)).stand; expect(q.kiste[SAISON[z].deko]).toBe(3); expect(grund(q, { art: 'saisonHolen', saison: z }, am(0))).toBe('nichtFertig'); expect(gesund(q)).toEqual([]);
      const e = ja(q, { art: 'kaufen', typ: SAISON[z].deko, x: 33, y: 1 }, am(0)); expect(e.muenzen).toBe(0); expect(e.stand.kiste[SAISON[z].deko]).toBe(2); expect(grund(s, { art: 'kaufen', typ: SAISON[z].deko, x: 33, y: 1 })).toBe('genug'); }
    expect(grund(s, { art: 'saisonHolen', saison: 'toString' as never })).toBe('ungueltig');
  });
});
describe('Angelsee', () => {
  const am = (n = 20) => { const s = reich(n); s.lagerStufe = 60; return s; };
  it('Köder wachsen nach, höchstens bis zur Grenze', () => {
    let s = uhr(am()); expect(s.see.koeder).toBe(SEE_REGELN.start + 1); s = uhr(s, T + 99 * H); expect(s.see.koeder).toBe(SEE_REGELN.koeder); expect(grund(s, { art: 'koederKaufen' }, T + 99 * H)).toBe('genug');
    s = ja(s, { art: 'auswerfen' }, T + 99 * H).stand; expect(s.see.koeder).toBe(SEE_REGELN.koeder - 1); expect(uhr(s, T + 99 * H + SEE_REGELN.neu * S - 1).see.koeder).toBe(SEE_REGELN.koeder - 1); expect(uhr(s, T + 99 * H + SEE_REGELN.neu * S).see.koeder).toBe(SEE_REGELN.koeder);
    s.see.koeder = 0; const e = ja({ ...s, see: { ...s.see, haken: null } }, { art: 'koederKaufen' }, T + 99 * H); expect(e.splitter).toBe(-1); expect(e.stand.see.koeder).toBe(3);
  });
  it('auswerfen, einholen, Fischbuch', () => {
    expect(grund(am(12), { art: 'auswerfen' })).toBe('stufeZuNiedrig'); let s = am(35); s.see.koeder = 1; s.see.ab = T + 99 * H; expect(grund(s, { art: 'einholen', guete: 1 })).toBe('ungueltig'); s = ja(s, { art: 'auswerfen' }).stand; expect(grund(s, { art: 'auswerfen' })).toBe('belegt'); const h = s.see.haken!;
    for (const g of [-1, 3, 1.5, NaN]) expect(grund(s, { art: 'einholen', guete: g as 0 })).toBe('ungueltig'); const weg = ja(s, { art: 'einholen', guete: 0 }); expect(weg.plus).toEqual({}); expect(weg.stand.see.haken).toBeNull(); expect(grund(weg.stand, { art: 'auswerfen' })).toBe('leer');
    const e = ja(s, { art: 'einholen', guete: 1 }); expect(e.plus).toEqual({ [h.fisch]: 1 }); expect(e.stand.see.buch[h.fisch]).toEqual({ n: 1, cm: h.cm }); expect(e.stand.zaehler.fischarten).toBe(1); const v = structuredClone(s); v.lagerStufe = 1; v.lager = { ei: 50 }; expect(grund(v, { art: 'einholen', guete: 1 })).toBe('lagerVoll');
  });
  it('alle Arten kommen vor, Größen stimmen, nur passende Level', () => {
    const da = new Set<Fisch>(); let s = am(40); s.lagerStufe = 999; for (let i = 0; i < 1500; i++) { s.see.koeder = 5; s = ja(s, { art: 'auswerfen' }).stand; const h = s.see.haken!; da.add(h.fisch); s = ja(s, { art: 'einholen', guete: 2 }).stand; const c = s.see.buch[h.fisch]!.cm; expect(c).toBeGreaterThanOrEqual(FISCHE[h.fisch].cm[0]); expect(c).toBeLessThanOrEqual(FISCHE[h.fisch].cm[1]); } expect(da.size).toBe(8);
    let q = am(13); for (let i = 0; i < 100; i++) { q.see.koeder = 5; q = ja(q, { art: 'auswerfen' }).stand; expect(FISCHE[q.see.haken!.fisch].ab).toBeLessThanOrEqual(13); q = ja(q, { art: 'einholen', guete: 0 }).stand; }
  });
  it('Fische werden nie bestellt, Fischgerichte erst nach dem ersten Fang', () => { const s = am(30); s.dinge.push({ nr: 900, typ: 'grill', x: 0, y: 0, arbeit: [] }); expect(moeglich(s, 'grillfisch')).toBe(false); s.see.buch.silberling = { n: 1, cm: 9 }; expect(bestellbar(s)).toContain('grillfisch'); expect(bestellbar(s).some((w) => WAREN[w].selten)).toBe(false); });
  it('Uhr zurückgestellt: Köder und Woche wandern mit', () => { const s = uhr(am()), z = zeitHeilen({ ...s, zuletzt: T + 9 * H }, T); expect(z.see.ab).toBe(s.see.ab - 9 * H); expect(z.woche!.bis).toBe(s.woche!.bis - 9 * H); expect(MIN).toBe(60_000); });
});
