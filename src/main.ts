// Control of the app: header, drawing of the chosen area, the controls and the address.

import { initLanguage } from '@symcrys/app-kit/js/language.js';
import { setUpMenus } from '@symcrys/app-kit/js/menus.js';
import { insertVersion, offline } from '@symcrys/app-kit/js/page.js';
import { initPortalLink } from '@symcrys/app-kit/js/portal.js';
import { initTheme } from '@symcrys/app-kit/js/theme.js';

import { initCopy } from './copy.ts';
import { D } from './data.ts';
import { initDots } from './dots.ts';
import { FX, INTR } from './effects.ts';
import type { Intr } from './effects.ts';
import { groupList, groupsPage } from './groups.ts';
import { helpPage } from './help.ts';
import { hicon } from './icons.ts';
import { S, TAB_IDS, VIEWS, address, formKey, fromAddress } from './state.ts';
import type { Tab, View } from './state.ts';
import { sheetTarget, tensorsPage } from './tensors.ts';
import { NARROW, narrow } from './text.ts';
import { initTips } from './tips.ts';
import { VERSION } from './version.ts';

initLanguage(); // before everything that reads or sets texts of the page
initPortalLink();
initTheme();
setUpMenus();
initCopy();
initDots();
const hideTip = initTips();
insertVersion(VERSION);

const find = <T extends Element = HTMLElement>(selector: string): T | null => document.querySelector<T>(selector);
const main = find('#main') as HTMLElement;
const header = find('.header') as HTMLElement;

for (const button of document.querySelectorAll<HTMLElement>('[data-icon]')) button.insertAdjacentHTML('afterbegin', hicon(button.dataset.icon ?? ''));

const calm = (): ScrollBehavior => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

/** A selector for the focused control, so that it keeps the focus after the area is drawn again. */
function focusKey(el: Element | null): string | null {
  if (!el || el === document.body) return null;
  if (el.id) return `#${CSS.escape(el.id)}`;
  const attr = [...el.attributes].find((a) => /^data-(tab|group|cell|view|gen|tr|mode|fx|fxopen|tg|f|zero|toc|back|goto|totensor|tip)$/.test(a.name));
  return attr ? `${el.tagName.toLowerCase()}[${attr.name}="${CSS.escape(attr.value)}"]` : null;
}

function reveal(el: Element | null): void {
  if (!el) return;
  const r = el.getBoundingClientRect(), head = header.offsetHeight;
  if (r.top < head || r.top > innerHeight * 0.6) scrollTo({ top: scrollY + r.top - head - 8, behavior: calm() });
}

/** Keep the chosen group visible in the side list. */
function revealCurrent(): void {
  const side = find('.side'), current = side?.querySelector('.g[aria-current="true"]');
  if (!side || !current || narrow()) return;
  const a = side.getBoundingClientRect(), b = current.getBoundingClientRect();
  if (b.top < a.top + 40 || b.bottom > a.bottom) side.scrollTop += b.top - a.top - side.clientHeight / 2;
}

// The button that led away is gone after the area is drawn again: put the focus where one continues.
const focusChosen = (): void => find('#glist .g[aria-current="true"]')?.focus({ preventScroll: true });
function toHeading(): void {
  scrollTo(0, 0);
  const heading = find('.sheet h1');
  if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
}

// A new entry of the history only when the area changes, or when a group sheet is opened on a phone.
const place = (hash: string): string => {
  const [tab = '', ...rest] = (hash || '#classes').slice(1).split('/');
  return tab + (rest.at(-1) === 'open' && narrow() ? '/open' : '');
};
function writeAddress(): void {
  const next = address();
  if (next === location.hash) return;
  const here = place(location.hash), there = place(next);
  try {
    if (there === here) history.replaceState(history.state, '', next);
    // A sheet opened from its list is marked, so that “← Groups” goes back instead of adding an entry.
    else history.pushState({ fromList: there === `${here}/open` }, '', next);
  } catch { /* embedded previews */ }
}

const PAGE: Record<Tab, () => string> = {
  classes: () => groupsPage(false),
  magnetic: () => groupsPage(true),
  tensors: tensorsPage,
  help: helpPage,
};

function render(): void {
  const focused = focusKey(document.activeElement);
  hideTip();
  for (const button of document.querySelectorAll('[data-tab]')) {
    if (button.closest('.header')) button.setAttribute('aria-current', (button as HTMLElement).dataset.tab === S.tab ? 'page' : 'false');
  }
  const top = find('.side')?.scrollTop ?? 0;
  main.innerHTML = PAGE[S.tab]();
  const side = find('.side');
  if (side) side.scrollTop = top;
  revealCurrent();
  if (focused && !document.activeElement?.matches(focused)) find(focused)?.focus({ preventScroll: true });
  writeAddress();
}

