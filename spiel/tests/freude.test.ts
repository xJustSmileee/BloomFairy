// Geschenke, Glücksrad, Truhen, Erfolge, Mine, Botin
import { describe, expect, it } from 'vitest';
import { BESUCH, BOTIN, ERFOLG_LOHN, ERFOLGE, MARKT, MINE, RAD, SCHIFF, SCHOEN, TAG, WAREN, ZEITUNG, geschenke, radTag, type ErfolgArt } from '../src/regeln/daten';
import { hat, type Stand } from '../src/regeln/kern';
import { bestellbar } from '../src/regeln/teile/auftraege';
import { erfolgeOffen } from '../src/regeln/teile/belohnungen';
import { besorgbar, botinMenge, botinPreis } from '../src/regeln/teile/helfer';
import { gesund, grund, H, ja, reich, S, T } from './hilfe';
const uhr = (s: Stand, t = T) => ja(s, { art: 'uhr' }, t).stand;
describe('Belohnungen', () => {
  it('Tagesgeschenk: einmal in 20 Stunden, auslassen schadet nicht, beim siebten dreht sich das Rad', () => {
    let s = reich(10), t = T; for (let i = 0; i < 9; i++) {
      const e = ja(s, { art: 'geschenkHolen' }, t), p = geschenke(10)[i % 7], rad = radTag(i) ? RAD[e.stand.rad.feld].preis(10) : {}; expect(radTag(i)).toBe(i === 6);
      if (!e.aufstieg.length) { expect(e.muenzen).toBe((p.muenzen ?? 0) + (rad.muenzen ?? 0)); expect(e.splitter).toBe((p.splitter ?? 0) + (rad.splitter ?? 0)); } expect(Object.values(e.plus).reduce((a, b) => a + b!, 0)).toBe((p.material ?? 0) + (rad.material ?? 0));
      s = Object.assign(e.stand, { stufe: 10, ep: 0 }); expect(grund(s, { art: 'geschenkHolen' }, t + TAG * S - 1)).toBe('nichtFertig'); t += (TAG + i * 86400) * S;
    }
  });
  it('Glücksrad trifft alle Felder', () => {
    const da = new Set<number>(); let s = reich(12), t = T; for (let i = 0; i < 300; i++) { s.geschenk.tag = 6; s = ja(s, { art: 'geschenkHolen' }, t).stand; da.add(s.rad.feld); t += TAG * S; }
    expect(da.size).toBe(8); expect(gesund(s)).toEqual([]);
  });
  it('sieben Geschenke bringen zusammen ungefähr so viel wie früher Geschenk und Rad einzeln', () => {
    const gewicht = RAD.reduce((n, f) => n + f.chance, 0), summe = (k: 'muenzen' | 'splitter' | 'material') => geschenke(10).reduce((n, p) => n + (p[k] ?? 0), 0) + RAD.reduce((n, f) => n + (f.preis(10)[k] ?? 0) * f.chance, 0) / gewicht;
    const muenzen = summe('muenzen') / (30 + 18 * 10); expect(muenzen).toBeGreaterThan(10); expect(muenzen).toBeLessThan(13); expect(summe('splitter')).toBeGreaterThan(14); expect(summe('splitter')).toBeLessThan(18); expect(summe('material')).toBeGreaterThan(8.5); expect(summe('material')).toBeLessThan(11);
  });
  it('Truhe erscheint, wird geöffnet, die nächste kommt später', () => { let s = uhr(reich(5), T + H); expect(s.truhe.ort).not.toBeNull(); s = ja(s, { art: 'truheOeffnen' }, T + H).stand; expect(s.truhe.ort).toBeNull(); expect(grund(s, { art: 'truheOeffnen' }, T + H)).toBe('ungueltig'); expect(uhr(s, T + 2.9 * H).truhe.ort).toBeNull(); expect(uhr(s, T + 7 * H).truhe.ort).not.toBeNull(); });
  it('Erfolge: jeder Stern genau einmal', () => {
    const s = reich(5); for (const id of Object.keys(ERFOLGE) as ErfolgArt[]) { const z = ERFOLGE[id].ziele; expect(z[0] < z[1] && z[1] < z[2], id).toBe(true); expect(grund(s, { art: 'erfolgHolen', id })).toBe('nichtFertig'); let q = structuredClone(s); q.zaehler[id] = z[2]; expect(erfolgeOffen(q)).toEqual([id]); for (let i = 0; i < 3; i++) { const e = ja(q, { art: 'erfolgHolen', id }); expect(e.splitter).toBeGreaterThanOrEqual(ERFOLG_LOHN[i]); q = e.stand; } expect(grund(q, { art: 'erfolgHolen', id })).toBe('nichtFertig'); }
    expect(grund(s, { art: 'erfolgHolen', id: 'toString' as ErfolgArt })).toBe('ungueltig');
  });
});
const mit = (stufe: number, typ: 'mine' | 'botenbaum') => { const s = reich(stufe); s.dinge.push({ nr: 900, typ, x: 33, y: 1, ...(typ === 'mine' && { ruhe: null }) }); s.lagerStufe = 99; return s; };
describe('Mine', () => {
  it('mit Händen und Pause oder mit Spitzhacke jederzeit', () => {
    let s = mit(20, 'mine'); s = ja(s, { art: 'graben', ding: 900 }).stand; expect(grund(s, { art: 'graben', ding: 900 })).toBe('nichtFertig'); expect(grund(s, { art: 'graben', ding: 900 }, T + MINE.pause * S)).toBe('ok'); expect(grund(s, { art: 'graben', ding: 900, hacke: true })).toBe('fehlt');
    s.lager.spitzhacke = 200; const da = new Set<string>(); for (let i = 0; i < 200; i++) { const e = ja(s, { art: 'graben', ding: 900, hacke: true }); for (const w of Object.keys(e.plus)) da.add(w); s = e.stand; } expect(hat(s, 'spitzhacke')).toBe(0); expect(da.size).toBe(MINE.funde.length); expect(grund(s, { art: 'graben', ding: 1 })).toBe('ungueltig');
    const v = mit(20, 'mine'); v.lagerStufe = 1; v.lager = { ei: 50, spitzhacke: 1 }; expect(grund(v, { art: 'graben', ding: 900, hacke: true })).toBe('lagerVoll'); expect(hat(v, 'spitzhacke')).toBe(1);
  });
  it('Erze werden nie bestellt, Barren nur mit Mine und Ofen', () => { const s = mit(30, 'mine'); expect(bestellbar(s).some((w) => WAREN[w].selten)).toBe(false); expect(bestellbar(s)).not.toContain('kupferbarren'); s.dinge.push({ nr: 901, typ: 'schmelze', x: 30, y: 9, arbeit: [] }); expect(bestellbar(s)).toContain('kupferbarren'); s.dinge = s.dinge.filter((d) => d.nr !== 900); expect(bestellbar(s)).not.toContain('kupferbarren'); });
});
describe('Botin', () => {
  it('holt Waren gegen Münzen und ruht danach', () => {
    let s = mit(12, 'botenbaum'); expect(grund(reich(12), { art: 'botinSchicken', ware: 'brot', groesse: 0 })).toBe('ungueltig'); for (const g of [-1, 3, .5]) expect(grund(s, { art: 'botinSchicken', ware: 'brot', groesse: g })).toBe('ungueltig'); expect(grund(s, { art: 'botinSchicken', ware: 'pralinen', groesse: 0 })).toBe('ungueltig'); expect(grund(s, { art: 'botinSchicken', ware: 'axt', groesse: 0 })).toBe('ungueltig');
    const e = ja(s, { art: 'botinSchicken', ware: 'brot', groesse: 2 }); expect(-e.muenzen).toBe(botinPreis('brot', 2)); s = e.stand; expect(grund(s, { art: 'botinSchicken', ware: 'brot', groesse: 0 })).toBe('belegt'); expect(grund(s, { art: 'botinHolen' })).toBe('nichtFertig');
    const t = T + BOTIN.weg[2] * S; s = ja(s, { art: 'botinHolen' }, t).stand; expect(hat(s, 'brot')).toBe(botinMenge('brot', 2)); expect(grund(s, { art: 'botinSchicken', ware: 'brot', groesse: 0 }, t)).toBe('nichtFertig'); expect(grund(s, { art: 'botinHolen' }, t)).toBe('ungueltig'); expect(grund(s, { art: 'botinSchicken', ware: 'brot', groesse: 0 }, t + BOTIN.ruhe * S)).toBe('ok');
  });
  it('ist nie eine Geldmaschine', () => { const verkauf = Math.max(MARKT.faktor[1], BESUCH.faktor[1] * (1 + SCHOEN.bonus), 1.4, SCHIFF.kiste + SCHIFF.bonus); expect(BOTIN.faktor).toBeGreaterThan(verkauf); expect(ZEITUNG.faktor[0]).toBeGreaterThan(verkauf); for (const w of besorgbar(reich(60))) for (const g of [0, 1, 2]) expect(botinPreis(w, g), w).toBeGreaterThan(WAREN[w].wert * botinMenge(w, g) * verkauf); });
});
