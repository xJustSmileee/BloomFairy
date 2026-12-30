// Lindenwinkel zum Hinfahren: Dorfplatz mit Linde, Läden, Gästen und Kutsche. Die Regeln stehen in regeln/teile/ort.ts, hier wird nur gezeigt.
import { BEGEGNUNGEN, BEGEGNUNG_NAMEN, LADEN_NAMEN, LAEDEN, ORT_PLATZ, type Begegnung, type Laden } from '../regeln/daten';
import type { OrtGast } from '../regeln/kern';
import { ortFest, treffenDa } from '../regeln/teile/ort';
import { klang } from '../klang';
import { spiel } from '../spiel';
import { $ } from '../ui/bausteine';
import { gastFenster } from '../ui/fenster/gast';
import { ladenFensterDorf } from '../ui/fenster/gaestebuch';
import { ui } from '../ui/ui';
import { Buehne } from './buehne';
import { AUSGANG, HAEUSER, HALTESTELLE, KUTSCHE_Y, LINDE, PFLASTER, PLAETZE, gestruepp, RAHMEN, STELLEN, STRASSE_X, TREFF, WOHNHAEUSER, dorfkraut, dorfwald, wegUm, type P } from './dorfkarte';
import { Blase, Figur } from './figur';
import { G, gib, holen, trifftBild, type Bild } from './grafik';
import { bild, wuerfel } from './karte';
import { Kamera } from './kamera';
import { Leben, jahreszeit } from './leben';
import { heimfahren } from './reise';
const tiefe = (y: number) => 100 + (y + 2000) * .1;
/** platz = Warteplatz, sitz = [Laden, Tisch], wo = wohin er gerade gehört, alt = letzter bekannter Stand */
interface Da { f: Figur; platz: number; sitz: string; wo: string; alt: OrtGast; geht: boolean; versteckt: boolean }
interface Gespraech { id: Begegnung; neu: boolean; zeile: number; ab: number; hin: boolean }

