// Aufbau des Spielstands und kleine Helfer zum Nachschlagen. Hier wird nichts verändert.
import { BAEUME, BIENEN, FISCHE, FREUND, LAGER, LAND, MATERIAL, MEISTER, MINE, PFLANZEN, PRODUKTE, PROJEKTE, SCHLANGE, SCHOEN, TIERE, VORTEIL, WAREN, eintraege, kantenlaengeVon, objekt, type AufgabenArt, type Fisch, type Fundort, type Menge, type Pflanze, type Produkt, type Saison, type Speicher, type Tier, type Trank, type Typ, type Vorteil, type Ware, type Werk, type WunderId, type Begegnung, type Laden } from './daten';

export interface Zeit { ab: number; fertig: number }
export interface Beet { pflanze: Pflanze; ab: number; reif: number }
export interface Arbeit { ware: Ware; anzahl: number; ab: number; fertig: number }
/** extra und splitter = seltene Zugabe */
export interface Auftrag { nr: number; posten: Menge; lohn: number; ep: number; ab: number; extra?: Menge; splitter?: number }
export interface Fahrt extends Zeit { lohn: number; ep: number; extra?: Menge; splitter?: number }
export interface Kiste { ware: Ware; menge: number; voll?: true }
/** ab = legt an, bis = muss weiter */
/** wer = Nummer im Verzeichnis der Dorfbewohner */
export interface Gast { nr: number; wer: number; ware: Ware; menge: number; preis: number; spruch: number; ab: number }
/** fertig = dann hat es jemand gekauft */
export interface Angebot extends Zeit { nr: number; ware: Ware; menge: number; preis: number; kaeufer: number }
export interface Anzeige { von: number; ware: Ware; menge: number; preis: number; weg?: true }
export interface Wochenziel { id: AufgabenArt; ziel: number; /** Zählerstand am Anfang */ start: number; geholt?: true }
export interface Schiff { ab: number; bis: number; kisten: Kiste[] }
/** Ein Ding auf der Farm. x, y = Ecke mit den kleinsten Werten, d = gespiegelt. Je nach Art sind nur einige Angaben gesetzt. */
export interface Ding {
  nr: number; typ: Typ; x: number; y: number; d?: 1; bau?: Zeit;
  beet?: Beet | null; tiere?: (Zeit | null)[]; arbeit?: Arbeit[]; plaetze?: number; /** so viele Waren schon hergestellt */ benutzt?: number; /** zuletzt eingesammelt, für „Noch einmal“ */ vorhin?: Produkt[];
  /** rest = so oft trägt der Baum noch, 0 = verdorrt */ baum?: { ab: number; reif: number; rest: number }; honig?: Zeit | null; /** Haustier: satt und müde bis */ ruhe?: Zeit | null;
}
/** Was ein Gast im Dorf möchte. bis = serviert, so lange genießt er noch */
export interface Wunsch { laden: Laden; ware: Ware; menge: number; preis: number; bis?: number }
/** wer = Nummer in GAST_NAMEN, ab = angekommen */
export interface OrtGast { nr: number; wer: number; ab: number; wunsch: Wunsch[] }
export interface Stand {
  version: number; saat: number; naechsteNr: number; zuletzt: number;
  muenzen: number; splitter: number; ep: number; stufe: number;
  lager: Menge; lagerStufe: number; speicherStufe: number; /** Lieblingswaren: werden nicht aus Versehen verkauft oder verschenkt */ schutz: Ware[];
  dinge: Ding[]; land: string[]; /** eingelagerte Dinge nach Art */ kiste: Record<string, number>;
  auftraege: Auftrag[]; /** unterwegs oder mit Lohn zurück */ wagen: Fahrt | null; schiff: Schiff | null;
  /** ab = dann kommt der nächste Besucher */ besuch: { ab: number; gaeste: Gast[] }; markt: { plaetze: number; angebote: Angebot[] }; zeitung: { ab: number; bis: number; angebote: Anzeige[] } | null;
  geschenk: { ab: number; tag: number }; /** feld = letzter Gewinn */ rad: { feld: number }; /** ort = hier liegt gerade eine Truhe */ truhe: { ab: number; ort: number | null }; /** so viele Sterne sind schon abgeholt */ erfolge: Record<string, number>;
  botin: { weg: (Zeit & { ware: Ware; menge: number }) | null; ruhe: Zeit | null };
  /** Name der Farm */ name: string;
  woche: { bis: number; aufgaben: Wochenziel[]; alle?: true } | null; /** drei kleine Aufgaben für heute */ tage: { bis: number; aufgaben: Wochenziel[]; alle?: true } | null; saison: { punkte: Partial<Record<Saison, number>>; geholt: Partial<Record<Saison, number>> };
  /** ab = dann gibt es den nächsten Köder */ see: { koeder: number; ab: number; haken: { fisch: Fisch; cm: number } | null; buch: Partial<Record<Fisch, { n: number; cm: number }>> };
  /** je Dorfbewohner: Freundschaft, nächstes Geschenk ab, abgeholte Herzen */ freunde: { p: number; ab: number; geholt: number }[];
  /** fertige Projekte und was schon in den Körben liegt */ dorf: { fertig: number; gegeben: Menge };
  /** wie oft gefunden, welche Reihen belohnt */ sammlung: { buch: Record<string, number>; geholt: Partial<Record<Fundort, 1>> };
  /** Sternenstaub, und so viele Handgriffe wirkt jeder Trank noch */ staub: number; traenke: Partial<Record<Trank, number>>;
  /** erlebte kleine Wunder, ab = wann zum ersten Mal */ wunder: Partial<Record<WunderId, { ab: number }>>;
  /** Lindenwinkel zum Hinfahren. ab = nächste Kutsche, platz = freigeräumte Stellen, besuche und gehoert je Gast */
  ort: { flott: boolean; ab: number; stufe: number; punkte: number; platz: number[]; laeden: Partial<Record<Laden, 1>>; gaeste: OrtGast[]; pakete: number; besuche: Record<string, number>; gehoert: Record<string, number>; treffen: Partial<Record<Begegnung, { ab: number }>> };
  /** zählt alles mit: Erfolge, Statistik und Wochenaufgaben lesen hier */
  zaehler: Record<string, number>;
}

