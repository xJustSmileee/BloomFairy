import Phaser from 'phaser';
import liste from '../grafik.json';
import { fertige, hat, stufe } from '../regeln/kern';
import { ordnen } from '../regeln/reihenfolge';
import { HUEHNER, type Ware, type Werk } from '../regeln/daten';
import { spiel } from '../spiel';
import { ui } from '../ui/ui';
import { bild, DINGE, feldAn, flaeche, RAND, type Ding } from './karte';
import { Kamera } from './kamera';

type Bild = Phaser.GameObjects.Image;
const G = liste as Record<string, { anker: number[]; groesse: number[]; mass: number; sichtbar: number[] }>;
interface Huhn { im: Bild; schatten: Bild; ei: Bild; x: number; y: number; zx: number; zy: number; ruhe: number; t: number; links: boolean }
const EIER = [[-.35, -.95], [.35, -.75], [.95, -.45]];

export class Farm extends Phaser.Scene {
  kamera!: Kamera;
  private tiefe = new Map<string, number>(); private koerper = new Map<string, Bild[]>(); private pflanzen: { im: Bild; st: number; art: string }[] = [];
  private huehner: Huhn[] = []; private blasen = new Map<string, { b: Bild; s: Bild; ware: string }>(); private fertigBilder: Record<Werk, Bild[]> = { muehle: [], baeckerei: [] };
  private wach = 0; private rauch = 0; private dpr = 1; private letztesFeld = -1;
  constructor() { super('farm'); }

