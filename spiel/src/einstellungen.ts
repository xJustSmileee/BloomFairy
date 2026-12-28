// Was der Spieler einstellt. Gehört zum Gerät, nicht zum Spielstand.
import { ort } from './spiel';
export interface Wahl { /** 0 aus, 1 leise, 2 normal */ ton: number; musik: number; /** 1 = Tag und Nacht wechseln */ nacht: number; wetter: number }
const START: Wahl = { ton: 2, musik: 1, nacht: 1, wetter: 1 };
function laden(): Wahl { try { const q = JSON.parse(localStorage.getItem(ort + '.wahl') ?? '{}') as Partial<Wahl>, w = { ...START }; for (const k of Object.keys(START) as (keyof Wahl)[]) if (typeof q[k] === 'number' && [0, 1, 2].includes(q[k]!)) w[k] = q[k]!; return w; } catch { return { ...START }; } }
export const wahl = laden();
const hoerer: (() => void)[] = [];
export const beiWahl = (f: () => void) => { hoerer.push(f); };
export function stelle(k: keyof Wahl, n: number) { wahl[k] = n; try { localStorage.setItem(ort + '.wahl', JSON.stringify(wahl)); } catch { /* egal */ } for (const f of hoerer) f(); }
