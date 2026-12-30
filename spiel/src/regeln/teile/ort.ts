// Lindenwinkel zum Hinfahren: Kutsche flott machen, Gäste bewirten, Läden öffnen, Ansehen sammeln.
import { ANSEHEN, BEGEGNUNGEN, BEGEGNUNG_LOHN, BEGEGNUNG_NAMEN, BUMMEL, ERSTE_GAESTE, GAST_NAMEN, LADEN_NAMEN, LAEDEN, ORT, ORT_PLATZ, PAKET, STAMMGAESTE, STAMMGAST_AB, WAREN, epFuer, gastPlaetze, type Begegnung, type Laden, type Ware } from '../daten';
import { ganz, waehle, zufall, type Kontext, type Regeln, type Uhr } from '../kontext';
import { hat, type OrtGast, type Stand, type Wunsch } from '../stand';
import { bestellbar } from './auftraege';
import { beschenke } from './belohnungen';
export type OrtAktion = { art: 'kutscheFlott' } | { art: 'ortRaeumen'; stelle: number } | { art: 'gastGeben'; nr: number; i: number; trotz?: true } | { art: 'heimreise'; nr: number } | { art: 'paketeHolen' } | { art: 'ladenOeffnen'; laden: Laden } | { art: 'ortFeiern' } | { art: 'erzaehlen'; wer: number } | { art: 'begegnen'; id: Begegnung };

export const ladenOffen = (s: Stand, l: Laden) => !!s.ort.laeden[l];
/** Ein Gast fährt heim, sobald alles serviert und in Ruhe genossen ist. Infinity = er wartet noch auf etwas. */
export const heimAb = (g: OrtGast) => g.wunsch.every((w) => w.bis) ? Math.max(...g.wunsch.map((w) => w.bis!)) : Infinity;
/** reicht das Ansehen für das nächste Fest? */
export const ortFest = (s: Stand) => !!ANSEHEN[s.ort.stufe] && s.ort.punkte >= ANSEHEN[s.ort.stufe].ab;
export const platzFrei = (s: Stand) => s.ort.platz.length >= ORT_PLATZ;
const da = (s: Stand, wer: number) => s.ort.gaeste.some((g) => g.wer === wer);
/** so viele Stücke seiner Geschichte kennt man, wenn man ihm jetzt zuhört. Der laufende Besuch zählt mit. */
export const kannErzaehlen = (s: Stand, wer: number) => wer < STAMMGAST_AB ? 0 : ORT.erzaehlt.filter((n) => (s.ort.besuche[wer] ?? 0) + Number(da(s, wer)) >= n).length;
export const willErzaehlen = (s: Stand, wer: number) => da(s, wer) && kannErzaehlen(s, wer) > (s.ort.gehoert[wer] ?? 0);
/** was ein Gast gerade sagt, je Besuch etwas anderes */
export const gastSatz = (g: OrtGast) => { const l = STAMMGAESTE[g.wer - STAMMGAST_AB]?.sagt ?? BUMMEL; return l[g.nr % l.length]; };
export const treffenDa = (s: Stand, id: Begegnung) => BEGEGNUNGEN[id].wer.every((w) => da(s, w));