  preload() { for (const n of Object.keys(G)) this.load.image(n, `grafik/${n}.webp`); this.load.on('progress', (p: number) => ui.laden(p)); }
  /** Bild mit seinem Anker auf einen Punkt setzen */
  private setze(name: string, x: number, y: number, tiefe: number, mass = 1): Bild {
    const g = G[name]; return this.add.image(x, y, name).setOrigin(g.anker[0] / g.groesse[0], g.anker[1] / g.groesse[1]).setScale(g.mass * mass).setDepth(tiefe);
  }
  create() {
    const w = G.wiese, bw = RAND.x * 2 + 700, bh = RAND.y * 2 + 500;
    this.add.tileSprite(0, 0, bw / w.mass, bh / w.mass, 'wiese').setScale(w.mass).setDepth(-10);
    ordnen(DINGE.filter((d) => d.art !== 'feld').map(flaeche)).forEach((f, i) => this.tiefe.set(f.id, 100 + i * 10));
    // Felder liegen flach am Boden, ihre Pflanzen reihen sich zwischen die Gebäude ein
    ordnen(DINGE.map(flaeche)).reduce((t, f) => { const e = this.tiefe.get(f.id); if (e) return e; this.tiefe.set(f.id, t + .01); return t + .01; }, 99);
    for (const d of DINGE) this.stelle(d);
    const g = this.ding('gehege');
    for (let i = 0; i < HUEHNER.anzahl; i++) {
      const x = -.6 + i * .7, y = -.35 - i * .25, p = bild(g.x + EIER[i][0], g.y + EIER[i][1]);
      this.huehner.push({ im: this.setze('huhn', 0, 0, 0, .8), schatten: this.add.image(0, 0, 'schatten').setScale(.3).setAlpha(.8), ei: this.setze('s_ei', p.x, p.y - 7, 0, .36).setVisible(false), x, y, zx: x, zy: y, ruhe: 500 + i * 900, t: i, links: i === 1 });
    }
    this.kamera = new Kamera(this.game.canvas, this.ziel());
    this.scale.on('resize', () => this.messen()); this.messen();
    spiel.beiAenderung((a, e) => { if (a && e?.ok) this.wecken(); });
    ui.bereit(this);
  }
  private messen() { this.dpr = this.scale.width / innerWidth; }
  ding = (id: string) => DINGE.find((d) => d.id === id)!;
  private stelle(d: Ding) {
    const p = bild(d.x, d.y), t = this.tiefe.get(d.id)!;
    if (d.art === 'feld') { this.setze('feld', p.x, p.y, 2 + d.nr! * .01); this.pflanzen[d.nr!] = { im: this.setze('weizen_1', p.x, p.y, t).setVisible(false), st: 0, art: '' }; return; }
    const teile = [this.setze(d.bild, p.x, p.y, t, d.gross ?? 1)];
    if (G[d.bild + '_boden']) { this.setze(d.bild + '_boden', p.x, p.y, 1); this.setze(d.bild + '_gras', p.x, p.y, t + 1); }
    else if (d.art !== 'gehege') this.add.image(p.x + 5, p.y + 1, 'schatten').setScale((d.art === 'deko' ? .5 * d.gross! : d.b * .98)).setDepth(1).setAlpha(.85);
    if (d.art === 'gehege') { teile.push(this.setze('gehege_vorn', p.x, p.y, t + 9)); this.setze('gehege_vorn_gras', p.x, p.y, t + 9.5); }
    if (d.art === 'deko' && d.bild !== 'fels') teile[0].setData('wind', (p.x * .013 + p.y * .007) % 6);
    this.koerper.set(d.id, teile);
  }
  federn(id: string) {
    this.wecken();
    for (const im of this.koerper.get(id) ?? []) {
      if (im.getData('federt')) continue;
      const x = im.scaleX, y = im.scaleY; im.setData('federt', true);
      this.tweens.chain({ targets: im, tweens: [{ scaleX: x * 1.045, scaleY: y * .94, duration: 80 }, { scaleX: x * .98, scaleY: y * 1.035, duration: 100 }, { scaleX: x, scaleY: y, duration: 220, ease: 'Back.Out' }], onComplete: () => { im.setScale(x, y).setData('federt', false); } });
    }
  }
  funken(x: number, y: number, n = 7) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, s = this.add.image(x, y, 'funke').setDepth(5000).setScale(.2 + Math.random() * .4).setBlendMode('ADD');
      this.tweens.add({ targets: s, x: x + Math.cos(a) * (20 + Math.random() * 40), y: y + Math.sin(a) * 24 - 20 - Math.random() * 25, alpha: 0, angle: 90, duration: 450 + Math.random() * 350, ease: 'Quad.Out', onComplete: () => s.destroy() });
    }
  }
  wecken() { this.wach = performance.now(); }

  // ---------- Fingerbedienung ----------
  feldBei(x: number, y: number): number {
    const p = feldAn(x, y); return DINGE.find((d) => d.art === 'feld' && Math.abs(d.x - p.x) < .54 && Math.abs(d.y - p.y) < .54)?.nr ?? -1;
  }
  feldPunkt(nr: number) { const d = this.ding('feld' + nr); return bild(d.x, d.y); }
  private reif = (nr: number) => { const b = spiel.stand.felder[nr]; return !!b && b.reif <= spiel.jetzt(); };
  /** vorderstes Gebäude unter dem Finger */
  private gebaeudeBei(x: number, y: number): Ding | undefined {
    const t = DINGE.filter((d) => d.art !== 'feld' && d.art !== 'deko' && this.trifft(d, x, y));
    return t.sort((a, b) => this.tiefe.get(b.id)! - this.tiefe.get(a.id)!)[0];
  }
  private trifft(d: Ding, x: number, y: number) {
    const p = bild(d.x, d.y), f = feldAn(x, y);
    if (Math.abs(f.x - d.x) < d.b / 2 && Math.abs(f.y - d.y) < d.b / 2) return true;
    if (d.art === 'gehege') return Math.abs(x - p.x) < 74 && y > p.y - 240 && y < p.y; // Eierhaus samt Blase
    const g = G[d.bild], [l, o, r, u] = g.sichtbar, s = g.mass, b = (r - l) * s * .1;
    return x > p.x + (l - g.anker[0]) * s + b && x < p.x + (r - g.anker[0]) * s - b && y > p.y + (o - g.anker[1]) * s + 6 && y < p.y + (u - g.anker[1]) * s;
  }
  private ernten(nr: number) {
    if (nr < 0 || nr === this.letztesFeld || !this.reif(nr)) return;
    this.letztesFeld = nr;
    const e = spiel.tu({ art: 'ernten', feld: nr }), p = this.feldPunkt(nr);
    if (e.ok) { this.funken(p.x, p.y - 20); ui.fliegen(e.plus, p.x, p.y - 20); }
  }
  private ziel() {
    return {
      beruehrt: () => this.wecken(),
      greifen: (x: number, y: number) => {
        ui.zu(); this.letztesFeld = -1; const g = this.gebaeudeBei(x, y), nr = this.feldBei(x, y);
        if (nr < 0 || g || !this.reif(nr)) return false;
        this.ernten(nr); return true;
      },
      wischen: (x: number, y: number) => this.ernten(this.feldBei(x, y)),
      loslassen: () => { this.letztesFeld = -1; },
      tippen: (x: number, y: number) => {
        const g = this.gebaeudeBei(x, y), nr = this.feldBei(x, y);
        if (nr >= 0 && !g) { const p = this.feldPunkt(nr); spiel.stand.felder[nr] ? ui.zeit(nr, p.x, p.y - 34) : ui.saat(nr, p.x, p.y); return; }
        if (!g) return;
        this.federn(g.id);
        if (g.art === 'gehege') this.gehege(g); else if (g.art === 'muehle' || g.art === 'baeckerei') this.werk(g.art);
        else if (g.art === 'speicher') ui.lager(); else if (g.art === 'tafel') ui.tafel();
      },
    };
  }
  private werk(w: Werk) {
    if (!fertige(spiel.stand.werke[w], spiel.jetzt()).length) { ui.werk(w); return; }
    const e = spiel.tu({ art: 'abholen', werk: w }), p = bild(this.ding(w).x, this.ding(w).y);
    if (e.ok) { this.funken(p.x, p.y + 30, 10); ui.fliegen(e.plus, p.x, p.y + 20); }
  }
  private gehege(g: Ding) {
    const s = spiel.stand, jetzt = spiel.jetzt(), reif = s.huehner.flatMap((h, i) => (h && h.fertig <= jetzt ? [i] : []));
    if (reif.length) {
      for (const i of reif) { const h = this.huehner[i], e = spiel.tu({ art: 'ei', huhn: i }); if (!e.ok) return; this.funken(h.ei.x, h.ei.y); ui.fliegen(e.plus, h.ei.x, h.ei.y, i * 90); }
      return;
    }
    const hungrig = s.huehner.flatMap((h, i) => (h ? [] : [i])), p = bild(g.x, g.y);
    if (!hungrig.length) { ui.zeitGehege(p.x, p.y - 60); return; }
    let satt = 0;
    for (const i of hungrig) {
      if (satt && !hat(spiel.stand, 'futter')) break;
      if (!spiel.tu({ art: 'fuettern', huhn: i }).ok) break;
      satt++; const h = this.huehner[i]; this.tweens.add({ targets: h, t: h.t + 14, duration: 900 }); this.funken(h.im.x, h.im.y - 20, 4);
    }
    if (satt) ui.minus('futter', satt, p.x, p.y - 30);
  }

  // ---------- jeder Bildschritt ----------
  update(zeit: number, dt: number) {
    const bewegt = this.kamera.schritt(dt); if (bewegt) this.wecken();
    // ruhig 30 Bilder pro Sekunde, bei Berührung und Bewegung 60
    const soll = performance.now() - this.wach < 1500 ? 60 : 30, loop = this.game.loop as unknown as { fpsLimit: number; hasFpsLimit: boolean; _limitRate: number };
    if (loop.fpsLimit !== soll) { loop.fpsLimit = soll; loop.hasFpsLimit = true; loop._limitRate = 1000 / soll; }
    const c = this.cameras.main; c.setZoom(this.kamera.zoom * this.dpr); c.centerOn(this.kamera.x, this.kamera.y);
    const s = spiel.stand, jetzt = spiel.jetzt();
    this.pflanzen.forEach((p, i) => {
      const b = s.felder[i], st = b ? stufe(b, jetzt) : 0;
      if (st !== p.st || (b?.pflanze ?? '') !== p.art) {
        p.st = st; p.art = b?.pflanze ?? ''; p.im.setVisible(!!b);
        if (b) { const n = `${b.pflanze}_${st}`, m = G[n].mass; p.im.setTexture(n).setScale(m, m * .6); this.tweens.add({ targets: p.im, scaleY: m, duration: 380, ease: 'Back.Out' }); }
      }
      p.im.rotation = st > 1 ? Math.sin(zeit / 900 + i) * .012 * st : 0;
    });
    for (const l of this.koerper.values()) { const w = l[0].getData('wind'); if (w !== undefined) l[0].rotation = Math.sin(zeit / 1500 + w) * .009; }
    this.huehnerLaufen(zeit, dt, jetzt);
    for (const w of ['muehle', 'baeckerei'] as const) this.werkstatt(w, zeit, dt, jetzt);
    const da = s.huehner.some((h) => h && h.fertig <= jetzt), leer = s.huehner.some((h) => !h);
    this.blase('gehege', da ? 's_ei' : leer ? 's_futter' : '', zeit, 186);
    this.blase('tafel', s.auftraege.some((a) => a.ab <= jetzt && Object.entries(a.posten).every(([w, n]) => hat(s, w as Ware) >= n!)) ? 's_muenze' : '', zeit, 120);
    ui.schritt();
  }
  private blase(id: string, ware: string, zeit: number, hoch: number) {
    let b = this.blasen.get(id); const d = this.ding(id), p = bild(d.x, d.y);
    if (!b) { b = { b: this.setze('blase', p.x, p.y - hoch, 4000), s: this.setze('s_muenze', p.x, p.y - hoch, 4001, .58), ware: '?' }; this.blasen.set(id, b); }
    if (b.ware !== ware) { b.ware = ware; b.b.setVisible(!!ware); b.s.setVisible(!!ware); if (ware) b.s.setTexture(ware); }
    const y = p.y - hoch + Math.sin(zeit / 420) * 3; b.b.y = y; b.s.y = y - 35;
  }
  private werkstatt(w: Werk, zeit: number, dt: number, jetzt: number) {
    const l = spiel.stand.werke[w], fertig = fertige(l, jetzt), d = this.ding(w), p = bild(d.x, d.y), t = this.tiefe.get(w)!;
    // Fertiges liegt sichtbar vor dem Gebäude
    fertig.forEach((x, i) => {
      let im = this.fertigBilder[w][i];
      if (!im) { im = this.fertigBilder[w][i] = this.setze('s_brot', p.x + 24 + i * 33, p.y + 62 - i * 14, t + 2 + i * .1, .62); im.setData('ware', ''); }
      if (im.getData('ware') !== x.ware) { im.setTexture('s_' + x.ware).setData('ware', x.ware).setVisible(true).setScale(0); this.tweens.add({ targets: im, scale: .62 * .25, duration: 350, ease: 'Back.Out' }); }
      im.y = p.y + 58 - i * 14 - Math.abs(Math.sin(zeit / 380 + i * .5)) * 5;
    });
    this.fertigBilder[w].slice(fertig.length).forEach((im) => im.setVisible(false).setData('ware', ''));
    if (l.length <= fertig.length) return;
    // bei der Arbeit: sanftes Schnaufen und Dampf oder Mehlstaub
    const im = this.koerper.get(w)![0], m = G[w].mass;
    if (!im.getData('federt')) im.setScale(m * (1 - Math.sin(zeit / 260) * .005), m * (1 + Math.sin(zeit / 260) * .009));
    if ((this.rauch += dt) < 260) return;
    this.rauch = 0; const [x, y] = w === 'baeckerei' ? [p.x + 77, p.y - 168] : [p.x + 10, p.y - 40];
    const r = this.add.image(x + Math.random() * 8 - 4, y, 'wolke').setDepth(t + 3).setScale(.35).setAlpha(.75);
    this.tweens.add({ targets: r, y: y - 60 - Math.random() * 25, x: r.x + 14 + Math.random() * 18, scale: 1.1, alpha: 0, duration: 1900, onComplete: () => r.destroy() });
  }
  private huehnerLaufen(zeit: number, dt: number, jetzt: number) {
    const g = this.ding('gehege'), t0 = this.tiefe.get('gehege')!, m = G.huhn.mass * .8;
    this.huehner.forEach((h, i) => {
      const dx = h.zx - h.x, dy = h.zy - h.y, weg = Math.hypot(dx, dy); let huepf = 0, neig = 0;
      if (weg > .03) { const v = Math.min(weg, dt * .00055); h.x += dx / weg * v; h.y += dy / weg * v; h.t += dt * .013; huepf = Math.abs(Math.sin(h.t)) * 5; neig = Math.sin(h.t) * .05; if (Math.abs(dx + dy) > .02) h.links = dx + dy < 0; }
      else if ((h.ruhe -= dt) < 0) { h.ruhe = 900 + Math.random() * 3200; h.zx = -.95 + Math.random() * 1.9; h.zy = -1.05 + Math.random() * .85; }
      else if ((zeit / 1000 + i * 1.7) % 4 < .9) neig = Math.sin(zeit / 90) * .10 + .16 * (h.links ? -1 : 1); // picken
      const p = bild(g.x + h.x, g.y + h.y); h.im.setPosition(p.x, p.y - huepf).setRotation(neig).setScale(h.links ? -m : m, m).setDepth(t0 + 4 + (h.x - h.y) * .5);
      h.schatten.setPosition(p.x, p.y).setDepth(t0 + 1);
      const b = spiel.stand.huehner[i], da = !!b && b.fertig <= jetzt;
      if (da !== h.ei.visible) { h.ei.setVisible(da).setDepth(t0 + 4 + (EIER[i][0] - EIER[i][1]) * .5).setScale(0); if (da) this.tweens.add({ targets: h.ei, scale: .09, duration: 350, ease: 'Back.Out' }); }
    });
  }
}
