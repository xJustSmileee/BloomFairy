// Macht aus der Seite eine App: ohne Internet spielbar, auf dem Startbildschirm, neue Fassungen kommen von selbst.
import { ort } from '../spiel';
type Frage = Event & { prompt(): Promise<unknown> };
const n = navigator as Navigator & { standalone?: boolean };
/** Apple bietet keinen Knopf zum Installieren an, dort braucht es eine Anleitung */
export const apple = /iPhone|iPad|iPod/.test(n.userAgent) || (n.platform === 'MacIntel' && n.maxTouchPoints > 1) || (import.meta.env.DEV && location.search.includes('apple')); // ?apple zeigt beim Entwickeln die Anleitung
export const alsApp = () => n.standalone === true || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
let frage: Frage | null = null, dann: (() => void) | null = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); frage = e as Frage; dann?.(); dann = null; });
export const kannFragen = () => !!frage;
export async function installieren() { const f = frage; frage = null; await f?.prompt(); }
const gezeigt = () => { if (ort.endsWith('.dorf')) return true; try { return localStorage.getItem(ort + '.app') !== null; } catch { return true; } };
/** einmal beim ersten Start auf dem Handy, bevor das Spielen losgeht: die App hat ihren eigenen Spielstand */
export function beimStart(zeigen: () => void) {
  if (alsApp() || gezeigt()) return;
  const los = () => { if (gezeigt()) return; try { localStorage.setItem(ort + '.app', '1'); } catch { /* egal */ } zeigen(); };
  if (apple || frage) los(); else dann = los;
}
export function dienstStarten() {
  if (!import.meta.env.PROD || !('serviceWorker' in n)) return;
  const d = n.serviceWorker, gab = !!d.controller; let neu = false;
  // Eine neue Fassung wird erst übernommen, wenn das Spiel gerade nicht zu sehen ist. So reißt sie niemanden aus dem Spiel.
  d.addEventListener('controllerchange', () => { if (gab && !neu) { neu = true; location.reload(); } });
  const los = async () => { try {
    const r = await d.register('dienst.js', { updateViaCache: 'none' });
    document.addEventListener('visibilitychange', () => { if (document.hidden) r.waiting?.postMessage('wechseln'); else void r.update().catch(() => {}); });
  } catch { /* ohne sicheres Netz (https) läuft das Spiel trotzdem, nur nicht offline */ } };
  if (document.readyState === 'complete') void los(); else addEventListener('load', () => void los());
}
