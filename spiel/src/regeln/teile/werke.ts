// Waren herstellen: Aufträge laufen nacheinander, auch wenn das Spiel zu ist.
import { MEISTER, PRODUKTE, SCHLANGE, epFuer, objekt, type Menge, type Produkt } from '../daten';
import type { Antwort, Regeln } from '../kontext';
import { dingVon, plaetze, sterne, vorteil, type Ding, type Stand } from '../stand';
import { splitterFuer } from './bauen';
/** so lange dauert eine Ware hier gerade, in Sekunden */
export const werkDauer = (s: Stand, d: Ding, w: Produkt) => Math.max(1, Math.round(PRODUKTE[w].dauer * (1 - MEISTER.schneller[sterne(d)]) * (1 - vorteil(s, 'werke')) * (s.traenke.fleiss ? .5 : 1)));
export type WerkAktion = { art: 'herstellen'; ding: number; ware: Produkt } | { art: 'abholen'; ding: number } | { art: 'nochmal'; ding: number }
  | { art: 'platzKaufen'; ding: number } | { art: 'werkBeschleunigen'; ding: number };
export const werke: Regeln<WerkAktion> = {
  herstellen(k, a) {
    const d = dingVon(k.s, a.ding), r = PRODUKTE[a.ware];
    if (!d?.arbeit || !r || !Object.hasOwn(PRODUKTE, a.ware) || objekt(d.typ)?.werk !== r.werk) return 'ungueltig';
    if (d.bau) return 'imBau';
    if (r.ab > k.s.stufe) return 'stufeZuNiedrig';
    if (d.arbeit.length >= plaetze(d)) return 'schlangeVoll';
    const nein = k.raus(r.braucht as Menge); if (nein) return nein;
    const ab = Math.max(k.jetzt, d.arbeit.at(-1)?.fertig ?? 0);
    d.arbeit.push({ ware: a.ware, anzahl: r.anzahl, ab, fertig: ab + werkDauer(k.s, d, a.ware) * 1000 }); k.trank('fleiss');
  },
  abholen(k, a) { // so viel, wie ins Lager passt
    const d = dingVon(k.s, a.ding), l = d?.arbeit;
    if (!l) return 'ungueltig';
    if (!l.length || l[0].fertig > k.jetzt) return 'nichtFertig';
    if (!k.passt(l[0].ware, l[0].anzahl)) return 'lagerVoll';
    const eben: Produkt[] = [];
    while (l.length && l[0].fertig <= k.jetzt && k.passt(l[0].ware, l[0].anzahl)) {
      const x = l.shift()!; if (PRODUKTE[x.ware as Produkt].werk === objekt(d.typ)!.werk) eben.push(x.ware as Produkt); k.rein(x.ware, x.anzahl); k.lerne(Math.round(epFuer(x.ware) * (1 + MEISTER.ep[sterne(d)]))); d.benutzt = (d.benutzt ?? 0) + 1; k.zaehle('waren', x.anzahl); k.zaehle('waren.' + x.ware, x.anzahl); k.finde('abholen');
    }
    if (eben.length) d.vorhin = eben; // in alten Mühlen kann noch Futter liegen, das es dort nicht mehr gibt
  },
  nochmal(k, a) { // dasselbe wie eben, so viel davon, wie Zutaten und Plätze da sind
    const l = dingVon(k.s, a.ding)?.vorhin; if (!l?.length) return 'ungueltig'; let nein: Antwort = undefined, n = 0;
    for (const ware of l) { const q = werke.herstellen(k, { art: 'herstellen', ding: a.ding, ware }); if (q) nein ??= q; else n++; } if (!n) return nein;
  },
  platzKaufen(k, a) {
    const d = dingVon(k.s, a.ding); if (!d?.arbeit) return 'ungueltig'; const n = plaetze(d);
    if (n >= SCHLANGE.max) return 'genug';
    const nein = k.splitter(SCHLANGE.kosten(n)); if (nein) return nein; d.plaetze = n + 1;
  },
  werkBeschleunigen(k, a) { // das laufende Stück ist sofort fertig, alles dahinter rückt nach
    const d = dingVon(k.s, a.ding), i = d?.arbeit?.findIndex((x) => x.fertig > k.jetzt) ?? -1; if (!d?.arbeit || i < 0) return 'nichtFertig';
    const rest = d.arbeit[i].fertig - k.jetzt, nein = k.splitter(splitterFuer(rest)); if (nein) return nein;
    d.arbeit[i].fertig = k.jetzt; d.arbeit[i].ab = Math.min(d.arbeit[i].ab, k.jetzt); for (const x of d.arbeit.slice(i + 1)) { x.ab -= rest; x.fertig -= rest; }
  },
};
