import { renderTests } from './render.ts';

(globalThis as { LANGUAGE_OVERRIDE?: string }).LANGUAGE_OVERRIDE = 'en';
await renderTests();
