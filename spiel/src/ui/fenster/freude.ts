// Tagesgeschenk (jedes siebte Mal mit Glücksrad), Aufgaben und Erfolge in einem Fenster.
import { AUFGABEN, ERFOLG_LOHN, ERFOLGE, OBJEKTE, RAD, SAISON, SAISON_ZIELE, SAISONS, TAGE, WOCHE, geschenke, radTag, saisonVon, type ErfolgArt, type Preis, type Saison } from '../../regeln/daten';
import { erfolgStufe, erfolgeOffen } from '../../regeln/teile/belohnungen';
import type { Stand, Wochenziel } from '../../regeln/kern';
import { spiel } from '../../spiel';
import { geschafft, saisonOffen, tageFertig, wocheFertig } from '../../regeln/teile/aufgaben';
import { haus, icon, knopf, reiter, seiten, zahl } from '../bausteine';
import type { Fenster } from '../fenster';
import { ui } from '../ui';
let aktiv = 'geschenk', winkel = 0, dreht = false;
/** Bild und Zahl für jeden Teil eines Preises */
export const preisTeile = (p: Preis): [string, number][] => ([['muenze', p.muenzen], ['splitter', p.splitter], ['eichenbrett', p.material], ['stern', p.ep], ['staub', p.staub]] as [string, number | undefined][]).filter((x): x is [string, number] => !!x[1]);
/** wartet das Tagesgeschenk? Nur dafür gibt es eine rote Zahl. */
export const geschenkDa = (s: Stand, jetzt: number) => s.geschenk.ab <= jetzt;
/** Aufgaben, Jahreszeit und Erfolge melden sich leise mit einem goldenen Punkt */
export const freudeOffen = (s: Stand) => erfolgeOffen(s).length + wocheZahl(s) + heuteZahl(s) > 0 || SAISONS.some((q) => saisonOffen(s, q));
const wocheZahl = (s: Stand) => (s.woche?.aufgaben ?? []).filter((a) => !a.geholt && geschafft(s, a) >= a.ziel).length + Number(wocheFertig(s));
const heuteZahl = (s: Stand) => (s.tage?.aufgaben ?? []).filter((a) => !a.geholt && geschafft(s, a) >= a.ziel).length + Number(tageFertig(s));
const BILD: Record<string, string> = { ernte: 'weizen', tiere: 'ei', waren: 'brot', auftraege: 'schnecke', besucher: 'herz', muenzen: 'muenze', truhen: 'truhe', fruechte: 'apfel', verkauft: 'laden', kisten: 'schiff', fische: 'angel', graben: 'spitzhacke', verschenkt: 'geschenk' };
/** eine Aufgabe mit Fortschritt und Knopf */
const zielKarte = (s: Stand, a: Wochenziel, i: number, tu: string) => { const g = geschafft(s, a), da = g >= a.ziel && !a.geholt; return `<div class="ziel ${a.geholt ? 'weg' : da ? 'offen' : ''}">${icon(BILD[a.id])}<div><b>${((AUFGABEN[a.id] as { text: string; eins?: string }).eins && a.ziel === 1 ? (AUFGABEN[a.id] as { eins?: string }).eins! : AUFGABEN[a.id].text).replace('{n}', zahl(a.ziel))}</b>${da || a.geholt ? '' : `<div class="stand-zeile"><span class="balken"><i style="width:${g / a.ziel * 100}%"></i></span><em>${zahl(g)}</em></div>`}</div>${a.geholt ? icon('haken', 'haken') : da ? knopf(tu, 'Abholen', true, `data-i="${i}"`) : ''}</div>`; };
export const kurz = (p: Preis) => preisTeile(p).map(([n, k]) => `${zahl(k)}${icon(n)}`).join(' ');
const punkt = (an: boolean, k = 'leise') => (an ? ` <i class="neu-punkt ${k}"></i>` : '');
/** das siebte Geschenk: die feste Zugabe und ein Dreh am Rad */
const RADRAUM = (s: Stand) => `<div class="radraum"><div class="radrahmen"><div class="rad" style="transform:rotate(${winkel}deg)">${RAD.map((f, i) => { const [n, k] = preisTeile(f.preis(s.stufe))[0]; return `<div style="transform:rotate(${i * 45}deg)">${icon(n)}<b>${zahl(k)}</b></div>`; }).join('')}</div><i class="zeiger"></i><i class="nabe"></i></div>
        <div class="radtext"><h3>Dein siebtes Geschenk!</h3><p>Dreh das Glücksrad. Du gewinnst jedes Mal etwas und bekommst <span class="ganz">${kurz(geschenke(s.stufe)[6])}</span> dazu.</p>${knopf('drehen', 'Drehen', !dreht)}</div></div>`;