export class Dorf extends Buehne {
  leben!: Leben; private gaeste = new Map<number, Da>(); private wild: Bild[][] = []; private schmuck: (Bild | null)[] = []; private kraut: [number, Bild][] = []; private winde: Bild[] = []; private laeden = {} as Record<Laden, { im: Bild; blase: Blase; wirt: Figur; offen: boolean }>;
  private kutsche!: Bild; private kutscheY = KUTSCHE_Y; private holt: 'steht' | 'weg' | 'kommt' = 'steht'; private pakete: Bild[] = []; private paketBlase!: Blase; private linde!: Bild; private reden: Gespraech | null = null; private ruhe = 0; private wieder = false; private stufe = 0; private abmelden = () => {}; private seit = 0;
  constructor(private fertig: () => void, private fest: Leben['fest']) { super('dorf'); }
  create() {
    const m = bild(...LINDE), w = G.wiese, k = w.groesse[0] * w.mass, x0 = Math.floor((RAHMEN.x0 - 200) / k) * k, y0 = Math.floor((RAHMEN.y0 - 200) / k) * k;
    for (let x = x0; x < RAHMEN.x1 + 200; x += k) for (let y = y0; y < RAHMEN.y1 + 200; y += k) this.add.image(x, y, 'wiese').setOrigin(0).setScale(w.mass * 1.0006).setDepth(-10);
    for (let y = -11; y < 38; y += 6) this.flach((y + 11) % 12 ? 'strasse_2' : 'strasse', STRASSE_X, y, -5);
    this.pflaster(); const r = wuerfel(8);
    for (const z of dorfkraut()) { const im = this.flach(z.bild, z.x, z.y, z.stelle === undefined ? .9 : 8, z.gross, r() < .5); if (z.stelle !== undefined) this.kraut.push([z.stelle, im]); }
    for (const z of dorfwald()) this.steht(z.bild, z.x, z.y, z.gross);
    for (const h of WOHNHAEUSER) this.haus(h.bild, h.x, h.y, 1.3, h.spiegel); this.haus('haltestelle', HALTESTELLE.x, HALTESTELLE.y, .95, HALTESTELLE.spiegel);
    for (const n of LADEN_NAMEN) { const h = HAEUSER[n], im = this.haus(h.bild, h.x, h.y, 1.35, h.spiegel); this.laeden[n] = { im, blase: new Blase(this), wirt: new Figur(this, `besucher_${LAEDEN[n].wer + 1}`, ...h.wer, 1.05, .0011, () => this.vorn(this.laeden[n].wirt)), offen: true }; this.laeden[n].wirt.schau(...(h.spiegel ? [1, 0] : [0, -1]) as P); }
    this.linde = this.haus('dorflinde', ...LINDE, 1.5); this.linde.setData('wind', 1); this.winde.push(this.linde); this.paketBlase = new Blase(this);
    STELLEN.forEach((s, i) => { this.wild[i] = [this.steht(s.wild, s.x, s.y, s.gross), ...gestruepp(i).map((z) => this.steht(z.bild, z.x, z.y, z.gross, r() < .5))].flat(); this.schmuck[i] = null; });
    this.kutsche = gib(this.add.image(0, 0, 'leer'), 'kutsche_h', 1.05); if (G.kutsche_h) this.fahren();
    this.kamera = new Kamera(this.game.canvas, { beruehrt: () => this.wecken(), greifen: () => { ui.zu(); return false; }, wischen: () => {}, loslassen: () => {}, halten: () => false, tippen: (x, y) => this.tippen(x, y) }, m.x, m.y - 20); this.kamera.rahmen(RAHMEN); this.kamera.zoom = innerHeight / 690; this.kamera.rahmen(RAHMEN);
    this.leben = new Leben(this, { ort: () => { const q = bild(3 + Math.random() * 14, 3 + Math.random() * 14); return { x: q.x, y: q.y - 26 }; }, lichter: () => this.lichter() }); this.leben.fest = this.fest;
    this.scale.on('resize', this.messen, this); this.messen(); this.seit = this.time.now; this.ruhe = 2600;
    this.abmelden = spiel.beiAenderung((a, e) => { if (a && e?.ok) this.abgleich(); });
    this.events.once('destroy', () => { this.abmelden(); this.scale.off('resize', this.messen, this); this.kamera.weg(); $('#rede').classList.remove('da'); });
    this.abgleich(true);
    // Erst zeigen, wenn alles Große da ist: So ploppt nach der Fahrt nichts auf
    const da = [...new Set(this.children.list.map((o) => (o as Bild).getData?.('name') as string | undefined))].filter((n): n is string => !!n); let offen = da.length; for (const n of da) holen(this, n, () => { if (!--offen) this.fertig(); });
  }
  private flach(n: string, x: number, y: number, t: number, mass = 1, spiegel = false) { const p = bild(x, y); return gib(this.add.image(p.x, p.y, 'leer'), n, mass, spiegel).setDepth(t); }
  private steht(n: string, x: number, y: number, mass: number, spiegel = false): Bild[] {
    const p = bild(x, y), im = gib(this.add.image(p.x, p.y, 'leer'), n, mass, spiegel).setDepth(tiefe(p.y)); if (/^b(aum|usch)/.test(n)) { im.setData('wind', (p.x * .013 + p.y * .007) % 6); this.winde.push(im); }
    return [im, this.add.image(p.x + 5, p.y + 1, 'schatten').setScale(.5 * mass).setDepth(9).setAlpha(.8)];
  }
  private haus(n: string, x: number, y: number, mass: number, spiegel = false) { const p = bild(x, y); if (n === 'dorflinde' || n === 'haltestelle') this.add.image(p.x + 6, p.y + 2, 'schatten').setScale(2.1 * mass, 2 * mass).setDepth(9).setAlpha(.8);
    else { const g = G[n + '_boden'] ? n : ''; this.flach(g ? n + '_boden' : 'boden_2', x, y, 7, mass, spiegel); this.flach(g ? n + '_gras' : 'gras_2', x, y, tiefe(p.y) + .5, mass, spiegel); }
    return gib(this.add.image(p.x, p.y, 'leer'), n, mass, spiegel).setDepth(tiefe(p.y)); }
  private pflaster() {
    const da = new Set(PFLASTER.map(([x, y]) => `${x},${y}`));
    for (const [x, y] of PFLASTER) {
      const t = 2 + (x - y + 64) * .004; this.flach('weg_stein', x, y, t, 1, (x + y) % 2 === 1);
      ([[1, 0, 'vorn', false], [0, -1, 'vorn', true], [0, 1, 'hinten', false], [-1, 0, 'hinten', true]] as [number, number, string, boolean][]).forEach(([a, b, n, s]) => { if (!da.has(`${x + a},${y + b}`)) this.flach('weg_rand_' + n, x, y, 2.9, 1, s); });
    }
  }
  private lichter(): [number, number, number, number][] {
    const l: [number, number, number, number][] = LADEN_NAMEN.map((n) => { const p = bild(HAEUSER[n].x, HAEUSER[n].y); return [p.x, p.y - 34, 3.6, spiel.stand.ort.laeden[n] ? .55 : .12]; });
    for (const h of WOHNHAEUSER) { const p = bild(h.x, h.y); l.push([p.x, p.y - 34, 2.8, .45]); } const m = bild(...LINDE); l.push([m.x, m.y - 70, 3.4, .6]);
    STELLEN.forEach((s, i) => { if (s.dann === 'laterne' && this.schmuck[i]) { const p = bild(s.x, s.y); l.push([p.x, p.y - 52, 2, .95]); } }); return l;
  }
  /** Wer vor einem Haus steht, steht auch vor dessen Bild */
  private vorn(f?: Figur) { return f ? tiefe(bild(f.x, f.y).y) + 6 : 0; }

