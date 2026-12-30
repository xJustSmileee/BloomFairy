import { eintraege, LAGER, MATERIAL, WAREN, type Speicher, type Ware } from '../../regeln/daten';
import { ausbauMaterial, belegt, fehlend, hat, platz, reicht } from '../../regeln/kern';
import { materialPreis } from '../../regeln/teile/lager';
import { spiel } from '../../spiel';
import { ganz, icon, knopf, reiter, seiten } from '../bausteine';
import type { Fenster } from '../fenster';
import { ui } from '../ui';
let aktiv: Speicher | 'kiste' = 'lager';
const NAMEN = { ernte: 'Kornspeicher', lager: 'Lagerhaus', kiste: 'Werkzeugkiste' };
export function lagerFenster(wo: Speicher | 'kiste' = aktiv): Fenster {
  aktiv = wo;
  const f: Fenster = {
    id: 'lager', titel: NAMEN[aktiv],
    html() {
      const s = spiel.stand, kopf = reiter(Object.entries(NAMEN), aktiv), fach = (w: Ware) => `<div class="fach ${hat(s, w) ? '' : 'leer'}">${icon(w)}<b>${hat(s, w)}</b><small>${ganz(WAREN[w].name)}</small></div>`;
      if (aktiv === 'kiste') {
        const l = Object.values(MATERIAL).filter((g) => g.ab <= s.stufe).flatMap((g) => g.dinge);
        return kopf + seiten('kiste', l.map(fach), 14, 'regal') + '<div class="fuss"><p class="satz">Material und Werkzeug findest du ab und zu beim Ernten, Einsammeln und Abholen, am häufigsten beim Liefern. Es braucht keinen Platz im Lager.</p></div>';
      }
      const o = aktiv, m = ausbauMaterial(s, o), fehlt = fehlend(s, m), geht = reicht(s, m), da = (Object.keys(WAREN) as Ware[]).filter((w) => WAREN[w].ort === o && hat(s, w)).sort((a, b) => hat(s, b) - hat(s, a)), n = belegt(s, o), p = platz(s, o);
      return kopf + (da.length ? seiten('lager.' + o, da.map(fach), 14, 'regal') : `<p class="leer">${o === 'ernte' ? 'Noch ist alles leer. Ernte etwas von deinen Feldern!' : 'Noch ist alles leer. Stelle in deinen Werkstätten etwas her!'}</p>`)
        + `<div class="fuss ausbau"><p class="woher"><b>${geht ? 'Du hast alles für mehr Platz!' : 'Mehr Platz? Dafür brauchst du dieses Material.'}</b> Du findest es ab und zu beim Ernten, Einsammeln und Abholen, am häufigsten beim Liefern.</p><div class="fuell"><b>${n} von ${p} Plätzen</b><span class="balken"><i style="width:${Math.min(100, n / p * 100)}%"></i></span></div><div class="posten">${eintraege(m).map(([w, q]) => `<div class="${hat(s, w) >= q ? 'ok' : ''}">${icon(w)}<b>${hat(s, w)}/${q}</b><small>${WAREN[w].name}</small></div>`).join('')}</div>${geht ? knopf('ausbau', `+${LAGER.jeStufe} Plätze`) : knopf('holen', `Fehlendes holen<span>${materialPreis(fehlt)}${icon('splitter')}</span>`, s.splitter >= materialPreis(fehlt))}</div>`;
    },
    klick(tu, b) {
      if (tu === 'reiter') { aktiv = b.dataset.k as typeof aktiv; f.titel = NAMEN[aktiv]; ui.neu(); return; }
      if (aktiv === 'kiste') return;
      if (tu === 'ausbau' && spiel.tu({ art: 'ausbauen', wo: aktiv }).ok) ui.melden(`${aktiv === 'ernte' ? 'Der' : 'Das'} ${NAMEN[aktiv]} ist jetzt größer!`);
      if (tu === 'holen') spiel.tu({ art: 'materialHolen', menge: fehlend(spiel.stand, ausbauMaterial(spiel.stand, aktiv)) });
    },
  };
  return f;
}
