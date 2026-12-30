import { describe, expect, it } from 'vitest';
import { fertige, neuerStand, reicht, type Stand } from '../src/regeln/kern';
import { objekt } from '../src/regeln/daten';
import { futterTipp, NEUES, SCHRITTE, stelle, type Hinweis } from '../src/ui/schritte';
import { alle, eins, gesund, ja, reich, S, T } from './hilfe';

/** Ein neuer Spieler, der nur tut, was Marlene gerade zeigt, und für jede Handlung zwei Sekunden braucht */
function spiele(start: Stand, tempo = 2 * S) {
  let s = start, t = T, n = 0, warten = 0, laengstes = 0; const wann: Record<string, number> = {}, texte: string[] = [];
  const tue = (h: Hinweis): boolean => {
    const z = h.ziel; if (!z || 'knopf' in z) return false;
    if ('karren' in z) { s = ja(s, { art: 'karrenLeeren' }, t).stand; return true; }
    if ('wischen' in z) {
      const f = z.wischen.map((nr) => s.dinge.find((d) => d.nr === nr)!); expect(f.length).toBeGreaterThan(0);
      if (f[0].beet) { for (const d of f) s = ja(s, { art: 'ernten', ding: d.nr }, t).stand; return true; }
      const auf = SCHRITTE[n].zeig(s, t, true).ziel; expect(auf).toHaveProperty('saeen'); for (const nr of (auf as { saeen: number[] }).saeen) s = ja(s, { art: 'saeen', ding: nr, pflanze: 'weizen' }, t).stand; return true;
    }
    if ('saeen' in z) throw new Error('Saatgut war gar nicht offen');
    const d = eins(s, z.ding);
    if (z.ding === 'gehege_huhn') { d.tiere!.forEach((x, i) => { if (x ? x.fertig <= t : true) s = ja(s, { art: x ? 'einsammeln' : 'fuettern', ding: d.nr, tier: i }, t).stand; }); return true; }
    if (z.ding === 'tafel') { s = ja(s, { art: 'liefern', nr: s.auftraege.find((a) => a.ab <= t && reicht(s, a.posten))!.nr }, t).stand; return true; }
    if (z.ding === 'muehle' || z.ding === 'futterkueche') { s = ja(s, fertige(d.arbeit, t).length ? { art: 'abholen', ding: d.nr } : { art: 'herstellen', ding: d.nr, ware: z.ding === 'futterkueche' ? 'futter' : 'mehl' }, t).stand; return true; }
    return false;
  };
  for (let i = 0; i < 400; i++) {
    while (SCHRITTE[n].fertig(s, t)) { wann[SCHRITTE[n].id] = (t - T) / S; n++; }
    if (SCHRITTE[n].id === 'laden') break;
    expect(SCHRITTE[n].ab ?? 1).toBeLessThanOrEqual(s.stufe); const h = SCHRITTE[n].zeig(s, t, false); if (texte.at(-1) !== h.text) texte.push(h.text);
    if (tue(h)) { warten = 0; t += tempo; } else { warten += S; laengstes = Math.max(laengstes, warten / S); t += S; }
    expect(gesund(s)).toEqual([]);
  }
  return { s, n, wann, laengstes, texte, dauer: (t - T) / S };
}

