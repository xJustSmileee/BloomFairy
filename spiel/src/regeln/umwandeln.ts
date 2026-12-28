// Spielstände lesen. Ältere Fassungen werden Schritt für Schritt auf den neuesten Aufbau gebracht, nie weggeworfen.
import { VERSION } from './anfang';
import type { Menge } from './daten';
import { freierPlatz, type Arbeit, type Auftrag, type Beet, type Stand, type Zeit } from './stand';
import { lohnEp } from './teile/auftraege';

interface StandV1 {
  version: 1; saat: number; naechsteNr: number; muenzen: number; lagerStufe: number; lager: Menge;
  felder: (Beet | null)[]; huehner: (Zeit | null)[]; werke: { muehle: Arbeit[]; baeckerei: Arbeit[] }; auftraege: Omit<Auftrag, 'ep'>[];
}
/* eslint-disable-next-line */
type Roh = any;
const SCHRITTE: Record<number, (s: Roh, jetzt: number) => Roh> = {
  // 1 -> 2: Felder, Hühner und Werkstätten werden frei verschiebbare Dinge, dazu Level und Sternensplitter
  1: (a: StandV1, jetzt) => {
    let nr = 1; const ding = (typ: string, x: number, y: number, mehr = {}) => ({ nr: nr++, typ, x, y, ...mehr });
    const dinge = [ding('haus', 24, 2), ding('muehle', 25, 5, { arbeit: a.werke.muehle }), ding('baeckerei', 27, 8, { arbeit: a.werke.baeckerei }), ding('gehege_huhn', 31, 9, { tiere: a.huehner }), ding('tafel', 30, 1), ...a.felder.map((b, i) => ding('feld', 30 + Math.floor(i / 3), 4 + i % 3, { beet: b }))];
    const s: Roh = { version: 2, saat: a.saat, naechsteNr: nr, zuletzt: jetzt, muenzen: a.muenzen, splitter: 5, ep: 0, stufe: 1, lager: a.lager, lagerStufe: a.lagerStufe, dinge, land: ['4,0', '5,0', '4,1', '5,1'], kiste: {}, zaehler: {} };
    s.auftraege = a.auftraege.map((x) => ({ ...x, nr: s.naechsteNr++, ep: lohnEp(x.posten) }));
    return s;
  },
  // 2 -> 3: eigener Kornspeicher für die Ernte. Beide Lager bekommen die alte Größe, damit alles hineinpasst.
  2: (s: Roh) => {
    s.version = 3; s.speicherStufe = s.lagerStufe; const p = freierPlatz(s, 2, 28, 3);
    if (p) s.dinge.push({ nr: s.naechsteNr++, typ: 'kornspeicher', ...p }); else s.kiste.kornspeicher = 1;
    return s;
  },
  // 3 -> 4: Schneckenkarren und Lieferschiff
  3: (s: Roh) => ({ ...s, version: 4, wagen: null, schiff: null }),
  // 4 -> 5: Besucher, Marktstand, Zeitung
  4: (s: Roh) => ({ ...s, version: 5, besuch: { ab: 0, gaeste: [] }, markt: { plaetze: 4, angebote: [] }, zeitung: null }),
  // 5 -> 6: Geschenke, Glücksrad, Truhen, Erfolge, Botin
  5: (s: Roh) => ({ ...s, version: 6, geschenk: { ab: 0, tag: 0 }, rad: { ab: 0, feld: 0 }, truhe: { ab: 0, ort: null }, erfolge: {}, botin: { weg: null, ruhe: null } }),
  // 6 -> 7: Name der Farm
  6: (s: Roh) => ({ ...s, version: 7, name: '' }),
  // 7 -> 8: Wochenaufgaben, Jahreszeiten, Angelsee
  7: (s: Roh) => ({ ...s, version: 8, woche: null, saison: { punkte: {}, geholt: {} }, see: { koeder: 5, ab: 0, haken: null, buch: {} } }),
};
const zahl = (x: unknown) => typeof x === 'number' && Number.isFinite(x);
function gutV1(s: Roh) {
  return zahl(s.muenzen) && s.felder?.length === 6 && s.huehner?.length === 3 && Array.isArray(s.werke?.muehle) && Array.isArray(s.werke?.baeckerei) && Array.isArray(s.auftraege) && !!s.lager;
}
function gut(s: Roh): s is Stand {
  return s.version === VERSION && typeof s.name === 'string' && ['saat', 'naechsteNr', 'muenzen', 'splitter', 'ep', 'stufe', 'lagerStufe', 'speicherStufe'].every((k) => zahl(s[k])) && !!s.lager && typeof s.lager === 'object'
    && Array.isArray(s.dinge) && s.dinge.every((d: Roh) => zahl(d?.nr) && zahl(d.x) && zahl(d.y) && typeof d.typ === 'string') && Array.isArray(s.land) && Array.isArray(s.auftraege) && Array.isArray(s.besuch?.gaeste) && Array.isArray(s.markt?.angebote) && [s.geschenk, s.rad, s.truhe, s.erfolge, s.botin, s.saison?.punkte, s.saison?.geholt, s.see?.buch].every((x) => !!x && typeof x === 'object');
}
/** null = nicht lesbar. Dann legt spiel.ts den Text beiseite, statt ihn zu überschreiben. */
export function lesen(text: string | null, jetzt = 0): Stand | null {
  if (!text) return null;
  try {
    let s = JSON.parse(text) as Roh;
    if (!s || typeof s !== 'object' || !zahl(s.version) || s.version > VERSION) return null;
    if (s.version === 1 && !gutV1(s)) return null;
    while (s.version < VERSION) { const v = s.version, f = SCHRITTE[v]; if (!f) return null; s = f(s, jetzt); if (s.version !== v + 1) return null; }
    return gut(s) ? s : null;
  } catch { return null; }
}

/** Alle Zeitangaben im Spielstand. Neue Zeiten müssen so heißen, dann werden sie mitgeheilt. */
const ZEITEN = new Set(['ab', 'fertig', 'reif', 'bis', 'zuletzt', 'zurueck']);
/** Wurde die Uhr am Handy zurückgestellt, wandern alle Zeiten mit. Sonst müsste man ewig warten. */
export function zeitHeilen(s: Stand, jetzt: number): Stand {
  const weg = s.zuletzt - jetzt; if (!(weg > 60_000)) return s;
  const gehe = (o: Roh) => { for (const k of Object.keys(o)) { const x = o[k]; if (typeof x === 'number') { if (ZEITEN.has(k) && x > 0) o[k] = x - weg; } else if (x && typeof x === 'object') gehe(x); } };
  const n = structuredClone(s); gehe(n); return n;
}
