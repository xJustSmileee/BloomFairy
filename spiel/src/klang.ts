// Alle Geräusche und die Musik entstehen hier aus einfachen Schwingungen. Es gibt keine Tondateien.
import { beiWahl, wahl } from './einstellungen';
import type { Aktion, Ergebnis } from './regeln/kern';
const LAUT = [0, .45, 1], hz = (n: number) => 440 * 2 ** ((n - 69) / 12);
/** Töne, die immer zusammenpassen (Fünftonleiter in C) */
const LEITER = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84], AKKORDE = [[48, 55, 64], [45, 52, 60], [53, 57, 60], [43, 55, 59], [48, 55, 64], [52, 55, 59], [53, 57, 60], [43, 50, 59]];
export type Laut = 'tipp' | 'saeen' | 'ernte' | 'frucht' | 'sammeln' | 'muenze' | 'fertig' | 'bauen' | 'fest' | 'level' | 'nein' | 'wasser' | 'fuettern' | 'geschenk' | 'rad' | 'graben' | 'herz' | 'papier';
class Klang {
  private c: AudioContext | null = null; private ton!: GainNode; private musik!: GainNode; private rauschen!: AudioBuffer; private regen: GainNode | null = null;
  private takt = 0; private naechster = 0; private motiv: (number | null)[] = []; private letzter = 5; private zuletzt = new Map<Laut, number>(); private ernteHoch = 0; private ernteZeit = 0;
  /** 0 Tag, 1 Nacht: nachts spielt die Musik langsamer */ dunkel = 0; private regenSoll = 0;
  start() {
    // Handys erlauben Ton erst nach der ersten Berührung
    for (const n of ['pointerdown', 'pointerup', 'touchend', 'keydown']) addEventListener(n, () => this.wecken(), { passive: true, capture: true });
    document.addEventListener('visibilitychange', () => { if (!this.c) return; if (document.hidden) void this.c.suspend(); else if (wahl.ton || wahl.musik) void this.c.resume().catch(() => {}); });
    beiWahl(() => { this.wecken(); this.pegel(); });
  }
  private wecken() {
    if (!wahl.ton && !wahl.musik) { if (this.c?.state === 'running') void this.c.suspend(); return; }
    if (!this.c) { try { this.aufbauen(); } catch { this.c = null; return; } }
    if (this.c && this.c.state !== 'running' && !document.hidden) void this.c.resume().catch(() => {});
  }
  private aufbauen() {
    const c = this.c = new AudioContext({ latencyHint: 'interactive' }), ende = c.createDynamicsCompressor(); ende.threshold.value = -14; ende.ratio.value = 5; ende.connect(c.destination);
    this.ton = c.createGain(); this.musik = c.createGain(); this.ton.connect(ende); this.musik.connect(ende);
    const b = this.rauschen = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const r = c.createBufferSource(), f = c.createBiquadFilter(); r.buffer = b; r.loop = true; f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = .4; this.regen = c.createGain(); this.regen.gain.value = 0; r.connect(f).connect(this.regen).connect(this.ton); r.start();
    this.pegel(); this.naechster = c.currentTime + .6; window.setInterval(() => this.planen(), 250);
  }
  private pegel() { if (!this.c) return; const t = this.c.currentTime; this.ton.gain.setTargetAtTime(LAUT[wahl.ton] * .5, t, .05); this.musik.gain.setTargetAtTime(LAUT[wahl.musik] * .32, t, .3); }
  /** Regenrauschen, 0 bis 1 */
  regnen(n: number) { if (!this.regen || !this.c || Math.abs(n - this.regenSoll) < .02) return; this.regenSoll = n; this.regen.gain.setTargetAtTime(n * .07, this.c.currentTime, .8); }

