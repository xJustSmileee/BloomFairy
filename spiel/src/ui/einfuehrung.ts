// Marlene führt neue Spieler Schritt für Schritt durch die ersten Minuten. Wer etwas schon kann, überspringt den Schritt von selbst.
import type { Typ } from '../regeln/daten';
import { fertige, type Stand } from '../regeln/kern';
import { ort, spiel } from '../spiel';
import type { Farm } from '../welt/szene';
interface Schritt { text: (s: Stand) => string; fertig: (s: Stand) => boolean; /** darauf zeigt der Pfeil: ein Ding, etwas am Rand oder ein Knopf */ wo: (s: Stand, f: Farm) => { x: number; y: number } | string | null; ab?: number }
const z = (s: Stand, k: string) => s.zaehler[k] ?? 0, ding = (s: Stand, f: Farm, t: Typ, hoch: number) => { const d = s.dinge.find((q) => q.typ === t); if (!d) return null; const p = f.punkt(d.nr); return { x: p.x, y: p.y - hoch }; };
const SCHRITTE: Schritt[] = [
  { text: () => 'Willkommen! Ich bin Marlene. Tippe ein leeres Feld an und zieh den Weizen mit dem Finger über alle Felder.', fertig: (s) => z(s, 'ernte') > 0 || s.dinge.some((d) => d.beet), wo: (s, f) => { const d = s.dinge.find((q) => q.beet === null); if (!d) return null; const p = f.punkt(d.nr); return { x: p.x, y: p.y - 12 }; } },
  { text: (s) => (s.dinge.some((d) => d.beet && d.beet.reif <= spiel.jetzt()) ? 'Der Weizen ist reif! Streich mit dem Finger darüber.' : 'Sehr gut! Gleich ist der Weizen goldgelb. Dann streichst du einfach mit dem Finger darüber.'), fertig: (s) => z(s, 'ernte') > 2, wo: (s, f) => { const d = s.dinge.find((q) => q.beet && q.beet.reif <= spiel.jetzt()); if (!d) return null; const p = f.punkt(d.nr); return { x: p.x, y: p.y - 34 }; } },
  { text: () => 'Tippe die Mühle an und mach aus deinem Weizen Mehl.', fertig: (s) => z(s, 'waren') > 0 || s.dinge.some((d) => d.arbeit?.length), wo: (s, f) => ding(s, f, 'muehle', 190) },
  { text: (s) => (s.dinge.some((d) => fertige(d.arbeit, spiel.jetzt()).length) ? 'Fertig! Tippe die Mühle an, dann wandert alles ins Lager.' : 'Die Mühle arbeitet. Du kannst inzwischen wieder säen.'), fertig: (s) => z(s, 'waren') > 0, wo: (s, f) => (s.dinge.some((d) => fertige(d.arbeit, spiel.jetzt()).length) ? ding(s, f, 'muehle', 190) : null) },
  { text: () => 'An der Auftragstafel warten Bestellungen. Liefere deine erste!', fertig: (s) => z(s, 'auftraege') > 0 || !!s.wagen, wo: (s, f) => ding(s, f, 'tafel', 130) },
  { text: (s) => (s.wagen && s.wagen.fertig <= spiel.jetzt() ? 'Der Schneckenkarren ist zurück. Tippe ihn an und hol deinen Lohn!' : 'Der Schneckenkarren ist unterwegs und bringt dir gleich deinen Lohn.'), fertig: (s) => z(s, 'auftraege') > 0 && !s.wagen, wo: (s, f) => (s.wagen && s.wagen.fertig <= spiel.jetzt() ? f.rand.karrenPunkt : null) },
  { text: () => 'Deine Feenhühner haben Hunger. Mach in der Mühle Futter und tippe dann das Gehege an.', fertig: (s) => z(s, 'tiere') > 0 || s.dinge.some((d) => d.tiere?.some((t) => t)), wo: (s, f) => ((s.lager.futter ?? 0) > 0 ? ding(s, f, 'gehege_huhn', 150) : ding(s, f, 'muehle', 190)) },
  { text: () => 'Im Laden gibt es weitere Felder und viel Neues mit jedem Level. Schau mal hinein!', fertig: (s) => z(s, 'gekauft') > 0, wo: () => '#laden', ab: 2 },
  { text: () => 'Jetzt kennst du das Wichtigste. Unter „Farm“ findest du die Hilfe, falls du etwas nachlesen magst. Viel Freude!', fertig: () => false, wo: () => '#meinefarm', ab: 2 },
];
const lese = (k: string) => { try { return localStorage.getItem(ort + k); } catch { return null; } };
export class Einfuehrung {
  /** wer die alten Hinweise schon durch hat, fängt nicht noch einmal an */
  private n = Number(lese('.marlene') ?? (Number(lese('.hilfe') ?? 0) >= 4 ? 99 : 0)); private abschied = 0;
  private merke(n: number) { this.n = n; try { localStorage.setItem(ort + '.marlene', String(n)); } catch { /* egal */ } }
  ende() { this.merke(99); }
  get an() { return this.n < SCHRITTE.length; }
  /** aktueller Hinweis oder null */
  jetzt(f: Farm): { text: string; wo: { x: number; y: number } | string | null } | null {
    const s = spiel.stand; while (this.n < SCHRITTE.length && SCHRITTE[this.n].fertig(s)) this.merke(this.n + 1);
    const q = SCHRITTE[this.n]; if (!q || (q.ab ?? 1) > s.stufe) return null;
    if (this.n === SCHRITTE.length - 1) { this.abschied ||= performance.now(); if (performance.now() - this.abschied > 14_000) { this.ende(); return null; } }
    return { text: q.text(s), wo: q.wo(s, f) };
  }
}
/** Das erklärt Marlene beim Aufstieg */
export const HINWEISE: Record<number, string> = {
  2: 'Im Laden gibt es jetzt mehr Felder. Eine Bestellung passt dir nicht? Lehne sie einfach ab.', 3: 'Ab jetzt kommen Dorfbewohner auf der Straße vorbei. Tippe sie an!', 4: 'Du kannst wildes Land kaufen und dir jede Woche fünf Aufgaben vornehmen.', 5: 'Mondkühe brauchen eigenes Futter. Dafür gibt es die Futterküche.',
  7: 'Mit dem Marktstand verkaufst du Waren zu deinem eigenen Preis.', 10: 'Im Baumhaus wohnt Botin Fenja. Sie besorgt dir, was dir fehlt.', 12: 'Am Steg legt ab jetzt ein Lieferschiff an.', 13: 'Hinter der Straße liegt der Angelsee. Fischer Ole wartet schon!', 14: 'In der Kristallmine findest du Erze.', 15: 'Im Schmelzofen werden aus Erzen glänzende Barren.', 17: 'Bienen mögen Blumen, Bäume und Blumenbeete in ihrer Nähe.', 19: 'In der Goldschmiede entsteht Schmuck aus deinen Barren.' };
