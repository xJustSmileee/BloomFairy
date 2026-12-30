// Menüs als HTML über dem Spielfeld: Kopfleiste, Knöpfe, Meldungen, Säen und der Rahmen für alle Fenster.
import { ANSEHEN, eintraege, epBis, FREUND, FUND, FUND_TEXTE, HINDERNISSE, MATERIAL, objekt, PFLANZEN, PRODUKTE, WAREN, type Menge, type Pflanze, type Speicher, type Ware, type WunderId, WUNDER } from '../regeln/daten';
import { anteil, belegt, dingVon, hat, platz, reicht, uhrFaellig, type Aktion, type Ding, type Ergebnis } from '../regeln/kern';
import { belebenPreis } from '../regeln/teile/baeume';
import { einlagerbar, splitterFuer } from '../regeln/teile/bauen';
import { klang } from '../klang';
import { spiel } from '../spiel';
import { datei } from '../welt/grafik';
import type { Buehne } from '../welt/buehne';
import type { Dorf } from '../welt/dorf';
import { heimfahren } from '../welt/reise';
import type { Farm } from '../welt/szene';
import { erfuellbar, ortFest } from '../regeln/teile/ort';
import { gaestebuchFenster } from './fenster/gaestebuch';
import { abgleich } from './abgleich';
import { $, aufzaehlen, dauer, haus, icon, menge, warenBilder, zahl } from './bausteine';
import { Einfuehrung, type Zeig } from './einfuehrung';
import type { Fenster, Punkt } from './fenster';
import { feldTempo } from '../regeln/teile/felder';
import { beimStart } from '../app/app';
import { appFenster } from './fenster/app';
import { dorfFenster, dorfZahl } from './fenster/dorf';
import { besuchFenster } from './fenster/besuch';
import { botinFenster } from './fenster/botin';
import { farmFenster } from './fenster/farm';
import { freudeFenster, freudeOffen, geschenkDa } from './fenster/freude';
import { grussFenster } from './fenster/gruss';
import { gehegeFenster } from './fenster/gehege';
import { ladenFenster } from './fenster/laden';
import { landFenster } from './fenster/land';
import { lagerFenster } from './fenster/lager';
import { marktFenster } from './fenster/markt';
import { mineFenster } from './fenster/mine';
import { schiffFenster } from './fenster/schiff';
import { seeFenster } from './fenster/see';
import { aufstiegFenster, stufeFenster } from './fenster/stufe';
import { tafelFenster } from './fenster/tafel';
import { werkFenster } from './fenster/werk';
import { wunderFenster } from './fenster/wunder';
import { bereitlegen } from './vorrat';

type Gut = Extract<Ergebnis, { ok: true }>;

class Ui {
  farm!: Farm; /** gerade in Lindenwinkel zu Besuch */ dorf: Dorf | null = null;
  /** was gerade zu sehen ist: Farm oder Dorf */ get buehne(): Buehne { return this.dorf ?? this.farm; }
  private fenster: Fenster | null = null; private frisch = true; private hoehe = 0; private klein = 1; private blatt = ''; private bild = ''; private takt = 0; private meldeZeit = 0; private aufstiege: number[] = []; private gewarnt = false; private seite = new Map<string, number>();
  private chip: { ende: () => number; ab: number; text: string; x: number; y: number; bis: number; ding?: number; mehr?: string } | null = null;
  private marlene = new Einfuehrung(); private hinweis = ''; private hinId = ''; private hinAnteil = 0; private handAb = 0; private beruehrt = -9999; private ziehen: { p: Pflanze; id: number; x: number; y: number; weit: boolean; feld: number; gesaet: number; rolle: number } | null = null;

