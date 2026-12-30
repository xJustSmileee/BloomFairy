// Figuren und Blasen am Rand der Farm: Besucher, Karren, Botin.
import { G, gib, holen, type Bild } from './grafik';
import { bild } from './karte';
import type { Buehne } from './buehne';
/** alles am Rand liegt vor der Farm, weiter vorn ist höher */
export const randTiefe = (y: number) => 30000 + (y + 2000) * .01;
/** fertig = golden mit Haken: Hier kann man etwas abholen. Sonst weiß: ein Wunsch oder Hinweis. unten = so tief darf die Blase rutschen, wenn das Dach nicht im Bild ist. */
export interface BlasenArt { fertig?: boolean; zahl?: number; unten?: number; nr?: number }
/** Blase mit einer Ware darin. Liegt vor allen Gebäuden und bleibt aus jeder Entfernung gut lesbar. */
export class Blase {
  private teile?: { dunkel: Bild; hell: Bild; b: Bild; s: Bild; haken: Bild; zahl: Bild; n: Phaser.GameObjects.Text; schein: Phaser.GameObjects.Image }; private ware = ''; private fertig = false; private zahl = 0; private seit = 0; private glanz = -9999; private breit = 0;
  constructor(private farm: Buehne) {}
  private bauen() {
    const f = this.farm, neu = (n: string) => gib(f.add.image(0, 0, 'leer'), n);
    return { schein: f.add.image(0, 0, 'schein').setBlendMode('ADD').setTint(0xffd76a).setVisible(false), dunkel: neu('blase').setTintFill(0x3a2410).setAlpha(.38), hell: neu('blase').setTintFill(0xffffff), b: neu('blase'), s: neu('blase'), haken: neu('haken'), zahl: neu('zahl'), n: f.add.text(0, 0, '', { fontFamily: getComputedStyle(document.body).fontFamily, fontSize: '56px', fontStyle: '800', color: '#fff3d5' }).setOrigin(.5) };
  }
  zeige(ware: string, x: number, y: number, zeit: number, { fertig = false, zahl = 0, unten = y, nr = 0 }: BlasenArt = {}) {
    if (this.farm.still) ware = ''; if (!ware && !this.teile) return;
    const t = this.teile ??= this.bauen();
    if (ware !== this.ware || fertig !== this.fertig || zahl !== this.zahl) {
      if (!this.ware || fertig !== this.fertig || zahl > this.zahl) this.seit = zeit;
      this.ware = ware; this.fertig = fertig; this.zahl = zahl; const da = !!ware; t.dunkel.setVisible(da); t.hell.setVisible(da && fertig); t.b.setVisible(da); t.s.setVisible(da); t.haken.setVisible(da && fertig); t.zahl.setVisible(da && zahl > 1); t.n.setVisible(da && zahl > 1).setText(String(zahl));
      if (ware) { for (const im of [t.b, t.hell, t.dunkel]) gib(im, fertig ? 'blase_fertig' : 'blase'); gib(t.s, ware); }
    }
    if (!ware) { t.schein.setVisible(false); return; }
    // Größe in Bildschirmpunkten, damit man sie auch von weit weg erkennt und sie ganz nah nicht alles verdeckt
    const k = this.farm.kamera, z = k.zoom, px = fertig ? Math.min(94, Math.max(64, 106 * z)) : Math.min(68, Math.max(48, 70 * z)), hoch = px * .86 / z; this.breit = px / z;
    // Ist das Dach nicht im Bild, rutscht die Blase nach unten vor das Haus, aber nie davon weg
    if (unten > y) { y = Math.max(y, Math.min(unten, k.welt(0, 62).y + hoch)); const l = k.welt(12, 0).x + this.breit / 2, r = k.welt(innerWidth - 12, 0).x - this.breit / 2; x = Math.max(x - 60, Math.min(x + 60, Math.max(l, Math.min(r, x)))); }
    // Beim Erscheinen ein kleiner Schwung, danach nur ab und zu ein kleiner Hüpfer, jedes Haus zu seiner Zeit
    const a = Math.min(1, (zeit - this.seit) / 350), auf = a < .55 ? .85 + .23 * (a / .55) : 1.08 - .08 * ((a - .55) / .45), h = (zeit + nr * 1370) % 6000; y -= h < 480 ? Math.sin(h / 480 * Math.PI) * 4 / z : 0;
    const m = px / 64 / z * auf, d = 44000 + y * .01, setze = (im: Bild, dx: number, dy: number, g: number, tiefe: number) => im.setPosition(x + dx * m, y + dy * m).setScale((im.getData('mx') as number) * m * g).setDepth(d + tiefe);
    setze(t.dunkel, 0, 5, 1.1, -.0008); setze(t.hell, 0, 2, 1.08, -.0004); // heller Rand und weicher Schatten lösen die Blase vom bunten Haus dahinter
    setze(t.b, 0, 0, 1, 0); setze(t.s, fertig ? -4 : 0, -26, fertig ? .76 : .66, .002); setze(t.haken, 28, -41, 1.08, .004); setze(t.zahl, 28, -14, 1, .005); t.n.setPosition(x + 28 * m, y - 13.6 * m).setScale(m * (this.zahl > 9 ? .19 : .24)).setDepth(d + .006);
    const g = 1 - (zeit - this.glanz) / 1800; t.schein.setVisible(g > 0); if (g > 0) t.schein.setPosition(x, y - 25 * m).setScale(this.breit * 2.4 / t.schein.width).setAlpha(Math.min(1, g * 1.6)).setDepth(d - .0012);
  }
  /** kurzes Leuchten in dem Augenblick, in dem etwas fertig wird */
  blitz(zeit: number) { this.glanz = zeit; }
  /** Liegt der Finger auf der Blase? Etwas Luft drumherum, damit man sie leicht trifft. */
  trifft(x: number, y: number) { const b = this.teile?.b, r = 6 / this.farm.kamera.zoom; return !!this.ware && !!b && Math.abs(x - b.x) < this.breit * .56 + r && y < b.y + r && y > b.y - this.breit * .78 - r; }
  get ort() { const b = this.teile?.b; return this.ware && b ? { x: b.x, y: b.y - this.breit * .4 } : null; }
  weg() { if (this.teile) for (const o of Object.values(this.teile)) o.destroy(); this.teile = undefined; this.ware = ''; }
}
/** läuft über Wegpunkte. name = Bild von vorn, name_h = Bild von hinten, dazu _geht = mitten im Schritt */
export class Figur {
  im: Bild; private schatten: Bild; private blase: Blase; private t = Math.random() * 6; private bildName = ''; private ziele: [number, number][] = []; private blick: [number, number] = [0, -1]; private lief = false;
  constructor(private farm: Buehne, private name: string, public x: number, public y: number, private mass = 1, private tempo = .0013, private tiefe?: () => number) {
    this.im = farm.add.image(0, 0, 'leer'); this.schatten = farm.add.image(0, 0, 'schatten').setAlpha(.8).setScale(.34 * mass); this.blase = new Blase(farm); this.schau(0, -1); for (const n of [name + '_h', name + '_geht', name + '_h_geht']) if (G[n]) holen(farm, n, () => {});
  }
  /** Blickrichtung in Feldern. Es gibt nur zwei Bilder, gespiegelt werden daraus vier. */
  schau(dx: number, dy: number, schritt = false) {
    const quer = Math.abs(dx) >= Math.abs(dy), hinten = quer ? dx < 0 : dy > 0, b = hinten && G[this.name + '_h'] ? this.name + '_h' : this.name, n = schritt && G[b + '_geht'] && this.farm.textures.exists(b + '_geht') ? b + '_geht' : b, spiegel = quer ? dx < 0 : dy < 0;
    if (this.bildName !== n + spiegel) { this.bildName = n + spiegel; gib(this.im, n, this.mass, spiegel); }
  }
  trifftBlase(x: number, y: number) { return this.blase.trifft(x, y); }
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
