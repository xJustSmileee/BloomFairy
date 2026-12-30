import { haus, knopf } from '../bausteine';
import type { Fenster } from '../fenster';
import { ui } from '../ui';
/** Der allererste Augenblick: Marlene stellt sich groß in der Mitte vor, damit niemand ohne Begrüßung auf der Wiese steht. */
export function grussFenster(): Fenster {
  return {
    id: 'gruss', titel: 'Willkommen!',
    html: () => `<div class="gruss">${haus('marlene', 150, 218)}<div><p class="gross">Schön, dass du da bist!<br>Ich bin Marlene.</p><p>Diese kleine Farm gehört jetzt dir. Ich zeige dir Schritt für Schritt, was du tun kannst.</p><p><b>Folge einfach der Hand!</b></p>${knopf('los', 'Los geht’s!')}</div></div>`,
    klick(tu) { if (tu === 'los') ui.schliessen(); },
  };
}