  // ---------- Spielstand und Bild abgleichen ----------
  private abgleich(start = false) {
    const s = spiel.stand, o = s.ort;
    STELLEN.forEach((q, i) => {
      if (o.platz.includes(i) && this.wild[i].length) { const p = bild(q.x, q.y); this.winde = this.winde.filter((w) => !this.wild[i].includes(w)); for (const im of [...this.wild[i], ...this.kraut.filter(([n]) => n === i).map(([, k]) => k)]) { if (start) im.destroy(); else this.tweens.add({ targets: im, scaleX: 0, scaleY: 0, alpha: 0, duration: 420, delay: Math.random() * 260, ease: 'Back.In', onComplete: () => im.destroy() }); } this.wild[i] = []; this.kraut = this.kraut.filter(([n]) => n !== i); if (!start) { this.funken(p.x, p.y - 24, 18); for (let n = 0; n < 4; n++) this.woelkchen(p.x + n * 16 - 24, p.y - 10, tiefe(p.y) + 1); } }
      if (!this.wild[i].length && !this.schmuck[i]) { const neu = o.stufe >= q.ab ? this.steht(q.dann, q.x, q.y, q.dann === 'brunnen' ? 1 : 1.05, q.spiegel)[0] : this.steht('busch_' + (jahreszeit() === 'winter' ? 'winter' : 'fruehling'), q.x, q.y, 1.05)[0]; neu.setData('klein', o.stufe < q.ab); this.schmuck[i] = neu; if (!start) this.auftauchen(neu, 350); }
      else if (this.schmuck[i]?.getData('klein') && o.stufe >= q.ab) { const alt = this.schmuck[i]!, neu = this.steht(q.dann, q.x, q.y, 1.05, q.spiegel)[0]; alt.destroy(); this.winde = this.winde.filter((w) => w !== alt); this.schmuck[i] = neu; if (!start) { this.auftauchen(neu, i * 160); const p = bild(q.x, q.y); this.time.delayedCall(i * 160 + 200, () => this.funken(p.x, p.y - 30, 16)); } }
    });
    if (o.stufe >= 5 && this.stufe < 5) { const t = this.steht('torbogen', 13.9, 10.5, 1.25, true)[0]; if (!start) this.auftauchen(t, 900); }
    for (const n of LADEN_NAMEN) { const l = this.laeden[n], offen = !!o.laeden[n]; if (l.offen !== offen) { l.offen = offen; if (offen) { l.im.clearTint(); if (!start) { const p = bild(HAEUSER[n].x, HAEUSER[n].y); for (let i = 0; i < 5; i++) this.time.delayedCall(i * 180, () => this.funken(p.x + Math.random() * 160 - 80, p.y - 40 - Math.random() * 100, 14)); this.federn(l.im); } } else l.im.setTint(0x9aa4b8); } }
    this.stufe = o.stufe;
    const neu = o.gaeste.filter((g) => !this.gaeste.has(g.nr)); if (start) for (const g of neu) this.dazu(g); else if (neu.length && this.holt === 'steht') this.holt = 'weg'; // die Kutsche fährt los und holt sie
    for (const [nr, q] of this.gaeste) { const g = o.gaeste.find((x) => x.nr === nr); if (g) q.alt = g; else if (!q.geht) { q.geht = true; q.wo = 'heim'; if (this.reden && BEGEGNUNGEN[this.reden.id].wer.includes(q.alt.wer)) this.schweigen(); q.f.geh(...wegUm([q.f.x, q.f.y], AUSGANG[0]), AUSGANG[1]); } }
    this.paketeZeigen(o.pakete, start); this.leben?.leuchten();
  }
  private auftauchen(im: Bild, warte: number) { const x = im.getData('mx') as number, y = im.getData('my') as number; im.setScale(0); this.tweens.add({ targets: im, scaleX: x, scaleY: y, duration: 480, delay: warte, ease: 'Back.Out' }); }
  private federn(im: Bild) { if (im.getData('federt')) return; const x = im.getData('mx') as number, y = im.getData('my') as number; im.setData('federt', true); this.tweens.chain({ targets: im, tweens: [{ scaleX: x * 1.045, scaleY: y * .94, duration: 80 }, { scaleX: x * .98, scaleY: y * 1.035, duration: 100 }, { scaleX: x, scaleY: y, duration: 220, ease: 'Back.Out' }], onComplete: () => { if (im.active) im.setScale(x, y).setData('federt', false); } }); }
  /** Päckchen liegen vorn an der Rundbank */
  private paketeZeigen(n: number, start: boolean) {
    const soll = Math.min(7, n); while (this.pakete.length > soll) this.pakete.pop()!.destroy();
    while (this.pakete.length < soll) { const i = this.pakete.length, a = -.785 + [0, .3, -.3, .6, -.6, .15, -.15][i], h = i > 4 ? 17 : 0, p = bild(LINDE[0] + 1.32 * Math.cos(a), LINDE[1] + 1.32 * Math.sin(a)), im = gib(this.add.image(p.x, p.y - 9 - h, 'leer'), 's_geschenk', .62 - (i % 3) * .05).setDepth(tiefe(p.y) + (h ? 1 : 0)); this.pakete.push(im); if (!start) this.auftauchen(im, 200); }
  }
  /** einen Gast dorthin stellen, wo er hingehört, oder von der Kutsche aus loslaufen lassen */
  private dazu(g: OrtGast, vonKutsche = false) {
    const voll = [...this.gaeste.values()].filter((q) => !q.geht).map((q) => q.platz), platz = Math.max(0, PLAETZE.findIndex((_, i) => !voll.includes(i))), q: Da = { f: null as unknown as Figur, platz, sitz: '', wo: '', alt: g, geht: false, versteckt: false };
    q.f = new Figur(this, `besucher_${g.wer + 1}`, ...(vonKutsche ? AUSGANG[1] : PLAETZE[platz]), 1.05, .0014, () => this.vorn(q.f)); this.gaeste.set(g.nr, q); this.schicken(q, !vonKutsche);
  }
  /** Wo gehört der Gast gerade hin? Isst oder schnuppert er, an ein Tischchen, sonst an seinen Warteplatz. */
  private schicken(q: Da, sofort = false) {
    const j = spiel.jetzt(), isst = q.alt.wunsch.filter((w) => w.bis && w.bis > j).sort((a, b) => a.bis! - b.bis!)[0], wo = isst ? isst.laden : 'platz'; if (q.wo === wo) return; q.wo = wo; let ziel = PLAETZE[q.platz]; q.sitz = '';
    if (isst) { const belegt = [...this.gaeste.values()].map((x) => x.sitz), s = HAEUSER[isst.laden].sitze, i = Math.max(0, s.findIndex((_, n) => !belegt.includes(isst.laden + n))); q.sitz = isst.laden + i; ziel = s[i]; }
    if (sofort) { q.f.x = ziel[0]; q.f.y = ziel[1]; q.f.schau(...(ziel[0] - LINDE[0] + ziel[1] - LINDE[1] > 0 ? [0, -1] : [1, 0]) as P); } else q.f.geh(...wegUm([q.f.x, q.f.y], ziel));
  }

