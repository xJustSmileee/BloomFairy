import { describe, expect, it } from 'vitest';
import v1 from './staende/v1.json';
import v2 from './staende/v2.json';
import v3 from './staende/v3.json';
import v4 from './staende/v4.json';
import v5 from './staende/v5.json';
import v6 from './staende/v6.json';
import { belohnung, epBis, LAGER, MATERIAL, neuAb, OBJEKTE, PFLANZEN, PRODUKTE, TIERE, WAREN, WERKE, type Ware } from '../src/regeln/daten';
import { ausbauMaterial, belegt, dingVon, frei, freierPlatz, hat, lesen, neuerStand, platz, reicht, tu, VERSION, wuchs, zeitHeilen, type Aktion, type Stand } from '../src/regeln/kern';
import { Bot } from './bot';
import { alle, eins, gesund, grund, H, ja, reich, S, T } from './hilfe';
const feld = (s: Stand, i = 0) => alle(s, 'feld')[i].nr;

/** liefern und warten, bis der Karren mit dem Lohn zurück ist */
const geliefert = (s: Stand, nr: number) => { const e = ja(s, { art: 'liefern', nr }).stand; return ja(e, { art: 'karrenLeeren' }, e.wagen!.fertig); };
describe('Felder', () => {
  it('säen, warten, ernten', () => {
    let s = neuerStand(T, 1); const f = feld(s); s = ja(s, { art: 'saeen', ding: f, pflanze: 'weizen' }).stand;
    expect(grund(s, { art: 'saeen', ding: f, pflanze: 'weizen' })).toBe('belegt');
    expect(grund(s, { art: 'ernten', ding: f }, T + 24_999)).toBe('nichtFertig');
    expect([0, 8, 16, 25].map((t) => wuchs(dingVon(s, f)!.beet!, T + t * S))).toEqual([1, 2, 3, 4]);
    const e = ja(s, { art: 'ernten', ding: f }, T + 25_000);
    expect(e.plus).toEqual({ weizen: 3 }); expect(e.ep).toBe(1); expect(e.stand.lager.weizen).toBe(7); expect(dingVon(e.stand, f)!.beet).toBeNull();
  });
  it('wächst auch bei geschlossenem Spiel und nach dem Speichern', () => {
    let s = neuerStand(T, 1); const f = feld(s, 2); s = ja(s, { art: 'saeen', ding: f, pflanze: 'karotte' }).stand;
    expect(ja(lesen(JSON.stringify(s))!, { art: 'ernten', ding: f }, T + 24 * H).plus).toEqual({ karotte: 2 });
  });
  it('Möhren kosten Münzen, Weizen nie', () => {
    const s = { ...neuerStand(T, 1), muenzen: 0 };
    expect(grund(s, { art: 'saeen', ding: feld(s), pflanze: 'karotte' })).toBe('zuWenigMuenzen');
    expect(grund(s, { art: 'saeen', ding: feld(s), pflanze: 'weizen' })).toBe('ok');
  });
  it('unsinnige Angaben werden abgelehnt', () => {
    const s = neuerStand(T, 1);
    for (const ding of [-1, 9999, 1.5, eins(s, 'muehle').nr]) expect(grund(s, { art: 'saeen', ding, pflanze: 'weizen' })).toBe('ungueltig');
    for (const art of ['quatsch', 'toString', '__proto__', 'constructor']) expect(grund(s, { art } as unknown as Aktion)).toBe('ungueltig');
  });
  it('voller Kornspeicher: Ernte bleibt stehen', () => {
    let s = neuerStand(T, 1); const f = feld(s); s = ja(s, { art: 'saeen', ding: f, pflanze: 'weizen' }).stand; s.lager = { mehl: 5, weizen: platz(s, 'ernte') - 1 };
    expect(grund(s, { art: 'ernten', ding: f }, T + 60_000)).toBe('lagerVoll'); expect(dingVon(s, f)!.beet).not.toBeNull();
  });
});
describe('Tiere', () => {
  it('füttern gibt ein Ei', () => {
    let s = neuerStand(T, 1); const g = eins(s, 'gehege_huhn').nr;
    for (let i = 0; i < 3; i++) s = ja(s, { art: 'fuettern', ding: g, tier: i }).stand;
    expect(s.lager.futter).toBe(0); expect(grund(s, { art: 'einsammeln', ding: g, tier: 0 }, T + 1)).toBe('nichtFertig');
    s = ja(s, { art: 'einsammeln', ding: g, tier: 0 }, T + TIERE.huhn.dauer * S).stand; expect(s.lager.ei).toBe(1);
    expect(grund(s, { art: 'fuettern', ding: g, tier: 0 })).toBe('fehlt'); expect(grund(s, { art: 'fuettern', ding: g, tier: 7 })).toBe('ungueltig');
  });
  it('mehr Tiere passen erst mit höherem Level hinein', () => {
    let s = reich(1); const g = eins(s, 'gehege_huhn').nr; expect(grund(s, { art: 'tierKaufen', ding: g })).toBe('genug');
    s.stufe = 7; s = ja(s, { art: 'tierKaufen', ding: g }).stand; expect(eins(s, 'gehege_huhn').tiere!.length).toBe(4); expect(grund(s, { art: 'tierKaufen', ding: g })).toBe('genug');
  });
});
describe('Werkstätten', () => {
  it('Warteschlange läuft nacheinander, auch offline', () => {
    let s = neuerStand(T, 1); s.lager = { weizen: 20 }; const m = eins(s, 'muehle').nr;
    for (let i = 0; i < 4; i++) s = ja(s, { art: 'herstellen', ding: m, ware: 'mehl' }).stand;
    expect(s.lager.weizen).toBe(8); expect(eins(s, 'muehle').arbeit!.map((x) => (x.fertig - T) / S)).toEqual([15, 30, 45, 60]);
    expect(grund(s, { art: 'herstellen', ding: m, ware: 'mehl' })).toBe('schlangeVoll');
    expect(eins(ja(s, { art: 'abholen', ding: m }, T + 31_000).stand, 'muehle').arbeit!.length).toBe(2);
    expect(ja(s, { art: 'abholen', ding: m }, T + 99_000).plus.mehl).toBe(4);
  });
  it('fehlende Zutaten werden genannt und nichts geht verloren', () => {
    const s = neuerStand(T, 1); s.lager = { mehl: 1 };
    expect(tu(s, { art: 'herstellen', ding: eins(s, 'baeckerei').nr, ware: 'kuchen' }, T)).toEqual({ ok: false, grund: 'fehlt', fehlt: { karotte: 2, ei: 1 } });
    expect(s.lager).toEqual({ mehl: 1 }); expect(grund(s, { art: 'herstellen', ding: eins(s, 'muehle').nr, ware: 'kuchen' })).toBe('ungueltig');
  });
  it('bei fast vollem Lager nur so viel wie passt', () => {
    let s = neuerStand(T, 1); s.lager = { weizen: 6 }; const m = eins(s, 'muehle').nr;
    for (let i = 0; i < 2; i++) s = ja(s, { art: 'herstellen', ding: m, ware: 'mehl' }).stand;
    s.lager = { ei: platz(s, 'lager') - 1, weizen: 50 }; s = ja(s, { art: 'abholen', ding: m }, T + 60_000).stand;
    expect(belegt(s, 'lager')).toBe(platz(s, 'lager')); expect(eins(s, 'muehle').arbeit!.length).toBe(1);
  });
});
describe('Zahlen passen zusammen', () => {
  it('jede Zutat gibt es, spätestens wenn das Rezept freigeschaltet ist', () => {
    for (const [k, p] of Object.entries(PRODUKTE)) {
      expect(WERKE, k).toHaveProperty(p.werk); const w = Object.values(OBJEKTE).find((o) => o.werk === p.werk); expect(w, p.werk).toBeDefined(); expect(p.ab, k).toBeGreaterThanOrEqual(w!.ab);
      for (const z of Object.keys(p.braucht)) { expect(WAREN, `${k} braucht ${z}`).toHaveProperty(z); expect(WAREN[z as Ware].ab, `${k} braucht ${z}`).toBeLessThanOrEqual(p.ab); }
    }
    for (const [k, t] of Object.entries(TIERE)) { expect(WAREN).toHaveProperty(t.futter); expect(WAREN).toHaveProperty(t.gibt); expect(WAREN[t.futter as Ware].ab, k).toBeLessThanOrEqual(t.ab); expect(WAREN[t.gibt as Ware].ab, k).toBe(t.ab); }
  });
  it('Verarbeiten lohnt sich bei jedem verkäuflichen Rezept', () => {
    for (const [k, r] of Object.entries(PRODUKTE)) if (WAREN[k as Ware].wert) expect(WAREN[k as Ware].wert * r.anzahl, k).toBeGreaterThan(Object.entries(r.braucht).reduce((n, [z, a]) => n + WAREN[z as Ware].wert * a, 0));
  });
  it('Saatgut kostet weniger als die Ernte wert ist', () => { for (const [k, p] of Object.entries(PFLANZEN)) expect(p.saat, k).toBeLessThan(p.wert * p.ernte); });
});
describe('Erfahrung und Level', () => {
  it('Aufstieg gibt Belohnung, der Rest der Erfahrung bleibt', () => {
    let s = neuerStand(T, 1); s.lager = { weizen: 5 }; s.ep = epBis(1) - 1; const x = s.auftraege[0];
    const e = geliefert(s, x.nr); expect(e.aufstieg).toEqual([2]); expect(e.stand.ep).toBe(x.ep - 1); expect(e.muenzen).toBe(x.lohn + belohnung(2).muenzen); expect(e.splitter).toBe(belohnung(2).splitter);
  });
  it('mehrere Level auf einmal', () => { const s = neuerStand(T, 1); s.lager = { weizen: 5 }; s.ep = epBis(1) + epBis(2) + epBis(3); expect(ja(s, { art: 'uhr' }).aufstieg).toEqual([2, 3, 4]); });
  it('jedes Level braucht mehr als das vorige', () => { for (let i = 1; i < 60; i++) expect(epBis(i + 1)).toBeGreaterThan(epBis(i)); });
  it('die Übersicht nennt neue Felder', () => { expect(neuAb(2).some((n) => n.text.includes('Felder'))).toBe(true); });
});
describe('Aufträge und Lager', () => {
  it('liefern bringt Münzen, danach kommt ein neuer Auftrag', () => {
    const s = neuerStand(T, 1); s.lager = { weizen: 5 }; const { nr, lohn } = s.auftraege[0];
    const e = ja(s, { art: 'liefern', nr }), da = e.stand.wagen!.fertig; expect(e.muenzen).toBe(0); expect(e.stand.lager.weizen).toBe(0); expect(grund(e.stand, { art: 'liefern', nr })).toBe('ungueltig'); expect(grund(e.stand, { art: 'karrenLeeren' }, da - 1)).toBe('nichtFertig'); expect(ja(e.stand, { art: 'karrenLeeren' }, da).muenzen).toBe(lohn); expect(grund(s, { art: 'karrenLeeren' })).toBe('ungueltig');
    e.stand.lager.weizen = 99; e.stand.lager.karotte = 9; const zwei = e.stand.auftraege[1]; expect(grund(e.stand, { art: 'liefern', nr: zwei.nr }, da - 1)).toBe('karrenWeg'); const f = ja(e.stand, { art: 'liefern', nr: zwei.nr }, da); expect(f.muenzen).toBe(lohn); expect(f.stand.wagen!.lohn).toBe(zwei.lohn);
    const n = e.stand.auftraege[0]; expect(n.nr).not.toBe(nr); expect(grund(e.stand, { art: 'ablehnen', nr: n.nr })).toBe('ungueltig'); expect(grund(e.stand, { art: 'ablehnen', nr: n.nr }, T + 60_000)).toBe('ok');
  });
  it('500 Aufträge auf jedem Level: nur Waren, die man herstellen kann, Menge passt ins Lager', () => {
    for (const stufe of [1, 5, 12, 25, 40]) {
      let s = Object.assign(neuerStand(T, 77 + stufe), { stufe });
      for (let i = 0; i < 100; i++) {
        const x = s.auftraege[i % s.auftraege.length], p = Object.entries(x.posten) as [Ware, number][];
        expect(p.length).toBeGreaterThan(0); expect(p.reduce((q, [, a]) => q + a, 0)).toBeLessThanOrEqual(LAGER.start); expect(x.lohn).toBeGreaterThan(0); expect(x.ep).toBeGreaterThan(0);
        for (const [w] of p) { expect(WAREN[w].wert).toBeGreaterThan(0); expect(WAREN[w].ab).toBeLessThanOrEqual(stufe); }
        s = ja(s, { art: 'ablehnen', nr: x.nr }, T + i * 1_000_000).stand;
      }
    }
  });
  it('gleiche Aktion ergibt gleiches Ergebnis (Serverprüfung)', () => { const s = neuerStand(T, 5), a: Aktion = { art: 'ablehnen', nr: s.auftraege[1].nr }; expect(tu(s, a, T)).toEqual(tu(s, a, T)); });
  it('beide Speicher wachsen getrennt mit Baumaterial', () => {
    let s = neuerStand(T, 1); s.splitter = 100;
    for (const wo of ['ernte', 'lager'] as const) {
      const m = ausbauMaterial(s, wo), anders = wo === 'ernte' ? 'lager' : 'ernte', vorher = platz(s, anders); expect(tu(s, { art: 'ausbauen', wo }, T)).toEqual({ ok: false, grund: 'fehlt', fehlt: m });
      s = ja(s, { art: 'materialHolen', menge: m }).stand; const alt = platz(s, wo); s = ja(s, { art: 'ausbauen', wo }).stand; expect(platz(s, wo)).toBe(alt + LAGER.jeStufe); expect(platz(s, anders)).toBe(vorher); expect(reicht(s, m)).toBe(false);
    }
    expect(belegt(s, 'ernte') + belegt(s, 'lager')).toBe(9);
  });
  it('Material gibt es nur einzeln und gegen Splitter', () => { const s = neuerStand(T, 1); for (const menge of [{}, { brot: 1 }, { eichenbrett: -1 }, { eichenbrett: .5 }, { quatsch: 1 }]) expect(grund(s, { art: 'materialHolen', menge } as Aktion)).toBe('ungueltig'); expect(grund(s, { art: 'materialHolen', menge: { eichenbrett: 99 } })).toBe('zuWenigSplitter'); });
  it('Funde kommen beim Spielen und verteilen sich auf alles Material', () => {
    let s = reich(1), t = T; s.speicherStufe = 500; const l = alle(s, 'feld').map((d) => d.nr); for (let i = 0; i < 150; i++) { for (const f of l) if (!dingVon(s, f)!.beet) s = ja(s, { art: 'saeen', ding: f, pflanze: 'weizen' }, t).stand; t += 30_000; for (const f of l) s = ja(s, { art: 'ernten', ding: f }, t).stand; }
    const n = Object.values(MATERIAL).filter((g) => g.ab <= s.stufe).flatMap((g) => g.dinge).map((w) => hat(s, w)); expect(Math.min(...n)).toBeGreaterThan(0); expect(Math.max(...n) - Math.min(...n)).toBeLessThan(8); expect(s.zaehler.funde).toBe(n.reduce((a, b) => a + b, 0));
  });
});
describe('Bauen und Umstellen', () => {
  it('kaufen kostet, belegt Platz und zählt', () => {
    let s = reich(3); const p = freierPlatz(s, 1)!, e = ja(s, { art: 'kaufen', typ: 'feld', ...p }); expect(e.muenzen).toBeLessThan(0); s = e.stand;
    expect(alle(s, 'feld').length).toBe(7); expect(grund(s, { art: 'kaufen', typ: 'feld', ...p })).toBe('keinPlatz'); expect(grund(reich(1), { art: 'kaufen', typ: 'feld', ...p })).toBe('genug');
  });
  it('nur auf eigenem Land und nur ganze Felder', () => { const s = reich(3); for (const [x, y] of [[0, 0], [-1, 3], [36, 0], [29.5, 5], [NaN, 1]]) expect(grund(s, { art: 'kaufen', typ: 'feld', x, y })).toBe('keinPlatz'); });
  it('Gehege wird gebaut, Richtfest gibt Erfahrung, Beschleunigen kostet Splitter', () => {
    let s = reich(8); const p = freierPlatz(s, 3)!; s = ja(s, { art: 'kaufen', typ: 'gehege_huhn', ...p }).stand; const d = alle(s, 'gehege_huhn')[1];
    expect(grund(s, { art: 'tierKaufen', ding: d.nr })).toBe('imBau'); expect(grund(s, { art: 'richtfest', ding: d.nr })).toBe('nichtFertig');
    const e = ja(s, { art: 'bauBeschleunigen', ding: d.nr }); expect(e.splitter).toBe(-1); const r = ja(e.stand, { art: 'richtfest', ding: d.nr }); expect(r.ep).toBeGreaterThan(0); expect(grund(r.stand, { art: 'richtfest', ding: d.nr })).toBe('ungueltig');
  });
  it('verschieben und drehen, auch überlappend mit dem eigenen alten Platz', () => {
    let s = neuerStand(T, 1); const m = eins(s, 'muehle'); expect(frei(s, 24, 5, 2, m.nr)).toBe(true);
    s = ja(s, { art: 'verschieben', ding: m.nr, x: 24, y: 5, d: 1 }).stand; expect(eins(s, 'muehle')).toMatchObject({ x: 24, y: 5, d: 1 });
    const b = eins(s, 'baeckerei'); expect(grund(s, { art: 'verschieben', ding: m.nr, x: b.x + 1, y: b.y })).toBe('keinPlatz');
  });
  it('einlagern und kostenlos wieder aufstellen, volle Felder nicht', () => {
    let s = neuerStand(T, 1); s = ja(s, { art: 'saeen', ding: feld(s), pflanze: 'weizen' }).stand; expect(grund(s, { art: 'einlagern', ding: feld(s) })).toBe('belegt'); expect(grund(s, { art: 'einlagern', ding: eins(s, 'muehle').nr })).toBe('belegt');
    s = ja(s, { art: 'einlagern', ding: feld(s, 1) }).stand; expect(alle(s, 'feld').length).toBe(5); const m = s.muenzen; s = ja(s, { art: 'kaufen', typ: 'feld', x: 33, y: 2 }).stand; expect(s.muenzen).toBe(m); expect(s.kiste).toEqual({});
  });
});
describe('Spielstände', () => {
  it('ein echter Stand der Version 1 wird vollständig übernommen', () => {
    const s = lesen(JSON.stringify(v1), T)!; expect(s.version).toBe(VERSION); expect(s.muenzen).toBe(v1.muenzen); expect(s.lager).toMatchObject(v1.lager); expect(s.lagerStufe).toBe(v1.lagerStufe); expect(s.saat).toBe(v1.saat);
    expect(alle(s, 'feld').map((d) => d.beet)).toEqual(v1.felder); expect(eins(s, 'gehege_huhn').tiere).toEqual(v1.huehner); expect(eins(s, 'muehle').arbeit).toEqual(v1.werke.muehle); expect(eins(s, 'baeckerei').arbeit).toEqual(v1.werke.baeckerei);
    expect(s.auftraege.map((a) => [a.posten, a.lohn])).toEqual(v1.auftraege.map((a) => [a.posten, a.lohn])); expect(gesund(s)).toEqual([]);
    const spaeter = v1.felder.find((f) => f)!.reif + 60_000; for (const d of alle(s, 'feld')) if (d.beet) expect(grund(s, { art: 'ernten', ding: d.nr }, spaeter)).not.toBe('ungueltig');
  });
  it('Spielstände jeder älteren Version bleiben vollständig und spielbar', () => {
    for (const [n, alt] of [['v1', v1], ['v2', v2], ['v3', v3], ['v4', v4], ['v5', v5], ['v6', v6]] as const) {
      const jetzt = Math.max(T, ...JSON.stringify(alt).match(/"(?:ab|zuletzt)":\d+/g)!.map((x) => Number(x.split(':')[1]))), s = lesen(JSON.stringify(alt), jetzt)!; expect(s, n).not.toBeNull(); expect(s.version).toBe(VERSION); expect(gesund(s), n).toEqual([]); expect(alle(s, 'kornspeicher').length + (s.kiste.kornspeicher ?? 0)).toBe(1);
      for (const [w, a] of Object.entries(alt.lager)) expect(s.lager[w as Ware], w).toBe(a); for (const o of ['ernte', 'lager'] as const) expect(belegt(s, o)).toBeLessThanOrEqual(platz(s, o));
      expect(new Bot(s, jetzt).spiele(3 * H, 10_000).geliefert, n).toBeGreaterThan(20);
    }
    const s = lesen(JSON.stringify(v2), T)!; expect(s.stufe).toBe(v2.stufe); expect(s.dinge.length).toBe(v2.dinge.length + 1); expect(s.dinge.slice(0, v2.dinge.length)).toEqual(v2.dinge); expect(s.auftraege).toEqual(v2.auftraege);
  }, 40_000);
  it('kein Platz für den neuen Kornspeicher: er wartet im Schuppen', () => { const a = structuredClone(v2) as { dinge: { nr: number; typ: string; x: number; y: number }[]; kiste: object }; for (let x = 24; x < 36; x++) for (let y = 0; y < 12; y++) a.dinge.push({ nr: 90_000 + x * 40 + y, typ: 'feld', x, y }); expect(lesen(JSON.stringify(a), T)!.kiste).toMatchObject({ kornspeicher: 1 }); });
  it('kaputte Spielstände werden erkannt', () => { for (const t of [null, '', '{', '{}', '[]', 'null', '7', '{"version":99}', '{"version":1}', '{"version":0}', `{"version":${VERSION}}`]) expect(lesen(t)).toBeNull(); });
  it('hin und zurück bleibt alles gleich', () => { const s = neuerStand(T, 3); expect(lesen(JSON.stringify(s))).toEqual(s); });
  it('Uhr zurückgestellt: Wartezeiten bleiben gleich lang', () => {
    let s = neuerStand(T, 1); const f = feld(s); s = ja(s, { art: 'saeen', ding: f, pflanze: 'weizen' }).stand; const n = zeitHeilen(s, T - 5 * H);
    expect(dingVon(n, f)!.beet).toMatchObject({ ab: T - 5 * H, reif: T - 5 * H + 25_000 }); expect(n.zuletzt).toBe(T - 5 * H); expect(zeitHeilen(s, T - 1000)).toBe(s);
  });
});
