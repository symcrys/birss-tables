// Draws every group sheet, every form in every representation and every page of the tensor area and the help, in the
// language set before. Used by render.en.test.ts and render.de.test.ts: the language is fixed when the modules load.
import { test } from 'node:test';
import assert from 'node:assert/strict';

export async function renderTests(): Promise<void> {
  const { D } = await import('../src/data.ts');
  const { EQ, FX } = await import('../src/effects.ts');
  const { cellForm, formFromIndex } = await import('../src/forms.ts');
  const { greyOf, groupList, sheet } = await import('../src/groups.ts');
  const { helpPage } = await import('../src/help.ts');
  const { representation } = await import('../src/representation.ts');
  const { S, VIEWS, formKey } = await import('../src/state.ts');
  const { sheetTarget, tensorsPage } = await import('../src/tensors.ts');
  const { opWords } = await import('../src/tips.ts');

  /** Nothing that only a mistake writes into the page. */
  const clean = (html: string, where: string) => {
    const bad = /katex-error|\bundefined\b|\bNaN\b|\[object |(?:>|=")null(?:<|")/.exec(html);
    assert.equal(bad, null, `${where}: …${html.slice(Math.max(0, (bad?.index ?? 0) - 80), (bad?.index ?? 0) + 80)}…`);
  };

  test('every sheet of a group, every field', () => {
    for (const magnetic of [false, true]) {
      for (const g of magnetic ? D.magnetic : D.classical) {
        g.cells.forEach((row, rank) => row.forEach((_, k) => {
          if (magnetic) S.msel = { rank, k }; else S.sel = { rank, k };
          S.gen = (rank + k) % g.gens.length || null;
          clean(sheet(g, magnetic), `${g.sym} ${rank}.${k}`);
        }));
      }
    }
    S.gen = null;
  });

  test('crystal classes and magnetic groups stay apart', () => {
    for (const g of D.classical) assert.ok(D.grey.some((x) => x.sym === greyOf(g.sym)), g.sym);
    for (const g of D.grey) assert.equal(sheetTarget(g.sym, '2.P.E.General'), null, g.sym);
    for (const g of D.magnetic) assert.deepEqual(sheetTarget(g.sym, '3.A.O.General'), { group: g.sym, rank: 3, k: 3 });
    assert.deepEqual(sheetTarget('32', '2.P.E.General'), { group: '32', rank: 2, k: 0 });
  });

  test('every form of the fields and of the tensor area in every representation', () => {
    for (const g of D.magnetic) {
      for (const [rank, row] of g.cells.entries()) for (const cell of row) assert.equal(cellForm(cell, rank).rank, rank);
    }
    const seen = new Set<string>();
    for (const [group, forms] of Object.entries(D.tensor)) {
      for (const [key, f] of Object.entries(forms)) {
        if (seen.has(`${f}.${key[0]}`)) continue;
        seen.add(`${f}.${key[0]}`);
        const form = formFromIndex(f, Number(key[0]));
        for (const view of VIEWS) {
          S.view = view; S.hideZero = view !== 'list' || seen.size % 2 === 0;
          clean(representation(form, 'T', null), `${group} ${key} ${view}`);
        }
      }
    }
  });

  test('every effect in every representation, for groups of every kind', () => {
    S.mode = 'effect';
    for (const fx of FX) {
      assert.ok(EQ[fx.id], fx.id);
      for (const group of ['1', "-3'm'", "4/mmm1'", 'm3m']) {
        assert.ok(Object.hasOwn(D.tensor, group), group);
        for (const view of VIEWS) {
          S.effect = fx.id; S.tg = group; S.view = view;
          clean(tensorsPage(), `${fx.id} ${group} ${view}`);
        }
      }
    }
  });

  test('every general tensor of the tensor area', () => {
    S.mode = 'form'; S.view = 'list'; S.tg = '4mm';
    for (const key of Object.keys(D.tensor['4mm'] ?? {})) {
      const [rank, kind, tp, intr] = key.split('.');
      S.form = { rank: Number(rank), kind, tp, intr } as typeof S.form;
      if (intr === 'Hall') continue; // only as effects
      assert.equal(formKey(), key);
      clean(tensorsPage(), key);
    }
  });

  test('the group list, the operations in words and the help', () => {
    S.q = '';
    clean(groupList(D.classical, '4mm'), 'classes');
    clean(groupList(D.magnetic, "-3'm'"), 'magnetic');
    for (const g of [...D.classical, ...D.magnetic]) {
      for (const o of g.ops.split(', ')) assert.notEqual(opWords(o), '', `${g.sym}: operation ${o} in words`);
    }
    clean(helpPage(), 'help');
  });

  test('every tooltip leads to a place that the help has', async () => {
    const { TIPS, tipHtml } = await import('../src/tips.ts');
    const help = helpPage();
    for (const key of [...Object.keys(TIPS), 'op:2_z', 'gen:3:1']) {
      const place = tipHtml(key).match(/data-help="([^"]+)"/)?.[1];
      assert.ok(place && help.includes(`data-sec="${place}"`), `${key}: ${place}`);
    }
  });

  test('symbols in parentheses: a note under every list that shows them, and its place in the help', () => {
    const marked = (html: string) => html.includes('data-help="rotated"');
    S.q = '';
    assert.ok(marked(groupList(D.magnetic, '')));
    assert.ok(!marked(groupList(D.classical, '')));
    S.q = '2mm';
    assert.ok(!marked(groupList(D.classical, '')));
    S.q = "4'mm'";
    assert.ok(!marked(groupList(D.magnetic, '')));
    S.q = '';
    S.mode = 'form'; S.form = { rank: 2, kind: 'P', tp: 'E', intr: 'General' };
    assert.ok(marked(tensorsPage()));
    // also on the sheets on which only the classical subgroup, A or B has parentheses
    const onSheet = D.magnetic.filter((g) => marked(sheet(g, true))).map((g) => g.sym).sort();
    assert.deepEqual(onSheet, D.magnetic.filter((g) => [g.sym7, g.sub, g.A, g.B].some((s) => s?.startsWith('('))).map((g) => g.sym).sort());
    assert.equal(onSheet.length, 11);
    assert.ok(helpPage().includes('data-sec="rotated"'));
  });

  test('search: Hermann-Mauguin, Schoenflies, Shubnikov, underscore for time reversal, m-3', () => {
    for (const [q, sym] of [['4mm', '4mm'], ['D4h', '4/mmm'], ['4_mm_', "4'mm'"], ['m-3', 'm3']] as const) {
      S.q = q;
      assert.ok(groupList(D.magnetic, '').includes(`data-group="${sym.replace(/'/g, '&#39;')}"`), `${q} finds ${sym}`);
    }
    S.q = '';
  });
}
