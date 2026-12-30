// Die Szenen der kleinen Wunder. Jede spielt an einem Ort, dauert ein paar Sekunden und räumt danach alles weg.
import type Phaser from 'phaser';
import { klang } from '../klang';
import { WUNDER, WUNDER_LISTE, type Wunder, type WunderId } from '../regeln/daten';
import type { Ding, Stand } from '../regeln/kern';
import { lage } from '../regeln/teile/wunder';
import { spiel } from '../spiel';
import { ui } from '../ui/ui';
import type { GehegeAnsicht, HaustierAnsicht } from './ansichten';
import { gib, type Bild } from './grafik';
import { mitte } from './karte';
import type { Farm } from './szene';
interface P { x: number; y: number }
/** so nah fährt die Kamera heran, wenn man hinsehen möchte */
const NAH = 1.4;
const LUFT = 37000, NACHTLUFT = 39300;
const sanft = (t: number, a: number, b: number) => { const q = Math.min(1, Math.max(0, (t - a) / (b - a))); return q * q * (3 - 2 * q); };
const misch = (a: P, b: P, q: number): P => ({ x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q });
/** Punkt an einem Ding, in Spielpunkten neben seiner Mitte. Beim gedrehten Ding wandert er mit. */
const an = (d: Ding, x: number, y: number): P => { const m = mitte(d); return { x: m.x + (d.d ? -x : x), y: m.y + y }; };
/** So läuft eine Szene ab. Gibt lauf true zurück, bleibt die Zeit noch stehen (zum Beispiel bis die Katze da ist). */
interface Szene { dauer: number; lauf: (t: number, dt: number) => boolean | void; ende?: () => void }
/** Hier stehen die Figuren einer Szene */
class Buehne {
  private alles: Phaser.GameObjects.Image[] = []; private uhren = new Map<string, number>(); licht = 1;
  constructor(readonly farm: Farm, readonly haupt: Ding, readonly partner: Ding[], readonly laut: boolean) {}
  im(name: string, tiefe: number, mass = 1): Bild { const im = gib(this.farm.add.image(0, 0, 'leer'), name, mass).setDepth(tiefe).setAlpha(0); this.alles.push(im); return im; }
  roh(textur: string, tiefe: number): Phaser.GameObjects.Image { const im = this.farm.add.image(0, 0, textur).setDepth(tiefe).setAlpha(0); this.alles.push(im); return im; }
  /** alle s Sekunden einmal wahr */
  alle(was: string, t: number, s: number) { const n = Math.floor(t / s); if (n < 0 || this.uhren.get(was) === n) return false; this.uhren.set(was, n); return true; }
  /** kleines Ding, das aufsteigt oder fällt und vergeht */
  hauch(textur: string, p: P, dx: number, dy: number, art: { gross?: number; farbe?: number; ms?: number; tiefe?: number; name?: boolean; dreh?: number; hell?: boolean } = {}) {
    const im = art.name ? gib(this.farm.add.image(p.x, p.y, 'leer'), textur, art.gross ?? 1) : this.farm.add.image(p.x, p.y, textur).setScale(art.gross ?? .4); im.setDepth(art.tiefe ?? LUFT + 5); if (art.farbe) im.setTint(art.farbe); if (art.hell) im.setBlendMode('ADD');
    const sx = im.scaleX, sy = im.scaleY, ms = art.ms ?? 1300; im.setScale(sx * .3, sy * .3);
    this.farm.tweens.add({ targets: im, scaleX: sx, scaleY: sy, duration: ms * .25, ease: 'Back.Out' }); this.farm.tweens.add({ targets: im, x: p.x + dx, y: p.y + dy, angle: art.dreh ?? 0, duration: ms, ease: 'Sine.Out' }); this.farm.tweens.add({ targets: im, alpha: 0, delay: ms * .55, duration: ms * .45, onComplete: () => im.destroy() });
  }
  weg() { for (const o of this.alles) o.destroy(); this.alles = []; }
}
/** Bild an einen Ort stellen. links = seitenverkehrt, breit = Flügelschlag */
const setz = (im: Bild, p: P, a = 1, links = false, breit = 1, mass = 1) => { const m = im.getData('my') as number; im.setPosition(p.x, p.y).setAlpha(a).setScale((links ? -m : m) * breit * mass, m * mass); };

