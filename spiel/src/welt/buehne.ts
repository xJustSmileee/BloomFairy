// Was Farm und Dorf gemeinsam haben: Kamera, Bildtakt und kleine Effekte.
import Phaser from 'phaser';
import type { Kamera } from './kamera';
export abstract class Buehne extends Phaser.Scene {
  kamera!: Kamera; /** Fotomodus: keine Sprechblasen, Antippen tut nichts */ still = false; protected dpr = 1; private wach = 0;
  protected messen() { this.dpr = this.scale.width / innerWidth; }
  wecken() { this.wach = performance.now(); }
  /** am Anfang jedes Bildschritts: Kamera bewegen und den Bildtakt regeln */
  protected blick(dt: number) {
    const bewegt = this.kamera.schritt(dt); if (bewegt) this.wecken();
    // ruhig 30 Bilder pro Sekunde, bei Berührung und Bewegung 60
    const soll = performance.now() - this.wach < 1500 ? 60 : 30, loop = this.game.loop as unknown as { fpsLimit: number; hasFpsLimit: boolean; _limitRate: number };
    if (loop.fpsLimit !== soll) { loop.fpsLimit = soll; loop.hasFpsLimit = true; loop._limitRate = 1000 / soll - 6; } // etwas Luft: Der Bildschirm ist nie ganz pünktlich, sonst fiele beim Bewegen jedes zweite Bild aus
    const c = this.cameras.main, fein = this.kamera.zoom * this.dpr, rund = (v: number) => Math.round(v * fein) / fein; c.setZoom(fein); c.centerOn(rund(this.kamera.x), rund(this.kamera.y)); // immer um ganze Bildpunkte schieben, sonst flimmern feine Linien
  }
  funken(x: number, y: number, n = 7) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, s = this.add.image(x, y, 'funke').setDepth(50000).setScale(.2 + Math.random() * .4).setBlendMode('ADD');
      this.tweens.add({ targets: s, x: x + Math.cos(a) * (20 + Math.random() * 40), y: y + Math.sin(a) * 24 - 20 - Math.random() * 25, alpha: 0, angle: 90, duration: 450 + Math.random() * 350, ease: 'Quad.Out', onComplete: () => s.destroy() });
    }
  }
  woelkchen(x: number, y: number, tiefe: number, mass = 1.1) {
    const r = this.add.image(x + Math.random() * 8 - 4, y, 'wolke').setDepth(tiefe).setScale(.35).setAlpha(.75);
    this.tweens.add({ targets: r, y: y - 60 - Math.random() * 25, x: r.x + 14 + Math.random() * 18, scale: mass, alpha: 0, duration: 1900, onComplete: () => r.destroy() });
  }
}
