// Baut das Spiel als App. Danach bekommt der Dienst (src/app/dienst.js) die Liste aller fertigen Dateien.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
let ziel = '';
export default {
  base: './', // läuft damit unter jeder Adresse, auch in einem Unterordner
  plugins: [{
    name: 'dienst', apply: 'build', configResolved(c) { ziel = resolve(c.root, c.build.outDir); },
    closeBundle() {
      const liste = {};
      for (const f of readdirSync(ziel, { recursive: true, withFileTypes: true })) if (f.isFile() && f.name !== 'dienst.js') { const p = join(f.parentPath, f.name), n = p.slice(ziel.length + 1).replaceAll('\\', '/'); liste[n] = createHash('sha256').update(readFileSync(p)).digest('hex').slice(0, 10); }
      writeFileSync(join(ziel, 'dienst.js'), readFileSync(new URL('./src/app/dienst.js', import.meta.url), 'utf8').replace('__LISTE__', () => JSON.stringify(liste)));
    },
  }],
};