const SZENEN: Record<WunderId, (b: Buehne) => Szene> = {
  bluetentanz(b) {
    const c = an(b.haupt, 0, -52), l = [1, 2, 3].map((n) => b.im('falter_' + n, LUFT)), her = [{ x: -250, y: -120 }, { x: 230, y: -160 }, { x: 40, y: -250 }];
    return { dauer: 17, lauf(t) {
      l.forEach((im, i) => {
        const w = t * 1.7 + i * 2.094, weit = 46 + Math.sin(t * .9) * 6, kreis = { x: c.x + Math.cos(w) * weit, y: c.y + Math.sin(w) * weit * .5 + Math.sin(t * 3.1 + i * 2) * 5 };
        const kommt = sanft(t, i * .5, 3 + i * .5), geht = sanft(t, 13.5 + i * .4, 17), von = { x: c.x + her[i].x, y: c.y + her[i].y }, zu = { x: c.x - her[i].x, y: c.y - 230 };
        if (t > 2 && t < 14 && b.alle('spur' + i, t, .16)) b.hauch('punkt', { x: im.x, y: im.y + 6 }, 0, 5, { gross: .24, farbe: [0xffc06a, 0xa9dcff, 0xfff3b0][i], ms: 1000, tiefe: LUFT - 2 }); const p = misch(misch(von, kreis, kommt), zu, geht); p.y += Math.sin(t * 6 + i) * 6 * (1 - kommt + geht);
        setz(im, p, Math.min(1, t * 1.2 - i * .3, (17 - t) * 1.4), false, .28 + .72 * Math.abs(Math.sin(t * 8.5 + i))); im.setRotation(Math.sin(w) * .3).setDepth(LUFT + Math.sin(w));
      });
      if (t > 2.6 && t < 14 && b.alle('blatt', t, .28)) { const w = t * 1.7; b.hauch('blatt', { x: c.x + Math.cos(w) * 26, y: c.y + 30 }, Math.cos(w + 1.6) * 34, -58, { gross: .62, farbe: [0xffb0d2, 0xffd76e, 0xff8f7c][Math.floor(t * 3) % 3], ms: 1900, dreh: 260 }); }
      if (b.laut && t > 2 && t < 13 && b.alle('ton', t, .8)) klang.glitzern(Math.floor(t / .8));
    } };
  },
  fruehstueck(b) {
    const k = b.haupt.d ? -1 : 1, sitz = an(b.haupt, -4, 4), schimmer = b.roh('schein', (b.farm.ansichten.get(b.haupt.nr)?.t ?? 100) + 5).setTint(0x9fc4ff).setBlendMode('ADD'), tief = (b.farm.ansichten.get(b.haupt.nr)?.t ?? 100) + 6, f = Object.fromEntries(['sitzt', 'nascht', 'fliegt', 'winkt'].map((n) => [n, b.im('fee_' + n, tief)])) as Record<string, Bild>;
    const luft = { x: sitz.x + 4, y: sitz.y - 26 };
    return { dauer: 18.5, lauf(t) {
      for (const n in f) f[n].setAlpha(0); schimmer.setPosition(sitz.x, sitz.y - 14).setScale(.62 + Math.sin(t * 2.4) * .04).setAlpha(.3 * sanft(t, 2.6, 3.8) * (1 - sanft(t, 14.6, 15.6)));
      if (t < 3.4) { // kommt von links angeflogen
        const q = sanft(t, 0, 3.3), p = misch({ x: sitz.x - 260, y: sitz.y - 170 }, { x: sitz.x, y: sitz.y - 12 }, q); p.y += Math.sin(t * 5) * 7 * (1 - q); setz(f.fliegt, p, Math.min(1, t * 1.6)); f.fliegt.setDepth(LUFT);
        if (b.alle('staub', t, .09)) b.hauch('funke', { x: p.x - 10, y: p.y + 5 }, -8, 20, { gross: .2 + Math.random() * .2, ms: 800, hell: true, tiefe: LUFT - 1 });
      } else if (t < 8) { setz(f.sitzt, { x: sitz.x, y: sitz.y + Math.sin(t * 2.2) * .8 }, 1); if (b.alle('duft', t, .7)) b.hauch('punkt', { x: sitz.x - 20 * k, y: sitz.y - 2 }, 14 * k, -26, { gross: .5, farbe: 0xffe9b8, ms: 1600, tiefe: tief + 1 }); if (b.alle('herz', t, 2.1)) b.hauch('s_herz', { x: sitz.x + 9, y: sitz.y - 26 }, 5, -26, { name: true, gross: .16, ms: 1500 }); }
      else if (t < 12.6) { const biss = Math.max(0, Math.sin(t * 7)); setz(f.nascht, { x: sitz.x, y: sitz.y - biss * 1.2 }, 1); f.nascht.setRotation(biss * .04); if (b.alle('kruemel', t, .45)) b.hauch('punkt', { x: sitz.x + 5, y: sitz.y - 10 }, Math.random() * 14 - 7, 17, { gross: .17, farbe: 0xc98a3e, ms: 700, tiefe: tief + 1 }); }
      else if (t < 15.2) { const q = sanft(t, 12.6, 13.2), p = misch(sitz, luft, q); setz(f.winkt, { x: p.x, y: p.y + Math.sin(t * 5) * 2.5 }, 1); f.winkt.setRotation(Math.sin(t * 9) * .05).setDepth(LUFT); if (b.alle('gruss', t, .3)) b.hauch('funke', { x: p.x + 14, y: p.y - 10 }, 8, -14, { gross: .28, ms: 700, hell: true }); }
      else { const q = sanft(t, 15.2, 18.5), p = misch(luft, { x: luft.x + 270, y: luft.y - 190 }, q * q); setz(f.fliegt, p, Math.min(1, (18.4 - t) * 1.6)); f.fliegt.setDepth(LUFT); if (b.alle('staub', t, .09)) b.hauch('funke', { x: p.x - 10, y: p.y + 5 }, -8, 20, { gross: .2 + Math.random() * .2, ms: 800, hell: true, tiefe: LUFT - 1 }); }
      if (b.laut) for (const [n, z] of [.2, .7, 1.4, 2.3, 13, 13.4, 15.6, 16.2].entries()) if (t >= z && b.alle('ton' + n, 0, 1)) klang.glitzern(n * 2);
    } };
  },
  huehnerkonzert(b) {
    const v = b.farm.ansichten.get(b.haupt.nr) as GehegeAnsicht, takt = .34;
    // Stufen der Tonleiter, -1 = Pause. Erst singt ein Huhn, dann zwei, dann alle drei.
    const lied = [4, 4, 6, -1, 5, 4, 3, -1, 4, 6, 7, 6, 5, -1, 4, -1, 4, 4, 6, 6, 7, 6, 5, -1, 8, 7, 6, 5, 4, 5, 6, -1, 8, 8, 7, 7, 6, 7, 8, -1, 9, 8, 7, 6, 7, -1, 8, -1];
    return { dauer: lied.length * takt + 1.2, lauf(t) {
      for (let i = 0; i < 3; i++) v.stillhalten(i); if (!b.alle('takt', t, takt)) return; const n = Math.floor(t / takt), h = lied[n], letzte = n >= lied.length - 2; if (h === undefined || h < 0) return;
      const chor = n < 16 ? 1 : n < 32 ? 2 : 3, wer = letzte ? [0, 1, 2] : [n % chor];
      for (const i of wer) { v.gackern(i, letzte ? 520 : 300); const p = v.tierPunkt(i); b.hauch('note_' + (letzte ? 3 : 1 + n % 2), { x: p.x + 9, y: p.y - 14 }, Math.random() * 30 - 8, -48 - h * 2, { name: true, gross: 1.15, ms: 1500, dreh: Math.random() * 24 - 12 }); }
      if (b.laut) klang.gackern(h, letzte);
    } };
  },
  laternenzauber(b) {
    const partner = b.partner.find((d) => d.typ === 'laterne') ?? b.haupt, a = an(b.haupt, 9, -46), z = an(partner, 9, -46), [l, r] = a.x <= z.x ? [a, z] : [z, a];
    const geister = [0, 1, 2].map((i) => ({ im: b.im('lichtgeist', NACHTLUFT + i, 1 - i * .18), glanz: b.roh('schein', NACHTLUFT - 5).setBlendMode('ADD'), dran: 0 })), lampen = [l, r].map(() => b.roh('schein', NACHTLUFT - 6).setBlendMode('ADD')), hell = [0, 0], hoch = 26 + Math.hypot(r.x - l.x, r.y - l.y) * .16;
    return { dauer: 20, lauf(t, dt) {
      const da = Math.min(1, t * .8, (20 - t) * .9);
      geister.forEach((g, i) => {
        const w = Math.max(0, t - .6 - i * .55) / 3.1, teil = Math.floor(w), q = sanft(w - teil, .12, .88), hin = teil % 2 === 0, u = hin ? q : 1 - q, p = misch(l, r, u); p.y -= Math.sin(u * Math.PI) * hoch + Math.abs(Math.sin(q * Math.PI * 3)) * 5;
        if (teil !== g.dran) { g.dran = teil; hell[hin ? 0 : 1] = 1; b.farm.funken(hin ? l.x : r.x, hin ? l.y : r.y, 5); if (b.laut) klang.glitzern(i * 2 + (hin ? 0 : 3)); }
        setz(g.im, { x: p.x, y: p.y + Math.sin(t * 3 + i) * 2 }, da, !hin); g.im.setRotation((hin ? 1 : -1) * Math.sin(q * Math.PI) * .2); g.glanz.setPosition(p.x, p.y).setScale(.44 - i * .06).setAlpha(da * .38);
        if (b.alle('spur' + i, t, .11) && q > .03 && q < .97) b.hauch('punkt', p, Math.random() * 6 - 3, 9, { gross: .28, farbe: 0xffe07a, ms: 900, hell: true, tiefe: NACHTLUFT - 3 });
      });
      lampen.forEach((q, i) => { hell[i] = Math.max(0, hell[i] - dt * 1.1); const p = i ? r : l; q.setPosition(p.x, p.y).setScale(.8 + hell[i] * .5).setAlpha(da * (.08 + hell[i] * .42)); });
    } };
  },
  kaetzchen(b) {
    const katze = b.partner.find((d) => d.typ === 'katze')!, v = b.farm.ansichten.get(katze.nr) as HaustierAnsicht, tief = (b.farm.ansichten.get(b.haupt.nr)?.t ?? 100) + 2, sitz = an(b.haupt, 5, -13); let warte = 0, liegt = false;
    return { dauer: 21, ende: () => v.aufstehen(), lauf(t, dt) {
      if (!liegt) { warte += dt; const da = v.zurBank(b.haupt, spiel.stand); if (!da && warte < (da === null ? 2 : 14)) return true; if (!da) b.farm.funken(sitz.x, sitz.y - 10, 10); liegt = true; v.schlafen(sitz, tief, !!b.haupt.d); }
      if (t > 1 && t < 19 && b.alle('traum', t, 2.3)) { const p = { x: sitz.x + (b.haupt.d ? -10 : 10), y: sitz.y - 20 }; b.hauch('traum', p, b.haupt.d ? -8 : 8, -24, { name: true, gross: .9, ms: 2300 }); }
      if (t > 5 && b.alle('herz', t, 5)) b.hauch('s_herz', { x: sitz.x, y: sitz.y - 22 }, 3, -26, { name: true, gross: .16, ms: 1600 });
      if (b.laut && t < 18 && b.alle('schnurr', t, 1.5)) klang.schnurren();
      return false;
    } };
  },
  bienenherz(b) {
    const stock = an(b.haupt, -11, -24), bluete = an(b.partner[0], 0, -22), herz = { x: (bluete.x * 2 + mitte(b.haupt).x) / 3, y: Math.min(bluete.y, stock.y) - 80 }, n = 8;
    const form = (w: number): P => ({ x: herz.x + 16 * Math.sin(w) ** 3 * 4.1, y: herz.y - (13 * Math.cos(w) - 5 * Math.cos(2 * w) - 2 * Math.cos(3 * w) - Math.cos(4 * w)) * 3.7 });
    const l = Array.from({ length: n }, (_, i) => ({ im: b.im('biene', LUFT + i), x: stock.x, i, links: false })), mitteHerz = b.im('honigherz', LUFT - 2);
    return { dauer: 18, lauf(t) {
      for (const q of l) {
        const w = q.i / n * 6.283 + Math.max(0, t - 5) * .62, summ = { x: Math.sin(t * 7 + q.i * 2) * 3, y: Math.cos(t * 9 + q.i) * 2.5 }, a = q.i * .28, zurBluete = sanft(t, a, a + 1.6), zumHerz = sanft(t, 3 + a * .7, 5 + a * .7), heim = sanft(t, 14.6 + a * .5, 16.2 + a * .5);
        const an_ = { x: bluete.x + Math.cos(q.i * 2.4) * 22, y: bluete.y + Math.sin(q.i * 1.7) * 8 }, p = misch(misch(misch(stock, an_, zurBluete), form(w), zumHerz), stock, heim); p.x += summ.x; p.y += summ.y - Math.sin(zurBluete * Math.PI) * 14;
        if (Math.abs(p.x - q.x) > .25) q.links = p.x < q.x; q.x = p.x; setz(q.im, p, Math.min(1, (t - a) * 4, (1 - heim) * 6), q.links, 1, 1); q.im.setRotation(Math.sin(t * 22 + q.i) * .05);
        if (t > 5 && t < 14.4 && b.alle('spur' + q.i, t, .13)) b.hauch('punkt', p, 0, 3, { gross: .3, farbe: 0xffc93c, ms: 1500, tiefe: LUFT - 3 });
      }
      const g = sanft(t, 7.4, 8.2) * (1 - sanft(t, 14, 14.8)); setz(mitteHerz, { x: herz.x, y: herz.y + 2 }, g, false, 1, (.4 + .6 * g) * (1 + Math.sin(t * 4.2) * .06)); if (t > 7.5 && b.alle('fest', 0, 1)) { b.farm.funken(herz.x, herz.y, 12); if (b.laut) klang.spiele('herz'); }
      if (b.laut && t < 15 && b.alle('summ', t, .9)) klang.summen();
    } };
  },
};

