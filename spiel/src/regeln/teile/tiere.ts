// Tiere füttern und ihre Gaben einsammeln.
import { TIERE, type Tier, type Ware } from '../daten';
import type { Regeln } from '../kontext';
import { dingVon, gehegePlatz, tierArt, type Stand } from '../stand';
export type TierAktion = { art: 'fuettern'; ding: number; tier: number } | { art: 'einsammeln'; ding: number; tier: number } | { art: 'tierKaufen'; ding: number };
/** jedes weitere Tier derselben Art kostet etwas mehr */
export const tierPreis = (s: Stand, t: Tier) => Math.round(TIERE[t].preis * (1 + .35 * s.dinge.reduce((n, d) => n + (tierArt(d) === t ? d.tiere!.length : 0), 0)));
export const tiere: Regeln<TierAktion> = {
  fuettern(k, a) {
    const d = dingVon(k.s, a.ding), t = d && tierArt(d);
    if (!d || !t || d.tiere?.[a.tier] === undefined) return 'ungueltig';
    if (d.bau) return 'imBau';
    if (d.tiere[a.tier]) return 'belegt';
    const nein = k.raus({ [TIERE[t].futter]: 1 }); if (nein) return nein;
    d.tiere[a.tier] = { ab: k.jetzt, fertig: k.jetzt + TIERE[t].dauer * 1000 };
  },
  einsammeln(k, a) {
    const d = dingVon(k.s, a.ding), t = d && tierArt(d), z = d?.tiere?.[a.tier];
    if (!d || !t || !z) return 'ungueltig';
    if (z.fertig > k.jetzt) return 'nichtFertig';
    const w = TIERE[t].gibt as Ware;
    if (!k.passt(w, 1)) return 'lagerVoll';
    k.rein(w, 1); k.lerneWare(w); k.zaehle('tiere'); k.zaehle('tiere.' + t); d.tiere![a.tier] = null; k.finde('einsammeln');
  },
  tierKaufen(k, a) {
    const d = dingVon(k.s, a.ding), t = d && tierArt(d); if (!d?.tiere || !t) return 'ungueltig';
    if (d.bau) return 'imBau';
    if (d.tiere.length >= gehegePlatz(k.s, t)) return 'genug';
    const nein = k.zahle(tierPreis(k.s, t)); if (nein) return nein;
    d.tiere.push(null); k.zaehle('tierGekauft');
  },
};
