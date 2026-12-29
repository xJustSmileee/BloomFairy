import { tierBild } from '../../welt/grafik';
import { TIERE, WAREN, objekt, type Ware } from '../../regeln/daten';
import { dingVon, gehegePlatz, hat, tierArt } from '../../regeln/kern';
import { tierPreis } from '../../regeln/teile/tiere';
import { spiel } from '../../spiel';
import { haus, icon, knopf, zahl } from '../bausteine';
import type { Fenster } from '../fenster';
export function gehegeFenster(nr: number): Fenster {
  const ding = () => dingVon(spiel.stand, nr)!, art = tierArt(ding())!, t = TIERE[art];
  return {
    id: 'gehegefenster', titel: objekt(ding().typ)!.name, marke: () => ding()?.tiere?.map((x) => !!x && x.fertig <= spiel.jetzt()),
    html() {
      const s = spiel.stand, d = ding(), j = spiel.jetzt(), n = gehegePlatz(s, art), p = tierPreis(s, art), l = d.tiere!;
      return `<div class="stall">${Array.from({ length: 6 }, (_, i) => { const x = l[i]; return i < l.length ? `<div class="box">${haus(tierBild(art, i), 72, 84)}${x ? (x.fertig <= j ? `<small class="ok">${icon('' + t.gibt)} fertig</small>` : `<small data-rest="${x.fertig}"></small><span class="balken" data-ab="${x.ab}" data-bis="${x.fertig}"><i></i></span>`) : '<small>hat Hunger</small>'}</div>` : i < n ? `<div class="box frei"><small>freier Platz</small></div>` : `<div class="box zu"><small>ab Level ${t.ab + (i - 2) * 6}</small></div>`; }).join('')}</div>
        <div class="fuss"><p class="satz">${t.mehrzahl} fressen ${WAREN[t.futter as Ware].name} (${hat(s, t.futter as Ware)} da) und geben ${WAREN[t.gibt as Ware].name}.</p>${l.length < n ? knopf('tier', `${t.name} kaufen<span>${zahl(p)}${icon('muenze')}</span>`, s.muenzen >= p) : ''}</div>`;
    },
    klick(tu) { if (tu === 'tier') spiel.tu({ art: 'tierKaufen', ding: nr }); },
  };
}
