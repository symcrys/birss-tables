// Group symbols, operations and other notation as formulas.

import { tex } from './text.ts';

export function symTex(sym: string): string {
  // The data write time reversal as a prime; it is shown underlined, as in Birss.
  return sym.replace(/(-)?([0-9m])('?)/g, (_, b: string | undefined, c: string, p: string) => {
    const t = b ? `\\bar{${c}}` : c;
    return p ? `\\underline{${t}}` : t;
  });
}
export const sym = (s: string): string => tex(symTex(s));
// Birss puts groups that are turned against their crystal class in parentheses.
export const turned = (g: { sym: string; sym7?: string }): boolean => !!g.sym7?.startsWith('(');
export const gsym = (g: { sym: string; sym7?: string }): string => sym(turned(g) ? `(${g.sym})` : g.sym);
export const shubTex = (s: string): string => tex(symTex(s).replace(/\./g, '{\\cdot}').replace(/:/g, '{:}'));
export function opsTex(ops: string): string[] {
  return ops.split(', ').map((o) => {
    const m = o.match(/^(\d)\((.*)\)$/);
    if (m) return `${m[1]}\\,(${opOne(m[2] as string)})`;
    return opOne(o);
  });
}
export function opOne(o: string): string {
  const m = o.match(/^(±)?(-)?(\d)('?)(⊥)?(?:_(-?[xyz]+))?('?)$/) || o.match(/^(±)?(±)?(-)?(\d)/);
  if (!m || m.length < 7) return o.replace('⊥', '\\perp').replace('±', '\\pm ');
  const [, pm, bar, n, p1, perp, ax, p2] = m;
  let t = bar ? `\\bar{${n}}` : n;
  if (p1 || p2) t = `\\underline{${t}}`;
  if (ax) t += `_{${ax.replace(/-([xyz])/g, '\\bar{$1}')}}`;
  if (perp) t += '_{\\perp}';
  return (pm ? '\\pm ' : '') + t;
}
export const schoen = (s: string): string => tex(s.replace(/<sub>(.*?)<\/sub>/g, '_{$1}'));
