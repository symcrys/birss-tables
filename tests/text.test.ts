// Group symbols: as formulas, and as text when copied.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import katex from 'katex';

import { mathText, plainTex } from '../src/copy.ts';
import type { MathNode } from '../src/copy.ts';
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

/** The MathML that KaTeX writes, as a tree. */
function mathml(tex: string): MathNode {
  const xml = katex.renderToString(tex, { output: 'mathml', displayMode: true });
  const root = { localName: 'root', textContent: '', children: [] as MathNode[] };
  const open: (typeof root)[] = [root];
  for (const [, close, tag, self, text] of xml.matchAll(/<(\/?)([a-z]+)[^>]*?(\/?)>|([^<]+)/g)) {
    const top = open.at(-1)!;
    if (text !== undefined) for (const node of open) node.textContent += text;
    else if (close) open.pop();
    else {
      const node = { localName: tag!, textContent: '', children: [] as MathNode[] };
      top.children.push(node);
      if (!self) open.push(node);
    }
  }
  return root;
}

test('copied formulas keep the reading order', () => {
  assert.equal(mathText(mathml('C_{xyxy}=\\tfrac12 C_{xxxx}-\\tfrac12 C_{xxyy}')), 'C_xyxy=1/2C_xxxx−1/2C_xxyy');
  assert.equal(mathText(mathml('\\begin{aligned}P_x &= 2d_{xxz}T_{zx}\\\\P_y &= 0\\end{aligned}')), 'P_x =2d_xxzT_zx\nP_y =0');
  assert.equal(mathText(mathml('\\begin{pmatrix}-\\tfrac12&\\tfrac{\\sqrt3}{2}\\\\0&1\\end{pmatrix}')), '(−1/2 √3/2\n0 1)');
  assert.equal(mathText(mathml("x' = 120^\\circ")), 'x′=120°');
  assert.equal(mathText(mathml('\\bar{3}\\,\\underline{m}')), "-3 m'");
});