export function freudeFenster(): Fenster {
  const s0 = spiel.stand, j0 = spiel.jetzt(); aktiv = s0.geschenk.ab <= j0 ? 'geschenk' : heuteZahl(s0) ? 'heute' : wocheZahl(s0) ? 'woche' : SAISONS.some((q) => saisonOffen(s0, q)) ? 'saison' : erfolgeOffen(s0).length ? 'erfolge' : aktiv;
  return {
    id: 'freude', titel: 'Geschenke', marke: () => [spiel.stand.geschenk.ab <= spiel.jetzt(), erfolgeOffen(spiel.stand).length, wocheZahl(spiel.stand), heuteZahl(spiel.stand)],
    html() {
      const s = spiel.stand, j = spiel.jetzt(), g = s.geschenk.ab <= j, kopf = reiter([['geschenk', 'Geschenk' + punkt(g, '')], ['heute', 'Heute' + punkt(heuteZahl(s) > 0)], ['woche', 'Woche' + punkt(wocheZahl(s) > 0)], ['saison', SAISON[saisonVon(j)].name + punkt(SAISONS.some((q) => saisonOffen(s, q)))], ['erfolge', 'Erfolge' + punkt(erfolgeOffen(s).length > 0)]], aktiv);
      if (aktiv === 'geschenk' && (dreht || (g && radTag(s.geschenk.tag)))) return kopf + RADRAUM(s);
      if (aktiv === 'geschenk') {
        const l = geschenke(s.stufe), heute = s.geschenk.tag % l.length;
        return kopf + `<div class="tage">${l.map((p, i) => `<div class="tag ${radTag(i) || preisTeile(p).length > 1 ? 'doppelt' : ''} ${i < heute ? 'weg' : i === heute ? (g ? 'heute' : 'naechster') : ''}"><small>${i < heute ? 'geöffnet' : i === heute ? (g ? 'Heute' : 'Als Nächstes') : `Geschenk ${i + 1}`}</small>${i < heute ? icon('haken', 'gross') : (radTag(i) ? `<div>${icon('gluecksrad')}<b>Glücksrad</b></div>` : '') + preisTeile(p).map(([n, k]) => `<div>${icon(n)}<b>${zahl(k)}</b></div>`).join('')}</div>`).join('')}</div>
          <div class="fuss mitte">${g ? knopf('geschenk', 'Auspacken') : `<p class="satz mittig">Das nächste Geschenk wartet in <b data-rest="${s.geschenk.ab}"></b>. Es läuft dir nicht weg.</p>`}</div>`;
      }
      if (aktiv === 'heute') {
        const w = s.tage; if (!w) return kopf + `<p class="leer">Ab Level ${TAGE.ab} gibt es jeden Morgen drei kleine Aufgaben.</p>`; const n = w.aufgaben.filter((a) => a.geholt).length;
        return kopf + `<div class="wochenliste heute">${w.aufgaben.map((a, i) => zielKarte(s, a, i, 'heute')).join('')}<div class="ziel bonus"><div><b>${w.alle ? 'Alles geschafft! Genieß den Tag.' : `Alle drei (${n} von ${w.aufgaben.length} abgeholt)`}</b><br>${w.alle ? '' : kurz(TAGE.alle(s.stufe))}</div>${tageFertig(s) ? knopf('tage', 'Abholen') : ''}</div></div><p class="satz mittig unten">Je Aufgabe: ${kurz(TAGE.lohn(s.stufe))}. Neue Aufgaben in <b data-rest="${w.bis}"></b>. Fertiges wird dir immer gutgeschrieben.</p>`;
      }
      if (aktiv === 'woche') {
        const w = s.woche; if (!w) return kopf + `<p class="leer">Ab Level ${WOCHE.ab} gibt es jede Woche fünf neue Aufgaben.</p>`;
        const n = w.aufgaben.filter((a) => a.geholt).length;
        return kopf + `<div class="wochenliste">${w.aufgaben.map((a, i) => zielKarte(s, a, i, 'aufgabe')).join('')}
          <div class="ziel bonus"><div><b>${w.alle ? 'Alle geschafft, prima!' : `Alle fünf (${n} von ${w.aufgaben.length} abgeholt)`}</b><br>${w.alle ? '' : kurz(WOCHE.alle(s.stufe))}</div>${wocheFertig(s) ? knopf('woche', 'Abholen') : ''}</div></div><p class="satz mittig unten">Je Aufgabe: ${kurz(WOCHE.lohn(s.stufe))}. Neue Aufgaben in <b data-rest="${w.bis}"></b>. Fertiges wird dir immer gutgeschrieben.</p>`;
      }
      if (aktiv === 'saison') {
        const jetzt = saisonVon(j), folge = [...SAISONS.slice(SAISONS.indexOf(jetzt)), ...SAISONS.slice(0, SAISONS.indexOf(jetzt))];
        return kopf + seiten('saison', folge.map((q) => {
          const i = SAISON[q], p = s.saison.punkte[q] ?? 0, g = s.saison.geholt[q] ?? 0, offen = saisonOffen(s, q), ende = SAISON_ZIELE.at(-1)!.punkte;
          return `<div class="fest"><div class="festkopf">${icon(i.zeichen)}<h3>${i.name}: ${zahl(p)} ${i.mehrzahl}</h3>${offen ? knopf('saison', 'Abholen', true, `data-q="${q}"`) : ''}</div><div class="leiter">${SAISON_ZIELE.map((z, k) => { const preis = z.preis(s.stufe, i.deko); return `<div class="sprosse ${k < g ? 'weg' : k === g ? 'dran' : ''}">${k < g ? icon('haken') : (preis.deko ? haus(preis.deko, 46, 50) : '') + preisTeile(preis).slice(0, preis.deko ? 1 : 2).map(([n, m]) => `<div>${icon(n)}<br>${zahl(m)}</div>`).slice(preis.deko ? 1 : 0).join('')}<em>${zahl(z.punkte)}</em></div>`; }).join('')}</div><span class="balken"><i style="width:${Math.min(100, p / ende * 100)}%"></i></span>
            <p class="satz mittig unten">${q === jetzt ? `${i.mehrzahl} bekommst du nebenbei: Bestellungen, Besucher, Schiff, Truhen, Wochenaufgaben.` : `Das ${i.name} kommt wieder. Deine ${i.mehrzahl} bleiben dir. ${OBJEKTE[i.deko].name} zu gewinnen.`}</p></div>`;
        }), 1);
      }
      const l = (Object.keys(ERFOLGE) as ErfolgArt[]).map((id, i) => ({ id, i, hat: s.erfolge[id] ?? 0, kann: erfolgStufe(s, id) })).sort((a, b) => Number(b.kann > b.hat) - Number(a.kann > a.hat) || Number(a.hat > 2) - Number(b.hat > 2) || a.i - b.i);
      return kopf + seiten('erfolge', l.map(({ id, hat, kann }) => {
        const e = ERFOLGE[id], ziel = e.ziele[Math.min(2, hat)], n = Math.min(ziel, s.zaehler[id] ?? 0), fertig = hat > 2;
        return `<div class="erfolg ${kann > hat ? 'offen' : ''}"><div class="kopfzeile"><b>${e.name}</b><span>${[0, 1, 2].map((i) => icon('stern', i < hat ? '' : 'matt')).join('')}</span></div><small>${fertig ? 'Alles geschafft!' : e.text.replace('{n}', zahl(ziel))}</small>${kann > hat ? knopf('erfolg', `${ERFOLG_LOHN[hat]}${icon('splitter')} abholen`, true, `data-id="${id}"`) : fertig ? '' : `<div class="stand-zeile"><span class="balken"><i style="width:${n / ziel * 100}%"></i></span><em>${zahl(n)}</em></div>`}</div>`;
      }), 6, 'sechs');
    },
    klick(tu, b, von) {
      if (tu === 'reiter') { if (dreht) return; aktiv = b.dataset.k!; ui.neu(); }
      if (tu === 'geschenk') { const e = spiel.tu({ art: 'geschenkHolen' }); if (e.ok) ui.gewinn(e, von); }
      if (tu === 'aufgabe' || tu === 'woche') { const e = spiel.tu(tu === 'woche' ? { art: 'wocheHolen' } : { art: 'aufgabeHolen', i: Number(b.dataset.i) }); if (e.ok) ui.gewinn(e, von); }
      if (tu === 'heute' || tu === 'tage') { const e = spiel.tu(tu === 'tage' ? { art: 'tageHolen' } : { art: 'heuteHolen', i: Number(b.dataset.i) }); if (e.ok) ui.gewinn(e, von); }
      if (tu === 'saison') { const q = b.dataset.q as Saison, vor = spiel.stand.kiste[SAISON[q].deko] ?? 0, e = spiel.tu({ art: 'saisonHolen', saison: q }); if (e.ok) { ui.gewinn(e, von); if ((e.stand.kiste[SAISON[q].deko] ?? 0) > vor) ui.melden(`${OBJEKTE[SAISON[q].deko].name} liegt im Laden unter „Deko“ für dich bereit.`); } }
      if (tu === 'erfolg') { const e = spiel.tu({ art: 'erfolgHolen', id: b.dataset.id as ErfolgArt }); if (e.ok) ui.gewinn(e, von); }
      if (tu === 'drehen') {
        if (dreht) return; dreht = true; const e = spiel.tu({ art: 'geschenkHolen' }); if (!e.ok) { dreht = false; return; } // der Gewinn steht fest, das Rad dreht sich nur noch dorthin
        const r = document.querySelector<HTMLElement>('#fenster .rad'), ziel = -e.stand.rad.feld * 45; winkel += 5 * 360 + ((ziel - winkel) % 360 + 360) % 360;
        if (!r) { dreht = false; ui.gewinn(e, von); return; }
        r.getBoundingClientRect(); r.style.transition = 'transform 3.4s cubic-bezier(.15,.6,.15,1)'; r.style.transform = `rotate(${winkel}deg)`;
        setTimeout(() => ui.gewinn(e, von), 3500); setTimeout(() => { dreht = false; ui.neu(); }, 5200);
      }
    },
  };
}
