// Kaufen, bauen, verschieben, einlagern.
import { objekt, SPLITTER, type Typ } from '../daten';
import type { Regeln } from '../kontext';
import { dingVon, frei, neuesDing, type Stand } from '../stand';
export type BauAktion =
  | { art: 'kaufen'; typ: Typ; x: number; y: number; d?: 1 } | { art: 'verschieben'; ding: number; x: number; y: number; d?: 1 }
  | { art: 'einlagern'; ding: number } | { art: 'richtfest'; ding: number } | { art: 'bauBeschleunigen'; ding: number } | { art: 'umbenennen'; name: string };
/** höchstens 20 Zeichen, keine Steuerzeichen */
export const saubererName = (n: string) => [...String(n).replace(/[\p{C}<>&"]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 20).join('').trim();
/** wie viele es davon schon gibt, eingelagerte zählen mit */
export const anzahl = (s: Stand, typ: string) => s.dinge.filter((d) => d.typ === typ).length + (s.kiste[typ] ?? 0);
export const kaufbar = (s: Stand, typ: Typ) => { const o = objekt(typ)!; return o.ab <= s.stufe && anzahl(s, typ) < o.max(s.stufe); };
/** Preis fürs Aufstellen: eingelagerte Dinge sind schon bezahlt */
export const preis = (s: Stand, typ: Typ) => s.kiste[typ] ? 0 : objekt(typ)!.preis(anzahl(s, typ));
export const einlagerbar = (s: Stand, nr: number) => { const d = dingVon(s, nr), o = d && objekt(d.typ); return !!o && !!d && (o.gruppe === 'deko' || (o.gruppe === 'feld' && !d.beet)); };
export const splitterFuer = (rest: number) => Math.max(1, Math.ceil(rest / 1000 / SPLITTER.sekunden));
export const bauen: Regeln<BauAktion> = {
  umbenennen(k, a) { const n = saubererName(a.name); if (!n) return 'ungueltig'; k.s.name = n; },
  kaufen(k, a) {
    const o = objekt(a.typ), s = k.s; if (!o) return 'ungueltig';
    const da = s.kiste[a.typ] ?? 0;
    if (!da) { if (o.ab > s.stufe) return 'stufeZuNiedrig'; if (!kaufbar(s, a.typ)) return 'genug'; }
    if (!frei(s, a.x, a.y, o.b)) return 'keinPlatz';
    const nein = k.zahle(preis(s, a.typ)); if (nein) return nein;
    const d = neuesDing(s.naechsteNr++, a.typ, a.x, a.y, k.jetzt); if (a.d) d.d = 1;
    if (da) { if (da > 1) s.kiste[a.typ] = da - 1; else delete s.kiste[a.typ]; }
    else { if (o.bau) d.bau = { ab: k.jetzt, fertig: k.jetzt + o.bau * 1000 }; k.zaehle('gekauft'); k.zaehle('gekauft.' + a.typ); }
    s.dinge.push(d);
  },
  verschieben(k, a) {
    const d = dingVon(k.s, a.ding), o = d && objekt(d.typ); if (!d || !o || o.hindernis) return 'ungueltig';
    if (!frei(k.s, a.x, a.y, o.b, d.nr)) return 'keinPlatz';
    d.x = a.x; d.y = a.y; if (a.d) d.d = 1; else delete d.d;
  },
  einlagern(k, a) {
    const d = dingVon(k.s, a.ding); if (!d) return 'ungueltig';
    if (!einlagerbar(k.s, a.ding)) return 'belegt';
    k.s.dinge = k.s.dinge.filter((x) => x !== d); k.s.kiste[d.typ] = (k.s.kiste[d.typ] ?? 0) + 1;
  },
  richtfest(k, a) {
    const d = dingVon(k.s, a.ding); if (!d?.bau) return 'ungueltig';
    if (d.bau.fertig > k.jetzt) return 'nichtFertig';
    delete d.bau; k.lerne(5 + objekt(d.typ)!.ab * 5); k.zaehle('gebaut');
  },
  bauBeschleunigen(k, a) {
    const d = dingVon(k.s, a.ding); if (!d?.bau || d.bau.fertig <= k.jetzt) return 'ungueltig';
    const nein = k.splitter(splitterFuer(d.bau.fertig - k.jetzt)); if (nein) return nein;
    d.bau.fertig = k.jetzt;
  },
};
