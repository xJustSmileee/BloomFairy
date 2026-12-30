// Bewegtes Wasser. Der Fluss zieht ruhig vorbei, im See wiegt sich nur das gemalte Wasser. Steine, Pfähle und Ufer bleiben still.
import Phaser from 'phaser';
import { G } from './grafik';
import { bild, FLUSS } from './karte';
import ufer from '../ufer.json';
const KOPF = (n: string) => `#define SHADER_NAME ${n}
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uMainSampler;
uniform float uZeit;
varying vec2 outTexCoord;
`;
/** ein Stück Fluss: B x H Bildpunkte, KACHEL = so groß ist das Wasserbild auf der Farm. Stücke schließen an, weil sich alles nach (2, 1) Kacheln wiederholt */
const B = 1024, H = 736, KACHEL = 512, OBEN = 112;
const FLUSS_MALEN = KOPF('FARM_FLUSS_FS') + `
uniform sampler2D uUfer;
varying vec4 outTint;
void main () {
  vec2 p = outTexCoord * vec2(${B}., ${H}.);
  float quer = (p.x * .5 + ${OBEN}. - p.y) / 64., laengs = p.x / 128. + (p.y - ${OBEN}.) / 64. + outTint.b * 6.;
  if (abs(quer) > texture2D(uUfer, vec2(laengs / 6., quer > 0. ? .25 : .75)).r * 1.5 + .08) discard;
  vec2 u = p / ${KACHEL}., zug = vec2(.894, .447) * uZeit;
  vec2 w = .0055 * vec2(sin(6.2832 * (u.y * 2. + uZeit * .13)) + .6 * sin(6.2832 * (u.x * 3. - uZeit * .09)), .6 * sin(6.2832 * (u.x * 2. + uZeit * .11)));
  vec3 a = texture2D(uMainSampler, u - zug * .030 + w, -0.6).rgb;
  vec3 b = texture2D(uMainSampler, vec2(.37 - u.x, .61 + u.y) - vec2(-zug.x, zug.y) * .019 - w * 1.4, -0.6).rgb;
  float k = .5 + .30 * sin(6.2832 * (u.x + u.y * 2. + uZeit * .05));
  vec3 c = mix(a, b, k), licht = max(a, b) - c;
  gl_FragColor = vec4(c + licht * .6, 1.);
}`;
const SEE_MALEN = KOPF('FARM_SEE_FS') + `
uniform sampler2D uMaske;
uniform sampler2D uNetz;
void main () {
  float m = texture2D(uMaske, outTexCoord).r;
  vec2 g = vec2(2048., 1024.) * .43, p = outTexCoord * g;
  vec2 w = vec2(sin(p.y * .12 + uZeit * 1.15) + .6 * sin(p.x * .05 - uZeit * .8), .55 * sin(p.x * .07 + uZeit * .95));
  vec4 c = texture2D(uMainSampler, outTexCoord + m * 1.7 * w / g, -0.6);
  c.rgb = mix(c.rgb, texture2D(uMainSampler, outTexCoord, 4.5).rgb * vec3(1.04, 1.06, 1.05), m * .42); // das gemalte Lichtnetz ruhiger, so hell wie im Fluss
  float a = texture2D(uNetz, p / 430. + vec2(.009, .004) * uZeit + w * .003).g, b = texture2D(uNetz, vec2(.4 - p.x, p.y) / 390. + vec2(.006, -.005) * uZeit).g;
  c.rgb += m * c.a * (mix(a, b, .5 + .3 * sin(uZeit * .35 + p.x * .01)) - .68) * vec3(.32, .42, .38);
  gl_FragColor = c;
}`;
/** weitere Bilder für das Malprogramm: Name darin und Name des Bildes */
class Wasser extends Phaser.Renderer.WebGL.Pipelines.MobilePipeline {
  constructor(game: Phaser.Game, name: string, malen: string, private dazu: [string, string][] = []) { super({ game, name, fragShader: malen }); }
  onBind() {
    this.set1f('uZeit', this.game.loop.time / 1000 % 7200);
    this.dazu.forEach(([u, bild], i) => { const t = this.game.textures.get(bild).source[0]?.glTexture; if (t) { this.set1i(u, i + 1); this.bindTexture(t, i + 1); } });
    this.gl.activeTexture(this.gl.TEXTURE0);
  }
}
export class Fluss extends Wasser { constructor(game: Phaser.Game) { super(game, 'Fluss', FLUSS_MALEN, [['uUfer', 'uferlinie']]); } }
export class See extends Wasser { constructor(game: Phaser.Game) { super(game, 'See', SEE_MALEN, [['uMaske', 'see_maske'], ['uNetz', 'wasser']]); } }
/** legt das fließende Wasser unter die Ufer */
export function flussLegen(s: Phaser.Scene) {
  const p = bild(0, FLUSS), mitte = p.y - p.x / 2, linie = s.textures.createCanvas('uferlinie', 256, 64)!, c = linie.getContext();
  // die Uferlinie als schmales Bild, damit Wasser nur zwischen den Ufern liegt: obere Hälfte das obere Ufer, untere das untere
  for (let x = 0; x < 256; x++) [ufer.oben, ufer.unten].forEach((l, i) => { const q = x / 256 * l.length, a = Math.floor(q), v = l[a] + (l[(a + 1) % l.length] - l[a]) * (q - a), f = Math.round(v / 1.5 * 255); c.fillStyle = `rgb(${f},${f},${f})`; c.fillRect(x, i * 32, 1, 32); });
  linie.refresh();
  for (let x = -B; x < 4100; x += B) s.add.image(x, x / 2 + mitte - OBEN, 'wasser').setOrigin(0).setDisplaySize(B, H).setDepth(-4.6).setTint(Math.round((((x / 64 - FLUSS) % 6 + 6) % 6) / 6 * 255) << 16).setPipeline('Fluss');
}
export const seeBewegen = (im: Phaser.GameObjects.Image) => { const da = () => im.scene.textures.exists('see_maske') && im.scene.textures.exists('wasser'); if (G.see_maske && da()) im.setPipeline('See'); return im; };
