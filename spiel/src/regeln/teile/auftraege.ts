// Auftragstafel: Bestellungen erfinden, liefern, ablehnen.
import { KARREN, MATERIAL, TAFEL, WAREN, eintraege, epFuer, verkaeuflich, type Menge, type Ware } from '../daten';
import { waehle, zufall, type Kontext, type Regeln, type Uhr } from '../kontext';
import { hat, moeglich, vorteil, type Auftrag, type Stand } from '../stand';
export type AuftragAktion = { art: 'liefern'; nr: number; trotz?: true } | { art: 'ablehnen'; nr: number } | { art: 'karrenLeeren' };

export const lohnFuer = (m: Menge, bonus = 1) => Math.round(eintraege(m).reduce((n, [w, a]) => n + WAREN[w].wert * a, 0) * bonus);
export const lohnEp = (m: Menge) => Math.max(1, Math.round(eintraege(m).reduce((n, [w, a]) => n + epFuer(w) * a, 0) * .6));
/** Waren, nach denen gefragt werden darf */
export const bestellbar = (s: Stand, gemerkt = new Map<Ware, boolean>()) => (Object.keys(WAREN) as Ware[]).filter((w) => WAREN[w].ort !== 'kiste' && verkaeuflich(w) && !WAREN[w].selten && moeglich(s, w, gemerkt));
/** größte Menge, die jemand von einer Ware bestellt */
export function hoechstens(w: Ware, stufe: number): number {
  const i = WAREN[w];
  if (i.ort === 'ernte') return Math.min(14, Math.max(4, 9 - Math.ceil(i.wert / 2)) + Math.floor(stufe / 4));
  return Math.min(6, (i.wert < 40 ? 3 : i.wert < 150 ? 2 : 1) + Math.floor(stufe / 10));
}
function neuerAuftrag(s: Stand, ab: number): Auftrag {
  const vorrat = bestellbar(s), posten: Menge = {}, arten = Math.min(vorrat.length, 1 + Math.floor(zufall(s) * (2.25 + Math.min(1.5, s.stufe / 20))));
  for (let i = 0; i < arten; i++) {
    // Oft wird nach etwas gefragt, das schon im Lager liegt. Sonst passen bei vollem Lager irgendwann keine Bestellungen mehr.
    const da = vorrat.filter((w) => hat(s, w) > 0 && !s.schutz.includes(w)), w = waehle(s, da.length && zufall(s) < 0.6 ? da : vorrat);
    vorrat.splice(vorrat.indexOf(w), 1);
    posten[w] = 1 + Math.floor(zufall(s) * hoechstens(w, s.stufe));
  }
  const a: Auftrag = { nr: s.naechsteNr++, posten, lohn: lohnFuer(posten, 1.15 + zufall(s) * 0.25), ep: lohnEp(posten), ab };
  if (s.stufe > 2 && zufall(s) < TAFEL.extra) { if (zufall(s) < .25) a.splitter = 1; else a.extra = { [waehle(s, Object.values(MATERIAL).filter((g) => g.ab <= s.stufe).flatMap((g) => g.dinge))]: 1 }; }
  return a;
}
export function ersteAuftraege(s: Stand, jetzt: number): Auftrag[] {
  const einfach: Menge[] = [{ weizen: 5 }, { karotte: 3, weizen: 2 }, { brot: 1 }];
  return einfach.map((posten) => ({ nr: s.naechsteNr++, posten, lohn: lohnFuer(posten, 1.4), ep: lohnEp(posten), ab: jetzt }));
}
function suche(k: Kontext, nr: number) { const i = k.s.auftraege.findIndex((x) => x.nr === nr); return i >= 0 && k.s.auftraege[i].ab <= k.jetzt ? i : -1; }
function lohnAbholen(k: Kontext) { const w = k.s.wagen!; k.verdiene(w.lohn); k.lerne(w.ep); if (w.extra) k.gib(w.extra); if (w.splitter) k.s.splitter += w.splitter; k.finde('liefern'); k.fund('himmel', 'karren'); k.s.wagen = null; }
export const auftraege: Regeln<AuftragAktion> = {
  liefern(k, a) { // steht der Karren mit Lohn da, wird er dabei gleich mit ausgeladen
    const i = suche(k, a.nr), x = k.s.auftraege[i]; if (!x) return 'ungueltig';
    if (k.s.wagen && k.s.wagen.fertig > k.jetzt) return 'karrenWeg';
    const nein = k.hergeben(x.posten, a.trotz); if (nein) return nein;
    if (k.s.wagen) lohnAbholen(k);
    k.s.wagen = { ab: k.jetzt, fertig: k.jetzt + Math.round(KARREN.dauer(k.s.stufe) * (1 - vorteil(k.s, 'karren'))) * 1000, lohn: x.lohn, ep: x.ep * (k.trank('stern') ? 2 : 1), ...(x.extra && { extra: x.extra }), ...(x.splitter && { splitter: x.splitter }) }; k.zaehle('auftraege');
    k.s.auftraege[i] = neuerAuftrag(k.s, k.jetzt + TAFEL.neuNachLiefern * 1000);
  },
  karrenLeeren(k) { if (!k.s.wagen) return 'ungueltig'; if (k.s.wagen.fertig > k.jetzt) return 'nichtFertig'; lohnAbholen(k); },
  ablehnen(k, a) {
    const i = suche(k, a.nr); if (i < 0) return 'ungueltig';
    k.s.auftraege[i] = neuerAuftrag(k.s, k.jetzt + TAFEL.neuNachAblehnen(k.s.stufe) * 1000);
  },
};
/** mit dem Level hängen mehr Zettel an der Tafel */
export const tafelUhr: Uhr = {
  naechste: (s) => s.auftraege.length < TAFEL.plaetze(s.stufe) ? 0 : Infinity,
  lauf(k) { while (k.s.auftraege.length < TAFEL.plaetze(k.s.stufe)) k.s.auftraege.push(neuerAuftrag(k.s, k.jetzt)); },
};
