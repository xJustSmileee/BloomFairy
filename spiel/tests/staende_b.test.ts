import { it } from 'vitest';
import v3 from './staende/v3.json';
import v4 from './staende/v4.json';
import v6 from './staende/v6.json';
import { altstand } from './altstand';
it('echter Spielstand Version 3 bleibt vollständig und spielbar', () => altstand('v3', v3), 40_000);
it('echter Spielstand Version 4 bleibt vollständig und spielbar', () => altstand('v4', v4), 40_000);
it('echter Spielstand Version 6 bleibt vollständig und spielbar', () => altstand('v6', v6), 40_000);
