// Kornspeicher und Lagerhaus ausbauen, fehlendes Material gegen Sternensplitter holen.
import { FUND, WAREN, eintraege, type Menge, type Speicher } from '../daten';
import type { Regeln } from '../kontext';
import { ausbauMaterial } from '../stand';
export type LagerAktion = { art: 'ausbauen'; wo: Speicher } | { art: 'materialHolen'; menge: Menge };
export const materialPreis = (m: Menge) => eintraege(m).reduce((n, [, a]) => n + a, 0) * FUND.splitter;
export const lager: Regeln<LagerAktion> = {
  ausbauen(k, a) {
    if (a.wo !== 'ernte' && a.wo !== 'lager') return 'ungueltig';
    const nein = k.raus(ausbauMaterial(k.s, a.wo)); if (nein) return nein;
    if (a.wo === 'ernte') k.s.speicherStufe++; else k.s.lagerStufe++;
    k.lerne(10); k.zaehle('ausgebaut');
  },
  materialHolen(k, a) {
    const l = eintraege(a.menge); if (!l.length || l.some(([w, n]) => WAREN[w]?.ort !== 'kiste' || !Number.isInteger(n) || n < 1)) return 'ungueltig';
    const nein = k.splitter(materialPreis(a.menge)); if (nein) return nein; for (const [w, n] of l) k.rein(w, n);
  },
};
