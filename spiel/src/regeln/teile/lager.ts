// Lager ausbauen.
import { LAGER } from '../daten';
import type { Regeln } from '../kontext';
export type LagerAktion = { art: 'lagerAusbauen' };
export const lager: Regeln<LagerAktion> = {
  lagerAusbauen(k) { const nein = k.zahle(LAGER.kosten(k.s.lagerStufe)); if (nein) return nein; k.s.lagerStufe++; },
};
