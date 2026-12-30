// Das Dorf: Freunde beschenken, Körbe für den Dorfbau füllen, Fundstücke sammeln, Tränke brauen.
import { FREUND, FREUNDE, FUNDORTE, FUNDSTUECK, KORB_FREUDE, PROJEKTE, TRAENKE, TRANK_AB, TRANK_VOLL, WAREN, eintraege, epFuer, herzLohn, korbLohn, projektLohn, verkaeuflich, type Fundort, type Projekt, type Trank, type Ware } from '../daten';
import type { Regeln } from '../kontext';
import { hat, herzen, type Stand } from '../stand';
import { beschenke } from './belohnungen';
export type DorfAktion = { art: 'schenken'; wer: number; ware: Ware; trotz?: true } | { art: 'herzHolen'; wer: number } | { art: 'korbFuellen'; ware: Ware; trotz?: true } | { art: 'projektFeiern' } | { art: 'reiheHolen'; reihe: Fundort } | { art: 'brauen'; trank: Trank };
/** das Projekt, an dem gerade gebaut wird, oder nichts, wenn alle fertig sind */
export const projekt = (s: Stand): Projekt | undefined => PROJEKTE[s.dorf.fertig];
export const korbVoll = (s: Stand, k: Projekt['koerbe'][number]) => eintraege(k.will).every(([w, n]) => (s.dorf.gegeben[w] ?? 0) >= n);
export const projektVoll = (s: Stand) => { const p = projekt(s); return !!p && p.ab <= s.stufe && p.koerbe.every((k) => korbVoll(s, k)); };
export const herzOffen = (s: Stand, wer: number) => herzen(s, wer) > s.freunde[wer].geholt;
export const reiheVoll = (s: Stand, r: Fundort) => FUNDORTE[r].dinge.every((d) => s.sammlung.buch[d]);
export const reiheOffen = (s: Stand, r: Fundort) => reiheVoll(s, r) && !s.sammlung.geholt[r];
/** so viele Lieblingsdinge kennt man schon */
export const kenntLieblinge = (s: Stand, wer: number) => { const n = herzen(s, wer); return n >= 3 ? 3 : n >= 1 ? 2 : 1; };
export const dorf: Regeln<DorfAktion> = {
  schenken(k, a) {
    const f = k.s.freunde[a.wer]; if (!f || !FREUNDE[a.wer] || !Object.hasOwn(WAREN, a.ware) || WAREN[a.ware].ort === 'kiste' || !verkaeuflich(a.ware)) return 'ungueltig';
    if (k.s.stufe < FREUND.ab) return 'stufeZuNiedrig'; if (f.ab > k.jetzt) return 'nichtFertig';
    const nein = k.hergeben({ [a.ware]: 1 }, a.trotz); if (nein) return nein;
    f.ab = k.jetzt + FREUND.pause * 1000; k.freundlich(a.wer, FREUNDE[a.wer].liebt.includes(a.ware) ? FREUND.liebling : FREUND.geschenk); k.lerne(5 + epFuer(a.ware)); k.zaehle('verschenkt');
  },
  herzHolen(k, a) {
    const f = k.s.freunde[a.wer]; if (!f) return 'ungueltig'; if (!herzOffen(k.s, a.wer)) return 'nichtFertig';
    beschenke(k, herzLohn(f.geholt, k.s.stufe)); f.geholt++; k.zaehle('herzen');
  },
  korbFuellen(k, a) { // legt so viel hinein, wie da ist und noch fehlt
    const p = projekt(k.s), korb = p?.koerbe.find((q) => Object.hasOwn(q.will, a.ware)); if (!p || !korb) return 'ungueltig'; if (p.ab > k.s.stufe) return 'stufeZuNiedrig';
    const g = k.s.dorf.gegeben, rest = korb.will[a.ware]! - (g[a.ware] ?? 0); if (rest <= 0) return 'belegt';
    const n = Math.min(rest, hat(k.s, a.ware)); if (!n) return { grund: 'fehlt', fehlt: { [a.ware]: rest } };
    const nein = k.hergeben({ [a.ware]: n }, a.trotz); if (nein) return nein; g[a.ware] = (g[a.ware] ?? 0) + n; k.lerne(Math.ceil(epFuer(a.ware) * n * .7));
    if (korbVoll(k.s, korb)) { beschenke(k, korbLohn(k.s.stufe)); k.freundlich(p.wer, KORB_FREUDE); k.zaehle('koerbe'); }
  },
  projektFeiern(k) {
    const p = projekt(k.s); if (!p) return 'ungueltig'; if (!projektVoll(k.s)) return 'nichtFertig';
    beschenke(k, projektLohn(k.s.stufe, p.deko)); k.s.dorf = { fertig: k.s.dorf.fertig + 1, gegeben: {} }; k.zaehle('projekte');
  },
  reiheHolen(k, a) {
    if (!Object.hasOwn(FUNDORTE, a.reihe)) return 'ungueltig'; if (!reiheOffen(k.s, a.reihe)) return 'nichtFertig';
    k.s.sammlung.geholt[a.reihe] = 1; beschenke(k, { ...FUNDSTUECK.reihe, deko: FUNDORTE[a.reihe].deko }); k.zaehle('reihen');
  },
  brauen(k, a) {
    const t = Object.hasOwn(TRAENKE, a.trank) ? TRAENKE[a.trank] : undefined; if (!t) return 'ungueltig'; if (Math.max(TRANK_AB, t.ab) > k.s.stufe) return 'stufeZuNiedrig';
    const da = k.s.traenke[a.trank] ?? 0; if (da + t.male > t.male * TRANK_VOLL) return 'genug'; if (k.s.staub < t.staub) return 'zuWenigStaub';
    k.s.staub -= t.staub; k.s.traenke[a.trank] = da + t.male; k.zaehle('gebraut');
  },
};
