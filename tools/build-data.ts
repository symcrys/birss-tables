// Writes src/data/data.json: the transcribed tables of Birss (tables/) and, for all 122 magnetic point groups, the
// tensor forms computed with symcrys from Birss' generators. Every field of the tables is compared with symcrys.
//
//   npm run data

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { CartesianGroup, CartesianOp, MagneticTensorSpec, TensorSpec } from 'symcrys';

import type { Cell, ClassicalGroup, Data, Generator, MagneticGroup, Row, System, Term } from '../src/types.ts';

type Matrix = number[][];
/** Vectors over the components (or parameters). */
type Basis = number[][];
type Kind = 'Polar' | 'Axial';
type TimeParity = 'Even' | 'Odd';

const table = (file: string) => readFileSync(new URL(`../tables/${file}`, import.meta.url), 'utf8');
const rows = (file: string) => table(file).split('\n')
  .filter((l) => l.startsWith('|') && !/^\|[\s:|-]+\|?$/.test(l))
  .map((l) => l.slice(1, l.lastIndexOf('|')).split('|').map((c) => c.trim()));

const XYZ = 'xyz';
const RANKS = ['Zero', 'One', 'Two', 'Three', 'Four'] as const;
const KIND: Kind[] = ['Polar', 'Axial'];

// ---------- components ----------
const comps = (n: number): string[] => (n === 0 ? [''] : comps(n - 1).flatMap((p) => [...XYZ].map((c) => p + c)));

function perms(s: string): string[] {
  if (s.length < 2) return [s];
  const out = new Set<string>();
  for (let i = 0; i < s.length; i++) for (const r of perms(s.slice(0, i) + s.slice(i + 1))) out.add(s[i]! + r);
  return [...out];
}

/** The permutation of index positions that turns `base` into `m`, keeping the order of equal letters. */
const orderPi = (base: string, m: string) => {
  const used: Record<string, number> = {};
  return [...m].map((c) => {
    const k = used[c] ?? 0;
    used[c] = k + 1;
    let seen = 0;
    for (let i = 0; i < base.length; i++) {
      if (base[i] !== c) continue;
      if (seen === k) return i;
      seen++;
    }
    throw new Error(`permutation ${base} ${m}`);
  });
};

/** The components that a column head of Tables 4b–4f stands for, each with the permutation of its entries. */
function expand(head: string): { m: string; pi: number[] }[] {
  const m = head.match(/^([xyz]+)(?:\((.+)\))?$/);
  if (!m) throw new Error(`head ${head}`);
  const b = m[1]!, sp = m[2];
  const id = [...b].map((_, i) => i);
  if (!sp) return [{ m: b, pi: id }];
  if (sp === 'c4') {
    return [0, 1, 2, 3].map((s) => {
      const pi = id.map((i) => (i - s + 4) % 4);
      return { m: pi.map((i) => b[i]).join(''), pi };
    });
  }
  let list: string[];
  let r: RegExpMatchArray | null;
  if (/^\d+$/.test(sp)) list = perms(b);
  else if (/^[xyz]·3$/.test(sp)) list = perms(b.slice(0, 3)).map((p) => p + b[3]);
  else if (/^[xyz]:3$/.test(sp)) list = perms(b.slice(1)).map((p) => b[0] + p);
  else if ((r = sp.match(/^([xy])([xy]):6$/))) {
    const first = r[1]!, second = r[2]!;
    list = perms(b).filter((p) => p.indexOf(first) < p.indexOf(second));
  } else throw new Error(`spec ${sp}`);
  const n = /^\d+$/.test(sp) ? +sp : +sp.slice(-1);
  if (list.length !== n) throw new Error(`count ${head} ${list}`);
  list = [b, ...list.filter((x) => x !== b)];
  return list.map((x) => ({ m: x, pi: orderPi(b, x) }));
}