export const speicherStufe = (s: Stand, wo: Speicher) => wo === 'ernte' ? s.speicherStufe : s.lagerStufe;
/** dauerhafte Hilfe aus einem fertigen Dorfprojekt, sonst 0 */
export const vorteil = (s: Stand, v: Vorteil) => PROJEKTE.slice(0, s.dorf.fertig).some((p) => p.vorteil === v) ? VORTEIL[v].wert : 0;
export const platz = (s: Stand, wo: Speicher) => LAGER.start + (speicherStufe(s, wo) - 1) * LAGER.jeStufe + vorteil(s, 'lager');
/** so viele Herzen hat die Freundschaft mit einem Dorfbewohner */
export const herzen = (s: Stand, wer: number) => FREUND.herzen.filter((n) => (s.freunde[wer]?.p ?? 0) >= n).length;
export const belegt = (s: Stand, wo: Speicher) => eintraege(s.lager).reduce((n, [w, a]) => n + (WAREN[w].ort === wo ? a : 0), 0);
/** das braucht der nächste Ausbau */
export const ausbauMaterial = (s: Stand, wo: Speicher): Menge => Object.fromEntries(MATERIAL[wo].dinge.map((w) => [w, LAGER.stueck(speicherStufe(s, wo))]));
export const hat = (s: Stand, w: Ware) => s.lager[w] ?? 0;
export function fehlend(s: Stand, m: Menge): Menge {
  const f: Menge = {};
  for (const [w, n] of eintraege(m)) if (hat(s, w) < n) f[w] = n - hat(s, w);
  return f;
}
export const reicht = (s: Stand, m: Menge) => Object.keys(fehlend(s, m)).length === 0;

