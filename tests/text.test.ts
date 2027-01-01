// Group symbols: as formulas, and as text when copied.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { plainTex } from '../src/copy.ts';
import { D } from '../src/data.ts';
import { symTex, turned } from '../src/symbols.ts';
import { esc } from '../src/text.ts';

test('time reversal is shown underlined and copied as a prime', () => {
  assert.equal(symTex("-3'm'"), "\\underline{\\bar{3}}\\underline{m}");
  for (const g of [...D.magnetic, ...D.grey]) {
    assert.equal(plainTex(symTex(g.sym)), g.sym);
    if (turned(g)) assert.equal(plainTex(symTex(`(${g.sym})`)), `(${g.sym})`);
  }
});

test('text is escaped', () => {
  assert.equal(esc(`<a b="c">&'</a>`), '&lt;a b=&quot;c&quot;&gt;&amp;&#39;&lt;/a&gt;');
});
