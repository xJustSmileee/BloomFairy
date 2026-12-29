// Bäume und Büsche pflücken, wiederbeleben, entfernen. Dazu Bienen und Haustiere.
import { BAEUME, BELEBEN, BIENEN, HAUSTIERE, objekt, type Menge, type Ware } from '../daten';
import type { Kontext, Regeln } from '../kontext';
import { blumen, dingVon, honigDauer, type Ding } from '../stand';
export type BaumAktion = { art: 'pfluecken'; ding: number } | { art: 'beleben'; ding: number } | { art: 'roden'; ding: number } | { art: 'honig'; ding: number } | { art: 'verwoehnen'; ding: number };
const baumArt = (d?: Ding) => d && objekt(d.typ)?.baum;
export const belebenPreis = (d: Ding) => { const b = baumArt(d); return b ? Math.round(BAEUME[b].preis * BELEBEN.anteil) : 0; };
function bienenLos(k: Kontext, d: Ding) { const n = blumen(k.s, d); d.honig = n ? { ab: k.jetzt, fertig: k.jetzt + honigDauer(n) * 1000 } : null; return n; }
export const baeume: Regeln<BaumAktion> = {
  pfluecken(k, a) {
    const d = dingVon(k.s, a.ding), b = baumArt(d), z = d?.baum; if (!d || !b || !z || z.rest < 1) return 'ungueltig';
    if (z.reif > k.jetzt) return 'nichtFertig';
    const i = BAEUME[b], w = i.frucht as Ware; if (!k.passt(w, i.ernte)) return 'lagerVoll';
    k.rein(w, i.ernte); k.lerneWare(w, 2); k.zaehle('fruechte'); k.zaehle('ernte.' + w); d.baum = { ab: k.jetzt, reif: k.jetzt + i.dauer * 1000, rest: z.rest - 1 }; k.finde('pfluecken'); k.fund('wald', 'pfluecken');
  },
  beleben(k, a) {
    const d = dingVon(k.s, a.ding), b = baumArt(d); if (!d?.baum || !b || d.baum.rest > 0) return 'ungueltig';
    const nein = k.zahle(belebenPreis(d)); if (nein) return nein;
    d.baum = { ab: k.jetzt, reif: k.jetzt + BAEUME[b].dauer * 1000, rest: BELEBEN.male }; k.zaehle('belebt');
  },
  roden(k, a) { const d = dingVon(k.s, a.ding); if (!d?.baum || d.baum.rest > 0) return 'ungueltig'; k.s.dinge = k.s.dinge.filter((x) => x !== d); k.lerne(3); },
  honig(k, a) { // sammelt fertigen Honig ein und schickt die Bienen wieder los
    const d = dingVon(k.s, a.ding); if (!d || d.honig === undefined) return 'ungueltig';
    if (d.honig) { if (d.honig.fertig > k.jetzt) return 'nichtFertig'; if (!k.passt('honig', BIENEN.honig)) return 'lagerVoll'; k.rein('honig', BIENEN.honig); k.lerneWare('honig', BIENEN.honig); k.zaehle('honig'); bienenLos(k, d); return; }
    if (!bienenLos(k, d)) return 'keineBlumen';
  },
  verwoehnen(k, a) {
    const d = dingVon(k.s, a.ding), h = d && objekt(d.typ)?.haustier; if (!d || !h) return 'ungueltig';
    if (d.ruhe && d.ruhe.fertig > k.jetzt) return 'nichtFertig';
    const i = HAUSTIERE[h], nein = k.raus({ [i.futter]: i.menge } as Menge); if (nein) return nein;
    d.ruhe = { ab: k.jetzt, fertig: k.jetzt + i.ruhe * 1000 }; k.lerne(i.ep); k.zaehle('haustier');
  },
};
