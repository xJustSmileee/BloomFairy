import { belohnung, epBis, neuAb, STUFE_MAX, type Neues } from '../../regeln/daten';
import { spiel } from '../../spiel';
import { ganz, icon, knopf, objektBild, seiten, zahl } from '../bausteine';
import { HINWEISE } from '../einfuehrung';
import type { Fenster } from '../fenster';
import { ui } from '../ui';
const karte = (n: Neues) => `<div class="neu">${n.art === 'ware' ? icon(n.ware, 'gross') : objektBild(n.typ, 74, 62)}<small>${ganz(n.text)}</small></div>`;
/** Übersicht: wie weit bin ich, was kommt als Nächstes */
export function stufeFenster(): Fenster {
  return {
    id: 'stufe', titel: `Level ${spiel.stand.stufe}`,
    html() {
      const s = spiel.stand, z = epBis(s.stufe), l: string[] = [];
      for (let i = s.stufe + 1; i <= Math.min(STUFE_MAX, s.stufe + 12); i++) { const n = neuAb(i), b = belohnung(i); l.push(`<h3>Level ${i}</h3><div class="neues">${n.slice(0, 10).map(karte).join('') || '<p class="leer">Eine Belohnung wartet auf dich.</p>'}</div><div class="lohn">${zahl(b.muenzen)}${icon('muenze')} ${b.splitter}${icon('splitter')}</div>`); }
      return `<div class="fuell"><b>${zahl(s.ep)} von ${zahl(z)} Erfahrung bis Level ${s.stufe + 1}</b><span class="balken"><i style="width:${s.ep / z * 100}%"></i></span></div>${seiten('stufe', l, 1)}`;
    },
  };
}
export function aufstiegFenster(stufen: number[]): Fenster {
  const hoch = stufen.at(-1)!, neu = stufen.flatMap(neuAb), m = stufen.reduce((n, i) => n + belohnung(i).muenzen, 0), sp = stufen.reduce((n, i) => n + belohnung(i).splitter, 0);
  return {
    id: 'aufstieg', titel: `Level ${hoch} erreicht!`,
    html: () => `<div class="strahl">${icon('stern', 'riesig')}<b>${hoch}</b></div><div class="neuesrahmen">${neu.length ? `<p>Das ist neu für dich:</p>${seiten('aufstieg', neu.map(karte), 8, 'neues')}` : '<p>Deine Farm wächst und gedeiht!</p>'}</div>${stufen.some((i) => HINWEISE[i]) ? `<p class="marlenes">${stufen.map((i) => HINWEISE[i]).filter(Boolean).at(-1)}</p>` : ''}<div class="fuss"><div class="lohn">+${zahl(m)}${icon('muenze')} +${sp}${icon('splitter')}</div>${knopf('weiter', 'Weiter')}</div>`,
    klick(tu, _b, von) { if (tu === 'weiter') { ui.muenzregen(von); ui.schliessen(); } },
  };
}
