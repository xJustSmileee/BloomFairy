import { AUFGABEN, SAISON, SAISON_ZIELE, TAGE, WOCHE, type AufgabenArt, type Saison } from '../daten';
import { ganz, type Kontext, type Regeln, type Uhr } from '../kontext';
import { gebaut, type Stand, type Wochenziel } from '../stand';
import { beschenke } from './belohnungen';
export type AufgabenAktion = { art: 'aufgabeHolen'; i: number } | { art: 'wocheHolen' } | { art: 'heuteHolen'; i: number } | { art: 'tageHolen' } | { art: 'saisonHolen'; saison: Saison };
const TAG = 86_400_000, W = 7 * TAG;
/** nächster Montag, 0 Uhr Weltzeit */
export const naechsterMontag = (jetzt: number) => Math.floor((jetzt - 4 * TAG) / W + 1) * W + 4 * TAG;
/** nächster Morgen, 3 Uhr Weltzeit */
export const naechsterMorgen = (jetzt: number) => (Math.floor((jetzt - TAG / 8) / TAG) + 1) * TAG + TAG / 8;
/** so weit ist eine Wochenaufgabe, nie mehr als das Ziel */
export const geschafft = (s: Stand, a: Wochenziel) => Math.min(a.ziel, (s.zaehler[a.id] ?? 0) - a.start);
export const tageFertig = (s: Stand) => !!s.tage && !s.tage.alle && s.tage.aufgaben.every((a) => a.geholt);
export const wocheFertig = (s: Stand) => !!s.woche && !s.woche.alle && s.woche.aufgaben.every((a) => a.geholt);
/** nächstes Ziel der Jahreszeit, das man abholen darf */
export const saisonOffen = (s: Stand, z: Saison) => { const n = s.saison.geholt[z] ?? 0; return n < SAISON_ZIELE.length && (s.saison.punkte[z] ?? 0) >= SAISON_ZIELE[n].punkte; };
function hole(k: Kontext, a: Wochenziel) { a.geholt = true; beschenke(k, WOCHE.lohn(k.s.stufe)); k.zaehle('woche'); }
function alle(k: Kontext) { k.s.woche!.alle = true; beschenke(k, WOCHE.alle(k.s.stufe)); k.zaehle('wochen'); }
function holeHeute(k: Kontext, a: Wochenziel) { a.geholt = true; beschenke(k, TAGE.lohn(k.s.stufe)); k.zaehle('heute'); }
function alleHeute(k: Kontext) { k.s.tage!.alle = true; beschenke(k, TAGE.alle(k.s.stufe)); k.zaehle('tage'); }
/** zieht verschiedene Aufgaben, die zum Level passen */
function ziehe(s: Stand, anzahl: number, teiler: number) {
  const da = (Object.keys(AUFGABEN) as AufgabenArt[]).filter((id) => { const a = AUFGABEN[id] as { ab: number; braucht?: 'mine' }; return a.ab <= s.stufe && (!a.braucht || gebaut(s, a.braucht)); }), l: Wochenziel[] = [];
  while (l.length < anzahl && da.length) { const id = da.splice(ganz(s, 0, da.length - 1), 1)[0], a = AUFGABEN[id], z = Math.max(1, (a.basis + a.jeLevel * s.stufe) / teiler); l.push({ id, ziel: z > 200 ? Math.round(z / 50) * 50 : z > 60 && teiler > 1 ? Math.round(z / 10) * 10 : Math.round(z), start: s.zaehler[id] ?? 0 }); }
  return l;
}
export const aufgaben: Regeln<AufgabenAktion> = {
  aufgabeHolen(k, a) { const q = k.s.woche?.aufgaben[a.i]; if (!q || q.geholt) return 'ungueltig'; if (geschafft(k.s, q) < q.ziel) return 'nichtFertig'; hole(k, q); },
  wocheHolen(k) { if (!wocheFertig(k.s)) return 'nichtFertig'; alle(k); },
  heuteHolen(k, a) { const q = k.s.tage?.aufgaben[a.i]; if (!q || q.geholt) return 'ungueltig'; if (geschafft(k.s, q) < q.ziel) return 'nichtFertig'; holeHeute(k, q); },
  tageHolen(k) { if (!tageFertig(k.s)) return 'nichtFertig'; alleHeute(k); },
  saisonHolen(k, a) {
    if (!Object.hasOwn(SAISON, a.saison)) return 'ungueltig'; if (!saisonOffen(k.s, a.saison)) return 'nichtFertig';
    const n = k.s.saison.geholt[a.saison] ?? 0; k.s.saison.geholt[a.saison] = n + 1; beschenke(k, SAISON_ZIELE[n].preis(k.s.stufe, SAISON[a.saison].deko)); k.zaehle('saison');
  },
};
export const wocheUhr: Uhr = {
  naechste: (s) => s.stufe < WOCHE.ab ? Infinity : s.woche?.bis ?? 0,
  lauf(k) { // was fertig, aber nicht abgeholt ist, wird einfach gutgeschrieben
    for (const a of k.s.woche?.aufgaben ?? []) if (!a.geholt && geschafft(k.s, a) >= a.ziel) hole(k, a);
    if (wocheFertig(k.s)) alle(k); k.s.woche = { bis: naechsterMontag(k.jetzt), aufgaben: ziehe(k.s, WOCHE.anzahl, 1) };
  },
};
export const tageUhr: Uhr = {
  naechste: (s) => s.stufe < TAGE.ab ? Infinity : s.tage?.bis ?? 0,
  lauf(k) {
    for (const a of k.s.tage?.aufgaben ?? []) if (!a.geholt && geschafft(k.s, a) >= a.ziel) holeHeute(k, a);
    if (tageFertig(k.s)) alleHeute(k); k.s.tage = { bis: naechsterMorgen(k.jetzt), aufgaben: ziehe(k.s, TAGE.anzahl, TAGE.teiler) };
  },
};
