// The generated data: up to date, and in agreement with the transcribed tables.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { DATA_FILE, buildData } from '../tools/build-data.ts';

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
