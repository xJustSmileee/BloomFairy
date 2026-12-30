import { BAEUME, HAUSTIERE, OBJEKTE, TIERE, WAREN, type Gruppe, type Typ, type Ware } from '../../regeln/daten';
import type { Stand } from '../../regeln/kern';
import { anzahl, kaufbar, preis } from '../../regeln/teile/bauen';
import { spiel } from '../../spiel';
import { dauer, ganz, icon, objektBild, reiter, seiten, zahl } from '../bausteine';
import type { Fenster } from '../fenster';
import { ui } from '../ui';
const GRUPPEN: [string, string, Gruppe[]][] = [['felder', 'Felder', ['feld']], ['baeume', 'Bäume', ['baum']], ['tiere', 'Tiere', ['gehege', 'bienen', 'haustier']], ['werke', 'Werkstätten', ['werk']], ['besonderes', 'Besonderes', ['haus']], ['deko', 'Deko', ['deko']]];
/** was man kaufen kann, steht vorn, dann das Nächste, zuletzt was schon gebaut ist */
const rang = (s: Stand, t: Typ) => (s.kiste[t] || kaufbar(s, t) ? 0 : OBJEKTE[t].ab > s.stufe ? 1 : 2);
let aktiv = 'felder';
export function ladenFenster(): Fenster {
  const f: Fenster = {
    id: 'laden', titel: 'Laden',
    html() {
      const s = spiel.stand, g = GRUPPEN.find((q) => q[0] === aktiv)![2];
      const l = (Object.keys(OBJEKTE) as Typ[]).filter((t) => g.includes(OBJEKTE[t].gruppe) && (OBJEKTE[t].preis(0) > 0 || s.kiste[t])).sort((a, b) => rang(s, a) - rang(s, b) || OBJEKTE[a].ab - OBJEKTE[b].ab);
      const karten = l.map((t) => {
        const o = OBJEKTE[t], n = anzahl(s, t), max = o.max(s.stufe), da = s.kiste[t] ?? 0, zu = o.ab > s.stufe, voll = !da && n >= max, p = preis(s, t), naechstes = voll ? [...Array(60).keys()].find((i) => i > s.stufe && o.max(i) > max) : 0;
        return `<button class="angebot ${zu || voll ? 'zu' : s.muenzen < p ? 'teuer' : ''}" data-tu="${zu || voll ? '' : 'kaufen'}" data-typ="${t}">${objektBild(t, 104, 86)}<b>${ganz(o.name)}</b>
          <small>${zu ? `ab Level ${o.ab}` : (o.bau && !n && o.gruppe === 'haus' ? o.text : undefined) ?? (o.gruppe !== 'haus' ? o.text : undefined) ?? (o.schoen ? `Schönheit +${o.schoen}` : undefined) ?? (o.tier ? `gibt ${TIERE[o.tier].mehrzahl} ein Zuhause` : o.haustier ? `mag ${WAREN[HAUSTIERE[o.haustier].futter as Ware].name}` : o.baum ? `trägt ${BAEUME[o.baum].male} Mal, ${n} von ${max}` : o.bau ? `Bauzeit ${dauer(o.bau * 1000)}` : `${n} von ${max}`)}</small>
          <em>${zu ? '' : voll ? (naechstes ? `mehr ab Level ${naechstes}` : 'schon gebaut') : da ? `${da} im Schuppen` : p ? zahl(p) + icon('muenze') : 'gratis'}</em></button>`;
      });
      return reiter(GRUPPEN.map(([k, t]) => [k, t]), aktiv) + (karten.length ? seiten('laden.' + aktiv, karten, 5, 'fuenf') : '<p class="leer">Hier gibt es bald etwas zu kaufen.</p>');
    },
    klick(tu, b) {
      if (tu === 'reiter') { aktiv = b.dataset.k!; ui.neu(); }
      if (tu === 'kaufen') { const t = b.dataset.typ as Typ; if (spiel.stand.muenzen < preis(spiel.stand, t)) { ui.melden('Dafür fehlen dir noch Münzen.'); return; } ui.schliessen(); ui.farm.bau.kaufe(t); }
    },
  };
  return f;
}
