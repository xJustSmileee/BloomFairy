// Spielregeln ohne jede Darstellung: tu(stand, aktion, jetzt) ergibt einen neuen Stand oder einen Grund, warum es nicht geht.
// Gleicher Stand + gleiche Aktion + gleiche Zeit = gleiches Ergebnis. So kann später ein Server jede Aktion nachprüfen.
import { FELDER, HUEHNER, LAGER, PFLANZEN, START, TAFEL, WAREN, WERKE, type Menge, type Pflanze, type Ware, type Werk } from './daten';

export const VERSION = 1;
export interface Beet { pflanze: Pflanze; ab: number; reif: number }
export interface Arbeit { ware: Ware; anzahl: number; ab: number; fertig: number }
export interface Auftrag { nr: number; posten: Menge; lohn: number; ab: number }
export interface Stand {
  version: number; saat: number; naechsteNr: number; muenzen: number; lagerStufe: number; lager: Menge;
  felder: (Beet | null)[]; huehner: ({ ab: number; fertig: number } | null)[];
  werke: Record<Werk, Arbeit[]>; auftraege: Auftrag[];
}
export type Aktion =
  | { art: 'saeen'; feld: number; pflanze: Pflanze } | { art: 'ernten'; feld: number }
  | { art: 'fuettern'; huhn: number } | { art: 'ei'; huhn: number }
  | { art: 'herstellen'; werk: Werk; rezept: number } | { art: 'abholen'; werk: Werk }
  | { art: 'liefern'; nr: number } | { art: 'ablehnen'; nr: number } | { art: 'lagerAusbauen' };
export type Grund = 'ungueltig' | 'nichtFertig' | 'belegt' | 'lagerVoll' | 'fehlt' | 'zuWenigMuenzen' | 'schlangeVoll';
export type Ergebnis = { ok: true; stand: Stand; plus: Menge; muenzen: number } | { ok: false; grund: Grund; fehlt?: Menge };

const eintraege = (m: Menge) => Object.entries(m) as [Ware, number][];
export const platz = (s: Stand) => LAGER.start + (s.lagerStufe - 1) * LAGER.jeStufe;
export const belegt = (s: Stand) => eintraege(s.lager).reduce((n, [, a]) => n + a, 0);
export const hat = (s: Stand, w: Ware) => s.lager[w] ?? 0;
export function fehlend(s: Stand, m: Menge): Menge {
  const f: Menge = {};
  for (const [w, n] of eintraege(m)) if (hat(s, w) < n) f[w] = n - hat(s, w);
  return f;
}
export const reicht = (s: Stand, m: Menge) => Object.keys(fehlend(s, m)).length === 0;

