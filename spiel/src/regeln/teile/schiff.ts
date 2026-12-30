// Lieferschiff am Steg: Kisten füllen, bevor es weiterfährt.
import { MATERIAL, SCHIFF, WAREN, epFuer, type Menge, type Ware } from '../daten';
import { waehle, zufall, type Regeln, type Uhr } from '../kontext';
import type { Kiste, Schiff, Stand } from '../stand';
import { bestellbar, hoechstens } from './auftraege';
export type SchiffAktion = { art: 'kisteFuellen'; i: number; trotz?: true } | { art: 'schiffAblegen' };
export const kisteLohn = (q: Kiste) => Math.round(WAREN[q.ware].wert * q.menge * SCHIFF.kiste);
export const schiffBonus = (f: Schiff) => Math.round(f.kisten.reduce((n, q) => n + WAREN[q.ware].wert * q.menge, 0) * SCHIFF.bonus);
export const amSteg = (s: Stand, jetzt: number) => !!s.schiff && s.schiff.ab <= jetzt && s.schiff.bis > jetzt;
function neuesSchiff(s: Stand, ab: number): Schiff {
  const l = bestellbar(s), kisten: Kiste[] = [];
  for (let i = 0; i < SCHIFF.sorten && l.length; i++) { const w = waehle(s, l) as Ware; l.splice(l.indexOf(w), 1); const n = Math.max(1, Math.round(hoechstens(w, s.stufe) * (.6 + zufall(s) * .6))); for (let j = 0; j < SCHIFF.jeSorte; j++) kisten.push({ ware: w, menge: n }); }
  return { ab, bis: ab + SCHIFF.bleibt * 1000, kisten };
}
export const schiff: Regeln<SchiffAktion> = {
  kisteFuellen(k, a) {
    const q = amSteg(k.s, k.jetzt) ? k.s.schiff!.kisten[a.i] : undefined; if (!q) return 'ungueltig'; if (q.voll) return 'belegt';
    const nein = k.hergeben({ [q.ware]: q.menge }, a.trotz); if (nein) return nein; q.voll = true;
    k.verdiene(kisteLohn(q)); k.lerne(Math.round(epFuer(q.ware) * q.menge * .7)); k.zaehle('kisten'); k.fund('himmel', 'kiste');
  },
  schiffAblegen(k) {
    const f = k.s.schiff; if (!f || !amSteg(k.s, k.jetzt)) return 'ungueltig';
    if (f.kisten.every((q) => q.voll)) {
      k.verdiene(schiffBonus(f)); k.s.splitter += SCHIFF.splitter; const l = Object.values(MATERIAL).filter((g) => g.ab <= k.s.stufe).flatMap((g) => g.dinge), m: Menge = {};
      for (let i = 0; i < SCHIFF.material; i++) { const w = waehle(k.s, l); m[w] = (m[w] ?? 0) + 1; } k.gib(m); k.zaehle('schiffe');
    }
    k.s.schiff = neuesSchiff(k.s, k.jetzt + SCHIFF.pause * 1000);
  },
};
export const schiffUhr: Uhr = {
  naechste: (s) => s.stufe < SCHIFF.ab ? Infinity : s.schiff?.bis ?? 0,
  lauf(k) {
    if (k.s.stufe < SCHIFF.ab) return; if (!k.s.schiff) { k.s.schiff = neuesSchiff(k.s, k.jetzt); return; }
    if (k.s.schiff.bis > k.jetzt) return; const ab = k.s.schiff.bis + SCHIFF.pause * 1000; // nach langer Pause liegt gleich wieder eins da
    k.s.schiff = neuesSchiff(k.s, ab + SCHIFF.bleibt * 1000 <= k.jetzt ? k.jetzt : ab);
  },
};