/** Schaut nach, ob gerade ein Wunder möglich ist, und spielt es dort, wo man es auch sieht. */
export class Zauber {
  private jetzt: { id: WunderId; b: Buehne; szene: Szene; t: number; ort: P; platz: string; neu: boolean; gesehen: number; gemerkt: boolean } | null = null;
  private naechstes = performance.now() + 5000; private wieder = performance.now() + 90_000; private blick = 0; /** aus dem Buch heraus gewünscht */ private wunsch: WunderId | null = null; private hin = false; /** so weit weg war die Kamera, bevor wir näher herangefahren sind */ private vorher: { zoom: number; nah: number; x: number; y: number } | null = null;
  constructor(private farm: Farm) {}
  private passtZeit(id: WunderId) { const n = this.farm.leben.dunkel; return WUNDER[id].wann === 'nacht' ? n > .85 : n < .3; }
  /** Mitte der ganzen Szene: Laternen und Bienen brauchen Platz bis zum Mitspieler */
  private ort(id: WunderId, l: { haupt?: Ding; partner: Ding[] }): P { const mit = [l.haupt!, ...l.partner.filter((d) => (id === 'laternenzauber' && d.typ === 'laterne') || id === 'bienenherz')].map(mitte); return { x: mit.reduce((n, m) => n + m.x, 0) / mit.length, y: mit.reduce((n, m) => n + m.y, 0) / mit.length - (id === 'bienenherz' ? 92 : 40) }; }
  private sichtbar(p: P) { const q = this.farm.kamera.schirm(p.x, p.y); return q.x > 110 && q.x < innerWidth - 110 && q.y > 90 && q.y < innerHeight - 60; }
  /** Ist alles da und auch die richtige Tageszeit? */
  geht(id: WunderId) { return this.passtZeit(id) && lage(spiel.stand, id, spiel.jetzt()).bereit; }
  /** aus dem Buch: hinfahren und noch einmal ansehen */
  zeige(id: WunderId) { this.schluss(); this.wunsch = id; this.hin = true; this.blick = 0; }
  hinsehen() { this.hin = true; this.blick = 0; }
  private beginne(id: WunderId, l: { haupt?: Ding; partner: Ding[] }) {
    const h = l.haupt!, neu = !spiel.stand.wunder[id], b = new Buehne(this.farm, h, l.partner, neu || this.wunsch === id); this.jetzt = { id, b, szene: SZENEN[id](b), t: 0, ort: this.ort(id, l), platz: this.plaetze([h, ...l.partner]), neu, gesehen: 0, gemerkt: false }; this.wunsch = null; this.hin = false; ui.wunderRuf(null);
  }
  private plaetze(l: Ding[]) { const da = new Map(spiel.stand.dinge.map((d) => [d.nr, d])); return l.map((q) => { const d = da.get(q.nr); return d ? `${d.x},${d.y},${d.d ?? 0}` : '-'; }).join('|'); }
  private schluss() {
    const s = this.jetzt; if (!s) return; this.jetzt = null; s.szene.ende?.(); s.b.weg(); this.naechstes = performance.now() + 45_000; this.wieder = performance.now() + 120_000 + Math.random() * 150_000; if (s.gemerkt) ui.wunderFest(s.id);
    const v = this.vorher, k = this.farm.kamera; this.vorher = null; if (v && !this.farm.bau.an && !k.beruehrt && Math.abs(k.zoom - v.nah) < .02 && Math.hypot(k.x - v.x, k.y - v.y) < 90) k.hin(k.x, k.y, v.zoom); // wer inzwischen selbst geschoben oder gezoomt hat, behält seinen Blick
  }
  schritt(dt: number, s: Stand) {
    const a = this.jetzt, sek = Math.min(.1, dt / 1000);
    if (a) {
      if (this.farm.bau.an || this.plaetze([a.b.haupt, ...a.b.partner]) !== a.platz) { this.schluss(); return; }
      this.farm.wecken(); if (!a.szene.lauf(a.t, sek)) a.t += sek;
      if (a.neu && !a.gemerkt && this.sichtbar(a.ort) && !ui.offen && (a.gesehen += sek) > 1.5) a.gemerkt = spiel.tu({ art: 'wunderErlebt', id: a.id }).ok;
      if (a.t >= a.szene.dauer) this.schluss(); return;
    }
    if (performance.now() < this.blick) return; this.blick = performance.now() + 600;
    if (this.farm.still || this.farm.bau.an || ui.offen || ui.hilftGerade) { ui.wunderRuf(null); return; }
    const j = spiel.jetzt();
    if (this.wunsch) { const id = this.wunsch, l = lage(s, id, j); if (!l.bereit || !this.passtZeit(id)) { this.wunsch = null; return; } this.fahre(id, l); return; }
    const neu = performance.now() < this.naechstes ? undefined : WUNDER_LISTE.map((id) => ({ id, w: WUNDER[id] as Wunder, l: null as null | ReturnType<typeof lage> })).find((q) => !s.wunder[q.id] && s.stufe >= Math.min(q.w.ab, 2) && this.passtZeit(q.id) && (q.l = lage(s, q.id, j)).bereit);
    if (neu) { if (this.hin || this.sichtbar(this.ort(neu.id, neu.l!))) this.fahre(neu.id, neu.l!); else ui.wunderRuf(neu.w.wo); return; }
    ui.wunderRuf(null); this.hin = false; if (performance.now() < this.wieder) return; this.wieder = performance.now() + 30_000;
    const l = WUNDER_LISTE.filter((id) => s.wunder[id] && this.geht(id)).map((id) => ({ id, l: lage(s, id, j) })).filter((q) => this.sichtbar(this.ort(q.id, q.l))); if (l.length) { const q = l[Math.floor(Math.random() * l.length)]; this.beginne(q.id, q.l); }
  }
  /** erst hinfahren, dann beginnen, sobald der Ort im Bild ist und kein Finger mehr zieht */
  private fahre(id: WunderId, l: ReturnType<typeof lage>) {
    const p = this.ort(id, l); if (this.hin) { const k = this.farm.kamera, nah = Math.max(k.zoom, NAH); this.vorher = { zoom: this.vorher?.zoom ?? k.zoom, nah, x: p.x, y: p.y }; k.hin(p.x, p.y, nah); this.farm.wecken(); this.hin = false; this.blick = performance.now() + 1100; this.wartet = 0; if (!this.wunsch && spiel.stand.wunder[id]) this.wunsch = id; return; }
    if (this.sichtbar(p) || this.wartet++ > 2) { this.wartet = 0; this.beginne(id, l); }
  }
  private wartet = 0;
}