function zufall(s: Stand): number { // fester Ablauf je Spielstand
  s.saat = (s.saat + 0x6d2b79f5) | 0;
  let t = Math.imul(s.saat ^ (s.saat >>> 15), 1 | s.saat);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const BESTELLBAR: [Ware, number][] = [['weizen', 8], ['karotte', 6], ['mehl', 3], ['ei', 3], ['brot', 3], ['kuchen', 2]];
export const lohnFuer = (m: Menge, bonus = 1) => Math.round(eintraege(m).reduce((n, [w, a]) => n + WAREN[w].wert * a, 0) * bonus);
function neuerAuftrag(s: Stand, ab: number): Auftrag {
  const vorrat = [...BESTELLBAR], posten: Menge = {}, arten = 1 + Math.floor(zufall(s) * 2.25);
  for (let i = 0; i < arten; i++) {
    // Oft wird nach etwas gefragt, das schon im Lager liegt. Sonst passen bei vollem Lager irgendwann keine Bestellungen mehr.
    const da = vorrat.filter(([w]) => hat(s, w) > 0), wahl = da.length && zufall(s) < 0.6 ? da : vorrat;
    const eins = wahl[Math.floor(zufall(s) * wahl.length)], [w, max] = eins;
    vorrat.splice(vorrat.indexOf(eins), 1);
    posten[w] = 1 + Math.floor(zufall(s) * max);
  }
  return { nr: s.naechsteNr++, posten, lohn: lohnFuer(posten, 1.15 + zufall(s) * 0.25), ab };
}

export function neuerStand(jetzt: number, saat = Math.floor(Math.random() * 2 ** 31)): Stand {
  const einfach: Menge[] = [{ weizen: 5 }, { karotte: 3, weizen: 2 }, { brot: 1 }];
  return {
    version: VERSION, saat, naechsteNr: einfach.length + 1, muenzen: START.muenzen, lagerStufe: 1, lager: { ...START.lager },
    felder: Array(FELDER).fill(null), huehner: Array(HUEHNER.anzahl).fill(null), werke: { muehle: [], baeckerei: [] },
    auftraege: einfach.map((posten, i) => ({ nr: i + 1, posten, lohn: lohnFuer(posten, 1.4), ab: jetzt })),
  };
}

export function tu(alt: Stand, a: Aktion, jetzt: number): Ergebnis {
  const s = structuredClone(alt), plus: Menge = {}, vorher = s.muenzen;
  const nein = (grund: Grund, fehlt?: Menge): Ergebnis => ({ ok: false, grund, fehlt });
  const passt = (n: number) => belegt(s) + n <= platz(s);
  const rein = (w: Ware, n: number) => { s.lager[w] = hat(s, w) + n; plus[w] = (plus[w] ?? 0) + n; };
  const raus = (m: Menge) => { for (const [w, n] of eintraege(m)) s.lager[w] = hat(s, w) - n; };
  switch (a.art) {
    case 'saeen': {
      const p = PFLANZEN[a.pflanze];
      if (!p || s.felder[a.feld] === undefined) return nein('ungueltig');
      if (s.felder[a.feld]) return nein('belegt');
      if (s.muenzen < p.saat) return nein('zuWenigMuenzen');
      s.muenzen -= p.saat; s.felder[a.feld] = { pflanze: a.pflanze, ab: jetzt, reif: jetzt + p.dauer * 1000 }; break;
    }
    case 'ernten': {
      const b = s.felder[a.feld];
      if (!b) return nein('ungueltig');
      if (b.reif > jetzt) return nein('nichtFertig');
      const n = PFLANZEN[b.pflanze].ernte;
      if (!passt(n)) return nein('lagerVoll');
      rein(b.pflanze, n); s.felder[a.feld] = null; break;
    }
    case 'fuettern': {
      if (s.huehner[a.huhn] === undefined) return nein('ungueltig');
      if (s.huehner[a.huhn]) return nein('belegt');
      if (hat(s, 'futter') < 1) return nein('fehlt', { futter: 1 });
      raus({ futter: 1 }); s.huehner[a.huhn] = { ab: jetzt, fertig: jetzt + HUEHNER.dauer * 1000 }; break;
    }
    case 'ei': {
      const h = s.huehner[a.huhn];
      if (!h) return nein('ungueltig');
      if (h.fertig > jetzt) return nein('nichtFertig');
      if (!passt(1)) return nein('lagerVoll');
      rein('ei', 1); s.huehner[a.huhn] = null; break;
    }
    case 'herstellen': {
      const w = WERKE[a.werk], r = w?.rezepte[a.rezept];
      if (!r) return nein('ungueltig');
      const liste = s.werke[a.werk];
      if (liste.length >= w.plaetze) return nein('schlangeVoll');
      const f = fehlend(s, r.braucht);
      if (Object.keys(f).length) return nein('fehlt', f);
      raus(r.braucht);
      const ab = Math.max(jetzt, liste.at(-1)?.fertig ?? 0);
      liste.push({ ware: r.ware, anzahl: r.anzahl, ab, fertig: ab + r.dauer * 1000 }); break;
    }
    case 'abholen': { // so viel, wie ins Lager passt
      const liste = s.werke[a.werk];
      if (!liste) return nein('ungueltig');
      if (!liste.length || liste[0].fertig > jetzt) return nein('nichtFertig');
      if (!passt(liste[0].anzahl)) return nein('lagerVoll');
      while (liste.length && liste[0].fertig <= jetzt && passt(liste[0].anzahl)) { const x = liste.shift()!; rein(x.ware, x.anzahl); }
      break;
    }
    case 'liefern': case 'ablehnen': {
      const i = s.auftraege.findIndex((x) => x.nr === a.nr), x = s.auftraege[i];
      if (!x || x.ab > jetzt) return nein('ungueltig');
      if (a.art === 'liefern') {
        const f = fehlend(s, x.posten);
        if (Object.keys(f).length) return nein('fehlt', f);
        raus(x.posten); s.muenzen += x.lohn;
      }
      s.auftraege[i] = neuerAuftrag(s, jetzt + (a.art === 'liefern' ? TAFEL.neuNachLiefern : TAFEL.neuNachAblehnen) * 1000); break;
    }
    case 'lagerAusbauen': {
      const k = LAGER.kosten(s.lagerStufe);
      if (s.muenzen < k) return nein('zuWenigMuenzen');
      s.muenzen -= k; s.lagerStufe++; break;
    }
    default: return nein('ungueltig');
  }
  return { ok: true, stand: s, plus, muenzen: s.muenzen - vorher };
}

/** 0 = frisch gesät ... 1 = reif */
export const anteil = (x: { ab: number }, ende: number, jetzt: number) => Math.min(1, Math.max(0, (jetzt - x.ab) / (ende - x.ab)));
export const stufe = (b: Beet, jetzt: number): 1 | 2 | 3 | 4 => {
  const t = anteil(b, b.reif, jetzt);
  return t >= 1 ? 4 : t >= 0.62 ? 3 : t >= 0.28 ? 2 : 1;
};
export const fertige = (l: Arbeit[], jetzt: number) => l.filter((x) => x.fertig <= jetzt);

export function lesen(text: string | null): Stand | null {
  if (!text) return null;
  try {
    const s = JSON.parse(text) as Stand;
    const gut = s.version === VERSION && Number.isFinite(s.muenzen) && s.felder?.length === FELDER && s.huehner?.length === HUEHNER.anzahl
      && Array.isArray(s.werke?.muehle) && Array.isArray(s.werke?.baeckerei) && s.auftraege?.length === TAFEL.plaetze && !!s.lager;
    return gut ? s : null;
  } catch { return null; }
}
