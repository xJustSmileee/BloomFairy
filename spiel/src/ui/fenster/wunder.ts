// Das Wunderbuch: links die Bilder aller kleinen Wunder, rechts die aufgeschlagene Seite.
import { WUNDER, WUNDER_LISTE, type Wunder, type WunderId } from '../../regeln/daten';
import { erlebt, lage } from '../../regeln/teile/wunder';
import { wahl } from '../../einstellungen';
import { spiel } from '../../spiel';
import { datei } from '../../welt/grafik';
import { ganz, knopf } from '../bausteine';
import type { Fenster } from '../fenster';
import { ui } from '../ui';
let aktiv: WunderId = WUNDER_LISTE[0];
const bild = (id: WunderId, da: boolean) => `<img class="wunderbild ${da ? '' : 'umriss'}" src="${datei('wunder_' + id)}" alt="" draggable="false">`;
const tag = (ab: number) => new Date(ab).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
function seite(id: WunderId) {
  const s = spiel.stand, w: Wunder = WUNDER[id], da = s.wunder[id], l = lage(s, id, spiel.jetzt()), z = ui.farm.zauber, nacht = w.wann === 'nacht'; let satz = '', tut = '';
  if (l.bereit && z.geht(id)) { satz = da ? '' : 'Alles ist bereit. Schau schnell auf deine Farm!'; tut = knopf('sehen', da ? 'Noch einmal ansehen' : 'Hinsehen'); }
  else if (l.bereit) { // es fehlt nur noch die Tageszeit
    satz = nacht ? (da ? 'Zeigt sich wieder, wenn es dunkel ist.' : 'Alles ist bereit. Warte auf die Nacht, oder ruf sie herbei.') : (da ? 'Zeigt sich wieder, wenn es hell ist.' : 'Alles ist bereit. Warte auf den Morgen, oder ruf ihn herbei.');
    if (nacht && !wahl.nacht) satz = 'Bei dir ist immer Tag. Stell unter „Farm“ bei „Tag und Nacht“ den Wechsel ein.'; else tut = knopf('zeit', nacht ? 'Abend werden lassen' : 'Morgen werden lassen');
  } else satz = l.hinweis;
  return `<div class="wunderseite">${bild(id, !!da)}<div><h3>${da ? w.name : 'Noch ein Geheimnis'}</h3>${da ? `<em>${tag(da.ab)}</em><p>${w.text}</p>` : ''}${satz ? `<p class="${da ? 'leise' : 'raetsel'}">${satz}</p>` : ''}${!da && w.ab > s.stufe ? `<p class="leise">Möglich ab Level ${w.ab}</p>` : ''}${tut}</div></div>`;
}
export function wunderFenster(zu?: WunderId | null): Fenster {
  const s0 = spiel.stand; aktiv = zu ?? (s0.wunder[aktiv] ? WUNDER_LISTE.find((id) => !s0.wunder[id]) ?? aktiv : aktiv);
  return {
    id: 'wunder', titel: 'Das Wunderbuch', marke: () => [Object.keys(spiel.stand.wunder).length, WUNDER_LISTE.map((id) => [lage(spiel.stand, id, spiel.jetzt()).hinweis, ui.farm.zauber.geht(id)])],
    html() {
      const s = spiel.stand;
      return `<div class="buch"><div class="marken">${WUNDER_LISTE.map((id) => `<button data-tu="blaettern" data-k="${id}" class="${id === aktiv ? 'an' : ''} ${s.wunder[id] ? '' : 'fremd'}">${bild(id, !!s.wunder[id])}<small>${s.wunder[id] ? `<b>${ganz(WUNDER[id].name)}</b>` : '???'}</small></button>`).join('')}</div>${seite(aktiv)}</div>
        <p class="satz mittig unten">${erlebt(s)} von ${WUNDER_LISTE.length} Wundern erlebt. Sie kommen immer wieder, du kannst nichts verpassen.</p>`;
    },
    klick(tu, b) {
      if (tu === 'blaettern') { aktiv = b.dataset.k as WunderId; ui.neu(); }
      if (tu === 'sehen') { ui.schliessen(); ui.farm.zauber.zeige(aktiv); }
      if (tu === 'zeit') { ui.schliessen(); const n = (WUNDER[aktiv] as Wunder).wann; ui.farm.leben.zurZeit(n); ui.melden(n === 'nacht' ? 'Langsam wird es Abend …' : 'Langsam wird es hell …'); }
    },
  };
}
