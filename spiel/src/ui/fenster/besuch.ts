import { BESUCHER, SPRUECHE, WAREN } from '../../regeln/daten';
import { hat } from '../../regeln/kern';
import { spiel } from '../../spiel';
import { haus, icon, knopf, menge, schutzHerz, zahl } from '../bausteine';
import type { Fenster } from '../fenster';
import { herzReihe } from './dorf';
import { ui } from '../ui';
export function besuchFenster(nr: number): Fenster {
  const gast = () => spiel.stand.besuch.gaeste.find((g) => g.nr === nr), name = BESUCHER[gast()?.wer ?? 0];
  return {
    id: 'besuch', titel: name,
    html() {
      const g = gast(); if (!g) return ''; const da = hat(spiel.stand, g.ware);
      return `<div class="gast"><span class="besuchbild">${haus(`besucher_${g.wer + 1}`, 130, 170)}${herzReihe(spiel.stand, g.wer)}</span><div><p class="sprech">${SPRUECHE[g.spruch].replace('{w}', `<b>${menge(g.ware, g.menge)}</b>`)}</p><div class="tausch"><div class="posten"><div class="${da >= g.menge ? 'ok' : ''}">${icon(g.ware)}<b>${da}/${g.menge}</b>${schutzHerz(spiel.stand, g.ware)}</div></div><i></i><div class="lohn">${zahl(g.preis)}${icon('muenze')}</div></div>${da < g.menge ? `<small>Dir fehlt noch: ${WAREN[g.ware].name}. ${name} wartet gern.</small>` : ''}</div></div>
        <div class="fuss mitte"><button class="knopf ruhig" data-tu="nein">Heute nicht</button>${knopf('ja', ui.fragt({ art: 'besuchAnnehmen', nr }) ? 'Trotzdem verkaufen' : 'Verkaufen', da >= g.menge)}</div>`;
    },
    klick(tu, _b, von) {
      if (tu === 'ja') { const e = ui.hergeben({ art: 'besuchAnnehmen', nr }); if (e.ok) { ui.lohn(e, von); ui.schliessen(); ui.melden(`${name} freut sich und winkt dir zu.`); } }
      if (tu === 'nein' && spiel.tu({ art: 'besuchAblehnen', nr }).ok) { ui.schliessen(); ui.melden(`„Macht nichts, bis bald!“, sagt ${name}.`); }
    },
  };
}
