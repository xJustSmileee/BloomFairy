import { expect, it } from 'vitest';
import v9 from './staende/v9.json';
import { lesen } from '../src/regeln/kern';
import { altstand } from './altstand';
it('echter Spielstand Version 9 bleibt vollständig und spielbar', () => altstand('v9', v9), 40_000);
it('jede ältere Farm bekommt eine Futtermühle, gekaufte werden erstattet', () => {
  const da = lesen(JSON.stringify(v9), v9.zuletzt)!, ohne = lesen(JSON.stringify({ ...v9, dinge: v9.dinge.filter((d) => d.typ !== 'futterkueche') }), v9.zuletzt)!, zahl = (s: typeof da) => s.dinge.filter((d) => d.typ === 'futterkueche').length + (s.kiste.futterkueche ?? 0);
  expect(v9.dinge.some((d) => d.typ === 'futterkueche')).toBe(true); expect(da.muenzen).toBe(v9.muenzen + 250); expect(zahl(da)).toBe(1); expect(ohne.muenzen).toBe(v9.muenzen); expect(zahl(ohne)).toBe(1);
});
