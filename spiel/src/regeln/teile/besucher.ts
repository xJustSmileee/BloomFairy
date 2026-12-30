// Dorfbewohner kommen zur Farm und möchten etwas kaufen. Sie warten geduldig, bis man antwortet.
import { BESUCH, BESUCHER, FREUND, WAREN, epFuer, type Ware } from '../daten';
import { ganz, waehle, zufall, type Kontext, type Regeln, type Uhr } from '../kontext';
import { hat, herzen, schoenBonus, type Gast, type Stand } from '../stand';
import { bestellbar, hoechstens } from './auftraege';
export type BesuchAktion = { art: 'besuchAnnehmen'; nr: number; trotz?: true } | { art: 'besuchAblehnen'; nr: number };
const pause = (s: Stand) => ganz(s, BESUCH.pause[0], BESUCH.pause[1]) * 1000;
function neuerGast(s: Stand, ab: number): Gast {
  const l = bestellbar(s), da = l.filter((w) => hat(s, w) > 0 && !s.schutz.includes(w)), w: Ware = waehle(s, da.length && zufall(s) < .75 ? da : l), menge = ganz(s, 1, Math.max(1, Math.ceil(hoechstens(w, s.stufe) * .7)));
  const frei = BESUCHER.map((_, i) => i).filter((i) => !s.besuch.gaeste.some((g) => g.wer === i)), f = BESUCH.faktor[0] + zufall(s) * (BESUCH.faktor[1] - BESUCH.faktor[0]), wer = waehle(s, frei);
  return { nr: s.naechsteNr++, wer, ware: w, menge, preis: Math.max(1, Math.round(WAREN[w].wert * menge * f * (1 + schoenBonus(s) + FREUND.mehr * herzen(s, wer)))), spruch: ganz(s, 0, 5), ab };
}
const suche = (k: Kontext, nr: number) => k.s.besuch.gaeste.find((g) => g.nr === nr);
function geht(k: Kontext, g: Gast) { k.s.besuch.gaeste = k.s.besuch.gaeste.filter((x) => x !== g); k.s.besuch.ab = Math.max(k.s.besuch.ab, k.jetzt + pause(k.s)); }
export const besucher: Regeln<BesuchAktion> = {
  besuchAnnehmen(k, a) {
    const g = suche(k, a.nr); if (!g) return 'ungueltig'; const nein = k.hergeben({ [g.ware]: g.menge }, a.trotz); if (nein) return nein;
    geht(k, g); k.verdiene(g.preis); k.lerne(Math.max(1, Math.round(epFuer(g.ware) * g.menge * BESUCH.ep))); k.zaehle('besucher'); k.freundlich(g.wer, FREUND.wunsch); k.finde('liefern');
  },
  besuchAblehnen(k, a) { const g = suche(k, a.nr); if (!g) return 'ungueltig'; geht(k, g); },
};
export const besuchUhr: Uhr = {
  naechste: (s) => s.stufe < BESUCH.ab || s.besuch.gaeste.length >= BESUCH.plaetze ? Infinity : s.besuch.ab,
  lauf(k) { const b = k.s.besuch; if (!b.ab) b.ab = k.jetzt; while (b.gaeste.length < BESUCH.plaetze && b.ab <= k.jetzt) { b.gaeste.push(neuerGast(k.s, b.ab)); b.ab += pause(k.s); } },
};
