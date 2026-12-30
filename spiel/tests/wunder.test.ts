import { describe, expect, it } from 'vitest';
import v9 from './staende/v9.json';
import { WUNDER, WUNDER_LISTE, OBJEKTE, objekt, type Typ, type Wunder, type WunderId } from '../src/regeln/daten';
import { lesen, neuesDing, VERSION, type Ding, type Stand } from '../src/regeln/kern';
import { erlebt, lage, luecke } from '../src/regeln/teile/wunder';
import liste from '../src/grafik.json';
import { eins, gesund, grund, ja, MIN, reich, T } from './hilfe';
const stelle = (s: Stand, typ: Typ, x: number, y: number) => { const d = neuesDing(s.naechsteNr++, typ, x, y, T); s.dinge.push(d); return d; };
/** Für jedes Wunder: was noch fehlt, wird Schritt für Schritt ergänzt. Erst danach darf es bereit sein. */
const AUFBAU: Record<WunderId, ((s: Stand) => unknown)[]> = {
  fruehstueck: [(s) => { eins(s, 'baeckerei').arbeit = [{ ware: 'brot', anzahl: 1, ab: T, fertig: T + MIN }]; }],
  huehnerkonzert: [(s) => { eins(s, 'gehege_huhn').tiere = [{ ab: T, fertig: T + MIN }, null, null]; }, (s) => { eins(s, 'gehege_huhn').tiere = [1, 2, 3].map(() => ({ ab: T, fertig: T + MIN })); }],
  bluetentanz: [(s) => stelle(s, 'beet_tulpen', 26, 11), (s) => stelle(s, 'weg_stein', 27, 11)],
  laternenzauber: [(s) => stelle(s, 'laterne', 24, 11), (s) => stelle(s, 'weg_holz', 24, 10), (s) => stelle(s, 'laterne', 28, 11)],
  kaetzchen: [(s) => stelle(s, 'katze', 24, 11), (s) => stelle(s, 'bank', 27, 11)],
  bienenherz: [(s) => stelle(s, 'bienenstock', 24, 11), (s) => stelle(s, 'beet_rosen', 26, 11)],
};
describe('kleine Wunder', () => {
  it.each(WUNDER_LISTE)('%s: Hinweise führen Schritt für Schritt hin, dann wird es genau einmal gemerkt', (id) => {
    const s = reich(20); const gesagt = [lage(s, id, T).hinweis];
    for (const bau of AUFBAU[id]) { expect(lage(s, id, T).bereit).toBe(false); expect(grund(s, { art: 'wunderErlebt', id })).toBe('nichtFertig'); bau(s); gesagt.push(lage(s, id, T).hinweis); }
    const l = lage(s, id, T); expect(l.bereit).toBe(true); expect(l.haupt).toBeDefined(); for (const h of gesagt.slice(0, -1)) expect(h.length).toBeGreaterThan(20);
    const e = ja(s, { art: 'wunderErlebt', id }); expect(e.stand.wunder[id]).toEqual({ ab: T }); expect(erlebt(e.stand)).toBe(1); expect(e.muenzen + e.splitter + e.ep).toBe(0); expect(grund(e.stand, { art: 'wunderErlebt', id })).toBe('belegt'); expect(gesund(e.stand)).toEqual([]);
  });
  it('zu weit weg, im Bau oder schon fertig gebacken zählt nicht', () => {
    let s = reich(20); stelle(s, 'laterne', 24, 11); stelle(s, 'weg_holz', 24, 10); const z = stelle(s, 'laterne', 29, 11); expect(lage(s, 'laternenzauber', T).bereit).toBe(true); z.x = 30; expect(lage(s, 'laternenzauber', T).hinweis).toContain('zweite');
    s = reich(20); AUFBAU.fruehstueck[0](s); expect(lage(s, 'fruehstueck', T + 2 * MIN).bereit).toBe(false); eins(s, 'baeckerei').bau = { ab: T, fertig: T + 1 }; expect(lage(s, 'fruehstueck', T).bereit).toBe(false);
  });
  it('Abstand: 0 heißt direkt daneben, auch bei großen Dingen', () => {
    const d = (typ: Typ, x: number, y: number) => ({ typ, x, y }) as Ding; expect(luecke(d('bank', 5, 5), d('bank', 6, 5))).toBe(0); expect(luecke(d('bank', 5, 5), d('bank', 6, 6))).toBe(0); expect(luecke(d('bank', 5, 5), d('bank', 7, 5))).toBe(1); expect(luecke(d('muehle', 5, 5), d('bank', 7, 5))).toBe(0); expect(luecke(d('bank', 7, 5), d('muehle', 5, 5))).toBe(0);
  });
  it('jedes Wunder ist zu seinem Level erreichbar, hat ein Bild und kurze Texte', () => {
    for (const id of WUNDER_LISTE) {
      const w: Wunder = WUNDER[id]; expect(Object.hasOwn(liste, 'wunder_' + id), id).toBe(true); for (const t of [w.raetsel, w.text, w.halb ?? '', ...(w.dabei ?? []).map((q) => q.fehlt)]) expect(t.length, t).toBeLessThan(135);
      for (const m of [w.haupt, ...(w.dabei ?? []).map((q) => q.was)]) { const ab = m === 'bluete' || m === 'weg' ? Math.min(...Object.values(OBJEKTE).filter((o) => o[m] && o.preis(0) > 0).map((o) => o.ab)) : objekt(m)!.ab; expect(w.ab, `${id} ${m}`).toBeGreaterThanOrEqual(ab); }
    }
  });
  it('unbekannte Wunder werden abgelehnt, alte und kaputte Spielstände bekommen ein leeres Buch', () => {
    expect(grund(reich(5), { art: 'wunderErlebt', id: 'toString' as WunderId })).toBe('ungueltig'); const s = lesen(JSON.stringify(v9), v9.zuletzt)!; expect(s.version).toBe(VERSION); expect(s.wunder).toEqual({});
    const k = lesen(JSON.stringify({ ...s, wunder: { kaetzchen: { ab: 5 }, quatsch: { ab: 1 }, fruehstueck: null, bluetentanz: { ab: 'x' } } }), v9.zuletzt)!; expect(k.wunder).toEqual({ kaetzchen: { ab: 5 } }); expect(lesen(JSON.stringify({ ...s, wunder: 7 }), v9.zuletzt)!.wunder).toEqual({});
  });
});