const parseExpr = (s: string): Term[] => {
  if (s === '0') return [];
  const t = s.replace(/\s/g, '').match(/[+-]?[^+-]+/g)!;
  return t.map((x) => (x[0] === '-' ? [-1, x.slice(1)] : x[0] === '+' ? [1, x.slice(1)] : [1, x]));
};

// ---------- rows of Tables 4b–4f ----------
interface TableRow { order: string[]; expr: Record<string, Term[]>; groups: [string, number][] }

function readRows(): Record<string, TableRow> {
  const out: Record<string, TableRow> = {};
  for (const [rank, file] of [[0, 'table-4b.md'], [1, 'table-4c.md'], [2, 'table-4d.md'], [3, 'table-4e.md'], [4, 'table-4f.md']] as const) {
    let head: string[] = [];
    for (const r of rows(file)) {
      if (!/^[A-U]\d$/.test(r[0]!)) { head = r.slice(1); continue; }
      const e = (out[r[0]!] ??= { order: [], expr: {}, groups: [] });
      const off = e.groups.length;
      r.slice(1).forEach((cell, i) => {
        if (rank === 0) { e.order.push(''); e.expr[''] = cell === '0' ? [] : [[1, '']]; return; }
        const cols = expand(head[i]!);
        e.groups[off + i] = [head[i]!, cols.length];
        for (const { m, pi } of cols) {
          e.order.push(m);
          e.expr[m] = parseExpr(cell).map(([c, name]) => [c, pi.map((j) => name[j]).join('')]);
        }
      });
    }
  }
  for (const [k, e] of Object.entries(out)) {
    const n = +k[1]!;
    if (e.order.length !== 3 ** n || new Set(e.order).size !== 3 ** n) throw new Error(`row ${k} ${e.order.length}`);
  }
  return out;
}

/** Every component of a row in terms of its independent ones. */
function resolve(e: TableRow) {
  const out: Record<string, Record<string, number>> = {};
  const rec = (c: string, seen: Set<string>): Record<string, number> => {
    const x = e.expr[c]!;
    if (x.length === 1 && x[0]![1] === c && x[0]![0] === 1) return { [c]: 1 };
    if (seen.has(c)) throw new Error(`cycle ${c}`);
    const s = new Set(seen).add(c);
    const acc: Record<string, number> = {};
    for (const [k, name] of x) {
      const sub = rec(name, s);
      for (const p in sub) acc[p] = (acc[p] ?? 0) + k * sub[p]!;
    }
    for (const p in acc) if (acc[p] === 0) delete acc[p];
    return acc;
  };
  for (const c of e.order) out[c] = rec(c, new Set());
  return out;
}

const rowBasis = (e: TableRow): Basis => {
  const r = resolve(e);
  const params = [...new Set(Object.values(r).flatMap((x) => Object.keys(x)))];
  const n = e.order[0]!.length;
  return params.map((p) => comps(n).map((c) => r[c]![p] ?? 0));
};