  // ---------- Begegnungen ----------
  private gespraech(zeit: number) {
    const g = this.reden, s = spiel.stand, wer = (i: number) => [...this.gaeste.values()].find((q) => q.alt.wer === i && !q.geht);
    if (!g) {
      if (zeit - this.seit < this.ruhe || ui.offen || this.holt !== 'steht') return; const frei = (i: number) => { const q = wer(i); return !!q && q.wo === 'platz' && q.f.steht; };
      const l = BEGEGNUNG_NAMEN.filter((b) => treffenDa(s, b) && BEGEGNUNGEN[b].wer.every(frei)), neu = l.find((b) => !s.ort.treffen[b]), id = neu ?? (this.wieder ? undefined : l[0]); if (!id) { this.ruhe = zeit - this.seit + 1500; return; }
      if (!neu) { this.wieder = true; if (Math.random() < .5) return; }
      this.reden = { id, neu: !!neu, zeile: -1, ab: 0, hin: true }; BEGEGNUNGEN[id].wer.forEach((w, i) => { const q = wer(w)!; q.wo = 'treff'; q.f.geh(...wegUm([q.f.x, q.f.y], TREFF[i])); }); return;
    }
    const b = BEGEGNUNGEN[g.id], [l, r] = b.wer.map(wer); if (!l || !r || l.wo !== 'treff' || r.wo !== 'treff') { this.schweigen(); return; }
    if (g.hin) { if (!l.f.steht || !r.f.steht) return; g.hin = false; } l.f.schau(1, 0); r.f.schau(0, -1);
    const e = $('#rede'); if (zeit > g.ab) {
      g.zeile++; g.ab = zeit + 2900; const z = b.zeilen[g.zeile] as [0 | 1, string] | undefined;
      if (!z) { const m = bild((l.f.x + r.f.x) / 2, (l.f.y + r.f.y) / 2); this.zeichen(b.zeichen, m.x, m.y - 80); if (g.neu && spiel.tu({ art: 'begegnen', id: g.id }).ok) { klang.spiele('fest'); ui.neuImBuch(b.name); } this.schweigen(); return; }
      e.textContent = z[1]; e.classList.toggle('rechts', z[0] === 1); if (g.zeile) this.zeichen(b.zeichen, ...((q) => [q.x, q.y - 92] as P)(bild(...(z[0] ? [r.f.x, r.f.y] : [l.f.x, l.f.y]) as P)), 2);
    }
    const f = b.zeilen[g.zeile][0] ? r.f : l.f, p = bild(f.x, f.y), k = this.kamera.schirm(p.x, p.y - 92); e.style.transform = `translate(${Math.min(innerWidth - e.offsetWidth - 8, Math.max(8, k.x - (b.zeilen[g.zeile][0] ? e.offsetWidth - 34 : 34)))}px,${Math.max(60, k.y - e.offsetHeight - 8)}px)`; e.classList.toggle('da', !ui.offen);
  }
  private schweigen() { this.reden = null; $('#rede').classList.remove('da'); this.ruhe = this.time.now - this.seit + 9000; for (const q of this.gaeste.values()) if (q.wo === 'treff') { q.wo = ''; if (!q.geht) this.schicken(q); } }
  private zeichen(n: string, x: number, y: number, viele = 6) { for (let i = 0; i < viele; i++) { const im = gib(this.add.image(x + Math.random() * 60 - 30, y, 'leer'), 's_' + n, .3).setDepth(45000), g = im.scaleX; im.setScale(0); this.tweens.add({ targets: im, scale: g * (.7 + Math.random() * .6), y: y - 60 - Math.random() * 40, duration: 900, delay: i * 110, ease: 'Quad.Out', onComplete: () => this.tweens.add({ targets: im, alpha: 0, duration: 350, onComplete: () => im.destroy() }) }); } }

