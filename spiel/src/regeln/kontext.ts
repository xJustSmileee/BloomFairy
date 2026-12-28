// Werkzeug für alle Aktionen: darf den (schon kopierten) Stand ändern und merkt sich, was dazugekommen ist.
import { epFuer, WAREN, eintraege, type Menge, type Ware } from './daten';
import { belegt, fehlend, hat, platz, type Stand } from './stand';
export type Grund = 'ungueltig' | 'nichtFertig' | 'belegt' | 'lagerVoll' | 'fehlt' | 'zuWenigMuenzen' | 'zuWenigSplitter' | 'schlangeVoll' | 'stufeZuNiedrig' | 'keinPlatz' | 'genug' | 'imBau' | 'nochTiere' | 'leer' | 'keineBlumen';
export type Antwort = Grund | { grund: Grund; fehlt?: Menge } | void;

/** Zufall mit festem Ablauf je Spielstand, zwischen 0 und 1 */
export function zufall(s: { saat: number }): number {
  s.saat = (s.saat + 0x6d2b79f5) | 0;
  let t = Math.imul(s.saat ^ (s.saat >>> 15), 1 | s.saat);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const ganz = (s: { saat: number }, von: number, bis: number) => von + Math.floor(zufall(s) * (bis - von + 1));
export const waehle = <T>(s: { saat: number }, l: readonly T[]): T => l[Math.floor(zufall(s) * l.length)];

export class Kontext {
  plus: Menge = {}; ep = 0;
  constructor(public s: Stand, public jetzt: number) {}
  /** passt so viel von dieser Ware noch hinein? */
  passt(w: Ware, n: number) { return WAREN[w].ort === 'kiste' || belegt(this.s) + n <= platz(this.s); }
  rein(w: Ware, n: number) { this.s.lager[w] = hat(this.s, w) + n; this.plus[w] = (this.plus[w] ?? 0) + n; }
  /** nimmt Waren weg, oder sagt, was fehlt */
  raus(m: Menge): Antwort {
    const f = fehlend(this.s, m); if (Object.keys(f).length) return { grund: 'fehlt', fehlt: f };
    for (const [w, n] of eintraege(m)) this.s.lager[w] = hat(this.s, w) - n;
  }
  zahle(n: number): Antwort { if (this.s.muenzen < n) return 'zuWenigMuenzen'; this.s.muenzen -= n; }
  splitter(n: number): Antwort { if (this.s.splitter < n) return 'zuWenigSplitter'; this.s.splitter -= n; }
  verdiene(n: number) { this.s.muenzen += n; this.zaehle('muenzen', n); }
  lerne(ep: number) { this.ep += ep; this.s.ep += ep; }
  lerneWare(w: Ware, n = 1) { this.lerne(epFuer(w) * n); }
  zaehle(name: string, n = 1) { this.s.zaehler[name] = (this.s.zaehler[name] ?? 0) + n; }
}
type Art = { art: string };
/** zu jeder Aktion gehört genau eine Funktion */
export type Regeln<A extends Art> = { [K in A['art']]: (k: Kontext, a: Extract<A, { art: K }>) => Antwort };
