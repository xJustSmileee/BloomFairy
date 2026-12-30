// Die Schritte der Einführung: reine Logik ohne Anzeige, damit die Tests sie als neuer Spieler durchspielen können.
// Grundsätze: sofort etwas ernten, immer nur eine Sache, ein kurzer Satz, keine Sperren. Während etwas dauert, gibt es nebenbei etwas zu tun.
import { TIERE, WAREN, type Tier, type Typ, type Ware } from '../regeln/daten';
import { fertige, hat, reicht, tierArt, type Stand } from '../regeln/kern';
/** wischen = Hand fährt über Felder, saeen = vom Saatgut über Felder, ding / karren / knopf = Hand tippt */
export type Ziel = { wischen: number[] } | { saeen: number[] } | { ding: Typ } | { karren: true } | { knopf: string } | null;
export interface Hinweis { text: string; ziel: Ziel }
export interface Schritt {
  id: string; ab?: number; fertig: (s: Stand, j: number) => boolean;
  /** saat = das Saatgut ist gerade aufgeklappt */
  zeig: (s: Stand, j: number, saat: boolean) => Hinweis;
  /** Knöpfe in einem offenen Fenster, der erste vorhandene wird gezeigt. bau = Leiste beim Aufstellen */
  drin?: Record<string, string[]>;
}
const z = (s: Stand, k: string) => s.zaehler[k] ?? 0;
const reife = (s: Stand, j: number) => s.dinge.filter((d) => d.beet && d.beet.reif <= j).map((d) => d.nr);
const leere = (s: Stand) => s.dinge.filter((d) => d.beet === null).map((d) => d.nr);
const mahlt = (s: Stand) => s.dinge.some((d) => d.typ === 'muehle' && d.arbeit?.length);
const gemahlen = (s: Stand, j: number) => s.dinge.some((d) => d.typ === 'muehle' && fertige(d.arbeit, j).length);
const mischt = (s: Stand) => s.dinge.some((d) => d.typ === 'futterkueche' && d.arbeit?.length);
const gemischt = (s: Stand, j: number) => s.dinge.some((d) => d.typ === 'futterkueche' && fertige(d.arbeit, j).length);
const huehner = (s: Stand) => s.dinge.filter((d) => d.typ === 'gehege_huhn').flatMap((d) => d.tiere ?? []);
const saeen = (s: Stand, saat: boolean): Hinweis => saat ? { text: 'Zieh den Weizen mit dem Finger über alle leeren Felder.', ziel: { saeen: leere(s) } } : { text: 'Tippe ein leeres Feld an.', ziel: { wischen: leere(s).slice(0, 1) } };
/** Beim Warten nie untätig: Reifes ernten, leere Felder besäen, sonst kurz zuschauen */
function solange(s: Stand, j: number, saat: boolean, warten: string): Hinweis {
  const r = reife(s, j); if (r.length) return { text: 'Der Weizen ist reif! Streich mit dem Finger darüber.', ziel: { wischen: r } };
  if (leere(s).length > 2) return saeen(s, saat);
  return { text: warten, ziel: null };
}
const liefern = (s: Stand, j: number) => s.auftraege.some((a) => a.ab <= j && reicht(s, a.posten));
export const SCHRITTE: Schritt[] = [
  { id: 'ernten', fertig: (s, j) => !reife(s, j).length, zeig: (s, j) => ({ text: z(s, 'ernte') ? 'Weiter so, da steht noch mehr!' : 'Der Weizen ist reif! Streich mit dem Finger darüber.', ziel: { wischen: reife(s, j) } }) },
  { id: 'saeen', fertig: (s) => !leere(s).length || s.dinge.filter((d) => d.beet).length > 2 || z(s, 'ernte') > 12, zeig: (s, _j, saat) => { const h = saeen(s, saat); return saat ? h : { ...h, text: 'Wunderbar! Jetzt säen wir neu. ' + h.text }; } },
  { id: 'fuettern', fertig: (s) => z(s, 'tiere') > 0 || huehner(s).some((t) => t) || !(s.lager.futter! > 0), zeig: () => ({ text: 'Deine Feenhühner haben Hunger. Tippe sie an!', ziel: { ding: 'gehege_huhn' } }) },
  { id: 'liefern', fertig: (s) => z(s, 'auftraege') > 0 || !!s.wagen, drin: { tafel: ['[data-tu=liefern]:not(.aus)'] },
    zeig: (s, j, saat) => liefern(s, j) ? { text: 'Das Dorf hat etwas bestellt. Tippe die Auftragstafel an!', ziel: { ding: 'tafel' } } : solange(s, j, saat, 'Für die Bestellung fehlt noch etwas Weizen. Er wächst schon!') },
  { id: 'karren', fertig: (s) => !s.wagen, drin: { tafel: ['[data-tu=leeren]', '.x'] },
    zeig: (s, j, saat) => s.wagen && s.wagen.fertig <= j ? { text: 'Der Schneckenkarren ist zurück. Tippe ihn an und hol deinen Lohn!', ziel: { karren: true } } : solange(s, j, saat, 'Der Schneckenkarren bringt dir gleich deinen Lohn.') },
  { id: 'mahlen', fertig: (s) => z(s, 'waren') > 0 || mahlt(s), drin: { werk: ['[data-tu=herstellen][data-r=mehl]:not(.aus)', '.x'], tafel: ['.x'] },
    zeig: (s, j, saat) => (s.lager.weizen ?? 0) > 2 ? { text: 'Aus Weizen wird Mehl. Tippe die Mühle an!', ziel: { ding: 'muehle' } } : solange(s, j, saat, 'Für Mehl brauchst du drei Weizen. Er wächst schon!') },
  { id: 'mehl', fertig: (s) => z(s, 'waren') > 0 || !mahlt(s), drin: { werk: ['[data-tu=abholen]:not(.aus)', '.x'] },
    zeig: (s, j, saat) => gemahlen(s, j) ? { text: 'Dein Mehl ist fertig. Tippe die Mühle noch einmal an!', ziel: { ding: 'muehle' } } : solange(s, j, saat, 'Die Mühle mahlt. Das dauert nur einen Augenblick.') },
  { id: 'eier', fertig: (s) => z(s, 'tiere') > 0 || !huehner(s).some((t) => t), drin: { werk: ['.x'] },
    zeig: (s, j, saat) => huehner(s).some((t) => t && t.fertig <= j) ? { text: 'Die Hühner haben Eier gelegt. Tippe sie an!', ziel: { ding: 'gehege_huhn' } } : solange(s, j, saat, 'Gleich legen deine Hühner Eier.') },
  // Futter ist nach dem ersten Füttern leer: gleich zeigen, wie man neues macht
  { id: 'futter', fertig: (s) => (s.lager.futter ?? 0) > 0 || mischt(s) || !(s.lager.karotte! > 0) || z(s, 'tiere') > 5, drin: { werk: ['[data-tu=herstellen][data-r=futter]:not(.aus)', '.x'], gehegefenster: ['[data-tu=futter]'] },
    zeig: (s, j, saat) => (s.lager.weizen ?? 0) > 1 ? { text: 'Die Hühner haben wieder Hunger! Neues Futter mischst du in der Futtermühle.', ziel: { ding: 'futterkueche' } } : solange(s, j, saat, 'Für Hühnerfutter brauchst du zwei Weizen und eine Möhre. Der Weizen wächst schon!') },
  { id: 'gemischt', fertig: (s) => !mischt(s), drin: { werk: ['[data-tu=abholen]:not(.aus)', '.x'], gehegefenster: ['.x'] },
    zeig: (s, j, saat) => gemischt(s, j) ? { text: 'Das Hühnerfutter ist fertig. Tippe die Futtermühle an!', ziel: { ding: 'futterkueche' } } : solange(s, j, saat, 'Die Futtermühle mischt das Hühnerfutter. Das geht ganz schnell.') },
  { id: 'satt', fertig: (s) => !(s.lager.futter! > 0) || !huehner(s).some((t) => !t) || z(s, 'tiere') > 5, drin: { werk: ['.x'], gehegefenster: ['.x'] }, zeig: () => ({ text: 'Jetzt ist wieder Futter da. Tippe die Hühner an, dann legen sie neue Eier!', ziel: { ding: 'gehege_huhn' } }) },
  { id: 'level', fertig: (s) => s.stufe > 1, drin: { werk: ['.x'] }, zeig: (s, j, saat) => solange(s, j, saat, 'Nur noch ein kleines Stück bis Level 2!') },
  { id: 'laden', ab: 2, fertig: (s) => z(s, 'gekauft') > 0, drin: { laden: ['.angebot[data-typ=feld][data-tu=kaufen]', '.reiter [data-k=felder]'], bau: ['[data-b=ok]'] }, zeig: () => ({ text: 'Level 2! Jetzt gibt es im Laden neue Felder für dich.', ziel: { knopf: '#laden' } }) },
  { id: 'abschied', ab: 2, fertig: () => false, drin: { bau: ['[data-b=weg]'] }, zeig: () => ({ text: 'Jetzt kennst du das Wichtigste. Als Nächstes: Back aus zwei Mehl ein Brot fürs Dorf! Hilfe findest du unter „Farm“.', ziel: { ding: 'baeckerei' } }) },
];
/** Wer so weit ist, braucht keine Einführung mehr */
export const KENNT_SICH_AUS = 4;
/** Neues bei späteren Leveln: einmal kurz zeigen, wo es zu finden ist */
export const NEUES: Record<number, { text: string; knopf: string }> = {
  3: { text: 'Hier triffst du deine Freunde im Dorf. Bring ihnen etwas mit!', knopf: '#dorfknopf' }, 6: { text: 'Hier gibt es ab jetzt jeden Morgen drei kleine Aufgaben.', knopf: '#freude' }, 8: { text: 'Im Dorf kannst du jetzt Zaubertränke brauen.', knopf: '#dorfknopf' },
  4: { text: 'Hier warten ab jetzt deine fünf Wochenaufgaben.', knopf: '#freude' }, 5: { text: 'Mondkühe! Ihren Stall findest du im Laden.', knopf: '#laden' }, 7: { text: 'Im Laden wartet dein eigener Marktstand.', knopf: '#laden' },
  34: { text: 'An der Straße steht eine alte Hasenkutsche. Sie fuhr früher nach Lindenwinkel!', knopf: '#dorfknopf' },
  10: { text: 'Botin Fenja sucht ein Baumhaus. Schau in den Laden!', knopf: '#laden' }, 14: { text: 'Im Laden findest du jetzt die Kristallmine.', knopf: '#laden' } };
