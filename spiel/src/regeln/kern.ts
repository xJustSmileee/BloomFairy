// Spielregeln ohne jede Darstellung: tu(stand, aktion, jetzt) ergibt einen neuen Stand oder einen Grund, warum es nicht geht.
// Gleicher Stand + gleiche Aktion + gleiche Zeit = gleiches Ergebnis. So kann später ein Server jede Aktion nachprüfen.
import { belohnung, epBis, STUFE_MAX, type Menge } from './daten';
import { Kontext, type Antwort, type Grund, type Uhr } from './kontext';
import type { Stand } from './stand';
import { angeln, koederUhr, type AngelAktion } from './teile/angeln';
import { aufgaben, tageUhr, wocheUhr, type AufgabenAktion } from './teile/aufgaben';
import { auftraege, tafelUhr, type AuftragAktion } from './teile/auftraege';
import { baeume, type BaumAktion } from './teile/baeume';
import { bauen, type BauAktion } from './teile/bauen';
import { belohnungen, truheUhr, type FreudeAktion } from './teile/belohnungen';
import { besucher, besuchUhr, type BesuchAktion } from './teile/besucher';
import { dorf, type DorfAktion } from './teile/dorf';
import { felder, type FeldAktion } from './teile/felder';
import { helfer, type HelferAktion } from './teile/helfer';
import { land, type LandAktion } from './teile/land';
import { lager, type LagerAktion } from './teile/lager';
import { markt, zeitungUhr, type MarktAktion } from './teile/markt';
import { ort, ortUhr, type OrtAktion } from './teile/ort';
import { schiff, schiffUhr, type SchiffAktion } from './teile/schiff';
import { tiere, type TierAktion } from './teile/tiere';
import { werke, type WerkAktion } from './teile/werke';
import { wunder, type WunderAktion } from './teile/wunder';
export * from './stand';
export { neuerStand, VERSION } from './anfang';
export { lesen, zeitHeilen } from './umwandeln';
export type { Grund } from './kontext';

export type Aktion = FeldAktion | TierAktion | WerkAktion | AuftragAktion | LagerAktion | BauAktion | BaumAktion | LandAktion | SchiffAktion | BesuchAktion | MarktAktion | FreudeAktion | HelferAktion | AufgabenAktion | AngelAktion | DorfAktion | WunderAktion | OrtAktion | { art: 'uhr' };
const REGELN = { ...felder, ...tiere, ...werke, ...auftraege, ...lager, ...bauen, ...baeume, ...land, ...schiff, ...besucher, ...markt, ...belohnungen, ...helfer, ...aufgaben, ...angeln, ...dorf, ...wunder, ...ort, uhr: () => {} } as Record<string, (k: Kontext, a: Aktion) => Antwort>;
const UHREN: Uhr[] = [tafelUhr, schiffUhr, besuchUhr, zeitungUhr, truheUhr, wocheUhr, tageUhr, koederUhr, ortUhr];
/** true: von selbst ist etwas fällig, dann soll die Anzeige die Aktion „uhr“ schicken */
export const uhrFaellig = (s: Stand, jetzt: number) => UHREN.some((u) => u.naechste(s, jetzt) <= jetzt);
const uhrLauf = (k: Kontext) => { for (const u of UHREN) if (u.naechste(k.s, k.jetzt) <= k.jetzt) u.lauf(k); };
/** aufstieg = erreichte Level, muenzen und splitter = Unterschied zu vorher (mit Belohnung) */
export type Ergebnis = { ok: true; stand: Stand; plus: Menge; muenzen: number; splitter: number; ep: number; /** Sternenstaub dazu oder weg */ staub: number; funde: { id: string; neu: boolean }[]; aufstieg: number[] } | { ok: false; grund: Grund; fehlt?: Menge };

/** Kopie eines Spielstands. Er besteht nur aus Listen, Objekten und einfachen Werten, deshalb geht das viel schneller als structuredClone. */
export function kopie<T>(o: T): T {
  if (Array.isArray(o)) return o.map(kopie) as T;
  if (o && typeof o === 'object') { const n: Record<string, unknown> = {}; for (const k in o) n[k] = kopie(o[k]); return n as T; }
  return o;
}
export function tu(alt: Stand, a: Aktion, jetzt: number): Ergebnis {
  const regel = Object.hasOwn(REGELN, a.art) ? REGELN[a.art] : undefined;
  if (!regel) return { ok: false, grund: 'ungueltig' };
  const s = kopie(alt), k = new Kontext(s, jetzt); uhrLauf(k); const nein = regel(k, a);
  if (nein) return typeof nein === 'string' ? { ok: false, grund: nein } : { ok: false, ...nein };
  const aufstieg: number[] = [];
  while (s.stufe < STUFE_MAX && s.ep >= epBis(s.stufe)) {
    s.ep -= epBis(s.stufe++); aufstieg.push(s.stufe);
    const b = belohnung(s.stufe); s.muenzen += b.muenzen; s.splitter += b.splitter;
  }
  uhrLauf(k); s.zuletzt = Math.max(s.zuletzt, jetzt);
  return { ok: true, stand: s, plus: k.plus, muenzen: s.muenzen - alt.muenzen, splitter: s.splitter - alt.splitter, ep: k.ep, staub: s.staub - alt.staub, funde: k.funde, aufstieg };
}