document.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLButtonElement>('button');
  if (!b) return;
  const d = b.dataset;
  let after: (() => void) | null = null;
  if (d.tab) {
    S.tab = TAB_IDS.find((k) => k === d.tab) ?? S.tab;
    S.q = ''; S.open = false; S.gen = null; S.greyFrom = null;
    // chosen from the menu of a narrow window: close it
    header.classList.remove('opened');
    find('#menu-button')?.setAttribute('aria-expanded', 'false');
    after = () => scrollTo(0, 0);
  } else if (d.group) {
    if (S.tab === 'magnetic') S.mag = d.group; else S.cls = d.group;
    S.open = true; S.gen = null; S.greyFrom = null;
    // On a phone the sheet replaces the list: start at the top.
    if (narrow()) after = () => { scrollTo(0, 0); find('h1.bigsym')?.focus({ preventScroll: true }); };
  } else if (d.cell) {
    const [rank = 0, k = 0] = d.cell.split(',').map(Number);
    if (S.tab === 'magnetic') S.msel = { rank, k }; else S.sel = { rank, k };
    after = () => reveal(find('.cardhead')?.closest('.card') ?? null);
  } else if (d.view) S.view = VIEWS.find((v): v is View => v === d.view) ?? S.view;
  else if (d.gen != null) S.gen = S.gen === +d.gen ? null : +d.gen;
  else if (d.mode) S.mode = d.mode === 'effect' ? 'effect' : 'form';
  else if ('fxopen' in d) S.fxOpen = !S.fxOpen;
  else if (d.fx) { S.effect = d.fx; S.fxOpen = false; if (narrow()) after = () => reveal(find('.sheet')); }
  else if (d.tg) { S.tg = d.tg; after = () => reveal(find('#result')); }
  else if (d.help) {
    S.tab = 'help';
    render();
    const section = find(`[data-sec="${d.help}"]`);
    if (section) { section.tabIndex = -1; section.scrollIntoView(); section.focus({ preventScroll: true }); }
    return;
  }
  else if (d.toc) { document.getElementById(`help-${d.toc}`)?.scrollIntoView({ behavior: calm() }); return; }
  else if ('totensor' in d) {
    const magnetic = S.tab === 'magnetic';
    const sel = magnetic ? S.msel : S.sel;
    S.tg = magnetic ? S.mag : S.cls;
    S.mode = 'form';
    S.form = { rank: sel.rank, kind: (magnetic ? sel.k % 2 : sel.k) ? 'A' : 'P', tp: magnetic && sel.k >= 2 ? 'O' : 'E', intr: 'General' };
    S.tab = 'tensors'; after = toHeading;
  } else if (d.goto) {
    const key = S.mode === 'effect' ? FX.find((x) => x.id === S.effect)?.key ?? formKey() : formKey();
    const t = sheetTarget(d.goto, key);
    if (!t) return;
    S.greyFrom = D.grey.some((x) => x.sym === d.goto) ? t.group : null;
    if (t.tab === 'classes') { S.cls = t.group; S.sel = { rank: t.rank, k: t.k }; } else { S.mag = t.group; S.msel = { rank: t.rank, k: t.k }; }
    S.tab = t.tab; S.q = ''; S.open = true; S.gen = null; after = toHeading;
  } else if ('back' in d) {
    if ((history.state as { fromList?: boolean } | null)?.fromList) {
      // The list entry still names the earlier choice: keep the one made since.
      const { cls, mag, sel, msel } = S;
      addEventListener('popstate', () => { Object.assign(S, { cls, mag, sel, msel }); render(); focusChosen(); }, { once: true });
      history.back();
      return;
    }
    S.open = false;
    after = focusChosen;
  }
  else return;
  render();
  after?.();
});

document.addEventListener('change', (e) => {
  const t = e.target as HTMLInputElement | HTMLSelectElement;
  const field = t.dataset.f;
  if (field === 'rank') S.form.rank = Number(t.value);
  else if (field === 'kind') S.form.kind = t.value === 'A' ? 'A' : 'P';
  else if (field === 'tp') S.form.tp = t.value === 'O' ? 'O' : 'E';
  else if (field === 'intr') S.form.intr = t.value as Intr;
  else if ('zero' in t.dataset) S.hideZero = (t as HTMLInputElement).checked;
  else return;
  // an index symmetry that the new rank does not have
  const [, , from, to] = INTR[S.form.intr];
  if (S.form.rank < from || S.form.rank > to) S.form.intr = 'General';
  render();
});

document.addEventListener('input', (e) => {
  const t = e.target as HTMLInputElement;
  if (t.id !== 'q') return;
  S.q = t.value;
  const magnetic = S.tab === 'magnetic';
  const list = find('#glist');
  if (list) list.innerHTML = groupList(magnetic ? D.magnetic : D.classical, magnetic ? S.mag : S.cls);
});

const follow = () => { fromAddress(location.hash); render(); };
addEventListener('popstate', follow);
// Some controls differ between a narrow and a wide window.
globalThis.matchMedia?.(NARROW).addEventListener('change', () => render());
addEventListener('hashchange', () => { if (location.hash !== address()) follow(); });

follow();
offline({ local: true, reloadPage: true });
