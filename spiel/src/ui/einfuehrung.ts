// Marlene führt neue Spieler durch die ersten Minuten. Was sie wann sagt, steht in schritte.ts, hier wird daraus ein Punkt auf dem Bildschirm.
import { ort, spiel } from '../spiel';
import type { Farm } from '../welt/szene';
import { KENNT_SICH_AUS, NEUES, SCHRITTE, stelle, type Ziel } from './schritte';
interface P { x: number; y: number }
/** weg = Punkte auf dem Bildschirm: einer = antippen, mehrere = darüberstreichen. farm = Mitte des Ziels auf der Farm. id = wechselt mit jedem neuen Hinweis */
export interface Zeig { text: string; weg: P[]; farm?: P; id: string; anteil: number }
const HOEHE: Partial<Record<string, number>> = { muehle: 70, tafel: 60, gehege_huhn: 20, baeckerei: 60 };
const lese = (k: string) => { try { return localStorage.getItem(ort + k); } catch { return null; } };
/** Felder in Schlangenlinien: eine Reihe hin, die nächste zurück */
function schlange(nr: number[]): number[] {
  const l = spiel.stand.dinge.filter((d) => nr.includes(d.nr)), reihen = [...new Set(l.map((d) => d.x))].sort((a, b) => a - b);
  return reihen.flatMap((x, i) => l.filter((d) => d.x === x).sort((a, b) => (i % 2 ? b.y - a.y : a.y - b.y)).map((d) => d.nr));
}
export class Einfuehrung {
  private n = stelle(lese('.marlene'), lese('.hilfe')); private abschied = 0; private neu: { stufe: number; bis: number } | null = null;
  private merke(n: number) { this.n = n; try { localStorage.setItem(ort + '.marlene', SCHRITTE[n]?.id ?? 'fertig'); } catch { /* egal */ } }
  ende() { this.merke(SCHRITTE.length); this.neu = null; }
  /** die ersten Schritte laufen noch */
  get lernt() { return this.n < SCHRITTE.length; }
  get an() { return this.lernt || !!this.neu; }
  aufstieg(stufe: number) { if (!this.lernt && NEUES[stufe]) this.neu = { stufe, bis: 0 }; }
  /** aktueller Hinweis oder null. fenster = Kennung des offenen Fensters, saat = das Saatgut ist aufgeklappt */
  jetzt(f: Farm, fenster: string | null, saat: boolean): Zeig | null {
    const s = spiel.stand, j = spiel.jetzt();
    if (this.lernt && s.stufe >= KENNT_SICH_AUS) this.ende();
    if (this.neu) {
      const q = NEUES[this.neu.stufe]; if (fenster === 'aufstieg') { this.neu.bis = 0; return null; } // erst nach dem Level-Fenster
      if (fenster) { if (this.neu.bis) this.neu = null; return null; }
      this.neu.bis ||= performance.now() + 16_000; if (performance.now() > this.neu.bis) { this.neu = null; return null; }
      return { text: q.text, weg: this.knopf(q.knopf), id: 'neu' + this.neu.stufe, anteil: 1 };
    }
    while (this.lernt && SCHRITTE[this.n].fertig(s, j)) this.merke(this.n + 1);
    const q = SCHRITTE[this.n]; if (!q || (q.ab ?? 1) > s.stufe) return null; const anteil = this.n / (SCHRITTE.length - 1);
    if (fenster) { for (const k of q.drin?.[fenster] ?? []) { const w = this.knopf((fenster === 'bau' ? '#bauleiste ' : '#fenster ') + k); if (w.length) return { text: '', weg: w, id: q.id + k, anteil }; } return null; }
    if (q.id === 'abschied') { this.abschied ||= performance.now(); if (performance.now() - this.abschied > 16_000) { this.ende(); return null; } }
    const h = q.zeig(s, j, saat); return { text: h.text, ...this.punkte(f, h.ziel), id: q.id + h.text, anteil };
  }
  private knopf(q: string): P[] { const r = document.querySelector(q)?.getBoundingClientRect(); return r?.width ? [{ x: r.left + r.width / 2, y: r.top + r.height * .6 }] : []; }
  private punkte(f: Farm, z: Ziel): { weg: P[]; farm?: P } {
    if (!z) return { weg: [] }; if ('knopf' in z) return { weg: this.knopf(z.knopf) };
    const welt = 'karren' in z ? [{ x: f.rand.karrenPunkt.x, y: f.rand.karrenPunkt.y + 90 }]
      : 'ding' in z ? spiel.stand.dinge.filter((d) => d.typ === z.ding).slice(0, 1).map((d) => { const p = f.punkt(d.nr); return { x: p.x, y: p.y - (HOEHE[z.ding] ?? 40) }; })
      : schlange('wischen' in z ? z.wischen : z.saeen).map((nr) => { const p = f.punkt(nr); return { x: p.x, y: p.y }; });
    if (!welt.length) return { weg: [] }; const weg = welt.map((p) => f.kamera.schirm(p.x, p.y));
    return { weg: 'saeen' in z ? [...this.knopf('#saat [data-p=weizen]'), ...weg] : weg, farm: welt[Math.floor(welt.length / 2)] };
  }
}
/** Das erklärt Marlene beim Aufstieg */
export const HINWEISE: Record<number, string> = {
  2: 'Im Laden gibt es jetzt mehr Felder. Eine Bestellung passt dir nicht? Lehne sie einfach ab.', 3: 'Ab jetzt kommen Dorfbewohner auf der Straße vorbei. Tippe sie an! Unter „Dorf“ werden sie deine Freunde.', 4: 'Du kannst wildes Land kaufen, Fundstücke sammeln und dir jede Woche fünf Aufgaben vornehmen.', 5: 'Mondkühe brauchen eigenes Futter. Dafür gibt es die Futterküche. Und das Dorf braucht deine Hilfe bei der alten Linde!',
  6: 'Jeden Morgen warten jetzt drei kleine Aufgaben auf dich.', 8: 'Aus Sternenstaub kannst du im Dorf Zaubertränke brauen.', 9: 'Im Dorf kann bald ein neues Projekt beginnen: das alte Backhaus.', 18: 'Lisbet hat Pläne für die Markthalle im Dorf.', 24: 'Bei Hanno im Dorf regnet es durchs Scheunendach.', 30: 'Müller Bertram möchte die alte Sternwarte wecken.',
  7: 'Mit dem Marktstand verkaufst du Waren zu deinem eigenen Preis.', 10: 'Im Baumhaus wohnt Botin Fenja. Sie besorgt dir, was dir fehlt.', 12: 'Am Steg legt ab jetzt ein Lieferschiff an.', 13: 'Hinter der Straße liegt der Angelsee. Fischer Ole wartet schon!', 14: 'In der Kristallmine findest du Erze.', 15: 'Im Schmelzofen werden aus Erzen glänzende Barren.', 17: 'Bienen mögen Blumen, Bäume und Blumenbeete in ihrer Nähe.', 19: 'In der Goldschmiede entsteht Schmuck aus deinen Barren.' };
