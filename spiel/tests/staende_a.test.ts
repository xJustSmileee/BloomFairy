import { it } from 'vitest';
import v1 from './staende/v1.json';
import v2 from './staende/v2.json';
import v5 from './staende/v5.json';
import { altstand } from './altstand';
it('echter Spielstand Version 1 bleibt vollständig und spielbar', () => altstand('v1', v1), 40_000);
it('echter Spielstand Version 2 bleibt vollständig und spielbar', () => altstand('v2', v2), 40_000);
it('echter Spielstand Version 5 bleibt vollständig und spielbar', () => altstand('v5', v5), 40_000);
