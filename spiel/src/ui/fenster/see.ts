// Angeln: Köder auswerfen, auf den Biss warten, im grünen Bereich ziehen. Welcher Fisch beißt, entscheiden die Regeln.
import { FISCHE, SEE_REGELN, WAREN, type Fisch } from '../../regeln/daten';
import { klang } from '../../klang';
import { spiel } from '../../spiel';
import { haus, icon, knopf, reiter, seiten, zahl } from '../bausteine';
import type { Fenster } from '../fenster';
import { ui } from '../ui';
/** Mitte und halbe Breite des grünen Bereichs, in Hundertstel. Seltene Fische sind flinker. */
const flink = (f: Fisch) => { const w = FISCHE[f].wert; return { breit: Math.max(9, 19 - w / 45), genau: 4, tempo: 1.15 + w / 420 }; };
export function seeFenster(): Fenster {
  let aktiv = 'angeln', phase: 'ruhe' | 'warten' | 'biss' | 'fang' = spiel.stand.see.haken ? 'warten' : 'ruhe', uhr = 0, start = 0, mitte = 50, lauf = 0, text = '', fang: { fisch: Fisch; cm: number; n: number; neu: boolean; rekord: boolean } | null = null;
  const ort = (t: number) => 50 + 48 * Math.sin((t - start) / 1000 * flink(spiel.stand.see.haken?.fisch ?? 'silberling').tempo * 2.2 - 1.57);
  const warte = () => { clearTimeout(uhr); phase = 'warten'; uhr = window.setTimeout(() => { phase = 'biss'; start = performance.now(); mitte = 26 + Math.random() * 48; klang.spiele('wasser'); ui.neu(); }, 1400 + Math.random() * 2600); };
  const bild = () => { cancelAnimationFrame(lauf); const m = document.querySelector<HTMLElement>('#fenster .marke'); if (phase !== 'biss' || !m) return; m.style.left = `${ort(performance.now())}%`; lauf = requestAnimationFrame(bild); };
  const ziehen = (von: { x: number; y: number }) => {
    const h = spiel.stand.see.haken; if (phase !== 'biss' || !h) return; const weg = Math.abs(ort(performance.now()) - mitte), f = flink(h.fisch), guete = weg <= f.genau ? 2 : weg <= f.breit ? 1 : 0, alt = spiel.stand.see.buch[h.fisch];
    const e = spiel.tu({ art: 'einholen', guete }); if (!e.ok) return; if (!guete) { phase = 'ruhe'; text = 'Knapp vorbei, er ist entwischt. Gleich noch einmal!'; return; }
    const b = e.stand.see.buch[h.fisch]!; fang = { fisch: h.fisch, cm: guete === 2 ? Math.min(FISCHE[h.fisch].cm[1], Math.round(h.cm * SEE_REGELN.mehr)) : h.cm, n: e.plus[h.fisch] ?? 1, neu: !alt, rekord: !!alt && b.cm > alt.cm }; phase = 'fang'; text = guete === 2 ? 'Genau im richtigen Moment!' : 'Gut gemacht!'; ui.insLager(e, von);
  };
  if (phase === 'warten') warte();
  return {
    id: 'see', titel: 'Angelsee', marke: () => [spiel.stand.see.koeder, phase],
    zu() { clearTimeout(uhr); cancelAnimationFrame(lauf); },
    html() {
      const s = spiel.stand, e = s.see, kopf = reiter([['angeln', 'Angeln'], ['buch', 'Fischbuch']], aktiv);
      if (aktiv === 'buch') return kopf + seiten('fischbuch', (Object.keys(FISCHE) as Fisch[]).map((f) => { const b = e.buch[f], i = FISCHE[f]; return `<div class="fischkarte ${b ? '' : 'fremd'}">${icon(f, 'gross')}<b>${b ? WAREN[f].einzahl ?? i.name : 'Unbekannt'}</b><small>${b ? `${zahl(b.n)} gefangen<br>größter: ${b.cm} cm` : i.ab > s.stufe ? `ab Level ${i.ab}` : 'wartet im See'}</small></div>`; }), 8, 'vier');
      const f = e.haken && flink(e.haken.fisch), koeder = `<div class="koeder">${icon('koeder')}<b>${e.koeder}</b><small>${e.koeder < SEE_REGELN.koeder ? `neuer in <span data-rest="${e.ab}"></span>` : 'Dose ist voll'}</small></div>`;
      const mitteText = phase === 'warten' ? '<p class="ansage">Pssst … gleich beißt einer.</p>' : phase === 'biss' && f ? `<p class="ansage wach">Es hat gebissen! Zieh im grünen Bereich.</p><div class="bahn"><i class="gut" style="left:${mitte - f.breit}%;width:${f.breit * 2}%"></i><i class="genau" style="left:${mitte - f.genau}%;width:${f.genau * 2}%"></i><i class="marke"></i></div>`
        : phase === 'fang' && fang ? `<div class="fangkarte">${icon(fang.fisch, 'riesig')}<div><small>${text}</small><h3>${WAREN[fang.fisch].einzahl ?? WAREN[fang.fisch].name}${fang.n > 1 ? ` ×${fang.n}` : ''}</h3><b>${fang.cm} cm</b>${fang.neu ? '<em>Neu im Fischbuch!</em>' : fang.rekord ? '<em>Neuer Rekord!</em>' : ''}</div></div>` : `<p class="ansage">${text || '„Petri Heil! Wirf den Köder aus und hab ein wenig Geduld.“'}</p>`;
      return kopf + `<div class="teich ${phase}">${haus('fischer', 90, 130)}<div class="wasser"><i class="ring"></i><i class="pose"></i>${mitteText}</div></div><div class="fuss">${koeder}<span class="fuell"></span>${phase === 'biss' ? knopf('ziehen', 'Ziehen!', true, 'id="ziehen"') : phase === 'warten' ? knopf('', 'Warten …', false) : e.koeder ? knopf('auswerfen', phase === 'fang' ? 'Noch einmal' : 'Auswerfen') : knopf('kaufen', `${SEE_REGELN.jeSplitter} Köder für 1${icon('splitter')}`, s.splitter > 0)}</div>`;
    },
    gezeichnet(e) { bild(); const z = e.querySelector<HTMLElement>('#ziehen'); if (z) z.onpointerdown = (q) => { q.preventDefault(); const r = z.getBoundingClientRect(); ziehen({ x: r.left + r.width / 2, y: r.top }); ui.neu(); }; }, // sofort beim Berühren, nicht erst beim Loslassen
    klick(tu, b) {
      if (tu === 'reiter') aktiv = b.dataset.k!; if (tu === 'kaufen') spiel.tu({ art: 'koederKaufen' });
      if (tu === 'auswerfen') { text = ''; fang = null; if (spiel.tu({ art: 'auswerfen' }).ok) { klang.spiele('wasser'); warte(); } }
      ui.neu();
    },
  };
}
