import { LAGER, WAREN, type Ware } from '../../regeln/daten';
import { belegt, hat, platz } from '../../regeln/kern';
import { spiel } from '../../spiel';
import { icon, knopf, seiten, zahl } from '../bausteine';
import type { Fenster } from '../fenster';
import { ui } from '../ui';
export function lagerFenster(): Fenster {
  return {
    id: 'lager', titel: 'Lagerhaus',
    html() {
      const s = spiel.stand, k = LAGER.kosten(s.lagerStufe), da = (Object.keys(WAREN) as Ware[]).filter((w) => WAREN[w].ort !== 'kiste' && hat(s, w)).sort((a, b) => hat(s, b) - hat(s, a));
      return (da.length ? seiten('lager', da.map((w) => `<div class="fach">${icon(w)}<b>${hat(s, w)}</b><small>${WAREN[w].name}</small></div>`), 14, 'regal') : '<p class="leer">Noch ist alles leer. Ernte etwas von deinen Feldern!</p>')
        + `<div class="fuss"><div class="fuell"><b>${belegt(s)} von ${platz(s)} Plätzen belegt</b><span class="balken"><i style="width:${Math.min(100, belegt(s) / platz(s) * 100)}%"></i></span></div>${knopf('ausbau', `+${LAGER.jeStufe} Plätze<span>${zahl(k)}${icon('muenze')}</span>`, s.muenzen >= k)}</div>`;
    },
    klick(tu) { if (tu === 'ausbau' && spiel.tu({ art: 'lagerAusbauen' }).ok) ui.melden('Dein Lager ist jetzt größer!'); },
  };
}
