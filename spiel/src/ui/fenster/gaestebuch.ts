// Das Gästebuch von Lindenwinkel: alle Wünsche auf einen Blick, Stammgäste, Begegnungen und das Ansehen. Dazu die Fenster der Läden.
import { ANSEHEN, BEGEGNUNGEN, BEGEGNUNG_NAMEN, GAST_NAMEN, LADEN_NAMEN, LAEDEN, ORT, STAMMGAESTE, STAMMGAST_AB, WAREN, gastPlaetze, type Laden } from '../../regeln/daten';
import { hat, type Stand } from '../../regeln/kern';
import { ortFest, willErzaehlen } from '../../regeln/teile/ort';
import { spiel } from '../../spiel';
import { ganz, haus, icon, knopf, reiter, schutzHerz, seiten, zahl } from '../bausteine';
import type { Fenster } from '../fenster';
import { ui } from '../ui';
import { kurz } from './freude';
import { gastFenster, geben, istWer } from './gast';
export type Buchseite = 'wuensche' | 'gaeste' | 'treffen' | 'ansehen';
let aktiv: Buchseite = 'wuensche';
const bild = (wer: number, w: number, h: number) => haus(`besucher_${wer + 1}`, w, h), punkt = (n: unknown) => (n ? ' <i class="neu-punkt"></i>' : '');
function wuensche(s: Stand) {
  const o = s.ort, l = o.gaeste.map((g) => `<div class="gastkarte"><button data-tu="gast" data-nr="${g.nr}" aria-label="${GAST_NAMEN[g.wer]}">${bild(g.wer, 50, 82)}${willErzaehlen(s, g.wer) ? '<i class="erzaehlt">…</i>' : ''}</button><div><b>${GAST_NAMEN[g.wer]}</b><div class="paar">${g.wunsch.map((w, i) => { const da = hat(s, w.ware), geht = !w.bis && da >= w.menge; return `<button data-tu="geben" data-nr="${g.nr}" data-i="${i}" class="${w.bis ? 'fertig' : geht ? 'geht' : ''}" ${w.bis ? 'disabled' : ''} aria-label="${WAREN[w.ware].name}">${icon(w.ware)}<b>${w.bis ? icon('haken', 'klein') : ui.fragt({ art: 'gastGeben', nr: g.nr, i }) ? 'Trotzdem?' : `${da}/${w.menge}`}</b><small>${w.bis ? '' : `${zahl(w.preis)}${icon('muenze')}`}</small>${w.bis ? '' : schutzHerz(s, w.ware)}</button>`; }).join('')}</div></div></div>`);
  for (let i = l.length; i < gastPlaetze(o.stufe); i++) l.push('<div class="gastkarte frei"><p>Hier ist noch Platz für einen Gast.</p></div>');
  return `<div class="gastliste">${l.join('')}</div><p class="satz mittig unten">${o.gaeste.length < gastPlaetze(o.stufe) ? `Die nächste Kutsche kommt in <b data-rest="${o.ab}"></b>.` : 'Alle Plätze sind besetzt. Wird einer frei, kommt gleich die nächste Kutsche.'}</p>`;
}
const gaeste = (s: Stand) => seiten('stamm', STAMMGAESTE.map((g, i) => {
  const wer = STAMMGAST_AB + i, n = s.ort.gehoert[wer] ?? 0, war = s.ort.besuche[wer] ?? 0, kennt = n > 0 || war > 0 || s.ort.gaeste.some((q) => q.wer === wer);
  return `<div class="stammgast"><span class="besuchbild ${kennt ? '' : 'fremd'}">${bild(wer, 110, 150)}<b>${kennt ? g.name : '???'}</b><small>${kennt ? istWer(wer) : 'war noch nicht hier'}</small></span><ol>${g.geschichte.map((t, k) => `<li class="${k < n ? '' : 'zu'}">${k < n ? t : k === n && kennt ? (willErzaehlen(s, wer) ? 'Möchte dir gerade etwas erzählen. Tippe im Dorf auf die Figur!' : `Erzählt beim ${ORT.erzaehlt[k]}. Besuch weiter. Bisher: ${war}`) : '…'}</li>`).join('')}</ol></div>`;
}), 1);
const treffen = (s: Stand) => `<div class="treffliste">${BEGEGNUNG_NAMEN.map((b) => { const t = BEGEGNUNGEN[b], da = !!s.ort.treffen[b]; return `<div class="${da ? '' : 'fremd'}"><span>${t.wer.map((w) => bild(w, 40, 62)).join('')}</span><p><b>${da ? t.name : 'Noch nicht erlebt'}</b><small>${da ? t.zeilen.map(([, z]) => z).slice(-1)[0] : t.hinweis}</small></p></div>`; }).join('')}</div><p class="satz mittig unten">Sind zwei von ihnen gleichzeitig da, treffen sie sich unter der Linde.</p>`;
function ansehen(s: Stand) {
  const o = s.ort, da = ANSEHEN[o.stufe - 1], neu = ANSEHEN[o.stufe], fest = ortFest(s), teil = neu ? Math.min(1, (o.punkte - da.ab) / (neu.ab - da.ab)) : 1;
  return `<div class="ansehenkopf"><span class="strahl">${icon('ansehen', 'riesig')}<b>${o.stufe}</b></span><div><h3>${da.name}</h3>${neu ? `<span class="balken"><i style="width:${teil * 100}%"></i></span><small>${zahl(o.punkte)} von ${zahl(neu.ab)} Ansehen. Wünsche erfüllen und Päckchen öffnen bringt mehr.</small><p class="satz"><b>Als Nächstes:</b> ${neu.neu} ${kurz(neu.lohn)}</p>` : '<p class="satz">Mehr geht im Moment nicht. Lindenwinkel strahlt!</p>'}</div>${fest ? knopf('feiern', 'Feiern') : ''}</div>
    <div class="ladenreihe">${LADEN_NAMEN.map((n) => { const l = LAEDEN[n], auf = !!o.laeden[n]; return `<button data-tu="laden" data-l="${n}" class="${auf ? '' : 'zu'}">${haus(n === 'teehaus' ? 'teehaus' : 'bluetenstube', 96, 74)}<span><b>${ganz(l.name)}</b><small>${auf ? 'geöffnet' : o.stufe >= l.ab ? `eröffnen für ${zahl(l.preis)}${icon('muenze')}` : `ab Ansehen ${l.ab}`}</small></span></button>`; }).join('')}</div>`;
}
export function gaestebuchFenster(seite?: Buchseite): Fenster {
  aktiv = seite ?? 'wuensche';
  return {
    id: 'gaestebuch', titel: 'Gästebuch von Lindenwinkel', marke: () => [spiel.stand.ort, Object.values(spiel.stand.lager).length],
    html() { const s = spiel.stand; return reiter([['wuensche', 'Wünsche'], ['gaeste', 'Stammgäste'], ['treffen', 'Begegnungen'], ['ansehen', 'Ansehen' + punkt(ortFest(s))]], aktiv) + (aktiv === 'wuensche' ? wuensche(s) : aktiv === 'gaeste' ? gaeste(s) : aktiv === 'treffen' ? treffen(s) : ansehen(s)); },
    klick(tu, b, von) {
      const nr = Number(b.dataset.nr);
      if (tu === 'reiter') { aktiv = b.dataset.k as Buchseite; ui.neu(); }
      if (tu === 'gast') { ui.dorf?.hinsehen(nr); ui.oeffnen(gastFenster(nr)); }
      if (tu === 'geben') geben(nr, Number(b.dataset.i), von);
      if (tu === 'laden') ui.oeffnen(ladenFensterDorf(b.dataset.l as Laden));
      if (tu === 'feiern') { const e = spiel.tu({ art: 'ortFeiern' }); if (e.ok) { ui.gewinn(e, von); ui.schliessen(); ui.melden(`Ansehen ${e.stand.ort.stufe}: ${ANSEHEN[e.stand.ort.stufe - 1].name}! ${ANSEHEN[e.stand.ort.stufe - 1].neu}`, 5000); } }
    },
  };
}
/** ein Laden im Dorf: Besitzer, Angebot und Eröffnung */
export function ladenFensterDorf(n: Laden): Fenster {
  const l = LAEDEN[n], name = GAST_NAMEN[l.wer];
  return {
    id: 'dorfladen', titel: l.name, marke: () => [spiel.stand.ort.laeden[n], spiel.stand.muenzen >= l.preis],
    html() {
      const s = spiel.stand, auf = !!s.ort.laeden[n], darf = s.ort.stufe >= l.ab, will = l.will.filter((w) => WAREN[w].ab <= s.stufe);
      return `<div class="gast"><span class="besuchbild">${bild(l.wer, 110, 150)}<b>${name}</b></span><div><p class="sprech">${auf ? l.satz : darf ? 'Alles ist geputzt, nur das Dach klemmt noch. Hilfst du mir, endlich aufzumachen?' : 'Mein kleiner Laden träumt noch. Wenn mehr Gäste kommen, mache ich auf!'}</p><p class="satz">${auf ? 'Hierfür kommen die Gäste zu uns:' : 'Hier gibt es dann:'}</p><div class="ladenware">${will.map((w) => `<span class="mal">${icon(w)}<b>${hat(s, w)}</b></span>`).join('')}</div></div></div>
        ${auf ? '' : `<div class="fuss mitte">${darf ? knopf('auf', `Eröffnen ${zahl(l.preis)}${icon('muenze')}`, s.muenzen >= l.preis) : `<small>Ab Ansehen ${l.ab}</small>`}</div>`}`;
    },
    klick(tu, _b, von) { if (tu === 'auf') { const e = spiel.tu({ art: 'ladenOeffnen', laden: n }); if (e.ok) { ui.gewinn(e, von); ui.schliessen(); ui.melden(`${l.name} ist eröffnet!`, 4000); } } },
  };
}
