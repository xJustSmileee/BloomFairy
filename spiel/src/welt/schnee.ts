// Schneeflocken in drei Tiefen: hinten viele kleine und langsame, vorn wenige große und weiche.
// Jede schaukelt für sich, alle spüren denselben Wind. Unten auf der Wiese schmelzen sie weg, statt durch das ganze Bild zu fallen.
import type Phaser from 'phaser';
import type { Buehne } from './buehne';
interface Flocke { im: Phaser.GameObjects.Image; tief: number; x: number; y: number; px: number; v: number; amp: number; takt: number; w: number; dreh: number; alter: number; leben: number }
/** Anteil, Größe in Bildschirmpunkten, Fall je Sekunde, Deckkraft, wie stark sie beim Schieben der Karte mitwandern */
const TIEFEN = [{ teil: .54, px: [3, 4.6], v: [20, 32], deck: .8, zug: .92, farbe: 0xe9f2ff }, { teil: .34, px: [5.2, 8], v: [34, 52], deck: .92, zug: 1, farbe: 0xffffff }, { teil: .12, px: [11, 17], v: [62, 88], deck: .5, zug: 1.18, farbe: 0xffffff }];
const zw = ([a, b]: number[]) => a + Math.random() * (b - a);
export class Schnee {
  private l: Flocke[] = []; private kx = NaN; private ky = 0; private kz = 0;
  constructor(farm: Buehne, menge = 210) {
    // zwei weiche Bällchen mit leicht unrundem Rand
    for (const [n, tupfen] of ([[[32, 32, 27, 1], [35, 30, 17, .5], [29, 35, 15, .4]], [[32, 32, 25, 1], [30, 29, 19, .5], [34, 35, 18, .4]]] as number[][][]).entries()) {
      if (farm.textures.exists('flocke' + n)) continue; const t = farm.textures.createCanvas('flocke' + n, 64, 64); if (!t) continue; const c = t.context;
      for (const [x, y, r, a] of tupfen) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,255,${.9 * a})`); g.addColorStop(.35, `rgba(255,255,255,${.72 * a})`); g.addColorStop(.7, `rgba(255,255,255,${.2 * a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }
      t.refresh();
    }
    for (let i = 0; i < menge; i++) {
      const r = (i * .618034) % 1, tief = r < TIEFEN[0].teil ? 0 : r < TIEFEN[0].teil + TIEFEN[1].teil ? 1 : 2, a = TIEFEN[tief];
      this.l.push({ im: farm.add.image(0, 0, 'flocke' + i % 2).setDepth(39500 + tief + (i % 2) * .5).setTint(a.farbe).setVisible(false), tief, x: 0, y: 0, px: 0, v: 0, amp: 0, takt: 0, w: 0, dreh: 0, alter: 0, leben: 0 });
    }
  }
  /** menge: 0 = nichts, 1 = dichtes Schneetreiben */
  schritt(zeit: number, s: number, k: { x: number; y: number; zoom: number }, menge: number) {
    const b = innerWidth, h = innerHeight, t = zeit / 1000, wind = 9 + 13 * Math.sin(t / 6.1) + 7 * Math.sin(t / 2.7 + 1), anzahl = this.l.length * menge;
    const fort = k.zoom === this.kz && !Number.isNaN(this.kx), dx = fort ? (k.x - this.kx) * k.zoom : 0, dy = fort ? (k.y - this.ky) * k.zoom : 0; this.kx = k.x; this.ky = k.y; this.kz = k.zoom;
    for (const [i, f] of this.l.entries()) {
      const a = TIEFEN[f.tief]; f.alter += s;
      if (f.alter >= f.leben) { // neue Flocke, irgendwo in der Luft. Beim ersten Mal versetzt, damit nicht alle zugleich kommen.
        if (i >= anzahl) { f.im.setVisible(false); continue; }
        const erste = !f.leben; f.leben = 4 + Math.random() * 5; f.alter = erste ? Math.random() * f.leben : 0; f.v = zw(a.v); f.px = zw(a.px); f.amp = (3 + Math.random() * 7) * (1 + f.tief * .35); f.takt = 1.3 + Math.random() * 1.5; f.w = Math.random() * 7; f.dreh = (Math.random() - .5) * 1.4;
        f.x = Math.random() * (b + 60) - 30; f.y = Math.random() * (h + 160) - 160; f.im.setVisible(true);
      }
      f.x += (wind * (.7 + f.tief * .3)) * s - dx * a.zug; f.y += f.v * (1 + .28 * Math.sin(t * f.takt * 2 + f.w)) * s - dy * a.zug;
      if (f.x < -30) f.x += b + 60; else if (f.x > b + 30) f.x -= b + 60; if (f.y > h + 20) f.y -= h + 40; else if (f.y < -170) f.y += h + 180;
      const x = f.x + Math.sin(t * f.takt + f.w) * f.amp;
      f.im.setPosition(k.x + (x - b / 2) / k.zoom, k.y + (f.y - h / 2) / k.zoom).setRotation(f.w + t * f.dreh).setScale(f.px * 1.5 / 64 / k.zoom).setAlpha(a.deck * Math.max(0, Math.min(1, f.alter / .9, (f.leben - f.alter) / .8)));
    }
  }
}
