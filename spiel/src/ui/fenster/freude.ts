// Tagesgeschenk, Glücksrad und Erfolge in einem Fenster.
import { ERFOLG_LOHN, ERFOLGE, RAD, geschenke, type ErfolgArt, type Preis } from '../../regeln/daten';
import { erfolgStufe, erfolgeOffen } from '../../regeln/teile/belohnungen';
import type { Stand } from '../../regeln/kern';
import { spiel } from '../../spiel';
import { icon, knopf, reiter, seiten, zahl } from '../bausteine';
import type { Fenster } from '../fenster';
import { ui } from '../ui';
let aktiv = 'geschenk', winkel = 0;
/** Bild und Zahl für jeden Teil eines Preises */
export const preisTeile = (p: Preis): [string, number][] => ([['muenze', p.muenzen], ['splitter', p.splitter], ['eichenbrett', p.material], ['stern', p.ep]] as [string, number | undefined][]).filter((x): x is [string, number] => !!x[1]);
/** so viel wartet gerade auf den Spieler */
export const freudeZahl = (s: Stand, jetzt: number) => Number(s.geschenk.ab <= jetzt) + Number(s.rad.ab <= jetzt) + erfolgeOffen(s).length;
const punkt = (an: boolean) => (an ? ' <i class="neu-punkt"></i>' : '');
export function freudeFenster(): Fenster {
  const s0 = spiel.stand, j0 = spiel.jetzt(); aktiv = s0.geschenk.ab <= j0 ? 'geschenk' : s0.rad.ab <= j0 ? 'rad' : erfolgeOffen(s0).length ? 'erfolge' : aktiv;
  return {
    id: 'freude', titel: 'Geschenke', marke: () => [spiel.stand.geschenk.ab <= spiel.jetzt(), spiel.stand.rad.ab <= spiel.jetzt(), erfolgeOffen(spiel.stand).length],
    html() {
      const s = spiel.stand, j = spiel.jetzt(), g = s.geschenk.ab <= j, r = s.rad.ab <= j, kopf = reiter([['geschenk', 'Tagesgeschenk' + punkt(g)], ['rad', 'Glücksrad' + punkt(r)], ['erfolge', 'Erfolge' + punkt(erfolgeOffen(s).length > 0)]], aktiv);
      if (aktiv === 'geschenk') {
        const l = geschenke(s.stufe), heute = s.geschenk.tag % l.length;
        return kopf + `<div class="tage">${l.map((p, i) => `<div class="tag ${i < heute ? 'weg' : i === heute ? (g ? 'heute' : 'naechster') : ''}"><small>${i < heute ? 'geöffnet' : i === heute ? (g ? 'Heute' : 'Als Nächstes') : `Geschenk ${i + 1}`}</small>${i < heute ? icon('haken', 'gross') : preisTeile(p).map(([n, k]) => `<div>${icon(n)}<b>${zahl(k)}</b></div>`).join('')}</div>`).join('')}</div>
          <div class="fuss mitte">${g ? knopf('geschenk', 'Auspacken') : `<p class="satz mittig">Das nächste Geschenk wartet in <b data-rest="${s.geschenk.ab}"></b>. Es läuft dir nicht weg.</p>`}</div>`;
      }
      if (aktiv === 'rad') return kopf + `<div class="radraum"><div class="radrahmen"><div class="rad" style="transform:rotate(${winkel}deg)">${RAD.map((f, i) => { const [n, k] = preisTeile(f.preis(s.stufe))[0]; return `<div style="transform:rotate(${i * 45}deg)">${icon(n)}<b>${zahl(k)}</b></div>`; }).join('')}</div><i class="zeiger"></i><i class="nabe"></i></div>
        <div class="radtext"><h3>Dreh das Glücksrad!</h3><p>Einmal am Tag, immer gratis. Du gewinnst jedes Mal etwas.</p>${r ? knopf('drehen', 'Drehen') : `<p>Wieder bereit in<br><b data-rest="${s.rad.ab}"></b></p>`}</div></div>`;
      const l = (Object.keys(ERFOLGE) as ErfolgArt[]).map((id, i) => ({ id, i, hat: s.erfolge[id] ?? 0, kann: erfolgStufe(s, id) })).sort((a, b) => Number(b.kann > b.hat) - Number(a.kann > a.hat) || Number(a.hat > 2) - Number(b.hat > 2) || a.i - b.i);
      return kopf + seiten('erfolge', l.map(({ id, hat, kann }) => {
        const e = ERFOLGE[id], ziel = e.ziele[Math.min(2, hat)], n = Math.min(ziel, s.zaehler[id] ?? 0), fertig = hat > 2;
        return `<div class="erfolg ${kann > hat ? 'offen' : ''}"><div class="kopfzeile"><b>${e.name}</b><span>${[0, 1, 2].map((i) => icon('stern', i < hat ? '' : 'matt')).join('')}</span></div><small>${fertig ? 'Alles geschafft!' : e.text.replace('{n}', zahl(ziel))}</small>${kann > hat ? knopf('erfolg', `${ERFOLG_LOHN[hat]}${icon('splitter')} abholen`, true, `data-id="${id}"`) : fertig ? '' : `<div class="stand-zeile"><span class="balken"><i style="width:${n / ziel * 100}%"></i></span><em>${zahl(n)}</em></div>`}</div>`;
      }), 6, 'sechs');
    },
    klick(tu, b, von) {
      if (tu === 'reiter') { aktiv = b.dataset.k!; ui.neu(); }
      if (tu === 'geschenk') { const e = spiel.tu({ art: 'geschenkHolen' }); if (e.ok) ui.gewinn(e, von); }
      if (tu === 'erfolg') { const e = spiel.tu({ art: 'erfolgHolen', id: b.dataset.id as ErfolgArt }); if (e.ok) ui.gewinn(e, von); }
      if (tu === 'drehen') {
        const e = spiel.tu({ art: 'radDrehen' }); if (!e.ok) return; // der Gewinn steht fest, das Rad dreht sich nur noch dorthin
        const r = document.querySelector<HTMLElement>('#fenster .rad'), ziel = -e.stand.rad.feld * 45; winkel += 5 * 360 + ((ziel - winkel) % 360 + 360) % 360;
        if (!r) { ui.gewinn(e, von); return; }
        r.getBoundingClientRect(); r.style.transition = 'transform 3.4s cubic-bezier(.15,.6,.15,1)'; r.style.transform = `rotate(${winkel}deg)`;
        setTimeout(() => ui.gewinn(e, von), 3500);
      }
    },
  };
}
