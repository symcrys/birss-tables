// What the app shows, and its form in the address: area, group and tensor, so that “back”, reload and bookmarks work.
// Link addresses are an interface: a change of their form goes into the changelog.

import { D } from './data.ts';
import { FX, INTR } from './effects.ts';
import type { Intr } from './effects.ts';

export const TAB_IDS = ['classes', 'magnetic', 'tensors', 'help'] as const;
export type Tab = (typeof TAB_IDS)[number];
export const VIEWS = ['list', 'matrix', 'dots', 'eq'] as const;
export type View = (typeof VIEWS)[number];

/** A field of the tensor table of a group: rank, and column (polar, axial; magnetic groups: i and c). */
export interface Selection { rank: number; k: number }

/** The general tensor of the tensor area. */
export interface FormChoice { rank: number; kind: 'P' | 'A'; tp: 'E' | 'O'; intr: Intr }

export interface State {
  tab: Tab;
  /** Chosen crystal class and magnetic group, and whether the sheet covers the list (phone). */
  cls: string;
  mag: string;
  open: boolean;
  sel: Selection;
  msel: Selection;
  view: View;
  hideZero: boolean;
  /** Generator whose matrix is shown. */
  gen: number | null;
  mode: 'form' | 'effect';
  effect: string;
  /** Group chosen in the tensor area. */
  tg: string;
  form: FormChoice;
  /** Search text of the group list. */
  q: string;
  /** The list of effects is unfolded (phone). */
  fxOpen: boolean;
  /** Grey group for which the sheet of its crystal class was opened. */
  greyFrom: string | null;
}

export const S: State = {
  tab: 'classes', cls: '4mm', mag: "-3'm'", open: false,
  sel: { rank: 2, k: 0 }, msel: { rank: 2, k: 3 }, view: 'list', hideZero: true, gen: null,
  mode: 'form', effect: 'me', tg: "-3'm'", form: { rank: 2, kind: 'P', tp: 'E', intr: 'General' }, q: '', fxOpen: false, greyFrom: null,
};

export const formKey = (f: FormChoice = S.form): string => [f.rank, f.kind, f.tp, f.intr].join('.');

/** The general tensor named by a key "rank.kind.time.intrinsic"; null if the tensor area offers no such tensor. */
export function formOfKey(key: string): FormChoice | null {
  const m = /^([0-4])\.([PA])\.([EO])\.([A-Za-z]+)$/.exec(key);
  if (!m) return null;
  const [, r, kind, tp, intr] = m as unknown as [string, string, 'P' | 'A', 'E' | 'O', string];
  if (!Object.hasOwn(INTR, intr)) return null;
  const rank = Number(r), [, , from, to] = INTR[intr as Intr];
  return rank >= from && rank <= to ? { rank, kind, tp, intr: intr as Intr } : null;
}

/** The hash of the address for what is shown. */
export function address(s: State = S): string {
  const e = encodeURIComponent;
  if (s.tab === 'help') return '#help';
  if (s.tab === 'tensors') return `#tensors/${e(s.tg)}/${s.mode === 'effect' ? `effect/${s.effect}` : `form/${formKey(s.form)}`}`;
  const magnetic = s.tab === 'magnetic', sel = magnetic ? s.msel : s.sel;
  return `#${s.tab}/${e(magnetic ? s.mag : s.cls)}/${sel.rank}.${sel.k}${s.open ? '/open' : ''}`;
}

const decode = (x: string): string => {
  try { return decodeURIComponent(x); } catch { return x; }
};

/** Take over what a hash names; whatever it does not name validly stays as it is. */
export function fromAddress(hash: string, s: State = S): void {
  const [tab, ...rest] = hash.slice(1).split('/').map(decode);
  s.tab = TAB_IDS.find((k) => k === tab) ?? 'classes';
  s.open = false;
  if (s.tab === 'classes' || s.tab === 'magnetic') {
    const magnetic = s.tab === 'magnetic', [group, cell, open] = rest;
    const list: { sym: string }[] = magnetic ? D.magnetic : D.classical;
    if (group === undefined || !list.some((g) => g.sym === group)) return;
    if (magnetic) s.mag = group; else s.cls = group;
    const m = /^([0-4])\.([0-3])$/.exec(cell ?? '');
    if (m) {
      const rank = Number(m[1]), k = Number(m[2]);
      if (k < (magnetic ? 4 : 2)) { if (magnetic) s.msel = { rank, k }; else s.sel = { rank, k }; }
    }
    s.open = open === 'open';
  } else if (s.tab === 'tensors') {
    const [group, mode, what] = rest;
    if (group !== undefined && Object.hasOwn(D.tensor, group)) s.tg = group;
    if (mode === 'effect' && FX.some((f) => f.id === what)) { s.mode = 'effect'; s.effect = what ?? s.effect; }
    else if (mode === 'form') {
      const form = formOfKey(what ?? '');
      if (form) { s.mode = 'form'; s.form = form; }
    }
  }
}
