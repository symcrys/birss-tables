// The address: what it names is read back, and what it does not name validly changes nothing.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { D } from '../src/data.ts';
import { FX, INTR } from '../src/effects.ts';
import type { Intr } from '../src/effects.ts';
import { S, address, formKey, formOfKey, fromAddress } from '../src/state.ts';
import type { State } from '../src/state.ts';

const fresh = (): State => structuredClone(S);
const read = (hash: string): State => {
  const s = fresh();
  fromAddress(hash, s);
  return s;
};

test('the address of every group sheet and of every tensor is read back', () => {
  for (const [tab, list, columns] of [['classes', D.classical, 2], ['magnetic', D.magnetic, 4]] as const) {
    for (const g of list) {
      for (let rank = 0; rank <= 4; rank++) {
        for (let k = 0; k < columns; k++) {
          const s = fresh();
          s.tab = tab; s.open = true;
          if (tab === 'classes') { s.cls = g.sym; s.sel = { rank, k }; } else { s.mag = g.sym; s.msel = { rank, k }; }
          assert.deepEqual(read(address(s)), s, address(s));
        }
      }
    }
  }
  for (const group of Object.keys(D.tensor)) {
    for (const fx of FX) {
      const s = fresh();
      s.tab = 'tensors'; s.tg = group; s.mode = 'effect'; s.effect = fx.id;
      assert.deepEqual(read(address(s)), s, address(s));
    }
  }
});

test('every general tensor that the tensor area offers has a form for every group', () => {
  let offered = 0;
  for (let rank = 0; rank <= 4; rank++) {
    for (const kind of ['P', 'A'] as const) {
      for (const tp of ['E', 'O'] as const) {
        for (const intr of Object.keys(INTR) as Intr[]) {
          const key = formKey({ rank, kind, tp, intr });
          const [, , from, to] = INTR[intr];
          if (rank < from || rank > to) { assert.equal(formOfKey(key), null, key); continue; }
          assert.deepEqual(formOfKey(key), { rank, kind, tp, intr });
          offered++;
          for (const [group, forms] of Object.entries(D.tensor)) assert.equal(typeof forms[key], 'number', `${group} ${key}`);
          const s = fresh();
          s.tab = 'tensors'; s.mode = 'form'; s.form = { rank, kind, tp, intr };
          assert.deepEqual(read(address(s)), s, key);
        }
      }
    }
  }
  assert.ok(offered > 20);
  for (const fx of FX) for (const [group, forms] of Object.entries(D.tensor)) assert.equal(typeof forms[fx.key], 'number', `${group} ${fx.id}`);
});

test('an address that names nothing valid changes nothing but the area', () => {
  for (const hash of ['', '#', '#nowhere/4mm', '#classes/__proto__/2.0', '#classes/constructor/2.0', '#classes/%E0%A4%A']) {
    assert.deepEqual(read(hash), { ...fresh(), tab: 'classes' }, hash);
  }
  assert.deepEqual(read('#magnetic/4mm%20/1.1/open'), { ...fresh(), tab: 'magnetic' });
  for (const what of ['__proto__', 'constructor', 'toString', '3.A.E.Hall', '3.A.O.P', '9.P.E.General', '1.P.E.SymmetricPairs', '2.P.E', '']) {
    for (const mode of ['form', 'effect']) {
      assert.deepEqual(read(`#tensors/__proto__/${mode}/${what}`), { ...fresh(), tab: 'tensors' }, `${mode} ${what}`);
    }
  }
  // a field outside the table keeps the field
  for (const cell of ['5.0', '2.2', '-1.0', '2', 'a.b']) assert.deepEqual(read(`#classes/m3m/${cell}`).sel, fresh().sel, cell);
});
