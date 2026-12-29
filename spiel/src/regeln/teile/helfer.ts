import { BOTIN, MATERIAL, MINE, WAREN, epFuer, verkaeuflich, type Ware } from '../daten';
import { ganz, zufall, type Regeln } from '../kontext';
import { dingVon, gebaut, type Stand } from '../stand';
export type HelferAktion = { art: 'graben'; ding: number; hacke?: boolean } | { art: 'botinSchicken'; ware: Ware; groesse: number } | { art: 'botinHolen' };
/** Waren, die die Botin besorgen kann */
export const besorgbar = (s: Stand) => (Object.keys(WAREN) as Ware[]).filter((w) => WAREN[w].ort !== 'kiste' && !WAREN[w].selten && verkaeuflich(w) && WAREN[w].ab <= s.stufe);
export const botinMenge = (w: Ware, groesse: number) => BOTIN.groessen[groesse] * (WAREN[w].wert < 40 ? 4 : WAREN[w].wert < 150 ? 2 : 1);
export const botinPreis = (w: Ware, groesse: number) => Math.ceil(WAREN[w].wert * botinMenge(w, groesse) * BOTIN.faktor);
export const helfer: Regeln<HelferAktion> = {
  graben(k, a) {
    const d = dingVon(k.s, a.ding); if (d?.typ !== 'mine') return 'ungueltig'; if (d.bau) return 'imBau';
    if (!a.hacke && d.ruhe && d.ruhe.fertig > k.jetzt) return 'nichtFertig';
    const n = ganz(k.s, ...((a.hacke ? MINE.hacke : MINE.hand) as [number, number])); if (!k.passt('kohle', n)) return 'lagerVoll';
    if (a.hacke) { const nein = k.raus({ [MATERIAL.mine.dinge[0]]: 1 }); if (nein) return nein; } else d.ruhe = { ab: k.jetzt, fertig: k.jetzt + MINE.pause * 1000 };
    const da = MINE.funde.filter((f) => f.ab <= k.s.stufe), l = da.length ? da : MINE.funde.slice(0, 1), summe = l.reduce((q, f) => q + f.gewicht, 0);
    for (let i = 0; i < n; i++) { let r = zufall(k.s) * summe; const w = (l.find((f) => (r -= f.gewicht) < 0) ?? l[0]).ware as Ware; k.rein(w, 1); k.lerne(Math.ceil(epFuer(w) / 2)); }
    k.zaehle('graben'); k.fund('berg', 'graben');
  },
  botinSchicken(k, a) {
    if (!gebaut(k.s, 'botenbaum') || !besorgbar(k.s).includes(a.ware) || !BOTIN.groessen[a.groesse]) return 'ungueltig';
    const b = k.s.botin; if (b.weg) return 'belegt'; if (b.ruhe && b.ruhe.fertig > k.jetzt) return 'nichtFertig';
    const nein = k.zahle(botinPreis(a.ware, a.groesse)); if (nein) return nein;
    k.s.botin = { weg: { ware: a.ware, menge: botinMenge(a.ware, a.groesse), ab: k.jetzt, fertig: k.jetzt + BOTIN.weg[a.groesse] * 1000 }, ruhe: null }; k.zaehle('botin');
  },
  botinHolen(k) {
    const w = k.s.botin.weg; if (!w) return 'ungueltig'; if (w.fertig > k.jetzt) return 'nichtFertig'; if (!k.passt(w.ware, w.menge)) return 'lagerVoll';
    k.rein(w.ware, w.menge); k.s.botin = { weg: null, ruhe: { ab: k.jetzt, fertig: k.jetzt + BOTIN.ruhe * 1000 } };
  },
};
