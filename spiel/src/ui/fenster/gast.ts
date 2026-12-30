// Ein Gast im Dorf: was er sagt, was er sich wünscht und seine Geschichte.
import { GAST_NAMEN, LAEDEN, STAMMGAESTE, STAMMGAST_AB, WAREN } from '../../regeln/daten';
import { hat, type Wunsch } from '../../regeln/kern';
import { gastSatz, willErzaehlen } from '../../regeln/teile/ort';
import { klang } from '../../klang';
import { spiel } from '../../spiel';
import { haus, icon, knopf, schutzHerz, zahl } from '../bausteine';
import type { Fenster, Punkt } from '../fenster';
import { herzReihe } from './dorf';
import { ui } from '../ui';
export const istWer = (wer: number) => STAMMGAESTE[wer - STAMMGAST_AB]?.ist ?? '';
/** einem Gast geben, was er sich wünscht. Klappt es, fliegen die Münzen. */
export function geben(nr: number, i: number, von: Punkt): boolean {
  const e = ui.hergeben({ art: 'gastGeben', nr, i }); if (!e.ok) return false; ui.lohn(e, von); klang.spiele('muenze'); return true;
}
export function gastFenster(nr: number): Fenster {
  const gast = () => spiel.stand.ort.gaeste.find((g) => g.nr === nr), wer = gast()?.wer ?? 0, name = GAST_NAMEN[wer]; let erzaehlt = '';
  const wunsch = (w: Wunsch, i: number) => { const s = spiel.stand, da = hat(s, w.ware); return `<div class="wunsch ${w.bis ? 'fertig' : ''}">${icon(w.ware, 'gross')}<div><b>${WAREN[w.ware].name}</b><small>${w.bis ? 'schon serviert' : `aus: ${LAEDEN[w.laden].name}`}</small></div>${w.bis ? icon('haken') : `<span class="da ${da >= w.menge ? 'ok' : ''}">${da}/${w.menge}${schutzHerz(s, w.ware)}</span>${knopf('geben', ui.fragt({ art: 'gastGeben', nr, i }) ? 'Trotzdem' : `${zahl(w.preis)}${icon('muenze')}`, da >= w.menge, `data-i="${i}" aria-label="${WAREN[w.ware].name} geben"`)}`}</div>`; };
  return {
    id: 'gast', titel: name, marke: () => gast()?.wunsch.map((w) => [!!w.bis, hat(spiel.stand, w.ware)]),
    html() {
      const g = gast(); if (!g) return `<p class="leer">${name} ist schon wieder unterwegs.</p>`; const neu = !erzaehlt && willErzaehlen(spiel.stand, wer);
      return `<div class="gast"><span class="besuchbild">${haus(`besucher_${wer + 1}`, 120, 160)}${wer < STAMMGAST_AB ? herzReihe(spiel.stand, wer) : `<small>${istWer(wer)}</small>`}</span><div><p class="sprech">${erzaehlt || gastSatz(g)}</p>${neu ? `<div class="fuss mitte erzaehl">${knopf('hoeren', 'Zuhören')}</div>` : ''}${g.wunsch.map(wunsch).join('')}</div></div>
        ${g.wunsch.some((w) => w.bis) ? '' : `<div class="fuss mitte"><button class="knopf ruhig" data-tu="heim">Gute Heimreise</button><small>${name} wartet gern, so lange du magst.</small></div>`}`;
    },
    klick(tu, b, von) {
      if (tu === 'geben' && geben(nr, Number(b.dataset.i), von)) { if (!gast()?.wunsch.some((w) => !w.bis)) { ui.schliessen(); ui.melden(`${name} freut sich und setzt sich zu ${LAEDEN[gast()!.wunsch.at(-1)!.laden].wer === 2 ? 'Oma Wilma' : 'Lisbet'}.`); } }
      if (tu === 'hoeren') { const e = spiel.tu({ art: 'erzaehlen', wer }); if (e.ok) { erzaehlt = `„${STAMMGAESTE[wer - STAMMGAST_AB].geschichte[e.stand.ort.gehoert[wer] - 1]}“`; ui.gewinn(e, von); ui.neu(); } }
      if (tu === 'heim' && spiel.tu({ art: 'heimreise', nr }).ok) { ui.schliessen(); ui.melden(`„Macht nichts, bis bald!“, sagt ${name}.`); }
    },
  };
}
