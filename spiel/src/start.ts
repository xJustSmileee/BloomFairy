import Phaser from 'phaser';
import './ui/stil.css';
import './ui/rahmen.css';
import { ui } from './ui/ui';
import { nachladen } from './ui/vorrat';
import { spiel } from './spiel';
import { dienstStarten } from './app/app';
import { Farm } from './welt/szene';
import { Scharf } from './welt/scharf';
import { Fluss, See } from './welt/wasser';
const dpr = Math.min(3, (import.meta.env.DEV && Number(new URLSearchParams(location.search).get('schaerfe'))) || devicePixelRatio || 1); // genau so fein wie der Bildschirm. Weniger müsste das Handy hochrechnen, dann wird alles weich.
const mass = () => ({ w: Math.round(innerWidth * dpr), h: Math.round(innerHeight * dpr) });
nachladen(); ui.start();
const farm = new Farm();
// pixelArt: false muss dastehen! Bei zoom ungleich 1 schaltet Phaser sonst von selbst auf grobe Pixel um, und beim Schieben verpixelt alles.
const g = new Phaser.Game({
  type: Phaser.WEBGL, pipeline: { Scharf, Fluss, See } as unknown as Phaser.Types.Core.PipelineConfig, parent: 'welt', width: mass().w, height: mass().h, backgroundColor: '#7cb83a', scene: farm, banner: false, audio: { noAudio: true }, input: { mouse: false, touch: false, keyboard: false },
  scale: { mode: Phaser.Scale.NONE, zoom: 1 / dpr }, render: { pixelArt: false, antialias: true, defaultPipeline: 'Scharf', autoMobilePipeline: false, mipmapFilter: 'LINEAR_MIPMAP_LINEAR', powerPreference: 'low-power', roundPixels: false }, fps: { limit: 60 },
});
const passen = () => { const m = mass(); g.scale.resize(m.w, m.h); g.scale.setZoom(1 / dpr); farm.wecken(); };
addEventListener('resize', passen); addEventListener('orientationchange', () => setTimeout(passen, 250));
document.addEventListener('visibilitychange', () => { if (document.hidden) spiel.speichern(); });
document.addEventListener('gesturestart', (e) => e.preventDefault()); document.addEventListener('contextmenu', (e) => e.preventDefault());
if (import.meta.env.DEV) Object.assign(window, { farm: { spiel, szene: farm, ui, g } });
// gemalte Menüteile schon beim Start holen, damit beim ersten Öffnen nichts aufblitzt
const teile = Object.values(import.meta.glob('./ui/bilder/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>).map((u) => { const b = new Image(); b.src = u; return b; });
Object.assign(window, { menueteile: teile });
dienstStarten();
