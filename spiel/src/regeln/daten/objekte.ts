// Alles, was auf der Farm stehen kann. b = Kantenlänge in Feldern, preis(n) = Preis, wenn schon n davon da sind.
import { BAEUME, type BaumArt } from './baeume';
import { BOTIN, MINE } from './helfer';
import { HINDERNISSE, type Hindernis } from './land';
import { dekoObjekte } from './deko';
import { HAUSTIERE, TIERE, type Haustier, type Tier } from './tiere';
import { WERKE, type Werk } from './werke';
export type Gruppe = 'feld' | 'gehege' | 'werk' | 'haus' | 'baum' | 'bienen' | 'haustier' | 'deko' | 'hindernis';
export interface ObjektInfo {
  name: string; gruppe: Gruppe; b: number; ab: number; preis: (n: number) => number; max: (stufe: number) => number;
  /** Bauzeit in Sekunden, 0 = steht sofort */ bau: number; tier?: Tier; werk?: Werk; baum?: BaumArt; haustier?: Haustier; hindernis?: Hindernis; text?: string; schoen?: number; bluete?: true; /** flach, man kann darüber laufen */ weg?: true;
}
const fest = () => 1, MIN = 60, H = 3600;
const werk = (w: Werk, ab: number, preis: number, bau: number): ObjektInfo => ({ name: WERKE[w].name, gruppe: 'werk', b: 2, ab, preis: () => preis, max: fest, bau, werk: w });
const gehege = (t: Tier, name: string, preis: number, bau: number, zweites: number): ObjektInfo =>
  ({ name, gruppe: 'gehege', b: 3, ab: TIERE[t].ab, preis: (n) => preis * (1 + 2 * n), max: (s) => 1 + Number(s >= zweites) + Number(s >= zweites + 12), bau, tier: t });
