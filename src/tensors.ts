// Transport properties: what Birss’ rule (classical subgroup only) would give for the chosen group.

import type { Topic } from './effects.ts';
import type { GreyGroup, MagneticGroup, System } from './types.ts';

import { D } from './data.ts';
import { FX, INTR, TOPICS, groups122, indexSymmetry, quantities } from './effects.ts';
import { formFromIndex } from './forms.ts';
import { SYSTEMS, bracketNote, kindName, sysName } from './groups.ts';
import { hicon } from './icons.ts';
import { representation } from './representation.ts';
import { S, formKey } from './state.ts';
import { gsym, sym, symTex } from './symbols.ts';
import { L, esc, narrow, tex } from './text.ts';
import { term } from './tips.ts';

export function otherWay(g: MagneticGroup | GreyGroup, key: string): string {
  if (!('sub' in g) || !g.sub || !g.subClass) return '';
  const n = (s: string) => formFromIndex(D.tensor[s]?.[key] ?? -1, +key.slice(0, 1)).n;
  const a = n(g.sym), b = n(g.subClass);
  return a === b ? '' : ' ' + L(`Für ${sym(g.sym)} ergäbe die Regel mit der klassischen Untergruppe ${tex(symTex(g.sub))} ${b} statt ${a} unabhängige Komponenten.`, `For ${sym(g.sym)} the rule with the classical subgroup ${tex(symTex(g.sub))} would give ${b} instead of ${a} independent components.`);
}
export function tensorsPage(): string {
  const fx = S.mode === 'effect' ? FX.find((e) => e.id === S.effect) ?? null : null;
  const key = fx ? fx.key : formKey();
  const rank = +key.slice(0, 1);
  const g = groups122().find((x) => x.sym === S.tg) as MagneticGroup | GreyGroup;
  const indexOf = (symbol: string): number => D.tensor[symbol]?.[key] ?? -1;
  const f = indexOf(S.tg);
  const form = formFromIndex(f, rank);
  let side = `<span class="seg"><button data-mode="form" aria-pressed="${S.mode === 'form'}">${hicon('form')}${L('Nach Form', 'By form')}</button><button data-mode="effect" aria-pressed="${S.mode === 'effect'}">${hicon('effect')}${L('Nach Effekt', 'By effect')}</button></span>`;
  if (fx) {
    const list = (Object.keys(TOPICS) as Topic[]).map((t) => `<div class="sys">${hicon(t === 'M' ? 'magnet' : `topic${t}`)}${L(...TOPICS[t])}</div>${FX.filter((e) => e.t === t).map((e) => `<button class="fx" data-fx="${e.id}" aria-current="${e.id === S.effect}">${L(e.de, e.en)}</button>`).join('')}`).join('');
    // On a phone the list is folded, so that the result below it is visible.
    side += narrow() ? `<button class="fxpick" data-fxopen aria-expanded="${S.fxOpen}">${L(fx.de, fx.en)}<span aria-hidden="true">▾</span></button>${S.fxOpen ? list : ''}` : list;
  }
  else {
    const o = (v: string | number, l: string, cur: string | number) => `<option value="${v}" ${String(v) === String(cur) ? 'selected' : ''}>${l}</option>`;
    side += `<div class="formsel">
      <label>${L('Rang', 'Rank')}<select data-f="rank">${[0, 1, 2, 3, 4].map((r) => o(r, String(r), S.form.rank)).join('')}</select></label>
      <div class="fld">${term('inv', L('Unter Inversion', 'Under inversion'))}<select data-f="kind" aria-label="${L('Unter Inversion', 'Under inversion')}">${o('P', 'polar', S.form.kind)}${o('A', 'axial', S.form.kind)}</select></div>
      <div class="fld">${term('time', L('Unter Zeitumkehr', 'Under time reversal'))}<select data-f="tp" aria-label="${L('Unter Zeitumkehr', 'Under time reversal')}">${o('E', L('i-Tensor (gerade)', 'i-tensor (even)'), S.form.tp)}${o('O', L('c-Tensor (ungerade)', 'c-tensor (odd)'), S.form.tp)}</select></div>
      <div class="fld">${term('intr', L('Indexsymmetrie', 'Index symmetry'))}<select data-f="intr" aria-label="${L('Indexsymmetrie', 'Index symmetry')}">${Object.entries(INTR).filter(([, v]) => S.form.rank >= v[2] && S.form.rank <= v[3]).map(([k, v]) => o(k, L(v[0], v[1]), S.form.intr)).join('')}</select></div></div>`;
  }
  const nAllowed = groups122().filter((x) => indexOf(x.sym) >= 0).length;
  const classes: { name: string; note: string; list: (MagneticGroup | GreyGroup)[] }[] = [
    { name: term('colourless', L('Farblos', 'Colourless')), note: L('ohne Zeitumkehr', 'no time reversal'), list: D.magnetic.filter((x) => !x.sub) },
    { name: term('grey', L('Grau', 'Grey')), note: L('Zeitumkehr allein ist Symmetrie', 'time reversal alone is a symmetry'), list: D.grey },
    { name: term('blackwhite', L('Schwarz-weiss', 'Black-and-white')), note: L('Zeitumkehr nur kombiniert', 'time reversal only combined'), list: D.magnetic.filter((x) => x.sub) }
  ];
  const chip = (x: MagneticGroup | GreyGroup) => {
    const i = indexOf(x.sym), state = i < 0 ? 'no' : i === f ? 'same' : 'yes';
    const word = { no: L('verboten', 'forbidden'), same: L('erlaubt, gleiche Form', 'allowed, same form'), yes: L('erlaubt', 'allowed') }[state];
    return `<button data-tg="${esc(x.sym)}" aria-label="${esc(x.sym)}, ${word}" aria-current="${x.sym === S.tg}" class="${state}">${gsym(x)}</button>`;
  };
  const who = `<div class="whogrid"><div class="corner"></div>${classes.map((c) => `<div class="whohead"><b>${c.name}</b> <span>${c.list.filter((x) => indexOf(x.sym) >= 0).length} ${L('von', 'of')} ${c.list.length}</span><small>${c.note}</small></div>`).join('')}${(Object.keys(SYSTEMS) as System[]).map((s) => `<div class="sys">${hicon(s)}${sysName(s)}</div>${classes.map((c) => `<div class="who">${c.list.filter((x) => x.system === s).map(chip).join('')}</div>`).join('')}`).join('')}</div>`;
  let head;
  const facts = (rows: [string, string][]) => `<dl class="fxfacts">${rows.filter(([, v]) => v).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
  if (fx) head = `<div class="fxhead"><h1>${L(fx.de, fx.en)}</h1>
    <div class="chips"><span class="chip">${L('Rang', 'Rank')} ${rank}</span><span class="chip">${term(key.split('.')[1] === 'P' ? 'polar' : 'axial', key.split('.')[1] === 'P' ? 'polar' : 'axial')}</span><span class="chip">${term(key.split('.')[2] === 'E' ? 'i' : 'c', fx.asI ? L('wie i-Tensor behandelt', 'treated as i-tensor') : `${key.split('.')[2] === 'E' ? 'i' : 'c'}-${L('Tensor', 'tensor')}`)}</span></div></div>
    ${facts([[L('Gleichung', 'Equation'), tex(fx.eqn)], [term('intr', L('Indexsymmetrie', 'Index symmetry')), indexSymmetry(fx)], [L('Grössen', 'Quantities'), quantities(fx)], [L('Beispiele', 'Examples'), Array.isArray(fx.ex) ? L(...fx.ex) : fx.ex ?? '']])}
    ${fx.note ? `<p class="note">${L(...fx.note)}</p>` : ''}
    ${fx.aniso ? `<p class="note">${L('Weil α₁² + α₂² + α₃² = 1 gilt, ist die Zahl der Anisotropiekonstanten kleiner als die Zahl der Komponenten.', 'Because α₁² + α₂² + α₃² = 1, there are fewer anisotropy constants than components.')}</p>` : ''}
    ${fx.ferro ? `<p class="note">${L('Gesättigter Ferro- oder Ferrimagnet: Birss nimmt für diese Grösse die Kristallklasse, ohne die Spins zu berücksichtigen (ihre Richtung steht in den α). Dafür also nicht die Gruppe des geordneten Kristalls wählen, sondern die farblose mit dem Symbol der Klasse oder die graue dazu; beide geben dieselbe Form.', 'Saturated ferro- or ferrimagnet: for this quantity Birss uses the crystal class, ignoring the spins (their direction is in the α). So do not choose the group of the ordered crystal but the colourless one with the symbol of the class or the corresponding grey one; both give the same form.')}</p>` : ''}
    ${fx.transport ? `<p class="note">${L('Transportgrösse: Birss nimmt die Eigensymmetrie aus dem Satz von Onsager und lässt für schwarz-weisse Gruppen nur die Operationen ohne Zeitumkehr gelten (klassische Untergruppe). Wo physikalische Überlegungen es zulassen, lässt er auch die räumliche Symmetrie der ganzen Gruppe gelten, wie bei einem i-Tensor; diese Form zeigt die App.', 'Transport property: Birss takes the intrinsic symmetry from Onsager’s theorem and, for black-and-white groups, admits only the operations without time reversal (classical subgroup). Where physical considerations permit, he also admits the spatial symmetry of the whole group, as for an i-tensor; this is the form the app shows.')}${otherWay(g, key)}</p>` : ''}
    ${fx.open ? `<p class="note">${L('P ist in allen drei Indizes symmetrisch, weil der Term aus einer freien Energie folgt. Damit geht die App über das Buch hinaus, das nur einen Teil dieser Beziehungen verwendet; in manchen Gruppen bleiben deshalb weniger unabhängige Komponenten als dort.', 'P is symmetric in all three indices because the term follows from a free energy. This goes beyond the book, which uses only part of these relations; in some groups fewer independent components remain than there.')}</p>` : ''}`;
  else head = `<h1>${L('Allgemeiner Tensor', 'General tensor')}: ${L('Rang', 'rank')} ${rank}, ${kindName(S.form.kind)}, ${S.form.tp === 'E' ? 'i' : 'c'}</h1>${facts([[term('intr', L('Indexsymmetrie', 'Index symmetry')), rank < 2 ? '' : L(INTR[S.form.intr][0], INTR[S.form.intr][1])]])}`;
  return `<div class="split open"><aside class="card side">${side}</aside><section class="sheet">
    <div class="card">${head}</div>
    <div class="card" id="result"><div class="bar">${L('Gruppe', 'Group')} ${sheetTarget(g.sym, key) ? `<button class="goto" data-goto="${esc(g.sym)}" title="${L('Zum Blatt der Gruppe', 'To the page of the group')}"><span class="bigsym">${gsym(g)}</span><span aria-hidden="true">›</span></button>` : `<span class="bigsym">${gsym(g)}</span>`}
      <span class="badge withicon">${hicon(form.n ? 'check' : 'vanish')}${form.n ? L('erlaubt', 'allowed') : L('verboten', 'forbidden')}</span></div>${representation(form, fx ? fx.base : 'T', fx)}</div>
    <div class="card"><h2 class="withicon">${hicon('kinds')}${L(`Welche Gruppen erlauben das? ${nAllowed} von 122`, `Which groups allow it? ${nAllowed} of 122`)}</h2>
      <p class="small muted">${L('Antippen wählt die Gruppe. Gestrichelt: der Tensor verschwindet. Heller Grund: erlaubt. Kräftig ausgefüllt: erlaubt mit derselben Form wie bei der gewählten Gruppe. Doppelter Rand: gewählte Gruppe.', 'Tap to choose the group. Dashed: the tensor vanishes. Light fill: allowed. Strong fill: allowed with the same form as for the chosen group. Double border: chosen group.')}</p>${who}${bracketNote()}</div>
  </section></div>`;
}

/* Where the button at the group symbol leads: the sheet of the magnetic group, at the same tensor. The sheets of the
   crystal classes are another matter (spatial symmetry only), and a grey group has no sheet. */
export interface SheetTarget { group: string; rank: number; k: number }
export function sheetTarget(symbol: string, key: string): SheetTarget | null {
  const [r = '', kind, tp] = key.split('.');
  if (!D.magnetic.some((x) => x.sym === symbol)) return null;
  return { group: symbol, rank: +r, k: (tp === 'O' ? 2 : 0) + (kind === 'A' ? 1 : 0) };
}
