// Kleine HTML-Bausteine für alle Menüs.
import { eintraege, OBJEKTE, WAREN, type Menge, type Typ, type Ware } from '../regeln/daten';
import { hat, type Stand } from '../regeln/kern';
import { G, datei } from '../welt/grafik';
export const $ = (s: string) => document.querySelector<HTMLElement>(s)!;
export const icon = (n: string, k = '') => `<img class="icon ${k}" src="${datei('s_' + n)}" alt="" draggable="false">`;
export const zahl = (n: number) => n.toLocaleString('de-DE');
export const dauer = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000)); if (s < 60) return `${s} s`;
  if (s < 3600) return `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ''}`;
  const m = Math.ceil(s / 60), h = Math.floor(m / 60); return h < 24 ? `${h} h${m % 60 ? ` ${m % 60} min` : ''}` : `${Math.floor(h / 24)} T ${h % 24} h`;
};
export const menge = (w: Ware, n: number) => `${n} ${(n === 1 && WAREN[w].einzahl) || WAREN[w].name}`;
export const aufzaehlen = (m: Menge) => eintraege(m).map(([w, n]) => menge(w, n)).join(', ');
/** Kurze Wörter bleiben ganz, nur lange dürfen getrennt werden */
export const ganz = (t: string) => t.replace(/[^\s-]+-?/g, (w) => (w.length > 12 ? w : `<span class="ganz">${w}</span>`));
/** Gebäude aus seiner Grafik ausschneiden und einpassen */
export function haus(n: string, w: number, h: number) {
  const g = G[n]; if (!g) return ''; const { groesse: [gw, gh], sichtbar: [l, o, r, u] } = g, f = Math.min(w / (r - l), h / (u - o));
  return `<i class="haus" style="width:${(r - l) * f}px;height:${(u - o) * f}px;background:url(${datei(n)}) ${-l * f}px ${-o * f}px/${gw * f}px ${gh * f}px"></i>`;
}
/** Bild eines Dings für Laden und Übersicht */
export function objektBild(typ: Typ, w: number, h: number) {
  if (typ === 'gehege_huhn') return haus('gehege_hinten', w, h);
  if (OBJEKTE[typ].gruppe === 'gehege') return haus(typ + '_hinten', w, h);
  return haus(typ === 'haus' ? 'speicher' : G[typ] ? typ : G[typ + '_2'] ? typ + '_2' : 'baustelle_' + OBJEKTE[typ].b, w, h);
}
/** kleines Herz an Lieblingswaren, überall wo sie die Farm verlassen würden */
export const schutzHerz = (s: Stand, w: Ware) => (s.schutz.includes(w) ? icon('herz', 'liebt') : '');
export const posten = (s: Stand, m: Menge, weg = false) => `<div class="posten">${eintraege(m).map(([w, n]) => `<div class="${hat(s, w) >= n ? 'ok' : ''}">${icon(w)}<b>${hat(s, w)}/${n}</b>${weg ? schutzHerz(s, w) : ''}</div>`).join('')}</div>`;
/** Bilder mehrerer Waren, gleiche zusammengefasst: Brot ×2 */
export const warenBilder = (l: readonly Ware[], ab = 2) => [...new Set(l)].slice(0, 3).map((w) => { const n = l.filter((q) => q === w).length; return `<span class="mal">${icon(w)}${n >= ab ? `×${n}` : ''}</span>`; }).join('');
/** Seiten zum Wischen. Jede Seite hat pro Karten, darunter Punkte und an den Seiten Pfeile. */
export function seiten(name: string, karten: string[], pro: number, klasse = '') {
  const l: string[] = []; for (let i = 0; i < karten.length; i += pro) l.push(`<div class="seite ${klasse}">${karten.slice(i, i + pro).join('')}</div>`);
  if (l.length < 2) return `<div class="wischen" data-w="${name}">${l.join('')}</div>`;
  return `<div class="wischrahmen"><button class="pfeil links" data-blatt="-1" aria-label="Zurück"></button><div class="wischen" data-w="${name}">${l.join('')}</div><button class="pfeil rechts" data-blatt="1" aria-label="Weiter"></button></div><div class="punkte">${l.map(() => '<i></i>').join('')}</div>`;
}
export const knopf = (tu: string, text: string, an = true, mehr = '') => `<button class="knopf ${an ? '' : 'aus'}" data-tu="${tu}" ${mehr}>${text}</button>`;
export const reiter = (l: [string, string][], aktiv: string) => `<div class="reiter">${l.map(([k, t]) => `<button data-tu="reiter" data-k="${k}" class="${k === aktiv ? 'an' : ''}">${t}</button>`).join('')}</div>`;
