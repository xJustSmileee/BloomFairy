// Meine Farm: Name, Statistik, Einstellungen.
import { ERFOLGE, LAND, SCHOEN } from '../../regeln/daten';
import { schoenBonus, schoenheit } from '../../regeln/kern';
import { objekt } from '../../regeln/daten';
import { stelle, wahl, type Wahl } from '../../einstellungen';
import { spiel } from '../../spiel';
import { icon, knopf, reiter, seiten, zahl } from '../bausteine';
import { HILFE } from '../einfuehrung';
import type { Fenster } from '../fenster';
import { ui } from '../ui';
export const farmName = () => spiel.stand.name || 'Meine Farm';
let aktiv = 'farm';
const SCHALTER: [keyof Wahl, string, string[]][] = [['ton', 'Geräusche', ['Aus', 'Leise', 'Normal']], ['musik', 'Musik', ['Aus', 'Leise', 'Normal']], ['nacht', 'Tag und Nacht', ['Immer Tag', 'Im Wechsel']], ['wetter', 'Wetter', ['Immer Sonne', 'Wechselhaft']]];
export function farmFenster(): Fenster {
  let schreibt = false;
  return {
    id: 'farm', titel: 'Meine Farm',
    html() {
      const s = spiel.stand, z = (k: string) => s.zaehler[k] ?? 0, kopf = reiter([['farm', 'Übersicht'], ['wahl', 'Einstellungen'], ['hilfe', 'Hilfe']], aktiv);
      if (aktiv === 'wahl') return kopf + `<div class="schalter">${SCHALTER.map(([k, t, l]) => `<div><span>${t}</span><div class="stufen">${l.map((x, i) => `<button data-tu="stelle" data-k="${k}" data-i="${i}" class="${wahl[k] === i ? 'an' : ''}">${x}</button>`).join('')}</div></div>`).join('')}</div>`;
      if (aktiv === 'hilfe') return kopf + seiten('hilfe', HILFE.map(([b, t, x]) => `<div class="hilfekarte">${icon(b)}<b>${t}</b><p>${x}</p></div>`), 3, 'drei');
      const sterne = Object.values(s.erfolge).reduce((a, b) => a + b, 0), l: [string, string, string][] = [
        ['stern', zahl(s.stufe), 'Level'], ['herz', zahl(schoenheit(s)), 'Schönheit'], ['pokal', `${sterne}/${Object.keys(ERFOLGE).length * 3}`, 'Erfolgssterne'], ['landkarte', `${s.land.length}/${(LAND.groesse / LAND.parzelle) ** 2}`, 'Stücke Land'], ['hammer', zahl(s.dinge.filter((d) => ['werk', 'haus', 'gehege'].includes(objekt(d.typ)?.gruppe ?? '')).length), 'Gebäude'],
        ['weizen', zahl(z('ernte')), 'Ernten'], ['apfel', zahl(z('fruechte')), 'Mal gepflückt'], ['ei', zahl(z('tiere')), 'Tiergaben'], ['brot', zahl(z('waren')), 'Waren gemacht'], ['schnecke', zahl(z('auftraege')), 'Bestellungen'],
        ['schiff', zahl(z('kisten')), 'Schiffskisten'], ['geschenk', zahl(z('besucher')), 'Besucherwünsche'], ['laden', zahl(z('verkauft')), 'Am Stand verkauft'], ['muenze', zahl(z('muenzen')), 'Münzen verdient'], ['truhe', zahl(z('truhen')), 'Truhen gefunden']];
      const name = schreibt ? `<input id="farmname" maxlength="20" autocomplete="off" autocapitalize="words" enterkeyhint="done" value="${s.name}" placeholder="Name deiner Farm">${knopf('fertig', 'Fertig')}` : `<h3>${farmName()}</h3><button class="knopf ruhig" data-tu="name">Umbenennen</button><button class="knopf ruhig" data-tu="schau">Farm ansehen</button>`;
      return kopf + `<div class="namenszeile">${name}</div>${seiten('statistik', l.map(([b, n, t]) => `<div class="wert">${icon(b)}<b>${n}</b><small>${t}</small></div>`), 10, 'fuenf')}<p class="satz mittig unten">Schöne Deko freut Besucher. Sie zahlen dir gerade ${(schoenBonus(s) * 100).toLocaleString('de-DE', { maximumFractionDigits: 1 })} % mehr (höchstens ${SCHOEN.bonus * 100} %).</p>`;
    },
    gezeichnet(e) { const i = e.querySelector<HTMLInputElement>('#farmname'); if (i) { i.focus(); i.onkeydown = (q) => { if (q.key === 'Enter') e.querySelector<HTMLElement>('[data-tu=fertig]')?.click(); }; } },
    klick(tu, b) {
      if (tu === 'reiter') { aktiv = b.dataset.k!; schreibt = false; }
      if (tu === 'schau') { ui.schau(true); return; }
      if (tu === 'name') schreibt = true;
      if (tu === 'fertig') { const n = document.querySelector<HTMLInputElement>('#farmname')!.value; schreibt = false; if (n.trim()) spiel.tu({ art: 'umbenennen', name: n }); scrollTo(0, 0); }
      if (tu === 'stelle') stelle(b.dataset.k as keyof Wahl, Number(b.dataset.i));
      ui.neu();
    },
  };
}