/** Hilfeseiten: Symbol, Titel, Text */
export const HILFE: [string, string, string][] = [
  ['weizen', 'Felder', 'Leeres Feld antippen und das Saatgut darüberziehen. Reifes mit dem Finger abstreichen.'], ['brot', 'Werkstätten', 'Antippen, Rezept wählen, warten. Fertiges liegt davor: einfach antippen.'], ['ei', 'Tiere', 'Hungrige Tiere zeigen ihr Futter. Tippe das Gehege zum Füttern und zum Einsammeln an.'],
  ['schnecke', 'Bestellungen', 'An der Tafel liefern. Der Karren bringt den Lohn zurück, dann tippst du ihn an.'], ['schiff', 'Lieferschiff', 'Fülle die Kisten in Ruhe. Sind alle voll, gibt es einen Bonus.'], ['laden', 'Marktstand', 'Biete eigene Waren an. Günstiges geht schnell weg. In der Zeitung kaufst du bei Nachbarn.'],
  ['hammer', 'Umbauen', 'Knopf „Umbauen“ oder ein Ding lange drücken. Dann ziehen, drehen oder einlagern.'], ['landkarte', 'Neues Land', 'Tippe auf ein Schild im wilden Land. Bäume und Felsen räumst du mit Werkzeug weg.'], ['silo', 'Lager voll?', 'Ernte liegt im Kornspeicher, Waren im Lagerhaus. Beide baust du mit gefundenem Material aus.'],
  ['splitter', 'Sternensplitter', 'Es gibt sie für Level, Erfolge und Geschenke. Du kannst sie nur im Spiel verdienen.'], ['angel', 'Angelsee', 'Köder auswerfen und beim Biss im grünen Bereich ziehen. Köder wachsen von selbst nach.'], ['herz', 'Schönheit', 'Deko macht deine Farm schöner. Besucher zahlen dann etwas mehr.'],
  ['honig', 'Bienen', 'Je mehr rund um den Stock blüht, desto schneller gibt es Honig.'], ['truhe', 'Überraschungen', 'Am Rand der Farm taucht immer wieder eine Truhe auf. Antippen lohnt sich!'], ['apfel', 'Bäume', 'Fünfmal pflücken, dann ist der Baum müde. Du kannst ihn beleben oder entfernen.'],
  ['herz', 'Freunde', 'Beschenke die Leute im Dorf einmal am Tag. Mit jedem Herz erzählen sie dir etwas und zahlen mehr.'], ['dorf', 'Dorfbau', 'Lege Waren in die Körbe, auch nach und nach. Fertige Projekte helfen deiner Farm für immer.'], ['hufeisen', 'Fundstücke', 'Beim Ernten, Pflücken, Angeln und Graben findest du Schätze. Volle Reihen bringen Deko.'],
  ['trank_sonne', 'Zaubertränke', 'Sie wirken für eine Anzahl Handgriffe, nicht auf Zeit. Es verfällt also nichts.'], ['staub', 'Sternenstaub', 'Du bekommst ihn für Tagesaufgaben, neue Herzen und doppelte Fundstücke.'], ['blatt', 'Farm ansehen', 'Unter „Farm“ blendest du alle Menüs aus und machst ein Bild von deiner Farm.'],
  ['stern', 'Als App', 'In Safari auf „Teilen“ und dann „Zum Home-Bildschirm“ tippen. Dann geht es auch ohne Internet.'],
];
