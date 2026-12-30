// Spieltempo messen: ein Spieler mit Fingern statt Zauberhand. Jeder Handgriff kostet Zeit, er spart auf neue Gebäude und legt das Handy auch mal weg.
import { BEGEGNUNG_NAMEN, eintraege, HINDERNISSE, LADEN_NAMEN, LAEDEN, ORT, ORT_PLATZ, LAND, landPreis, MARKT, OBJEKTE, SCHLANGE, TIERE, verkaeuflich, WAREN, type Typ, type Ware } from '../src/regeln/daten';
import { ausbauMaterial, belegt, fehlend, freierPlatz, gebaut, gehegePlatz, hat, neuerStand, objektVon, plaetze, platz, reicht, type Aktion, type Stand } from '../src/regeln/kern';
import { anzahl, preis, splitterFuer } from '../src/regeln/teile/bauen';
import { landFrei } from '../src/regeln/teile/land';
import { materialPreis } from '../src/regeln/teile/lager';
import { preisSpanne } from '../src/regeln/teile/markt';
import { erfuellbar, ortFest, platzFrei, treffenDa, willErzaehlen } from '../src/regeln/teile/ort';
import { Bot } from './bot';
const MIN = 60_000, H = 3_600_000;
/** Sekunden je Handgriff. Wischen geht schnell, in Fenstern dauert es länger. */
const DAUER: Record<string, number> = { ernten: .5, saeen: .5, fuettern: .5, einsammeln: .5, pfluecken: 1, abholen: 1.5, herstellen: 2.5, liefern: 3, karrenLeeren: 1, kaufen: 6, uhr: 0, ortRaeumen: 1.5, gastGeben: 3, paketeHolen: 2, erzaehlen: 8, begegnen: 9 };
/** Spielzeiten: Minuten beim ersten Mal, danach [Uhrzeit nach dem Start in Stunden, Minuten] an jedem Tag */
export const ARTEN = {
  kurz: { erst: 15, tag: [[9, 6], [13, 6]] }, gemuetlich: { erst: 25, tag: [[3, 8], [8, 10], [12, 12]] }, fleissig: { erst: 45, tag: [[2, 12], [5, 12], [8, 15], [12, 20]] },
} as const;
export type Art = keyof typeof ARTEN;
export class Mensch extends Bot {
  aktiv = 0; ruhig = 0; tat = 0; abgelehnt = 0; warten = 0; laengste = 0; wartezeiten: { stufe: number; s: number }[] = [];
  stufen: { stufe: number; aktiv: number; tag: number }[] = []; kauf: { typ: string; ab: number; aktiv: number; tag: number }[] = []; frei: Record<string, number> = {}; muenzVoll = 0; schritte = 0; je: Record<number, { ruhig: number; aktiv: number }> = {};
  constructor(s: Stand, start: number) { super(s, start); this.grenze = .7; this.null0 = start; this.stand(); }
  null0: number;
  /** Besuche in Lindenwinkel: Tag, Sekunden, Münzen, erfüllte und offene Wünsche */ fahrten: { tag: number; s: number; muenzen: number; gab: number; offen: number; stufe: number }[] = []; dorfstufen: number[] = [];
  /** einmal je Spielzeit ins Dorf, wenn sich die Fahrt lohnt */
  insDorf() {
    const s = () => this.s; if (!s().ort.flott) { if (s().stufe < ORT.ab || s().muenzen < ORT.kutsche * 1.2 || !this.v({ art: 'kutscheFlott' })) return; this.dorfstufen[1] = this.tag(); } this.v({ art: 'uhr' }); if (!erfuellbar(s()) && !s().ort.pakete && platzFrei(s())) return;
    const ab = this.t, vor = s().muenzen; let gab = 0; this.zeit(5000);
    for (let i = 0; i < ORT_PLATZ; i++) if (!s().ort.platz.includes(i)) this.v({ art: 'ortRaeumen', stelle: i });
    if (s().ort.pakete) this.v({ art: 'paketeHolen' }); for (const b of BEGEGNUNG_NAMEN) if (!s().ort.treffen[b] && treffenDa(s(), b)) this.v({ art: 'begegnen', id: b });
    for (const g of [...s().ort.gaeste]) { if (willErzaehlen(s(), g.wer)) this.v({ art: 'erzaehlen', wer: g.wer }); g.wunsch.forEach((w, i) => { if (!w.bis && hat(s(), w.ware) >= w.menge && this.v({ art: 'gastGeben', nr: g.nr, i })) gab++; }); }
    const verdient = s().muenzen - vor; while (ortFest(s()) && this.v({ art: 'ortFeiern' })) this.dorfstufen[s().ort.stufe] = this.tag(); for (const l of LADEN_NAMEN) if (!s().ort.laeden[l] && s().ort.stufe >= LAEDEN[l].ab && s().muenzen > LAEDEN[l].preis * 1.2) this.v({ art: 'ladenOeffnen', laden: l });
    this.zeit(3000); this.fahrten.push({ tag: this.tag(), s: (this.t - ab) / 1000, muenzen: verdient, gab, offen: s().ort.gaeste.reduce((n, g) => n + g.wunsch.filter((w) => !w.bis).length, 0), stufe: s().ort.stufe });
  }
  tag() { return Math.floor((this.t - this.null0) / (24 * H)) + 1; }
  stand() { while (this.stufen.length < this.s.stufe) { const n = this.stufen.length + 1; this.stufen.push({ stufe: n, aktiv: this.aktiv, tag: this.tag() }); for (const [t, o] of Object.entries(OBJEKTE)) if (o.ab === n && (o.gruppe === 'werk' || o.gruppe === 'gehege') && !anzahl(this.s, t)) this.frei[t] = this.aktiv; } }
  zeit(ms: number) { this.t += ms; this.aktiv += ms; const j = (this.je[this.s.stufe] ??= { ruhig: 0, aktiv: 0 }); j.aktiv += ms; return j; }
  override v(a: Aktion) {
    if ((a.art === 'graben' || a.art === 'auswerfen') && belegt(this.s, 'lager') > platz(this.s, 'lager') * .7) return false;
    const ok = super.v(a); if (!ok) return ok;
    if (a.art !== 'uhr') { this.tat++; this.zeit((DAUER[a.art] ?? 2.5) * 1000); } if (a.art === 'ablehnen') this.abgelehnt++;
    if (a.art === 'kaufen' && a.typ in this.frei) { this.kauf.push({ typ: a.typ, ab: this.frei[a.typ], aktiv: this.aktiv, tag: this.tag() }); delete this.frei[a.typ]; }
    this.stand(); return ok;
  }
  /** Überschuss geht an den Marktstand, auch Erz und Fische. Bei vollem Lager bleiben Mine und Angel liegen. */
  override handel() {
    super.handel(); if (!gebaut(this.s, 'marktstand')) return;
    const eng = (w: Ware) => belegt(this.s, WAREN[w].ort as 'lager') > platz(this.s, WAREN[w].ort as 'lager') * .75;
    for (const [w, n] of eintraege(this.s.lager).filter(([w]) => WAREN[w].ort !== 'kiste' && verkaeuflich(w)).sort((a, b) => b[1] - a[1])) { if (n <= (eng(w) ? 5 : 14) || this.s.markt.angebote.length >= this.s.markt.plaetze) break; const menge = Math.min(10, n - 4); this.v({ art: 'anbieten', ware: w, menge, preis: preisSpanne(w, menge).normal }); }
    if (this.s.markt.angebote.length >= this.s.markt.plaetze && this.s.markt.plaetze < MARKT.max && this.s.splitter >= MARKT.kosten(this.s.markt.plaetze) + 5) this.v({ art: 'marktPlatz' });
  }
  /** erst neue Gebäude, dafür wird gespart, dann Tiere und Felder, dann Land */
  override kaufen() {
    const s = () => this.s;
    for (const wo of ['ernte', 'lager'] as const) { const m = ausbauMaterial(s(), wo); if (belegt(s(), wo) > platz(s(), wo) * .8) { const f = fehlend(s(), m), p = materialPreis(f); if (Object.keys(f).length && p <= 8 && s().splitter >= p) this.v({ art: 'materialHolen', menge: f }); } if (reicht(s(), m)) this.v({ art: 'ausbauen', wo }); }
    for (const d of s().dinge) { const h = objektVon(d)?.hindernis; if (h && hat(s(), HINDERNISSE[h].werkzeug)) this.v({ art: 'raeumen', ding: d.nr }); }
    const kauf = (typ: Typ) => { const p = preis(s(), typ) <= s().muenzen && freierPlatz(s(), OBJEKTE[typ].b); return !!p && this.v({ art: 'kaufen', typ, ...p }); };
    const offen = (Object.entries(OBJEKTE) as [Typ, (typeof OBJEKTE)[Typ]][]).filter(([t, o]) => ['werk', 'gehege', 'haus', 'baum', 'bienen'].includes(o.gruppe) && o.ab <= s().stufe && anzahl(s(), t) < Math.min(o.max(s().stufe), o.gruppe === 'baum' ? 3 : 9)).sort((a, b) => preis(s(), a[0]) - preis(s(), b[0]));
    for (const [t] of offen) kauf(t);
    const ziel = offen.find(([t, o]) => o.gruppe !== 'baum' && !anzahl(s(), t)), spart = !!ziel, darf = (p: number) => !ziel || p <= preis(s(), ziel[0]) * .15;
    for (const d of s().dinge) { const o = objektVon(d); if (o?.tier && !d.bau && d.tiere!.length < gehegePlatz(s(), o.tier) && (d.tiere!.length < 3 || darf(TIERE[o.tier].preis))) this.v({ art: 'tierKaufen', ding: d.nr }); }
    if (anzahl(s(), 'feld') < OBJEKTE.feld.max(s().stufe) && darf(preis(s(), 'feld'))) kauf('feld');
    if (!spart || !freierPlatz(s(), 3) || darf(landPreis(s().land.length - LAND.start.length))) for (let i = 0; i < 36; i++) { const p = `${i % 6},${Math.floor(i / 6)}`; if (landFrei(s(), p) && this.v({ art: 'landKaufen', p })) break; }
  }
  /** Sternensplitter: volle Werkstätten bekommen mehr Platz, kurze Restbauzeit wird übersprungen */
  splittern() {
    for (const d of this.s.dinge) {
      if (d.bau && d.bau.fertig > this.t && splitterFuer(d.bau.fertig - this.t) <= Math.min(3, this.s.splitter / 5)) this.v({ art: 'bauBeschleunigen', ding: d.nr });
      if (!d.bau && d.arbeit && d.arbeit.length >= plaetze(d) && plaetze(d) < SCHLANGE.max && this.s.splitter >= SCHLANGE.kosten(plaetze(d)) + 10) this.v({ art: 'platzKaufen', ding: d.nr });
    }
  }
  sitzung(minuten: number) {
    const ende = this.t + minuten * MIN; this.letzte = this.t; this.warten = 0; let dort = false;
    while (this.t < ende) { const vor = this.tat; this.schritt(); this.splittern(); this.schritte++; if (!dort && this.t > ende - minuten * MIN / 2) { dort = true; this.insDorf(); } if (this.tat === vor) { const j = this.zeit(2000); j.ruhig += 2000; this.ruhig += 2000; this.warten += 2000; } else { if (this.warten >= 30_000) this.wartezeiten.push({ stufe: this.s.stufe, s: this.warten / 1000 }); this.laengste = Math.max(this.laengste, this.warten); this.warten = 0; this.zeit(500); } }
    this.laengste = Math.max(this.laengste, this.warten);
  }
}
export interface Tag { tag: number; stufe: number; muenzen: number; splitter: number; aktiv: number; geliefert: number; verdient: number; felder: number; land: number; voll: string; ruhig: number; offen: string }
export function spieleTage(art: Art, saat: number, tage: number, start = Date.UTC(2027, 0, 4, 9)): { m: Mensch; tage: Tag[] } {
  const m = new Mensch(neuerStand(start, saat), start), l: Tag[] = [], a = ARTEN[art];
  for (let tag = 0; tag < tage; tag++) {
    const r = m.ruhig, ak = m.aktiv, g = m.geliefert, e = m.s.zaehler.muenzen ?? 0;
    if (!tag) m.sitzung(a.erst);
    for (const [h, min] of a.tag) { m.t = Math.max(m.t, start + (tag * 24 + h) * H); m.sitzung(min); }
    const s = m.s; l.push({ tag: tag + 1, stufe: s.stufe, muenzen: s.muenzen, splitter: s.splitter, aktiv: Math.round((m.aktiv - ak) / MIN), geliefert: m.geliefert - g, verdient: (s.zaehler.muenzen ?? 0) - e, felder: anzahl(s, 'feld'), land: s.land.length - 4, voll: (['ernte', 'lager'] as const).map((o) => Math.round(100 * belegt(s, o) / platz(s, o)) + '/' + platz(s, o)).join(' '), ruhig: Math.round(100 * (m.ruhig - r) / (m.aktiv - ak)), offen: Object.keys(m.frei).map((t) => `${t}:${preis(s, t as Typ)}`).join(' ') });
  }
  return { m, tage: l };
}
