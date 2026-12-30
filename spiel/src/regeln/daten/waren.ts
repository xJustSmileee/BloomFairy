// Alle Waren. Pflanzen, Früchte, Tierprodukte und Material stehen hier, hergestellte Waren stehen mit ihrem Rezept in werke.ts.
import { MATERIAL_EINZAHL, MATERIAL_NAMEN, type Material } from './material';
import { FISCHE, type Fisch } from './fische';
import { PFLANZEN } from './pflanzen';
import { PRODUKTE } from './werke';
/** ernte = Kornspeicher, lager = Lagerhaus, kiste = Werkzeugkiste (braucht keinen Platz) */
export type Ort = 'ernte' | 'lager' | 'kiste';
export interface WareInfo { name: string; einzahl?: string; ort: Ort; wert: number; ab: number; /** wird nie bestellt, weil man es nicht sicher bekommt */ selten?: true }
const ROH = {
  ei: { name: 'Eier', einzahl: 'Ei', ort: 'lager', wert: 11, ab: 1 },
  milch: { name: 'Mondmilch', ort: 'lager', wert: 18, ab: 5 },
  trueffel: { name: 'Trüffel', ort: 'lager', wert: 46, ab: 11 },
  wolle: { name: 'Wolkenwolle', ort: 'lager', wert: 54, ab: 14 },
  ziegenmilch: { name: 'Ziegenmilch', ort: 'lager', wert: 64, ab: 20 },
  seide: { name: 'Seide', ort: 'lager', wert: 95, ab: 26 },
  honig: { name: 'Honigwaben', einzahl: 'Honigwabe', ort: 'lager', wert: 38, ab: 17 },
  apfel: { name: 'Äpfel', einzahl: 'Apfel', ort: 'ernte', wert: 13, ab: 7 },
  himbeere: { name: 'Himbeeren', einzahl: 'Himbeere', ort: 'ernte', wert: 19, ab: 10 },
  kirsche: { name: 'Kirschen', einzahl: 'Kirsche', ort: 'ernte', wert: 32, ab: 15 },
  blaubeere: { name: 'Blaubeeren', einzahl: 'Blaubeere', ort: 'ernte', wert: 40, ab: 20 },
  zitrone: { name: 'Zitronen', einzahl: 'Zitrone', ort: 'ernte', wert: 48, ab: 23 },
  haselnuss: { name: 'Haselnüsse', einzahl: 'Haselnuss', ort: 'ernte', wert: 50, ab: 29 },
  kupfererz: { name: 'Kupfererz', ort: 'lager', wert: 16, ab: 14, selten: true },
  kohle: { name: 'Kohle', ort: 'lager', wert: 10, ab: 15, selten: true },
  silbererz: { name: 'Silbererz', ort: 'lager', wert: 24, ab: 16, selten: true },
  golderz: { name: 'Golderz', ort: 'lager', wert: 42, ab: 18, selten: true },
  mondstein: { name: 'Mondsteine', einzahl: 'Mondstein', ort: 'lager', wert: 80, ab: 19, selten: true },
  kakao: { name: 'Traumkakao', ort: 'ernte', wert: 76, ab: 33 },
} satisfies Record<string, WareInfo>;
export type Pflanze = keyof typeof PFLANZEN;
export type Produkt = keyof typeof PRODUKTE;
export type Ware = Pflanze | Produkt | keyof typeof ROH | Material | Fisch;
export type Menge = Partial<Record<Ware, number>>;
export const eintraege = (m: Menge) => Object.entries(m) as [Ware, number][];

const roh: Record<string, WareInfo> = { ...ROH };
for (const [k, name] of Object.entries(MATERIAL_NAMEN)) roh[k] = { name, einzahl: MATERIAL_EINZAHL[k as Material], ort: 'kiste', wert: 0, ab: 1 };
for (const [k, f] of Object.entries(FISCHE)) roh[k] = { name: f.name, einzahl: f.einzahl, ort: 'lager', wert: f.wert, ab: f.ab, selten: true };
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
