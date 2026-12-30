import { WAREN, type Ware } from '../../regeln/daten';
import { reicht } from '../../regeln/kern';
import { spiel } from '../../spiel';
import { icon, knopf, posten, seiten, zahl } from '../bausteine';
import type { Fenster } from '../fenster';
import { ui } from '../ui';
export function tafelFenster(): Fenster {
  const unterwegs = () => !!spiel.stand.wagen && spiel.stand.wagen.fertig > spiel.jetzt();
  return {
    id: 'tafel', titel: 'Auftragstafel', marke: () => [spiel.stand.auftraege.map((a) => a.ab <= spiel.jetzt()), unterwegs()],
    html() {
      const s = spiel.stand, j = spiel.jetzt(), w = s.wagen, weg = unterwegs();
      const karten = [...s.auftraege].sort((a, b) => Number(b.ab <= j && reicht(s, b.posten)) - Number(a.ab <= j && reicht(s, a.posten))).map((a) => a.ab > j ? `<div class="blatt warte"><p>Neue Bestellung in</p><b data-rest="${a.ab}"></b></div>` : `<div class="blatt">${posten(s, a.posten, true)}
        <div class="lohn">${zahl(a.lohn)}${icon('muenze')} <span>${a.ep}${icon('stern')}</span>${a.splitter ? `<em>+${a.splitter}${icon('splitter')}</em>` : ''}${Object.keys(a.extra ?? {}).map((e) => `<em title="${WAREN[e as Ware].name}">+1${icon(e)}</em>`).join('')}</div>${knopf('liefern', ui.fragt({ art: 'liefern', nr: a.nr }) ? 'Trotzdem liefern' : 'Liefern', reicht(s, a.posten) && !weg, `data-nr="${a.nr}"`)}<button class="ab" data-tu="ablehnen" data-nr="${a.nr}">Andere Bestellung</button></div>`);
      return `${seiten('tafel', karten, 3, 'zettel')}<div class="fuss karren">${icon('schnecke')}${weg ? `<p class="satz">Der Schneckenkarren ist unterwegs. Zurück in <b data-rest="${w!.fertig}"></b></p><span class="balken" data-ab="${w!.ab}" data-bis="${w!.fertig}"><i></i></span>` : w ? `<p class="satz">Der Schneckenkarren ist zurück!</p>${knopf('leeren', `Lohn abholen<span>${zahl(w.lohn)}${icon('muenze')}</span>`)}` : '<p class="satz">Der Schneckenkarren steht bereit.</p>'}</div>`;
    },
    klick(tu, b, von) {
      const nr = Number(b.dataset.nr);
      if (tu === 'liefern') { if (unterwegs()) { ui.melden('Warte, bis der Schneckenkarren zurück ist.'); return; } const e = ui.hergeben({ art: 'liefern', nr }); if (e.ok) { if (e.muenzen > 0) ui.lohn(e, von); ui.melden('Der Schneckenkarren ist losgefahren!'); } }
      if (tu === 'leeren') { const e = spiel.tu({ art: 'karrenLeeren' }); if (e.ok) ui.lohn(e, von); }
      if (tu === 'ablehnen') spiel.tu({ art: 'ablehnen', nr });
    },
  };
}
