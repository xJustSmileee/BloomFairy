// Waren herstellen: Aufträge laufen nacheinander, auch wenn das Spiel zu ist.
import { PRODUKTE, objekt, type Menge, type Produkt } from '../daten';
import type { Regeln } from '../kontext';
import { dingVon, plaetze } from '../stand';
export type WerkAktion = { art: 'herstellen'; ding: number; ware: Produkt } | { art: 'abholen'; ding: number };
export const werke: Regeln<WerkAktion> = {
  herstellen(k, a) {
    const d = dingVon(k.s, a.ding), r = PRODUKTE[a.ware];
    if (!d?.arbeit || !r || objekt(d.typ)?.werk !== r.werk) return 'ungueltig';
    if (d.bau) return 'imBau';
    if (r.ab > k.s.stufe) return 'stufeZuNiedrig';
    if (d.arbeit.length >= plaetze(d)) return 'schlangeVoll';
    const nein = k.raus(r.braucht as Menge); if (nein) return nein;
    const ab = Math.max(k.jetzt, d.arbeit.at(-1)?.fertig ?? 0);
    d.arbeit.push({ ware: a.ware, anzahl: r.anzahl, ab, fertig: ab + r.dauer * 1000 });
  },
  abholen(k, a) { // so viel, wie ins Lager passt
    const d = dingVon(k.s, a.ding), l = d?.arbeit;
    if (!l) return 'ungueltig';
    if (!l.length || l[0].fertig > k.jetzt) return 'nichtFertig';
    if (!k.passt(l[0].ware, l[0].anzahl)) return 'lagerVoll';
    while (l.length && l[0].fertig <= k.jetzt && k.passt(l[0].ware, l[0].anzahl)) {
      const x = l.shift()!; k.rein(x.ware, x.anzahl); k.lerneWare(x.ware); k.zaehle('waren', x.anzahl); k.zaehle('waren.' + x.ware, x.anzahl);
    }
  },
};
