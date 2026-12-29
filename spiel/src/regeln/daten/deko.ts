// Deko. schoen = Schönheitspunkte, dafür zahlen Besucher etwas mehr. bluete = lockt Bienen an.
import type { ObjektInfo } from './objekte';
interface Deko { name: string; ab: number; preis: number; schoen: number; b?: number; bluete?: true; weg?: true }
const D = {
  weg_stein: { name: 'Steinweg', ab: 2, preis: 8, schoen: 1, weg: true }, weg_holz: { name: 'Holzweg', ab: 2, preis: 8, schoen: 1, weg: true },
  zaun: { name: 'Holzzaun', ab: 3, preis: 12, schoen: 1 }, beet_tulpen: { name: 'Tulpenbeet', ab: 3, preis: 40, schoen: 4, bluete: true }, hecke: { name: 'Blütenhecke', ab: 4, preis: 20, schoen: 2 },
  weg_blumen: { name: 'Blütenweg', ab: 5, preis: 15, schoen: 2, weg: true }, laterne: { name: 'Glühlaterne', ab: 5, preis: 80, schoen: 6 }, beet_veilchen: { name: 'Veilchenbeet', ab: 6, preis: 60, schoen: 5, bluete: true },
  bank: { name: 'Plauderbank', ab: 7, preis: 120, schoen: 8 }, zwerg: { name: 'Gartenzwerg', ab: 8, preis: 160, schoen: 9 }, beet_rosen: { name: 'Rosenbeet', ab: 9, preis: 90, schoen: 6, bluete: true }, pilze: { name: 'Riesenpilze', ab: 10, preis: 200, schoen: 10 },
  vogelhaus: { name: 'Vogelhaus', ab: 11, preis: 240, schoen: 11 }, windrad: { name: 'Buntes Windrad', ab: 13, preis: 320, schoen: 13 }, torbogen: { name: 'Rosenbogen', ab: 15, preis: 450, schoen: 16 },
  maibaum: { name: 'Blütenkranzbaum', ab: 1, preis: 0, schoen: 25 }, sonnenschirm: { name: 'Sonnenplatz', ab: 1, preis: 0, schoen: 25 }, vogelscheuche: { name: 'Vogelscheuche', ab: 1, preis: 0, schoen: 25 }, schneemann: { name: 'Schneemann', ab: 1, preis: 0, schoen: 25 }, // nur bei den Jahreszeiten zu gewinnen
  dorflinde: { name: 'Kleine Dorflinde', ab: 1, preis: 0, schoen: 40, bluete: true, b: 2 }, backofen: { name: 'Backhäuschen', ab: 1, preis: 0, schoen: 40 }, wegweiser: { name: 'Wegweiser', ab: 1, preis: 0, schoen: 30 }, staffelei: { name: 'Lisbets Staffelei', ab: 1, preis: 0, schoen: 40 }, heuwagen: { name: 'Hannos Heuwagen', ab: 1, preis: 0, schoen: 45 }, fernrohr: { name: 'Sternenfernrohr', ab: 1, preis: 0, schoen: 60 }, // Dank für die Projekte im Dorf
  fund_acker: { name: 'Glückshufeisen', ab: 1, preis: 0, schoen: 25 }, fund_wald: { name: 'Eulenbaum', ab: 1, preis: 0, schoen: 30 }, fund_himmel: { name: 'Sternenfänger', ab: 1, preis: 0, schoen: 30 }, fund_see: { name: 'Muschelbrunnen', ab: 1, preis: 0, schoen: 35 }, fund_berg: { name: 'Drachenei-Nest', ab: 1, preis: 0, schoen: 40 }, // für volle Reihen in der Sammlung
  brunnen: { name: 'Wunschbrunnen', ab: 18, preis: 1200, schoen: 30, b: 2 }, ballon: { name: 'Ballonkorb', ab: 22, preis: 2000, schoen: 40 }, pavillon: { name: 'Sommerpavillon', ab: 25, preis: 3200, schoen: 60, b: 2 },
} satisfies Record<string, Deko>;
export type DekoArt = keyof typeof D;
/** höchster Aufschlag bei Besuchern und wie viele Punkte es dafür braucht */
export const SCHOEN = { bonus: .1, voll: 1200 };
export const dekoObjekte = Object.fromEntries(Object.entries(D as Record<string, Deko>).map(([k, d]) => [k, { name: d.name, gruppe: 'deko', b: d.b ?? 1, ab: d.ab, preis: () => d.preis, max: () => (!d.preis ? 0 : d.weg ? 200 : d.preis < 30 ? 120 : d.preis < 1000 ? 24 : 4), bau: 0, schoen: d.schoen, bluete: d.bluete, weg: d.weg } satisfies ObjektInfo])) as unknown as Record<DekoArt, ObjektInfo>;
