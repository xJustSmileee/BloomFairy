// Das Dorf Lindenwinkel: Freunde, Dorfbau, Sammlung und Zaubertränke in einem Fenster.
import { BESUCHER, DORF_NAME, FREUND, FREUNDE, FUNDORTE, FUNDORT_NAMEN, FUNDSTUECK, FUND_TEXTE, OBJEKTE, ORT, PROJEKTE, TRAENKE, TRANK_AB, TRANK_VOLL, VORTEIL, WAREN, eintraege, projektLohn, verkaeuflich, type Fundort, type Trank, type Ware } from '../../regeln/daten';
import { hat, herzen, type Stand } from '../../regeln/kern';
import { hinfahren } from '../../welt/reise';
import { herzOffen, kenntLieblinge, korbVoll, projekt, projektVoll, reiheOffen } from '../../regeln/teile/dorf';
import { klang } from '../../klang';
import { spiel } from '../../spiel';
import { haus, icon, knopf, objektBild, reiter, seiten, zahl } from '../bausteine';
import type { Fenster } from '../fenster';
import { ui } from '../ui';
import { kurz } from './freude';
type Seite = 'freunde' | 'bau' | 'sammlung' | 'traenke';
let aktiv: Seite = 'freunde', freund: number | null = null, dank = '';
export const herzReihe = (s: Stand, wer: number) => `<span class="herzen">${FREUND.herzen.map((_, i) => icon('herz', i < herzen(s, wer) ? '' : 'matt')).join('')}</span>`;
const freundeZahl = (s: Stand) => FREUNDE.filter((_, i) => herzOffen(s, i)).length, reihenZahl = (s: Stand) => FUNDORT_NAMEN.filter((r) => reiheOffen(s, r)).length;
/** so viel gibt es im Dorf abzuholen */
export const dorfZahl = (s: Stand) => freundeZahl(s) + reihenZahl(s) + Number(projektVoll(s));
const punkt = (n: unknown) => (n ? ' <i class="neu-punkt"></i>' : ''), bild = (wer: number, w: number, h: number) => haus(`besucher_${wer + 1}`, w, h);
/** wie weit bis zum nächsten Herz, 0 bis 1 */
function weit(s: Stand, i: number) { const n = herzen(s, i), p = s.freunde[i].p, a = FREUND.herzen[n - 1] ?? 0, b = FREUND.herzen[n]; return b ? (p - a) / (b - a) : 1; }

