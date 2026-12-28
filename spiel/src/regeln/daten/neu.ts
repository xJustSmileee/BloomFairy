// Was bringt ein neues Level? Wird für die Übersicht und den Aufstieg gebraucht.
import { OBJEKTE, type Typ } from './objekte';
import { PFLANZEN } from './pflanzen';
import { WAREN, type Ware } from './waren';
import { PRODUKTE } from './werke';
export type Neues = { art: 'ware'; ware: Ware; text: string } | { art: 'objekt'; typ: Typ; text: string };
export function neuAb(stufe: number): Neues[] {
  const l: Neues[] = [];
  for (const [t, o] of Object.entries(OBJEKTE) as [Typ, (typeof OBJEKTE)[Typ]][]) {
    if (o.hindernis || (o.gruppe === 'deko' && !o.preis(0))) continue;
    if (o.ab === stufe) { if (o.preis(0) || o.gruppe !== 'haus') l.push({ art: 'objekt', typ: t, text: o.name }); }
    else if (o.ab < stufe && o.gruppe !== 'deko') { const n = o.max(stufe) - o.max(stufe - 1); if (n > 0) l.push({ art: 'objekt', typ: t, text: t === 'feld' ? `${n} weitere Felder` : `Noch ein ${o.name}` }); }
  }
  for (const [k, p] of Object.entries(PFLANZEN)) if (p.ab === stufe) l.push({ art: 'ware', ware: k as Ware, text: p.name });
  for (const [k, p] of Object.entries(PRODUKTE)) if (p.ab === stufe) l.push({ art: 'ware', ware: k as Ware, text: WAREN[k as Ware].name });
  return l;
}
