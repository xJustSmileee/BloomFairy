import { ERFOLG_LOHN, ERFOLGE, MATERIAL, RAD, TAG, TRUHE, geschenke, type ErfolgArt, type Preis } from '../daten';
import { ganz, waehle, zufall, type Kontext, type Regeln, type Uhr } from '../kontext';
import type { Stand } from '../stand';
export type FreudeAktion = { art: 'geschenkHolen' } | { art: 'radDrehen' } | { art: 'truheOeffnen' } | { art: 'erfolgHolen'; id: ErfolgArt };
export const material = (s: Stand) => Object.values(MATERIAL).filter((g) => g.ab <= s.stufe).flatMap((g) => g.dinge);
/** einen Preis gutschreiben */
export function beschenke(k: Kontext, p: Preis) {
  if (p.muenzen) k.s.muenzen += p.muenzen; if (p.splitter) k.s.splitter += p.splitter; if (p.staub) k.s.staub += p.staub; if (p.ep) k.lerne(p.ep); if (p.deko) k.s.kiste[p.deko] = (k.s.kiste[p.deko] ?? 0) + 1;
  for (let i = 0; i < (p.material ?? 0); i++) k.rein(waehle(k.s, material(k.s)), 1);
}
/** so viele Sterne sind erreicht, abgeholt oder nicht */
export const erfolgStufe = (s: Stand, id: ErfolgArt) => ERFOLGE[id].ziele.filter((z) => (s.zaehler[id] ?? 0) >= z).length;
export const erfolgeOffen = (s: Stand) => (Object.keys(ERFOLGE) as ErfolgArt[]).filter((id) => erfolgStufe(s, id) > (s.erfolge[id] ?? 0));
export const belohnungen: Regeln<FreudeAktion> = {
  geschenkHolen(k) {
    const g = k.s.geschenk; if (g.ab > k.jetzt) return 'nichtFertig'; const l = geschenke(k.s.stufe);
    beschenke(k, l[g.tag % l.length]); k.s.geschenk = { ab: k.jetzt + TAG * 1000, tag: g.tag + 1 }; k.zaehle('geschenke');
  },
  radDrehen(k) {
    if (k.s.rad.ab > k.jetzt) return 'nichtFertig'; let r = zufall(k.s) * RAD.reduce((n, f) => n + f.chance, 0); const i = Math.max(0, RAD.findIndex((f) => (r -= f.chance) < 0));
    beschenke(k, RAD[i].preis(k.s.stufe)); k.s.rad = { ab: k.jetzt + TAG * 1000, feld: i }; k.zaehle('rad');
  },
  truheOeffnen(k) {
    if (k.s.truhe.ort === null) return 'ungueltig'; const r = zufall(k.s);
    beschenke(k, r < .45 ? { muenzen: 20 + ganz(k.s, 5, 15) * k.s.stufe } : r < .85 ? { material: ganz(k.s, 1, 2) } : { splitter: ganz(k.s, 1, 2) });
    k.s.truhe = { ab: k.jetzt + ganz(k.s, TRUHE.pause[0] * 60, TRUHE.pause[1] * 60) * 60_000, ort: null }; k.zaehle('truhen'); k.fund('himmel', 'truhe');
  },
  erfolgHolen(k, a) {
    if (!Object.hasOwn(ERFOLGE, a.id)) return 'ungueltig'; const n = k.s.erfolge[a.id] ?? 0; if (erfolgStufe(k.s, a.id) <= n) return 'nichtFertig';
    k.s.erfolge[a.id] = n + 1; beschenke(k, { splitter: ERFOLG_LOHN[n], ep: 10 * (n + 1) ** 2 }); k.zaehle('erfolge');
  },
};
export const truheUhr: Uhr = { naechste: (s) => s.stufe < TRUHE.ab || s.truhe.ort !== null ? Infinity : s.truhe.ab, lauf(k) { k.s.truhe.ort = ganz(k.s, 0, TRUHE.orte - 1); } };