function freunde(s: Stand, j: number) {
  if (freund !== null) return einFreund(s, j, freund);
  return seiten('freunde', FREUNDE.map((_, i) => { const auf = herzOffen(s, i), kann = s.freunde[i].ab <= j; return `<div class="freund ${auf ? 'offen' : ''}"><button class="wer" data-tu="freund" data-i="${i}">${bild(i, 62, 96)}</button><div><b>${BESUCHER[i]}</b>${herzReihe(s, i)}<span class="balken"><i style="width:${weit(s, i) * 100}%"></i></span>${auf ? knopf('herz', 'Neues Herz', true, `data-i="${i}"`) : kann ? knopf('freund', 'Beschenken', true, `data-i="${i}"`) : `<button class="knopf ruhig" data-tu="freund" data-i="${i}">Besuchen</button>`}</div></div>`; }), 6, 'sechs')
    + (s.stufe >= ORT.ab && !ui.dorf ? `<div class="fuss mitte hinfuss">${knopf('hin', s.ort.flott ? 'Nach Lindenwinkel fahren' : 'Die Hasenkutsche ansehen')}</div>` : '') + `<p class="satz mittig unten">Freunde gewinnst du mit Geschenken und erfüllten Wünschen. Je Herz zahlen sie dir ${FREUND.mehr * 100} % mehr.</p>`;
}
function einFreund(s: Stand, j: number, i: number) {
  const f = FREUNDE[i], q = s.freunde[i], kann = q.ab <= j, kennt = kenntLieblinge(s, i), n = q.geholt;
  const l = (Object.keys(WAREN) as Ware[]).filter((w) => WAREN[w].ort !== 'kiste' && verkaeuflich(w) && hat(s, w) > 0 && !s.schutz.includes(w)), rang = (w: Ware) => { const k = f.liebt.indexOf(w); return k >= 0 && k < kennt ? k - 9 : 0; };
  l.sort((a, b) => rang(a) - rang(b) || hat(s, b) - hat(s, a));
  const texte = [...f.sagt.slice(0, n)].reverse(), sagt = dank ? [dank] : texte.length ? texte : [`${BESUCHER[i]}, ${f.beruf}. Ihr kennt euch noch kaum. Ein kleines Geschenk wäre ein schöner Anfang.`];
  return `<div class="freundin"><div class="portrait">${bild(i, 104, 132)}${herzReihe(s, i)}<span class="balken"><i style="width:${weit(s, i) * 100}%"></i></span></div><div class="mitte"><div class="sprech">${seiten('sagt' + i, sagt.map((t) => `<p>${t}</p>`), 1)}</div><div class="mag"><span>${BESUCHER[i]} mag:</span>${f.liebt.map((w, k) => (k < kennt ? `<div>${icon(w)}<small>${WAREN[w].name}</small></div>` : `<div class="geheim"><b>?</b><small>ab ${k === 1 ? '1 Herz' : '3 Herzen'}</small></div>`)).join('')}</div></div></div>
    ${herzOffen(s, i) ? `<div class="fuss mitte">${knopf('herz', 'Neues Herz abholen', true, `data-i="${i}"`)}</div>` : kann ? (l.length ? `<p class="satz mittig oben">Was möchtest du verschenken?</p>${seiten('gabe', l.map((w) => `<button class="fach" data-tu="gabe" data-w="${w}">${icon(w)}<b>${hat(s, w)}</b>${rang(w) < 0 ? icon('herz', 'liebt') : ''}</button>`), 8, 'achter')}` : `<p class="leer">${s.schutz.some((w) => hat(s, w)) ? 'Gerade hast du nur geschützte Waren.' : 'Dein Lager ist leer.'} Bring später etwas Schönes mit!</p>`) : `<p class="satz mittig oben">Das nächste Geschenk kannst du in <b data-rest="${q.ab}"></b> überreichen.</p>`}
    <button class="zurueck" data-tu="zurueck" aria-label="Zurück"></button>`;
}
function bau(s: Stand) {
  const p = projekt(s), weg = `<div class="stufenweg">${PROJEKTE.map((_, i) => `<i class="${i < s.dorf.fertig ? 'da' : i === s.dorf.fertig ? 'dran' : ''}">${i < s.dorf.fertig ? icon('haken') : i + 1}</i>`).join('')}</div>`;
  if (!p) return weg + `<div class="geschafft">${bild(5, 90, 130)}<div class="sprech"><b>${DORF_NAME} strahlt!</b> Alle sechs Projekte sind geschafft. Das hilft dir für immer:<ul>${PROJEKTE.map((q) => `<li>${VORTEIL[q.vorteil].text}</li>`).join('')}</ul></div></div>`;
  if (p.ab > s.stufe) return weg + `<div class="geschafft">${bild(p.wer, 90, 130)}<div class="sprech"><b>${p.name}</b><br>„${p.bitte}“<br><small>Dieses Projekt beginnt mit Level ${p.ab}.</small></div></div>`;
  const voll = projektVoll(s);
  return `${weg}<div class="bitte">${bild(p.wer, 54, 80)}<div class="sprech"><b>${p.name}.</b> ${voll ? 'Alle Körbe sind voll! Zeit zum Feiern.' : p.bitte}</div></div><div class="koerbe">${p.koerbe.map((k) => { const f = korbVoll(s, k); return `<div class="korb ${f ? 'voll' : ''}"><b>${k.name}</b><div>${eintraege(k.will).map(([w, n]) => { const g = s.dorf.gegeben[w] ?? 0, da = hat(s, w); return `<button data-tu="korb" data-w="${w}" class="${g >= n ? 'fertig' : da ? 'geht' : ''}" ${g >= n ? 'disabled' : ''}>${icon(w)}<b>${g >= n ? icon('haken', 'klein') : `${g}/${n}`}</b><small>${g >= n ? '' : ui.fragt({ art: 'korbFuellen', ware: w }) ? 'Trotzdem?' : `${zahl(da)} da`}</small></button>`; }).join('')}</div></div>`; }).join('')}</div>
    <div class="fuss mitte dorffuss">${voll ? knopf('feiern', 'Fest feiern') : `<p class="satz mittig">Belohnung: ${kurz(projektLohn(s.stufe, p.deko))} und ${OBJEKTE[p.deko].name}. ${VORTEIL[p.vorteil].text}</p>`}</div>`;
}
function sammlung(s: Stand) {
  return seiten('sammlung', FUNDORT_NAMEN.map((r) => { const o = FUNDORTE[r], n = o.dinge.filter((d) => s.sammlung.buch[d]).length, zu = o.ab > s.stufe; return `<div class="reihe"><div class="festkopf">${objektBild(o.deko, 54, 58)}<div><h3>${o.name}: ${n} von ${o.dinge.length}</h3><small>${zu ? `ab Level ${o.ab}` : o.wo}</small></div>${reiheOffen(s, r) ? knopf('reihe', 'Abholen', true, `data-r="${r}"`) : s.sammlung.geholt[r] ? icon('pokal') : ''}</div><div class="fuenf">${o.dinge.map((d) => { const k = s.sammlung.buch[d] ?? 0, [name, text] = FUND_TEXTE[d]; return `<div class="fundkarte ${k ? '' : 'fremd'}">${icon(d, 'gross')}<b>${k ? name : '???'}</b><small>${k ? text : 'Noch nicht gefunden'}</small>${k > 1 ? `<em>×${k}</em>` : ''}</div>`; }).join('')}</div>
    <p class="satz mittig unten">Volle Reihe: ${kurz(FUNDSTUECK.reihe)} und ${OBJEKTE[o.deko].name} für deine Farm. Doppeltes wird zu Sternenstaub.</p></div>`; }), 1);
}
function traenke(s: Stand) {
  return `<p class="satz mittig oben staubzeile">${icon('staub')}<b>${zahl(s.staub)} Sternenstaub</b> Du bekommst ihn für Tagesaufgaben, Herzen und doppelte Fundstücke.</p>` + seiten('traenke', (Object.keys(TRAENKE) as Trank[]).map((t) => { const i = TRAENKE[t], da = s.traenke[t] ?? 0, zu = Math.max(TRANK_AB, i.ab) > s.stufe; return `<div class="trank angebot ${zu ? 'zu' : ''}">${icon(i.bild, 'gross')}<b>${i.name}</b><small>${zu ? `ab Level ${i.ab}` : i.text.replace('{n}', String(i.male))}</small>${zu ? '' : `<em>${da ? `wirkt noch ${da} Mal` : ''}</em>${knopf('brauen', `${i.staub}${icon('staub')}`, s.staub >= i.staub && da + i.male <= i.male * TRANK_VOLL, `data-t="${t}" aria-label="${i.name} brauen"`)}`}</div>`; }), 5, 'fuenf');
}
export function dorfFenster(wohin?: Seite): Fenster {
  const s0 = spiel.stand; freund = null; dank = ''; aktiv = wohin ?? (freundeZahl(s0) ? 'freunde' : projektVoll(s0) ? 'bau' : reihenZahl(s0) ? 'sammlung' : aktiv);
  const f: Fenster = {
    id: 'dorf', get titel() { return aktiv === 'freunde' && freund !== null ? BESUCHER[freund] : DORF_NAME; }, marke: () => [spiel.stand.staub, FREUNDE.map((_, i) => spiel.stand.freunde[i].ab <= spiel.jetzt())],
    html() {
      const s = spiel.stand, j = spiel.jetzt(); if (aktiv === 'freunde' && freund !== null) return einFreund(s, j, freund);
      return reiter([['freunde', 'Freunde' + punkt(freundeZahl(s))], ['bau', 'Dorfbau' + punkt(projektVoll(s))], ['sammlung', 'Sammlung' + punkt(reihenZahl(s))], ['traenke', 'Zaubertränke']], aktiv) + (aktiv === 'freunde' ? freunde(s, j) : aktiv === 'bau' ? bau(s) : aktiv === 'sammlung' ? sammlung(s) : traenke(s));
    },
    klick(tu, b, von) {
      const i = Number(b.dataset.i);
      if (tu === 'reiter') { aktiv = b.dataset.k as Seite; freund = null; ui.neu(); }
      if (tu === 'hin') hinfahren();
      if (tu === 'freund') { freund = i; dank = ''; ui.neu(); }
      if (tu === 'zurueck') { freund = null; ui.neu(); }
      if (tu === 'herz') { const e = spiel.tu({ art: 'herzHolen', wer: i }); if (e.ok) { freund = i; dank = ''; ui.anfang('sagt' + i); ui.gewinn(e, von); ui.neu(); } }
      if (tu === 'gabe' && freund !== null) {
        const w = b.dataset.w as Ware, vor = spiel.stand.freunde[freund].p, e = ui.hergeben({ art: 'schenken', wer: freund, ware: w });
        if (e.ok) { const lieb = FREUNDE[freund].liebt.includes(w); dank = `„${lieb ? FREUNDE[freund].dank : 'Oh, danke! Wie lieb, dass du an mich denkst.'}“`; ui.plusHerz(e.stand.freunde[freund].p - vor, von); ui.neu(); if (lieb) klang.spiele('herz'); }
      }
      if (tu === 'korb') { const e = ui.hergeben({ art: 'korbFuellen', ware: b.dataset.w as Ware }); if (e.ok) { ui.gewinn(e, von); if (e.splitter > 0) ui.melden('Ein Korb ist voll! Das Dorf bedankt sich.'); } }
      if (tu === 'feiern') { const p = projekt(spiel.stand)!, e = spiel.tu({ art: 'projektFeiern' }); if (e.ok) { ui.gewinn(e, von); ui.schliessen(); ui.oeffnen(projektFest(p)); } }
      if (tu === 'reihe') { const r = b.dataset.r as Fundort, e = spiel.tu({ art: 'reiheHolen', reihe: r }); if (e.ok) { ui.gewinn(e, von); ui.melden(`${OBJEKTE[FUNDORTE[r].deko].name} liegt im Laden unter „Deko“ für dich bereit.`); } }
      if (tu === 'brauen') { const t = b.dataset.t as Trank; if (spiel.tu({ art: 'brauen', trank: t }).ok) ui.melden(`${TRAENKE[t].name} gebraut! Er wirkt ab sofort.`); }
    },
  };
  return f;
}
/** kleines Fest nach einem fertigen Projekt */
function projektFest(p: (typeof PROJEKTE)[number]): Fenster {
  return {
    id: 'dorffest', titel: 'Das Dorf feiert!',
    html: () => `<div class="geschafft">${bild(p.wer, 100, 150)}<div class="sprech"><b>${p.name}</b><br>„${p.fertig}“</div>${objektBild(p.deko, 130, 150)}</div><p class="satz mittig oben"><b>Ab jetzt für immer:</b> ${VORTEIL[p.vorteil].text}<br>${OBJEKTE[p.deko].name} liegt im Laden unter „Deko“ für dich bereit.</p><div class="fuss mitte">${knopf('fertig', 'Wie schön!')}</div>`,
    klick(tu) { if (tu === 'fertig') ui.oeffnen(dorfFenster('bau')); },
  };
}
