import { PRODUKTE, WAREN, WERKE, objekt, rezepte, type Menge, type Produkt } from '../../regeln/daten';
import { dingVon, fertige, plaetze, reicht } from '../../regeln/kern';
import { spiel } from '../../spiel';
import { dauer, haus, icon, knopf, posten, seiten } from '../bausteine';
import type { Fenster } from '../fenster';
import { ui } from '../ui';
export function werkFenster(nr: number): Fenster {
  const w = objekt(dingVon(spiel.stand, nr)!.typ)!.werk!, ding = () => dingVon(spiel.stand, nr);
  return {
    id: 'werk', titel: WERKE[w].name, marke: () => fertige(ding()?.arbeit, spiel.jetzt()).length,
    html() {
      const s = spiel.stand, j = spiel.jetzt(), d = ding(); if (!d) return ''; const l = d.arbeit!, da = fertige(l, j).length, n = plaetze(d);
      const karten = rezepte(w).map(([k, r]) => r.ab > s.stufe ? `<div class="rezept zu">${icon(k, 'gross')}<b>${WAREN[k].name}</b><small>ab Level ${r.ab}</small></div>` : `<div class="rezept"><div class="ware">${icon(k, 'gross')}${r.anzahl > 1 ? `<em>×${r.anzahl}</em>` : ''}</div><b>${WAREN[k].name}</b><small>${dauer(r.dauer * 1000)}</small>
        ${posten(s, r.braucht as Menge)}${knopf('herstellen', 'Herstellen', reicht(s, r.braucht as Menge) && l.length < n, `data-r="${k}"`)}</div>`);
      return `<div class="werkraum">${haus(d.typ, 130, 180)}<div class="rezepte">${seiten('werk', karten, 3, 'drei')}</div></div>
        <div class="fuss schlange">${Array.from({ length: n }, (_, i) => { const x = l[i]; return !x ? '<div class="platz"></div>' : `<div class="platz ${i < da ? 'fertig' : ''}">${icon(x.ware)}${i < da ? '<small>fertig</small>' : i === da ? `<small data-rest="${x.fertig}"></small><span class="balken" data-ab="${x.ab}" data-bis="${x.fertig}"><i></i></span>` : '<small>wartet</small>'}</div>`; }).join('')}${knopf('abholen', 'Einsammeln', !!da)}</div>`;
    },
    klick(tu, b, von) {
      if (tu === 'herstellen') { const k = b.dataset.r as Produkt; if (PRODUKTE[k]) spiel.tu({ art: 'herstellen', ding: nr, ware: k }); }
      if (tu === 'abholen') { const e = spiel.tu({ art: 'abholen', ding: nr }); if (e.ok) ui.insLager(e, von); }
    },
  };
}
