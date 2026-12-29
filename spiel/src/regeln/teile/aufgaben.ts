import { AUFGABEN, SAISON, SAISON_ZIELE, WOCHE, type AufgabenArt, type Saison } from '../daten';
import { ganz, type Kontext, type Regeln, type Uhr } from '../kontext';
import { gebaut, type Stand, type Wochenziel } from '../stand';
import { beschenke } from './belohnungen';
export type AufgabenAktion = { art: 'aufgabeHolen'; i: number } | { art: 'wocheHolen' } | { art: 'saisonHolen'; saison: Saison };
const TAG = 86_400_000, W = 7 * TAG;
/** nächster Montag, 0 Uhr Weltzeit */
export const naechsterMontag = (jetzt: number) => Math.floor((jetzt - 4 * TAG) / W + 1) * W + 4 * TAG;
/** so weit ist eine Wochenaufgabe, nie mehr als das Ziel */
export const geschafft = (s: Stand, a: Wochenziel) => Math.min(a.ziel, (s.zaehler[a.id] ?? 0) - a.start);
export const wocheFertig = (s: Stand) => !!s.woche && !s.woche.alle && s.woche.aufgaben.every((a) => a.geholt);
/** nächstes Ziel der Jahreszeit, das man abholen darf */
export const saisonOffen = (s: Stand, z: Saison) => { const n = s.saison.geholt[z] ?? 0; return n < SAISON_ZIELE.length && (s.saison.punkte[z] ?? 0) >= SAISON_ZIELE[n].punkte; };
function hole(k: Kontext, a: Wochenziel) { a.geholt = true; beschenke(k, WOCHE.lohn(k.s.stufe)); k.zaehle('woche'); }
function alle(k: Kontext) { k.s.woche!.alle = true; beschenke(k, WOCHE.alle(k.s.stufe)); k.zaehle('wochen'); }
function neueWoche(s: Stand, jetzt: number) {
  const da = (Object.keys(AUFGABEN) as AufgabenArt[]).filter((id) => { const a = AUFGABEN[id] as { ab: number; braucht?: 'mine' }; return a.ab <= s.stufe && (!a.braucht || gebaut(s, a.braucht)); }), l: Wochenziel[] = [];
  while (l.length < WOCHE.anzahl && da.length) { const id = da.splice(ganz(s, 0, da.length - 1), 1)[0], a = AUFGABEN[id], z = a.basis + a.jeLevel * s.stufe; l.push({ id, ziel: z > 200 ? Math.round(z / 50) * 50 : Math.round(z), start: s.zaehler[id] ?? 0 }); }
  s.woche = { bis: naechsterMontag(jetzt), aufgaben: l };
}
export const aufgaben: Regeln<AufgabenAktion> = {
  aufgabeHolen(k, a) { const q = k.s.woche?.aufgaben[a.i]; if (!q || q.geholt) return 'ungueltig'; if (geschafft(k.s, q) < q.ziel) return 'nichtFertig'; hole(k, q); },
  wocheHolen(k) { if (!wocheFertig(k.s)) return 'nichtFertig'; alle(k); },
  saisonHolen(k, a) {
    if (!Object.hasOwn(SAISON, a.saison)) return 'ungueltig'; if (!saisonOffen(k.s, a.saison)) return 'nichtFertig';
    const n = k.s.saison.geholt[a.saison] ?? 0; k.s.saison.geholt[a.saison] = n + 1; beschenke(k, SAISON_ZIELE[n].preis(k.s.stufe, SAISON[a.saison].deko)); k.zaehle('saison');
  },
};
export const wocheUhr: Uhr = {
  naechste: (s) => s.stufe < WOCHE.ab ? Infinity : s.woche?.bis ?? 0,
  lauf(k) { // was fertig, aber nicht abgeholt ist, wird einfach gutgeschrieben
    for (const a of k.s.woche?.aufgaben ?? []) if (!a.geholt && geschafft(k.s, a) >= a.ziel) hole(k, a);
    if (wocheFertig(k.s)) alle(k); neueWoche(k.s, k.jetzt);
  },
};
