import { it } from 'vitest';
import v7 from './staende/v7.json';
import { altstand } from './altstand';
it('echter Spielstand Version 7 bleibt vollständig und spielbar', () => altstand('v7', v7), 40_000);
