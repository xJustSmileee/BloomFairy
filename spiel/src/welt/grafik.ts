// Bilder nach Bedarf laden. Es kommt nur in den Speicher, was auf der Farm wirklich zu sehen ist.
import Phaser from 'phaser';
import liste from '../grafik.json';
export type Bild = Phaser.GameObjects.Image;
export interface Grafik { anker: number[]; groesse: number[]; mass: number; sichtbar: number[] }
export const G = liste as Record<string, Grafik>;
export const datei = (n: string) => `grafik/${n}.webp`;
const wartend = new Map<string, (() => void)[]>();
export function holen(s: Phaser.Scene, name: string, dann: () => void) {
  if (s.textures.exists(name)) { dann(); return; }
  const w = wartend.get(name); if (w) { w.push(dann); return; }
  wartend.set(name, [dann]);
  // Kam das Bild nicht an (schlechtes Netz), nach einer Pause noch einmal versuchen. Sonst bliebe hier für immer eine Lücke.
  let versuch = 0; const fehlt = (f: { key: string }) => { if (f.key === name) setTimeout(() => { if (!s.textures.exists(name)) { s.load.image(name, datei(name)); if (!s.load.isLoading()) s.load.start(); } }, Math.min(20000, 1000 * 2 ** versuch++)); };
  s.load.on('loaderror', fehlt);
  s.load.once(`filecomplete-image-${name}`, () => { s.load.off('loaderror', fehlt); const l = wartend.get(name) ?? []; wartend.delete(name); for (const f of l) f(); });
  s.load.image(name, datei(name)); if (!s.load.isLoading()) s.load.start();
}
/** trifft der Finger wirklich gemalte Stellen? Durchsichtige Ecken lassen ihn durch. */
export function trifftBild(im: Bild, x: number, y: number) {
  const n = im.getData('name') as string, g = G[n]; if (!g || !im.visible || im.texture.key !== n) return false;
  const s = Math.abs(im.getData('my') as number), k = im.scaleX < 0 ? -1 : 1, qx = (x - im.x) * k / s + g.anker[0], qy = (y - im.y) / s + g.anker[1], [l, o, r, u] = g.sichtbar;
  if (qx < l || qx > r || qy < o || qy > u) return false;
  return [[0, 0], [-7, 0], [7, 0], [0, -7], [0, 7]].some(([a, b]) => (im.scene.textures.getPixelAlpha(Math.round(qx + a / s), Math.round(qy + b / s), n) ?? 0) > 60);
}
/** gibt einem Bild eine Grafik mit ihrem Anker. mass = zusätzliche Größe, spiegel = seitenverkehrt */
export function gib(im: Bild, name: string, mass = 1, spiegel = false): Bild {
  const g = G[name]; if (!g) { console.warn('Grafik fehlt:', name); return im.setTexture('leer'); }
  im.setData('name', name); im.setOrigin(g.anker[0] / g.groesse[0], g.anker[1] / g.groesse[1]);
  const m = g.mass * mass; im.setData('mx', spiegel ? -m : m).setData('my', m);
  if (im.scene.textures.exists(name)) return im.setTexture(name).setScale(spiegel ? -m : m, m);
  im.setTexture('leer').setScale(spiegel ? -m : m, m);
  const s = im.scene; holen(s, name, () => { if (im.active && im.getData('name') === name) im.setTexture(name); });
  return im;
}
/** Von manchen Tieren gibt es mehrere gemalte Charaktere (huhn_1, huhn_2 ...). Das wievielte Tier, so sieht es immer aus. */
export function tierBild(art: string, i: number) { let n = 0; while (G[`${art}_${n + 1}`]) n++; return n ? `${art}_${i % n + 1}` : art; }