  /** ein Ton: hoch = Tonhöhe, nach = Verzögerung in Sekunden */
  private note(hoch: number, nach: number, dauer: number, laut: number, form: OscillatorType = 'sine', ziel = this.ton, gleiten = 0, weich = .006) {
    const c = this.c!, t = Math.max(c.currentTime, nach), o = c.createOscillator(), g = c.createGain(); o.type = form; o.frequency.setValueAtTime(hz(hoch), t); if (gleiten) o.frequency.exponentialRampToValueAtTime(hz(hoch + gleiten), t + dauer * .8);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + weich); g.gain.exponentialRampToValueAtTime(.0008, t + dauer); o.connect(g).connect(ziel); o.start(t); o.stop(t + dauer + .03);
  }
  private rausch(nach: number, dauer: number, laut: number, hell: number, art: BiquadFilterType = 'bandpass') {
    const c = this.c!, t = Math.max(c.currentTime, nach), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.rauschen; f.type = art; f.frequency.value = hell; f.Q.value = .9;
    g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(.0008, t + dauer); s.connect(f).connect(g).connect(this.ton); s.start(t, Math.random() * .6, dauer + .05);
  }
  private glocke(n: number, t: number, laut: number, ziel = this.ton, lang = 1.1) { this.note(n, t, lang, laut, 'sine', ziel); this.note(n + 19, t, lang * .35, laut * .28, 'sine', ziel); this.note(n + 24, t, lang * .18, laut * .16, 'triangle', ziel); }
  private get an() { return this.c?.state === 'running' && !!wahl.ton; }
  /** Töne für die kleinen Wunder */
  glitzern(n: number) { if (this.an) this.glocke(LEITER[(n * 3 + 2) % 5 + 6], this.c!.currentTime, .07, this.ton, .9); }
  gackern(stufe: number, alle = false) { if (!this.an) return; const t = this.c!.currentTime, h = LEITER[stufe]; this.note(h - 7, t, .05, .1, 'triangle', this.ton, 6); this.note(h, t + .045, .16, .15, 'triangle', this.ton, -1.5); this.rausch(t, .04, .05, 2400); if (alle) { this.note(h + 4, t + .05, .3, .1, 'triangle'); this.note(h - 5, t + .05, .3, .1, 'triangle'); } }
  schnurren() { if (!this.an) return; const t = this.c!.currentTime; for (let i = 0; i < 14; i++) this.rausch(t + i * .045, .04, .09 * Math.sin((i + 1) / 15 * Math.PI), 240, 'lowpass'); }
  summen() { if (!this.an) return; const t = this.c!.currentTime; this.note(57 + Math.random() * 3, t, .7, .025, 'sawtooth', this.ton, 2, .2); }
  spiele(l: Laut) {
    const c = this.c; if (!c || c.state !== 'running' || !wahl.ton) return; const t = c.currentTime, vor = this.zuletzt.get(l) ?? -1; if (t - vor < .045) return; this.zuletzt.set(l, t);
    switch (l) {
      case 'tipp': this.note(74, t, .07, .16, 'sine', this.ton, 5); break;
      case 'saeen': this.rausch(t, .09, .22, 700); this.note(55, t, .08, .2, 'sine', this.ton, -5); break;
      case 'ernte': case 'frucht': this.ernteHoch = t - this.ernteZeit < .6 ? Math.min(LEITER.length - 1, this.ernteHoch + 1) : 3; this.ernteZeit = t; this.rausch(t, .1, .16, l === 'ernte' ? 3800 : 1600); this.glocke(LEITER[this.ernteHoch], t, .2, this.ton, .45); break;
      case 'sammeln': this.glocke(76, t, .2, this.ton, .5); this.glocke(81, t + .07, .2, this.ton, .6); break;
      case 'muenze': for (const [i, n] of [88, 93, 100].entries()) this.glocke(n, t + i * .06, .13, this.ton, .5); break;
      case 'fertig': this.glocke(72, t, .2); this.glocke(79, t + .1, .2); break;
      case 'bauen': for (const i of [0, .13]) { this.rausch(t + i, .06, .4, 900); this.note(50, t + i, .09, .3, 'triangle', this.ton, -7); } break;
      case 'fest': for (const [i, n] of [67, 72, 76, 79].entries()) this.glocke(n, t + i * .09, .2); break;
      case 'level': for (const [i, n] of [60, 64, 67, 72, 76, 79, 84].entries()) this.glocke(n, t + i * .1, .22, this.ton, 1.5); break;
      case 'nein': this.note(57, t, .12, .18, 'triangle'); this.note(53, t + .1, .17, .18, 'triangle'); break;
      case 'wasser': this.rausch(t, .5, .3, 900, 'lowpass'); for (let i = 0; i < 4; i++) this.note(70 + i * 3, t + .08 * i, .1, .1, 'sine', this.ton, 9); break;
      case 'fuettern': for (const i of [0, .09, .19]) this.rausch(t + i, .06, .25, 1900); this.note(69, t + .2, .14, .14, 'sine', this.ton, 7); break;
      case 'geschenk': this.rausch(t, .18, .16, 5000); for (const [i, n] of [72, 76, 81, 84].entries()) this.glocke(n, t + .08 + i * .08, .18); break;
      case 'rad': { let z = 0; for (let i = 0; i < 30 && z < 3.3; i++) { this.rausch(t + z, .03, .2, 2600); z += .035 + (i / 30) ** 2.2 * .42; } break; }
      case 'graben': for (const i of [0, .22]) { this.rausch(t + i, .1, .4, 2300); this.note(84, t + i, .22, .1, 'triangle', this.ton, -1); } break;
      case 'herz': this.note(72, t, .16, .16, 'sine', this.ton, 5); this.note(79, t + .13, .22, .16, 'sine', this.ton, 3); break;
      case 'papier': this.rausch(t, .13, .2, 3300, 'highpass'); break;
    }
  }
  /** Musik wird immer ein kleines Stück im Voraus geplant */
  private planen() {
    const c = this.c; if (!c || c.state !== 'running') return; if (!wahl.musik) { this.naechster = c.currentTime + .4; return; }
    const schlag = .36 + this.dunkel * .1; if (this.naechster < c.currentTime) this.naechster = c.currentTime + .1;
    while (this.naechster < c.currentTime + .9) {
      const i = this.takt % 8, takt = Math.floor(this.takt / 8), a = AKKORDE[takt % AKKORDE.length], t = this.naechster, pause = Math.floor(takt / 16) % 3 === 2; // ab und zu nur leise Akkorde
      if (i === 0) for (const n of a) this.note(n, t, schlag * 8.6, .1, 'triangle', this.musik, 0, .7);
      if (i % 2 === 0) this.note(a[(i / 2) % 3] + 12, t, .9, .075, 'sine', this.musik);
      if (takt % 4 === 0 && i === 0) this.motiv = Array.from({ length: 16 }, () => Math.random() < .5 + this.dunkel * .2 ? null : this.letzter = Math.max(0, Math.min(10, this.letzter + Math.round((Math.random() - .5) * 5)))); // die Melodie wiederholt sich einmal, so bleibt sie im Ohr
      const m = this.motiv[(takt % 2) * 8 + i]; if (m !== null && m !== undefined && !pause) this.glocke(LEITER[m] + (this.dunkel > .5 ? 0 : 12), t + Math.random() * .012, .12, this.musik, 1.5);
      if (this.dunkel > .7 && i % 4 === 2 && Math.random() < .5) for (const k of [0, .05, .1]) this.note(104, t + k, .035, .02, 'sine', this.musik); // Grillen
      this.naechster += schlag; this.takt++;
    }
  }
  /** passendes Geräusch zu dem, was gerade passiert ist */
  zu(a: Aktion, e: Ergebnis) {
    if (!e.ok) { if (e.grund !== 'ungueltig' && e.grund !== 'nichtFertig') this.spiele('nein'); return; }
    if (e.aufstieg.length) { this.spiele('level'); return; }
    const l: Partial<Record<Aktion['art'], Laut>> = { saeen: 'saeen', ernten: 'ernte', pfluecken: 'frucht', einsammeln: 'sammeln', honig: 'sammeln', fuettern: 'fuettern', verwoehnen: 'herz', herstellen: 'tipp', nochmal: 'tipp', schuetzen: 'herz', abholen: 'fertig', liefern: 'papier', schenken: 'herz', herzHolen: 'fest', korbFuellen: 'bauen', projektFeiern: 'fest', reiheHolen: 'fest', brauen: 'wasser', heuteHolen: 'geschenk', tageHolen: 'fest', karrenLeeren: 'muenze', besuchAnnehmen: 'muenze', marktHolen: 'muenze', anbieten: 'papier', zeitungKaufen: 'papier', kisteFuellen: 'bauen', schiffAblegen: 'wasser', kaufen: 'bauen', verschieben: 'bauen', richtfest: 'fest', landKaufen: 'fest', raeumen: 'graben', ausbauen: 'fest', geschenkHolen: e.stand.geschenk.tag % 7 ? 'geschenk' : 'rad', truheOeffnen: 'geschenk', erfolgHolen: 'fest', graben: 'graben', botinHolen: 'sammeln', einholen: 'sammeln', aufgabeHolen: 'fest', wocheHolen: 'fest', saisonHolen: 'geschenk', kutscheFlott: 'fest', ladenOeffnen: 'fest', ortFeiern: 'fest', paketeHolen: 'geschenk', erzaehlen: 'herz', heimreise: 'papier', einlagern: 'tipp' };
    const q = l[a.art]; if (q) this.spiele(q);
  }
  get zustand() { return this.c?.state ?? 'aus'; } get kontext() { return this.c; }
}
export const klang = new Klang();
