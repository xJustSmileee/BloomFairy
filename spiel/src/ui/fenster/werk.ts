import { MEISTER, PRODUKTE, SCHLANGE, WAREN, WERKE, objekt, rezepte, type Menge, type Produkt } from '../../regeln/daten';
import { dingVon, fertige, plaetze, reicht, sterne } from '../../regeln/kern';
import { werkDauer } from '../../regeln/teile/werke';
import { splitterFuer } from '../../regeln/teile/bauen';
import { spiel } from '../../spiel';
import { dauer, ganz, haus, icon, knopf, posten, seiten, warenBilder } from '../bausteine';
import type { Fenster } from '../fenster';
import { ui } from '../ui';
export function werkFenster(nr: number): Fenster {
  const w = objekt(dingVon(spiel.stand, nr)!.typ)!.werk!, ding = () => dingVon(spiel.stand, nr);
  let geholt = 0; return {
    id: 'werk', titel: WERKE[w].name, marke: () => { const l = ding()?.arbeit ?? [], j = spiel.jetzt(), n = fertige(l, j).length; return [n, spiel.stand.traenke.fleiss, l[n] ? splitterFuer(l[n].fertig - j) : 0]; },
    html() {
      const s = spiel.stand, j = spiel.jetzt(), d = ding(); if (!d) return ''; const l = d.arbeit!, da = fertige(l, j).length, n = plaetze(d);
      const karten = rezepte(w).map(([k, r]) => r.ab > s.stufe ? `<div class="rezept zu">${icon(k, 'gross')}<b>${ganz(WAREN[k].name)}</b><small>ab Level ${r.ab}</small></div>` : `<div class="rezept"><div class="ware">${icon(k, 'gross')}${r.anzahl > 1 ? `<em>×${r.anzahl}</em>` : ''}</div><b>${ganz(WAREN[k].name)}</b><small class="${werkDauer(s, d, k) < r.dauer ? 'flink' : ''}">${dauer(werkDauer(s, d, k) * 1000)}</small>
        ${posten(s, r.braucht as Menge)}${knopf('herstellen', 'Herstellen', reicht(s, r.braucht as Menge) && l.length < n, `data-r="${k}"`)}</div>`);
      return `<div class="werkraum"><div class="meister">${haus(d.typ, 130, 160)}<div class="sterne">${[0, 1, 2].map((i) => icon('stern', i < sterne(d) ? '' : 'matt')).join('')}</div><small>${sterne(d) < 3 ? `noch ${MEISTER.ab[sterne(d)] - (d.benutzt ?? 0)} Waren bis zum Stern` : 'Meisterwerkstatt'}</small></div><div class="rezepte">${seiten('werk', karten, 3, 'drei')}</div></div>
        <div class="fuss schlange">${Array.from({ length: n }, (_, i) => { const x = l[i]; return !x ? '<div class="platz"></div>' : `<div class="platz ${i < da ? 'fertig' : ''}">${icon(x.ware)}${i < da ? '<small>fertig</small>' : i === da ? `<small data-rest="${x.fertig}"></small><span class="balken" data-ab="${x.ab}" data-bis="${x.fertig}"><i></i></span><button class="flott" data-tu="flott" aria-label="Sofort fertig">${splitterFuer(x.fertig - j)}${icon('splitter')}</button>` : '<small>wartet</small>'}</div>`; }).join('')}${n < SCHLANGE.max ? `<button class="platz neuplatz" data-tu="platz"><b>+</b><small>${SCHLANGE.kosten(n)}${icon('splitter')}</small></button>` : ''}${!da && d.vorhin && l.length < n ? knopf('nochmal', `<small>Noch einmal</small>${warenBilder(d.vorhin, 1)}`, d.vorhin.some((w) => reicht(s, PRODUKTE[w].braucht as Menge))) : knopf('abholen', 'Einsammeln', !!da)}</div>`;
    },
    klick(tu, b, von) {
      if (tu === 'herstellen') { const k = b.dataset.r as Produkt; if (PRODUKTE[k]) spiel.tu({ art: 'herstellen', ding: nr, ware: k }); }
      if (tu === 'platz') { if (spiel.tu({ art: 'platzKaufen', ding: nr }).ok) ui.melden('Ein Platz mehr zum Herstellen!'); }
      if (tu === 'flott') spiel.tu({ art: 'werkBeschleunigen', ding: nr });
      if (tu === 'abholen') { const e = spiel.tu({ art: 'abholen', ding: nr }); if (e.ok) { geholt = performance.now(); ui.insLager(e, von); } }
      if (tu === 'nochmal' && performance.now() - geholt > 500) ui.wieder(nr); // sonst fängt ein doppelter Tipp auf „Einsammeln“ gleich neu an
    },
  };
}
