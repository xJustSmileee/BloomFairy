import { fehlend, reicht } from '../../regeln/kern';
import { landKosten } from '../../regeln/teile/land';
import { materialPreis } from '../../regeln/teile/lager';
import { spiel } from '../../spiel';
import { icon, knopf, posten, zahl } from '../bausteine';
import type { Fenster } from '../fenster';
import { ui } from '../ui';
export function landFenster(p: string): Fenster {
  return {
    id: 'land', titel: 'Neues Land',
    html() {
      const s = spiel.stand, c = landKosten(s), da = reicht(s, c.material), holen = materialPreis(fehlend(s, c.material)), zu = c.ab > s.stufe;
      return `<div class="landkauf">${icon('landkarte', 'riesig')}<div><p>Ein Stück Wildnis, 6 mal 6 Felder groß. Bäume, Felsen und Tümpel räumst du danach mit Werkzeug weg.</p>${posten(s, c.material)}</div></div>
        <div class="fuss">${zu ? `<p class="satz">Dieses Land gibt es ab Level ${c.ab}.</p>` : da ? '<p class="satz"></p>' : knopf('holen', `Fehlendes holen<span>${holen}${icon('splitter')}</span>`, s.splitter >= holen)}${knopf('kaufen', `Kaufen<span>${zahl(c.muenzen)}${icon('muenze')}</span>`, !zu && da && s.muenzen >= c.muenzen)}</div>`;
    },
    klick(tu) {
      const c = landKosten(spiel.stand);
      if (tu === 'holen') spiel.tu({ art: 'materialHolen', menge: fehlend(spiel.stand, c.material) });
      if (tu === 'kaufen' && spiel.tu({ art: 'landKaufen', p }).ok) { ui.schliessen(); ui.farm.neuesLand(p); ui.melden('Das Land gehört jetzt dir!'); }
    },
  };
}