export const dingVon = (s: Stand, nr: number) => s.dinge.find((d) => d.nr === nr);
export const alle = (s: Stand, typ: Typ) => s.dinge.filter((d) => d.typ === typ);
export const werkDing = (s: Stand, w: Werk) => s.dinge.find((d) => objekt(d.typ)?.werk === w);
export const fertige = (l: Arbeit[] | undefined, jetzt: number) => (l ?? []).filter((x) => x.fertig <= jetzt);
export const plaetze = (d: Ding) => d.plaetze ?? SCHLANGE.start;
/** Meistersterne einer Werkstatt, 0 bis 3 */
export const sterne = (d: Ding) => MEISTER.ab.filter((n) => (d.benutzt ?? 0) >= n).length;
/** so viel blüht rund um den Bienenstock */
export function blumen(s: Stand, d: Ding): number {
  return s.dinge.filter((x) => Math.hypot(x.x - d.x, x.y - d.y) <= BIENEN.umkreis && ((x.beet && PFLANZEN[x.beet.pflanze].bluete) || (x.baum && x.baum.rest > 0) || objekt(x.typ)?.bluete)).length;
}
export const honigDauer = (n: number) => Math.round(BIENEN.dauer / (1 + BIENEN.jeBlume * Math.min(BIENEN.hoechstens, n)));
/** steht so ein Gebäude fertig auf der Farm? */
export const gebaut = (s: Stand, typ: Typ) => s.dinge.some((d) => d.typ === typ && !d.bau);
/** Schönheitspunkte aller aufgestellten Deko und der Aufschlag, den Besucher dafür zahlen */
export const schoenheit = (s: Stand) => s.dinge.reduce((n, d) => n + (objekt(d.typ)?.schoen ?? 0), 0);
export const schoenBonus = (s: Stand) => SCHOEN.bonus * Math.min(1, schoenheit(s) / SCHOEN.voll);
export const imBau = (d: Ding) => !!d.bau;
/** so viele Tiere passen in ein Gehege: am Anfang 3, mit dem Level bis zu 6 */
export const gehegePlatz = (s: { stufe: number }, t: Tier) => Math.min(6, 3 + Math.floor(Math.max(0, s.stufe - TIERE[t].ab) / 6));
export const objektVon = (d: Ding) => objekt(d.typ);
export const tierArt = (d: Ding): Tier | undefined => objekt(d.typ)?.tier;
const TIER_VON = Object.fromEntries(Object.entries(TIERE).map(([t, i]) => [i.gibt, t])), BAUM_VON = Object.fromEntries(Object.entries(BAEUME).map(([b, i]) => [i.frucht, b])), ERZE = new Set<string>(MINE.funde.map((f) => f.ware));
/** Kann der Spieler diese Ware gerade selbst herstellen, mit allen Zutaten? gemerkt = schon beantwortete Waren, wenn man viele auf einmal fragt. */
export function moeglich(s: Stand, w: Ware, gemerkt = new Map<Ware, boolean>()): boolean {
  const alt = gemerkt.get(w); if (alt !== undefined) return alt; let ja = WAREN[w].ab <= s.stufe; const p = PRODUKTE[w as Produkt];
  if (!ja) ja = false;
  else if (p) ja = s.dinge.some((d) => !d.bau && objekt(d.typ)?.werk === p.werk) && eintraege(p.braucht as Menge).every(([z]) => moeglich(s, z, gemerkt));
  else if (TIER_VON[w]) ja = s.dinge.some((d) => !d.bau && tierArt(d) === TIER_VON[w] && !!d.tiere?.length);
  else if (BAUM_VON[w]) ja = s.dinge.some((d) => d.typ === BAUM_VON[w] && d.baum!.rest > 0);
  else if (w in FISCHE) ja = !!s.see.buch[w as Fisch];
  else if (ERZE.has(w)) ja = gebaut(s, 'mine');
  else if (w === 'honig') ja = s.dinge.some((d) => d.honig !== undefined);
  gemerkt.set(w, ja); return ja;
}

// ---------- Platz auf der Farm ----------
export const imLand = (land: string[], x: number, y: number, b: number) => {
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x + b > LAND.groesse || y + b > LAND.groesse) return false;
  const p = LAND.parzelle;
  for (let i = Math.floor(x / p); i <= Math.floor((x + b - 1) / p); i++) for (let j = Math.floor(y / p); j <= Math.floor((y + b - 1) / p); j++) if (!land.includes(`${i},${j}`)) return false;
  return true;
};

export const frei = (s: Stand, x: number, y: number, b: number, ausser = -1) => imLand(s.land, x, y, b)
  && !s.dinge.some((d) => { const c = kantenlaengeVon(d.typ); return d.nr !== ausser && d.x < x + b && x < d.x + c && d.y < y + b && y < d.y + c; });
/** nächster freier Platz rund um einen Wunschpunkt */
export function freierPlatz(s: Stand, b: number, wx = 30, wy = 6): { x: number; y: number } | null {
  let gut: { x: number; y: number } | null = null, weit = Infinity;
  for (let x = 0; x <= LAND.groesse - b; x++) for (let y = 0; y <= LAND.groesse - b; y++) {
    const w = (x + b / 2 - wx) ** 2 + (y + b / 2 - wy) ** 2;
    if (w < weit && frei(s, x, y, b)) { gut = { x, y }; weit = w; }
  }
  return gut;
}

/** 0 = frisch gesät ... 1 = reif */
export const anteil = (x: { ab: number }, ende: number, jetzt: number) => ende <= x.ab ? 1 : Math.min(1, Math.max(0, (jetzt - x.ab) / (ende - x.ab)));
export const wuchs = (b: Beet, jetzt: number): 1 | 2 | 3 | 4 => {
  const t = anteil(b, b.reif, jetzt);
  return t >= 1 ? 4 : t >= 0.62 ? 3 : t >= 0.28 ? 2 : 1;
};

/** ein neues Ding mit allem, was seine Art braucht */
export function neuesDing(nr: number, typ: Typ, x: number, y: number, jetzt = 0): Ding {
  const o = objekt(typ), d: Ding = { nr, typ, x, y };
  if (o?.gruppe === 'feld') d.beet = null;
  if (o?.werk) d.arbeit = [];
  if (o?.tier) d.tiere = [];
  if (o?.baum) d.baum = { ab: jetzt, reif: jetzt + BAEUME[o.baum].dauer * 1000, rest: BAEUME[o.baum].male };
  if (o?.gruppe === 'bienen') d.honig = null;
  if (o?.haustier || typ === 'mine') d.ruhe = null;
  return d;
}
