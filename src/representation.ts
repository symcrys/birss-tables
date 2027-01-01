// The representations of a tensor form: components, matrix, dot diagram and the equation of an effect.

import type { Effect } from './effects.ts';
import type { View } from './state.ts';
import type { Form } from './types.ts';

import { D } from './data.ts';
import { hasDots, viewDots } from './dots.ts';
import { EQ } from './effects.ts';
import { VOIGT, XYZ, comps, exprTex, formFromIndex, matrixShape, name, num, viewList, viewMatrix } from './forms.ts';
import { hicon } from './icons.ts';
import { S } from './state.ts';
import { L, tex } from './text.ts';

export function viewEquation(form: Form, fx: Effect): string {
  const e = EQ[fx.id], base = fx.base;
  const pair = (c: string) => VOIGT.find((v) => [...v].sort().join('') === [...c].sort().join('')) || c;
  const at = (c: string, pos: number[]) => pos.map((p) => c[p]).join('');
  const labels = e.out.length === 2 ? VOIGT : e.out.length === 1 ? [...XYZ] : [''];
  const constant = e.constant && formFromIndex(D.tensor[S.tg]?.['2.P.E.SymmetricFirstPair'] ?? -1, 2);
  const lines = labels.map((i) => {
    const sum = new Map<string, number>();
    for (const c of comps(form.rank).filter((c) => at(c, e.out) === i)) {
      // factors of the monomial, equal ones combined into powers
      const factors = new Map<string, number>();
      for (const [pos, v] of e.inp) {
        const ix = pos.length === 2 ? pair(at(c, pos)) : at(c, pos);
        const f = v === '\\partial' ? `\\partial_{${ix}}${e.field}` : ix ? `${v}_{${ix}}` : v;
        factors.set(f, (factors.get(f) || 0) + 1);
      }
      const rank = (f: string) => e.inp.findIndex(([, v]) => f === v || f.startsWith(`${v}_`)); // factors in the order of the equation
      const mono = [...factors].sort(([f], [g]) => rank(f) - rank(g) || f.localeCompare(g)).map(([f, n]) => (n > 1 ? `${f}^{${n}}` : f)).join('\\,');
      for (const [k, p] of form.terms[c] ?? []) { const key = mono + '|' + p; sum.set(key, (sum.get(key) || 0) + k * (e.sign || 1)); }
    }
    const pre = constant ? (constant.terms[i]?.length ? exprTex(constant.terms[i] ?? [], e.constant ?? '') : '') : e.pre?.(i);
    const terms = [...sum].filter(([, k]) => Math.abs(k) > 1e-9).map(([key, k], n) => { const [mono, p] = key.split('|') as [string, string]; return (k < 0 ? '-' : n || pre ? '+' : '') + num(k) + name(base, p) + '\\,' + mono; });
    const all = pre ? [pre, ...terms] : terms;
    const rows: string[] = [];
    for (let n = 0; n < all.length; n += 4) rows.push(all.slice(n, n + 4).join(''));
    return `${i ? `${e.lhs}_{${i}}` : e.lhs} &= ${rows.join(' \\\\ &\\quad ') || '0'}`;
  });
  return `<div class="eq">${tex(`\\begin{aligned}${lines.join('\\\\')}\\end{aligned}`, true)}</div>`;
}
export function representation(form: Form, base: string, fx: Effect | null): string {
  const views: [View, string, string][] = [['list', L('Komponenten', 'Components'), 'list'], ['matrix', 'Matrix', 'voigt'], ['dots', L('Punktdiagramm', 'Dot diagram'), 'dots']];
  if (fx) views.push(['eq', L('Gleichung', 'Equation'), 'equation']);
  // What does not exist for this tensor is greyed out; the reason is in the tooltip and in the help.
  const sh = matrixShape(form);
  const off: Partial<Record<View, string | false>> = {
    matrix: !sh && L('Erst ab Rang 2', 'Only from rank 2'),
    dots: !sh ? L('Erst ab Rang 2', 'Only from rank 2')
      : sh.rows.length === 9 && sh.cols.length === 9 ? L('Kein Diagramm für 9 × 9 Komponenten', 'No diagram for 9 × 9 components')
      : !hasDots(form) && L('Kein Diagramm: Komponenten sind Summen anderer', 'No diagram: components are sums of others')
  };
  let v: View = S.view;
  if (!views.some(([k]) => k === v)) v = 'list';
  if (off[v]) v = sh ? 'matrix' : 'list';
  const body = v === 'matrix' ? viewMatrix(form, base) : v === 'dots' ? viewDots(form, base) : v === 'eq' && fx ? viewEquation(form, fx) : viewList(form, base);
  return `<div class="bar"><span class="seg">${views.map(([k, l, icon]) => `<button data-view="${k}" aria-pressed="${v === k}" ${off[k] ? `disabled title="${off[k]}"` : ''}>${hicon(icon)}${l}</button>`).join('')}</span>
  ${v === 'list' ? `<label class="small"><input type="checkbox" data-zero ${S.hideZero ? 'checked' : ''}> ${L('Nullen ausblenden', 'Hide zeros')}</label>` : ''}
  <span class="small muted">${countText(form.n)}</span></div>${body}`;
}
export const countText = (n: number): string => (n === 0 ? L('verschwindet', 'vanishes') : n === 1 ? L('1 unabhängige Komponente', '1 independent component') : L(`${n} unabhängige Komponenten`, `${n} independent components`));