  start() {
    $('#ui').innerHTML = `<div class="leiste"><button class="pille stufe" id="stufe"><span class="stern">${icon('stern')}<b></b></span><span class="balken"><i></i></span></button><div class="pille" id="muenzen">${icon('muenze')}<b></b></div><button class="pille" id="ansehen">${icon('ansehen', 'breit')}<b></b><span class="balken"><i></i></span></button><div class="pille" id="splitter">${icon('splitter')}<b></b></div></div>
      <div class="leiste rechts"><button class="pille" id="speicher">${icon('silo', 'breit')}<b></b><span class="balken"><i></i></span></button><button class="pille" id="lager">${icon('lager', 'breit')}<b></b><span class="balken"><i></i></span></button></div>
      <div class="knoepfe" id="links"><button class="rund" id="laden">${icon('laden')}<small>Laden</small></button><button class="rund" id="umbauen">${icon('hammer')}<small>Umbauen</small></button></div><div class="knoepfe" id="rechts"><button class="rund versteckt" id="buch">${icon('wunder')}<small>Wunder</small></button><button class="rund" id="meinefarm">${icon('zahnrad')}<small>Farm</small></button><button class="rund" id="dorfknopf">${icon('dorf')}<small>Dorf</small></button><button class="rund" id="freude">${icon('geschenk')}<small>Geschenke</small></button></div>
      <div class="knoepfe" id="dorflinks"><button class="rund" id="heim">${icon('kutsche')}<small>Zur Farm</small></button></div><div class="knoepfe" id="dorfrechts"><button class="rund" id="gaestebuch">${icon('gaestebuch')}<small>Gästebuch</small></button></div><div id="rede"></div>
      <div id="schauleiste"><button class="knopf" data-s="bild">Bild speichern</button><button class="knopf ruhig" data-s="ende">Zurück</button></div><div id="bauleiste"></div><div id="licht"></div><div id="hilfe"></div><div id="meldung"></div><button id="wunderruf"></button><div id="chip"></div><div id="saat"></div><div id="schleier"><div id="fenster"></div></div><div id="zeiger"><i></i></div><div id="fahrt"></div><div id="start"><div>${haus('muehle', 150, 170)}<p>Die Farm erwacht …</p><span class="balken"><i></i></span></div></div>`;
    $('#lager').onclick = () => this.lager('lager'); $('#speicher').onclick = () => this.lager('ernte'); $('#stufe').onclick = () => this.oeffnen(stufeFenster());
    $('#hilfe').onclick = (e) => { if ((e.target as HTMLElement).id === 'genug') { this.marlene.ende(); this.zeigeHilfe(); this.melden('In Ordnung! Die Hilfe findest du unter „Farm“.'); } };
    $('#laden').onclick = () => this.oeffnen(ladenFenster()); $('#meinefarm').onclick = () => this.oeffnen(farmFenster()); $('#freude').onclick = () => this.oeffnen(freudeFenster()); $('#umbauen').onclick = () => this.farm.bau.start(); $('#dorfknopf').onclick = () => this.oeffnen(dorfFenster()); $('#buch').onclick = () => { const id = this.wunderNeu; this.wunderNeu = null; $('#buch').classList.remove('neues-wunder'); this.meldeZeit = 0; $('#meldung').classList.remove('da'); this.oeffnen(wunderFenster(id)); }; $('#wunderruf').onclick = () => { this.wunderRuf(null); this.farm.zauber.hinsehen(); };
    $('#heim').onclick = () => heimfahren(); $('#gaestebuch').onclick = () => this.oeffnen(gaestebuchFenster()); $('#ansehen').onclick = () => this.oeffnen(gaestebuchFenster('ansehen'));
    $('#schauleiste').onclick = (e) => { const t = (e.target as HTMLElement).closest<HTMLElement>('[data-s]')?.dataset.s; if (t === 'ende') this.schau(false); if (t === 'bild') this.farm.foto(); };
    $('#schleier').addEventListener('click', (e) => { if (e.target === e.currentTarget && this.fenster?.id !== 'aufstieg') this.schliessen(); });
    $('#fenster').addEventListener('click', (e) => this.klick(e)); $('#fenster').addEventListener('scroll', (e) => this.geblaettert(e.target as HTMLElement), true);
    $('#bauleiste').addEventListener('click', (e) => this.bauKlick(e)); $('#chip').addEventListener('click', (e) => this.chipKlick(e));
    $('#ui').addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('button')) klang.spiele('tipp'); }, true); klang.start();
    addEventListener('pointerdown', () => { this.beruehrt = performance.now(); }, true); this.saatZiehen(); addEventListener('resize', () => { this.frisch = true; this.passen(); this.zeichnen(true); });
    spiel.beiAenderung((a, e) => { if (a && e) this.geaendert(a, e); });
    this.kopf();
  }
  laden(p: number) { const b = document.querySelector<HTMLElement>('#start .balken i'); if (b) b.style.width = `${p * 100}%`; }
  bereit(f: Farm) { this.farm = f; bereitlegen(spiel.stand.dinge.flatMap((d) => d.beet ? [d.beet.pflanze] : [])); $('#start').classList.add('weg'); setTimeout(() => $('#start').remove(), 600); this.zeigeHilfe(); beimStart(() => this.oeffnen(appFenster())); }

  imDorf(d: Dorf | null) { this.dorf = d; document.body.classList.toggle('imdorf', !!d); this.hinweis = ''; $('#zeiger').classList.remove('da'); $('#licht').classList.remove('da'); this.kopf(); this.zeigeHilfe(); }
  neuImBuch(name: string) { this.melden(''); $('#meldung').innerHTML = `${icon('gaestebuch', 'fund')}<span><b>Neue Begegnung im Gästebuch</b><br>${name}</span>`; this.meldeZeit = performance.now() + 4200; this.flug('gaestebuch', { x: innerWidth / 2, y: innerHeight - 90 }, '#gaestebuch', 900); }

  // ---------- Kopfleiste, Meldungen, fliegende Waren ----------
  private kopf() {
    const s = spiel.stand; $('#buch').classList.toggle('versteckt', s.stufe < 3 && !Object.keys(s.wunder).length); $('#dorfknopf').classList.toggle('versteckt', s.stufe < FREUND.ab); $('#ui').classList.toggle('mitdorf', s.stufe >= FREUND.ab);
    $('#muenzen b').textContent = zahl(s.muenzen); $('#splitter b').textContent = zahl(s.splitter); 
    if (this.dorf) { const o = s.ort, a = ANSEHEN[o.stufe - 1].ab, b = ANSEHEN[o.stufe]?.ab; $('#ansehen b').textContent = String(o.stufe); $('#ansehen .balken i').style.width = `${b ? Math.min(100, (o.punkte - a) / (b - a) * 100) : 100}%`; $('#ansehen').classList.toggle('fest', ortFest(s)); }
    $('#stufe b').textContent = String(s.stufe); $('#stufe .balken i').style.width = `${Math.min(100, s.ep / epBis(s.stufe) * 100)}%`;
    for (const [q, wo] of [['#speicher', 'ernte'], ['#lager', 'lager']] as const) { const n = belegt(s, wo), p = platz(s, wo); $(q + ' b').textContent = `${n}/${p}`; $(q + ' .balken i').style.width = `${Math.min(100, n / p * 100)}%`; $(q).classList.toggle('voll', n > p - 3); }
  }
  /** rote Zahl am Knopf: so viel gibt es abzuholen */
  private anzahl(q: string, n: number) { let e = $(q).querySelector('em'); if (!n) { e?.remove(); return; } if (!e) $(q).append(e = document.createElement('em')); if (e.textContent !== String(n)) e.textContent = String(n); }
  private geaendert(a: Aktion, e: Ergebnis) {
    klang.zu(a, e);
    if (!e.ok) { this.nein(a, e); return; }
    this.kopf(); if (e.muenzen) this.huepfen('#muenzen'); if (e.splitter) this.huepfen('#splitter'); if (e.ep) this.huepfen('#stufe');
    if (!['materialHolen', 'zeitungKaufen'].includes(a.art)) { const f = eintraege(e.plus).filter(([w]) => WAREN[w].ort === 'kiste'); if (f.length) this.baumaterial(f); }
    if (a.art === 'uhr' && e.ep > 0) this.melden('Deine geschafften Aufgaben wurden gutgeschrieben.'); if (spiel.speicherFehler && !this.gewarnt) { this.gewarnt = true; this.melden('Achtung: Dein Handy lässt das Speichern gerade nicht zu.'); }
    e.funde.forEach((f, i) => setTimeout(() => this.fundstueck(f.id, f.neu), 500 + i * 1500));
    for (const n of e.aufstieg) { this.aufstiege.push(n); this.marlene.aufstieg(n); }
    this.zeichnen(true);
  }
  private nein(a: Aktion, e: Extract<Ergebnis, { ok: false }>) {
    switch (e.grund) {
      case 'lagerVoll': { const korn = a.art === 'ernten' || a.art === 'pfluecken' || (a.art === 'zeitungKaufen' && WAREN[spiel.stand.zeitung!.angebote[a.i].ware].ort === 'ernte') || (a.art === 'botinHolen' && WAREN[spiel.stand.botin.weg!.ware].ort === 'ernte'); this.melden(`${korn ? 'Der Kornspeicher' : 'Das Lagerhaus'} ist voll. Verbrauche etwas oder bau aus.`); this.huepfen(korn ? '#speicher' : '#lager'); break; }
      case 'zuWenigMuenzen': this.melden('Dafür fehlen dir noch Münzen.'); this.huepfen('#muenzen'); break;
      case 'zuWenigStaub': this.melden('Dafür fehlt dir noch Sternenstaub.'); break;
      case 'zuWenigSplitter': this.melden('Dafür fehlen dir noch Sternensplitter.'); this.huepfen('#splitter'); break;
      case 'schlangeVoll': this.melden(a.art === 'anbieten' ? 'Alle Plätze am Stand sind belegt.' : 'Alle Plätze sind belegt. Warte, bis etwas fertig ist.'); break;
      case 'stufeZuNiedrig': this.melden('Das kommt erst mit einem höheren Level.'); break;
      case 'keinPlatz': this.melden('Hier passt es nicht hin.'); break;
      case 'imBau': this.melden('Hier wird noch gebaut.'); break;
      case 'genug': this.melden(a.art === 'koederKaufen' ? 'Deine Köderdose ist voll.' : a.art === 'brauen' ? 'Das Fläschchen ist randvoll.' : 'Mehr davon geht mit einem höheren Level.'); break;
      case 'fehlt': this.melden(a.art === 'fuettern' ? `Deine Tiere haben Hunger. Es fehlt: ${eintraege(e.fehlt ?? {}).map(([w]) => WAREN[w].name).join(', ')}` : 'Es fehlt noch: ' + aufzaehlen(e.fehlt ?? {})); break;
      case 'keineBlumen': this.melden('Hier blüht nichts. Pflanze Blumen oder Bäume neben den Bienenstock.'); break;
      case 'leer': if (a.art === 'auswerfen') this.melden('Deine Köderdose ist leer.'); break;
      case 'geschuetzt': { const l = eintraege(e.fehlt ?? {}).map(([w]) => WAREN[w].name); this.melden(`Geschützt: ${l.join(' und ')}. Zum Hergeben noch einmal tippen.`, 4200); break; }
      case 'karrenWeg': this.melden('Warte, bis der Schneckenkarren zurück ist.'); break;
      case 'belegt': if (a.art === 'einlagern') this.melden('Das kannst du gerade nicht einlagern.'); break;
    }
  }
  /** Marlenes Hinweis unten in der Mitte und der Pfeil auf der Farm */
  private zeigeHilfe() {
    if (this.dorf) { const t = this.dorf.tipp(), h = $('#hilfe'); if (t && t !== this.hinweis) { this.hinweis = t; h.innerHTML = `${haus('besucher_3', 60, 96)}<span>${t}</span>`; h.animate([{ scale: '.6' }, { scale: '1.07' }, { scale: '1' }], { duration: 420, easing: 'ease-out' }); } h.classList.remove('unten'); h.classList.toggle('da', !!t); return; }
    const saat = $('#saat').classList.contains('da'), lernt = this.marlene.lernt, q = !this.farm || this.ziehen?.weit || !this.marlene.an ? null : this.marlene.jetzt(this.farm, this.farm.bau.an ? 'bau' : this.offen, saat), h = $('#hilfe'), p = $('#zeiger'), t = q?.text ?? '';
    if (q && t && t !== this.hinweis) {
      if (this.hinweis && lernt && q.anteil !== this.hinAnteil) klang.spiele('fertig'); this.hinweis = t; this.hinAnteil = q.anteil;
      h.innerHTML = `${haus('marlene', 78, 112)}<span>${t}${lernt ? `<i class="fort"><i style="width:${Math.round(q.anteil * 100)}%"></i></i>` : ''}</span>${lernt ? '<button id="genug">Ohne Hilfe</button>' : ''}`;
      h.animate([{ scale: '.6' }, { scale: '1.07' }, { scale: '1' }], { duration: 420, easing: 'ease-out' });
    }
    if (q && q.id !== this.hinId) { this.hinId = q.id; this.handAb = performance.now(); if (!saat) this.hinfahren(q); }
    h.classList.toggle('da', !!t); h.classList.toggle('unten', saat); const w = q?.weg ?? []; this.beleuchten(lernt && t && !saat && performance.now() - this.beruehrt > 5000 ? w : []); if (!w.length || (saat && w.length < 2)) { p.classList.remove('da'); return; }
    // ein Punkt: antippen. Mehrere: Die Hand drückt, fährt den Weg entlang, lässt los und fängt von vorn an.
    let x = w[0].x, y = w[0].y; p.classList.toggle('zieht', w.length > 1);
    if (w.length > 1) {
      const je = Math.min(330, 1900 / (w.length - 1)), lang = 1000 + (w.length - 1) * je, zeit = (performance.now() - this.handAb) % lang, n = Math.min(w.length - 1.0001, Math.max(0, (zeit - 500) / je)), i = Math.floor(n), r = n - i;
      x = w[i].x + (w[i + 1].x - w[i].x) * r; y = w[i].y + (w[i + 1].y - w[i].y) * r; p.style.opacity = String(Math.min(1, zeit / 200, (lang - zeit) / 200));
    } else p.style.opacity = '1';
    p.style.transform = `translate(${Math.min(innerWidth - 30, Math.max(20, x))}px,${Math.min(innerHeight - 40, Math.max(20, y))}px)`; p.classList.toggle('kopfueber', y > innerHeight - 85); p.classList.add('da');
  }
  /** Alles außer dem Ziel wird etwas dunkler. Sperrt nichts und verschwindet, sobald man selbst etwas tut. */
  private beleuchten(w: Punkt[]) {
    const l = $('#licht'), an = w.length > 0; l.classList.toggle('da', an); if (!an) return;
    const x0 = Math.min(...w.map((p) => p.x)), x1 = Math.max(...w.map((p) => p.x)), y0 = Math.min(...w.map((p) => p.y)), y1 = Math.max(...w.map((p) => p.y)), m = `${Math.round((x0 + x1) / 2)}px ${Math.round((y0 + y1) / 2)}px`, r = `${Math.round((x1 - x0) / 2 + 86)}px ${Math.round((y1 - y0) / 2 + 74)}px`;
    if (l.dataset.m !== m + r) { l.dataset.m = m + r; l.style.background = `radial-gradient(ellipse ${r} at ${m}, #0000 72%, #24123c8c 100%)`; }
  }
  /** liegt das Ziel am Rand oder außerhalb, gleitet die Kamera einmal dorthin */
  private hinfahren(q: Zeig) { if (q.farm && q.weg.some((w) => w.x < 150 || w.x > innerWidth - 150 || w.y < 185 || w.y > innerHeight - 90)) { this.farm.kamera.hin(q.farm.x, q.farm.y - 62 / this.farm.kamera.zoom); this.farm.wecken(); } }
  melden(t: string, ms = 2600) { const m = $('#meldung'); m.textContent = t; m.classList.add('da'); this.meldeZeit = performance.now() + ms; }
  private gefragt = { was: '', bis: 0 };
  /** Waren weggeben: verkaufen, liefern, verschenken. Geschützte erst beim zweiten Tippen. */
  hergeben(a: Extract<Aktion, { trotz?: true }>): Ergebnis {
    const was = JSON.stringify(a), ja = this.frage === was, e = spiel.tu(ja ? { ...a, trotz: true } : a);
    this.gefragt = { was: !e.ok && e.grund === 'geschuetzt' ? was : '', bis: performance.now() + 5000 }; if (ja && e.ok) { this.meldeZeit = 0; $('#meldung').classList.remove('da'); } this.zeichnen(true); return e;
  }
  /** wurde gerade gefragt, ob man genau das wirklich hergeben möchte? Dann sagt der Knopf „Trotzdem“. */
  fragt(a: Extract<Aktion, { trotz?: true }>) { return this.frage === JSON.stringify(a); }
  private get frage() { return performance.now() < this.gefragt.bis ? this.gefragt.was : ''; }
  /** Baumaterial gefunden: zeigen, was es ist und wofür man es braucht */
  private baumaterial(l: [Ware, number][]) {
    const wozu = (w: Ware) => { const [k, g] = Object.entries(MATERIAL).find(([, q]) => (q.dinge as string[]).includes(w)) ?? []; return k === 'ernte' ? 'für den Kornspeicher' : k === 'lager' ? 'für das Lagerhaus' : k === 'land' ? 'für neues Land' : k === 'mine' ? 'für die Mine' : g ? 'für Bäume und Felsen' : ''; };
    this.melden(''); $('#meldung').innerHTML = l.map(([w, n]) => `${icon(w, 'fund')}<span><b>Gefunden: ${menge(w, n)}</b><br>${wozu(w)}</span>`).join(''); this.meldeZeit = performance.now() + 3600;
  }
  /** etwas für die Sammlung gefunden */
  private fundstueck(id: string, neu: boolean) { const m = $('#meldung'), [name] = FUND_TEXTE[id]; this.melden(''); m.innerHTML = neu ? `${icon(id, 'fund')}<span><b>Neues Fundstück!</b><br>${name}</span>` : `${icon(id, 'fund')}<span>${name} doppelt: +2 ${icon('staub')}</span>`; this.meldeZeit = performance.now() + 3600; if (neu) { klang.spiele('geschenk'); this.flug(id, { x: innerWidth / 2, y: innerHeight - 90 }, '#dorfknopf', 900); } }
  // ---------- kleine Wunder ----------
  private wunderNeu: WunderId | null = null; private ruft: string | null = null;
  /** zeigt gerade ein Hinweis von Marlene etwas? Dann warten die Wunder. */
  get hilftGerade() { return this.marlene.lernt || $('#hilfe').classList.contains('da') || !!document.querySelector('#start'); }
  /** kleiner Zettel: Dort passiert gleich etwas. Antippen fährt hin. */
  wunderRuf(wo: string | null) { if (wo === this.ruft) return; this.ruft = wo; const e = $('#wunderruf'); if (wo) e.innerHTML = `${icon('wunder')}<span>${wo} passiert etwas Zauberhaftes</span>`; e.classList.toggle('da', !!wo); }
  /** Ein Wunder steht jetzt im Buch */
  wunderFest(id: WunderId) {
    this.wunderNeu = id; this.melden(''); $('#meldung').innerHTML = `<img class="wunderbild" src="${datei('wunder_' + id)}" alt=""><span><b>Neu im Wunderbuch</b><br>${WUNDER[id].name}</span>`; this.meldeZeit = performance.now() + 4600; klang.spiele('geschenk'); $('#buch').classList.add('neues-wunder'); this.flug('wunder', { x: innerWidth / 2, y: innerHeight - 90 }, '#buch', 900);
  }
  /** Freundschaftspunkte steigen als Herzchen auf */
  plusHerz(n: number, von: Punkt) { this.plus(`+${n}${icon('herz')}`, von.x, von.y - 20); }
  /** Alle Menüs weg, damit man die Farm in Ruhe ansehen und ein Bild machen kann */
  schau(an: boolean) { this.schliessen(); this.zu(); this.farm.still = an; document.body.classList.toggle('schau', an); this.farm.wecken(); }
  /** beim nächsten Zeichnen wieder auf der ersten Seite anfangen */
  anfang(name: string) { this.seite.delete(name); }
  huepfen(q: string) { $(q).animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' }); }
  private flug(ware: string, von: Punkt, nach: string, warte: number) {
    const r = $(nach).getBoundingClientRect(), im = document.createElement('img'); im.src = datei('s_' + ware); im.className = 'flug'; $('#ui').append(im);
    const x = von.x - 22, y = von.y - 22, zx = r.left + 4, zy = r.top - 2, sx = x + (Math.random() - .5) * 70, sy = y - 40 - Math.random() * 30;
    im.animate([{ transform: `translate(${x}px,${y}px) scale(.3)`, opacity: 0 }, { transform: `translate(${sx}px,${sy}px) scale(1.15)`, opacity: 1, offset: .3, easing: 'ease-in' }, { transform: `translate(${zx}px,${zy}px) scale(.6)`, opacity: 1 }], { duration: 760, delay: warte, fill: 'both', easing: 'ease-out' })
      .onfinish = () => { im.remove(); this.huepfen(nach); };
  }
  private plus(text: string, x: number, y: number, k = '') {
    const d = document.createElement('div'); d.className = 'plus ' + k; d.innerHTML = text; $('#ui').append(d);
    d.animate([{ transform: `translate(${x}px,${y}px) translate(-50%,0) scale(.6)`, opacity: 0 }, { transform: `translate(${x}px,${y - 26}px) translate(-50%,0) scale(1.1)`, opacity: 1, offset: .25 }, { transform: `translate(${x}px,${y - 60}px) translate(-50%,0)`, opacity: 0 }], { duration: 1150, fill: 'both' }).onfinish = () => d.remove();
  }
  private ziel(w: Ware) { return WAREN[w].ort === 'ernte' ? '#speicher' : '#lager'; }
  private streuen(m: Menge, p: Punkt, warte = 0, ep = 0) {
    let i = 0;
    for (const [w, n] of eintraege(m)) { this.plus(`+${n}${icon(w)}`, p.x + i * 14, p.y - i * 26); for (let k = 0; k < Math.min(4, n); k++) this.flug(w, p, this.ziel(w), warte + i++ * 70); }
    if (ep) { this.plus(`+${ep}${icon('stern')}`, p.x + 44, p.y + 14, 'ep'); this.flug('stern', p, '#stufe', warte + 120); }
  }
  fliegen(m: Menge, wx: number, wy: number, warte = 0, ep = 0) { this.streuen(m, this.buehne.kamera.schirm(wx, wy), warte, ep); }
  minus(w: Ware, n: number, wx: number, wy: number) { const p = this.buehne.kamera.schirm(wx, wy); this.plus(`−${n}${icon(w)}`, p.x, p.y, 'weniger'); }
  bezahlt(n: number, wx: number, wy: number) { const p = this.buehne.kamera.schirm(wx, wy); this.plus(`−${zahl(n)}${icon('muenze')}`, p.x, p.y, 'weniger'); }
  muenzregen(von: Punkt) { for (let i = 0; i < 6; i++) this.flug('muenze', von, '#muenzen', i * 60); }
  lohn(e: Gut, von: Punkt) { this.plus(`+${zahl(e.muenzen)}${icon('muenze')}`, von.x, von.y); this.muenzregen(von); this.streuen(e.plus, von, 200, e.ep); }
  /** Preise aller Art: Münzen, Splitter, Material, Erfahrung */
  gewinn(e: Gut, von: Punkt) { if (e.muenzen > 0) { this.plus(`+${zahl(e.muenzen)}${icon('muenze')}`, von.x, von.y); this.muenzregen(von); } if (e.splitter > 0) { this.plus(`+${e.splitter}${icon('splitter')}`, von.x - 60, von.y - 10); for (let i = 0; i < Math.min(5, e.splitter); i++) this.flug('splitter', von, '#splitter', i * 70); } if (e.staub > 0 && !e.funde.length) this.plus(`+${e.staub}${icon('staub')}`, von.x + 60, von.y - 14); this.streuen(e.plus, von, 100, e.ep); }
  insLager(e: Gut, von: Punkt) { this.streuen(e.plus, von, 0, e.ep); }

  // ---------- Zeitanzeige am Feld ----------
  zeit(nr: number, x: number, y: number) { const b = dingVon(spiel.stand, nr)?.beet; if (b) this.zeigeChip({ text: WAREN[b.pflanze].name, ende: () => dingVon(spiel.stand, nr)?.beet?.reif ?? 0, ab: b.ab, x, y }); }
  baustelle(nr: number, x: number, y: number) { const d = dingVon(spiel.stand, nr); if (d?.bau) this.zeigeChip({ text: objekt(d.typ)!.name, ende: () => dingVon(spiel.stand, nr)?.bau?.fertig ?? 0, ab: d.bau.ab, x, y, ding: nr }); }
  /** Restzeit an einem Ding. was() sucht die Zeit im Stand, damit die Anzeige immer stimmt. */
  wartezeit(nr: number, text: string, was: (d: Ding) => { ab: number; fertig: number } | null | undefined, x: number, y: number) { const d = dingVon(spiel.stand, nr), z = d && was(d); if (z) this.zeigeChip({ text, ab: z.ab, ende: () => { const q = dingVon(spiel.stand, nr); return (q && was(q)?.fertig) || 0; }, x, y }); }
  verdorrt(nr: number, x: number, y: number) {
    const d = dingVon(spiel.stand, nr); if (!d) return;
    this.zeigeChip({ text: `${objekt(d.typ)!.name} ist verdorrt`, ab: 0, ende: () => (dingVon(spiel.stand, nr)?.baum?.rest === 0 ? Infinity : 0), x, y, ding: nr, mehr: `<div class="wahl"><button class="eil gut" data-c="beleben">Beleben ${zahl(belebenPreis(d))}${icon('muenze')}</button><button class="eil" data-c="roden">Entfernen</button></div>` });
  }
  hindernis(nr: number, x: number, y: number) {
    const d = dingVon(spiel.stand, nr), h = d && objekt(d.typ)?.hindernis; if (!h) return; const i = HINDERNISSE[h], n = hat(spiel.stand, i.werkzeug);
    this.zeigeChip({ text: i.name, ab: 0, ende: () => (dingVon(spiel.stand, nr) ? Infinity : 0), x, y, ding: nr, mehr: `<div class="wahl">${n ? `<button class="eil gut" data-c="raeumen">${icon(i.werkzeug)}${i.tun} (${n} da)</button>` : `<button class="eil" data-c="werkzeug" data-w="${i.werkzeug}">${icon(i.werkzeug)}holen für ${FUND.splitter}${icon('splitter')}</button>`}</div>` });
  }
  /** gerade eingesammelt: dasselbe gleich noch einmal */
  nochmal(nr: number, x: number, y: number) {
    const d = dingVon(spiel.stand, nr), l = d?.vorhin; if (!l?.length || this.marlene.lernt || !l.some((w) => reicht(spiel.stand, PRODUKTE[w].braucht as Menge))) return;
    this.zeigeChip({ text: 'Noch einmal?', ab: 0, ende: () => Infinity, x, y, ding: nr, mehr: `<div class="wahl"><button class="eil gut" data-c="nochmal">${warenBilder(l)}</button></div>` });
  }
  /** meldet, was von „Noch einmal“ geklappt hat */
  wieder(nr: number): boolean { const vor = dingVon(spiel.stand, nr)?.arbeit?.length ?? 0, soll = dingVon(spiel.stand, nr)?.vorhin?.length ?? 0, e = spiel.tu({ art: 'nochmal', ding: nr }); if (!e.ok) return false; const n = dingVon(e.stand, nr)!.arbeit!.length - vor; if (n < soll) this.melden(`${n} von ${soll} angefangen. Für mehr reicht es gerade nicht.`); return true; }
  landKaufen(p: string) { this.oeffnen(landFenster(p)); }
  private zeigeChip(c: Omit<NonNullable<Ui['chip']>, 'bis'>) { this.chip = { ...c, bis: performance.now() + (c.ding ? 5000 : 2600) }; $('#chip').innerHTML = `<b></b><span class="balken"><i></i></span>${c.mehr ?? (c.ding ? '<button class="eil"></button>' : '')}`; $('#chip').classList.toggle('ohne', !!c.mehr); }
  private chipKlick(e: Event) {
    const c = this.chip, w = (e.target as HTMLElement).closest<HTMLElement>('[data-c]')?.dataset.c as 'beleben' | 'roden' | 'raeumen' | 'werkzeug' | 'nochmal' | undefined;
    if (c?.ding && w === 'nochmal') { if (this.wieder(c.ding)) { this.farm.federn(c.ding); this.farm.funken(c.x, c.y + 40, 10); this.zu(); } return; }
    if (c?.ding && w === 'werkzeug') { const n = (e.target as HTMLElement).closest<HTMLElement>('[data-w]')!.dataset.w as Ware; if (spiel.tu({ art: 'materialHolen', menge: { [n]: 1 } }).ok) this.hindernis(c.ding, c.x, c.y); return; }
    if (c?.ding && w && w !== 'werkzeug' && w !== 'nochmal') { const e = spiel.tu({ art: w, ding: c.ding }); if (e.ok) { if (e.ep) this.fliegen({}, c.x, c.y + 40, 0, e.ep); this.farm.funken(c.x, c.y + 50, 14); this.zu(); } return; }
    if (c?.ding && (e.target as HTMLElement).closest('.eil')) { if (spiel.tu({ art: 'bauBeschleunigen', ding: c.ding }).ok) this.zu(); }
  }

  // ---------- Säen: Saatgut über die Felder ziehen ----------
  saat(nr: number, wx: number, wy: number) {
    const p = this.buehne.kamera.schirm(wx, wy), s = $('#saat'), l = (Object.keys(PFLANZEN) as Pflanze[]).filter((k) => PFLANZEN[k].ab <= spiel.stand.stufe), b = Math.min(5, l.length) * 100 + 8; s.dataset.feld = String(nr);
    s.innerHTML = `<div class="saatband">${l.map((k) => { const q = PFLANZEN[k]; return `<button data-p="${k}" class="${spiel.stand.muenzen < q.saat ? 'knapp' : ''}">${icon(k)}<b>${WAREN[k].name}</b><small class="${feldTempo(spiel.stand) < 1 ? 'flink' : ''}">${dauer(Math.round(q.dauer * feldTempo(spiel.stand)) * 1000)}</small><em>${q.saat ? q.saat + icon('muenze') : 'gratis'}</em><i>${zahl(hat(spiel.stand, k))}</i></button>`; }).join('')}</div>${l.length > 5 ? '<span class="mehr links"></span><span class="mehr rechts"></span>' : ''}`;
    s.style.width = `${b}px`; s.style.left = `${Math.min(innerWidth - b / 2 - 40, Math.max(b / 2 + 40, p.x))}px`; s.style.top = `${Math.max(196, p.y - 26 * this.farm.kamera.zoom)}px`; s.classList.add('da');
    this.band.scrollLeft = this.saatRolle; this.saatPfeile();
  }
  private get band() { return $('#saat .saatband'); }
  private saatRolle = 0;
  private saatPfeile() { const b = this.band; $('#saat').classList.toggle('mehrlinks', b.scrollLeft > 5); $('#saat').classList.toggle('mehrrechts', b.scrollLeft < b.scrollWidth - b.clientWidth - 5); }
  /** Im Band waagerecht wischen blättert. Sobald der Finger das Band verlässt, hängt das Saatgut an ihm und wird gesät. */
  private saatZiehen() {
    const s = $('#saat'), geist = document.createElement('img'); geist.className = 'geist';
    s.addEventListener('pointerdown', (e) => {
      const l = [...s.querySelectorAll<HTMLElement>('button')], weit = (q: HTMLElement) => { const r = q.getBoundingClientRect(); return Math.max(r.left - e.clientX, e.clientX - r.right, 0); };
      const b = l.sort((q, r) => weit(q) - weit(r))[0]; if (!b || this.ziehen || !s.classList.contains('da')) return; // auch die Lücken gehören zum Band
      e.preventDefault(); this.ziehen = { p: b.dataset.p as Pflanze, id: e.pointerId, x: e.clientX, y: e.clientY, weit: false, feld: Number(s.dataset.feld), gesaet: 0, rolle: 0 };
      geist.src = datei('s_' + this.ziehen.p);
    });
    addEventListener('pointermove', (e) => {
      const z = this.ziehen; if (!z || e.pointerId !== z.id) return;
      if (!z.weit) {
        const r = s.getBoundingClientRect(); if (e.clientX > r.left - 6 && e.clientX < r.right + 6 && e.clientY > r.top - 10 && e.clientY < r.bottom + 4) { const dx = e.clientX - z.x; z.rolle += Math.abs(dx); if (z.rolle > 8) this.band.scrollLeft -= dx; z.x = e.clientX; z.y = e.clientY; this.saatPfeile(); return; }
        z.weit = true; s.classList.add('zieht'); $('#ui').append(geist);
      }
      const f = this.farm, n = Math.max(1, Math.ceil(Math.hypot(e.clientX - z.x, e.clientY - z.y) / 12)); f.wecken();
      for (let i = 1; i <= n; i++) {
        const p = f.kamera.welt(z.x + (e.clientX - z.x) * i / n, z.y + (e.clientY - z.y) * i / n), nr = f.feldBei(p.x, p.y);
        if (nr >= 0 && !dingVon(spiel.stand, nr)?.beet) { if (spiel.stand.muenzen < PFLANZEN[z.p].saat && performance.now() < this.meldeZeit) continue; if (this.saeen(nr, z.p)) z.gesaet++; }
      }
      z.x = e.clientX; z.y = e.clientY; geist.style.transform = `translate(${z.x - 28}px,${z.y - 58}px)`;
    });
    for (const n of ['pointerup', 'pointercancel'] as const) addEventListener(n, (e) => {
      const z = this.ziehen; if (!z || e.pointerId !== z.id) return;
      this.ziehen = null; geist.remove(); s.classList.remove('zieht');
      if (!z.weit && z.rolle > 8) { this.saatRolle = Math.round(this.band.scrollLeft / 100) * 100; this.band.scrollTo({ left: this.saatRolle, behavior: 'smooth' }); setTimeout(() => { if (document.querySelector('#saat .saatband')) this.saatPfeile(); }, 350); return; }
      if (!z.weit && n === 'pointerup' && this.saeen(z.feld, z.p)) z.gesaet++;
      if (z.gesaet) this.zu();
    });
  }
  private saeen(nr: number, p: Pflanze) { const e = spiel.tu({ art: 'saeen', ding: nr, pflanze: p }); if (e.ok) { const q = this.farm.punkt(nr); this.farm.funken(q.x, q.y - 6, 4); } return e.ok; }
  /** alles Schwebende am Spielfeld schließen */
  zu() { $('#saat').classList.remove('da'); this.chip = null; $('#chip').classList.remove('da'); }

  // ---------- Bauleiste ----------
  bauleiste() {
    const b = this.farm.bau, g = b.geist; document.body.classList.toggle('baut', b.an); this.zeigeHilfe(); if (!b.an) { $('#bauleiste').innerHTML = ''; return; }
    $('#bauleiste').innerHTML = !g ? '<p>Tippe etwas an, um es zu verschieben.</p><button class="knopf" data-b="ende">Fertig</button>'
      : `<button class="rund rot" data-b="weg">${icon('kreuz')}</button>${g.d.beet === undefined ? `<button class="rund" data-b="drehen">${icon('drehen')}<small>Drehen</small></button>` : ''}${g.alt && einlagerbar(spiel.stand, g.alt.nr) ? `<button class="rund" data-b="lager">${icon('schuppen')}<small>Einlagern</small></button>` : ''}<p>${objekt(g.d.typ)!.name}<small>Zieh es an seinen Platz.</small></p><button class="rund gruen" data-b="ok">${icon('haken')}</button>`;
    this.baustand();
  }
  baustand() { document.querySelector('#bauleiste [data-b=ok]')?.classList.toggle('aus', !this.farm.bau.geist?.passt); }
  private bauKlick(e: Event) {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-b]')?.dataset.b, b = this.farm.bau; this.farm.wecken();
    if (t === 'ende') b.ende(); else if (t === 'weg') b.abbrechen(); else if (t === 'drehen') b.drehen(); else if (t === 'lager') b.einlagern(); else if (t === 'ok') b.bestaetigen();
  }

  // ---------- Fenster ----------
  lager(wo?: Speicher) { this.oeffnen(lagerFenster(wo)); } tafel() { this.oeffnen(tafelFenster()); } schiff() { this.oeffnen(schiffFenster()); } besuch(nr: number) { this.oeffnen(besuchFenster(nr)); } markt() { this.oeffnen(marktFenster()); } mine(nr: number) { this.oeffnen(mineFenster(nr)); } see() { this.oeffnen(seeFenster()); } botin() { this.oeffnen(botinFenster()); } werk(nr: number) { this.oeffnen(werkFenster(nr)); } gehege(nr: number) { this.oeffnen(gehegeFenster(nr)); }
  oeffnen(f: Fenster) { if (this.farm.bau.an) this.farm.bau.ende(); this.zu(); this.fenster?.zu?.(); this.fenster = f; this.bild = ''; this.frisch = true; this.zeichnen(true); $('#schleier').classList.add('da'); this.zeigeHilfe(); }
  schliessen() { this.fenster?.zu?.(); this.fenster = null; $('#schleier').classList.remove('da'); this.zeigeHilfe(); }
  neu() { this.zeichnen(true); }
  get offen() { return this.fenster?.id ?? null; }
  private zeichnen(sofort = false) {
    const f = this.fenster; if (!f) return;
    const marke = JSON.stringify([f.marke?.(), this.frage]); if (!sofort && marke === this.bild) return;
    this.bild = marke; const e = $('#fenster'); e.className = 'f-' + f.id;
    const neu = document.createElement('div'), vorher = new Map([...e.querySelectorAll<HTMLElement>('.wischen')].map((w) => [w, w.dataset.w]));
    neu.innerHTML = `<h2>${f.titel}</h2>${f.id === 'aufstieg' ? '' : '<button class="x" data-tu="zu" aria-label="Schließen"></button>'}<div class="inhalt">${f.html()}</div>`; abgleich(e, neu);
    this.passen();
    e.querySelectorAll<HTMLElement>('.wischen').forEach((w) => { if (this.frisch || vorher.get(w) !== w.dataset.w) w.scrollLeft = (this.seite.get(w.dataset.w!) ?? 0) * w.clientWidth; this.geblaettert(w); });
    this.frisch = false; this.balken(); f.gezeichnet?.(e);
  }
  /** Der Rahmen bleibt stehen, solange ein Fenster offen ist. Passt etwas nicht hinein, wird nur der Inhalt kleiner. */
  private passen() {
    const s = $('#schleier'), f = $('#fenster'), i = f.querySelector<HTMLElement>('.inhalt'), z = Math.min(1, innerHeight / 430, innerWidth / 860); s.style.setProperty('--z', String(z)); if (!this.fenster || !i) return;
    const blatt = f.querySelector('.reiter .an')?.textContent ?? '', setze = () => { i.style.width = `${100 / this.klein}%`; i.style.transform = `scale(${this.klein})`; }; if (this.frisch || blatt !== this.blatt) this.klein = 1;
    this.blatt = blatt; i.style.height = f.style.height = ''; setze(); const a = getComputedStyle(s), rand = f.offsetHeight - i.offsetHeight, platz = innerHeight / z - parseFloat(a.paddingTop) - parseFloat(a.paddingBottom) - rand, hoch = i.offsetHeight;
    if (this.frisch) this.hoehe = blatt ? Math.min(platz, 304) : 0; this.hoehe = Math.max(this.hoehe, Math.min(hoch * this.klein, platz));
    if (hoch * this.klein > this.hoehe + .5) { this.klein = this.hoehe / hoch; setze(); } f.style.height = `${this.hoehe + rand}px`; i.style.height = `${this.hoehe / this.klein}px`;
  }
  private geblaettert(w: HTMLElement) {
    if (!w.classList?.contains('wischen') || !w.clientWidth) return; const n = Math.round(w.scrollLeft / w.clientWidth), max = w.children.length - 1; this.seite.set(w.dataset.w!, n);
    const r = w.closest('.wischrahmen'); r?.querySelector('.links')?.classList.toggle('aus', n <= 0); r?.querySelector('.rechts')?.classList.toggle('aus', n >= max);
    [...(r?.nextElementSibling?.children ?? [])].forEach((p, i) => p.classList.toggle('an', i === n));
  }
  private klick(e: MouseEvent) {
    const t = e.target as HTMLElement, pf = t.closest<HTMLElement>('[data-blatt]');
    if (pf) { const w = pf.parentElement!.querySelector<HTMLElement>('.wischen')!; w.scrollTo({ left: (Math.round(w.scrollLeft / w.clientWidth) + Number(pf.dataset.blatt)) * w.clientWidth, behavior: 'smooth' }); return; }
    const b = t.closest<HTMLElement>('[data-tu]'), f = this.fenster; if (!b || !f || !b.dataset.tu) return;
    const r = b.getBoundingClientRect(); if (b.dataset.tu === 'zu') this.schliessen(); else f.klick?.(b.dataset.tu, b, { x: r.left + r.width / 2, y: r.top });
  }
  private balken() {
    const j = spiel.jetzt();
    document.querySelectorAll<HTMLElement>('#fenster [data-rest]').forEach((x) => { x.textContent = dauer(Number(x.dataset.rest) - j); });
    document.querySelectorAll<HTMLElement>('#fenster [data-ab]').forEach((x) => { (x.firstElementChild as HTMLElement).style.width = `${anteil({ ab: Number(x.dataset.ab) }, Number(x.dataset.bis), j) * 100}%`; });
  }
  /** jeder Bildschritt */
  schritt() {
    const t = performance.now(), c = this.chip;
    if (c) {
      const e = $('#chip'), j = spiel.jetzt(), ende = c.ende();
      if (t > c.bis || ende <= j) { this.chip = null; e.classList.remove('da'); }
      else {
        const p = this.buehne.kamera.schirm(c.x, c.y), eil = c.mehr ? null : e.querySelector<HTMLElement>('.eil'), preis = `Sofort fertig ${splitterFuer(ende - j)}`; e.style.transform = `translate(${Math.min(innerWidth - e.offsetWidth / 2 - 8, Math.max(e.offsetWidth / 2 + 8, p.x))}px,${Math.max(e.offsetHeight + 66, p.y)}px) translate(-50%,-100%)`; e.firstElementChild!.textContent = c.mehr ? c.text : `${c.text}: ${dauer(ende - j)}`; (e.querySelector('i') as HTMLElement).style.width = `${anteil(c, ende, j) * 100}%`; e.classList.add('da');
        if (eil && eil.dataset.p !== preis) { eil.dataset.p = preis; eil.innerHTML = preis + icon('splitter'); }
      }
    }
    if (this.marlene.an || this.dorf) this.zeigeHilfe();
    if (this.meldeZeit && t > this.meldeZeit) { this.meldeZeit = 0; $('#meldung').classList.remove('da'); }
    if (!this.fenster && !this.ziehen && !this.dorf && this.marlene.lernt && !document.querySelector('#start') && this.marlene.gruss()) { this.beruehrt = -9999; this.oeffnen(grussFenster()); }
    if (this.aufstiege.length && !this.fenster && !this.ziehen && !this.farm.bau.an) { const l = this.aufstiege; this.aufstiege = []; this.oeffnen(aufstiegFenster(l)); }
    if (t - this.takt > 250) { this.takt = t; if (uhrFaellig(spiel.stand, spiel.jetzt()) || spiel.stand.zuletzt - spiel.jetzt() > 60_000) spiel.tu({ art: 'uhr' }); this.zeichnen(); this.balken(); const da = geschenkDa(spiel.stand, spiel.jetzt()); this.anzahl('#freude', Number(da)); $('#freude').classList.toggle('leise', !da && freudeOffen(spiel.stand)); this.anzahl('#dorfknopf', dorfZahl(spiel.stand)); if (this.dorf) this.anzahl('#gaestebuch', erfuellbar(spiel.stand)); }
  }
}
export const ui = new Ui();
