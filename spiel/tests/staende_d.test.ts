import { expect, it } from 'vitest';
import v8 from './staende/v8.json';
import { lesen } from '../src/regeln/kern';
import { altstand } from './altstand';
it('echter Spielstand Version 8 bleibt vollständig und spielbar', () => altstand('v8', v8), 40_000);
it('wer schon Besuchern geholfen hat, ist kein Fremder mehr', () => { const s = lesen(JSON.stringify(v8), v8.zuletzt)!; expect(s.freunde.length).toBe(6); expect(s.freunde.every((f) => f.p > 0 && f.p <= 40)).toBe(true); });
