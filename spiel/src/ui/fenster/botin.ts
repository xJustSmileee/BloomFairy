import { BOTIN, WAREN, type Ware } from '../../regeln/daten';
import { hat } from '../../regeln/kern';
import { besorgbar, botinMenge, botinPreis } from '../../regeln/teile/helfer';
import { spiel } from '../../spiel';
import { dauer, haus, icon, knopf, seiten, zahl } from '../bausteine';
import type { Fenster } from '../fenster';
import { ui } from '../ui';
export function botinFenster(): Fenster {
  let ware: Ware | null = null;
  return {
    id: 'botin', titel: 'Botin Fenja',
    html() {
      const s = spiel.stand;
      if (!ware) return `<p class="satz mittig oben">„Was soll ich dir besorgen? Ich kenne jeden Hof im Tal!“</p>${seiten('botin', besorgbar(s).map((w) => `<button class="fach" data-tu="ware" data-w="${w}">${icon(w)}<b>${hat(s, w)}</b><small>${WAREN[w].name}</small></button>`), 14, 'regal')}`;
      const w = ware; return `<div class="gast">${haus('botin', 110, 180)}<div><p class="sprech">Ich hole dir <b>${WAREN[w].name}</b>. Wie viel darf es sein?</p><div class="drei">${BOTIN.groessen.map((_, i) => `<div class="weg-karte"><div class="ware">${icon(w, 'gross')}<em>×${botinMenge(w, i)}</em></div><small>${dauer(BOTIN.weg[i] * 1000)}</small>${knopf('los', zahl(botinPreis(w, i)) + icon('muenze'), s.muenzen >= botinPreis(w, i), `data-i="${i}"`)}</div>`).join('')}</div></div></div><div class="fuss mitte"><button class="knopf ruhig" data-tu="zurueck">Zurück</button></div>`;
    },
    klick(tu, b) {
      if (tu === 'ware') ware = b.dataset.w as Ware; if (tu === 'zurueck') ware = null;
      if (tu === 'los' && ware && spiel.tu({ art: 'botinSchicken', ware, groesse: Number(b.dataset.i) }).ok) { ui.schliessen(); ui.melden('Botin Fenja ist unterwegs. Bis gleich!'); return; }
      ui.neu();
    },
  };
}
