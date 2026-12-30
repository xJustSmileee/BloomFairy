// Gemeinsame Helfer für alle Tests.
import { neuerStand, tu, type Aktion, type Ding, type Stand } from '../src/regeln/kern';
import { kantenlaengeVon, type Typ } from '../src/regeln/daten';
export const T = 1_000_000_000, S = 1000, MIN = 60_000, H = 3_600_000;
export const ja = (s: Stand, a: Aktion, t = T) => { const e = tu(s, a, t); if (!e.ok) throw new Error(`${a.art}: ${e.grund} ${JSON.stringify(e.fehlt ?? '')}`); return e; };
export const grund = (s: Stand, a: Aktion, t = T) => { const e = tu(s, a, t); return e.ok ? 'ok' : e.grund; };
export const alle = (s: Stand, typ: Typ) => s.dinge.filter((d) => d.typ === typ);
export const eins = (s: Stand, typ: Typ): Ding => { const d = alle(s, typ)[0]; if (!d) throw new Error('fehlt: ' + typ); return d; };
/** Farm mit viel Geld auf einem bestimmten Level */
export const reich = (stufe = 1, saat = 1) => Object.assign(neuerStand(T, saat), { stufe, muenzen: 1_000_000, splitter: 1000 });
/** Prüft, was in jedem Spielstand immer gelten muss */
export function gesund(s: Stand) {
  const f: string[] = [];
  for (const [w, n] of Object.entries(s.lager)) if (!(n! >= 0) || !Number.isInteger(n)) f.push(`Lager ${w}: ${n}`);
  for (const k of ['muenzen', 'splitter', 'ep'] as const) if (!(s[k] >= 0) || !Number.isInteger(s[k])) f.push(`${k}: ${s[k]}`);
  for (const [w, n] of Object.entries(s.kiste)) if (!(n > 0) || !Number.isInteger(n)) f.push(`Schuppen ${w}: ${n}`);
  for (const [w, n] of Object.entries(s.zaehler)) if (!Number.isFinite(n) || n < 0) f.push(`Zähler ${w}: ${n}`);
  for (const [w, n] of Object.entries(s.erfolge)) if (n > 3) f.push(`Erfolg ${w}: ${n}`); for (const n of Object.values(s.saison.geholt)) if (n! > 8) f.push(`Jahreszeit: ${n}`);
  if (s.see.koeder < 0 || s.see.koeder > 12) f.push(`Köder ${s.see.koeder}`); if (s.markt.angebote.length > s.markt.plaetze || s.besuch.gaeste.length > 3 || s.auftraege.length > 9) f.push('zu viele Einträge');
  const o = s.ort; if (o.gaeste.length > 6 || new Set(o.gaeste.map((g) => g.wer)).size !== o.gaeste.length || o.platz.length > 8 || !(o.pakete >= 0) || !(o.punkte >= 0) || !(o.stufe >= 1 && o.stufe <= 5)) f.push('Dorf ' + JSON.stringify(o)); for (const g of o.gaeste) for (const w of g.wunsch) if (!(w.menge > 0) || !(w.preis > 0)) f.push('Wunsch ' + JSON.stringify(w));
  if (s.freunde.length !== 6) f.push('Freunde ' + s.freunde.length); for (const q of s.freunde) if (!(q.p >= 0) || !Number.isInteger(q.p) || q.geholt > 5) f.push('Freundschaft ' + JSON.stringify(q)); if (!(s.staub >= 0) || !Number.isInteger(s.staub)) f.push(`Staub ${s.staub}`); if (!(s.dorf.fertig >= 0 && s.dorf.fertig <= 6)) f.push(`Projekt ${s.dorf.fertig}`);
  for (const [t, n] of Object.entries(s.traenke)) if (!(n! > 0 && n! <= 90)) f.push(`Trank ${t}: ${n}`); for (const [t, n] of Object.entries(s.sammlung.buch)) if (!(n > 0)) f.push(`Fund ${t}: ${n}`);
  const feld = new Map<number, number>(); for (const d of s.dinge) { const b = kantenlaengeVon(d.typ); for (let i = 0; i < b; i++) for (let j = 0; j < b; j++) { const q = (d.x + i) * 100 + d.y + j; if (feld.has(q)) f.push(`${d.typ} ${d.nr} steht auf ${feld.get(q)}`); feld.set(q, d.nr); } }
  if (new Set(s.dinge.map((d) => d.nr)).size !== s.dinge.length) f.push('Nummer doppelt');
  return f;
}
