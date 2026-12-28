// Auftragstafel: Bestellungen erfinden, liefern, ablehnen.
import { TAFEL, WAREN, eintraege, epFuer, verkaeuflich, type Menge, type Ware } from '../daten';
import { waehle, zufall, type Kontext, type Regeln } from '../kontext';
import { hat, moeglich, type Auftrag, type Stand } from '../stand';
export type AuftragAktion = { art: 'liefern'; nr: number } | { art: 'ablehnen'; nr: number };

export const lohnFuer = (m: Menge, bonus = 1) => Math.round(eintraege(m).reduce((n, [w, a]) => n + WAREN[w].wert * a, 0) * bonus);
export const lohnEp = (m: Menge) => Math.max(1, Math.round(eintraege(m).reduce((n, [w, a]) => n + epFuer(w) * a, 0) * .6));
/** Waren, nach denen gefragt werden darf */
export const bestellbar = (s: Stand) => (Object.keys(WAREN) as Ware[]).filter((w) => WAREN[w].ort !== 'kiste' && verkaeuflich(w) && moeglich(s, w));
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
    const da = vorrat.filter((w) => hat(s, w) > 0), w = waehle(s, da.length && zufall(s) < 0.6 ? da : vorrat);
    vorrat.splice(vorrat.indexOf(w), 1);
    posten[w] = 1 + Math.floor(zufall(s) * hoechstens(w, s.stufe));
  }
  return { nr: s.naechsteNr++, posten, lohn: lohnFuer(posten, 1.15 + zufall(s) * 0.25), ep: lohnEp(posten), ab };
}
export function ersteAuftraege(s: Stand, jetzt: number): Auftrag[] {
  const einfach: Menge[] = [{ weizen: 5 }, { karotte: 3, weizen: 2 }, { brot: 1 }];
  return einfach.map((posten) => ({ nr: s.naechsteNr++, posten, lohn: lohnFuer(posten, 1.4), ep: lohnEp(posten), ab: jetzt }));
}
function suche(k: Kontext, nr: number) { const i = k.s.auftraege.findIndex((x) => x.nr === nr); return i >= 0 && k.s.auftraege[i].ab <= k.jetzt ? i : -1; }
export const auftraege: Regeln<AuftragAktion> = {
  liefern(k, a) {
    const i = suche(k, a.nr), x = k.s.auftraege[i]; if (!x) return 'ungueltig';
    const nein = k.raus(x.posten); if (nein) return nein;
    k.verdiene(x.lohn); k.lerne(x.ep); k.zaehle('auftraege'); k.finde('liefern');
    k.s.auftraege[i] = neuerAuftrag(k.s, k.jetzt + TAFEL.neuNachLiefern * 1000);
  },
  ablehnen(k, a) {
    const i = suche(k, a.nr); if (i < 0) return 'ungueltig';
    k.s.auftraege[i] = neuerAuftrag(k.s, k.jetzt + TAFEL.neuNachAblehnen * 1000);
  },
};
