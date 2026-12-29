// Werkstätten und alle Rezepte. dauer in Sekunden. Der Wert einer Ware wird aus Zutaten und Zeit berechnet (waren.ts), eine feste Zahl geht vor.
type Zutaten = Record<string, number>;
export interface ProduktInfo { name: string; einzahl?: string; werk: string; ab: number; dauer: number; anzahl: number; braucht: Zutaten; wert?: number }
const p = (werk: string, name: string, ab: number, minuten: number, braucht: Zutaten, mehr: Partial<ProduktInfo> = {}): ProduktInfo => ({ name, werk, ab, dauer: Math.round(minuten * 60), anzahl: 1, braucht, ...mehr });
const futter = (name: string, ab: number, minuten: number, braucht: Zutaten) => p('futterkueche', name, ab, minuten, braucht, { anzahl: 3, wert: 0 });
const DATEN = {
  mehl: p('muehle', 'Mehl', 1, .25, { weizen: 3 }, { wert: 8 }),
  futter: p('muehle', 'Hühnerfutter', 1, 1 / 3, { weizen: 2, karotte: 1 }, { anzahl: 3, wert: 0 }),
  griess: p('muehle', 'Maisgrieß', 3, 2, { mais: 2 }),

  brot: p('baeckerei', 'Brot', 1, .5, { mehl: 2 }, { wert: 22 }),
  kuchen: p('baeckerei', 'Möhrenkuchen', 1, 1, { mehl: 1, karotte: 2, ei: 1 }, { wert: 48 }),
  maisbrot: p('baeckerei', 'Goldmaisbrot', 4, 4, { griess: 2, ei: 1 }),
  kekse: p('baeckerei', 'Butterkekse', 8, 10, { mehl: 2, butter: 1, zucker: 1 }),
  kuerbisbrot: p('baeckerei', 'Kürbisbrot', 10, 18, { mehl: 2, kuerbis: 2 }),
  apfelstrudel: p('baeckerei', 'Apfelstrudel', 12, 25, { mehl: 2, apfel: 3, butter: 1 }),
  flammkuchen: p('baeckerei', 'Flammkuchen', 21, 40, { mehl: 2, sahne: 1, zwiebel: 2 }),

  kuhfutter: futter('Kuhfutter', 5, 2, { mais: 2, erbse: 1 }),
  schweinefutter: futter('Schweinefutter', 11, 6, { kartoffel: 1, erbse: 2 }),
  schaffutter: futter('Schaffutter', 14, 10, { weizen: 3, erbse: 2, ruebe: 1 }),
  ziegenfutter: futter('Ziegenfutter', 20, 15, { kohl: 1, karotte: 2, mais: 2 }),
  raupenfutter: futter('Raupenfutter', 26, 20, { kohl: 1, himbeere: 1, erbse: 2 }),

  sahne: p('molkerei', 'Sahne', 6, 5, { milch: 1 }),
  butter: p('molkerei', 'Butter', 7, 8, { milch: 2 }),
  kaese: p('molkerei', 'Käse', 9, 20, { milch: 3 }),
  ziegenkaese: p('molkerei', 'Ziegenkäse', 20, 45, { ziegenmilch: 2 }),

  zucker: p('zuckermuehle', 'Zucker', 7, 5, { ruebe: 2 }),
  sirup: p('zuckermuehle', 'Rübensirup', 9, 15, { ruebe: 4 }),
  karamell: p('zuckermuehle', 'Karamellbonbons', 13, 30, { zucker: 2, butter: 1 }),

  maiskolben: p('grill', 'Butterkolben', 9, 8, { mais: 2, butter: 1 }),
  ruehrei: p('grill', 'Kräuterrührei', 10, 12, { ei: 3, erbse: 2 }),
  ofenkartoffel: p('grill', 'Ofenkartoffeln', 12, 22, { kartoffel: 3, sahne: 1 }, { einzahl: 'Ofenkartoffel' }),
  trueffelpfanne: p('grill', 'Trüffelpfanne', 15, 35, { trueffel: 1, ei: 2, kartoffel: 2 }),
  grillfisch: p('grill', 'Grillfische', 14, 20, { silberling: 2, karotte: 1 }, { einzahl: 'Grillfisch' }),
  spiess: p('grill', 'Gartenspieße', 21, 45, { tomate: 2, zwiebel: 1, kaese: 1 }, { einzahl: 'Gartenspieß' }),
  feuertopf: p('grill', 'Feuertopf', 24, 70, { feuerschote: 2, tomate: 2, kartoffel: 2 }),

  moehrensaft: p('saftpresse', 'Möhrensaft', 12, 10, { karotte: 4 }),
  apfelsaft: p('saftpresse', 'Apfelsaft', 12, 18, { apfel: 3 }),
  tomatensaft: p('saftpresse', 'Tomatensaft', 14, 25, { tomate: 3 }),
  sonnenoel: p('saftpresse', 'Sonnenöl', 18, 40, { sonnenblume: 3 }),
  beerensaft: p('saftpresse', 'Beerensaft', 20, 45, { blaubeere: 2, himbeere: 1 }),
  limonade: p('saftpresse', 'Zitronenlimonade', 23, 50, { zitrone: 2, zucker: 1 }),
  melonentrunk: p('saftpresse', 'Sternmelonentrunk', 31, 80, { sternmelone: 1, zitrone: 1 }),

  leinen: p('webstube', 'Leinentuch', 15, 20, { flachs: 3 }),
  garn: p('webstube', 'Wolkengarn', 15, 25, { wolle: 1 }),
  wolldecke: p('webstube', 'Wolkendecke', 18, 60, { garn: 2, leinen: 1 }),
  seidentuch: p('webstube', 'Mondseide', 27, 75, { seide: 2 }),

  erdbeermarmelade: p('marmelade', 'Erdbeermarmelade', 16, 30, { erdbeere: 3, zucker: 1 }),
  himbeermarmelade: p('marmelade', 'Himbeermarmelade', 16, 35, { himbeere: 3, zucker: 1 }),
  kirschmarmelade: p('marmelade', 'Kirschmarmelade', 17, 45, { kirsche: 3, zucker: 1 }),
  blaubeermarmelade: p('marmelade', 'Blaubeermarmelade', 20, 50, { blaubeere: 3, zucker: 1 }),

  kissen: p('naeherei', 'Kuschelkissen', 18, 45, { leinen: 1, wolle: 2 }),
  muetze: p('naeherei', 'Zipfelmützen', 19, 40, { garn: 2 }, { einzahl: 'Zipfelmütze' }),
  duftkissen: p('naeherei', 'Lavendelsäckchen', 22, 50, { leinen: 1, lavendel: 3 }),
  festkleid: p('naeherei', 'Festkleider', 29, 150, { seidentuch: 1, garn: 1, leinen: 1 }, { einzahl: 'Festkleid' }),

  honigkerze: p('kerzen', 'Honigkerzen', 20, 30, { honig: 2 }, { einzahl: 'Honigkerze' }),
  lavendelkerze: p('kerzen', 'Lavendelkerzen', 21, 45, { honig: 1, lavendel: 2 }, { einzahl: 'Lavendelkerze' }),
  mondkerze: p('kerzen', 'Mondlichtkerzen', 26, 80, { honig: 2, mondblume: 1 }, { einzahl: 'Mondlichtkerze' }),

  kuerbissuppe: p('suppe', 'Kürbissuppe', 22, 35, { kuerbis: 2, sahne: 1 }),
  krautsuppe: p('suppe', 'Krautsuppe', 22, 45, { kohl: 2, kartoffel: 2 }),
  fischsuppe: p('suppe', 'Fischsuppe', 22, 40, { moorbarsch: 1, silberling: 1, kartoffel: 1 }),
  tomatensuppe: p('suppe', 'Tomatensuppe', 23, 50, { tomate: 3, zwiebel: 1 }),
  reistopf: p('suppe', 'Silberreistopf', 28, 90, { silberreis: 3, trueffel: 1 }),

  erdbeertorte: p('konditorei', 'Erdbeertorte', 24, 60, { erdbeere: 3, sahne: 2, ei: 2 }),
  honigkuchen: p('konditorei', 'Honigkuchen', 24, 45, { honig: 1, mehl: 3, ei: 1 }),
  zitronentarte: p('konditorei', 'Zitronentarte', 25, 70, { zitrone: 2, butter: 1, mehl: 2 }),
  milchreis: p('konditorei', 'Milchreis', 28, 55, { silberreis: 2, milch: 2, zucker: 1 }),
  kirschtorte: p('konditorei', 'Kirschtorte', 34, 120, { kirsche: 3, schokolade: 1, sahne: 2 }),

  sonnentee: p('teestube', 'Sonnentee', 28, 30, { sonnenblume: 2, honig: 1 }),
  lavendeltee: p('teestube', 'Lavendeltee', 28, 40, { lavendel: 3, zitrone: 1 }),
  mondtee: p('teestube', 'Mondtee', 29, 80, { mondblume: 2, honig: 1 }),
  drachentrank: p('teestube', 'Drachentrank', 36, 150, { drachenwurz: 2, feuerschote: 1, honig: 1 }),

  erdbeereis: p('eis', 'Erdbeereis', 30, 45, { erdbeere: 2, sahne: 1, zucker: 1 }),
  nusseis: p('eis', 'Haselnusseis', 30, 60, { haselnuss: 2, sahne: 1, sirup: 1 }),
  meloneneis: p('eis', 'Sternmeloneneis', 32, 90, { sternmelone: 1, zucker: 1, ziegenmilch: 1 }),

  schokolade: p('schoko', 'Schokolade', 33, 60, { kakao: 2, zucker: 1, milch: 1 }),
  pralinen: p('schoko', 'Nusspralinen', 34, 100, { schokolade: 1, haselnuss: 3 }),
  trinkschokolade: p('schoko', 'Trinkschokolade', 35, 50, { kakao: 1, ziegenmilch: 1, sirup: 1 }),

  kupferbarren: p('schmelze', 'Kupferbarren', 15, 12, { kupfererz: 3 }),
  silberbarren: p('schmelze', 'Silberbarren', 16, 25, { silbererz: 3, kohle: 1 }),
  goldbarren: p('schmelze', 'Goldbarren', 18, 45, { golderz: 3, kohle: 2 }),

  ring: p('goldschmied', 'Kupferringe', 19, 30, { kupferbarren: 2 }, { einzahl: 'Kupferring' }),
  armreif: p('goldschmied', 'Silberreife', 20, 50, { silberbarren: 2 }, { einzahl: 'Silberreif' }),
  kette: p('goldschmied', 'Goldketten', 22, 75, { goldbarren: 1, mondstein: 1 }, { einzahl: 'Goldkette' }),
  spieluhr: p('goldschmied', 'Spieluhren', 25, 110, { silberbarren: 1, kupferbarren: 2, mondstein: 1 }, { einzahl: 'Spieluhr' }),
  diadem: p('goldschmied', 'Diademe', 27, 150, { goldbarren: 2, silberbarren: 1 }, { einzahl: 'Diadem' }),
} satisfies Record<string, ProduktInfo>;
export const PRODUKTE: Record<keyof typeof DATEN, ProduktInfo> = DATEN;
export const WERKE = {
  muehle: { name: 'Zauberbaum-Mühle' }, baeckerei: { name: 'Brioche-Bäckerei' }, futterkueche: { name: 'Futterküche' }, molkerei: { name: 'Milchkannen-Molkerei' },
  zuckermuehle: { name: 'Zuckerhut-Mühle' }, grill: { name: 'Feuerstein-Grill' }, saftpresse: { name: 'Apfelfass-Presse' }, webstube: { name: 'Spinnrad-Webstube' },
  marmelade: { name: 'Marmeladenglas-Küche' }, naeherei: { name: 'Fingerhut-Näherei' }, kerzen: { name: 'Bienenkorb-Kerzenhaus' }, suppe: { name: 'Suppenkessel-Haus' },
  konditorei: { name: 'Torten-Konditorei' }, teestube: { name: 'Teekannen-Stube' }, eis: { name: 'Eistüten-Haus' }, schoko: { name: 'Pralinen-Haus' },
  schmelze: { name: 'Schmelzofen' }, goldschmied: { name: 'Diamantkuppel-Goldschmiede' },
} satisfies Record<string, { name: string }>;
export type Werk = keyof typeof WERKE;
/** Rezepte einer Werkstatt in der Reihenfolge der Freischaltung */
export const rezepte = (w: Werk) => (Object.entries(PRODUKTE) as [keyof typeof PRODUKTE, ProduktInfo][]).filter(([, q]) => q.werk === w).sort((a, b) => a[1].ab - b[1].ab);
/** Warteschlange: so viele Plätze am Anfang, so viele höchstens, Preis des nächsten Platzes in Sternensplittern */
export const SCHLANGE = { start: 4, max: 9, kosten: (plaetze: number) => 3 + (plaetze - 4) * 3 };
/** Meistersterne: nach so vielen Waren gibt es den nächsten Stern */
export const MEISTER = { ab: [30, 120, 350], ep: [0, .1, .1, .2], schneller: [0, 0, .1, .2] };
