// Freundschaft, Dorfbau, Fundstücke, Zaubertränke, Tagesaufgaben.
import { describe, expect, it } from 'vitest';
import { AUFGABEN, BESUCH, BESUCHER, BOTIN, FREUND, FREUNDE, FUNDORTE, FUNDORT_NAMEN, FUNDSTUECK, FUND_TEXTE, OBJEKTE, PFLANZEN, PRODUKTE, PROJEKTE, SCHOEN, TAFEL, TAGE, TRAENKE, WAREN, WERKE, ZEITUNG, eintraege, verkaeuflich, type Menge, type Produkt, type Trank, type Ware } from '../src/regeln/daten';
import { herzen, lesen, platz, vorteil, type Stand } from '../src/regeln/kern';
import { projekt, projektVoll, reiheOffen } from '../src/regeln/teile/dorf';
import { geschafft } from '../src/regeln/teile/aufgaben';
import { Bot } from './bot';
import { eins, gesund, grund, H, ja, MIN, reich, S, T } from './hilfe';
const T2 = T * 1000, am = (stufe: number, saat = 1) => { const s = reich(stufe, saat); s.lagerStufe = s.speicherStufe = 99; return s; };
describe('Listen passen zusammen', () => {
  it('jeder Dorfbewohner hat Lieblingsdinge und fünf Geschichten', () => {
    expect(FREUNDE.length).toBe(BESUCHER.length);
    for (const f of FREUNDE) { expect(f.sagt.length).toBe(FREUND.herzen.length); expect(new Set(f.liebt).size).toBe(3); for (const w of f.liebt) expect(verkaeuflich(w) && !WAREN[w].selten, w).toBe(true); expect(WAREN[f.liebt[0]].ab).toBeLessThanOrEqual(FREUND.ab + 1); }
  });
  it('Dorfprojekte wollen nur, was man auf diesem Level selbst machen kann', () => {
    const geht = (w: Ware, ab: number): boolean => { const p = PRODUKTE[w as Produkt]; return WAREN[w].ab <= ab && (!p || (OBJEKTE[p.werk as keyof typeof OBJEKTE]?.ab ?? 1) <= ab && eintraege(p.braucht as Menge).every(([z]) => geht(z, ab))); };
    let ab = 0; for (const p of PROJEKTE) { expect(p.ab).toBeGreaterThan(ab); ab = p.ab; expect(p.koerbe.length).toBe(3); const l = p.koerbe.flatMap((k) => eintraege(k.will)); expect(new Set(l.map(([w]) => w)).size, p.id).toBe(9); for (const [w] of l) expect(geht(w, p.ab), `${p.id}: ${w}`).toBe(true); expect(OBJEKTE[p.deko].preis(0)).toBe(0); }
    expect(new Set(PROJEKTE.map((p) => p.vorteil)).size).toBe(6); expect(new Set(PROJEKTE.map((p) => p.wer)).size).toBe(6); expect(WERKE).toBeTruthy();
  });
  it('fünf Reihen mit je fünf Fundstücken, alle mit Text', () => { const l = FUNDORT_NAMEN.flatMap((r) => FUNDORTE[r].dinge); expect(l.length).toBe(25); expect(new Set(l).size).toBe(25); expect(Object.keys(FUND_TEXTE).sort()).toEqual([...l].sort()); });
  it('Verkaufen bringt auch mit besten Freunden nie mehr, als Einkaufen kostet', () => { const best = BESUCH.faktor[1] * (1 + SCHOEN.bonus + FREUND.mehr * FREUND.herzen.length); expect(best).toBeLessThan(ZEITUNG.faktor[0]); expect(best).toBeLessThan(BOTIN.faktor); expect(TAFEL).toBeTruthy(); });
});
describe('Freundschaft', () => {
  it('Lieblingsdinge zählen mehr, danach ist erst einmal Pause', () => {
    let s = am(10); s.lager = { karotte: 3, ei: 2 }; expect(grund(s, { art: 'schenken', wer: 0, ware: 'weizen' })).toBe('fehlt');
    s = ja(s, { art: 'schenken', wer: 0, ware: 'karotte' }).stand; expect(s.freunde[0].p).toBe(FREUND.liebling); expect(s.lager.karotte).toBe(2); expect(grund(s, { art: 'schenken', wer: 0, ware: 'karotte' })).toBe('nichtFertig');
    s = ja(s, { art: 'schenken', wer: 1, ware: 'ei' }).stand; expect(s.freunde[1].p).toBe(FREUND.geschenk); s = ja(s, { art: 'schenken', wer: 0, ware: 'karotte' }, T + FREUND.pause * S).stand; expect(s.freunde[0].p).toBe(2 * FREUND.liebling);
    for (const a of [{ wer: 9, ware: 'ei' }, { wer: -1, ware: 'ei' }, { wer: 2, ware: 'axt' }, { wer: 2, ware: 'futter' }, { wer: 2, ware: 'toString' }]) expect(grund(s, { art: 'schenken', ...a } as never)).toBe('ungueltig'); expect(grund(reich(2), { art: 'schenken', wer: 0, ware: 'karotte' })).toBe('stufeZuNiedrig');
  });
  it('jedes Herz wird genau einmal belohnt', () => {
    let s = am(12); expect(grund(s, { art: 'herzHolen', wer: 2 })).toBe('nichtFertig'); s.freunde[2].p = 9999; expect(herzen(s, 2)).toBe(5);
    for (let i = 0; i < 5; i++) { const e = ja(s, { art: 'herzHolen', wer: 2 }); expect(e.staub + e.splitter + e.muenzen).toBeGreaterThan(0); s = e.stand; } expect(grund(s, { art: 'herzHolen', wer: 2 })).toBe('nichtFertig'); expect(s.zaehler.herzen).toBe(5);
  });
  it('erfüllte Wünsche machen Freunde, und Freunde zahlen mehr', () => {
    let s = am(12); s = ja(s, { art: 'uhr' }).stand; const g = s.besuch.gaeste[0]; s.lager[g.ware] = 99; s = ja(s, { art: 'besuchAnnehmen', nr: g.nr }).stand; expect(s.freunde[g.wer].p).toBe(FREUND.wunsch);
    const mittel = (p: number) => { let n = 0, z = 0; for (let i = 0; i < 300; i++) { const q = am(12, i + 1); q.freunde.forEach((f) => (f.p = p)); for (const x of ja(q, { art: 'uhr' }).stand.besuch.gaeste) { n += x.preis / (WAREN[x.ware].wert * x.menge); z++; } } return n / z; }; expect(mittel(9999) / mittel(0)).toBeCloseTo(1.1, 1);
  });
});
describe('Dorfbau', () => {
  const fuelle = (s: Stand, t = T) => { for (const k of projekt(s)!.koerbe) for (const [w, n] of eintraege(k.will)) { s.lager[w] = (s.lager[w] ?? 0) + n; s = ja(s, { art: 'korbFuellen', ware: w }, t).stand; } return s; };
  it('auch halbe Mengen zählen, jeder Korb und jedes Projekt wird belohnt', () => {
    let s = am(5); s.lager = { brot: 1 }; expect(grund(reich(4), { art: 'korbFuellen', ware: 'brot' })).toBe('stufeZuNiedrig'); expect(grund(s, { art: 'korbFuellen', ware: 'zucker' })).toBe('ungueltig');
    s = ja(s, { art: 'korbFuellen', ware: 'brot' }).stand; expect(s.dorf.gegeben.brot).toBe(1); expect(s.lager.brot).toBe(0); expect(grund(s, { art: 'korbFuellen', ware: 'brot' })).toBe('fehlt');
    s.lager = { brot: 9, ei: 6, milch: 1 }; s = ja(s, { art: 'korbFuellen', ware: 'brot' }).stand; expect(s.lager.brot).toBe(6); expect(grund(s, { art: 'korbFuellen', ware: 'brot' })).toBe('belegt'); s = ja(s, { art: 'korbFuellen', ware: 'ei' }).stand; s = ja(s, { art: 'korbFuellen', ware: 'milch' }).stand;
    s.lager.milch = 1; const e = ja(s, { art: 'korbFuellen', ware: 'milch' }); expect(e.splitter).toBe(2); expect(e.stand.freunde[PROJEKTE[0].wer].p).toBe(20); expect(grund(e.stand, { art: 'projektFeiern' })).toBe('nichtFertig');
  });
  it('alle sechs Projekte nacheinander, jedes hilft danach für immer', () => {
    let s = am(40); const vor = platz(s, 'lager'); for (const p of PROJEKTE) { expect(vorteil(s, p.vorteil)).toBe(0); s = fuelle(s); expect(projektVoll(s)).toBe(true); s = ja(s, { art: 'projektFeiern' }).stand; expect(vorteil(s, p.vorteil)).toBeGreaterThan(0); expect(s.kiste[p.deko]).toBe(1); expect(gesund(s)).toEqual([]); }
    expect(platz(s, 'lager')).toBe(vor + 30); expect(projekt(s)).toBeUndefined(); expect(grund(s, { art: 'korbFuellen', ware: 'brot' })).toBe('ungueltig'); expect(grund(s, { art: 'projektFeiern' })).toBe('ungueltig');
    s.dinge.forEach((d) => { if (d.beet) d.beet = null; }); const f = eins(s, 'feld'); s = ja(s, { art: 'saeen', ding: f.nr, pflanze: 'mais' }).stand; expect(s.dinge.find((d) => d.nr === f.nr)!.beet!.reif - T).toBe(Math.round(PFLANZEN.mais.dauer * .92) * S);
    const n = ja({ ...s, kiste: { fernrohr: 1 } }, { art: 'kaufen', typ: 'fernrohr', x: 24, y: 9 }).stand; expect(n.muenzen).toBe(s.muenzen);
  });
});
describe('Fundstücke', () => {
  it('beim Ernten taucht alles einmal auf, Doppeltes wird zu Sternenstaub', () => {
    let s = am(4), neu = 0, doppelt = 0; const f = eins(s, 'feld'), i = s.dinge.findIndex((d) => d.nr === f.nr); let n = 0;
    while (!FUNDORTE.acker.dinge.every((d) => s.sammlung.buch[d])) { if (n++ > 4000) throw new Error('dauert zu lange'); s.dinge[i].beet = { pflanze: 'weizen', ab: 0, reif: 0 }; s.lager.weizen = 0; const e = ja(s, { art: 'ernten', ding: f.nr }); for (const q of e.funde) if (q.neu) neu++; else doppelt++; s = e.stand; s.stufe = 4; s.ep = 0; }
    expect(neu).toBe(5); expect(s.staub).toBe(doppelt * FUNDSTUECK.doppelt); expect(n).toBeGreaterThan(40); expect(reiheOffen(s, 'acker')).toBe(true);
    const e = ja(s, { art: 'reiheHolen', reihe: 'acker' }); expect(e.stand.kiste.fund_acker).toBe(1); expect(e.splitter).toBe(8); expect(grund(e.stand, { art: 'reiheHolen', reihe: 'acker' })).toBe('nichtFertig'); expect(grund(s, { art: 'reiheHolen', reihe: 'berg' })).toBe('nichtFertig'); expect(grund(s, { art: 'reiheHolen', reihe: 'toString' } as never)).toBe('ungueltig');
  });
  it('vor dem passenden Level findet man nichts', () => { let s = am(1); const f = eins(s, 'feld'), i = s.dinge.findIndex((d) => d.nr === f.nr); for (let n = 0; n < 300; n++) { s.dinge[i].beet = { pflanze: 'weizen', ab: 0, reif: 0 }; s.lager.weizen = 0; const e = ja(s, { art: 'ernten', ding: f.nr }); expect(e.funde).toEqual([]); s = e.stand; s.stufe = 1; s.ep = 0; } });
});
describe('Zaubertränke', () => {
  const mit = (t: Trank) => { const s = am(20); s.staub = 100; return ja(s, { art: 'brauen', trank: t }).stand; };
  it('kosten Sternenstaub, höchstens drei Füllungen', () => {
    let s = mit('sonne'); expect(s.staub).toBe(100 - TRAENKE.sonne.staub); for (let i = 0; i < 2; i++) s = ja(s, { art: 'brauen', trank: 'sonne' }).stand; expect(s.traenke.sonne).toBe(60); expect(grund(s, { art: 'brauen', trank: 'sonne' })).toBe('genug');
    s.staub = 0; expect(grund(s, { art: 'brauen', trank: 'stern' })).toBe('zuWenigStaub'); expect(grund(reich(8), { art: 'brauen', trank: 'stern' })).toBe('stufeZuNiedrig'); expect(grund(s, { art: 'brauen', trank: 'x' } as never)).toBe('ungueltig');
  });
  it('Sonnentrank wirkt genau zwanzig Mal, danach ist alles wie vorher', () => {
    let s = mit('sonne'); const f = eins(s, 'feld'), i = s.dinge.findIndex((d) => d.nr === f.nr), dauer = () => { s.dinge[i].beet = null; s = ja(s, { art: 'saeen', ding: f.nr, pflanze: 'mais' }).stand; return (s.dinge[i].beet!.reif - T) / S; };
    for (let n = 0; n < 20; n++) expect(dauer()).toBe(Math.round(PFLANZEN.mais.dauer / 2)); expect(s.traenke.sonne).toBeUndefined(); expect(dauer()).toBe(PFLANZEN.mais.dauer);
  });
  it('Fleißtrank, Sternentrank und Plaudertee', () => {
    let s = mit('fleiss'); s.lager.weizen = 50; const m = eins(s, 'muehle'); s = ja(s, { art: 'herstellen', ding: m.nr, ware: 'mehl' }).stand; const d = s.dinge.find((q) => q.nr === m.nr)!.arbeit![0]; expect(d.fertig - d.ab).toBe(Math.round(PRODUKTE.mehl.dauer / 2) * S); expect(s.traenke.fleiss).toBe(9);
    s = mit('stern'); const a = s.auftraege[0]; s.lager = { ...a.posten }; s = ja(s, { art: 'liefern', nr: a.nr }).stand; expect(s.wagen!.ep).toBe(a.ep * 2); expect(s.wagen!.lohn).toBe(a.lohn); s = mit('freundschaft'); s.lager.ei = 1; s = ja(s, { art: 'schenken', wer: 2, ware: 'ei' }).stand; expect(s.freunde[2].p).toBe(60);
  });
  it('Glückstrank: je Handgriff ein Schluck, deutlich mehr Funde', () => {
    const zaehle = (t: boolean) => { let s = am(20), n = 0; const f = eins(s, 'feld'), i = s.dinge.findIndex((d) => d.nr === f.nr); for (let k = 0; k < 900; k++) { if (t) s.traenke.glueck = 5; s.dinge[i].beet = { pflanze: 'weizen', ab: 0, reif: 0 }; s.lager.weizen = 0; const e = ja(s, { art: 'ernten', ding: f.nr }); n += e.funde.length; s = e.stand; if (t) expect(s.traenke.glueck).toBe(4); } return n; };
    expect(zaehle(true)).toBeGreaterThan(zaehle(false) * 2);
  });
});
describe('Tagesaufgaben', () => {
  it('ab Level 6 drei verschiedene, jeden Morgen neu, Fertiges wird gutgeschrieben', () => {
    expect(ja(reich(5), { art: 'uhr' }, T2).stand.tage).toBeNull(); let s = ja(am(20), { art: 'uhr' }, T2).stand; const q = s.tage!; expect(new Set(q.aufgaben.map((a) => a.id)).size).toBe(TAGE.anzahl); expect(q.bis - T2).toBeGreaterThan(0); expect(q.bis - T2).toBeLessThanOrEqual(24 * H); for (const a of q.aufgaben) { expect(a.ziel).toBeGreaterThan(0); expect(AUFGABEN[a.id].ab).toBeLessThanOrEqual(20); }
    expect(grund(s, { art: 'heuteHolen', i: 0 }, T2)).toBe('nichtFertig'); for (const a of q.aufgaben) s.zaehler[a.id] = (s.zaehler[a.id] ?? 0) + a.ziel; const e = ja(s, { art: 'heuteHolen', i: 0 }, T2); expect(e.staub).toBe(3); expect(grund(e.stand, { art: 'heuteHolen', i: 0 }, T2)).toBe('ungueltig'); expect(grund(e.stand, { art: 'tageHolen' }, T2)).toBe('nichtFertig');
    s = ja(e.stand, { art: 'uhr' }, q.bis + MIN).stand; expect(s.staub).toBe(3 * 3 + 4); expect(s.tage!.bis).toBeGreaterThan(q.bis); expect(s.tage!.aufgaben.every((a) => geschafft(s, a) === 0)).toBe(true);
  });
});
describe('Über viele Tage', () => {
  it('ein fleißiger Spieler kommt mit allem Neuen voran, ohne im Überfluss zu landen', () => {
    const b = new Bot(am(12, 5), T2); b.s.muenzen = 3000; b.s.splitter = 20; b.s.lagerStufe = b.s.speicherStufe = 6;
    for (let tag = 0; tag < 5; tag++) { b.spiele(3 * H, 3 * MIN, (s) => expect(gesund(s)).toEqual([])); b.t += 21 * H; }
    const s = b.s; expect(s.zaehler.verschenkt).toBeGreaterThan(10); expect(s.zaehler.herzen).toBeGreaterThan(2); expect(s.dorf.fertig).toBeGreaterThan(1); expect(Object.keys(s.sammlung.buch).length).toBeGreaterThan(8); expect(s.zaehler.gebraut).toBeGreaterThan(2); expect(s.zaehler.heute).toBeGreaterThan(3);
    expect(s.freunde.every((f) => f.p < 900)).toBe(true); expect(lesen(JSON.stringify(s), b.t)).toEqual(s);
  }, 60_000);
});