const baum = (b: BaumArt): ObjektInfo => ({ name: BAEUME[b].name, gruppe: 'baum', b: 1, ab: BAEUME[b].ab, preis: () => BAEUME[b].preis, max: (s) => Math.min(20, 4 + Math.floor((s - BAEUME[b].ab) / 2)), bau: 0, baum: b });
const haustier = (h: Haustier): ObjektInfo => ({ name: HAUSTIERE[h].name, gruppe: 'haustier', b: 1, ab: HAUSTIERE[h].ab, preis: () => HAUSTIERE[h].preis, max: fest, bau: 0, haustier: h });
const hindernis = (h: Hindernis): ObjektInfo => ({ name: HINDERNISSE[h].name, gruppe: 'hindernis', b: HINDERNISSE[h].b, ab: 1, preis: () => 0, max: () => 0, bau: 0, hindernis: h });
const DATEN = {
  feld: { name: 'Feld', gruppe: 'feld', b: 1, ab: 1, preis: (n: number) => Math.max(10, Math.min(400, (n - 4) * 8)), max: (s: number) => Math.min(90, 6 + 3 * (s - 1)), bau: 0 },
  haus: { name: 'Eichel-Lagerhaus', gruppe: 'haus', b: 2, ab: 1, preis: () => 0, max: fest, bau: 0 },
  kornspeicher: { name: 'Ährenturm-Speicher', gruppe: 'haus', b: 2, ab: 1, preis: () => 0, max: fest, bau: 0 },
  tafel: { name: 'Auftragstafel', gruppe: 'haus', b: 1, ab: 1, preis: () => 0, max: fest, bau: 0 },
  marktstand: { name: 'Marktstand', gruppe: 'haus', b: 2, ab: 7, preis: () => 400, max: fest, bau: 5 * MIN, text: 'verkauft zu deinen Preisen' },
  botenbaum: { name: 'Baumhaus der Botin', gruppe: 'haus', b: 1, ab: BOTIN.ab, preis: () => 900, max: fest, bau: 10 * MIN, text: 'besorgt Waren für dich' },
  mine: { name: 'Kristallmine', gruppe: 'haus', b: 2, ab: MINE.ab, preis: () => 3500, max: fest, bau: 45 * MIN, text: 'voller Erze und Kristalle' },
  muehle: werk('muehle', 1, 0, 0),
  futterkueche: werk('futterkueche', 1, 0, 0),
  baeckerei: werk('baeckerei', 1, 0, 0),
  gehege_huhn: gehege('huhn', 'Eierhaus-Gehege', 60, 60, 8),
  gehege_mondkuh: gehege('mondkuh', 'Mondstall', 260, 3 * MIN, 15), gehege_schwein: gehege('schwein', 'Trüffelkoben', 1400, 20 * MIN, 21), gehege_schaf: gehege('schaf', 'Wolkenweide', 2300, 45 * MIN, 24),
  gehege_ziege: gehege('ziege', 'Kräuterhang', 7000, 1.5 * H, 31), gehege_raupe: gehege('raupe', 'Seidengarten', 15000, 3 * H, 38),
  molkerei: werk('molkerei', 6, 320, 4 * MIN), zuckermuehle: werk('zuckermuehle', 7, 480, 8 * MIN), grill: werk('grill', 9, 850, 15 * MIN),
  saftpresse: werk('saftpresse', 12, 1700, 30 * MIN), webstube: werk('webstube', 15, 3000, 1 * H), marmelade: werk('marmelade', 16, 3800, 1.25 * H), naeherei: werk('naeherei', 18, 5200, 1.5 * H),
  kerzen: werk('kerzen', 20, 8500, 2 * H), suppe: werk('suppe', 22, 11500, 2.5 * H), konditorei: werk('konditorei', 24, 14500, 3 * H), teestube: werk('teestube', 28, 21000, 4 * H), schmelze: werk('schmelze', 15, 2600, 1 * H), goldschmied: werk('goldschmied', 19, 7500, 2 * H), eis: werk('eis', 30, 26000, 5 * H), schoko: werk('schoko', 33, 34000, 6 * H),
  apfelbaum: baum('apfelbaum'), himbeerbusch: baum('himbeerbusch'), kirschbaum: baum('kirschbaum'), blaubeerbusch: baum('blaubeerbusch'), zitronenbaum: baum('zitronenbaum'), haselstrauch: baum('haselstrauch'), kakaobaum: baum('kakaobaum'),
  bienenstock: { name: 'Bienenstock', gruppe: 'bienen', b: 1, ab: 17, preis: (n: number) => 1500 * (1 + n), max: (s: number) => 1 + Math.floor((s - 17) / 6), bau: 0, text: 'mag Blumen in der Nähe' },
  katze: haustier('katze'), hund: haustier('hund'), mondhase: haustier('mondhase'), fuchs: haustier('fuchs'), einhorn: haustier('einhorn'),
  wildbaum: hindernis('wildbaum'), gestruepp: hindernis('gestruepp'), felsbrocken: hindernis('felsbrocken'), tuempel: hindernis('tuempel'),
  ...dekoObjekte,
} satisfies Record<string, ObjektInfo>;
export const OBJEKTE: Record<keyof typeof DATEN, ObjektInfo> = DATEN;
export type Typ = keyof typeof OBJEKTE;
export const objekt = (t: string): ObjektInfo | undefined => Object.hasOwn(OBJEKTE, t) ? (OBJEKTE as Record<string, ObjektInfo>)[t] : undefined;
export const kantenlaengeVon = (typ: string) => objekt(typ)?.b ?? 1;

/** So steht die Farm am Anfang (Ecke mit dem kleinsten x und y) */
export const ANFANG: { typ: Typ; x: number; y: number }[] = [
  { typ: 'haus', x: 24, y: 2 }, { typ: 'kornspeicher', x: 27, y: 2 }, { typ: 'muehle', x: 25, y: 5 }, { typ: 'baeckerei', x: 27, y: 8 }, { typ: 'futterkueche', x: 34, y: 3 }, { typ: 'gehege_huhn', x: 31, y: 9 }, { typ: 'tafel', x: 30, y: 1 },
  ...Array.from({ length: 6 }, (_, i) => ({ typ: 'feld' as const, x: 30 + Math.floor(i / 3), y: 4 + i % 3 })),
];