  // ---------- Finger ----------
  private tippen(x: number, y: number) {
    if (this.paketBlase.trifft(x, y) || this.pakete.some((p) => trifftBild(p, x, y))) { this.auspacken(); return; }
    const l = [...this.gaeste].filter(([, q]) => !q.geht && (q.f.trifftBlase(x, y) || trifftBild(q.f.im, x, y))).sort((a, b) => b[1].f.y - a[1].f.y); if (l.length) { const [nr, q] = l.at(-1)!; this.federn(q.f.im); ui.oeffnen(gastFenster(nr)); return; }
    for (const n of LADEN_NAMEN) if (this.laeden[n].blase.trifft(x, y)) { ui.oeffnen(ladenFensterDorf(n)); return; }
    const i = this.wild.findIndex((w) => w.some((im) => trifftBild(im, x, y)) || (w.length && Math.abs(w[0].x - x) < 46 && y < w[0].y + 26 && y > w[0].y - 80)); if (i >= 0) { const e = spiel.tu({ art: 'ortRaeumen', stelle: i }), p = bild(STELLEN[i].x, STELLEN[i].y); if (e.ok) { ui.fliegen(e.plus, p.x, p.y - 40, 0, e.ep); klang.spiele('graben'); if (e.stand.ort.platz.length === ORT_PLATZ) { klang.spiele('fest'); ui.melden('Der Dorfplatz ist wieder frei. Wie schön er ist!'); } } return; }
    if (trifftBild(this.kutsche, x, y)) { heimfahren(); return; }
    for (const n of LADEN_NAMEN) if (trifftBild(this.laeden[n].im, x, y) || trifftBild(this.laeden[n].wirt.im, x, y)) { this.federn(this.laeden[n].im); ui.oeffnen(ladenFensterDorf(n)); return; }
    if (trifftBild(this.linde, x, y)) { this.federn(this.linde); this.funken(x, y, 6); this.woelkchen(x, y, 40000, .5); }
  }
  private auspacken() { const p = bild(...LINDE), e = spiel.tu({ art: 'paketeHolen' }); if (e.ok) { this.funken(p.x, p.y + 20, 24); ui.gewinn(e, this.kamera.schirm(p.x, p.y)); } }
  /** ein Satz, der beim ersten Besuch weiterhilft */
  tipp(): string {
    const s = spiel.stand, o = s.ort; if (ui.offen || o.stufe > 1 || this.reden) return '';
    if (ortFest(s)) return 'Es spricht sich herum! Tippe oben auf das wackelnde Schild mit der Blüte.'; const n = s.zaehler.dorfwuensche ?? 0;
    if (!o.platz.length && !n) return 'Willkommen in Lindenwinkel! Der Platz ist ganz zugewuchert. Tippe auf Büsche und Steine.';
    if (!n && o.gaeste.length) return 'Deine ersten Gäste sind da! Tippe einen an und bring ihm, was er sich wünscht.';
    return o.platz.length < ORT_PLATZ ? `Noch ${ORT_PLATZ - o.platz.length} Stellen, dann ist der Dorfplatz frei.` : '';
  }

