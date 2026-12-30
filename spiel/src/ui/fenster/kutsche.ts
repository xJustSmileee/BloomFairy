// Die alte Kutsche an der Straße: einmal flott machen, dann fährt sie nach Lindenwinkel.
import { ORT } from '../../regeln/daten';
import { spiel } from '../../spiel';
import { hinfahren } from '../../welt/reise';
import { haus, icon, knopf, zahl } from '../bausteine';
import type { Fenster } from '../fenster';
export function kutscheFenster(): Fenster {
  return {
    id: 'kutsche', titel: 'Die alte Hasenkutsche', marke: () => spiel.stand.muenzen >= ORT.kutsche,
    html: () => `<div class="gast"><span class="besuchbild">${haus('kutsche_kaputt', 210, 190)}</span><div><p class="sprech">Früher fuhr sie jeden Tag nach <b>Lindenwinkel</b>. Mit einem neuen Rad und zwei hungrigen Hasen fährt sie wieder!</p><p class="satz">Im Dorf warten Gäste auf Tee, Kuchen und Blumen von deiner Farm. Sie zahlen gut, und mit jedem Wunsch wird Lindenwinkel ein bisschen schöner.</p></div></div><div class="fuss mitte">${knopf('flott', `Flott machen ${zahl(ORT.kutsche)}${icon('muenze')}`, spiel.stand.muenzen >= ORT.kutsche)}</div>`,
    klick(tu) { if (tu === 'flott' && spiel.tu({ art: 'kutscheFlott' }).ok) hinfahren(); },
  };
}
