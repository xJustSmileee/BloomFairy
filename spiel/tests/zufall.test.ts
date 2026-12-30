// Wildes Tippen: zufällige Aktionen mit zufälligen (auch unsinnigen) Angaben, dazu Zeitsprünge. Nichts darf kaputtgehen.
import { describe, expect, it } from 'vitest';
import v7 from './staende/v7.json';
import v4 from './staende/v4.json';
import { BEGEGNUNGEN, ERFOLGE, FUNDORTE, LAEDEN, TRAENKE, OBJEKTE, PFLANZEN, PRODUKTE, SAISONS, WAREN } from '../src/regeln/daten';
import { lesen, neuerStand, tu, zeitHeilen, type Aktion, type Stand } from '../src/regeln/kern';
import { Bot } from './bot';
import { gesund, H, MIN, reich, T } from './hilfe';
/** kleiner eigener Zufall, damit jeder Lauf gleich ist */
const wuerfel = (n: number) => () => { n = (n * 48271) % 2147483647; return n / 2147483647; };
const K = <X extends object>(o: X) => Object.keys(o);
function aktion(s: Stand, r: () => number): Aktion {
  const w = <X,>(l: readonly X[]) => l[Math.floor(r() * l.length)], z = () => w([0, 1, 2, 3, 5, -1, .5, NaN, 1e9, r() * 10]), ding = () => (r() < .97 && s.dinge.length ? w(s.dinge).nr : z()), ort = () => (r() < .97 ? Math.floor(r() * 37) : z()), wort = (l: string[]) => (r() < .97 ? w(l) : w(['', 'constructor', '__proto__', 'quatsch']));
  const waren = () => wort(K(WAREN)) as never, da = () => (K(s.lager).length ? wort(K(s.lager)) : 'ei') as never;
  return w<() => unknown>([
    () => ({ art: 'saeen', ding: ding(), pflanze: wort(K(PFLANZEN)) }), () => ({ art: 'ernten', ding: ding() }), () => ({ art: 'fuettern', ding: ding(), tier: z() }), () => ({ art: 'einsammeln', ding: ding(), tier: z() }), () => ({ art: 'tierKaufen', ding: ding() }),
    () => ({ art: 'herstellen', ding: ding(), ware: wort(K(PRODUKTE)) }), () => ({ art: 'abholen', ding: ding() }), () => ({ art: 'platzKaufen', ding: ding() }), () => ({ art: 'werkBeschleunigen', ding: ding() }), () => ({ art: 'liefern', nr: w(s.auftraege)?.nr ?? z(), ...(r() < .5 && { trotz: true }) }), () => ({ art: 'ablehnen', nr: w(s.auftraege)?.nr ?? z() }), () => ({ art: 'karrenLeeren' }),
    () => ({ art: 'ausbauen', wo: wort(['ernte', 'lager', 'kiste']) }), () => ({ art: 'materialHolen', menge: { [waren()]: z() } }), () => ({ art: 'kaufen', typ: wort(K(OBJEKTE)), x: ort(), y: ort(), ...(r() < .5 && { d: 1 }) }), () => ({ art: 'verschieben', ding: ding(), x: ort(), y: ort() }), () => ({ art: 'einlagern', ding: ding() }), () => ({ art: 'richtfest', ding: ding() }), () => ({ art: 'bauBeschleunigen', ding: ding() }), () => ({ art: 'umbenennen', name: w(['', 'Hof', '  <b>x</b>  ', 'x'.repeat(99)]) }),
    () => ({ art: 'pfluecken', ding: ding() }), () => ({ art: 'beleben', ding: ding() }), () => ({ art: 'roden', ding: ding() }), () => ({ art: 'honig', ding: ding() }), () => ({ art: 'verwoehnen', ding: ding() }), () => ({ art: 'landKaufen', p: wort(['3,1', '4,2', '5,2', '3,0', '9,9', '-1,0']) }), () => ({ art: 'raeumen', ding: ding() }), () => ({ art: 'kisteFuellen', i: z(), ...(r() < .5 && { trotz: true }) }), () => ({ art: 'schiffAblegen' }),
    () => ({ art: 'besuchAnnehmen', nr: w(s.besuch.gaeste)?.nr ?? z(), ...(r() < .5 && { trotz: true }) }), () => ({ art: 'besuchAblehnen', nr: w(s.besuch.gaeste)?.nr ?? z() }), () => ({ art: 'anbieten', ware: da(), menge: z(), preis: Math.floor(r() * 80) }), () => ({ art: 'marktHolen', nr: w(s.markt.angebote)?.nr ?? z() }), () => ({ art: 'marktPlatz' }), () => ({ art: 'zeitungKaufen', i: z() }),
    () => ({ art: 'geschenkHolen' }), () => ({ art: 'schuetzen', ware: waren() }), () => ({ art: 'nochmal', ding: ding() }), () => ({ art: 'truheOeffnen' }), () => ({ art: 'erfolgHolen', id: wort(K(ERFOLGE)) }), () => ({ art: 'graben', ding: ding(), hacke: r() < .5 }), () => ({ art: 'botinSchicken', ware: waren(), groesse: z() }), () => ({ art: 'botinHolen' }), () => ({ art: 'aufgabeHolen', i: z() }), () => ({ art: 'wocheHolen' }), () => ({ art: 'saisonHolen', saison: wort(SAISONS) }), () => ({ art: 'auswerfen' }), () => ({ art: 'einholen', guete: z() }), () => ({ art: 'koederKaufen' }), () => ({ art: 'schenken', wer: z(), ware: da(), ...(r() < .5 && { trotz: true }) }), () => ({ art: 'herzHolen', wer: z() }), () => ({ art: 'korbFuellen', ware: r() < .5 ? waren() : da(), ...(r() < .5 && { trotz: true }) }), () => ({ art: 'projektFeiern' }), () => ({ art: 'reiheHolen', reihe: wort(K(FUNDORTE)) }), () => ({ art: 'brauen', trank: wort(K(TRAENKE)) }), () => ({ art: 'heuteHolen', i: z() }), () => ({ art: 'tageHolen' }), () => ({ art: 'kutscheFlott' }), () => ({ art: 'ortRaeumen', stelle: z() }), () => ({ art: 'gastGeben', nr: w(s.ort.gaeste)?.nr ?? z(), i: w([0, 1, z()]), ...(r() < .5 && { trotz: true }) }), () => ({ art: 'heimreise', nr: r() < .2 ? w(s.ort.gaeste)?.nr ?? z() : z() }), () => ({ art: 'paketeHolen' }), () => ({ art: 'ladenOeffnen', laden: wort(K(LAEDEN)) }), () => ({ art: 'ortFeiern' }), () => ({ art: 'erzaehlen', wer: w([6, 7, 8, 9, z()]) }), () => ({ art: 'begegnen', id: wort(K(BEGEGNUNGEN)) }), () => ({ art: wort(['uhr', 'toString']) }),
  ])() as Aktion;
}
/** Aktionen, die etwas schenken: gleich noch einmal darf es nicht klappen */
const EINMAL = new Set(['geschenkHolen', 'schenken', 'projektFeiern', 'reiheHolen', 'heuteHolen', 'tageHolen', 'truheOeffnen', 'besuchAnnehmen', 'karrenLeeren', 'botinHolen', 'ernten', 'einsammeln', 'richtfest', 'marktHolen', 'aufgabeHolen', 'wocheHolen', 'liefern', 'pfluecken', 'kisteFuellen', 'einholen', 'schiffAblegen', 'kutscheFlott', 'ortRaeumen', 'gastGeben', 'heimreise', 'paketeHolen', 'ladenOeffnen', 'begegnen']);
function toben(s: Stand, start: number, saat: number, n: number) {
  const r = wuerfel(saat); let t = start, gut = 0;
  for (let i = 0; i < n; i++) {
    const a = aktion(s, r), vorher = JSON.stringify(s), e = tu(s, a, t); expect(JSON.stringify(s)).toBe(vorher); // der alte Stand bleibt immer unberührt
    if (e.ok) { gut++; const f = gesund(e.stand); if (f.length) throw new Error(`${JSON.stringify(a)}: ${f.join(', ')}`); if (EINMAL.has(a.art)) { const z = tu(e.stand, a, t); if (z.ok) throw new Error('doppelt: ' + JSON.stringify(a)); } s = e.stand; }
    if (i % 50 === 0) { const q = lesen(JSON.stringify(s), t); expect(q).toEqual(s); }
    t += r() < .9 ? r() * 30_000 : r() < .8 ? r() * 9 * H : r() < .5 ? r() * 40 * 24 * H : -r() * 20 * 24 * H; t = Math.round(t); s = zeitHeilen(s, t);
  }
  return { s, gut };
}
describe('Wildes Tippen', () => {
  it('neue Farm', () => { for (let i = 1; i < 5; i++) expect(toben(neuerStand(T * 1000, i), T * 1000, i * 77, 1200).gut).toBeGreaterThan(30); }, 30_000);
  it('Farmen auf jedem Levelbereich', () => { for (const [i, n] of [5, 12, 18, 26, 34, 45, 60].entries()) expect(toben(Object.assign(reich(n, i + 1), { truhe: { ab: T * 1000, ort: null } }), T * 1000, i * 91 + 5, 900).gut).toBeGreaterThan(60); }, 30_000);
  it('gewachsene Farmen', () => { for (const [i, v] of [v4, v7].entries()) { const s = lesen(JSON.stringify(v), v.zuletzt)!; s.muenzen = 500_000; s.splitter = 300; s.stufe = 38; expect(toben(s, T * 1000, 13 + i, 1500).gut).toBeGreaterThan(150); } }, 30_000);
  it('Farm mit Dorf', () => { for (let i = 1; i < 4; i++) { const los = tu(Object.assign(reich(40, i), { muenzen: 900_000 }), { art: 'kutscheFlott' }, T * 1000); if (!los.ok) throw new Error(los.grund); const s = los.stand; for (const w of Object.values(LAEDEN).flatMap((l) => l.will)) s.lager[w] = 9; const e = toben(s, T * 1000, 31 * i, 2500); expect(e.gut).toBeGreaterThan(150); expect(e.s.ort.punkte).toBeGreaterThan(20); } }, 30_000);
});
describe('Kaputte Spielstände', () => {
  it('eine kaputte Stelle macht nie die ganze Farm kaputt oder unspielbar', () => {
    const r = wuerfel(4711), text = JSON.stringify(lesen(JSON.stringify(v7), v7.zuletzt)); let heil = 0;
    for (let i = 0; i < 260; i++) {
      const s = JSON.parse(text), wege: [Record<string, unknown>, string][] = []; const geh = (o: Record<string, unknown>) => { for (const k of Object.keys(o)) { wege.push([o, k]); if (o[k] && typeof o[k] === 'object') geh(o[k] as never); } }; geh(s);
      const oben = r() < .3 ? wege.filter(([o]) => o === s) : wege, [o, k] = oben[Math.floor(r() * oben.length)], neu = [null, -5, 1.5, 'quatsch', {}, [], undefined, 1e12][Math.floor(r() * 8)]; if (neu === undefined) delete o[k]; else o[k] = neu;
      const q = lesen(JSON.stringify(s), v7.zuletzt); if (!q) continue; heil++; const f = gesund(q).filter((x) => !/steht auf|zu viele|Köder|Erfolg|Jahreszeit/.test(x)); expect(f, `${k} = ${JSON.stringify(neu)}`).toEqual([]);
      try { new Bot(q, v7.zuletzt).spiele(4 * MIN, 2 * MIN); } catch (x) { throw new Error(`${k} = ${JSON.stringify(neu)}: ${(x as Error).stack!.slice(0, 400)}`); }
    }
    expect(heil).toBeGreaterThan(200);
  }, 30_000);
});