/** Hilfeseiten: Symbol, Titel, Text */
export const HILFE: [string, string, string][] = [
  ['weizen', 'Felder', 'Leeres Feld antippen und das Saatgut darüberziehen. Reifes mit dem Finger abstreichen.'], ['brot', 'Werkstätten', 'Antippen, Rezept wählen, warten. Fertiges liegt davor: einfach antippen.'], ['ei', 'Tiere', 'Hungrige Tiere zeigen ihr Futter. Tippe das Gehege zum Füttern und zum Einsammeln an.'],
  ['schnecke', 'Bestellungen', 'An der Tafel liefern. Der Karren bringt den Lohn zurück, dann tippst du ihn an.'], ['schiff', 'Lieferschiff', 'Fülle die Kisten in Ruhe. Sind alle voll, gibt es einen Bonus.'], ['laden', 'Marktstand', 'Biete eigene Waren an. Günstiges geht schnell weg. In der Zeitung kaufst du bei Nachbarn.'],
  ['hammer', 'Umbauen', 'Knopf „Umbauen“ oder ein Ding lange drücken. Dann ziehen, drehen oder einlagern.'], ['landkarte', 'Neues Land', 'Tippe auf ein Schild im wilden Land. Bäume und Felsen räumst du mit Werkzeug weg.'], ['silo', 'Lager voll?', 'Ernte liegt im Kornspeicher, Waren im Lagerhaus. Beide baust du mit gefundenem Material aus.'],
  ['splitter', 'Sternensplitter', 'Es gibt sie für Level, Erfolge und Geschenke. Du kannst sie nur im Spiel verdienen.'], ['angel', 'Angelsee', 'Köder auswerfen und beim Biss im grünen Bereich ziehen. Köder wachsen von selbst nach.'], ['herz', 'Schönheit', 'Deko macht deine Farm schöner. Besucher zahlen dann etwas mehr.'],
  ['honig', 'Bienen', 'Je mehr rund um den Stock blüht, desto schneller gibt es Honig.'], ['truhe', 'Überraschungen', 'Am Rand der Farm taucht immer wieder eine Truhe auf. Antippen lohnt sich!'], ['apfel', 'Bäume', 'Fünfmal pflücken, dann ist der Baum müde. Du kannst ihn beleben oder entfernen.']];
