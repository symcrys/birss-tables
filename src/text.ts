// Small helpers for the generated markup: escaping, formulas, the text of the current language and the window width.

import katex from 'katex';

/** The text of the current language: L('German', 'English'). */
export { t as L, LANG } from '@symcrys/app-kit/js/language.js';

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s: unknown): string => String(s).replace(/[&<>"']/g, (c) => ESCAPES[c] ?? c);

export const tex = (s: string, display = false): string => katex.renderToString(s, { throwOnError: false, displayMode: display });

/** Phone width: list and sheet are shown one at a time. */
export const NARROW = '(max-width: 760px)';
export const narrow = (): boolean => globalThis.matchMedia?.(NARROW).matches ?? false;
