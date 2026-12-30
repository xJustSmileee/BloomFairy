import { tierBild } from '../../welt/grafik';
import { PRODUKTE, TIERE, WAREN, WERKE, objekt, type Menge, type Produkt, type Ware } from '../../regeln/daten';
import { dingVon, gehegePlatz, hat, tierArt } from '../../regeln/kern';
import { tierPreis } from '../../regeln/teile/tiere';
import { spiel } from '../../spiel';
import { haus, icon, knopf, posten, zahl } from '../bausteine';
import type { Fenster } from '../fenster';
import { ui } from '../ui';
import { ladenFenster } from './laden';
export function gehegeFenster(nr: number): Fenster {
  const ding = () => dingVon(spiel.stand, nr)!, art = tierArt(ding())!, t = TIERE[art];
  const r = PRODUKTE[t.futter as Produkt], werk = () => spiel.stand.dinge.find((d) => d.typ === r.werk && !d.bau);
  /** Futter ist leer: zeigen, woraus und wo man es macht */
  const rezept = () => `<div class="fuss"><div class="gehegefutter"><p><b>${WAREN[t.futter as Ware].name} ist leer.</b><br>${werk() ? `Du machst es hier: ${WERKE[r.werk as keyof typeof WERKE].name}.` : `Dafür brauchst du: ${WERKE[r.werk as keyof typeof WERKE].name}.`}</p>${posten(spiel.stand, r.braucht as Menge)}<span class="pf">→</span><div class="ware">${icon(t.futter)}<em>×${r.anzahl}</em></div></div>${knopf('futter', werk() ? 'Futter machen' : 'Zum Laden')}</div>`;
  return {
    id: 'gehegefenster', titel: objekt(ding().typ)!.name, marke: () => ding()?.tiere?.map((x) => !!x && x.fertig <= spiel.jetzt()),
    html() {
      const s = spiel.stand, d = ding(), j = spiel.jetzt(), n = gehegePlatz(s, art), p = tierPreis(s, art), l = d.tiere!;
      return `<div class="stall">${Array.from({ length: 6 }, (_, i) => { const x = l[i]; return i < l.length ? `<div class="box">${haus(tierBild(art, i), 72, 84)}${x ? (x.fertig <= j ? `<small class="ok">${icon('' + t.gibt)} fertig</small>` : `<small data-rest="${x.fertig}"></small><span class="balken" data-ab="${x.ab}" data-bis="${x.fertig}"><i></i></span>`) : '<small>hat Hunger</small>'}</div>` : i < n ? `<div class="box frei"><small>freier Platz</small></div>` : `<div class="box zu"><small>ab Level ${t.ab + (i - 2) * 6}</small></div>`; }).join('')}</div>
        ${hat(s, t.futter as Ware) || !l.some((x) => !x) ? '' : rezept()}<div class="fuss"><p class="satz">${t.mehrzahl} fressen ${WAREN[t.futter as Ware].name} (${hat(s, t.futter as Ware)} da) und geben ${WAREN[t.gibt as Ware].name}.</p>${l.length < n ? knopf('tier', `${t.name} kaufen<span>${zahl(p)}${icon('muenze')}</span>`, s.muenzen >= p) : ''}</div>`;
    },
    klick(tu) { if (tu === 'futter') { const w = werk(); if (w) ui.werk(w.nr); else ui.oeffnen(ladenFenster()); } if (tu === 'tier') spiel.tu({ art: 'tierKaufen', ding: nr }); },
  };
}
