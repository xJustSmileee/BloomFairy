// Mit der Hasenkutsche ins Dorf und zurück. Die Farm ruht solange, die Bilder des Dorfes werden danach wieder freigegeben.
import { ORT } from '../regeln/daten';
import { spiel } from '../spiel';
import { $, haus } from '../ui/bausteine';
import { kutscheFenster } from '../ui/fenster/kutsche';
import { ui } from '../ui/ui';
import { Dorf } from './dorf';
import type { Bild } from './grafik';
let unterwegs = false, vorher = new Set<string>();
const warte = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** kurze Fahrt durch die Wiese. Antippen kürzt sie ab, gezeigt wird das Ziel aber erst, wenn seine Bilder da sind. */
async function fahrt(hin: boolean, umsteigen: () => Promise<unknown>) {
  unterwegs = true; const e = $('#fahrt'), baeume = Array.from({ length: 9 }, (_, i) => `<span style="left:${i * 12.5 + (i % 3) * 2}%">${haus(['baum_1', 'busch', 'baum_2'][i % 3], 130, i % 3 === 1 ? 60 : 170)}</span>`).join('');
  e.innerHTML = `<div class="huegel"></div><div class="wald">${baeume}</div><div class="wald">${baeume}</div><div class="spur"></div><div class="gespann">${haus('kutsche', 230, 220)}</div><p>${hin ? 'Auf nach Lindenwinkel …' : 'Zurück zur Farm …'}</p>`; e.classList.toggle('heim', !hin); e.classList.add('da');
  const schneller = new Promise<void>((r) => { e.onpointerdown = (q) => { q.stopPropagation(); r(); }; }); await warte(320); const da = umsteigen();
  await Promise.all([Promise.race([warte(1700), schneller]), Promise.race([da, warte(9000)])]); await warte(60); e.classList.remove('da'); await warte(320); e.innerHTML = ''; unterwegs = false;
}
/** Kutsche oder „Hinfahren“ angetippt */
export function hinfahren() {
  const s = spiel.stand, farm = ui.farm; if (unterwegs || ui.dorf) return; if (s.stufe < ORT.ab) { ui.melden(`Ab Level ${ORT.ab} kannst du ins Dorf fahren.`); return; } if (!s.ort.flott) { ui.oeffnen(kutscheFenster()); return; }
  ui.schliessen(); ui.zu(); ui.wunderRuf(null); if (farm.bau.an) farm.bau.ende(); farm.kamera.schalten(false);
  void fahrt(true, () => new Promise<void>((fertig) => { vorher = new Set(farm.textures.getTextureKeys()); const d = new Dorf(fertig, farm.leben.fest); farm.scene.add('dorf', d, true); farm.scene.sleep(); ui.imDorf(d); }));
}
export function heimfahren() {
  const farm = ui.farm, d = ui.dorf; if (unterwegs || !d) return; ui.schliessen(); ui.zu(); d.kamera.schalten(false);
  void fahrt(false, async () => {
    ui.imDorf(null); farm.scene.wake('farm'); farm.scene.remove('dorf'); farm.kamera.schalten(true); farm.abgleich(); farm.wecken(); await warte(250);
    // Was nur im Dorf gebraucht wurde, gibt den Speicher wieder frei
    const braucht = new Set(farm.children.list.map((o) => (o as Bild).texture?.key)); for (const n of farm.textures.getTextureKeys()) if (!vorher.has(n) && !braucht.has(n)) farm.textures.remove(n);
  });
}
