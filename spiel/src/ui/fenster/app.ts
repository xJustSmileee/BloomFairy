// Anleitung: das Spiel auf den Startbildschirm legen.
import { apple, installieren, kannFragen } from '../../app/app';
import { knopf } from '../bausteine';
import type { Fenster } from '../fenster';
import { ui } from '../ui';
const TEILEN = '<svg viewBox="0 0 48 48"><path d="M17 19h-5v22h24V19h-5M24 30V6M16 13l8-8 8 8"/></svg>', PLUS = '<svg viewBox="0 0 48 48"><rect x="8" y="8" width="32" height="32" rx="8"/><path d="M24 16v16M16 24h16"/></svg>';
export function appFenster(): Fenster {
  return {
    id: 'app', titel: 'Als App spielen',
    html() {
      const bild = '<img class="appbild" src="symbol-180.png" alt="" draggable="false">';
      if (!apple) return `<div class="appmitte">${bild}<p>Leg dir die Farm auf den Startbildschirm. Dann spielst du im Vollbild und auch ohne Internet.</p></div><div class="appknoepfe"><button class="knopf ruhig" data-tu="spaeter">Später</button>${knopf('holen', 'Hinzufügen', kannFragen())}</div>`;
      return `<div class="appschritte"><div>${TEILEN}<p>Tippe in Safari auf <b>Teilen</b>. Siehst du es nicht, tippe erst auf die drei Punkte.</p></div><div>${PLUS}<p>Wähle <b>Zum Home-Bildschirm</b> und dann <b>Hinzufügen</b>.</p></div><div>${bild}<p>Öffne die Farm über ihr Bild. Dort beginnt deine <b>eigene Farm</b>.</p></div></div><div class="appknoepfe"><button class="knopf ruhig" data-tu="spaeter">Erst mal hier spielen</button></div>`;
    },
    klick(tu) { if (tu === 'holen') void installieren(); ui.schliessen(); },
  };
}
