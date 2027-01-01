// Tensor forms: components, relations, list and matrix view.

import type { Cell, Form, PackedForm, Row, Term } from './types.ts';

import { D } from './data.ts';
import { S } from './state.ts';
import { L, esc, tex } from './text.ts';

export const XYZ = 'xyz';
export const comps = (n: number): string[] => (n === 0 ? [''] : comps(n - 1).flatMap((p) => [...XYZ].map((c) => p + c)));
export const lex = (c: string): number => [...c].reduce((a, ch) => a * 3 + XYZ.indexOf(ch), 0);
/** The row of Table 4 with all components of a rank, in the order of the blocks of the book. */
export const rowOfRank = (r: number): Row => D.rows['A' + r] as Row;
export const num = (v: number): string => {
  const a = Math.abs(v), f = [[1, ''], [2, '2'], [0.5, '\\tfrac12 '], [3, '3'], [1 / 3, '\\tfrac13 '], [2 / 3, '\\tfrac23 ']].find(([x]) => Math.abs((x as number) - a) < 1e-4);
  return f ? String(f[1]) : String(+a.toFixed(4)) + '\\,';
};
export const name = (base: string, c: string): string => (c === '' ? base || 's' : base ? `${base}_{${c}}` : c);
export function exprTex(terms: Term[], base: string): string {
  if (!terms.length) return '0';
  return terms.map(([coef, c], i) => (coef < 0 ? '-' : i ? '+' : '') + num(coef) + name(base, c)).join('');
}
/* Form: {rank, n, terms: {component: [[coef, independent component]]}} */
export function formFromIndex(f: number, rank: number): Form {
  const terms: Form['terms'] = {};
  const F = f < 0 ? null : D.forms[f] as PackedForm;
  comps(rank).forEach((c, i) => { terms[c] = F ? (F.m[i] ?? []).map(([p, v]): Term => [v, p]) : []; });
  return { rank, n: F ? F.n : 0, terms };
}
/** The form of a table row, e.g. "H2": form class and rank. */
export function formFromRow(key: string): Form {
  const row = D.rows[key] as Row, rank = +key.slice(1), terms: Form['terms'] = {};
  row.o.forEach((c, i) => { terms[c] = row.x[i] ?? []; });
  return { rank, n: row.n, terms };
}
export const cellForm = (cell: Cell, rank: number): Form => (!cell.l ? formFromIndex(-1, rank) : cell.rot ? formFromIndex(cell.f ?? -1, rank) : formFromRow(cell.l + rank));

export function viewList(form: Form, base: string): string {
  const row = rowOfRank(form.rank);
  let i = 0;
  // The scalar (rank 0) has no blocks in the tables; without this line the list would be empty.
  const blocks = (row.g.length ? row.g : [['', row.o.length] as [string, number]]).map(([head, len]) => {
    const cs = row.o.slice(i, (i += len));
    if (S.hideZero && cs.every((c) => !form.terms[c]?.length)) return '';
    const lines = cs.filter((c) => !(S.hideZero && !form.terms[c]?.length)).map((c) => {
      const t = form.terms[c] ?? [];
      const self = t.length === 1 && t[0]?.[1] === c && t[0][0] === 1;
      const s = self ? name(base, c) : `${name(base, c)}=${exprTex(t, base)}`;
      return `<div class="${t.length ? '' : 'zeroc'}">${tex(s)}</div>`;
    }).join('');
    return `<div class="block">${len > 1 ? `<span>${esc(head)}</span>` : ''}${lines}</div>`;
  }).join('');
  return `<div class="blocks">${blocks || `<p class="muted">${L('Alle Komponenten verschwinden.', 'All components vanish.')}</p>`}</div>`;
}

export const sameT = (a: Term[] | undefined, b: Term[] | undefined): boolean => JSON.stringify(a) === JSON.stringify(b);
export const VOIGT = ['xx', 'yy', 'zz', 'yz', 'zx', 'xy'];
export const FULL = ['xx', 'xy', 'xz', 'yx', 'yy', 'yz', 'zx', 'zy', 'zz'];
export interface Shape { rows: string[]; cols: string[]; voigtR?: boolean; voigtC?: boolean }

/** Rows and columns of the matrix view; null below rank 2. */
export function matrixShape(form: Form): Shape | null {
  const r = form.rank, t = form.terms, all = comps(r);
  const sym2 = (i: number, j: number) => all.every((c) => { const a = [...c]; [a[i], a[j]] = [a[j] as string, a[i] as string]; return sameT(t[c], t[a.join('')]); });
  if (r === 2) return { rows: [...XYZ], cols: [...XYZ] };
  if (r === 3) {
    if (sym2(1, 2)) return { rows: [...XYZ], cols: VOIGT, voigtC: true };
    if (sym2(0, 1)) return { rows: VOIGT, cols: [...XYZ], voigtR: true };
    return { rows: [...XYZ], cols: FULL };
  }
  if (r === 4) {
    const a = sym2(0, 1), b = sym2(2, 3);
    return { rows: a ? VOIGT : FULL, cols: b ? VOIGT : FULL, voigtR: a, voigtC: b };
  }
  return null;
}
export const vlabel = (p: string, v: boolean | undefined): string => (v ? `${VOIGT.indexOf(p) + 1}\\,{\\scriptstyle(${p})}` : p);
export function viewMatrix(form: Form, base: string): string {
  const sh = matrixShape(form);
  if (!sh) return '';
  return `<div class="scroll"><table class="matrix"><tr><th></th>${sh.cols.map((c) => `<th>${tex(vlabel(c, sh.voigtC))}</th>`).join('')}</tr>${sh.rows.map((r) =>
    `<tr><th>${tex(vlabel(r, sh.voigtR))}</th>${sh.cols.map((c) => { const t = form.terms[r + c] ?? []; return `<td class="${t.length ? '' : 'zeroc'}">${tex(exprTex(t, base))}</td>`; }).join('')}</tr>`).join('')}</table></div>
    ${sh.voigtR || sh.voigtC ? `<p class="small muted">${L('Zahlen 1 bis 6 stehen für die Indexpaare xx, yy, zz, yz, zx, xy. Die Einträge sind die Tensorkomponenten selbst, ohne Faktoren 2 (anders als in manchen Tabellen des Buchs).', 'The numbers 1 to 6 stand for the index pairs xx, yy, zz, yz, zx, xy. The entries are the tensor components themselves, without factors of 2 (unlike some tables in the book).')}</p>` : ''}`;
}
