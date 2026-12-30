// Tag und Nacht, Lichter, Wetter, Blätter und Schmetterlinge. Nur fürs Auge, die Regeln wissen davon nichts.
import type Phaser from 'phaser';
import { wahl } from '../einstellungen';
import { klang } from '../klang';
import { objekt } from '../regeln/daten';
import { spiel } from '../spiel';
import type { Buehne } from './buehne';
import { bild, mitte, wuerfel } from './karte';
import { Schnee } from './schnee';
type Im = Phaser.GameObjects.Image;
export type Jahreszeit = 'fruehling' | 'sommer' | 'herbst' | 'winter';
export const jahreszeit = (d = new Date()): Jahreszeit => (['winter', 'winter', 'fruehling', 'fruehling', 'fruehling', 'sommer', 'sommer', 'sommer', 'herbst', 'herbst', 'herbst', 'winter'] as const)[d.getMonth()];
/** ein Farmtag dauert 24 Minuten und beginnt bei jedem Spielstart am Morgen */
const TAG = 24 * 60_000, SCHLITZ = 7 * 60_000;
/** Zeitpunkt, Farbe, Dunkelheit */
const HIMMEL: [number, number, number][] = [[0, 0xfff0dc, 0], [.05, 0xffffff, 0], [.56, 0xffffff, 0], [.62, 0xffd2a4, .15], [.68, 0xb48fc4, .7], [.73, 0x6d7ccb, 1], [.9, 0x6d7ccb, 1], [.95, 0xd9a8bd, .4], [1, 0xfff0dc, 0]];
const misch = (a: number, b: number, t: number) => [16, 8, 0].reduce((n, s) => n | Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t) << s, 0);
const BLATT: Record<Jahreszeit, { bild: string; farben: number[]; n: number }> = { fruehling: { bild: 'blatt', farben: [0xffc4dd, 0xffe3ef, 0xffb0cf], n: 14 }, sommer: { bild: 'punkt', farben: [0xfffbe0, 0xffffff], n: 10 }, herbst: { bild: 'blatt', farben: [0xf08a2c, 0xd9542b, 0xf2c13a], n: 16 }, winter: { bild: 'punkt', farben: [0xffffff], n: 0 } };
interface Teil { im: Im; x: number; y: number; v: number; w: number; farbe: number }
/** so weit wurde die Uhr vorgedreht. Farm und Dorf haben dieselbe Uhrzeit und dasselbe Wetter. */
let vor = 0; const saat = Math.floor(Math.random() * 1e6);
/** andere Bühne als die Farm: wo dort Schmetterlinge fliegen und Lichter leuchten [x, y, Größe, Kraft] */
export interface Gegend { ort(): { x: number; y: number }; lichter(): [number, number, number, number][] }
export class Leben {
   private eile: { bis: number; tempo: number } | null = null;
  dunkel = 0; /** 'sonne', 'wolken' oder 'regen' */ wetter: 'sonne' | 'wolken' | 'regen' = 'sonne'; zeit: Jahreszeit = jahreszeit(); /** nur zum Prüfen */ fest: { tag?: number; wetter?: Leben['wetter'] } = {};
  private nacht: Im; private lichter: { im: Im; stark: number; w: number }[] = []; private regen: Teil[] = []; private blaetter: Teil[] = []; private schatten: Im[] = []; private falter: { im: Im; x: number; y: number; zx: number; zy: number; t: number }[] = []; private gluehen: Im[] = []; private nass = 0; private schnee?: Schnee; private wolkig = 0;
  constructor(private farm: Buehne, private gegend?: Gegend) {
    this.malen('weiss', 4, 4, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 4, 4); });
    this.malen('schein', 128, 128, (c) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,214,130,1)'); g.addColorStop(.35, 'rgba(255,178,84,.42)'); g.addColorStop(1, 'rgba(255,150,60,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
    this.malen('tropfen', 4, 34, (c) => { const g = c.createLinearGradient(0, 0, 0, 34); g.addColorStop(0, 'rgba(220,240,255,0)'); g.addColorStop(1, 'rgba(225,243,255,.95)'); c.fillStyle = g; c.fillRect(.8, 0, 2.4, 34); });
    this.malen('blatt', 20, 14, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(1, 7); c.quadraticCurveTo(9, -3, 19, 7); c.quadraticCurveTo(9, 16, 1, 7); c.fill(); });
    this.malen('punkt', 16, 16, (c) => { const g = c.createRadialGradient(8, 8, 1, 8, 8, 8); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 16, 16); });
    this.malen('falter', 34, 28, (c) => { c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(17 + s * 8, 9, 7.5, 8, s * .5, 0, 7); c.fill(); c.beginPath(); c.ellipse(17 + s * 6, 20, 5, 6, s * -.4, 0, 7); c.fill(); } c.fillStyle = '#5a3a2a'; c.beginPath(); c.ellipse(17, 14, 1.7, 9, 0, 0, 7); c.fill(); });
    const a = farm.add; this.nacht = a.image(0, 0, 'weiss').setDepth(39000).setBlendMode('MULTIPLY').setVisible(false);
    for (let i = 0; i < 70; i++) this.regen.push({ im: a.image(0, 0, 'tropfen').setDepth(39500).setVisible(false), x: Math.random(), y: Math.random(), v: 1.1 + Math.random() * .5, w: 0, farbe: 0 });
    const b = BLATT[this.zeit]; for (let i = 0; i < b.n; i++) this.blaetter.push({ im: a.image(0, 0, b.bild).setDepth(38900).setTint(b.farben[i % b.farben.length]), x: Math.random(), y: Math.random(), v: .035 + Math.random() * .04, w: Math.random() * 6, farbe: 0 });
    for (let i = 0; i < 3; i++) this.schatten.push(a.image(0, 0, 'wolke').setDepth(38000).setTint(0x1d3a52).setAlpha(0).setScale(15 + i * 3, 7 + i));
    if (this.zeit !== 'winter') for (const f of [0xffb7dd, 0xfff08a, 0xa9d8ff, 0xffffff]) { const p = this.ort(); this.falter.push({ im: a.image(p.x, p.y, 'falter').setDepth(37000).setTint(f), x: p.x, y: p.y, zx: p.x, zy: p.y, t: Math.random() * 9 }); }
    for (let i = 0; i < 16; i++) { const p = this.ort(); this.gluehen.push(a.image(p.x, p.y, 'punkt').setDepth(39600).setTint(0xe8ff8a).setBlendMode('ADD').setVisible(false).setData('p', p)); }
  }
  private malen(n: string, b: number, h: number, f: (c: CanvasRenderingContext2D) => void) { if (this.farm.textures.exists(n)) return; const t = this.farm.textures.createCanvas(n, b, h); if (t) { f(t.context); t.refresh(); } }
  /** irgendwo auf dem eigenen Land */
  private ort() { if (this.gegend) return this.gegend.ort(); const l = spiel.stand.land, [i, j] = l[Math.floor(Math.random() * l.length)].split(',').map(Number), p = bild((i + Math.random()) * 6, (j + Math.random()) * 6); return { x: p.x, y: p.y - 26 }; }
  /** Fenster und Laternen leuchten. Wird aufgerufen, wenn sich auf der Farm etwas ändert. */
  leuchten() {
    const l: [number, number, number, number][] = [];
    if (this.gegend) l.push(...this.gegend.lichter()); else for (const d of spiel.stand.dinge) {
      if (d.bau) continue; const o = objekt(d.typ), m = mitte(d);
      if (d.typ === 'laterne') l.push([m.x, m.y - 52, 2, .95]); else if (d.typ === 'pilze') l.push([m.x, m.y - 26, 1.4, .5]); else if (d.typ === 'pavillon' || d.typ === 'ballon') l.push([m.x, m.y - 46, 2.6, .6]);
      else if (o?.gruppe === 'werk' || (o?.gruppe === 'haus' && o.b > 1)) l.push([m.x, m.y - 26, 3.1, .42]); else if (o?.gruppe === 'gehege') l.push([m.x, m.y - 64, 2.8, .34]);
    }
    if (!this.gegend) { const s = bild(30.4, -.5); l.push([s.x, s.y - 52, 2, .95]); }
    while (this.lichter.length > l.length) this.lichter.pop()!.im.destroy();
    l.forEach(([x, y, g, k], i) => { const q = this.lichter[i] ??= { im: this.farm.add.image(0, 0, 'schein').setBlendMode('ADD').setDepth(39100).setVisible(false), stark: 0, w: i * 1.7 }; q.im.setPosition(x, y).setScale(g); q.stark = k; });
  }
  /** Der Abend oder der Morgen kommt sanft in wenigen Sekunden herbei */
  zurZeit(wann: 'tag' | 'nacht') { const t = this.uhr(), weit = ((wann === 'nacht' ? .76 : .06) - t + 1) % 1; this.eile = { bis: weit, tempo: weit / 7 }; }
  private uhr() { return this.fest.tag ?? (performance.now() / TAG + .02 + vor) % 1; }
  private welches(): Leben['wetter'] { if (this.fest.wetter) return this.fest.wetter; if (!wahl.wetter) return 'sonne'; const r = wuerfel(saat + Math.floor(performance.now() / SCHLITZ) * 31)(); return performance.now() < SCHLITZ / 2 || r < .56 ? 'sonne' : r < .8 ? 'wolken' : 'regen'; }
  schritt(zeit: number, dt: number) {
    const k = this.farm.kamera, z = k.zoom, b = innerWidth / z, h = innerHeight / z, x0 = k.x - b / 2, y0 = k.y - h / 2, s = dt / 1000, t = this.uhr(); if (this.eile) { const n = Math.min(this.eile.bis, this.eile.tempo * Math.min(s, .1)); vor += n; this.farm.wecken(); if ((this.eile.bis -= n) <= 0) this.eile = null; }
    // Himmel
    let i = HIMMEL.findIndex((q) => q[0] > t); if (i < 1) i = HIMMEL.length - 1; const [ta, fa, da] = HIMMEL[i - 1], [tb, fb, db] = HIMMEL[i], m = wahl.nacht ? (t - ta) / (tb - ta) : 0; let farbe = wahl.nacht ? misch(fa, fb, m) : 0xffffff; this.dunkel = wahl.nacht ? da + (db - da) * m : 0;
    this.wetter = this.welches(); this.nass += Math.max(-s / 4, Math.min(s / 4, Number(this.wetter === 'regen') - this.nass)); this.wolkig += Math.max(-s / 5, Math.min(s / 5, Number(this.wetter !== 'sonne') - this.wolkig));
    if (this.nass > 0) farbe = misch(farbe, misch(farbe, this.zeit === 'winter' ? 0xb9c9e2 : 0x8fa6bd, .55), this.nass); klang.dunkel = this.dunkel; klang.regnen(this.zeit === 'winter' ? 0 : this.nass);
    this.nacht.setVisible(farbe !== 0xffffff).setTint(farbe).setPosition(k.x, k.y).setDisplaySize(b + 8, h + 8);
    for (const q of this.lichter) { const an = this.dunkel > .02; q.im.setVisible(an); if (an) q.im.setAlpha(q.stark * this.dunkel * (.93 + Math.sin(zeit / 340 + q.w) * .07)); }
    // Regen, im Winter fällt stattdessen Schnee: ein paar Flocken immer, bei Schneewetter viele
    const winter = this.zeit === 'winter', da2 = this.nass > .02 && !winter; if (winter) (this.schnee ??= new Schnee(this.farm)).schritt(zeit, Math.min(s, .1), k, .1 + .9 * this.nass);
    for (const [n, r] of this.regen.entries()) {
      const an = da2 && n < this.regen.length * this.nass; r.im.setVisible(an); if (!an) continue; r.y += r.v * s * 1.5; r.x -= s * .16; if (r.y > 1.05) { r.y = -.05; r.x = Math.random() * 1.15; } if (r.x < -.05) r.x += 1.1;
      r.im.setPosition(x0 + r.x * b, y0 + r.y * h).setRotation(.1).setScale(.9 / z).setAlpha(.62);
    }
    for (const [n, c] of this.schatten.entries()) { c.setVisible(this.wolkig > .02); if (this.wolkig > .02) { const w = 7000, x = ((zeit * .035 + n * w / 3) % w) - 1200; c.setPosition(x, -500 + n * 520 + x * .1).setAlpha(this.wolkig * .13); } }
    // Blütenblätter, Laub, Pusteblumen
    for (const [n, q] of this.blaetter.entries()) {
      q.y += q.v * s; q.x += (Math.sin(zeit / 1700 + q.w) * .012 + .016) * s * 2; if (q.y > 1.04) { q.y = -.04; q.x = Math.random(); } if (q.x > 1.04) q.x = -.04;
      const blatt = q.im.texture.key === 'blatt'; q.im.setPosition(x0 + q.x * b, y0 + q.y * h).setRotation(blatt ? zeit / 1300 + q.w : 0).setScale((blatt ? .75 : .34 + (n % 4) * .1) / z, (blatt ? .75 * (.35 + .65 * Math.abs(Math.sin(zeit / 700 + q.w))) : .34 + (n % 4) * .1) / z).setAlpha(.85);
    }
    // Schmetterlinge am Tag, Glühwürmchen in der Nacht
    const fliegt = this.dunkel < .4 && this.nass < .3;
    for (const f of this.falter) {
      const dx = f.zx - f.x, dy = f.zy - f.y, w = Math.hypot(dx, dy); f.t += s; if (w < 12) { if (Math.random() < s * .6) { const p = this.ort(); f.zx = f.x + Math.max(-420, Math.min(420, p.x - f.x)); f.zy = f.y + Math.max(-260, Math.min(260, p.y - f.y)); } } else { f.x += dx / w * s * 58; f.y += dy / w * s * 58; }
      f.im.setAlpha(Math.max(0, Math.min(1, f.im.alpha + (fliegt ? s : -s)))).setPosition(f.x, f.y + Math.sin(f.t * 3.1) * 11).setScale(.62 * (.25 + .75 * Math.abs(Math.sin(f.t * (w < 12 ? 3 : 11)))), .62).setRotation(Math.sin(f.t * 1.3) * .25);
    }
    const glueh = winter ? 0 : Math.max(0, this.dunkel - .4) * 1.6 * (1 - this.nass);
    for (const [n, g] of this.gluehen.entries()) { g.setVisible(glueh > .02); if (glueh <= .02) continue; const p = g.getData('p') as { x: number; y: number }, q = zeit / 2600 + n * 2.1; g.setPosition(p.x + Math.sin(q) * 46, p.y + Math.sin(q * 1.7) * 20 - 14).setScale(.55 + Math.sin(q * 3) * .18).setAlpha(glueh * Math.max(0, Math.sin(q * 2.3))); if (Math.sin(q * 2.3) < -.98) g.setData('p', this.ort()); }
  }
}
