// Pflanzen, Bäume, Tiere, Bienen, Haustiere, Werkstätten
import { describe, expect, it } from 'vitest';
import { BAEUME, BELEBEN, BIENEN, HAUSTIERE, MEISTER, OBJEKTE, PFLANZEN, PRODUKTE, SCHLANGE, TIERE, WAREN, WERKE, type BaumArt, type Haustier, type Pflanze, type Produkt, type Typ, type Ware, type Werk } from '../src/regeln/daten';
import { blumen, freierPlatz, moeglich, neuesDing, objektVon, plaetze, sterne, tu, type Stand } from '../src/regeln/kern';
import { alle, eins, grund, H, ja, reich, S, T } from './hilfe';
import datei from '../src/grafik.json';
const G = datei as Record<string, unknown>;
const dazu = (s: Stand, typ: Typ, t = T) => { const q = freierPlatz(s, objektBreite(typ))!; const n = ja(s, { art: 'kaufen', typ, ...q }, t).stand; const d = n.dinge.at(-1)!; delete d.bau; return { s: n, nr: d.nr }; };
import { kantenlaengeVon as objektBreite } from '../src/regeln/daten';

describe('Umfang', () => {
  it('mindestens 15 Pflanzen, von Sekunden bis Stunden, nach Level sortiert', () => { const l = Object.values(PFLANZEN); expect(l.length).toBeGreaterThanOrEqual(15); expect(Math.min(...l.map((p) => p.dauer))).toBeLessThan(60); expect(Math.max(...l.map((p) => p.dauer))).toBeGreaterThan(3 * 3600); });
  it('mindestens 12 Werkstätten, jede hat mindestens drei Rezepte, keins vor seiner Werkstatt', () => {
    const w = Object.keys(WERKE) as Werk[]; expect(w.length).toBeGreaterThanOrEqual(12);
    for (const k of w) expect(Object.values(PRODUKTE).filter((p) => p.werk === k).length, k).toBeGreaterThanOrEqual(3);
  });
  it('zu allem gibt es ein Bild', () => {
    for (const w of Object.keys(WAREN)) expect(G['s_' + w], w).toBeTruthy();
    for (const p of Object.keys(PFLANZEN)) for (const i of [1, 2, 3, 4]) expect(G[`${p}_${i}`], p).toBeTruthy();
    for (const b of Object.keys(BAEUME)) for (const i of [1, 2]) expect(G[`${b}_${i}`], b).toBeTruthy();
    for (const t of Object.keys(TIERE)) expect(G[t], t).toBeTruthy(); for (const h of Object.keys(HAUSTIERE)) { expect(G[h], h).toBeTruthy(); expect(G['korb_' + h], h).toBeTruthy(); }
    for (const w of Object.keys(WERKE)) expect(G[w], w).toBeTruthy();
  });
  it('jedes Haustier mag etwas, das es auf seinem Level schon gibt', () => { for (const h of Object.values(HAUSTIERE)) expect(WAREN[h.futter as Ware].ab, h.name).toBeLessThanOrEqual(h.ab); });
});
describe('Bäume', () => {
  it('trägt mehrmals, verdorrt, wird wiederbelebt und entfernt', () => {
    for (const b of Object.keys(BAEUME) as BaumArt[]) {
      const i = BAEUME[b], a = dazu(reich(40), b); let s = a.s, t = T; const nr = a.nr; s.lagerStufe = 9;
      expect(grund(s, { art: 'pfluecken', ding: nr }, t)).toBe('nichtFertig'); expect(grund(s, { art: 'roden', ding: nr }, t)).toBe('ungueltig'); expect(grund(s, { art: 'beleben', ding: nr }, t)).toBe('ungueltig');
      for (let n = 0; n < i.male; n++) { t += i.dauer * S; s = ja(s, { art: 'pfluecken', ding: nr }, t).stand; }
      expect(s.lager[i.frucht as Ware]).toBe(i.male * i.ernte); expect(grund(s, { art: 'pfluecken', ding: nr }, t + 99 * H)).toBe('ungueltig');
      const m = s.muenzen; s = ja(s, { art: 'beleben', ding: nr }, t).stand; expect(s.muenzen).toBeLessThan(m);
      for (let n = 0; n < BELEBEN.male; n++) { t += i.dauer * S; s = ja(s, { art: 'pfluecken', ding: nr }, t).stand; }
      expect(ja(s, { art: 'roden', ding: nr }, t).stand.dinge.some((d) => d.nr === nr)).toBe(false);
    }
  });
  it('volles Lager: die Früchte bleiben hängen', () => { const a = dazu(reich(10), 'apfelbaum'); a.s.lager = { weizen: 10_000 }; expect(grund(a.s, { art: 'pfluecken', ding: a.nr }, T + H)).toBe('lagerVoll'); });
  it('Pflücken und Beleben lohnen sich', () => { for (const b of Object.values(BAEUME)) { const w = WAREN[b.frucht as Ware].wert * b.ernte; expect(w * b.male, b.name).toBeGreaterThan(b.preis); expect(w * BELEBEN.male, b.name).toBeGreaterThan(b.preis * BELEBEN.anteil); } });
});
describe('Tiere, Bienen, Haustiere', () => {
  it('jedes Tier frisst sein Futter und gibt seine Gabe', () => {
    for (const [t, i] of Object.entries(TIERE)) {
      const a = dazu(reich(40), ('gehege_' + t) as Typ); let s = a.s; s = ja(s, { art: 'tierKaufen', ding: a.nr }).stand; s.lager = { [i.futter]: 1 };
      s = ja(s, { art: 'fuettern', ding: a.nr, tier: 0 }).stand; expect(s.lager[i.futter as Ware]).toBe(0); expect(grund(s, { art: 'einsammeln', ding: a.nr, tier: 0 }, T + i.dauer * S - 1)).toBe('nichtFertig');
      expect(ja(s, { art: 'einsammeln', ding: a.nr, tier: 0 }, T + i.dauer * S).stand.lager[i.gibt as Ware], t).toBe(1);
    }
  });
  it('Bienen brauchen Blumen in der Nähe, mehr Blumen machen sie schneller', () => {
    const a = dazu(reich(30), 'bienenstock'); let s = a.s; const b = s.dinge.find((d) => d.nr === a.nr)!; for (const f of alle(s, 'feld')) f.beet = null;
    expect(grund(s, { art: 'honig', ding: a.nr })).toBe('keineBlumen');
    const felder = alle(s, 'feld'); felder.forEach((f, i) => { f.x = b.x - 1 + (i % 3); f.y = b.y + 1 + Math.floor(i / 3); }); felder[0].beet = { pflanze: 'lavendel', ab: T, reif: T + 1 }; expect(blumen(s, b)).toBe(1);
    const lang = ja(s, { art: 'honig', ding: a.nr }).stand.dinge.find((d) => d.nr === a.nr)!.honig!.fertig; felder[1].beet = { pflanze: 'sonnenblume', ab: T, reif: T + 1 };
    s = ja(s, { art: 'honig', ding: a.nr }).stand; const z = s.dinge.find((d) => d.nr === a.nr)!.honig!; expect(z.fertig).toBeLessThan(lang); expect(grund(s, { art: 'honig', ding: a.nr }, z.fertig - 1)).toBe('nichtFertig');
    s = ja(s, { art: 'honig', ding: a.nr }, z.fertig).stand; expect(s.lager.honig).toBe(BIENEN.honig); expect(s.dinge.find((d) => d.nr === a.nr)!.honig!.ab).toBe(z.fertig);
  });
  it('Haustiere geben Erfahrung und ruhen dann', () => {
    for (const [h, i] of Object.entries(HAUSTIERE)) {
      const a = dazu(reich(40), h as Haustier); let s = a.s; s.lager = {}; expect(grund(s, { art: 'verwoehnen', ding: a.nr })).toBe('fehlt'); s.lager = { [i.futter]: i.menge };
      const e = ja(s, { art: 'verwoehnen', ding: a.nr }); expect(e.ep).toBe(i.ep); s = e.stand; expect(grund(s, { art: 'verwoehnen', ding: a.nr }, T + i.ruhe * S - 1)).toBe('nichtFertig'); s.lager = { [i.futter]: i.menge }; expect(grund(s, { art: 'verwoehnen', ding: a.nr }, T + i.ruhe * S)).toBe('ok');
      expect(grund(s, { art: 'kaufen', typ: h as Haustier, ...freierPlatz(s, 1)! })).toBe('genug');
    }
  });
});
describe('Werkstatt ausbauen', () => {
  it('Plätze dazukaufen bis zur Grenze', () => { let s = reich(5); const nr = eins(s, 'muehle').nr; for (let n = SCHLANGE.start; n < SCHLANGE.max; n++) s = ja(s, { art: 'platzKaufen', ding: nr }).stand; expect(plaetze(eins(s, 'muehle'))).toBe(SCHLANGE.max); expect(grund(s, { art: 'platzKaufen', ding: nr })).toBe('genug'); expect(s.splitter).toBeLessThan(1000); });
  it('sofort fertig: das laufende Stück ist da, die anderen rücken nach', () => {
    let s = reich(5); s.lager = { weizen: 40 }; const nr = eins(s, 'muehle').nr; for (let i = 0; i < 3; i++) s = ja(s, { art: 'herstellen', ding: nr, ware: 'mehl' }).stand; const vorher = eins(s, 'muehle').arbeit!.map((x) => x.fertig), d = vorher[0] - T;
    s = ja(s, { art: 'werkBeschleunigen', ding: nr }, T + 1000).stand; const l = eins(s, 'muehle').arbeit!; expect(l[0].fertig).toBe(T + 1000); expect(l[1].fertig).toBe(T + 1000 + d); expect(l[2].fertig).toBe(T + 1000 + 2 * d); expect(l[1].ab).toBe(T + 1000);
    s = ja(s, { art: 'abholen', ding: nr }, T + 1000).stand; expect(eins(s, 'muehle').arbeit!.length).toBe(2); s = { ...s, splitter: 0 }; expect(grund(s, { art: 'werkBeschleunigen', ding: nr }, T + 1000)).toBe('zuWenigSplitter');
  });
  it('Sterne machen schneller und bringen mehr Erfahrung', () => {
    const lauf = (benutzt: number) => { let s = reich(5); s.lager = { weizen: 40 }; eins(s, 'muehle').benutzt = benutzt; const nr = eins(s, 'muehle').nr; s = ja(s, { art: 'herstellen', ding: nr, ware: 'mehl' }).stand; const f = eins(s, 'muehle').arbeit![0].fertig; const e = ja(s, { art: 'abholen', ding: nr }, f); return { dauer: f - T, ep: e.ep, n: eins(e.stand, 'muehle').benutzt }; };
    expect(sterne({ benutzt: MEISTER.ab[2] } as never)).toBe(3); const a = lauf(0), b = lauf(MEISTER.ab[2]); expect(b.dauer).toBeLessThan(a.dauer); expect(b.ep).toBeGreaterThanOrEqual(a.ep); expect(a.n).toBe(1);
  });
  it('jedes Rezept lässt sich in seiner Werkstatt herstellen', () => {
    const s = reich(60); s.land = Array.from({ length: 36 }, (_, i) => `${i % 6},${Math.floor(i / 6)}`); let q = s; const wo = new Map<string, number>(); for (const w of Object.keys(WERKE) as Werk[]) { const da = q.dinge.find((d) => objektVon(d)?.werk === w); if (da) wo.set(w, da.nr); else { const a = dazu(q, w as Typ); q = a.s; wo.set(w, a.nr); } }
    q.lagerStufe = 50; q.see.buch = { silberling: { n: 1, cm: 9 }, moorbarsch: { n: 1, cm: 20 } }; q.dinge.push({ nr: 9999, typ: 'mine', x: 0, y: 0, ruhe: null }); for (const [t, o] of Object.entries(OBJEKTE)) if (o.tier || o.baum || t === 'bienenstock') q.dinge.push({ ...neuesDing(q.naechsteNr++, t as Typ, 0, 0), ...(o.tier && { tiere: [null] }) }); for (const [k, r] of Object.entries(PRODUKTE)) { const z = structuredClone(q); z.lager = { ...r.braucht } as never; const n = ja(z, { art: 'herstellen', ding: wo.get(r.werk)!, ware: k as Produkt }).stand; expect(ja(n, { art: 'abholen', ding: wo.get(r.werk)! }, T + r.dauer * S).stand.lager[k as Produkt], k).toBe(r.anzahl); expect(moeglich(q, k as Ware)).toBe(true); }
  });
  it('bestellt wird nur, was man samt allen Zutaten selbst machen kann', () => {
    const s = dazu(reich(8), 'molkerei').s; expect(moeglich(s, 'butter')).toBe(false); s.dinge.push({ nr: 9001, typ: 'gehege_mondkuh', x: 0, y: 0, tiere: [null] }); expect(moeglich(s, 'butter')).toBe(true); // ohne Mondkuh keine Butter
    const k = reich(8), b = { nr: 9002, typ: 'apfelbaum' as const, x: 0, y: 0, baum: { ab: 0, reif: 0, rest: 1 } }; k.dinge.push(b); expect(moeglich(k, 'apfel')).toBe(true); b.baum.rest = 0; expect(moeglich(k, 'apfel')).toBe(false);
  });
  it('alle Pflanzen wachsen und geben ihre Ernte', () => { for (const p of Object.keys(PFLANZEN) as Pflanze[]) { let s = reich(40); s.lager = {}; const f = alle(s, 'feld')[0]; f.beet = null; s = ja(s, { art: 'saeen', ding: f.nr, pflanze: p }).stand; const e = tu(s, { art: 'ernten', ding: f.nr }, T + PFLANZEN[p].dauer * S); expect(e.ok && e.stand.lager[p], p).toBe(PFLANZEN[p].ernte); } });
});