// ---------- linear algebra ----------
function rankOf(M: Basis) {
  const A = M.map((r) => r.slice());
  let rk = 0;
  const w = A[0]?.length ?? 0;
  for (let c = 0; c < w && rk < A.length; c++) {
    let p = -1, best = 1e-7;
    for (let i = rk; i < A.length; i++) if (Math.abs(A[i]![c]!) > best) { best = Math.abs(A[i]![c]!); p = i; }
    if (p < 0) continue;
    [A[rk], A[p]] = [A[p]!, A[rk]!];
    for (let i = rk + 1; i < A.length; i++) {
      const f = A[i]![c]! / A[rk]![c]!;
      if (f) for (let j = c; j < w; j++) A[i]![j] = A[i]![j]! - f * A[rk]![j]!;
    }
    rk++;
  }
  return rk;
}
/** Do two sets of vectors span the same space? */
const same = (a: Basis, b: Basis) => {
  const ra = rankOf(a), rb = rankOf(b);
  return ra === rb && (ra === 0 || rankOf([...a, ...b]) === ra);
};
/** Reduced echelon form, pivots taken in the order given. */
function rref(M: Basis, order: number[]) {
  const A = M.map((r) => r.slice());
  const piv: number[] = [];
  let rk = 0;
  for (const c of order) {
    let p = -1, best = 1e-7;
    for (let i = rk; i < A.length; i++) if (Math.abs(A[i]![c]!) > best) { best = Math.abs(A[i]![c]!); p = i; }
    if (p < 0) continue;
    [A[rk], A[p]] = [A[p]!, A[rk]!];
    const d = A[rk]![c]!;
    A[rk] = A[rk]!.map((v) => v / d);
    for (let i = 0; i < A.length; i++) {
      if (i === rk) continue;
      const f = A[i]![c]!;
      if (Math.abs(f) > 1e-9) A[i] = A[i]!.map((v, j) => v - f * A[rk]![j]!);
    }
    piv.push(c);
    rk++;
  }
  return { rows: A.slice(0, rk), piv };
}

// ---------- matrices ----------
const H = Math.sqrt(3) / 2;
const diag = (a: number, b: number, c: number): Matrix => [[a, 0, 0], [0, b, 0], [0, 0, c]];
/** The generating matrices σ(0)–σ(9) of Birss. */
const SIGMA: Matrix[] = [
  diag(1, 1, 1), diag(-1, -1, -1), diag(-1, 1, -1), diag(-1, -1, 1), diag(1, -1, 1), diag(1, 1, -1),
  [[-0.5, H, 0], [-H, -0.5, 0], [0, 0, 1]], [[0, 1, 0], [-1, 0, 0], [0, 0, 1]], [[0, -1, 0], [1, 0, 0], [0, 0, -1]],
  [[0, 1, 0], [0, 0, 1], [1, 0, 0]],
];
const mul = (a: Matrix, b: Matrix): Matrix => a.map((r) => b[0]!.map((_, j) => r.reduce((x, v, k) => x + v * b[k]![j]!, 0)));
const close = (a: Matrix, b: Matrix) => a.every((r, i) => r.every((v, j) => Math.abs(v - b[i]![j]!) < 1e-6));

interface Operation { M: Matrix; tr: boolean }
function closure(gens: Generator[]): Operation[] {
  const G: Operation[] = [{ M: diag(1, 1, 1), tr: false }];
  for (let i = 0; i < G.length; i++) {
    for (const { n, tr } of gens) {
      const N = { M: mul(G[i]!.M, SIGMA[n]!), tr: G[i]!.tr !== tr };
      if (!G.some((h) => h.tr === N.tr && close(h.M, N.M))) G.push(N);
    }
  }
  return G;
}
function axisOp(n: number, x: string): Matrix {
  const a = (2 * Math.PI) / n, c = Math.cos(a), s = Math.sin(a);
  return x === 'x' ? [[1, 0, 0], [0, c, -s], [0, s, c]] : x === 'y' ? [[c, 0, s], [0, 1, 0], [-s, 0, c]] : [[c, -s, 0], [s, c, 0], [0, 0, 1]];
}

