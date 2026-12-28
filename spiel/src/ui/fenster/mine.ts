import { FUND, MINE, WAREN, type Ware } from '../../regeln/daten';
import { dingVon, hat } from '../../regeln/kern';
import { spiel } from '../../spiel';
import { haus, icon, knopf, zahl } from '../bausteine';
import type { Fenster } from '../fenster';
import { ui } from '../ui';
export function mineFenster(nr: number): Fenster {
  const ruht = () => { const r = dingVon(spiel.stand, nr)?.ruhe; return !!r && r.fertig > spiel.jetzt(); };
  return {
    id: 'mine', titel: 'Kristallmine', marke: ruht,
    html() {
      const s = spiel.stand, n = hat(s, 'spitzhacke'), r = ruht(), d = dingVon(s, nr);
      return `<div class="minenraum">${haus('mine', 190, 170)}<div class="erze">${MINE.funde.map((f) => f.ab > s.stufe ? `<div class="erz zu">${icon(f.ware)}<small>ab Level ${f.ab}</small></div>` : `<div class="erz">${icon(f.ware)}<b>${hat(s, f.ware as Ware)}</b><small>${WAREN[f.ware as Ware].name}</small></div>`).join('')}</div></div>
        <div class="fuss zwei"><div><p class="satz">Mit den Händen: ${MINE.hand.join(' bis ')} Funde${r ? `<br>Kurze Pause: <b data-rest="${d!.ruhe!.fertig}"></b>` : '<br>Danach brauchst du eine Pause.'}</p>${knopf('hand', 'Graben', !r)}</div>
        <div><p class="satz">Mit Spitzhacke: ${MINE.hacke.join(' bis ')} Funde<br>Du hast ${zahl(n)}.</p>${n ? knopf('hacke', icon('spitzhacke') + 'Graben') : knopf('kaufen', `Holen ${FUND.splitter}${icon('splitter')}`, s.splitter >= FUND.splitter)}</div></div>`;
    },
    klick(tu, _b, von) {
      if (tu === 'kaufen') spiel.tu({ art: 'materialHolen', menge: { spitzhacke: 1 } });
      if (tu === 'hand' || tu === 'hacke') { const e = spiel.tu({ art: 'graben', ding: nr, ...(tu === 'hacke' && { hacke: true }) }); if (e.ok) ui.insLager(e, von); }
    },
  };
}
