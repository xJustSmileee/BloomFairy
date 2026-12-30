// So beginnt eine neue Farm.
import { ANFANG, FREUNDE, LAND, MARKT, PFLANZEN, SEE_REGELN, START } from './daten';
import { neuesDing, type Stand } from './stand';
import { ersteAuftraege } from './teile/auftraege';
export const VERSION = 13;
export const neuerOrt = (): Stand['ort'] => ({ flott: false, ab: 0, stufe: 1, punkte: 0, platz: [], laeden: {}, gaeste: [], pakete: 0, besuche: {}, gehoert: {}, treffen: {} });
export function neuerStand(jetzt: number, saat = Math.floor(Math.random() * 2 ** 31)): Stand {
  const s: Stand = {
    version: VERSION, saat, naechsteNr: 1, zuletzt: jetzt, muenzen: START.muenzen, splitter: START.splitter, ep: 0, stufe: 1,
    lager: { ...START.lager }, lagerStufe: 1, speicherStufe: 1, schutz: [], dinge: [], land: [...LAND.start], kiste: {}, auftraege: [], wagen: null, schiff: null, besuch: { ab: 0, gaeste: [] }, markt: { plaetze: MARKT.plaetze, angebote: [] }, zeitung: null, geschenk: { ab: 0, tag: 0 }, rad: { feld: 0 }, truhe: { ab: jetzt + 600_000, ort: null }, erfolge: {}, botin: { weg: null, ruhe: null }, name: '', woche: null, tage: null, saison: { punkte: {}, geholt: {} }, see: { koeder: SEE_REGELN.start, ab: 0, haken: null, buch: {} }, freunde: FREUNDE.map(() => ({ p: 0, ab: 0, geholt: 0 })), dorf: { fertig: 0, gegeben: {} }, sammlung: { buch: {}, geholt: {} }, staub: 0, traenke: {}, wunder: {}, ort: neuerOrt(), zaehler: {},
  };
  for (const a of ANFANG) { const d = neuesDing(s.naechsteNr++, a.typ, a.x, a.y); if (d.tiere) d.tiere = [null, null, null]; s.dinge.push(d); }
  // die hintere Feldreihe ist schon reif: Wer neu anfängt, erntet sofort
  for (const d of s.dinge.filter((q) => q.typ === 'feld').slice(3)) d.beet = { pflanze: 'weizen', ab: jetzt - PFLANZEN.weizen.dauer * 1000, reif: jetzt };
  s.auftraege = ersteAuftraege(s, jetzt);
  return s;
}
