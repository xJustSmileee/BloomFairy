// Gemeinsame Helfer für alle Tests.
import { neuerStand, tu, type Aktion, type Ding, type Stand } from '../src/regeln/kern';
import type { Typ } from '../src/regeln/daten';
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
  if (new Set(s.dinge.map((d) => d.nr)).size !== s.dinge.length) f.push('Nummer doppelt');
  return f;
}
