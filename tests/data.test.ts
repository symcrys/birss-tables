// The generated data: up to date, and in agreement with the transcribed tables.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { DATA_FILE, buildData, closure, close } from '../tools/build-data.ts';

const { data, report } = buildData();

test('src/data/data.json is what tools/build-data.ts writes from tables/ (npm run data)', () => {
  assert.deepEqual(JSON.parse(readFileSync(DATA_FILE, 'utf8')), JSON.parse(JSON.stringify(data)));
});

test('every field of the tables agrees with the forms of symcrys, directly or after a rotation', () => {
  assert.deepEqual(report.bad, []);
  assert.equal(report.row, 1610);
  assert.equal(report.rotated.length, 35);
  assert.equal(report.cells, 2120);
});

test('the groups: 32 crystal classes, 32 colourless, 58 black-and-white and 32 grey', () => {
  assert.equal(data.classical.length, 32);
  assert.equal(data.magnetic.filter((g) => !g.sub).length, 32);
  assert.equal(data.magnetic.filter((g) => g.sub).length, 58);
  assert.equal(data.grey.length, 32);
});

test('the classical subgroup has the name, and with it the orientation, that its operations give', () => {
  const same = (a: ReturnType<typeof closure>, b: ReturnType<typeof closure>) =>
    a.length === b.length && a.every((x) => b.some((y) => close(x.M, y.M)));
  for (const g of data.magnetic.filter((m) => m.sub)) {
    const sub = closure(g.gens).filter((o) => !o.tr);
    const named = data.classical.find((c) => c.sym === g.subClass);
    assert.ok(named, `${g.sym}: ${g.subClass}`);
    assert.equal(sub.length, named.order, g.sym);
    // Parentheses mark a group that is turned against its crystal class.
    assert.equal(same(sub, closure(named.gens)), !g.sub!.startsWith('('), `${g.sym}: ${g.sub}`);
  }
  assert.deepEqual(data.magnetic.filter((g) => g.sub?.startsWith('(')).map((g) => [g.sym, g.sub]), [["6'/mm'm", '(-62m)']]);
});

test('the three groups in parentheses are turned against their crystal class as the help says', () => {
  const about = (deg: number) => { const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180); return [[c, -s, 0], [s, c, 0], [0, 0, 1]]; };
  // Old axes to new ones: mm2 gets its twofold axis along x, the other two are turned about z.
  const turns: Record<string, number[][]> = { "2'm'm": [[0, 0, 1], [0, 1, 0], [-1, 0, 0]], "-4'm2'": about(45), "-6'2m'": about(30) };
  const classes: Record<string, string> = { "2'm'm": 'mm2', "-4'm2'": '-42m', "-6'2m'": '-6m2' };
  const times = (a: number[][], b: number[][]) => a.map((r) => [0, 1, 2].map((j) => r.reduce((t, v, k) => t + v * b[k]![j]!, 0)));
  const transposed = (a: number[][]) => [0, 1, 2].map((i) => a.map((r) => r[i]!));
  const same = (a: number[][][], b: number[][][]) => a.length === b.length && a.every((x) => b.some((y) => close(x, y)));
  const brackets = data.magnetic.filter((g) => g.sym7?.startsWith('('));
  assert.deepEqual(brackets.map((g) => g.sym).sort(), Object.keys(turns).sort());
  for (const g of brackets) {
    const Q = turns[g.sym]!;
    const own = closure(g.gens).map((o) => o.M);
    const usual = closure(data.classical.find((c) => c.sym === classes[g.sym])!.gens).map((o) => o.M);
    assert.equal(g.parent, classes[g.sym]);
    assert.ok(!same(own, usual), `${g.sym}: turned`);
    assert.ok(same(own, usual.map((M) => times(times(Q, M), transposed(Q)))), `${g.sym}: by this rotation`);
  }
});
