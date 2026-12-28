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
  s.load.once(`filecomplete-image-${name}`, () => { const l = wartend.get(name) ?? []; wartend.delete(name); for (const f of l) f(); });
  s.load.image(name, datei(name)); if (!s.load.isLoading()) s.load.start();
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
