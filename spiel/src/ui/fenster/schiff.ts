import { SCHIFF, WAREN } from '../../regeln/daten';
import { hat } from '../../regeln/kern';
import { amSteg, kisteLohn, schiffBonus } from '../../regeln/teile/schiff';
import { spiel } from '../../spiel';
import { icon, knopf, schutzHerz, zahl } from '../bausteine';
import type { Fenster } from '../fenster';
import { ui } from '../ui';
export function schiffFenster(): Fenster {
  return {
    id: 'schiff', titel: 'Lieferschiff', marke: () => amSteg(spiel.stand, spiel.jetzt()),
    html() {
      const s = spiel.stand, f = s.schiff; if (!f || !amSteg(s, spiel.jetzt())) return '<p class="leer">Das Schiff ist schon weitergefahren. Bald kommt das nächste.</p>';
      const voll = f.kisten.filter((q) => q.voll).length, alle = voll === f.kisten.length, reihen = Array.from({ length: Math.ceil(f.kisten.length / SCHIFF.jeSorte) }, (_, r) => f.kisten.slice(r * SCHIFF.jeSorte, (r + 1) * SCHIFF.jeSorte).map((q, i) => ({ q, i: r * SCHIFF.jeSorte + i })));
      return `<div class="ladung">${reihen.map((r) => `<div class="fracht"><div class="ware">${icon(r[0].q.ware, 'gross')}${schutzHerz(s, r[0].q.ware)}</div><p><b>${WAREN[r[0].q.ware].name}</b><small>${zahl(hat(s, r[0].q.ware))} im Lager</small></p>${r.map(({ q, i }) => q.voll ? `<div class="kiste voll">${icon('haken')}</div>` : `<button class="kiste ${hat(s, q.ware) >= q.menge ? 'geht' : ''}" data-tu="fuellen" data-i="${i}"><b>${ui.fragt({ art: 'kisteFuellen', i }) ? '<span class="trotz">Trotzdem?</span>' : q.menge}</b><small>${zahl(kisteLohn(q))}${icon('muenze')}</small></button>`).join('')}</div>`).join('')}</div>
        <div class="fuss"><p class="satz">Fährt weiter in <b data-rest="${f.bis}"></b><br>Alle Kisten voll: ${zahl(schiffBonus(f))}${icon('muenze')} ${SCHIFF.splitter}${icon('splitter')} und Material</p>${knopf('los', alle ? 'Bonus holen' : 'Abfahren lassen', alle)}</div>`;
    },
    klick(tu, b, von) {
      if (tu === 'fuellen') { const e = ui.hergeben({ art: 'kisteFuellen', i: Number(b.dataset.i) }); if (e.ok) ui.lohn(e, von); }
      if (tu === 'los') {
        if (!spiel.stand.schiff?.kisten.every((q) => q.voll) && b.dataset.sicher !== '1') { b.dataset.sicher = '1'; b.textContent = 'Wirklich ohne Bonus?'; return; }
        const e = spiel.tu({ art: 'schiffAblegen' }); if (e.ok) { if (e.muenzen) ui.lohn(e, von); ui.schliessen(); ui.melden('Gute Fahrt! In 3 Stunden kommt das nächste Schiff.'); }
      }
    },
  };
}