describe('Einführung', () => {
  it('neue Farm: die hintere Feldreihe ist sofort reif, vorn ist Platz zum Säen', () => {
    const s = neuerStand(T, 1), f = alle(s, 'feld'); expect(f.map((d) => !!d.beet)).toEqual([false, false, false, true, true, true]);
    for (const d of f.slice(3)) expect(ja(s, { art: 'ernten', ding: d.nr }, T).plus).toEqual({ weizen: 3 });
  });
  it('wer Marlene folgt, hat in unter zwei Minuten Level 2 und kann sich ein Feld kaufen', () => {
    for (const saat of [1, 7, 99, 12345]) {
      const e = spiele(neuerStand(T, saat)); expect(SCHRITTE[e.n].id).toBe('laden'); expect(e.s.stufe).toBe(2); expect(e.dauer).toBeLessThan(120);
      expect(e.wann.ernten).toBeLessThanOrEqual(2); expect(e.wann.liefern).toBeLessThan(15); expect(e.laengstes).toBeLessThanOrEqual(20);
      expect(e.wann.futter).toBeGreaterThanOrEqual(e.wann.eier); expect(e.wann.satt).toBeGreaterThan(e.wann.gemischt); expect(e.texte.some((t) => t.includes('Neues Futter mischst du in der Futtermühle')), 'Marlene erklärt das Hühnerfutter').toBe(true);
      expect(e.s.muenzen).toBeGreaterThanOrEqual(objekt('feld')!.preis(6)); if (saat === 1) console.log(e.wann, 'längstes Warten', e.laengstes, 'Münzen', e.s.muenzen);
    }
  });
  it('neue Tiere ohne Futter: Marlene zeigt zur Futtermühle, bis welches gemischt wird', () => {
    let s = reich(6); expect(futterTipp(s)).toBeNull(); const g = { nr: s.naechsteNr++, typ: 'gehege_mondkuh', x: 0, y: 0, tiere: [null] }; s = { ...s, lager: { mais: 4, erbse: 2 }, dinge: [...s.dinge, g] as Stand['dinge'] };
    expect(futterTipp(s)).toMatchObject({ text: expect.stringContaining('Futtermühle'), ziel: { ding: 'futterkueche' } });
    expect(futterTipp(ja(s, { art: 'herstellen', ding: eins(s, 'futterkueche').nr, ware: 'kuhfutter' }).stand)).toBeNull(); expect(futterTipp({ ...s, lager: { kuhfutter: 1 } })).toBeNull();
  });
  it('auch langsame Spieler kommen durch', () => { for (const tempo of [5, 15, 60]) expect(SCHRITTE[spiele(neuerStand(T, 3), tempo * S).n].id).toBe('laden'); });
  it('geht auch weiter, wenn schon alles verbraucht ist', () => {
    const s = neuerStand(T, 1); s.lager = {}; for (const f of alle(s, 'feld')) f.beet = null; expect(SCHRITTE[spiele(s).n].id).toBe('laden');
    const ohne = neuerStand(T, 1); ohne.auftraege.forEach((a) => { a.posten = { brot: 1 }; }); let t = ohne; t = ja(t, { art: 'ablehnen', nr: t.auftraege[0].nr }).stand; expect(gesund(t)).toEqual([]);
  });
  it('alle Sätze sind kurz', () => {
    const e = spiele(neuerStand(T, 1)); for (const t of [...e.texte, ...Object.values(NEUES).map((q) => q.text), ...SCHRITTE.slice(-2).map((q) => q.zeig(e.s, T, false).text)]) expect(t.length, t).toBeLessThanOrEqual(120);
  });
  it('gemerkte Stellen von früher und heute', () => {
    const ende = SCHRITTE.length; expect(stelle(null, null)).toBe(0); expect(stelle(null, '4')).toBe(ende); expect(stelle('99', null)).toBe(ende); expect(stelle('8', null)).toBe(ende); expect(stelle('3', null)).toBe(0);
    expect(stelle('fertig', null)).toBe(ende); SCHRITTE.forEach((q, i) => expect(stelle(q.id, null)).toBe(i)); expect(new Set(SCHRITTE.map((q) => q.id)).size).toBe(ende);
  });
  it('wer schon weit ist, überspringt die ersten Schritte', () => {
    const s = reich(5); Object.assign(s.zaehler, { ernte: 50, tiere: 9, auftraege: 4, waren: 8, gekauft: 3 }); for (const f of alle(s, 'feld')) f.beet = null;
    expect(SCHRITTE.filter((q) => !q.fertig(s, T)).map((q) => q.id)).toEqual(['abschied']);
  });
});
