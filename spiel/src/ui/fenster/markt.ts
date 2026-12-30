import { MARKT, NACHBARN, WAREN, verkaeuflich, type Ware } from '../../regeln/daten';
import { hat } from '../../regeln/kern';
import { preisSpanne } from '../../regeln/teile/markt';
import { spiel } from '../../spiel';
import { icon, knopf, reiter, seiten, zahl } from '../bausteine';
import type { Fenster } from '../fenster';
import { ui } from '../ui';
let aktiv = 'stand';
export function marktFenster(): Fenster {
  let blick: 'liste' | 'waehlen' | 'preis' = 'liste', ware: Ware = 'weizen', n = 1, p = 1;
  const waehle = (w: Ware) => { ware = w; n = Math.min(5, hat(spiel.stand, w)); p = preisSpanne(w, n).normal; blick = 'preis'; };
  const f: Fenster = {
    id: 'markt', titel: 'Marktstand', marke: () => { const s = spiel.stand; return [s.markt.angebote.filter((a) => a.fertig <= spiel.jetzt()).length, s.zeitung?.ab]; },
    html() {
      const s = spiel.stand, j = spiel.jetzt(), kopf = reiter([['stand', 'Mein Stand'], ['zeitung', 'Zeitung']], aktiv);
      if (aktiv === 'zeitung') {
        const l = (s.zeitung?.angebote ?? []).map((a, i) => `<div class="anzeige ${a.weg ? 'weg' : ''}"><small>${NACHBARN[a.von]}</small><div class="ware">${icon(a.ware, 'gross')}<em>×${a.menge}</em></div><b>${WAREN[a.ware].name}</b>${a.weg ? '<small>gekauft</small>' : knopf('kaufen', zahl(a.preis) + icon('muenze'), s.muenzen >= a.preis, `data-i="${i}"`)}</div>`);
        return kopf + seiten('zeitung', l, 5, 'fuenf') + `<div class="fuss"><p class="satz">Angebote aus der Nachbarschaft. Neue Zeitung in <b data-rest="${s.zeitung?.bis ?? 0}"></b></p></div>`;
      }
      if (blick === 'waehlen') {
        const zu = s.schutz.filter((w) => hat(s, w)).length, l = (Object.keys(WAREN) as Ware[]).filter((w) => verkaeuflich(w) && hat(s, w) > 0 && !s.schutz.includes(w)).sort((a, b) => hat(s, b) - hat(s, a));
        return '<div>' + (zu && l.length ? `<p class="satz mittig oben">${icon('herz')} ${zu === 1 ? 'Eine geschützte Ware ist' : `${zu} geschützte Waren sind`} hier ausgeblendet.</p>` : '') + (l.length ? seiten('marktwahl', l.map((w) => `<button class="fach" data-tu="ware" data-w="${w}">${icon(w)}<b>${hat(s, w)}</b><small>${WAREN[w].name}</small></button>`), 14, 'regal') : `<p class="leer">${zu ? 'Gerade hast du nur geschützte Waren.' : 'Dein Lager ist leer.'} Ernte etwas oder stelle etwas her!</p>`) + `</div><div class="fuss"><p class="satz">Was möchtest du verkaufen?</p><button class="knopf ruhig" data-tu="zurueck">Zurück</button></div>`;
      }
      if (blick === 'preis') {
        const q = preisSpanne(ware, n), stufe = p <= q.normal * .8 ? 'Das ist schnell weg.' : p <= q.normal * 1.1 ? 'Ein fairer Preis.' : p <= q.normal * 1.3 ? 'Das kann etwas dauern.' : 'Dafür braucht es Geduld.';
        const zeile = (t: string, k: string, w: string) => `<div class="regler"><span>${t}</span><button data-tu="${k}-">−</button><b>${w}</b><button data-tu="${k}+">+</button></div>`;
        return `<div class="preis"><div class="ware">${icon(ware, 'riesig')}</div><div><h3>${WAREN[ware].name}</h3>${zeile('Menge', 'n', `${n}`)}${zeile('Preis', 'p', zahl(p) + icon('muenze'))}<p>${stufe}</p></div></div><div class="fuss mitte"><button class="knopf ruhig" data-tu="zurueck">Zurück</button>${knopf('anbieten', 'Anbieten')}</div>`;
      }
      const l = s.markt.angebote.map((a) => a.fertig <= j ? `<button class="stand fertig" data-tu="holen" data-nr="${a.nr}"><small>${NACHBARN[a.kaeufer]}</small>${icon('muenze', 'gross')}<b>${zahl(a.preis)}</b><small>abholen</small></button>` : `<div class="stand">${icon(a.ware, 'gross')}<b>×${a.menge}</b><em>${zahl(a.preis)}${icon('muenze')}</em><button class="ab" data-tu="holen" data-nr="${a.nr}">Zurücknehmen</button></div>`);
      while (l.length < s.markt.plaetze) l.push(`<button class="stand frei" data-tu="neu"><b>+</b><small>Etwas anbieten</small></button>`);
      if (s.markt.plaetze < MARKT.max) l.push(`<button class="stand frei mehr" data-tu="platz"><b>${MARKT.kosten(s.markt.plaetze)}${icon('splitter')}</b><small>Platz dazu</small></button>`);
      return kopf + seiten('stand', l, 5, 'fuenf') + '<div class="fuss"><p class="satz">Käufer kommen von allein vorbei, auch wenn du gerade nicht spielst.</p></div>';
    },
    klick(tu, b, von) {
      const s = spiel.stand;
      if (tu === 'reiter') { aktiv = b.dataset.k!; ui.neu(); return; }
      if (tu === 'kaufen') { const e = spiel.tu({ art: 'zeitungKaufen', i: Number(b.dataset.i) }); if (e.ok) ui.insLager(e, von); return; }
      if (tu === 'neu') blick = 'waehlen'; if (tu === 'zurueck') blick = blick === 'preis' ? 'waehlen' : 'liste'; if (tu === 'ware') waehle(b.dataset.w as Ware);
      if (tu === 'n+' || tu === 'n-') { const alt = p / preisSpanne(ware, n).normal; n = Math.max(1, Math.min(MARKT.menge, hat(s, ware), n + (tu === 'n+' ? 1 : -1))); const q = preisSpanne(ware, n); p = Math.min(q.bis, Math.max(q.von, Math.round(q.normal * alt))); }
      if (tu === 'p+' || tu === 'p-') { const q = preisSpanne(ware, n), w = Math.max(1, Math.round(q.normal * .05)); p = Math.min(q.bis, Math.max(q.von, p + (tu === 'p+' ? w : -w))); }
      if (tu === 'anbieten' && ui.hergeben({ art: 'anbieten', ware, menge: n, preis: p }).ok) blick = 'liste';
      if (tu === 'platz') spiel.tu({ art: 'marktPlatz' });
      if (tu === 'holen') { const e = spiel.tu({ art: 'marktHolen', nr: Number(b.dataset.nr) }); if (e.ok) { if (e.muenzen > 0) ui.lohn(e, von); else ui.insLager(e, von); } }
      ui.neu();
    },
  };
  return f;
}