function wunsch(s: Stand, laden: Laden, /** so oft etwas, das schon im Lager liegt */ gern: number = ORT.vorrat): Wunsch {
  const kann = new Set(bestellbar(s)), gefragt = new Set(s.ort.gaeste.flatMap((g) => g.wunsch.filter((w) => !w.bis).map((w) => w.ware)));
  // erst ungeschützt und noch von niemandem gewünscht, sonst nehmen, was da ist
  const l = [(w: Ware) => !s.schutz.includes(w) && !gefragt.has(w), (w: Ware) => !s.schutz.includes(w), () => true].map((f) => LAEDEN[laden].will.filter((w) => kann.has(w) && f(w))).find((q) => q.length) ?? [...kann];
  const r = zufall(s), n = r < ORT.stueck[0] ? 1 : r < ORT.stueck[0] + ORT.stueck[1] ? 2 : 3, vorrat = l.filter((w) => hat(s, w) > 0), ausLager = vorrat.length > 0 && zufall(s) < gern, ware = waehle(s, ausLager ? vorrat : l);
  // aus dem Lager wünscht man sich nie mehr, als dort liegt: Dann kann man gleich helfen
  const viel = WAREN[ware].ort === 'ernte' ? n * ORT.ernteMal : n, menge = ausLager ? Math.min(viel, hat(s, ware)) : viel; return { laden, ware, menge, preis: Math.round(WAREN[ware].wert * menge * (ORT.faktor[0] + zufall(s) * (ORT.faktor[1] - ORT.faktor[0]))) };
}
/** Wer steigt aus? Am liebsten jemand, mit dem es eine neue Begegnung gibt, sonst eher wer lange nicht da war. Ladenbesitzer haben zu tun. */
function naechster(s: Stand): number | null {
  const l = GAST_NAMEN.map((_, i) => i).filter((i) => !da(s, i) && !LADEN_NAMEN.some((n) => LAEDEN[n].wer === i)); if (!l.length) return null;
  const neu = BEGEGNUNG_NAMEN.filter((b) => !s.ort.treffen[b]).map((b) => BEGEGNUNGEN[b].wer).flatMap(([a, b]) => da(s, a) ? [b] : da(s, b) ? [a] : []).filter((i) => l.includes(i)); if (neu.length && zufall(s) < .5) return waehle(s, neu);
  const last = l.map((i) => (i >= STAMMGAST_AB ? 1.5 : 1) / (1 + (s.ort.besuche[i] ?? 0))); let r = zufall(s) * last.reduce((a, b) => a + b, 0); return l.find((_, j) => (r -= last[j]) < 0) ?? l[0];
}
function ankunft(s: Stand, wer: number, ab: number, gern?: number) {
  const offen = LADEN_NAMEN.filter((l) => ladenOffen(s, l)), erst = waehle(s, offen), zwei = offen.length > 1 && zufall(s) >= ORT.einer ? waehle(s, offen.filter((l) => l !== erst)) : null;
  const g: OrtGast = { nr: s.naechsteNr++, wer, ab, wunsch: [wunsch(s, erst, gern)] }; s.ort.gaeste.push(g); if (zwei) g.wunsch.push(wunsch(s, zwei));
}
function kutsche(s: Stand, wann: number, wer: (number | null)[] = Array(ORT.sitze).fill(null), gern?: number) {
  for (const w of wer) { if (s.ort.gaeste.length >= gastPlaetze(s.ort.stufe)) break; const n = w ?? naechster(s); if (n === null) break; ankunft(s, n, wann, gern); }
  s.ort.ab = wann + ORT.takt * 1000;
}
const los = (k: Kontext) => (k.s.ort.flott ? undefined : 'ungueltig' as const), ansehen = (k: Kontext, n: number) => { k.s.ort.punkte += n; };
export const ort: Regeln<OrtAktion> = {
  kutscheFlott(k) {
    if (k.s.ort.flott) return 'ungueltig'; if (k.s.stufe < ORT.ab) return 'stufeZuNiedrig'; const nein = k.zahle(ORT.kutsche); if (nein) return nein;
    k.s.ort.flott = true; k.s.ort.laeden.teehaus = 1; kutsche(k.s, k.jetzt, [...ERSTE_GAESTE], 1); k.lerne(100);
  },
  ortRaeumen(k, a) {
    const o = k.s.ort; if (los(k) || !Number.isInteger(a.stelle) || a.stelle < 0 || a.stelle >= ORT_PLATZ || o.platz.includes(a.stelle)) return 'ungueltig';
    o.platz.push(a.stelle); ansehen(k, ORT.punkte.platz); k.lerne(10);
  },
  gastGeben(k, a) {
    const g = k.s.ort.gaeste.find((q) => q.nr === a.nr), w = g?.wunsch[a.i]; if (!g || !w || w.bis) return 'ungueltig';
    const nein = k.hergeben({ [w.ware]: w.menge }, a.trotz); if (nein) return nein;
    w.bis = Math.max(k.jetzt, ...g.wunsch.map((q) => q.bis ?? 0)) + ganz(k.s, ORT.sitzen[0], ORT.sitzen[1]) * 1000;
    k.verdiene(w.preis); k.lerne(Math.max(1, Math.round(epFuer(w.ware) * w.menge * ORT.ep))); ansehen(k, ORT.punkte.wunsch); k.zaehle('dorfwuensche'); if (g.wer < STAMMGAST_AB) k.freundlich(g.wer, 5);
  },
  heimreise(k, a) { const o = k.s.ort, g = o.gaeste.find((q) => q.nr === a.nr); if (!g || g.wunsch.some((w) => w.bis)) return 'ungueltig'; o.gaeste = o.gaeste.filter((q) => q !== g); },
  paketeHolen(k) {
    const o = k.s.ort, n = o.pakete; if (!n) return 'leer'; o.pakete = 0; ansehen(k, n * ORT.punkte.paket);
    for (let i = 0; i < n; i++) beschenke(k, { material: PAKET.material, staub: zufall(k.s) < PAKET.staub ? PAKET.staubMenge : 0, splitter: zufall(k.s) < PAKET.splitter ? 1 : 0 });
  },
  ladenOeffnen(k, a) {
    const o = k.s.ort, l = Object.hasOwn(LAEDEN, a.laden) ? LAEDEN[a.laden] : undefined; if (los(k) || !l || o.laeden[a.laden]) return 'ungueltig'; if (o.stufe < l.ab) return 'stufeZuNiedrig';
    const nein = k.zahle(l.preis); if (nein) return nein; o.laeden[a.laden] = 1; k.lerne(150); k.freundlich(l.wer, 20);
    // Wer schon da ist und nur einen Wunsch hat, schaut neugierig vorbei
    for (const g of o.gaeste.filter((q) => q.wunsch.length < 2 && !q.wunsch[0].bis).slice(0, 2)) g.wunsch.push(wunsch(k.s, a.laden));
  },
  ortFeiern(k) { if (los(k)) return 'ungueltig'; if (!ortFest(k.s)) return 'nichtFertig'; beschenke(k, ANSEHEN[k.s.ort.stufe].lohn); k.s.ort.stufe++; k.zaehle('dorffeste'); },
  erzaehlen(k, a) { const o = k.s.ort; if (!STAMMGAESTE[a.wer - STAMMGAST_AB] || !willErzaehlen(k.s, a.wer)) return 'ungueltig'; o.gehoert[a.wer] = (o.gehoert[a.wer] ?? 0) + 1; k.lerne(15); k.s.staub += 2; },
  begegnen(k, a) {
    if (!Object.hasOwn(BEGEGNUNGEN, a.id) || !treffenDa(k.s, a.id) || k.s.ort.treffen[a.id]) return 'ungueltig';
    k.s.ort.treffen[a.id] = { ab: k.jetzt }; beschenke(k, BEGEGNUNG_LOHN); ansehen(k, ORT.punkte.wunsch);
  },
};
/** Abreisen und Kutschen, in der richtigen Reihenfolge. Ist das Dorf voll, wartet die nächste Kutsche, bis ein Platz frei wird. */
export const ortUhr: Uhr = {
  naechste: (s) => !s.ort.flott ? Infinity : Math.min(s.ort.gaeste.length < gastPlaetze(s.ort.stufe) ? s.ort.ab : Infinity, ...s.ort.gaeste.map(heimAb)),
  lauf(k) {
    const s = k.s, o = s.ort; let frei = 0;
    for (let i = 0; i < 40; i++) {
      const g = [...o.gaeste].sort((a, b) => heimAb(a) - heimAb(b))[0], heim = g ? heimAb(g) : Infinity, kommt = o.gaeste.length < gastPlaetze(o.stufe) ? Math.max(o.ab, frei) : Infinity; if (Math.min(heim, kommt) > k.jetzt) return;
      if (heim <= kommt) { o.gaeste = o.gaeste.filter((q) => q !== g); o.pakete++; o.besuche[g.wer] = (o.besuche[g.wer] ?? 0) + 1; frei = heim; k.zaehle('dorfgaeste'); } else kutsche(s, kommt);
    }
  },
};
/** so viele Wünsche könnte man gerade erfüllen */
export const erfuellbar = (s: Stand) => s.ort.gaeste.reduce((n, g) => n + g.wunsch.filter((w) => !w.bis && !s.schutz.includes(w.ware) && hat(s, w.ware) >= w.menge).length, 0);
