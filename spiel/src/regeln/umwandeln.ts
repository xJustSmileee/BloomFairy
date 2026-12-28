// Spielstände lesen. Ältere Fassungen werden Schritt für Schritt auf den neuesten Aufbau gebracht, nie weggeworfen.
import { VERSION, neuerStand } from './anfang';
import type { Menge } from './daten';
import type { Arbeit, Auftrag, Beet, Stand, Zeit } from './stand';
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
    const s = neuerStand(jetzt, a.saat);
    s.version = 2; s.muenzen = a.muenzen; s.lager = a.lager; s.lagerStufe = a.lagerStufe;
    s.dinge.filter((d) => d.typ === 'feld').forEach((d, i) => { d.beet = a.felder[i] ?? null; });
    for (const d of s.dinge) { if (d.typ === 'gehege_huhn') d.tiere = a.huehner; if (d.typ === 'muehle') d.arbeit = a.werke.muehle; if (d.typ === 'baeckerei') d.arbeit = a.werke.baeckerei; }
    s.auftraege = a.auftraege.map((x) => ({ ...x, nr: s.naechsteNr++, ep: lohnEp(x.posten) }));
    return s;
  },
};
const zahl = (x: unknown) => typeof x === 'number' && Number.isFinite(x);
function gutV1(s: Roh) {
  return zahl(s.muenzen) && s.felder?.length === 6 && s.huehner?.length === 3 && Array.isArray(s.werke?.muehle) && Array.isArray(s.werke?.baeckerei) && Array.isArray(s.auftraege) && !!s.lager;
}
function gut(s: Roh): s is Stand {
  return s.version === VERSION && ['saat', 'naechsteNr', 'muenzen', 'splitter', 'ep', 'stufe', 'lagerStufe'].every((k) => zahl(s[k])) && !!s.lager && typeof s.lager === 'object'
    && Array.isArray(s.dinge) && s.dinge.every((d: Roh) => zahl(d?.nr) && zahl(d.x) && zahl(d.y) && typeof d.typ === 'string') && Array.isArray(s.land) && Array.isArray(s.auftraege);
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
