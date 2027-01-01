// Group list and group sheets.

import type { Cell, Group3D, MagneticGroup, System } from './types.ts';

import { D } from './data.ts';
import { cellForm } from './forms.ts';
import { hicon } from './icons.ts';
import { representation } from './representation.ts';
import { S } from './state.ts';
import { gsym, opsTex, schoen, shubTex, sym, symTex, turned } from './symbols.ts';
import { L, LANG, esc, tex } from './text.ts';
import { genWords, term } from './tips.ts';

export const SYSTEMS: Record<System, string> = { Triclinic: 'Triklin', Monoclinic: 'Monoklin', Orthorhombic: 'Orthorhombisch', Tetragonal: 'Tetragonal', Trigonal: 'Trigonal', Hexagonal: 'Hexagonal', Cubic: 'Kubisch' };
export const sysName = (s: System): string => (LANG === 'de' ? SYSTEMS[s] : s);
export const kindName = (k: number | 'P' | 'A'): string => (k === 0 || k === 'P' ? L('polar', 'polar') : L('axial', 'axial'));
export const axesTex = (a: string): string => (a === 'any' ? L('beliebig', 'any') : tex(a.replace(/(-?\d'?)\/\/([xyz])/g, (_, n, x) => `${symTex(n)}\\parallel ${x}`)));

const moreRotated = (): string => `<button class="more" data-help="rotated">${L('Mehr in der Hilfe', 'More in the help')}</button>`;
/** Under a list of groups in which symbols in parentheses occur. */
export const bracketNote = (): string => `<p class="small muted brackets">${L('Klammern: Die Gruppe ist gedreht gegenüber der üblichen Aufstellung ihrer Kristallklasse beschrieben.', 'Parentheses: the group is described turned against the usual setting of its crystal class.')} ${moreRotated()}</p>`;

export function groupList(list: readonly Group3D[], current: string): string {
  // Spaces, typographic primes, the parentheses of turned groups and m-3 (the spelling of International Tables)
  // do not matter.
  const norm = (s: string) => String(s || '').replace(/<\/?sub>/g, '').toLowerCase().replace(/\s+/g, '').replace(/\u0332|[_’‘′´`]/g, "'").replace(/m('?)-3/g, 'm$13').replace(/[()]/g, '');
  const q = norm(S.q);
  const hit = (g: Group3D) => !q || [g.sym, g.schoen, g.shub].some((s) => norm(s).includes(q));
  let html = '';
  for (const system of Object.keys(SYSTEMS) as System[]) {
    const gs = list.filter((g) => g.system === system && hit(g));
    if (!gs.length) continue;
    const grid = (l: Group3D[]) => `<div class="glist">${l.map((g) => `<button class="g" data-group="${esc(g.sym)}" aria-label="${esc(g.sym)}" aria-current="${g.sym === current}">${gsym(g)}</button>`).join('')}</div>`;
    html += `<div class="sysblock"><div class="sys">${hicon(system)}${sysName(system)}</div>`;
    // magnetic groups separated by kind within each system
    const kinds: [string, Group3D[]][] = [[L('farblos', 'colourless'), gs.filter((g) => !(g as MagneticGroup).sub)], [L('schwarz-weiss', 'black-and-white'), gs.filter((g) => (g as MagneticGroup).sub)]];
    html += list === D.magnetic
      ? kinds.filter(([, l]) => l.length).map(([kind, l]) => `<div class="gkind">${kind}</div>${grid(l)}`).join('')
      : grid(gs);
    html += '</div>';
  }
  const greys = q && list === D.magnetic ? D.grey.filter((g) => norm(g.sym).includes(q) && q.includes("1'")) : [];
  if (greys.length) html += `<p class="note">${L(`${greys.map((g) => sym(g.sym)).join(', ')}: grau. Graue Gruppen haben hier kein eigenes Blatt; ihre Tensoren zeigt der Tensorbereich.`, `${greys.map((g) => sym(g.sym)).join(', ')}: grey. Grey groups have no page of their own here; the tensor area shows their tensors.`)}</p>`;
  if (list.some((g) => turned(g) && hit(g))) html += bracketNote();
  return html || `<p class="muted small">${L('Nichts gefunden. Zeitumkehr wird als \' geschrieben, zum Beispiel 4\'mm\'.', 'Nothing found. Time reversal is written as \', for example 4\'mm\'.')}</p>`;
}

export function overview(g: Group3D, magnetic: boolean): string {
  const sel = magnetic ? S.msel : S.sel;
  const heads = magnetic
    ? ['i', 'c'].flatMap((t) => ['polar', 'axial'].map((k) => `${term(t, L(`${t}-Tensor`, `${t}-tensor`))}, ${term(k, k)}`))
    : ['polar', 'axial'].map((k) => term(k, k));
  return `<div class="scroll"><table class="overview"><tr><th>${L('Rang', 'Rank')}</th>${heads.map((h) => `<th>${h}</th>`).join('')}</tr>${g.cells.map((row, rank) =>
    `<tr><th>${rank}</th>${row.map((cell, k) => {
      const n = cellForm(cell, rank).n;
      return `<td><button data-cell="${rank},${k}" class="${n ? '' : 'zero'}" aria-pressed="${sel.rank === rank && sel.k === k}">
        <span class="letter">${n ? tex(cell.br ? `(${cell.l}_{${rank}})` : `${cell.l}_{${rank}}`) : '—'}</span>
        <span class="count">${n ? L(`${n} unabh.`, `${n} indep.`) : L('verschwindet', 'vanishes')}${cell.rot ? L(' · gedreht', ' · rotated') : ''}</span></button></td>`;
    }).join('')}</tr>`).join('')}</table></div>${g.cells.some((row) => row.some((c) => c.rot)) ? `<p class="small muted">${L('Was heisst', 'What does')} ${term('rot', L('gedreht', 'rotated'))}${L('?', ' mean?')}</p>` : ''}`;
}

export function chain(group: Group3D, magnetic: boolean): string {
  // the fields of a magnetic group are only read for magnetic groups
  const g = group as MagneticGroup;
  const sel = magnetic ? S.msel : S.sel;
  const cell = g.cells[sel.rank]?.[sel.k] as Cell;
  const arrow = '<span class="sep">→</span>';
  const parts = [`${L('Gruppe', 'Group')} ${gsym(g)}`];
  const axial = magnetic ? sel.k % 2 === 1 : sel.k === 1;
  if (!magnetic) parts.push(`${axial ? 'axial' : 'polar'}, ${L('Rang', 'rank')} ${sel.rank}`);
  else if (sel.k < 2) parts.push(g.sub ? `${L('i-Tensor: wie die klassische Gruppe', 'i-tensor: as the classical group')} ${tex(symTex(g.parent))}` : `${L('farblose Gruppe: i und c gleich', 'colourless group: i and c alike')}`);
  else if (!g.sub) parts.push(L('farblose Gruppe: c wie i', 'colourless group: c as i'));
  else {
    const useA = (sel.k === 2) === (sel.rank % 2 === 1);
    const src = (useA ? g.A : g.B) ?? '';
    const even = sel.rank % 2 === 0;
    const colAxial = even ? true : false;
    parts.push(`${L('c-Tensor: zugehörige klassische Gruppe', 'c-tensor: associated classical group')} ${useA ? 'A' : 'B'} = ${tex(symTex(src))}${src.startsWith('(') ? L(' (gedrehte Achsen)', ' (rotated axes)') : ''}`);
    parts.push(colAxial ? L('deren axiale Formklasse (gerader Rang)', 'its axial form class (even rank)') : L('deren polare Formklasse (ungerader Rang)', 'its polar form class (odd rank)'));
  }
  if (cell.l) parts.push(`${term('form', L('Formklasse', 'form class'))} ${tex(cell.br ? `(${cell.l})` : cell.l)}`, `${L('Komponenten', 'components')} ${tex(`${cell.l}_{${sel.rank}}`)}`);
  else parts.push(L('der Tensor verschwindet', 'the tensor vanishes'));
  if (cell.turn != null) parts.push(`${L('Achsen der Formklasse', 'axes of the form class')}: ${turnText(cell.turn)}`);
  return `<div class="chain">${parts.join(arrow)}</div>`;
}
// Where the axes x′, y′, z′ of a form class lie in the axes of the group: rotation about z or the three images.
export const turnText = (t: number | string[]): string => {
  if (typeof t === 'number') return L(`${tex(`${t}^\\circ`)} um ${tex('z')} gedreht`, `turned ${tex(`${t}^\\circ`)} about ${tex('z')}`);
  const dir = (d: string) => d.replace('[1 1 0]', '[110]').replace('[-1 1 0]', '[\\bar{1}10]');
  return tex(`(x',y',z')\\parallel(${t.map(dir).join(',\\,')})`);
};

/** The magnetic group of a non-magnetic crystal of a class: with it a crystal class opens in the tensor area. */
export const greyOf = (cls: string): string => `${cls}1'`;

export function sheet(group: Group3D, magnetic: boolean): string {
  const g = group as MagneticGroup;
  const sel = magnetic ? S.msel : S.sel;
  const cell = g.cells[sel.rank]?.[sel.k] as Cell;
  const form = cellForm(cell, sel.rank);
  const ops = opsTex(g.ops).map((o, i) => `<span class="chip" tabindex="0" role="button" data-tip="op:${esc(g.ops.split(', ')[i])}">${tex(o)}</span>`).join('');
  const gens = g.gens.map((x, i) => `<button class="chip" data-gen="${i}" data-tip="gen:${x.n}:${x.tr ? 1 : 0}" aria-pressed="${S.gen === i}">${tex(x.tr ? `\\underline{\\sigma}^{(${x.n})}` : `\\sigma^{(${x.n})}`)}</button>`).join('');
  const gen = S.gen === null ? undefined : g.gens[S.gen];
  const mat = gen ? tex(`${gen.tr ? '\\underline{\\sigma}' : '\\sigma'}^{(${gen.n})}=\\begin{pmatrix}${(D.sigma[gen.n] ?? []).map((r) => r.map(mnum).join('&')).join('\\\\')}\\end{pmatrix}`, true) : '';
  const kindIdx = magnetic ? sel.k % 2 : sel.k;
  const parity = sel.rank % 2 ? L('ungerade', 'odd') : L('gerade', 'even');
  const kind = kindName(kindIdx);
  const title = `${magnetic ? `${sel.k < 2 ? 'i' : 'c'}-${L('Tensor', 'tensor')}, ${kind}` : kind[0].toUpperCase() + kind.slice(1)}, ${parity} (${L('Rang', 'rank')} ${sel.rank})`;
  let notes = '';
  if (cell.rot && cell.br) notes += `<p class="note">${L('Die Formklasse nennt die Komponenten in ihren eigenen, gedrehten Achsen. Gezeigt sind sie umgerechnet auf die Achsen der Gruppe.', 'The form class names the components in its own, rotated axes. They are shown converted to the axes of the group.')}</p>`;
  if (cell.rot && !cell.br) notes += `<p class="note">${L('Im Buch steht hier die Formklasse ohne Klammern (Druckfehler). Richtig ist die gedrehte Form, die hier gezeigt wird.', 'The book prints this form class without parentheses (misprint). The rotated form shown here is the correct one.')}</p>`;
  if (turned(g)) notes = `<p class="note brackets">${L(`Die Klammer um das Symbol heisst: Die Gruppe ist gedreht zur üblichen Aufstellung ihrer Kristallklasse ${tex(symTex(g.parent))} beschrieben. Es gelten die Bezugsachsen oben.`, `Parentheses around the symbol: the group is described turned against the usual setting of its crystal class ${tex(symTex(g.parent))}. The reference axes above apply.`)} ${moreRotated()}</p>` + notes;
  else if (magnetic && [g.sub, g.A, g.B].some((s) => s?.startsWith('('))) notes += `<p class="note brackets">${L('Klammern um eine klassische Gruppe heissen: Sie ist gedreht gegenüber ihrer üblichen Aufstellung beschrieben.', 'Parentheses around a classical group: it is described turned against its usual setting.')} ${moreRotated()}</p>`;
  return `<button class="icon back" data-back>← ${L('Gruppen', 'Groups')}</button>
  <div class="card head"><h1 class="bigsym" tabindex="-1" aria-label="${L('Gruppe', 'Group')} ${esc(g.sym)}">${gsym(g)}</h1>
    <dl class="facts">
      <div><dt>${L('Kristallsystem', 'Crystal system')}</dt><dd class="withicon">${hicon(g.system)}${sysName(g.system)}</dd></div>
      <div><dt>${term('schoenflies', 'Schoenflies')}</dt><dd>${schoen(g.schoen)}${magnetic && g.sub ? ` <span class="muted small">(${L('zu', 'of')} ${tex(symTex(g.parent))})</span>` : ''}</dd></div>
      <div><dt>${term('shubnikov', 'Shubnikov')}</dt><dd>${shubTex(g.shub)}</dd></div>
      <div><dt>${L('Ordnung', 'Order')}</dt><dd>${g.order}</dd></div>
      <div><dt>${term('axes', L('Bezugsachsen', 'Reference axes'))}</dt><dd>${axesTex(g.axes)}</dd></div>
      ${magnetic ? `<div><dt>${term('kind', L('Art', 'Kind'))}</dt><dd>${g.sub ? L('schwarz-weiss', 'black-and-white') : L('farblos', 'colourless')}</dd></div>` : ''}
      ${magnetic && g.sub ? `<div><dt>${term('sub', L('Klassische Untergruppe', 'Classical subgroup'))}</dt><dd>${sym(g.sub ?? '')}</dd></div><div><dt>${term('ab', L('Zugehörige klassische Gruppen A, B', 'Associated classical groups A, B'))}</dt><dd>${tex(symTex(g.A ?? ''))}, ${tex(symTex(g.B ?? ''))}</dd></div>` : ''}
    </dl></div>
  <div class="card cols">
    <div><h2 class="withicon">${hicon('ops')}${L('Symmetrieoperationen', 'Symmetry operations')}</h2><div class="chips">${ops}</div></div>
    <div><h2 class="withicon">${hicon('voigt')}${L('Erzeugende Matrizen', 'Generating matrices')}</h2><div class="chips">${gens}</div>${mat}${gen ? `<p class="small muted">${genWords(gen)}</p>` : ''}</div>
  </div>
  <div class="card"><h2 class="withicon">${hicon('tensor')}${L('Tensoren dieser Gruppe: antippen für die Komponenten', 'Tensors of this group: tap for the components')}</h2>${overview(g, magnetic)}</div>
  <div class="card"><div class="cardhead"><h2 class="tensorhead">${title}</h2><button class="goto" data-totensor>${hicon('tensor')}${L('Im Tensorbereich öffnen', 'Open in tensors')}${magnetic ? '' : `: ${sym(greyOf(g.sym))}`}<span aria-hidden="true">›</span></button></div>${chain(g, magnetic)}${representation(form, '', null)}${notes}</div>`;
}
export const GENS: [string, string, string][] = [
  ['[1]', 'Identität', 'identity'],
  ['[\\bar 1]', 'Inversion', 'inversion'],
  ['[2_y]', 'zweizählige Drehung um y', '2-fold rotation about y'],
  ['[2_z]', 'zweizählige Drehung um z', '2-fold rotation about z'],
  ['[\\bar 2_y]', 'Spiegelung senkrecht zu y', 'reflection perpendicular to y'],
  ['[\\bar 2_z]', 'Spiegelung senkrecht zu z', 'reflection perpendicular to z'],
  ['[3_z]', 'dreizählige Drehung um z', '3-fold rotation about z'],
  ['[4_z]', 'vierzählige Drehung um z', '4-fold rotation about z'],
  ['[\\bar 4_z]', 'vierzählige Drehinversion um z', '4-fold roto-inversion about z'],
  ['', 'dreizählige Drehung um die Raumdiagonale', '3-fold rotation about the body diagonal'],
];
export const mnum = (v: number): string => (Math.abs(Math.abs(v) - 0.5) < 1e-6 ? (v < 0 ? '-' : '') + '\\tfrac12' : Math.abs(Math.abs(v) - 0.8660254) < 1e-5 ? (v < 0 ? '-' : '') + '\\tfrac{\\sqrt3}{2}' : String(v));

export function groupsPage(magnetic: boolean): string {
  const list: Group3D[] = magnetic ? D.magnetic : D.classical;
  const cur = magnetic ? S.mag : S.cls;
  const g = list.find((x) => x.sym === cur) as Group3D;
  return `<div class="split ${S.open ? 'open' : ''}"><aside class="card side list">
    <input id="q" type="search" placeholder="${L('Suchen: 4mm, D4h, m.4:m', 'Search: 4mm, D4h, m.4:m')}" value="${esc(S.q)}" aria-label="${L('Gruppe suchen', 'Search group')}">
    <div id="glist">${groupList(list, cur)}</div></aside><section class="sheet">${sheet(g, magnetic)}</section></div>`;
}