  // ---------- jeder Bildschritt ----------
  private fahren(dt = 0) {
    if (this.holt !== 'steht') { this.kutscheY += dt * .0052; if (this.holt === 'weg' && this.kutscheY > 27) { this.kutscheY = -7; this.holt = 'kommt'; } if (this.holt === 'kommt' && this.kutscheY >= KUTSCHE_Y) { this.kutscheY = KUTSCHE_Y; this.holt = 'steht'; spiel.stand.ort.gaeste.filter((g) => !this.gaeste.has(g.nr)).forEach((g, i) => this.time.delayedCall(i * 900, () => { if (!this.gaeste.has(g.nr) && spiel.stand.ort.gaeste.some((q) => q.nr === g.nr)) this.dazu(g, true); })); } }
    const p = bild(STRASSE_X, this.kutscheY), h = this.holt === 'steht' ? 0 : Math.abs(Math.sin(this.time.now / 95)) * 5; this.kutsche.setPosition(p.x, p.y - h).setDepth(tiefe(p.y));
  }
  update(zeit: number, dt: number) {
    this.blick(dt); const s = spiel.stand; this.fahren(Math.min(dt, 60)); this.gespraech(zeit);
    for (const im of this.winde) im.rotation = Math.sin(zeit / 1500 + (im.getData('wind') as number)) * (im === this.linde ? .005 : .009);
    for (const [nr, q] of this.gaeste) {
      if (!q.geht && q.wo !== 'treff') this.schicken(q); const w = q.alt.wunsch.find((x) => !x.bis), ruft = !q.geht && q.wo === 'platz' && q.f.steht && !!w;
      q.f.schritt(zeit, dt, ruft ? 's_' + w!.ware : ''); if (q.f.steht && q.sitz) { q.f.schau(...(q.sitz.startsWith('blueten') ? [-1, 0] : [0, 1]) as P); if (Math.random() < dt / 7000) { const p = bild(q.f.x, q.f.y); this.zeichen('herz', p.x, p.y - 84, 1); } }
      if (q.geht) { const weit = q.f.x > 13.6; if (weit) q.f.im.setAlpha(Math.max(0, 15 - q.f.x)); if (q.f.steht) { q.f.weg(); this.gaeste.delete(nr); } }
    }
    for (const n of LADEN_NAMEN) { const l = this.laeden[n], h = HAEUSER[n], p = bild(h.x, h.y), frei = !l.offen && s.ort.stufe >= LAEDEN[n].ab; l.wirt.schritt(zeit, dt); l.blase.zeige(frei ? 's_muenze' : '', p.x, p.y - 150, zeit, { unten: p.y - 40 }); }
    const m = bild(...LINDE); this.paketBlase.zeige(s.ort.pakete ? 's_geschenk' : '', m.x, m.y - 6, zeit, { fertig: true, zahl: s.ort.pakete }); this.leben.schritt(zeit, dt); ui.schritt();
  }
  /** zu einem Gast hinschauen */
  hinsehen(nr: number) { const q = this.gaeste.get(nr); if (q) { const p = bild(q.f.x, q.f.y); this.kamera.hin(p.x, p.y - 30); this.funken(p.x, p.y - 50, 10); } }
}
