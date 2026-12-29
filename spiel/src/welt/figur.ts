// Figuren und Blasen am Rand der Farm: Besucher, Karren, Botin.
import { G, gib, holen, type Bild } from './grafik';
import { bild } from './karte';
import type { Farm } from './szene';
/** alles am Rand liegt vor der Farm, weiter vorn ist höher */
export const randTiefe = (y: number) => 30000 + (y + 2000) * .01;
/** Blase mit einer Ware darin */
export class Blase {
  private b: Bild; private s: Bild; private ware = '';
  constructor(private farm: Farm) { this.b = gib(farm.add.image(0, 0, 'leer'), 'blase').setDepth(44000).setVisible(false); this.s = farm.add.image(0, 0, 'leer').setDepth(44001).setVisible(false); }
  zeige(ware: string, x: number, y: number, zeit: number) {
    if (this.farm.still) ware = ''; if (ware !== this.ware) { this.ware = ware; this.b.setVisible(!!ware); this.s.setVisible(!!ware); if (ware) gib(this.s, ware, .58); }
    if (ware) { const q = y + Math.sin(zeit / 420) * 3; this.b.setPosition(x, q); this.s.setPosition(x, q - 35); }
  }
  weg() { this.b.destroy(); this.s.destroy(); }
}
/** läuft über Wegpunkte. name = Bild von vorn, name_h = Bild von hinten, dazu _geht = mitten im Schritt */
export class Figur {
  im: Bild; private schatten: Bild; private blase: Blase; private t = Math.random() * 6; private bildName = ''; private ziele: [number, number][] = []; private blick: [number, number] = [0, -1]; private lief = false;
  constructor(private farm: Farm, private name: string, public x: number, public y: number, private mass = 1, private tempo = .0013, private tiefe?: () => number) {
    this.im = farm.add.image(0, 0, 'leer'); this.schatten = farm.add.image(0, 0, 'schatten').setAlpha(.8).setScale(.34 * mass); this.blase = new Blase(farm); this.schau(0, -1); for (const n of [name + '_h', name + '_geht', name + '_h_geht']) if (G[n]) holen(farm, n, () => {});
  }
  /** Blickrichtung in Feldern. Es gibt nur zwei Bilder, gespiegelt werden daraus vier. */
  schau(dx: number, dy: number, schritt = false) {
    const quer = Math.abs(dx) >= Math.abs(dy), hinten = quer ? dx < 0 : dy > 0, b = hinten && G[this.name + '_h'] ? this.name + '_h' : this.name, n = schritt && G[b + '_geht'] && this.farm.textures.exists(b + '_geht') ? b + '_geht' : b, spiegel = quer ? dx < 0 : dy < 0;
    if (this.bildName !== n + spiegel) { this.bildName = n + spiegel; gib(this.im, n, this.mass, spiegel); }
  }
  geh(...z: [number, number][]) { this.ziele = z; }
  get steht() { return !this.ziele.length; }
  schritt(zeit: number, dt: number, ware = '') {
    const z = this.ziele[0]; let huepf = 0, neig = 0;
    if (z) { const dx = z[0] - this.x, dy = z[1] - this.y, w = Math.hypot(dx, dy), v = Math.min(w, dt * this.tempo); if (w < .02) this.ziele.shift(); else { this.x += dx / w * v; this.y += dy / w * v; this.blick = [dx, dy]; this.t += dt * .009; const geht = Math.sin(this.t) > 0; this.schau(dx, dy, geht); this.lief = true; huepf = Math.abs(Math.sin(this.t)) * 4; neig = Math.sin(this.t) * .03; } }
    else if (this.lief) { this.lief = false; this.schau(...this.blick); }
    else huepf = Math.max(0, Math.sin(zeit / 900 + this.t)) * 2;
    const p = bild(this.x, this.y), d = this.tiefe?.() ?? randTiefe(p.y); this.im.setPosition(p.x, p.y - huepf).setRotation(neig).setDepth(d); this.schatten.setPosition(p.x + 3, p.y + 1).setDepth(Math.min(d - .001, 29990)); this.blase.zeige(ware, p.x, p.y - 96 * this.mass, zeit);
  }
  weg() { this.im.destroy(); this.schatten.destroy(); this.blase.weg(); }
}
