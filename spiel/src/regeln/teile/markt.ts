// Marktstand mit eigenen Preisen und die Zeitung mit Angeboten der Nachbarn.
import { MARKT, MATERIAL, NACHBARN, WAREN, ZEITUNG, verkaeuflich, type Ware } from '../daten';
import { ganz, waehle, zufall, type Regeln, type Uhr } from '../kontext';
import { gebaut, vorteil, type Anzeige, type Stand } from '../stand';
export type MarktAktion = { art: 'anbieten'; ware: Ware; menge: number; preis: number; trotz?: true } | { art: 'marktHolen'; nr: number } | { art: 'marktPlatz' } | { art: 'zeitungKaufen'; i: number };
/** kleinster, üblicher und größter Preis */
export const preisSpanne = (w: Ware, n: number) => { const v = WAREN[w].wert * n; return { von: Math.max(1, Math.round(v * MARKT.faktor[0])), normal: Math.max(1, Math.round(v)), bis: Math.max(1, Math.floor(v * MARKT.faktor[1])) }; };
function neueZeitung(s: Stand): Anzeige[] {
  const l = (Object.keys(WAREN) as Ware[]).filter((w) => WAREN[w].ort !== 'kiste' && verkaeuflich(w) && WAREN[w].ab <= s.stufe), m = Object.values(MATERIAL).filter((g) => g.ab <= s.stufe).flatMap((g) => g.dinge), wer = NACHBARN.map((_, i) => i);
  return Array.from({ length: ZEITUNG.anzeigen }, () => {
    const von = wer.splice(ganz(s, 0, wer.length - 1), 1)[0], f = ZEITUNG.faktor[0] + zufall(s) * (ZEITUNG.faktor[1] - ZEITUNG.faktor[0]);
    if (zufall(s) < ZEITUNG.material || !l.length) return { von, ware: waehle(s, m) as Ware, menge: 1, preis: Math.round(ZEITUNG.materialPreis(s.stufe) * f / 1.8) };
    const w = l.splice(ganz(s, 0, l.length - 1), 1)[0], n = ganz(s, 1, WAREN[w].wert < 40 ? 8 : WAREN[w].wert < 150 ? 4 : 2); return { von, ware: w, menge: n, preis: Math.ceil(WAREN[w].wert * n * f) };
  });
}
export const markt: Regeln<MarktAktion> = {
  anbieten(k, a) {
    if (!gebaut(k.s, 'marktstand') || !Object.hasOwn(WAREN, a.ware) || !verkaeuflich(a.ware) || !Number.isInteger(a.menge) || a.menge < 1 || a.menge > MARKT.menge || !Number.isInteger(a.preis)) return 'ungueltig';
    const p = preisSpanne(a.ware, a.menge); if (a.preis < p.von || a.preis > p.bis) return 'ungueltig';
    if (k.s.markt.angebote.length >= k.s.markt.plaetze) return 'schlangeVoll';
    const nein = k.hergeben({ [a.ware]: a.menge }, a.trotz); if (nein) return nein;
    const f = a.preis / (WAREN[a.ware].wert * a.menge), dauer = MARKT.dauer * f ** 4 * (.5 + zufall(k.s)) * (1 + Math.log10(1 + a.preis) / 3) * (1 - vorteil(k.s, 'markt'));
    k.s.markt.angebote.push({ nr: k.s.naechsteNr++, ware: a.ware, menge: a.menge, preis: a.preis, ab: k.jetzt, fertig: k.jetzt + Math.round(dauer * 1000), kaeufer: ganz(k.s, 0, NACHBARN.length - 1) }); k.zaehle('angeboten');
  },
  marktHolen(k, a) { // verkauft: Münzen abholen. Sonst: Ware zurück ins Lager
    const m = k.s.markt, q = m.angebote.find((x) => x.nr === a.nr); if (!q) return 'ungueltig';
    if (q.fertig <= k.jetzt) { k.verdiene(q.preis); k.zaehle('verkauft', q.menge); k.lerne(1 + Math.round(Math.sqrt(q.preis) / 5)); }
    else { if (!k.passt(q.ware, q.menge)) return 'lagerVoll'; k.rein(q.ware, q.menge); }
    m.angebote = m.angebote.filter((x) => x !== q);
  },
  marktPlatz(k) { const m = k.s.markt; if (!gebaut(k.s, 'marktstand')) return 'ungueltig'; if (m.plaetze >= MARKT.max) return 'genug'; const nein = k.splitter(MARKT.kosten(m.plaetze)); if (nein) return nein; m.plaetze++; },
  zeitungKaufen(k, a) {
    const q = k.s.zeitung?.angebote[a.i]; if (!q) return 'ungueltig'; if (q.weg) return 'belegt'; if (k.s.muenzen < q.preis) return 'zuWenigMuenzen';
    if (!k.passt(q.ware, q.menge)) return 'lagerVoll'; k.zahle(q.preis); k.rein(q.ware, q.menge); q.weg = true; k.zaehle('eingekauft');
  },
};
export const zeitungUhr: Uhr = {
  naechste: (s) => gebaut(s, 'marktstand') ? s.zeitung?.bis ?? 0 : Infinity,
  lauf(k) { k.s.zeitung = { ab: k.jetzt, bis: k.jetzt + ZEITUNG.neu * 1000, angebote: neueZeitung(k.s) }; },
};
