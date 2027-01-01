// Dot diagram. Symbols after Nye: ● component, ○ opposite, ⊗ half the difference; numbers give multiples.
// Lines as in International Tables, Vol. D, 1.1.4: straight segments, with a small arc around dots they only
// pass and over lines they cross.

import type { Form, Term } from './types.ts';

import { exprTex, matrixShape, name, sameT } from './forms.ts';
import { L, tex } from './text.ts';

/** A field of the diagram: component, place and its expression by the independent ones. */
export interface DotCell { key: string; i: number; j: number; t: Term[]; x: number; y: number; factor?: boolean; angular?: boolean }
interface Point { x: number; y: number }
interface Hop { from: number; to: number; r: number; sweep: number }
interface Segment { len: number; ux: number; uy: number; from: Point; to: Point; hops: Hop[] }
export interface Line extends Segment { p: string; a: DotCell; b: DotCell; cost: number; d?: string }

/** What a tap on each field of the diagram on the page shows, in the order of the fields. */
let relations: string[] = [];
export const isHalfDifference = (t: Term[]): boolean => {
  const [a, b] = t;
  return t.length === 2 && !!a && !!b && Math.abs(a[0] + b[0]) < 1e-4 && Math.abs(Math.abs(a[0]) - 0.5) < 1e-4;
};
export const factorText = (k: number): string => ([[1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [2, '2'], [3, '3']] as [number, string][]).find(([x]) => Math.abs(x - Math.abs(k)) < 1e-4)?.[1] || String(+Math.abs(k).toFixed(3));
// Table rows partly name dependent components on the right (yyyy = xxxx, xxxx = sum); the diagram needs the
// expressions by the independent ones.
export function reduced(terms: Form['terms']): Form['terms'] {
  const own = (c: string) => terms[c]?.length === 1 && terms[c]?.[0]?.[0] === 1 && terms[c]?.[0]?.[1] === c;
  const val = (c: string): Term[] => {
    const sum = new Map<string, number>();
    for (const [k, p] of terms[c] ?? [])
      for (const [m, q] of !(p in terms) || own(p) ? [[1, p] as Term] : val(p)) sum.set(q, (sum.get(q) ?? 0) + k * m);
    return [...sum].filter(([, k]) => Math.abs(k) > 1e-9).map(([q, k]): Term => [k, q]);
  };
  return Object.fromEntries(Object.keys(terms).map((c) => [c, val(c)]));
}
// True sums (neither a multiple nor half a difference) cannot be drawn as dots.
export const hasDots = (form: Form): boolean => Object.values(reduced(form.terms)).every((t) => t.length < 2 || isHalfDifference(t));
// Radius of the arc around a dot, and the distance below which a line needs it.
export const HOP = { round: [10.5, 12.5], angular: [12, 14] } as const;
// shift moves the segment sideways (it still begins and ends in the dots).
export function hopsAtDots(a: DotCell, b: DotCell, cells: DotCell[], shift = 0): Segment {
  const len = Math.hypot(b.x - a.x, b.y - a.y), ux = (b.x - a.x) / len, uy = (b.y - a.y) / len;
  const from = { x: a.x - uy * shift, y: a.y + ux * shift }, to = { x: b.x - uy * shift, y: b.y + ux * shift };
  const hops: Hop[] = [];
  for (const c of cells) {
    if (c === a || c === b || !c.t.length || (c.t.length === 1 && c.t[0]?.[1] === a.t[0]?.[1])) continue;
    const at = (c.x - from.x) * ux + (c.y - from.y) * uy, off = (c.x - from.x) * -uy + (c.y - from.y) * ux;
    const [near, r] = c.angular ? HOP.angular : HOP.round;
    if (at <= 0 || at >= len || Math.abs(off) >= near) continue;
    // The arc passes on the side where the line runs anyway; through the middle of the dot: towards the
    // top left, and to the other side if the dot carries a number (top right).
    let mx = -uy, my = ux;
    if (Math.abs(off) > 0.5) { if (off > 0) { mx = -mx; my = -my; } }
    else {
      const away = c.factor ? mx - my : mx + my;
      if (away > 1e-6 || (Math.abs(away) <= 1e-6 && my > 0)) { mx = -mx; my = -my; }
    }
    const half = Math.sqrt(r * r - off * off);
    hops.push({ from: at - half, to: at + half, r, sweep: mx * uy - my * ux > 0 ? 1 : 0 });
  }
  return { len, ux, uy, from, to, hops };
}
// Crossing of two segments as the distance from the start of each, or null.
export function crossing(l: Segment, m: Segment): [number, number] | null {
  const d = l.ux * m.uy - l.uy * m.ux;
  if (Math.abs(d) < 1e-6) return null;
  const dx = m.from.x - l.from.x, dy = m.from.y - l.from.y;
  const s = (dx * m.uy - dy * m.ux) / d, t = (dx * l.uy - dy * l.ux) / d;
  return s > 9 && s < l.len - 9 && t > 9 && t < m.len - 9 ? [s, t] : null;
}
// Do two segments lie on each other?
export function overlaps(l: Segment, m: Segment): boolean {
  if (Math.abs(l.ux * m.uy - l.uy * m.ux) > 1e-6 || Math.abs((m.from.x - l.from.x) * -l.uy + (m.from.y - l.from.y) * l.ux) > 3) return false;
  const p = [m.from, m.to].map((c) => (c.x - l.from.x) * l.ux + (c.y - l.from.y) * l.uy).sort((x, y) => x - y) as [number, number];
  return Math.min(l.len, p[1]) - Math.max(0, p[0]) > 4;
}
// The dots of a component as a chain (shortest tree); detours cost: arcs, crossings, overlaps.
export function dotLines(groups: Map<string, DotCell[]>, cells: DotCell[]): Line[] {
  const lines: Line[] = [];
  for (const [p, g] of groups) {
    const done = g.slice(0, 1), todo = g.slice(1);
    while (todo.length) {
      let best: Line | undefined;
      for (const a of done) for (const b of todo) {
        const l: Line = { p, a, b, cost: 0, ...hopsAtDots(a, b, cells) };
        l.cost = l.len + 60 * l.hops.length;
        for (const m of lines) if (m.p !== p) l.cost += overlaps(l, m) ? 1000 : crossing(l, m) ? 12 : 0;
        if (!best || l.cost < best.cost) best = l;
      }
      if (!best) break;
      lines.push(best);
      done.push(best.b);
      todo.splice(todo.indexOf(best.b), 1);
    }
  }
  // If lines of two components cannot avoid lying on each other, the later one runs beside.
  lines.forEach((l, i) => {
    for (const shift of [5, -5, 10, -10]) {
      if (!lines.slice(0, i).some((m) => m.p !== l.p && overlaps(l, m))) break;
      // The direction of a segment is arbitrary; so “beside” is the same side for both directions.
      Object.assign(l, hopsAtDots(l.a, l.b, cells, l.ux > 1e-6 || (Math.abs(l.ux) <= 1e-6 && l.uy > 0) ? shift : -shift));
    }
  });
  // Crossings of different components: one line hops over the other, preferably the rising one.
  // One arc per place and none close to a dot, otherwise rings appear that look like symbols.
  const bridges: [number, number][] = [];
  const near = (x: number, y: number) => bridges.some(([u, v]) => Math.hypot(x - u, y - v) < 11) || cells.some((c) => c.t.length && Math.hypot(x - c.x, y - c.y) < 18);
  const rank = (l: Line): [number, number] => [l.ux * l.uy, Math.abs(l.uy)];
  lines.forEach((l, i) => lines.slice(i + 1).forEach((m) => {
    if (l.p === m.p) return;
    const at = crossing(l, m);
    if (!at) return;
    const x = l.from.x + l.ux * at[0], y = l.from.y + l.uy * at[0];
    if (near(x, y)) return;
    const a = rank(l), b = rank(m);
    const first = Math.abs(a[0] - b[0]) > 1e-6 ? a[0] < b[0] : a[1] <= b[1];
    const both: [Line, number][] = [[l, at[0]], [m, at[1]]];
    for (const [line, s] of first ? both : both.reverse()) {
      if (line.hops.some((h) => s + 5 > h.from && s - 5 < h.to)) continue;
      const up: [number, number] = line.ux > 1e-6 ? [line.uy, -line.ux] : line.ux < -1e-6 ? [-line.uy, line.ux] : [-1, 0];
      line.hops.push({ from: s - 5, to: s + 5, r: 5, sweep: up[0] * line.uy - up[1] * line.ux > 0 ? 1 : 0 });
      bridges.push([x, y]);
      break;
    }
  }));
  for (const l of lines) {
    const xy = (x: number, y: number) => `${+x.toFixed(2)} ${+y.toFixed(2)}`;
    const pt = (s: number) => xy(l.from.x + l.ux * s, l.from.y + l.uy * s);
    l.d = `M${xy(l.from.x, l.from.y)}` + l.hops.sort((x, y) => x.from - y.from)
      .map((h) => `L${pt(h.from)}A${h.r} ${h.r} 0 0 ${h.sweep} ${pt(h.to)}`).join('') + `L${xy(l.to.x, l.to.y)}`;
  }
  return lines;
}
export function viewDots(form: Form, base: string): string {
  const sh = matrixShape(form);
  if (!sh) return '';
  const terms = reduced(form.terms);
  const W = 46, x0 = 46, y0 = 30, pos = (i: number, j: number): [number, number] => [x0 + j * W, y0 + i * W];
  // Exchangeable index pairs (symmetric matrix): only the upper triangle, as in ITC.
  const tri = sh.rows.length === 6 && sh.cols.length === 6
    && sh.rows.every((r) => sh.cols.every((c) => sameT(terms[r + c], terms[c + r])));
  const all = sh.rows.flatMap((r, i) => sh.cols.map((c, j) => { const [x, y] = pos(i, j); return { key: r + c, i, j, t: terms[r + c] ?? [], x, y } as DotCell; }));
  const cells = tri ? all.filter((c) => c.j >= c.i) : all;
  // Groups: one per independent component; it is linked if it occurs more than once or in a sum.
  const groups = new Map<string, DotCell[]>(), inSum = new Set<string>();
  for (const cell of cells) {
    const { t } = cell;
    if (t.length === 1) { const p = (t[0] as Term)[1]; const g = groups.get(p); if (g) g.push(cell); else groups.set(p, [cell]); }
    else for (const [, p] of t) inSum.add(p);
  }
  const linked = [...new Set(cells.flatMap(({ t }) => t.map(([, p]) => p)))].filter((p) => inSum.has(p) || (groups.get(p)?.length ?? 0) > 1)
    .sort((a, b) => Number(inSum.has(b)) - Number(inSum.has(a))); // summands first: their colours are unique
  // Eight colours; beyond them the shape changes (circle, diamond, triangle, triangle down).
  const marker = (p: string, x: number, y: number, attr: string) => {
    const form = Math.floor((slot.get(p) ?? 0) / 8) % 4;
    if (!form) return `<circle cx="${x}" cy="${y}" r="7" ${attr}/>`;
    const d = [`M${x} ${y - 9}l9 9l-9 9l-9 -9z`, `M${x} ${y - 9}l9 15h-18z`, `M${x} ${y + 9}l9 -15h-18z`][form - 1];
    return `<path d="${d}" stroke-linejoin="round" ${attr}/>`;
  };
  const slot = new Map(linked.map((p, i) => [p, i]));
  const color = (p: string) => { const n = slot.get(p); return n === undefined ? 'var(--ink)' : `var(--s${n % 8 + 1})`; };
  // What a tap shows below the diagram.
  const relation = (key: string, t: Term[]) => {
    const self = t.length === 1 && t[0]?.[1] === key && t[0][0] === 1;
    if (!self) return `${name(base, key)}=${exprTex(t, base)}`;
    return all.filter((c) => c.t.length === 1 && c.t[0]?.[1] === key && c.t[0][0] === 1)
      .sort((a, b) => Number(b.key === key) - Number(a.key === key)).map((c) => name(base, c.key)).join('=');
  };
  relations = cells.map(({ key }) => relation(key, form.terms[key] ?? []));
  for (const c of cells) {
    const [only] = c.t.length === 1 ? c.t : [];
    c.factor = !!only && Math.abs(Math.abs(only[0]) - 1) > 1e-4;
    c.angular = !!only && Math.floor((slot.get(only[1]) ?? 0) / 8) % 4 !== 0;
  }
  const paths = dotLines(groups, cells);
  let dots = '', labels = '';
  const used = { factor: false, half: false, zero: false, alone: false };
  sh.cols.forEach((c, j) => { labels += `<text x="${x0 + j * W}" y="12" text-anchor="middle">${c}</text>`; });
  sh.rows.forEach((r, i) => { labels += `<text x="14" y="${y0 + i * W + 4}" text-anchor="middle">${r}</text>`; });
  cells.forEach(({ key, i, j, t, x, y, factor }, n) => {
    const words = t.length ? t.map(([k, p]) => (k < 0 ? '−' : '+') + (Math.abs(k) === 1 ? '' : factorText(k)) + p).join(' ') : '0';
    let mark = `<circle cx="${x}" cy="${y}" r="2.5" fill="var(--muted)"/>`;
    if (isHalfDifference(t)) {
      used.half = true;
      mark = `<circle cx="${x}" cy="${y}" r="8" fill="var(--card)" stroke="var(--text)" stroke-width="1.8"/><path d="M${x - 5.7} ${y - 5.7}l11.4 11.4M${x + 5.7} ${y - 5.7}l-11.4 11.4" stroke="var(--text)" stroke-width="1.8" fill="none"/>`;
    } else if (t.length) {
      const [k, p] = t[0] as Term;
      if (!slot.has(p)) used.alone = true;
      mark = marker(p, x, y, `fill="${k < 0 ? 'var(--card)' : color(p)}" stroke="${color(p)}" stroke-width="2.5"`);
      if (factor) { used.factor = true; mark += `<text class="factor" x="${x + 9}" y="${y - 7}">${factorText(k)}</text>`; }
    } else used.zero = true;
    dots += `<g data-i="${n}" data-at="${i},${j}" ${t.length ? `data-g="${t.map(([, p]) => p).join(' ')}"` : ''} role="button" tabindex="${n ? -1 : 0}" aria-label="${key}: ${words}"><circle class="hit" cx="${x}" cy="${y}" r="16"/>${mark}</g>`;
  });
  const lines = paths.map((l) => `<path data-g="${l.p}" d="${l.d}" fill="none" stroke="${color(l.p)}" stroke-width="1.8"/>`).join('');
  const w = x0 + sh.cols.length * W, h = y0 + sh.rows.length * W;
  const legend = [
    (lines || used.half) && L(`● Komponente, ○ entgegengesetzt gleich. Gleiche Farbe${linked.length > 8 ? ' und Form' : ''}: verknüpft.`, `● component, ○ equal with opposite sign. Same colour${linked.length > 8 ? ' and shape' : ''}: linked.`),
    used.alone && L('Punkt in Schriftfarbe: mit keinem anderen verknüpft.', 'Dot in the text colour: not linked to any other.'),
    used.zero && L('Kleiner grauer Punkt: verschwindet.', 'Small grey dot: vanishes.'),
    paths.some((l) => l.hops.length) && L('Kleiner Bogen: Die Linie läuft nur vorbei.', 'Small arc: the line only passes by.'),
    used.factor && L('Zahl am Punkt: dieses Vielfache des Punkts ohne Zahl in derselben Farbe.', 'Number at a dot: that multiple of the dot of the same colour without a number.'),
    used.half && L('⊗: halbe Differenz zweier Komponenten.', '⊗: half the difference of two components.')];
  return `<svg class="nye" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="group" aria-label="${L('Punktdiagramm', 'Dot diagram')}">${labels}${lines}${dots}</svg>
  <p class="relation" aria-live="polite"><span class="muted small">${L('Ein Feld antippen zeigt seine Beziehung.', 'Tap a cell to see its relation.')}</span></p>
  <p class="small muted">${legend.filter(Boolean).join(' ')}</p>`;
}
// Pointing at or tapping the diagram highlights the linked elements only.
function highlight(el: Element): void {
  const hit = el.closest('svg.nye') ? el.closest<SVGElement>('[data-g]') : null;
  const linked = (hit?.dataset.g ?? '').split(' ');
  document.querySelectorAll<SVGElement>('svg.nye [data-g]').forEach((n) => n.classList.toggle('dim',
    hit !== null && !(n.dataset.g ?? '').split(' ').some((p) => linked.includes(p))));
}
function pickCell(el: Element): void {
  const g = el.closest('svg.nye g[data-i]');
  if (!g) return;
  const svg = g.closest('svg.nye') as Element;
  svg.querySelectorAll('g[data-i]').forEach((n) => { n.setAttribute('tabindex', n === g ? '0' : '-1'); n.classList.toggle('picked', n === g); });
  if (svg.nextElementSibling) svg.nextElementSibling.innerHTML = tex(relations[+((g as SVGElement).dataset.i ?? 0)] ?? '');
}
/** Pointing, tapping and the arrow keys on the dot diagrams of the page. Call once. */
export function initDots(): void {
  for (const type of ['pointerover', 'click', 'focusin']) document.addEventListener(type, (e) => highlight(e.target as Element));
  for (const type of ['click', 'focusin']) document.addEventListener(type, (e) => pickCell(e.target as Element));
  document.addEventListener('keydown', (e) => {
    const g = (e.target as Element).closest?.<SVGElement>('svg.nye g[data-i]');
    if (!g) return;
    const step = ({ ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] } as Record<string, [number, number]>)[e.key];
    if (step) {
      const [i = 0, j = 0] = (g.dataset.at ?? '').split(',').map(Number);
      g.closest('svg')?.querySelector<SVGElement>(`g[data-at="${i + step[0]},${j + step[1]}"]`)?.focus();
    } else if (e.key === 'Enter' || e.key === ' ') pickCell(g);
    else return;
    e.preventDefault();
  });
}
