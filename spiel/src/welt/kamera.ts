// Kamera mit Fingerbedienung: ziehen, zwei Finger zum Zoomen, sanftes Ausgleiten. Rechnet in CSS-Pixeln.
import { RAND } from './karte';
export interface Ziel { tippen(px: number, py: number): void; greifen(px: number, py: number): boolean; wischen(px: number, py: number): void; loslassen(): void; beruehrt(): void }
export class Kamera {
  x = 0; y = 0; zoom = 1; private vx = 0; private vy = 0; private finger = new Map<number, { x: number; y: number }>();
  private start = { x: 0, y: 0, t: 0 }; private weit = false; private wischt = false; private mehrere = false; private letzte = 0;
  constructor(el: HTMLElement, private ziel: Ziel) {
    this.zoom = Math.min(1.1, Math.max(this.min, innerHeight / 565)); this.y = -75; this.grenzen();
    el.addEventListener('pointerdown', (e) => this.runter(e)); addEventListener('pointermove', (e) => this.bewegt(e));
    for (const n of ['pointerup', 'pointercancel'] as const) addEventListener(n, (e) => this.hoch(e, n === 'pointercancel'));
    el.addEventListener('wheel', (e) => { e.preventDefault(); this.zoomen(Math.exp(-e.deltaY * .0015), e.clientX, e.clientY); ziel.beruehrt(); }, { passive: false });
    addEventListener('resize', () => this.grenzen());
  }
  private get min() { return Math.max(.55, innerWidth / (RAND.x * 2), innerHeight / (RAND.y * 2)); }
  welt = (cx: number, cy: number) => ({ x: this.x + (cx - innerWidth / 2) / this.zoom, y: this.y + (cy - innerHeight / 2) / this.zoom });
  schirm = (x: number, y: number) => ({ x: (x - this.x) * this.zoom + innerWidth / 2, y: (y - this.y) * this.zoom + innerHeight / 2 });
  private grenzen() {
    this.zoom = Math.min(2.2, Math.max(this.min, this.zoom));
    const gx = Math.max(0, RAND.x - innerWidth / 2 / this.zoom), gy = Math.max(0, RAND.y - innerHeight / 2 / this.zoom);
    this.x = Math.min(gx, Math.max(-gx, this.x)); this.y = Math.min(gy, Math.max(-gy, this.y));
  }
  private zoomen(f: number, cx: number, cy: number) {
    const a = this.welt(cx, cy); this.zoom *= f; this.grenzen(); const b = this.welt(cx, cy);
    this.x += a.x - b.x; this.y += a.y - b.y; this.grenzen();
  }
  private runter(e: PointerEvent) {
    this.ziel.beruehrt(); this.finger.set(e.pointerId, { x: e.clientX, y: e.clientY }); this.vx = this.vy = 0;
    if (this.finger.size > 1) { this.mehrere = true; if (this.wischt) { this.wischt = false; this.ziel.loslassen(); } return; }
    this.mehrere = this.weit = false; this.start = { x: e.clientX, y: e.clientY, t: performance.now() }; this.letzte = this.start.t;
    const p = this.welt(e.clientX, e.clientY); this.wischt = this.ziel.greifen(p.x, p.y);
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
    this.weit = true; f.x = e.clientX; f.y = e.clientY; this.x -= dx / this.zoom; this.y -= dy / this.zoom; this.grenzen();
    const t = performance.now(), dt = Math.max(8, t - this.letzte); this.letzte = t; this.vx = this.vx * .5 + (-dx / this.zoom / dt) * .5; this.vy = this.vy * .5 + (-dy / this.zoom / dt) * .5;
  }
  private hoch(e: PointerEvent, abbruch: boolean) {
    if (!this.finger.delete(e.pointerId)) return;
    if (this.wischt) { this.wischt = false; this.ziel.loslassen(); return; }
    if (this.finger.size) return;
    if (performance.now() - this.letzte > 80 || this.mehrere) this.vx = this.vy = 0;
    if (!abbruch && !this.weit && !this.mehrere) { const p = this.welt(e.clientX, e.clientY); this.ziel.tippen(p.x, p.y); }
  }
  /** gibt true zurück, solange sich etwas bewegt */
  schritt(dt: number): boolean {
    if (this.finger.size || Math.hypot(this.vx, this.vy) < .01) return this.finger.size > 0;
    this.x += this.vx * dt; this.y += this.vy * dt; const k = Math.exp(-dt / 260); this.vx *= k; this.vy *= k; this.grenzen(); return true;
  }
}