// ---------- groups ----------
const generators = (str: string, tr: boolean): Generator[] => [...str.matchAll(/σ'?\((\d)\)/g)].map((m) => ({ n: +m[1]!, tr }));
const plain = (x: string) => x.replace(/[()]/g, '');
const ALT: Record<string, string> = { '2mm': 'mm2', 'm2m': 'mm2', '-4m2': '-42m', '-62m': '-6m2' };
const unprime = (x: string) => {
  const p = plain(x).replace(/'/g, '');
  return ALT[p] ?? p;
};

type Classical = Omit<ClassicalGroup, 'cells'> & { letters: string[] };
type Magnetic = Omit<MagneticGroup, 'cells'> & { cellsTable7: string[] };

function readGroups() {
  const body = (file: string) => rows(file).filter((r) => r[0] !== 'System');
  const t3 = body('table-3.md'), t4a = body('table-4a.md'), t6 = body('table-6.md'), t7 = body('table-7.md');

  const classical = new Map<string, Classical>();
  for (const r of t3) {
    const [system, sym, full, schoen, shub, ops, order, gens] = r as [System, string, string, string, string, string, string, string];
    classical.set(sym, { system, sym, full, schoen, shub, ops, order: +order, gens: generators(gens, false), axes: '', letters: [] });
  }
  for (const r of t4a) {
    const g = classical.get(r[1]!);
    if (!g) throw new Error(`Table 4a ${r[1]}`);
    g.axes = r[2]!;
    g.letters = r.slice(3, 7);
  }

  if (t6.length !== 90 || t7.length !== 90) throw new Error('90 magnetic groups expected');
  const byT7 = new Map(t7.map((r) => [plain(r[1]!), r]));
  const magnetic: Magnetic[] = t6.map((row) => {
    const [system, sym, shub, sub, , ops, g1, g2] = row as [System, string, string, string, string, string, string, string];
    const r = byT7.get(plain(sym));
    if (!r) throw new Error(`Table 7 ${sym}`);
    const parent = unprime(r[1]!);
    const c = classical.get(parent);
    if (!c) throw new Error(`crystal class ${sym}`);
    return {
      system, sym, shub, sub: sub === '-' ? null : sub, ops,
      gens: [...generators(g1, false), ...(g2 === '-' ? [] : generators(g2, true))],
      sym7: r[1]!, A: r[2] === '-' ? null : r[2]!, B: r[3] === '-' ? null : r[3]!, cellsTable7: r.slice(4, 12),
      parent, schoen: c.schoen, axes: c.axes, order: c.order,
    };
  });

  // The parent's axes do not fit where the group sits rotated against its crystal class (Birss' parentheses);
  // there they are read from the operations.
  const TURNED: Record<string, string> = { "2'm'm": '2//x, -2//y', "-4'm2'": '-4//z, -2//y', "-6'2m'": '3//z, 2//y' };
  for (const g of magnetic) {
    const list = TURNED[g.sym] ?? g.axes;
    if (list === 'any') { g.axes = list; continue; }
    const G = closure(g.gens);
    if (G.length !== g.order) throw new Error(`order ${g.sym} ${G.length}`);
    g.axes = list.split(', ').map((part) => {
      const [, bar, n, x] = part.match(/^(-?)(\d)\/\/([xyz])$/)!;
      const R = axisOp(+n!, x!).map((r) => r.map((v) => (bar ? -v : v)));
      const inv = R[0]!.map((_, i) => R.map((r) => r[i]!));
      const hit = G.find((h) => close(h.M, R) || close(h.M, inv));
      if (!hit) throw new Error(`axis ${g.sym} ${part}`);
      return `${bar}${n}${hit.tr ? "'" : ''}//${x}`;
    }).join(', ');
  }
  // Table 7 prints A = -6m2 for -6m'2'; its own entries need the turned setting.
  magnetic.find((g) => g.sym === "-6m'2'")!.A = '(-62m)';

  const grey = t3.map((r) => {
    const c = classical.get(r[1]!)!;
    return { sym: `${c.sym}1'`, system: c.system, parent: c.sym, gens: [...c.gens, { n: 0, tr: true }] };
  });
  return { classical: [...classical.values()], magnetic, grey };
}

// ---------- rotations that take a table row into the frame of a group ----------
const R2 = Math.SQRT1_2;
const zrot = (a: number): Matrix => {
  const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180);
  return [[c, -s, 0], [s, c, 0], [0, 0, 1]];
};
const axisName = (v: number[]) => {
  const names = ['x', 'y', 'z'];
  const i = v.findIndex((a) => Math.abs(Math.abs(a) - 1) < 1e-6);
  if (i >= 0) return (v[i]! < 0 ? '-' : '') + names[i];
  const sg = (a: number) => (Math.abs(a - R2) < 1e-6 ? 1 : Math.abs(a + R2) < 1e-6 ? -1 : 0);
  if (Math.abs(v[2]!) < 1e-9 && sg(v[0]!) && sg(v[1]!)) return `[${sg(v[0]!)} ${sg(v[1]!)} 0]`;
  return v.map((a) => +a.toFixed(3)).join(',');
};

interface Rotation { M: Matrix; z?: number; neg?: number; axes: string[] }
/** Small turns about z first, then exchanges of axes. */
function rotations(): Rotation[] {
  const list: Omit<Rotation, 'axes'>[] = [30, 45, 60, -30, -45, -60].map((a) => ({ M: zrot(a), z: a }));
  for (const p of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) {
    for (const sg of [[1, 1, 1], [1, 1, -1], [1, -1, 1], [-1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1]]) {
      const M = [0, 1, 2].map((i) => [0, 1, 2].map((j) => (p[i] === j ? sg[i]! : 0)));
      const [a, b, c] = M as [number[], number[], number[]];
      const det = a[0]! * (b[1]! * c[2]! - b[2]! * c[1]!) - a[1]! * (b[0]! * c[2]! - b[2]! * c[0]!) + a[2]! * (b[0]! * c[1]! - b[1]! * c[0]!);
      if (det === 1) list.push({ M, neg: sg.filter((v) => v < 0).length });
    }
  }
  list.sort((a, b) => (a.z ? 0 : 1) - (b.z ? 0 : 1) || (a.neg ?? 0) - (b.neg ?? 0));
  return list.map((r) => ({ ...r, axes: [0, 1, 2].map((j) => axisName(r.M.map((row) => row[j]!))) }));
}
function rotate(B: Basis, rank: number, M: Matrix): Basis {
  const ix = comps(rank).map((c) => [...c].map((x) => XYZ.indexOf(x)));
  return B.map((b) => ix.map((to) => ix.reduce((acc, from, k) => {
    if (!b[k]) return acc;
    let f = 1;
    for (let i = 0; i < rank; i++) f *= M[to[i]!]![from[i]!]!;
    return acc + f * b[k]!;
  }, 0)));
}

const round = (v: number) => {
  for (const q of [0, 1, -1, 2, -2, 0.5, -0.5, 3, -3, 1 / 3, -1 / 3]) if (Math.abs(v - q) < 1e-6) return q;
  return Math.round(v * 1e6) / 1e6;
};

/** Result of the comparison of the tables with symcrys. */
export interface Report {
  /** Number of fields of Tables 4a and 7 compared. */
  cells: number;
  /** Fields whose table row spans the same space as the form of symcrys. */
  row: number;
  /** Fields that agree only after a rotation of the axes. */
  rotated: string[];
  /** Fields printed as vanishing with a form of symcrys that does not vanish. */
  bad: string[];
}

export function buildData(): { data: Data; report: Report } {
  const BR = readRows();
  const { classical, magnetic, grey } = readGroups();
  const ROTS = rotations();

  const groups = new Map<string, CartesianGroup<boolean>>();
  for (const g of [...magnetic, ...grey]) {
    groups.set(g.sym, new CartesianGroup(g.gens.map(({ n, tr }) => new CartesianOp(SIGMA[n]!, { timeReversal: tr }))));
  }
  const basis = (key: string, rank: number, kind: Kind, intr: string, tp: TimeParity): Basis => {
    const spec = new TensorSpec(RANKS[rank]!, kind, intr as ConstructorParameters<typeof TensorSpec>[2]);
    return groups.get(key)!.tensorForm(new MagneticTensorSpec(spec, tp)).basis().map((r) => Array.from(r));
  };

  // ---------- maps of the components ----------
  const forms: Data['forms'] = [];
  const formIdx = new Map<string, number>();
  function pack(rank: number, B: Basis): number {
    const cs = comps(rank);
    if (!B.length) return -1;
    // the notation of Birss where the form equals a row of his tables
    let map: [string, number][][] | null = null;
    for (const [k, e] of Object.entries(BR)) {
      if (+k[1]! !== rank) continue;
      if (same(rowBasis(e), B)) {
        const r = resolve(e);
        map = cs.map((c) => Object.entries(r[c]!));
        break;
      }
    }
    if (!map) {
      const { rows: R, piv } = rref(B, cs.map((_, i) => i));
      map = cs.map((_, j) => R.map((row, i): [string, number] => [cs[piv[i]!]!, round(row[j]!)]).filter((x) => x[1] !== 0));
    }
    const key = rank + JSON.stringify(map);
    if (!formIdx.has(key)) { formIdx.set(key, forms.length); forms.push({ r: rank, n: B.length, m: map }); }
    return formIdx.get(key)!;
  }

  // ---------- check the tables against symcrys ----------
  const report: Report = { cells: 0, row: 0, rotated: [], bad: [] };
  function cell(key: string, printed: string, rank: number, kind: Kind, tp: TimeParity, label: string): Cell {
    const B = basis(key, rank, kind, 'General', tp);
    report.cells++;
    if (printed === '-') {
      if (B.length) report.bad.push(label);
      return { l: null };
    }
    const br = printed.startsWith('(');
    const l = printed.replace(/[()]/g, '')[0]!;
    const row = l + rank;
    const e = BR[row];
    if (!e) throw new Error(`no row ${row}`);
    if (same(rowBasis(e), B)) { report.row++; return { l, br, rot: false }; }
    report.rotated.push(label);
    const hit = ROTS.find((r) => same(rotate(rowBasis(e), rank, r.M), B));
    if (!hit) throw new Error(`no rotation ${label}`);
    return { l, br, rot: true, f: pack(rank, B), turn: hit.z ?? hit.axes };
  }

  // the crystal classes are the colourless groups among the 90
  const classicalCells = classical.map((g) => [0, 1, 2, 3, 4].map((rank) => KIND.map((kind, k) => cell(
    g.sym, g.letters[(rank % 2 ? 2 : 0) + k]!.replace('_m', '').replace('_n', ''), rank, kind, 'Even', `${g.sym} ${rank} ${kind}`))));
  // columns: i (PE, AE, PO, AO), c (PE, AE, PO, AO)
  const magneticCells = magnetic.map((g) => [0, 1, 2, 3, 4].map((rank) => (['Even', 'Odd'] as const).flatMap((tp, t) => KIND.map((kind, k) => cell(
    g.sym, g.cellsTable7[t * 4 + (rank % 2 ? 2 : 0) + k]!.replace(/_[mn]/, ''), rank, kind, tp, `${g.sym} ${rank} ${kind} ${tp}`)))));

  // ---------- rows for display ----------
  const tableRows: Record<string, Row> = {};
  for (const [k, e] of Object.entries(BR)) {
    const r = resolve(e);
    tableRows[k] = { g: e.groups, o: e.order, x: e.order.map((c) => e.expr[c]!), n: new Set(Object.values(r).flatMap((x) => Object.keys(x))).size };
  }

  // ---------- tensor forms for all 122 groups ----------
  const INTR = [
    ['General'], ['General'], ['General', 'SymmetricFirstPair', 'Antisymmetric'],
    ['General', 'SymmetricFirstPair', 'SymmetricLastPair', 'TotallySymmetric'],
    ['General', 'SymmetricFirstPair', 'SymmetricLastPair', 'TotallySymmetric', 'SymmetricPairs', 'SymmetricPairsExchangeable'],
  ];
  const all = [...magnetic, ...grey];
  const tensor: Data['tensor'] = {};
  for (const g of all) {
    const t: Record<string, number> = (tensor[g.sym] = {});
    for (let rank = 0; rank < 5; rank++) {
      for (const kind of KIND) {
        for (const tp of ['Even', 'Odd'] as const) {
          for (const intr of INTR[rank]!) t[[rank, kind[0], tp[0], intr].join('.')] = pack(rank, basis(g.sym, rank, kind, intr, tp));
        }
      }
    }
  }

  // ---------- intrinsic symmetries that symcrys does not have (yet) ----------
  /** The forms of B that also satisfy the constraints C (rows over the components). */
  function constrain(B: Basis, C: Basis): Basis {
    if (!B.length) return [];
    const M = C.map((c) => B.map((b) => c.reduce((a, v, i) => a + v * b[i]!, 0)));
    const k = B.length;
    const { rows: R, piv } = rref(M.length ? M : [Array<number>(k).fill(0)], [...Array(k).keys()]);
    const free = [...Array(k).keys()].filter((i) => !piv.includes(i));
    return free.map((f) => {
      const coef = Array<number>(k).fill(0);
      coef[f] = 1;
      piv.forEach((p, i) => { coef[p] = -R[i]![f]!; });
      return B[0]!.map((_, j) => coef.reduce((a, c, i) => a + c * B[i]![j]!, 0));
    });
  }
  const c3 = comps(3);
  const unit = (...t: [string, number][]) => {
    const v = Array<number>(27).fill(0);
    for (const [i, x] of t) v[c3.indexOf(i)] = v[c3.indexOf(i)]! + x;
    return v;
  };
  // Hall constant: antisymmetric in the first pair
  const hall = c3.map((c) => unit([c, 1], [c[1]! + c[0]! + c[2]!, 1]));
  // P_ijk (B = μH + PHH): totally symmetric, written as further conditions on the form without intrinsic symmetry
  const total = [
    ...c3.map((c) => unit([c, 1], [c[0]! + c[2]! + c[1]!, -1])),
    unit(['xyz', 1], ['xzy', 1], ['yzx', -1], ['yxz', -1]), unit(['yzx', 1], ['yxz', 1], ['zxy', -1], ['zyx', -1]),
  ];
  for (const g of all) {
    tensor[g.sym]!['3.A.E.Hall'] = pack(3, constrain(basis(g.sym, 3, 'Axial', 'General', 'Even'), hall));
    tensor[g.sym]!['3.A.O.P'] = pack(3, constrain(basis(g.sym, 3, 'Axial', 'General', 'Odd'), total));
  }

  const data: Data = {
    classical: classical.map((g, i) => ({
      sym: g.sym, full: g.full, system: g.system, schoen: g.schoen, shub: g.shub, ops: g.ops, order: g.order, gens: g.gens,
      axes: g.axes, cells: classicalCells[i]!,
    })),
    magnetic: magnetic.map((g, i) => ({
      sym: g.sym, sym7: g.sym7, system: g.system, shub: g.shub, schoen: g.schoen, sub: g.sub, parent: g.parent, A: g.A, B: g.B,
      ops: g.ops, order: g.order, gens: g.gens, axes: g.axes, cells: magneticCells[i]!,
    })),
    grey: grey.map((g) => ({ sym: g.sym, system: g.system, parent: g.parent })),
    rows: tableRows, sigma: SIGMA, forms, tensor,
  };
  return { data, report };
}

export const DATA_FILE = fileURLToPath(new URL('../src/data/data.json', import.meta.url));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { data, report } = buildData();
  writeFileSync(DATA_FILE, `${JSON.stringify(data)}\n`);
  console.log(`fields ${report.cells}: ${report.row} as the table row, ${report.rotated.length} after a rotation, ${report.bad.length} wrong`);
  console.log(`forms ${data.forms.length}`);
}
