import { FISCHE, SEE_REGELN, epFuer, type Fisch } from '../daten';
import { zufall, type Regeln, type Uhr } from '../kontext';
import type { Stand } from '../stand';
/** guete: 0 entwischt, 1 gefangen, 2 genau im richtigen Moment */
export type AngelAktion = { art: 'auswerfen' } | { art: 'einholen'; guete: 0 | 1 | 2 } | { art: 'koederKaufen' };
export const fischeDa = (s: Stand) => (Object.keys(FISCHE) as Fisch[]).filter((f) => FISCHE[f].ab <= s.stufe);
export const angeln: Regeln<AngelAktion> = {
  auswerfen(k) {
    const s = k.s, e = s.see; if (s.stufe < SEE_REGELN.ab) return 'stufeZuNiedrig'; if (e.haken) return 'belegt'; if (e.koeder < 1) return 'leer'; if (!k.passt('silberling', 2)) return 'lagerVoll';
    if (e.koeder >= SEE_REGELN.koeder) e.ab = k.jetzt + SEE_REGELN.neu * 1000; e.koeder--;
    const l = fischeDa(s); let r = zufall(s) * l.reduce((n, f) => n + FISCHE[f].gewicht, 0); const fisch = l.find((f) => (r -= FISCHE[f].gewicht) < 0) ?? l[0], [a, b] = FISCHE[fisch].cm;
    e.haken = { fisch, cm: Math.round(a + zufall(s) ** 1.7 * (b - a)) }; k.zaehle('ausgeworfen');
  },
  einholen(k, a) {
    const e = k.s.see, h = e.haken; if (!h || ![0, 1, 2].includes(a.guete)) return 'ungueltig'; e.haken = null; if (!a.guete) return;
    const n = a.guete === 2 && zufall(k.s) < SEE_REGELN.doppelt ? 2 : 1, cm = a.guete === 2 ? Math.min(FISCHE[h.fisch].cm[1], Math.round(h.cm * SEE_REGELN.mehr)) : h.cm; if (!k.passt(h.fisch, n)) { e.haken = h; return 'lagerVoll'; }
    k.rein(h.fisch, n); k.lerne(epFuer(h.fisch)); const b = e.buch[h.fisch]; if (!b) k.zaehle('fischarten'); e.buch[h.fisch] = { n: (b?.n ?? 0) + n, cm: Math.max(b?.cm ?? 0, cm) }; k.zaehle('fische', n); k.fund('see', 'angeln');
  },
  koederKaufen(k) { const e = k.s.see; if (k.s.stufe < SEE_REGELN.ab) return 'stufeZuNiedrig'; if (e.koeder >= SEE_REGELN.koeder) return 'genug'; const nein = k.splitter(1); if (nein) return nein; e.koeder += SEE_REGELN.jeSplitter; },
};
export const koederUhr: Uhr = {
  naechste: (s) => s.stufe < SEE_REGELN.ab || s.see.koeder >= SEE_REGELN.koeder ? Infinity : s.see.ab,
  lauf(k) { const e = k.s.see; if (!e.ab) e.ab = k.jetzt; while (e.koeder < SEE_REGELN.koeder && e.ab <= k.jetzt) { e.koeder++; e.ab += SEE_REGELN.neu * 1000; } },
};
