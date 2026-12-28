// Alles, was auf der Farm stehen kann. b = Kantenlänge in Feldern, preis(n) = Preis, wenn schon n davon da sind.
import { TIERE, type Tier } from './tiere';
import { WERKE, type Werk } from './werke';
export type Gruppe = 'feld' | 'gehege' | 'werk' | 'haus' | 'deko';
export interface ObjektInfo {
  name: string; gruppe: Gruppe; b: number; ab: number; preis: (n: number) => number; max: (stufe: number) => number;
  /** Bauzeit in Sekunden, 0 = steht sofort */ bau: number; tier?: Tier; werk?: Werk; text?: string;
}
const fest = () => 1;
const werk = (w: Werk, ab: number, preis: number, bau: number): ObjektInfo => ({ name: WERKE[w].name, gruppe: 'werk', b: 2, ab, preis: () => preis, max: fest, bau, werk: w });
const gehege = (t: Tier, name: string, preis: number, bau: number, zweites: number): ObjektInfo =>
  ({ name, gruppe: 'gehege', b: 3, ab: TIERE[t].ab, preis: (n) => preis * (1 + 2 * n), max: (s) => 1 + Number(s >= zweites) + Number(s >= zweites + 12), bau, tier: t });
const DATEN = {
  feld: { name: 'Feld', gruppe: 'feld', b: 1, ab: 1, preis: (n: number) => Math.max(10, Math.min(400, (n - 4) * 8)), max: (s: number) => Math.min(90, 6 + 3 * (s - 1)), bau: 0 },
  haus: { name: 'Eichel-Lagerhaus', gruppe: 'haus', b: 2, ab: 1, preis: () => 0, max: fest, bau: 0 },
  tafel: { name: 'Auftragstafel', gruppe: 'haus', b: 1, ab: 1, preis: () => 0, max: fest, bau: 0 },
  muehle: werk('muehle', 1, 0, 0),
  baeckerei: werk('baeckerei', 1, 0, 0),
  gehege_huhn: gehege('huhn', 'Eierhaus-Gehege', 60, 60, 8),
} satisfies Record<string, ObjektInfo>;
export const OBJEKTE: Record<keyof typeof DATEN, ObjektInfo> = DATEN;
export type Typ = keyof typeof OBJEKTE;
export const objekt = (t: string) => (OBJEKTE as Record<string, ObjektInfo>)[t] as ObjektInfo | undefined;
export const kantenlaengeVon = (typ: string) => objekt(typ)?.b ?? 1;

/** Das ganze Land: 36 x 36 Felder in Parzellen von 6 x 6. x läuft nach rechts unten, y nach rechts oben. */
export const LAND = { groesse: 36, parzelle: 6, start: ['4,0', '5,0', '4,1', '5,1'] };
/** So steht die Farm am Anfang (Ecke mit dem kleinsten x und y) */
export const ANFANG: { typ: Typ; x: number; y: number }[] = [
  { typ: 'haus', x: 24, y: 2 }, { typ: 'muehle', x: 25, y: 5 }, { typ: 'baeckerei', x: 27, y: 8 }, { typ: 'gehege_huhn', x: 31, y: 9 }, { typ: 'tafel', x: 30, y: 1 },
  ...Array.from({ length: 6 }, (_, i) => ({ typ: 'feld' as const, x: 30 + Math.floor(i / 3), y: 4 + i % 3 })),
];
