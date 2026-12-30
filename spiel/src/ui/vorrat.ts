// Bilder in den Menüs und fliegende Waren: früh bereitlegen und bei schlechtem Netz noch einmal holen, statt eine Lücke zu zeigen.
import { WAREN } from '../regeln/daten';
import { datei, G } from '../welt/grafik';
/** Wartezeit vor dem nächsten Versuch: erst kurz, dann länger, höchstens 20 Sekunden */
export const pause = (versuch: number) => Math.min(20000, 1000 * 2 ** versuch);
const vorrat: HTMLImageElement[] = [];
/** Kommt ein Bild nicht an, bleibt es kurz unsichtbar und wird erneut geholt */
export function nachladen() {
  document.addEventListener('error', (e) => {
    const im = e.target; if (!(im instanceof HTMLImageElement) || !im.src) return;
    const n = Number(im.dataset.versuch ?? 0); im.dataset.versuch = String(n + 1); im.style.visibility = 'hidden';
    im.addEventListener('load', () => { im.style.visibility = ''; delete im.dataset.versuch; }, { once: true });
    setTimeout(() => { if (im.isConnected) im.src = im.src; }, pause(n));
  }, true);
}
/** Alle Waren und die wichtigsten Zeichen im Hintergrund laden, damit sie beim ersten Ernten sofort da sind */
export function bereitlegen(zuerst: string[] = []) {
  const l = [...new Set([...zuerst, 'muenze', 'stern', 'splitter', ...Object.keys(WAREN)])].map((n) => 's_' + n).filter((n) => G[n]);
  const weiter = () => {
    const n = l.shift(); if (!n) return; const im = new Image(); vorrat.push(im); let v = 0;
    im.onload = weiter; im.onerror = () => { setTimeout(() => { im.src = datei(n); }, pause(v++)); }; im.src = datei(n);
  };
  for (let i = 0; i < 4; i++) weiter();
}
