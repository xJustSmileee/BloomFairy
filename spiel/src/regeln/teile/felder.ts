// Säen und ernten.
import { PFLANZEN, type Pflanze } from '../daten';
import type { Regeln } from '../kontext';
import { dingVon } from '../stand';
export type FeldAktion = { art: 'saeen'; ding: number; pflanze: Pflanze } | { art: 'ernten'; ding: number };
export const felder: Regeln<FeldAktion> = {
  saeen({ s, jetzt }, a) {
    const p = PFLANZEN[a.pflanze], d = dingVon(s, a.ding);
    if (!p || !Object.hasOwn(PFLANZEN, a.pflanze) || d?.beet === undefined) return 'ungueltig';
    if (p.ab > s.stufe) return 'stufeZuNiedrig';
    if (d.beet) return 'belegt';
    if (s.muenzen < p.saat) return 'zuWenigMuenzen';
    s.muenzen -= p.saat; d.beet = { pflanze: a.pflanze, ab: jetzt, reif: jetzt + p.dauer * 1000 };
  },
  ernten(k, a) {
    const d = dingVon(k.s, a.ding), b = d?.beet;
    if (!d || !b) return 'ungueltig';
    if (b.reif > k.jetzt) return 'nichtFertig';
    const n = PFLANZEN[b.pflanze].ernte;
    if (!k.passt(b.pflanze, n)) return 'lagerVoll';
    k.rein(b.pflanze, n); k.lerneWare(b.pflanze); k.zaehle('ernte'); k.zaehle('ernte.' + b.pflanze); d.beet = null; k.finde('ernten');
  },
};