/** Neue Tiere und noch nie ihr Futter gemacht: zeigen, wo es herkommt. Hilft auch lange nach der Einführung. */
export function futterTipp(s: Stand): { text: string; ziel: Ziel; id: string } | null {
  for (const d of s.dinge) {
    const a = !d.bau && tierArt(d) as Tier; if (!a || a === 'huhn' || !d.tiere?.some((t) => !t)) continue; const f = TIERE[a].futter as Ware;
    if (z(s, 'waren.' + f) || hat(s, f) || s.dinge.some((q) => q.arbeit?.some((x) => x.ware === f)) || !s.dinge.some((q) => q.typ === 'futterkueche' && !q.bau)) continue;
    return { id: 'tipp' + f, text: `Deine ${TIERE[a].mehrzahl} haben Hunger! ${WAREN[f].name} mischst du in der Futtermühle.`, ziel: { ding: 'futterkueche' } };
  } return null;
}
/** Aus dem Gemerkten wird die Stelle in der Liste. Früher stand dort nur eine Zahl. */
export function stelle(gemerkt: string | null, ganzAlt: string | null): number {
  if (gemerkt === null) return Number(ganzAlt ?? 0) >= 4 ? SCHRITTE.length : 0;
  if (gemerkt === 'fertig') return SCHRITTE.length;
  const i = SCHRITTE.findIndex((q) => q.id === gemerkt); return i >= 0 ? i : Number(gemerkt) >= 8 ? SCHRITTE.length : 0;
}
