import { reicht } from '../../regeln/kern';
import { spiel } from '../../spiel';
import { icon, knopf, posten, zahl } from '../bausteine';
import type { Fenster } from '../fenster';
import { ui } from '../ui';
export function tafelFenster(): Fenster {
  return {
    id: 'tafel', titel: 'Auftragstafel', marke: () => spiel.stand.auftraege.map((a) => a.ab <= spiel.jetzt()),
    html() {
      const s = spiel.stand, j = spiel.jetzt();
      return `<div class="zettel">${s.auftraege.map((a) => a.ab > j ? `<div class="blatt warte"><p>Neue Bestellung in</p><b data-rest="${a.ab}"></b></div>` : `<div class="blatt">${posten(s, a.posten)}
        <div class="lohn">${zahl(a.lohn)}${icon('muenze')} <span>${a.ep}${icon('stern')}</span></div>${knopf('liefern', 'Liefern', reicht(s, a.posten), `data-nr="${a.nr}"`)}<button class="ab" data-tu="ablehnen" data-nr="${a.nr}">Andere Bestellung</button></div>`).join('')}</div>`;
    },
    klick(tu, b, von) {
      const nr = Number(b.dataset.nr);
      if (tu === 'liefern') { const e = spiel.tu({ art: 'liefern', nr }); if (e.ok) ui.lohn(e, von); }
      if (tu === 'ablehnen') spiel.tu({ art: 'ablehnen', nr });
    },
  };
}
