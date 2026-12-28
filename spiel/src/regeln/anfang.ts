// So beginnt eine neue Farm.
import { ANFANG, LAND, MARKT, SEE_REGELN, START } from './daten';
import { neuesDing, type Stand } from './stand';
import { ersteAuftraege } from './teile/auftraege';
export const VERSION = 8;
export function neuerStand(jetzt: number, saat = Math.floor(Math.random() * 2 ** 31)): Stand {
  const s: Stand = {
    version: VERSION, saat, naechsteNr: 1, zuletzt: jetzt, muenzen: START.muenzen, splitter: START.splitter, ep: 0, stufe: 1,
    lager: { ...START.lager }, lagerStufe: 1, speicherStufe: 1, dinge: [], land: [...LAND.start], kiste: {}, auftraege: [], wagen: null, schiff: null, besuch: { ab: 0, gaeste: [] }, markt: { plaetze: MARKT.plaetze, angebote: [] }, zeitung: null, geschenk: { ab: 0, tag: 0 }, rad: { ab: 0, feld: 0 }, truhe: { ab: jetzt + 600_000, ort: null }, erfolge: {}, botin: { weg: null, ruhe: null }, name: '', woche: null, saison: { punkte: {}, geholt: {} }, see: { koeder: SEE_REGELN.start, ab: 0, haken: null, buch: {} }, zaehler: {},
  };
  for (const a of ANFANG) { const d = neuesDing(s.naechsteNr++, a.typ, a.x, a.y); if (d.tiere) d.tiere = [null, null, null]; s.dinge.push(d); }
  s.auftraege = ersteAuftraege(s, jetzt);
  return s;
}
