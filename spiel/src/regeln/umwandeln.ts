// Spielstände lesen. Ältere Fassungen werden Schritt für Schritt auf den neuesten Aufbau gebracht, nie weggeworfen.
import { neuerOrt, neuerStand, VERSION } from './anfang';
import { ANFANG, ANSEHEN, AUFGABEN, BEGEGNUNGEN, BESUCHER, ERFOLGE, FISCHE, FREUND, FREUNDE, FUNDORTE, FUND_TEXTE, GAST_NAMEN, LAEDEN, LAND, MARKT, ORT_PLATZ, PFLANZEN, PRODUKTE, PROJEKTE, RAD, SAISON, SCHLANGE, STUFE_MAX, TRAENKE, TRANK_VOLL, TRUHE, WAREN, WUNDER, objekt, verkaeuflich, type Menge, type Produkt, type Trank } from './daten';
import { freierPlatz, neuesDing, type Arbeit, type Auftrag, type Beet, type Stand, type Zeit } from './stand';
import { lohnEp } from './teile/auftraege';

interface StandV1 {
  version: 1; saat: number; naechsteNr: number; muenzen: number; lagerStufe: number; lager: Menge;
  felder: (Beet | null)[]; huehner: (Zeit | null)[]; werke: { muehle: Arbeit[]; baeckerei: Arbeit[] }; auftraege: Omit<Auftrag, 'ep'>[];
}
/* eslint-disable-next-line */
type Roh = any;
const SCHRITTE: Record<number, (s: Roh, jetzt: number) => Roh> = {
  // 1 -> 2: Felder, Hühner und Werkstätten werden frei verschiebbare Dinge, dazu Level und Sternensplitter
  1: (a: StandV1, jetzt) => {
    let nr = 1; const ding = (typ: string, x: number, y: number, mehr = {}) => ({ nr: nr++, typ, x, y, ...mehr });
    const dinge = [ding('haus', 24, 2), ding('muehle', 25, 5, { arbeit: a.werke.muehle }), ding('baeckerei', 27, 8, { arbeit: a.werke.baeckerei }), ding('gehege_huhn', 31, 9, { tiere: a.huehner }), ding('tafel', 30, 1), ...a.felder.map((b, i) => ding('feld', 30 + Math.floor(i / 3), 4 + i % 3, { beet: b }))];
    const s: Roh = { version: 2, saat: a.saat, naechsteNr: nr, zuletzt: jetzt, muenzen: a.muenzen, splitter: 5, ep: 0, stufe: 1, lager: a.lager, lagerStufe: a.lagerStufe, dinge, land: ['4,0', '5,0', '4,1', '5,1'], kiste: {}, zaehler: {} };
    s.auftraege = a.auftraege.map((x) => ({ ...x, nr: s.naechsteNr++, ep: lohnEp(x.posten) }));
    return s;
  },
  // 2 -> 3: eigener Kornspeicher für die Ernte. Beide Lager bekommen die alte Größe, damit alles hineinpasst.
  2: (s: Roh) => {
    s.version = 3; s.speicherStufe = s.lagerStufe; const p = freierPlatz(s, 2, 28, 3);
    if (p) s.dinge.push({ nr: s.naechsteNr++, typ: 'kornspeicher', ...p }); else s.kiste.kornspeicher = 1;
    return s;
  },
  // 3 -> 4: Schneckenkarren und Lieferschiff
  3: (s: Roh) => ({ ...s, version: 4, wagen: null, schiff: null }),
  // 4 -> 5: Besucher, Marktstand, Zeitung
  4: (s: Roh) => ({ ...s, version: 5, besuch: { ab: 0, gaeste: [] }, markt: { plaetze: 4, angebote: [] }, zeitung: null }),
  // 5 -> 6: Geschenke, Glücksrad, Truhen, Erfolge, Botin
  5: (s: Roh) => ({ ...s, version: 6, geschenk: { ab: 0, tag: 0 }, rad: { ab: 0, feld: 0 }, truhe: { ab: 0, ort: null }, erfolge: {}, botin: { weg: null, ruhe: null } }),
  // 6 -> 7: Name der Farm
  6: (s: Roh) => ({ ...s, version: 7, name: '' }),
  // 7 -> 8: Wochenaufgaben, Jahreszeiten, Angelsee
  7: (s: Roh) => ({ ...s, version: 8, woche: null, saison: { punkte: {}, geholt: {} }, see: { koeder: 5, ab: 0, haken: null, buch: {} } }),
  // 8 -> 9: Freundschaften, Dorfbau, Fundstücke, Zaubertränke, Tagesaufgaben. Wer schon Besuchern geholfen hat, fängt nicht als Fremder an.
  8: (s: Roh) => ({ ...s, version: 9, tage: null, freunde: FREUNDE.map(() => ({ p: Math.min(FREUND.herzen[0], Math.floor((s.zaehler?.besucher ?? 0) * 1.5) || 0), ab: 0, geholt: 0 })), dorf: { fertig: 0, gegeben: {} }, sammlung: { buch: {}, geholt: {} }, staub: 0, traenke: {} }),
  // 9 -> 10: Alles Tierfutter kommt aus der Futtermühle, die jetzt jeder von Anfang an hat. Wer sie schon gekauft hat, bekommt die Münzen zurück.
  9: (s: Roh) => {
    s.version = 10; const da = s.dinge.find((d: Roh) => d?.typ === 'futterkueche'); if (da || s.kiste?.futterkueche) { if (da) delete da.bau; s.muenzen += 250; return s; }
    const p = freierPlatz(s, 2, 35, 4); if (p) s.dinge.push(neuesDing(s.naechsteNr++, 'futterkueche', p.x, p.y)); else s.kiste = { ...s.kiste, futterkueche: 1 };
    return s;
  },
  // 10 -> 11: das Buch der kleinen Wunder
  10: (s: Roh) => ({ ...s, version: 11, wunder: {} }),
  // 11 -> 12: Glücksrad und Tagesgeschenk sind eins, war eines davon schon bereit, bleibt es das. Dazu geschützte Lieblingswaren.
  11: (s: Roh) => ({ ...s, version: 12, schutz: [], rad: { feld: s.rad?.feld ?? 0 }, geschenk: { ...s.geschenk, ab: Math.min(Number(s.geschenk?.ab) || 0, Number(s.rad?.ab) || 0) } }),
  // 12 -> 13: Lindenwinkel zum Hinfahren
  12: (s: Roh) => ({ ...s, version: 13, ort: neuerOrt() }),
};
/** Einzelne kaputte Stellen werden repariert, damit eine Farm nie ganz verloren geht: Unbekanntes fällt weg, krumme Zahlen werden gerade. */
function heilen(s: Stand): Stand {
  const heil = (x: unknown, klein = 0) => zahl(x) ? Math.max(klein, Math.floor(x as number)) : klein, objekteIn = (x: Roh) => !!x && typeof x === 'object' && !Array.isArray(x), zeit = (z: Roh) => objekteIn(z) && zahl(z.ab) && zahl(z.fertig), menge = (m: Roh) => objekteIn(m) && Object.entries(m).length > 0 && Object.entries(m).every(([w, n]) => Object.hasOwn(WAREN, w) && Number.isInteger(n) && (n as number) > 0);
  const paar = (l: Roh, da: (k: string) => boolean) => Object.fromEntries(Object.entries(objekteIn(l) ? l : {}).filter(([k, n]) => da(k) && zahl(n)).map(([k, n]) => [k, heil(n)])), fahrt = (f: Roh) => zeit(f) && zahl(f.lohn) && zahl(f.ep) && (!f.extra || menge(f.extra)), ware = (q: Roh) => objekteIn(q) && Object.hasOwn(WAREN, q.ware) && Number.isInteger(q.menge) && q.menge > 0;
  for (const k of ['muenzen', 'splitter', 'ep'] as const) s[k] = heil(s[k]); for (const k of ['lagerStufe', 'speicherStufe', 'stufe', 'naechsteNr'] as const) s[k] = heil(s[k], 1); s.stufe = Math.min(STUFE_MAX, s.stufe); s.zuletzt = heil(s.zuletzt);
  s.lager = paar(s.lager, (w) => Object.hasOwn(WAREN, w)); s.kiste = paar(s.kiste, (t) => !!objekt(t)); for (const t of Object.keys(s.kiste)) if (!s.kiste[t]) delete s.kiste[t]; s.zaehler = paar(s.zaehler, () => true); s.erfolge = paar(s.erfolge, (k) => Object.hasOwn(ERFOLGE, k)); s.saison.punkte = paar(s.saison.punkte, (k) => Object.hasOwn(SAISON, k)); s.saison.geholt = paar(s.saison.geholt, (k) => Object.hasOwn(SAISON, k));
  s.land = [...new Set([...LAND.start, ...s.land.filter((p) => typeof p === 'string' && /^[0-5],[0-5]$/.test(p))])]; const nummern = new Set<number>();
  s.dinge = s.dinge.filter((d) => objekteIn(d) && typeof d.typ === 'string' && objekt(d.typ)); // steht etwas nirgends richtig, wartet es im Schuppen
  s.dinge = s.dinge.filter((d) => { if (Number.isInteger(d.x) && Number.isInteger(d.y) && Math.min(d.x, d.y) >= 0 && Math.max(d.x, d.y) < LAND.groesse) return true; if (!objekt(d.typ)!.hindernis) s.kiste[d.typ] = (s.kiste[d.typ] ?? 0) + 1; return false; }); for (const d of s.dinge) if (!Number.isInteger(d.nr) || d.nr < 1 || d.nr > 1e9) d.nr = 0; if (s.naechsteNr > 1e9) s.naechsteNr = 1; for (const a of ANFANG) if (a.typ !== 'feld' && !s.kiste[a.typ] && !s.dinge.some((d) => d.typ === a.typ)) s.kiste[a.typ] = 1;
  s.naechsteNr = Math.max(s.naechsteNr, ...s.dinge.map((d) => d.nr + 1));
  for (const d of s.dinge as Roh[]) {
    if (!d.nr || nummern.has(d.nr)) d.nr = s.naechsteNr++; nummern.add(d.nr); const neu = neuesDing(d.nr, d.typ, d.x, d.y) as Roh; if (d.bau && !zeit(d.bau)) delete d.bau;
    if ('beet' in neu && !(objekteIn(d.beet) && Object.hasOwn(PFLANZEN, d.beet.pflanze) && zahl(d.beet.ab) && zahl(d.beet.reif))) d.beet = null; if ('arbeit' in neu) d.arbeit = Array.isArray(d.arbeit) ? d.arbeit.filter((x: Roh) => zeit(x) && Object.hasOwn(PRODUKTE, x.ware) && Number.isInteger(x.anzahl) && x.anzahl > 0) : [];
    if ('tiere' in neu) d.tiere = Array.isArray(d.tiere) ? d.tiere.map((x: Roh) => (zeit(x) ? x : null)) : []; if ('baum' in neu && !(objekteIn(d.baum) && ['ab', 'reif', 'rest'].every((k) => zahl(d.baum[k])))) d.baum = neu.baum; if ('honig' in neu && !zeit(d.honig)) d.honig = null; if ('ruhe' in neu && !zeit(d.ruhe)) d.ruhe = null; for (const k of ['plaetze', 'benutzt']) if (k in d && !zahl(d[k])) delete d[k];
    if ('vorhin' in d) { d.vorhin = Array.isArray(d.vorhin) ? d.vorhin.filter((w: Roh) => typeof w === 'string' && Object.hasOwn(PRODUKTE, w) && PRODUKTE[w as Produkt].werk === objekt(d.typ)!.werk).slice(0, SCHLANGE.max) : []; if (!d.vorhin.length) delete d.vorhin; }
  }
  s.auftraege = s.auftraege.filter((a) => objekteIn(a) && zahl(a.nr) && zahl(a.ab) && zahl(a.lohn) && zahl(a.ep) && menge(a.posten) && (!a.extra || menge(a.extra))); if (s.wagen && !fahrt(s.wagen)) s.wagen = null; if (s.schiff && !(zahl(s.schiff.ab) && zahl(s.schiff.bis) && Array.isArray(s.schiff.kisten) && s.schiff.kisten.length && s.schiff.kisten.every(ware))) s.schiff = null;
  s.besuch = { ab: heil(s.besuch.ab), gaeste: s.besuch.gaeste.filter((g) => ware(g) && zahl(g.nr) && zahl(g.preis) && !!BESUCHER[g.wer]) }; s.markt = { plaetze: heil(s.markt.plaetze, MARKT.plaetze), angebote: s.markt.angebote.filter((a) => ware(a) && zeit(a) && zahl(a.nr) && zahl(a.preis)) }; if (s.zeitung && !(zahl(s.zeitung.bis) && Array.isArray(s.zeitung.angebote) && s.zeitung.angebote.every((a) => ware(a) && zahl(a.preis)))) s.zeitung = null;
  s.geschenk = { ab: heil(s.geschenk.ab), tag: heil(s.geschenk.tag) }; s.schutz = [...new Set(s.schutz)].filter((w) => typeof w === 'string' && Object.hasOwn(WAREN, w) && verkaeuflich(w)); s.rad = { feld: Math.min(RAD.length - 1, heil(s.rad.feld)) }; s.truhe = { ab: heil(s.truhe.ab), ort: s.truhe.ort === null ? null : Math.min(TRUHE.orte - 1, heil(s.truhe.ort)) }; const b = s.botin; if (b.weg && !(zeit(b.weg) && ware(b.weg))) b.weg = null; if (b.ruhe && !zeit(b.ruhe)) b.ruhe = null;
  for (const w of ['woche', 'tage'] as const) { const q = s[w]; if (q && !(zahl(q.bis) && Array.isArray(q.aufgaben) && q.aufgaben.length && q.aufgaben.every((a) => objekteIn(a) && Object.hasOwn(AUFGABEN, a.id) && zahl(a.ziel) && zahl(a.start)))) s[w] = null; }
  s.freunde = FREUNDE.map((_, i) => { const f = s.freunde[i] as Roh, p = heil(f?.p); return { p, ab: heil(f?.ab), geholt: Math.min(FREUND.herzen.filter((n) => p >= n).length, heil(f?.geholt)) }; });
  s.dorf = { fertig: Math.min(PROJEKTE.length, heil(s.dorf.fertig)), gegeben: paar(s.dorf.gegeben, (w) => Object.hasOwn(WAREN, w)) }; s.staub = heil(s.staub); s.traenke = paar(s.traenke, (t) => Object.hasOwn(TRAENKE, t)); for (const t of Object.keys(s.traenke) as Trank[]) if (!(s.traenke[t] = Math.min(TRAENKE[t].male * TRANK_VOLL, s.traenke[t]!))) delete s.traenke[t];
  s.sammlung = { buch: paar(s.sammlung.buch, (d) => Object.hasOwn(FUND_TEXTE, d)), geholt: Object.fromEntries(Object.keys(objekteIn(s.sammlung.geholt) ? s.sammlung.geholt : {}).filter((r) => Object.hasOwn(FUNDORTE, r)).map((r) => [r, 1])) }; for (const d of Object.keys(s.sammlung.buch)) if (!s.sammlung.buch[d]) delete s.sammlung.buch[d];
  s.wunder = Object.fromEntries(Object.entries(s.wunder).filter(([w, q]) => Object.hasOwn(WUNDER, w) && zahl(q?.ab)));
  const o = s.ort as Roh, gast = (i: string) => !!GAST_NAMEN[Number(i)], wunschGut = (w: Roh) => ware(w) && Object.hasOwn(LAEDEN, w.laden) && zahl(w.preis) && (w.bis === undefined || zahl(w.bis));
  s.ort = {
    flott: o.flott === true, ab: heil(o.ab), stufe: Math.min(ANSEHEN.length, heil(o.stufe, 1)), punkte: heil(o.punkte), platz: [...new Set((Array.isArray(o.platz) ? o.platz : []) as number[])].filter((i) => Number.isInteger(i) && i >= 0 && i < ORT_PLATZ), pakete: heil(o.pakete),
    laeden: { ...Object.fromEntries(Object.keys(objekteIn(o.laeden) ? o.laeden : {}).filter((l) => Object.hasOwn(LAEDEN, l)).map((l) => [l, 1])), ...(o.flott === true && { teehaus: 1 }) }, besuche: paar(o.besuche, gast), gehoert: paar(o.gehoert, gast),
    gaeste: (Array.isArray(o.gaeste) ? o.gaeste : []).filter((g: Roh, i: number, l: Roh[]) => objekteIn(g) && zahl(g.nr) && zahl(g.ab) && gast(g.wer) && l.findIndex((q) => q?.wer === g.wer) === i && Array.isArray(g.wunsch) && g.wunsch.length > 0 && g.wunsch.every(wunschGut)),
    treffen: Object.fromEntries(Object.entries(objekteIn(o.treffen) ? o.treffen : {}).filter(([b, q]) => Object.hasOwn(BEGEGNUNGEN, b) && zahl((q as Roh)?.ab))) as Stand['ort']['treffen'],
  };
  const e = s.see; e.koeder = heil(e.koeder); e.ab = heil(e.ab); if (e.haken && !(Object.hasOwn(FISCHE, e.haken.fisch) && zahl(e.haken.cm))) e.haken = null; e.buch = Object.fromEntries(Object.entries(e.buch).filter(([f, q]) => Object.hasOwn(FISCHE, f) && zahl(q?.n) && zahl(q?.cm)));
  return s;
}
const zahl = (x: unknown) => typeof x === 'number' && Number.isFinite(x);
function gutV1(s: Roh) {
  return zahl(s.muenzen) && s.felder?.length === 6 && s.huehner?.length === 3 && Array.isArray(s.werke?.muehle) && Array.isArray(s.werke?.baeckerei) && Array.isArray(s.auftraege) && !!s.lager;
}
/** Das Wichtigste muss lesbar sein. Fehlt nur ein Nebenteil, beginnt dieser Teil neu. */
function gut(s: Roh): s is Stand {
  if (s.version !== VERSION || !zahl(s.muenzen) || !Array.isArray(s.dinge) || !s.dinge.length || !s.lager || typeof s.lager !== 'object') return false;
  const neu = neuerStand(0, 1) as Roh; for (const k of Object.keys(neu)) { const a = s[k], b = neu[k]; if (k === 'land') { if (!Array.isArray(a)) s.land = b; } else if (b === null ? a === undefined || (a !== null && typeof a !== 'object') : typeof a !== typeof b || a === null || Array.isArray(a) !== Array.isArray(b) || (typeof b === 'number' && !zahl(a))) s[k] = k === 'auftraege' ? [] : b; }
  for (const [k, l] of [['besuch', 'gaeste'], ['markt', 'angebote'], ['saison', 'punkte'], ['saison', 'geholt'], ['see', 'buch'], ['dorf', 'gegeben'], ['sammlung', 'buch'], ['sammlung', 'geholt']]) if (!s[k][l] || typeof s[k][l] !== 'object' || Array.isArray(s[k][l]) !== Array.isArray(neu[k][l])) s[k][l] = neu[k][l];
  return true;
}
/** null = nicht lesbar. Dann legt spiel.ts den Text beiseite, statt ihn zu überschreiben. */
export function lesen(text: string | null, jetzt = 0): Stand | null {
  if (!text) return null;
  try {
    let s = JSON.parse(text) as Roh;
    if (!s || typeof s !== 'object' || !zahl(s.version) || s.version > VERSION) return null;
    if (s.version === 1 && !gutV1(s)) return null;
    while (s.version < VERSION) { const v = s.version, f = SCHRITTE[v]; if (!f) return null; s = f(s, jetzt); if (s.version !== v + 1) return null; }
    return gut(s) ? heilen(s) : null;
  } catch { return null; }
}

/** Alle Zeitangaben im Spielstand. Neue Zeiten müssen so heißen, dann werden sie mitgeheilt. */
const ZEITEN = new Set(['ab', 'fertig', 'reif', 'bis', 'zuletzt', 'zurueck']);
/** Wurde die Uhr am Handy zurückgestellt, wandern alle Zeiten mit. Sonst müsste man ewig warten. */
export function zeitHeilen(s: Stand, jetzt: number): Stand {
  const weg = s.zuletzt - jetzt; if (!(weg > 60_000)) return s;
  const gehe = (o: Roh) => { for (const k of Object.keys(o)) { const x = o[k]; if (typeof x === 'number') { if (ZEITEN.has(k) && x > 0) o[k] = x - weg; } else if (x && typeof x === 'object') gehe(x); } };
  const n = structuredClone(s); gehe(n); return n;
}
