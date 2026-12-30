// Kamera mit Fingerbedienung: ziehen, zwei Finger zum Zoomen, sanftes Ausgleiten, lange drücken. Rechnet in CSS-Pixeln.
export interface Ziel { tippen(px: number, py: number): void; greifen(px: number, py: number): boolean; wischen(px: number, py: number): void; loslassen(): void; beruehrt(): void; halten(px: number, py: number): boolean }
export class Kamera {
  x = 0; y = 0; zoom = 1; private vx = 0; private vy = 0; private finger = new Map<number, { x: number; y: number }>();
  private rand = { x0: -1000, x1: 1000, y0: -560, y1: 560 }; private uhr = 0; private fahrt: { x: number; y: number; zoom: number } | null = null;
  private start = { x: 0, y: 0, t: 0 }; private weit = false; private wischt = false; private mehrere = false; private letzte = 0;
  /** false = eine andere Bühne ist zu sehen, der Finger gehört dieser */ private an = true; private ab = new AbortController();
  constructor(el: HTMLElement, private ziel: Ziel, x: number, y: number) {
    this.zoom = Math.min(1.1, Math.max(this.min, innerHeight / 565)); this.x = x; this.y = y;
    const o = { signal: this.ab.signal }; el.addEventListener('pointerdown', (e) => this.runter(e), o); addEventListener('pointermove', (e) => this.bewegt(e), o);
    for (const n of ['pointerup', 'pointercancel'] as const) addEventListener(n, (e) => this.hoch(e, n === 'pointercancel'), o);
    el.addEventListener('wheel', (e) => { e.preventDefault(); if (!this.an) return; this.zoomen(Math.exp(-e.deltaY * .0015), e.clientX, e.clientY); ziel.beruehrt(); }, { passive: false, ...o });
    addEventListener('resize', () => this.grenzen(), o);
  }
  /** ruhen, solange eine andere Bühne zu sehen ist */
  schalten(an: boolean) { this.an = an; this.finger.clear(); clearTimeout(this.uhr); this.vx = this.vy = 0; if (this.wischt) { this.wischt = false; this.ziel.loslassen(); } }
  weg() { this.schalten(false); this.ab.abort(); }
  /** liegt gerade ein Finger auf dem Bild? */ get beruehrt() { return this.finger.size > 0; }
  rahmen(r: { x0: number; x1: number; y0: number; y1: number }) { this.rand = r; this.grenzen(); }
  /** sanft zu einem Punkt fahren, auf Wunsch auch näher heran */
  hin(x: number, y: number, zoom = this.zoom) { this.fahrt = { x, y, zoom }; this.vx = this.vy = 0; }
  private get min() { return Math.max(.38, innerWidth / (this.rand.x1 - this.rand.x0), innerHeight / (this.rand.y1 - this.rand.y0)); }
  welt = (cx: number, cy: number) => ({ x: this.x + (cx - innerWidth / 2) / this.zoom, y: this.y + (cy - innerHeight / 2) / this.zoom });
  schirm = (x: number, y: number) => ({ x: (x - this.x) * this.zoom + innerWidth / 2, y: (y - this.y) * this.zoom + innerHeight / 2 });
  private grenzen() {
    this.zoom = Math.min(2.2, Math.max(this.min, this.zoom));
    const r = this.rand, hx = innerWidth / 2 / this.zoom, hy = innerHeight / 2 / this.zoom, k = (v: number, a: number, b: number) => a > b ? (a + b) / 2 : Math.min(b, Math.max(a, v));
    this.x = k(this.x, r.x0 + hx, r.x1 - hx); this.y = k(this.y, r.y0 + hy, r.y1 - hy);
  }
  private zoomen(f: number, cx: number, cy: number) {
    const a = this.welt(cx, cy); this.zoom *= f; this.grenzen(); const b = this.welt(cx, cy);
    this.x += a.x - b.x; this.y += a.y - b.y; this.grenzen();
  }
  private runter(e: PointerEvent) {
    if (!this.an) return;
    this.ziel.beruehrt(); this.finger.set(e.pointerId, { x: e.clientX, y: e.clientY }); this.vx = this.vy = 0; this.fahrt = null; clearTimeout(this.uhr);
    if (this.finger.size > 1) { this.mehrere = true; if (this.wischt) { this.wischt = false; this.ziel.loslassen(); } return; }
    this.mehrere = this.weit = false; this.start = { x: e.clientX, y: e.clientY, t: performance.now() }; this.letzte = this.start.t;
    const p = this.welt(e.clientX, e.clientY); this.wischt = this.ziel.greifen(p.x, p.y);
    if (!this.wischt) this.uhr = window.setTimeout(() => { if (this.finger.size === 1 && !this.weit && !this.mehrere && this.ziel.halten(p.x, p.y)) this.wischt = true; }, 520);
  }
  private bewegt(e: PointerEvent) {
    const f = this.finger.get(e.pointerId); if (!f) return;
    this.ziel.beruehrt();
    const dx = e.clientX - f.x, dy = e.clientY - f.y;
    if (this.finger.size >= 2) {
      const [a, b] = [...this.finger.values()], vor = Math.hypot(a.x - b.x, a.y - b.y); f.x = e.clientX; f.y = e.clientY;
      this.x -= dx / 2 / this.zoom; this.y -= dy / 2 / this.zoom; this.zoomen(Math.hypot(a.x - b.x, a.y - b.y) / Math.max(1, vor), (a.x + b.x) / 2, (a.y + b.y) / 2); return;
    }
    if (this.wischt) { // Zwischenpunkte prüfen, damit schnelles Wischen kein Feld auslässt
      const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 12));
      for (let i = 1; i <= n; i++) { const p = this.welt(f.x + dx * i / n, f.y + dy * i / n); this.ziel.wischen(p.x, p.y); }
      f.x = e.clientX; f.y = e.clientY; return;
    }
    if (!this.weit && Math.hypot(e.clientX - this.start.x, e.clientY - this.start.y) < 9) return;
    clearTimeout(this.uhr);
    this.weit = true; f.x = e.clientX; f.y = e.clientY; this.x -= dx / this.zoom; this.y -= dy / this.zoom; this.grenzen();
    const t = performance.now(), dt = Math.max(8, t - this.letzte); this.letzte = t; this.vx = this.vx * .5 + (-dx / this.zoom / dt) * .5; this.vy = this.vy * .5 + (-dy / this.zoom / dt) * .5;
  }
  private hoch(e: PointerEvent, abbruch: boolean) {
    if (!this.finger.delete(e.pointerId)) return;
    clearTimeout(this.uhr);
    if (this.wischt) { this.wischt = false; this.ziel.loslassen(); return; }
    if (this.finger.size) return;
    if (performance.now() - this.letzte > 80 || this.mehrere) this.vx = this.vy = 0;
    if (!abbruch && !this.weit && !this.mehrere) { const p = this.welt(e.clientX, e.clientY); this.ziel.tippen(p.x, p.y); }
  }
  /** gibt true zurück, solange sich etwas bewegt */
  schritt(dt: number): boolean {
    const z = this.fahrt;
    if (z) { const k = 1 - Math.exp(-dt / 160), x = this.x, y = this.y, n = this.zoom; this.zoom += (z.zoom - n) * k; this.x += (z.x - x) * k; this.y += (z.y - y) * k; this.grenzen(); if (Math.hypot(this.x - x, this.y - y) < .3 && Math.abs(this.zoom - n) < .001) this.fahrt = null; return true; }
    if (this.finger.size || Math.hypot(this.vx, this.vy) < .01) return this.finger.size > 0;
    this.x += this.vx * dt; this.y += this.vy * dt; const k = Math.exp(-dt / 260); this.vx *= k; this.vy *= k; this.grenzen(); return true;
  }
}
