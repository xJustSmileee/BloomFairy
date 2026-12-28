// Alle Waren. Pflanzen, Früchte, Tierprodukte und Material stehen hier, hergestellte Waren stehen mit ihrem Rezept in werke.ts.
import { PFLANZEN } from './pflanzen';
import { PRODUKTE } from './werke';
/** ernte = Kornspeicher, lager = Lagerhaus, kiste = Werkzeugkiste (braucht keinen Platz) */
export type Ort = 'ernte' | 'lager' | 'kiste';
export interface WareInfo { name: string; einzahl?: string; ort: Ort; wert: number; ab: number }
const ROH = {
  ei: { name: 'Eier', einzahl: 'Ei', ort: 'lager', wert: 11, ab: 1 },
} satisfies Record<string, WareInfo>;
export type Pflanze = keyof typeof PFLANZEN;
export type Produkt = keyof typeof PRODUKTE;
export type Ware = Pflanze | Produkt | keyof typeof ROH;
export type Menge = Partial<Record<Ware, number>>;
export const eintraege = (m: Menge) => Object.entries(m) as [Ware, number][];

const roh: Record<string, WareInfo> = { ...ROH };
for (const [k, p] of Object.entries(PFLANZEN)) roh[k] = { name: p.name, einzahl: p.einzahl, ort: 'ernte', wert: p.wert, ab: p.ab };
/** Wert einer hergestellten Ware: Zutaten plus Lohn für die Zeit. Eine feste Zahl im Rezept geht vor. */
function wert(k: string): number {
  if (roh[k]) return roh[k].wert;
  const p = PRODUKTE[k as Produkt]; if (!p) throw new Error('Unbekannte Ware ' + k);
  const summe = Object.entries(p.braucht).reduce((n, [z, a]) => n + wert(z) * a, 0);
  const w = p.wert ?? Math.round((summe * 1.15 + 4 * (p.dauer / 60) ** .7 + 2) / p.anzahl);
  roh[k] = { name: p.name, einzahl: p.einzahl, ort: 'lager', wert: w, ab: p.ab };
  return w;
}
for (const k of Object.keys(PRODUKTE)) wert(k);
export const WAREN = roh as Record<Ware, WareInfo>;
/** Erfahrung für ein Stück dieser Ware */
export const epFuer = (w: Ware) => Math.max(1, Math.round(WAREN[w].wert ** .75 / 2.5));
/** Futter und Material kann man nicht verkaufen */
export const verkaeuflich = (w: Ware) => WAREN[w].wert > 0;
