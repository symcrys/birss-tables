// The help: what the app shows, how to read the tables and what is behind them.
// Where in the book a subject is treated: [German, English, chapter, section].

import type { Effect, EffectId, Quantity } from './effects.ts';
import { D } from './data.ts';
import { viewDots } from './dots.ts';
import { FX, QTY, USES, indexSymmetry } from './effects.ts';
import { formFromIndex } from './forms.ts';
import { GENS, mnum } from './groups.ts';
import { hicon } from './icons.ts';
import { viewEquation } from './representation.ts';
import { sym } from './symbols.ts';
import { L, tex } from './text.ts';

export const WHERE: [string, string, number, string][] = [
  ['Kristallklassen: Symmetrieoperationen und Tensorformen', 'Crystal classes: symmetry operations and tensor forms', 2, '1, 3–5'],
  ['Neumannsches Prinzip, erzeugende Matrizen', 'Neumann’s principle, generating matrices', 2, '2–3'],
  ['Durchgerechnetes Beispiel: Rang 4 in 6/mmm', 'Worked example: rank 4 in 6/mmm', 2, '4'],
  ['Nulltensoren', 'Null tensors', 2, '7'],
  ['Zeitumkehr', 'Time reversal', 3, '1'],
  ['Magnetische Gruppen', 'Magnetic groups', 3, '2–3'],
  ['Verbotene Effekte', 'Forbidden effects', 3, '5'],
  ['Polare und axiale Tensoren', 'Polar and axial tensors', 1, '4'],
  ['Dielektrizität, Permeabilität, optische Aktivität', 'Permittivity, permeability, optical activity', 1, '4–5'],
  ['Eigensymmetrie, Wärmeleitung', 'Intrinsic symmetry, thermal conduction', 2, '6'],
  ['Widerstand, Hall-Effekt, feldabhängige Permeabilität', 'Resistivity, Hall effect, field-dependent permeability', 3, '3.2'],
  ['i- und c-Tensoren', 'i- and c-tensors', 3, '4'],
  ['Pyroelektrizität', 'Pyroelectricity', 4, '1'],
  ['Pyromagnetismus', 'Pyromagnetism', 4, '2'],
  ['Magnetoelektrischer Effekt', 'Magnetoelectric effect', 4, '3'],
  ['Piezomagnetismus', 'Piezomagnetism', 4, '4'],
  ['Transportgrössen in magnetisch geordneten Kristallen', 'Transport properties in magnetically ordered crystals', 5, '1'],
  ['Magnetische Anisotropie', 'Magnetic anisotropy', 5, '2'],
  ['Magnetostriktion, elastische Steifigkeit', 'Magnetostriction, elastic stiffness', 5, '3'],
  ['Magnetowiderstand und Hall-Effekt in Ferromagneten', 'Magnetoresistance and Hall effect in ferromagnets', 5, '4']
];
export const WHERE_HEAD = (): string[] => [L('Thema', 'Topic'), L('Kapitel', 'Chapter'), L('Abschnitt', 'Section')];

const findEffect = (id: EffectId): Effect => FX.find((f) => f.id === id) as Effect;

export function helpPage(): string {
  const tab = (head: string[], rows: string[][]) => `<div class="scroll"><table class="matrix text"><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`;
  const p = (de: string, en: string) => `<p>${L(de, en)}</p>`;
  const box = (title: string, body: string, lead = '') => `<div class="box">${lead ? `<div class="lead">${lead}</div>` : ''}<h4>${title}</h4>${body}</div>`;
  const boxes = (list: string[], cls = '') => `<div class="boxes ${cls}">${list.join('')}</div>`;
  const example = (de: string, en: string) => `<div class="example"><span class="label">${L('Beispiel', 'Example')}</span>${L(de, en)}</div>`;
  const note = (de: string, en: string) => `<p class="note">${L(de, en)}</p>`;

  const feature = (tab: string, icon: string, title: string, text: string) => `<button class="feature" data-tab="${tab}"><b>${hicon(icon)}${title}</b><span>${text}</span></button>`;
  const ueberblick =
    p('<b>Birss Tables</b> zeigt, <b>welche Komponenten eines Materialtensors die Symmetrie eines Kristalls erlaubt</b>. Grundlage ist das Buch von R. R. Birss, <i>Symmetry and Magnetism</i>: Achsen und Bezeichnungen folgen ihm. Die App ist auch ohne Kenntnis des Buchs verständlich.',
      '<b>Birss Tables</b> shows <b>which components of a material tensor the symmetry of a crystal allows</b>. It is based on R. R. Birss’s book <i>Symmetry and Magnetism</i>: axes and notation follow it. The app can be understood without knowing the book.')
    + p('Behandelt sind die 32 kristallographischen und alle 122 magnetischen Punktgruppen (32 farblose, 32 graue, 58 schwarz-weisse), mit Tensoren vom Rang 0 bis 4.',
      'It covers the 32 crystallographic and all 122 magnetic point groups (32 colourless, 32 grey, 58 black-and-white), with tensors of rank 0 to 4.')
    + `<div class="features">${
      feature('classes', 'crystal', L('Kristallklassen', 'Crystal classes'), L('Zu jeder der 32 Gruppen: Symmetrieoperationen, erzeugende Matrizen und die Komponenten, wie man sie in den Tabellen abliest, mit dem Weg dorthin.', 'For each of the 32 groups: symmetry operations, generating matrices and the components as read from the tables, with the way to them.'))
    }${
      feature('magnetic', 'magnet', L('Magnetische Gruppen', 'Magnetic groups'), L('Dasselbe für die 90 farblosen und schwarz-weissen Gruppen, getrennt nach i- und c-Tensoren, mit den zugehörigen klassischen Gruppen.', 'The same for the 90 colourless and black-and-white groups, separately for i- and c-tensors, with the associated classical groups.'))
    }${
      feature('tensors', 'tensor', L('Tensoren', 'Tensors'), L(`Vom Tensor zur Gruppe: nach Form (Rang, polar oder axial, i oder c, Indexsymmetrie) oder nach einem von ${FX.length} Effekten. Darstellung als Komponenten, Matrix, Punktdiagramm oder, bei Effekten, als Gleichung. Dazu alle Gruppen, die den Tensor erlauben.`, `From the tensor to the group: by form (rank, polar or axial, i or c, index symmetry) or by one of ${FX.length} effects. Shown as components, matrix, dot diagram or, for effects, as equations. Plus all groups that allow the tensor.`))
    }</div>`;

  const li = (de: string, en: string) => `<li>${L(de, en)}</li>`;
  const list = (...items: string[]) => `<ul>${items.join('')}</ul>`;
  const bedienen =
    p('Oben wählt man den Bereich. Rechts stehen die Schalter für Hell/Dunkel, die Sprache und diese Hilfe (?), in schmalen Fenstern unter «☰ Menü». Die Adresszeile hält Bereich, Gruppe und Tensor fest; man kann sie als Lesezeichen speichern.',
      'The area is chosen at the top. On the right are the switches for light/dark and language and this help (?), in narrow windows under “☰ Menu”. The address bar records area, group and tensor, so they can be bookmarked.')
    + p('Die App rechnet mit <b>symcrys</b>, einer Programmbibliothek für kristallographische Symmetrie. Auf ihr bauen auch andere Werkzeuge und Lern-Apps auf; das Zeichen oben rechts führt zu ihrem gemeinsamen Portal, <a href="https://symcrys.org/?lang=de" target="_blank" rel="noopener">symcrys.org</a>.',
      'The app computes with <b>symcrys</b>, a software library for crystallographic symmetry. Other tools and learning apps are built on it too; the mark at the top right leads to their shared portal, <a href="https://symcrys.org/?lang=en" target="_blank" rel="noopener">symcrys.org</a>.')
    + `<h3>${hicon('crystal')}${L('Kristallklassen und magnetische Gruppen', 'Crystal classes and magnetic groups')}</h3>`
    + list(
      li('<b>Liste und Suche:</b> nach Kristallsystem geordnet. Gesucht wird nach dem Symbol von Hermann–Mauguin, Schoenflies (D4h) oder Shubnikov (m.4:m). Die Zeitumkehr, angezeigt als Unterstrich, tippt man als Apostroph (4\'mm\') oder Unterstrich (4_mm_). Kopierte Symbole tragen den Apostroph.',
        '<b>List and search:</b> ordered by crystal system. Search by Hermann–Mauguin, Schoenflies (D4h) or Shubnikov symbol (m.4:m). Time reversal, shown as an underline, is typed as an apostrophe (4\'mm\') or an underscore (4_mm_). Copied symbols carry the apostrophe.'),
      li('<b>Kopf des Blatts:</b> Symbole, Ordnung und Bezugsachsen, bei magnetischen Gruppen auch die Art, bei schwarz-weissen dazu die klassische Untergruppe und die Gruppen A und B.',
        '<b>Head of the page:</b> symbols, order and reference axes; for magnetic groups also the kind, and for black-and-white ones the classical subgroup and the groups A and B.'),
      li('<b>Operationen und Erzeugende:</b> Antippen nennt die Operation in Worten; bei den Erzeugenden erscheint die Matrix.',
        '<b>Operations and generators:</b> tapping names the operation in words; for generators the matrix appears.'),
      li('<b>Tensortabelle:</b> Zeilen sind die Ränge 0 bis 4, Spalten polar und axial (bei magnetischen Gruppen je für i- und c-Tensoren). Ein Feld zeigt die Formklasse und die Zahl der unabhängigen Komponenten, «gedreht» (gedrehte Achsen) oder «verschwindet».',
        '<b>Tensor table:</b> rows are ranks 0 to 4, columns polar and axial (for magnetic groups separately for i- and c-tensors). A cell shows the form class and the number of independent components, “rotated” (rotated axes) or “vanishes”.'),
      li('<b>Darunter</b> stehen für das gewählte Feld der Weg durch die Tabellen und die Komponenten. <b>Im Tensorbereich öffnen</b> zeigt denselben Tensor mit allen Gruppen, die ihn erlauben.',
        '<b>Below</b>, for the chosen cell, are the way through the tables and the components. <b>Open in tensors</b> shows the same tensor with all groups that allow it.'))
    + note('Das Gruppenblatt zeigt Tensoren <b>ohne Indexsymmetrie</b>. Mit Indexsymmetrie rechnet der Tensorbereich: In 6/mmm hat ein polarer Tensor vom Rang 4 im Blatt 10 unabhängige Komponenten, der Elastizitätstensor nur 5.',
      'The group page shows tensors <b>without index symmetry</b>. Index symmetry is applied in the tensor area: in 6/mmm a polar rank-4 tensor has 10 independent components on the group page, the elastic tensor only 5.')
    + `<h3>${hicon('tensor')}${L('Tensorbereich', 'Tensor area')}</h3>`
    + list(
      li(`<b>Nach Form:</b> Rang, Verhalten unter Inversion (polar, axial) und unter Zeitumkehr (i, c) und Indexsymmetrie wählen. <b>Nach Effekt:</b> einen von ${FX.length} Effekten wählen.`,
        `<b>By form:</b> choose rank, behaviour under inversion (polar, axial) and under time reversal (i, c), and index symmetry. <b>By effect:</b> choose one of ${FX.length} effects.`),
      li('<b>Gruppe wählen:</b> in «Welche Gruppen erlauben das?». Die drei Spalten sind die farblosen, grauen und schwarz-weissen Gruppen. Gestrichelt: der Tensor verschwindet. Heller Grund: erlaubt. Kräftig ausgefüllt: erlaubt mit derselben Form wie bei der gewählten Gruppe. Doppelter Rand: gewählte Gruppe.',
        '<b>Choosing a group:</b> under “Which groups allow it?”. The three columns are the colourless, grey and black-and-white groups. Dashed: the tensor vanishes. Light fill: allowed. Strong fill: allowed with the same form as for the chosen group. Double border: chosen group.'),
      li('Das <b>Gruppensymbol</b> über dem Ergebnis führt, mit ›, zum Blatt der Gruppe. Graue Gruppen haben keines.', 'The <b>group symbol</b> above the result, with ›, leads to the group’s page. Grey groups have none.'));

  const lesen =
    `<div class="panel">${L('Zu jeder Punktgruppe gehört für jede Art von Tensor eine <b>Formklasse</b>, ein Buchstabe von A bis U. Der Index nennt den Rang. Alle Gruppen mit derselben Formklasse haben bei diesem Rang dieselben Komponenten.',
      'Each point group has, for each kind of tensor, a <b>form class</b>, a letter from A to U. The index gives the rank. All groups with the same form class have the same components at that rank.')} ${L('Steht die Klasse in Klammern, gelten diese Komponenten in gedrehten Achsen.', 'If the class is in parentheses, these components hold in rotated axes.')}</div>`
    + `<h3>${hicon('crystal')}${L('Kristallklasse', 'Crystal class')}</h3><ol class="steps">
      <li>${L('<b>Gruppe</b> wählen.', 'Choose the <b>group</b>.')}</li>
      <li>${L('<b>Formklasse</b> ablesen: Sie hängt davon ab, ob der Tensor polar oder axial und der Rang gerade oder ungerade ist.', 'Read the <b>form class</b>: it depends on whether the tensor is polar or axial and the rank even or odd.')}</li>
      <li>${L('<b>Komponenten</b> dieser Formklasse beim gewählten Rang ablesen.', 'Read the <b>components</b> of that form class at the chosen rank.')}</li></ol>`
    + example(`${sym('422')}, axialer Tensor vom Rang 2: Formklasse ${tex('H_2')}, also ${tex('xx=yy,\\; zz')}.`, `${sym('422')}, axial tensor of rank 2: form class ${tex('H_2')}, that is ${tex('xx=yy,\\; zz')}.`)
    + `<h3>${hicon('magnet')}${L('Magnetische Gruppe', 'Magnetic group')}</h3>`
    + p('<b>i-Tensoren</b> haben dieselbe Form wie in der Kristallklasse, deren Symbol ohne Zeitumkehr übrig bleibt. Für <b>c-Tensoren</b> einer schwarz-weissen Gruppe liest man in einer der beiden zugehörigen klassischen Gruppen A oder B:',
      '<b>i-tensors</b> have the same form as in the crystal class whose symbol remains when time reversal is left out. For <b>c-tensors</b> of a black-and-white group, one reads in one of the two associated classical groups A or B:')
    + p('Bei einer <b>farblosen</b> Gruppe haben c-Tensoren dieselbe Form wie i-Tensoren.', 'For a <b>colourless</b> group, c-tensors have the same form as i-tensors.')
    + tab([L('c-Tensor', 'c-tensor'), L('Gruppe', 'Group'), L('dort die Formklasse für', 'there the form class for')], [
      [L('axial, gerader Rang', 'axial, even rank'), '<b>A</b>', L('axial', 'axial')],
      [L('polar, ungerader Rang', 'polar, odd rank'), '<b>A</b>', L('polar', 'polar')],
      [L('polar, gerader Rang', 'polar, even rank'), '<b>B</b>', L('axial', 'axial')],
      [L('axial, ungerader Rang', 'axial, odd rank'), '<b>B</b>', L('polar', 'polar')]])
    + p('Woher A und B kommen, steht unter <b>Magnetische Punktgruppen</b>.', 'Where A and B come from is explained under <b>Magnetic point groups</b>.')
    + example(`${sym("-3'm'")}, magnetoelektrischer Tensor (c, axial, Rang 2): A = ${sym('32')}, dort axial ${tex('L_2')}, also ${tex('xx=yy,\\; zz')}.`, `${sym("-3'm'")}, magnetoelectric tensor (c, axial, rank 2): A = ${sym('32')}, there axial ${tex('L_2')}, that is ${tex('xx=yy,\\; zz')}.`)
    + `<h3 data-sec="rotated">${L('Klammern: gedrehte Achsen', 'Parentheses: rotated axes')}</h3>`
    + p('Eine Klammer um ein <b>Gruppensymbol</b> heisst: Die Gruppe ist gedreht gegenüber der üblichen Aufstellung ihrer Kristallklasse beschrieben. Das betrifft drei magnetische Gruppen:',
      'Parentheses around a <b>group symbol</b> mean: the group is described turned against the usual setting of its crystal class. This concerns three magnetic groups:')
    + tab([L('Gruppe', 'Group'), L('Kristallklasse', 'Crystal class'), L('Unterschied', 'Difference')], [
      [sym("(2'm'm)"), sym('mm2'), L(`zweizählige Achse längs ${tex('x')} statt ${tex('z')}`, `twofold axis along ${tex('x')} instead of ${tex('z')}`)],
      [sym("(-4'm2')"), sym('-42m'), L(`um ${tex('45^\\circ')} um ${tex('z')} gedreht`, `turned ${tex('45^\\circ')} about ${tex('z')}`)],
      [sym("(-6'2m')"), sym('-6m2'), L(`um ${tex('30^\\circ')} um ${tex('z')} gedreht`, `turned ${tex('30^\\circ')} about ${tex('z')}`)]])
    + example(`In ${sym('-42m')} liegen zweizählige Achsen längs ${tex('x')} und ${tex('y')}, die Spiegelebenen stehen senkrecht zu den Diagonalen. In ${sym("(-4'm2')")} ist es umgekehrt, und die zweizähligen Achsen sind mit Zeitumkehr kombiniert.`,
      `In ${sym('-42m')}, twofold axes lie along ${tex('x')} and ${tex('y')}, and the mirror planes are perpendicular to the diagonals. In ${sym("(-4'm2')")} it is the other way round, and the twofold axes are combined with time reversal.`)
    + p(`Dafür steht bei allen dreien die klassische Untergruppe (${sym('m')}, ${sym('mm2')}, ${sym('32')}) in ihrer üblichen Aufstellung. Auch bei klassischen Untergruppen und den zugehörigen Gruppen A und B kommen Klammern vor, mit derselben Bedeutung.`,
      `In return, the classical subgroup of all three (${sym('m')}, ${sym('mm2')}, ${sym('32')}) is in its usual setting. Parentheses also occur around classical subgroups and the associated groups A and B, with the same meaning.`)
    + p(`Eine Klammer um eine <b>Formklasse</b> heisst: Die Form gilt in gedrehten Achsen. Die Formklasse nennt ihre Komponenten dann in eigenen Achsen ${tex("x',y',z'")}; ändert die Drehung etwas an den Komponenten, steht die Lage dieser Achsen am Ende des Wegs über den Komponenten.`,
      `Parentheses around a <b>form class</b> mean: the form holds in rotated axes. The form class then names its components in its own axes ${tex("x',y',z'")}; where the rotation changes the components, the position of these axes is given at the end of the way above them.`)
    + example(`${tex("(x',y',z')\\parallel(y,z,x)")} heisst: ${tex("x'")} liegt längs ${tex('y')}, ${tex("y'")} längs ${tex('z')}, ${tex("z'")} längs ${tex('x')}. Die Komponente ${tex("x'x'")} ist also ${tex('yy')}. Die App zeigt die Komponenten schon umgerechnet.`,
      `${tex("(x',y',z')\\parallel(y,z,x)")} means: ${tex("x'")} is along ${tex('y')}, ${tex("y'")} along ${tex('z')}, ${tex("z'")} along ${tex('x')}. So the component ${tex("x'x'")} is ${tex('yy')}. The app shows the components already converted.`);

  const perm = (s: string, de: string, en: string): string[] => [tex(s), L(de, en)];
  const schreib =
    p(`${tex('xyz')} steht für die Komponente ${tex('d_{xyz}')}. Ein Zusatz in Klammern fasst Komponenten zusammen, die durch Vertauschen der Indizes auseinander hervorgehen:`,
      `${tex('xyz')} stands for the component ${tex('d_{xyz}')}. A suffix in parentheses collects components that arise from each other by permuting indices:`)
    + tab([L('Schreibweise', 'Notation'), L('gemeint sind', 'meaning')], [
      perm('xz(2),\\; xxy(3),\\; xxxz(4)', 'alle verschiedenen Vertauschungen (2, 3 oder 4)', 'all distinct permutations (2, 3 or 4)'),
      perm('yxxx(x\\cdot 3)', '3: letzter Index bleibt, die übrigen werden vertauscht', '3: the last index stays, the others are permuted'),
      perm('xxyy(x{:}3)', '3: erster Index bleibt, die übrigen werden vertauscht', '3: the first index stays, the others are permuted'),
      perm('xxyz(c4)', '4 zyklische Vertauschungen', '4 cyclic permutations'),
      [tex('zzxy(xy{:}6)'), L(`6 Vertauschungen, bei denen ${tex('x')} vor ${tex('y')} bleibt`, `6 permutations that keep ${tex('x')} before ${tex('y')}`)]])
    + note('In der Komponentenliste stehen diese Kürzel als Überschrift über einem Block; darunter ist jede Komponente einzeln ausgeschrieben. Im Buch steht nur die Kurzform. Dort gilt die Vertauschung für <b>jeden</b> Eintrag, auch für die rechte Seite einer Gleichung.',
      'In the component list these abbreviations head a block; below, every component is written out. The book prints only the short form. There the permutation applies to <b>every</b> entry, including the right-hand side of an equation.')
    + p('Die <b>unabhängigen Komponenten</b> sind die Zahlen, die man messen muss. Alle anderen folgen aus ihnen oder sind null.', 'The <b>independent components</b> are the numbers that have to be measured. All others follow from them or are zero.')
    + boxes([
      box(L('gleich', 'equal'), '', tex('yy=xx')),
      box(L('entgegengesetzt gleich', 'equal and opposite'), '', tex('yy=-xx')),
      box(L('verschwindet', 'vanishes'), '', tex('0')),
      box(L('Summe der drei', 'sum of the three'), p('kommt bei drei- und sechszähligen Achsen vor, z. B. 6/mmm, Rang 4', 'occurs with 3- and 6-fold axes, e.g. 6/mmm, rank 4'), tex('xxxx=xxyy+xyyx+xyxy'))], 'two centre');

  const ops =
    boxes([
      box(L('Drehungen', 'Rotations'), `<p>${L(`die beiden Drehungen um ${tex('\\pm 120^\\circ')} um ${tex('z')}`, `the two rotations by ${tex('\\pm 120^\\circ')} about ${tex('z')}`)}</p>`, tex('\\pm 3_z')),
      box(L('Überstrich', 'Overbar'), p('mit Inversion verbunden (Drehinversion). Gilt nicht für Shubnikov-Symbole.', 'combined with inversion (roto-inversion). Does not apply to Shubnikov symbols.'), sym('-1')),
      box(L('Spiegelung', 'Reflection'), `<p>${L(`an der Ebene senkrecht zu ${tex('z')}`, `in the plane perpendicular to ${tex('z')}`)}</p>`, tex('\\bar 2_z')),
      box(L('Mehrere Achsen', 'Several axes'), p('drei zweizählige Achsen senkrecht zur Hauptachse', 'three 2-fold axes perpendicular to the principal axis'), tex('3(2_\\perp)')),
      box(L('Zeitumkehr', 'Time reversal'), p('die Operation ist mit Zeitumkehr verbunden', 'the operation is combined with time reversal'), sym("2'")),
      box(L('Diagonale Achsen', 'Diagonal axes'), `<p>${L(`Achse längs der Diagonale ${tex('[110]')}; ${tex('2_{\\bar{x}y}')} längs ${tex('[\\bar{1}10]')}`, `axis along the diagonal ${tex('[110]')}; ${tex('2_{\\bar{x}y}')} along ${tex('[\\bar{1}10]')}`)}</p>`, tex('2_{xy}')),
      box(L('Kubisch: Raumdiagonalen', 'Cubic: body diagonals'), p('vier dreizählige Achsen, je zwei Drehungen um ±120°', 'four 3-fold axes, two rotations by ±120° each'), tex('4(\\pm 3)')),
      box(L('Kubisch: Würfelachsen', 'Cubic: cube axes'), p('drei vierzählige Achsen, je zwei Drehungen um ±90°', 'three 4-fold axes, two rotations by ±90° each'), tex('3(\\pm 4)')),
      box(L('Kubisch: zweizählige Achsen', 'Cubic: 2-fold axes'), p('3(2): um die Würfelachsen; 6(2): um die Flächendiagonalen; 9(2): beide zusammen', '3(2): about the cube axes; 6(2): about the face diagonals; 9(2): both together'), tex('3(2),\\;6(2),\\;9(2)')),
      box(L('Kubisch: Spiegelungen', 'Cubic: reflections'), p('die Ebenen senkrecht zu diesen Achsen', 'the planes perpendicular to these axes'), tex('3(\\bar 2),\\;6(\\bar 2),\\;9(\\bar 2)'))])
    + p('Operationen mit Zeitumkehr sind wie bei Birss unterstrichen.', 'Operations with time reversal are underlined, as in Birss.')
    + `<h3>${L('Erzeugende', 'Generators')}</h3>`
    + p(`Die <b>Erzeugenden</b> ${tex('\\sigma^{(n)}')} sind wenige 3×3-Matrizen, deren Produkte die ganze Gruppe ergeben. Es genügt, die Bedingung des Neumannschen Prinzips (siehe «Symmetrie und Tensoren») für sie zu erfüllen. Die eckige Klammer nennt die Operation, die die Matrix darstellt. Mit Zeitumkehr verbunden steht dieselbe Matrix als ${tex('\\underline{\\sigma}^{(n)}')}.`,
      `The <b>generators</b> ${tex('\\sigma^{(n)}')} are a few 3×3 matrices whose products give the whole group. It is enough to satisfy the condition of Neumann’s principle (see “Symmetry and tensors”) for them. The square bracket names the operation that the matrix represents. Combined with time reversal the same matrix is written ${tex('\\underline{\\sigma}^{(n)}')}.`)
    + `<div class="gengrid">${D.sigma.map((m, n) => `<figure>${tex(`\\sigma^{(${n})}${GENS[n][0] ? '=' + GENS[n][0] : ''}`)}${tex(`\\begin{pmatrix}${m.map((r) => r.map(mnum).join('&')).join('\\\\')}\\end{pmatrix}`, true)}<figcaption>${L(GENS[n][1], GENS[n][2])}</figcaption></figure>`).join('')}</div>`;

  const axis = (title: string, de: string, en: string) => box(title, p(de, en));
  const achsen =
    p(`${tex('x, y, z')} sind rechtwinklige Achsen, fest im Kristall. Wie sie liegen, hängt vom Kristallsystem ab:`, `${tex('x, y, z')} are orthogonal axes fixed in the crystal. Their orientation depends on the crystal system:`)
    + boxes([
      axis(L('Triklin', 'Triclinic'), 'beliebig', 'any'),
      axis(L('Monoklin', 'Monoclinic'), `${tex('z')}: zweizählige Achse oder Spiegelnormale`, `${tex('z')}: 2-fold axis or mirror normal`),
      axis(L('Orthorhombisch', 'Orthorhombic'), `${tex('x, y, z')}: zweizählige Achsen oder Spiegelnormalen`, `${tex('x, y, z')}: 2-fold axes or mirror normals`),
      axis(L('Tetragonal, trigonal, hexagonal', 'Tetragonal, trigonal, hexagonal'), `${tex('z')}: Hauptachse<br>${tex('y')}: zweizählige Achse oder Spiegelnormale, falls vorhanden`, `${tex('z')}: principal axis<br>${tex('y')}: 2-fold axis or mirror normal, if present`),
      axis(L('Kubisch', 'Cubic'), `${tex('x, y, z')} längs der Würfelkanten`, `${tex('x, y, z')} along the cube edges`)])
    + p(`In den Bezugsachsen heisst ${tex('2\\parallel y')}: zweizählige Achse längs ${tex('y')}; ${tex('\\bar 2\\parallel y')}: Spiegelnormale längs ${tex('y')}.`, `In the reference axes, ${tex('2\\parallel y')} means a 2-fold axis along ${tex('y')}; ${tex('\\bar 2\\parallel y')} a mirror normal along ${tex('y')}.`)
    + note(`Legt die Symmetrie ${tex('x')} und ${tex('y')} nicht fest (monoklin; trigonal, tetragonal und hexagonal ohne zweizählige Achse oder Spiegelnormale senkrecht zu ${tex('z')}), ist ihre Richtung in der Ebene senkrecht zu ${tex('z')} frei. Triklin sind alle drei Achsen frei. Die Zahlenwerte der Komponenten hängen dann von der Wahl ab.`,
      `Where the symmetry does not fix ${tex('x')} and ${tex('y')} (monoclinic; trigonal, tetragonal and hexagonal without a perpendicular 2-fold axis or mirror normal), their direction in the plane perpendicular to ${tex('z')} is free. In triclinic crystals all three axes are free. The numerical values of the components then depend on the choice.`);

  const misprint = (de: string, en: string) => `<li>${L(de, en)}</li>`;
  const birss =
    boxes([
      box(L('Monoklin', 'Monoclinic'), `<p>${L(`Die Symmetrierichtung liegt längs ${tex('z')}; die International Tables nehmen dafür meist ${tex('y')}.`, `The symmetry direction is along ${tex('z')}; International Tables mostly use ${tex('y')}.`)}</p>`, tex('z')),
      box(L('Trigonal, hexagonal', 'Trigonal, hexagonal'), `<p>${L(`${tex('y')} liegt längs der zweiten Richtung des Symbols.`, `${tex('y')} is along the second direction of the symbol.`)}</p>`, tex('y')),
      box(L('Zeitumkehr', 'Time reversal'), `<p>${L(`wird durch Unterstreichen bezeichnet. Andere Quellen, auch die International Tables, setzen dafür einen Apostroph: ${tex("3'm")}.`, `is marked by underlining. Other sources, including International Tables, use a prime instead: ${tex("3'm")}.`)}</p>`, tex('\\underline{3}m')),
      box(L('Kubisch', 'Cubic'), `<p>${L(`statt ${tex('m\\bar{3}')}.`, `instead of ${tex('m\\bar{3}')}.`)}</p>`, tex('m3'))], 'two')
    + note(`<b>Achse y:</b> Bei Birss liegt in ${sym('32')} die zweizählige Achse längs ${tex('y')}, in ${sym('3m')} die Spiegelnormale. Die International Tables, Vol. D, legen beide längs ${tex('x')}. Die Quarz-Komponente, die dort ${tex('d_{11}')} heisst, erscheint hier darum als ${tex('yyy')}; das Vorzeichen hängt von der Achsenrichtung ab.`,
      `<b>Axis y:</b> In ${sym('32')} Birss puts the 2-fold axis along ${tex('y')}, in ${sym('3m')} the mirror normal. International Tables, Vol. D, put both along ${tex('x')}. The quartz component called ${tex('d_{11}')} there therefore appears here as ${tex('yyy')}; the sign depends on the direction of the axes.`)
    ;

  const druckfehler =
    p('An diesen Stellen weicht die App bewusst vom gedruckten Text ab.', 'In these places the app deliberately departs from the printed text.')
    + `<ul class="bar-list">`
    + misprint(`Erzeugende von ${sym('6mm')}: gedruckt ${tex('\\sigma^{(4)},\\sigma^{(4)},\\sigma^{(6)}')}, richtig ${tex('\\sigma^{(3)},\\sigma^{(4)},\\sigma^{(6)}')}.`, `Generators of ${sym('6mm')}: printed ${tex('\\sigma^{(4)},\\sigma^{(4)},\\sigma^{(6)}')}, correct ${tex('\\sigma^{(3)},\\sigma^{(4)},\\sigma^{(6)}')}.`)
    + misprint(`Erzeugende von ${sym('-6m2')}: gedruckt ${tex('\\sigma^{(2)},\\sigma^{(5)},\\sigma^{(6)}')}, richtig ${tex('\\sigma^{(4)},\\sigma^{(5)},\\sigma^{(6)}')}.`, `Generators of ${sym('-6m2')}: printed ${tex('\\sigma^{(2)},\\sigma^{(5)},\\sigma^{(6)}')}, correct ${tex('\\sigma^{(4)},\\sigma^{(5)},\\sigma^{(6)}')}.`)
    + misprint(`Bei ${sym("-6'2m'")} und ${sym("-6m'2'")} fehlen an je zwei Stellen die Klammern um die Formklasse R.`, `For ${sym("-6'2m'")} and ${sym("-6m'2'")} the parentheses around form class R are missing in two places each.`)
    + misprint(`Zugehörige Gruppe A von ${sym("-6m'2'")}: gedruckt ${sym('-6m2')}, richtig ${sym('(-62m)')}.`, `Associated group A of ${sym("-6m'2'")}: printed ${sym('-6m2')}, correct ${sym('(-62m)')}.`)
    + misprint(`Klassische Untergruppe von ${sym("6'/mm'm")}: gedruckt ${sym('-6m2')}, richtig ${sym('(-62m)')}.`, `Classical subgroup of ${sym("6'/mm'm")}: printed ${sym('-6m2')}, correct ${sym('(-62m)')}.`)
    + misprint(`Zusätzliche Erzeugende von ${sym("6'/m'mm'")}: gedruckt ${tex('\\underline{\\sigma}^{(2)}')}, richtig ${tex('\\underline{\\sigma}^{(3)}')}.`, `Additional generator of ${sym("6'/m'mm'")}: printed ${tex('\\underline{\\sigma}^{(2)}')}, correct ${tex('\\underline{\\sigma}^{(3)}')}.`)
    + misprint(`Operationen von ${sym("4/m'mm")}: als letzte ist ${tex('\\pm\\underline{4}_z')} gedruckt, richtig ist die Drehinversion ${tex('\\pm\\underline{\\bar 4}_z')}.`, `Operations of ${sym("4/m'mm")}: the last one is printed ${tex('\\pm\\underline{4}_z')}, correct is the roto-inversion ${tex('\\pm\\underline{\\bar 4}_z')}.`)
    + '</ul>';

  const begriffe =
    p('<b>Neumannsches Prinzip:</b> Jede physikalische Eigenschaft eines Kristalls hat mindestens die Symmetrie seiner Punktgruppe. Für jede Operation σ muss deshalb gelten:',
      '<b>Neumann’s principle:</b> every physical property of a crystal has at least the symmetry of its point group. So for every operation σ:')
    + `<div class="panel formula">${tex('d_{ij\\ldots n}=\\sigma_{ip}\\,\\sigma_{jq}\\cdots\\sigma_{nu}\\;d_{pq\\ldots u}', true)}</div>`
    + boxes([
      box(L('Polarer Tensor', 'Polar tensor'), p('Es gilt die Gleichung wie oben.', 'The equation above applies as it is.')),
      box(L('Axialer Tensor', 'Axial tensor'), `<p>${L(`Rechts kommt der Faktor ${tex('|\\sigma|=\\det\\sigma')} dazu. Er ist ${tex('-1')} bei Inversion, Spiegelung und Drehinversion und ${tex('+1')} bei Drehungen.`, `The factor ${tex('|\\sigma|=\\det\\sigma')} is added on the right. It is ${tex('-1')} for inversion, reflection and roto-inversion and ${tex('+1')} for rotations.`)}</p>`),
      box(L('i-Tensor', 'i-tensor'), p('bleibt unter Zeitumkehr gleich.', 'stays the same under time reversal.')),
      box(L('c-Tensor', 'c-tensor'), p('wechselt unter Zeitumkehr das Vorzeichen: Bei Operationen mit Zeitumkehr kommt ein Minus dazu.', 'changes sign under time reversal: operations with time reversal add a minus.'))], 'two')
    + example(`Eine zweizählige Achse längs ${tex('z')} kehrt ${tex('x')} und ${tex('y')} um: ${tex('\\sigma')} hat in der Diagonale ${tex('-1,-1,1')}. Für einen polaren Tensor vom Rang 2 folgt ${tex('d_{xz}=(-1)(+1)\\,d_{xz}')}, also ${tex('d_{xz}=0')}; ebenso ${tex('d_{yz}=d_{zx}=d_{zy}=0')}. Übrig bleiben ${tex('xx, yy, zz, xy, yx')}.`,
      `A 2-fold axis along ${tex('z')} reverses ${tex('x')} and ${tex('y')}: ${tex('\\sigma')} has ${tex('-1,-1,1')} on its diagonal. For a polar tensor of rank 2 it follows that ${tex('d_{xz}=(-1)(+1)\\,d_{xz}')}, so ${tex('d_{xz}=0')}; likewise ${tex('d_{yz}=d_{zx}=d_{zy}=0')}. What remains is ${tex('xx, yy, zz, xy, yx')}.`)
    + `<h3 data-sec="parity">${L('Polar und axial', 'Polar and axial')}</h3>`
    + p('Ein <b>polarer Vektor</b> verhält sich wie ein Pfeil, zum Beispiel das elektrische Feld: Die Inversion kehrt ihn um. Ein <b>axialer Vektor</b> verhält sich wie ein Drehsinn, zum Beispiel das Magnetfeld einer Stromschleife: Die Inversion ändert den Umlaufsinn nicht, also bleibt der Vektor gleich.',
      'A <b>polar vector</b> behaves like an arrow, for example the electric field: inversion reverses it. An <b>axial vector</b> behaves like a sense of rotation, for example the magnetic field of a current loop: inversion does not change the sense of circulation, so the vector stays the same.')
    + p('Auch an einer Spiegelebene unterscheiden sich die beiden. Steht der Vektor senkrecht zur Ebene, kehrt sich ein polarer um und ein axialer bleibt gleich; liegt er in der Ebene, ist es umgekehrt. Unter Drehungen verhalten sich beide gleich.',
      'The two also differ at a mirror plane. If the vector is perpendicular to the plane, a polar one is reversed and an axial one stays the same; if it lies in the plane, it is the other way round. Under rotations both behave alike.')
    + p(`Bei einem Tensor bringt jeder Index unter der Inversion ein Minuszeichen. Ein axialer Tensor bekommt noch eines dazu, weil ${tex('\\det\\sigma')} hier ${tex('-1')} ist. Ob er am Ende das Vorzeichen wechselt, hängt deshalb auch vom Rang ab:`,
      `For a tensor, every index contributes a minus sign under inversion. An axial tensor gets one more, because ${tex('\\det\\sigma')} is ${tex('-1')} here. Whether it changes sign in the end therefore also depends on the rank:`)
    + tab([L('unter Inversion', 'under inversion'), L('ungerader Rang (Vektor: Rang 1)', 'odd rank (vector: rank 1)'), L('gerader Rang (Skalar: Rang 0)', 'even rank (scalar: rank 0)')], [
      ['<b>polar</b>', L('wechselt das Vorzeichen', 'changes sign'), L('bleibt gleich', 'stays the same')],
      ['<b>axial</b>', L('bleibt gleich', 'stays the same'), L('wechselt das Vorzeichen', 'changes sign')]])
    + example(`Magnetisierung (axial, Rang 1): ein Minus vom Index, eines vom Faktor, also ${tex('(-1)(-1)=+1')}. Sie bleibt gleich. Magnetoelektrischer Tensor (axial, Rang 2): ${tex('(-1)(-1)(-1)=-1')}. Er wechselt das Vorzeichen und verschwindet deshalb in jeder Gruppe, die die Inversion ohne Zeitumkehr enthält.`,
      `Magnetisation (axial, rank 1): one minus from the index, one from the factor, so ${tex('(-1)(-1)=+1')}. It stays the same. Magnetoelectric tensor (axial, rank 2): ${tex('(-1)(-1)(-1)=-1')}. It changes sign and therefore vanishes in every group that contains inversion without time reversal.`)
    + note('Birss kehrt nicht die Grösse um, sondern die Koordinatenachsen. Darum steht bei ihm, dass ein axialer Vektor das Vorzeichen wechselt und ein polarer nicht. Gemeint ist dasselbe.',
      'Birss reverses not the quantity but the coordinate axes. That is why he writes that an axial vector changes sign and a polar one does not. The meaning is the same.')
    + `<h3>${L('Zeitumkehr', 'Time reversal')}</h3>`
    + p('Zeitumkehr kehrt alle Bewegungen um: Geschwindigkeiten, Ströme, Spins und damit magnetische Momente. Ladungen und ihre Anordnung bleiben. Eine magnetische Ordnung ändert sich dadurch; deshalb braucht man Gruppen, in denen die Zeitumkehr mit einer Drehung, Spiegelung oder Inversion verbunden ist.',
      'Time reversal reverses all motion: velocities, currents, spins and hence magnetic moments. Charges and their arrangement stay. A magnetic order is changed by it, which is why groups are needed in which time reversal is combined with a rotation, reflection or inversion.')
    + `<h3>${L('Polar oder axial, i oder c?', 'Polar or axial, i or c?')}</h3>`
    + p('Das folgt aus der Gleichung, die den Tensor definiert. Er ist <b>axial</b>, wenn eine ungerade Anzahl der verknüpften Grössen axial ist, und ein <b>c-Tensor</b>, wenn eine ungerade Anzahl von ihnen unter Zeitumkehr das Vorzeichen wechselt. Jede Grösse zählt so oft, wie sie im Term vorkommt. Bei Transportgrössen gilt der zweite Teil nicht (siehe «Transportgrössen»).',
      'This follows from the equation that defines the tensor. It is <b>axial</b> if an odd number of the linked quantities are axial, and a <b>c-tensor</b> if an odd number of them change sign under time reversal. Each quantity counts as often as it occurs in the term. For transport properties the second part does not apply (see “Transport properties”).')
    + tab([L('Grösse', 'Quantity'), L('unter Inversion', 'under inversion'), L('unter Zeitumkehr', 'under time reversal')], [
      [`${tex('E, D, P')} (${L('Feld, Verschiebung, Polarisation', 'field, displacement, polarisation')})`, 'polar', 'i'],
      [`${tex('J, q')} (${L('Strom- und Wärmestromdichte', 'current and heat flux density')})`, 'polar', 'c'],
      [`${tex('H, B, I')} (${L('Magnetfeld, Flussdichte, Magnetisierung', 'magnetic field, flux density, magnetisation')})`, 'axial', 'c'],
      [`${tex('T, e')} (${L('Spannung, Verzerrung', 'stress, strain')})`, L('polar, Rang 2', 'polar, rank 2'), 'i'],
      [`${tex('\\theta')} (${L('Temperaturdifferenz', 'temperature difference')})`, L('Skalar (polar, Rang 0)', 'scalar (polar, rank 0)'), 'i']])
    + example(`${tex('I_i=Q_{ij}E_j')}: ${tex('I')} ist axial und c, ${tex('E')} polar und i. Also ist ${tex('Q')} axial und c. ${tex('P_i=d_{ijk}T_{jk}')}: alle polar und i, also ${tex('d')} polar und i.`,
      `${tex('I_i=Q_{ij}E_j')}: ${tex('I')} is axial and c, ${tex('E')} polar and i. So ${tex('Q')} is axial and c. ${tex('P_i=d_{ijk}T_{jk}')}: all polar and i, so ${tex('d')} is polar and i.`);

  const PROP: Record<Quantity, string[]> = { E: ['polar, i'], J: ['polar, c'], H: ['axial, c'], B: ['axial, c'], I: ['axial, c'], D: ['polar, i'], P: ['polar, i'], T: ['polar, i'], e: ['polar, i'], q: ['polar, c'], alpha: ['axial, c'],
    theta: ['Skalar, i', 'scalar, i'], V: ['Skalar, i', 'scalar, i'], Vs: ['Skalar, i', 'scalar, i'], G: ['Pseudoskalar, i', 'pseudoscalar, i'], l: ['polar, c'] };
  const effekte =
    p('Zu jedem Effekt die Gleichung, die Einordnung des Tensors, das Verhalten der verknüpften Grössen (i, c: unter Zeitumkehr) und seine Indexsymmetrie. Bei den Transportgrössen folgt i oder c nicht aus den Grössen (siehe «Transportgrössen»).',
      'For each effect the equation, the classification of the tensor, the behaviour of the linked quantities (i, c: under time reversal) and its index symmetry. For transport properties i or c does not follow from the quantities (see “Transport properties”).')
    + tab([L('Effekt', 'Effect'), L('Gleichung', 'Equation'), L('Tensor', 'Tensor'), L('Grössen', 'Quantities'), L('Indexsymmetrie', 'Index symmetry')], FX.map((fx) => {
      const [rank, kind, tp] = fx.key.split('.');
      return [L(fx.de, fx.en), tex(fx.eqn), `${L('Rang', 'rank')} ${rank}, ${kind === 'P' ? 'polar' : 'axial'}, ${fx.asI ? L('wie i', 'as i') : tp === 'E' ? 'i' : 'c'}`,
        (fx.id === 'mr' ? ['E', 'J', 'alpha'] as Quantity[] : USES[fx.id]).map((k) => `${tex(QTY[k][0])}: ${L(PROP[k][0] ?? '', PROP[k][1] ?? PROP[k][0] ?? '')}`).join('<br>'), indexSymmetry(fx) || '–'];
    }))
    + `<h3>${L('Anisotropiekonstanten', 'Anisotropy constants')}</h3>`
    + p(`Die Richtungskosinus der Magnetisierung erfüllen ${tex('\\alpha_x^2+\\alpha_y^2+\\alpha_z^2=1')}. Darum gibt es weniger Konstanten als Komponenten.`, `The direction cosines of the magnetisation satisfy ${tex('\\alpha_x^2+\\alpha_y^2+\\alpha_z^2=1')}. So there are fewer constants than components.`)
    + example(`Klasse ${sym('m3m')}: In 2. Ordnung ist ${tex('b_{xx}=b_{yy}=b_{zz}')}, also ${tex('V=b_{xx}')}, für jede Richtung gleich. In 4. Ordnung bleiben ${tex('b_{xxxx}')} und ${tex('b_{xxyy}')}. Sie ergeben einen konstanten Anteil und <b>eine</b> Anisotropiekonstante ${tex('K_1=6b_{xxyy}-2b_{xxxx}')} vor ${tex('\\alpha_x^2\\alpha_y^2+\\alpha_y^2\\alpha_z^2+\\alpha_z^2\\alpha_x^2')}.`,
      `Class ${sym('m3m')}: at 2nd order ${tex('b_{xx}=b_{yy}=b_{zz}')}, so ${tex('V=b_{xx}')}, the same in every direction. At 4th order ${tex('b_{xxxx}')} and ${tex('b_{xxyy}')} remain. They give a constant part and <b>one</b> anisotropy constant ${tex('K_1=6b_{xxyy}-2b_{xxxx}')} multiplying ${tex('\\alpha_x^2\\alpha_y^2+\\alpha_y^2\\alpha_z^2+\\alpha_z^2\\alpha_x^2')}.`);

  const transport =
    p('<b>Transportgrössen</b> (Widerstand, Wärmeleitung, Hall-Effekt, Magnetowiderstand) beschreiben nicht umkehrbare Vorgänge: Es fliesst ein Strom (Ladung oder Wärme), und dabei entsteht Entropie. Das Neumannsche Prinzip darf man deshalb nicht auf Operationen mit Zeitumkehr anwenden.',
      '<b>Transport properties</b> (resistivity, thermal conduction, Hall effect, magnetoresistance) describe irreversible processes: a current (of charge or heat) flows and entropy is produced. Neumann’s principle must therefore not be applied to operations with time reversal.')
    + p('Für schwarz-weisse Gruppen nennt Birss zwei Wege:', 'For black-and-white groups Birss names two ways:')
    + boxes([
      box(L('Seine Regel', 'His rule'), p('Es zählen nur die Operationen ohne Zeitumkehr, also die klassische Untergruppe.', 'Only the operations without time reversal count, that is, the classical subgroup.')),
      box(L('Wo physikalische Überlegungen es zulassen: wie ein i-Tensor', 'Where physical considerations permit: as an i-tensor'), p('Es gilt die räumliche Symmetrie der ganzen Gruppe. <b>Diese Form zeigt die App.</b>', 'The spatial symmetry of the whole group applies. <b>This is the form the app shows.</b>'))], 'two')
    + p(`Nach der Produktregel wären ${tex('\\rho')}, ${tex('\\kappa')} und der Magnetowiderstand c-Tensoren, und so nennt Birss sie auch. Behandelt werden sie hier wie i-Tensoren.`, `By the product rule ${tex('\\rho')}, ${tex('\\kappa')} and the magnetoresistance would be c-tensors, and Birss calls them so. Here they are treated as i-tensors.`)
    + p('Die Form der App hat höchstens so viele unabhängige Komponenten wie die nach der klassischen Untergruppe. Wo sich beide für die gewählte Gruppe unterscheiden, steht es beim Effekt. Bei farblosen und grauen Gruppen gibt es keinen Unterschied.',
      'The app’s form has at most as many independent components as the one from the classical subgroup. Where the two differ for the chosen group, the effect says so. For colourless and grey groups there is no difference.')
    + `<h3>${L('Satz von Onsager', 'Onsager’s theorem')}</h3>`
    + p(`Die Indexsymmetrie der Transportgrössen folgt aus ${tex('L_{ij}(H)=L_{ji}(-H)')}. Daraus ergeben sich ${tex('\\rho_{ij}=\\rho_{ji}')} beim Widerstand und ${tex('R_{ijk}=-R_{jik}')} beim Hall-Effekt. Streng gilt das ohne magnetische Ordnung; Birss und die App setzen diese Beziehungen bei allen Gruppen an.`,
      `The index symmetry of transport properties follows from ${tex('L_{ij}(H)=L_{ji}(-H)')}. This gives ${tex('\\rho_{ij}=\\rho_{ji}')} for the resistivity and ${tex('R_{ijk}=-R_{jik}')} for the Hall effect. Strictly this holds without magnetic order; Birss and the app apply these relations to all groups.`);

  const pairs = [['1', 'xx'], ['2', 'yy'], ['3', 'zz'], ['4', 'yz'], ['5', 'zx'], ['6', 'xy']];
  const voigt =
    p('<b>Indexsymmetrie</b> (auch Eigensymmetrie) heisst: Manche Indizes dürfen schon aus physikalischen Gründen vertauscht werden, unabhängig vom Kristall.',
      '<b>Index symmetry</b> (also intrinsic symmetry) means: some indices can be exchanged for physical reasons alone, whatever the crystal.')
    + boxes([
      box(L('symmetrisch', 'symmetric'), p('Beim Vertauschen bleibt die Komponente gleich.', 'The component stays the same when the indices are exchanged.'), tex('d_{ij}=d_{ji}')),
      box(L('antisymmetrisch', 'antisymmetric'), p('Beim Vertauschen wechselt das Vorzeichen, z. B. bei der Hall-Konstante.', 'The sign changes when the indices are exchanged, e.g. for the Hall constant.'), tex('R_{ijk}=-R_{jik}')),
      box(L('total symmetrisch', 'totally symmetric'), p('Alle Indizes sind vertauschbar.', 'All indices can be exchanged.'), tex('P_{ijk}=P_{jik}=P_{ikj}'))], 'centre')
    + example(`Elastizität ${tex('C_{ijkl}')}: ${tex('i')} mit ${tex('j')} und ${tex('k')} mit ${tex('l')}, weil Spannung und Verzerrung symmetrisch sind, und das Paar ${tex('ij')} mit ${tex('kl')}, weil die elastische Energie eine quadratische Form ist. Von 81 Komponenten bleiben so höchstens 21, noch vor jeder Kristallsymmetrie. In 6/mmm hat ein polarer Tensor vom Rang 4 ohne Indexsymmetrie 10 unabhängige Komponenten, der Elastizitätstensor nur 5.`,
      `Elasticity ${tex('C_{ijkl}')}: ${tex('i')} with ${tex('j')} and ${tex('k')} with ${tex('l')}, because stress and strain are symmetric, and the pair ${tex('ij')} with ${tex('kl')}, because the elastic energy is a quadratic form. This leaves at most 21 of 81 components, before any crystal symmetry. In 6/mmm a polar rank-4 tensor without index symmetry has 10 independent components, the elastic tensor only 5.`)
    + `<h3>${L('Voigt-Notation', 'Voigt notation')}</h3>`
    + p('Ein symmetrisches Indexpaar kann nur sechs Werte annehmen und wird durch eine Zahl ersetzt:', 'A symmetric index pair takes only six values and is replaced by one number:')
    + `<div class="voigtmap">${pairs.map(([n, q]) => `<span>${tex(q)}<b>${n}</b></span>`).join('')}</div>`
    + p(`So wird ${tex('C_{ijkl}')} eine 6×6-Matrix und ein Tensor dritten Ranges mit symmetrischem Paar ein Schema aus 3×6 Feldern. Die App zeigt darin die Tensorkomponenten selbst, ohne Faktoren 2.`,
      `So ${tex('C_{ijkl}')} becomes a 6×6 matrix and a rank-3 tensor with a symmetric pair a 3×6 scheme. The app shows the tensor components themselves there, without factors of 2.`)
    + note(`Andere Tabellen, auch manche im Buch, ziehen Faktoren in die Matrizen hinein. Üblich ist ${tex('d_{i\\mu}=2d_{ijk}')} für ${tex('\\mu=4,5,6')}, so auch in den International Tables, Vol. D. Bei den elastischen Steifigkeiten ist ${tex('C_{\\mu\\nu}=C_{ijkl}')} ohne Faktor; bei den Nachgiebigkeiten kommen Faktoren 2 und 4 hinzu. Vor dem Vergleich von Zahlenwerten prüfen.`,
      `Other tables, some in the book too, build factors into the matrices. The usual convention, also used in International Tables Vol. D, is ${tex('d_{i\\mu}=2d_{ijk}')} for ${tex('\\mu=4,5,6')}. For elastic stiffnesses ${tex('C_{\\mu\\nu}=C_{ijkl}')} without a factor; compliances take factors of 2 and 4. Check this before comparing numerical values.`);

  const null_ =
    tab([L('Die Gruppe enthält', 'The group contains'), L('Es verschwinden', 'Vanishing')], [
      [`${L('Inversion', 'inversion')} ${sym('-1')}`, L('polare Tensoren ungeraden und axiale Tensoren geraden Rangs (i und c)', 'polar tensors of odd and axial tensors of even rank (i and c)')],
      [`${L('Inversion mit Zeitumkehr', 'inversion with time reversal')} ${sym("-1'")}`, L('i: polar ungerade und axial gerade. c: polar gerade und axial ungerade', 'i: polar odd and axial even. c: polar even and axial odd')],
      [`${L('Zeitumkehr allein (graue Gruppe)', 'time reversal alone (grey group)')} ${sym("1'")}`, L('alle c-Tensoren statischer Eigenschaften', 'all c-tensors of static properties')]])
    + note('Die Liste nennt nur diese Fälle; auch andere Operationen können einen Tensor zum Verschwinden bringen. Was auf der Zeitumkehr beruht, gilt nicht für Transportgrössen.',
      'The list covers these cases only; other operations can make a tensor vanish too. What rests on time reversal does not apply to transport properties.');

  const kind = (title: string, n: number, e: string, de: string, en: string) => box(title, `<p>${L(de, en)}</p><span class="badge">${n} ${L('Gruppen', 'groups')}</span>`, sym(e));
  const arten =
    boxes([
      kind(L('farblos', 'colourless'), 32, '4mm', 'Zeitumkehr kommt nicht vor.', 'Time reversal does not occur.'),
      kind(L('grau', 'grey'), 32, "4mm1'", 'Zeitumkehr ist für sich allein eine Symmetrie.', 'Time reversal is a symmetry on its own.'),
      kind(L('schwarz-weiss', 'black-and-white'), 58, "4m'm'", 'Zeitumkehr nur zusammen mit einer Drehung, Spiegelung oder Inversion.', 'Time reversal only together with a rotation, reflection or inversion.')], 'centre')
    + p('Die <b>32 Kristallklassen</b> ordnen Kristalle nach ihrer räumlichen Symmetrie; die Zeitumkehr kommt darin nicht vor. Die <b>122 magnetischen Punktgruppen</b> (32 farblose, 32 graue, 58 schwarz-weisse) sind etwas Eigenes: Sie sagen auch, ob und wie die Zeitumkehr eine Symmetrie ist. Farblose Gruppen und Kristallklassen tragen zwar dieselben Symbole, bedeuten aber nicht dasselbe.',
      'The <b>32 crystal classes</b> order crystals by their spatial symmetry; time reversal does not occur in them. The <b>122 magnetic point groups</b> (32 colourless, 32 grey, 58 black-and-white) are something of their own: they also say whether and how time reversal is a symmetry. Colourless groups and crystal classes carry the same symbols but do not mean the same.')
    + `<h3>${L('Unmagnetische Kristalle', 'Non-magnetic crystals')}</h3>`
    + p(`Die magnetische Gruppe eines unmagnetischen (para- oder diamagnetischen) Kristalls ist die entsprechende <b>graue</b>. Beispiel Quarz: Kristallklasse ${sym('32')}, magnetische Gruppe ${sym("321'")}. Weil die Zeitumkehr für sich allein eine Symmetrie ist, sind alle c-Tensoren verboten (statische Eigenschaften; für Transportgrössen gilt das nicht).`,
      `The magnetic group of a non-magnetic (para- or diamagnetic) crystal is the corresponding <b>grey</b> one. Example quartz: crystal class ${sym('32')}, magnetic group ${sym("321'")}. Because time reversal is a symmetry on its own, all c-tensors are forbidden (static properties; this does not hold for transport properties).`)
    + p('Es bleiben die i-Tensoren, und die sind dieselben wie bei der Kristallklasse. Für die Tensoren unmagnetischer Kristalle genügen also die 32 Kristallklassen; die grauen Gruppen bringen nichts Neues. Der Tensorbereich führt sie der Vollständigkeit halber auf, und «Im Tensorbereich öffnen» führt vom Blatt einer Kristallklasse zu ihnen.',
      'What remains are the i-tensors, and they are the same as for the crystal class. For the tensors of non-magnetic crystals the 32 crystal classes are therefore enough; the grey groups add nothing new. The tensor area lists them for completeness, and “Open in tensors” leads to them from the page of a crystal class.')
    + `<h3>${L('Magnetisch geordnete Kristalle', 'Magnetically ordered crystals')}</h3>`
    + p('Ein magnetisch geordneter Kristall hat eine <b>farblose</b> oder eine <b>schwarz-weisse</b> Gruppe. Nur hier kommen c-Tensoren hinzu. Birss zählt nur diese 32 + 58 = 90 zu den magnetischen Gruppen, und nur sie stehen in seinen Tabellen dafür; für die grauen genügen die Tabellen der Kristallklassen. Auch im Bereich «Magnetische Gruppen» haben nur die 90 ein Blatt.',
      'A magnetically ordered crystal has a <b>colourless</b> or a <b>black-and-white</b> group. Only here are c-tensors added. Birss counts only these 32 + 58 = 90 as magnetic groups, and his tables for them list only these; for the grey ones the tables of the crystal classes are enough. Under “Magnetic groups”, too, only the 90 have a page.')
    + p(`Auch die i-Tensoren richten sich hier nach der magnetischen Gruppe, denn die Ordnung kann die räumliche Symmetrie erniedrigen. Beispiel Eisen: Die Struktur ist kubisch, mit Spins längs einer Würfelkante ist die Gruppe aber ${sym("4/mm'm'")}.`,
      `The i-tensors, too, follow the magnetic group here, because the order can lower the spatial symmetry. Example iron: the structure is cubic, but with the spins along a cube edge the group is ${sym("4/mm'm'")}.`)
    + p('Eine Ausnahme sind manche <b>Antiferromagnete</b>: Bringt eine Verschiebung im Gitter die umgekehrten Spins wieder zur Deckung, haben auch sie eine graue Gruppe (Beispiel Chrom). Verschwindende c-Tensoren heissen also nicht, dass der Kristall ohne magnetische Ordnung ist.',
      'Some <b>antiferromagnets</b> are an exception: when a translation of the lattice brings the reversed spins back into coincidence, they too have a grey group (example: chromium). Vanishing c-tensors therefore do not mean that the crystal has no magnetic order.')
    + p('Bei einer schwarz-weissen Gruppe bleibt die Hälfte der Operationen ohne Zeitumkehr, die andere ist mit ihr kombiniert. Die erste Hälfte bildet für sich eine Gruppe, die <b>klassische Untergruppe</b>.',
      'In a black-and-white group, half of the operations stay without time reversal, the other half are combined with it. The first half is a group of its own, the <b>classical subgroup</b>.')
    + note(`Birss nennt die grauen Gruppen unmagnetisch. Im Buch unterscheidet sich ihr Symbol von dem der farblosen nur in der Schriftstärke, die App hängt darum ${sym("1'")} an. Er spricht auch bei magnetischen Gruppen von «crystal classes»; die App meint mit Kristallklasse immer die räumliche Einteilung.`,
      `Birss calls the grey groups non-magnetic. In the book their symbol differs from that of the colourless ones only in type weight, so the app appends ${sym("1'")}. He speaks of “crystal classes” for magnetic groups too; in the app, crystal class always means the spatial classification.`)
    + `<h3>${L('Die zugehörigen Gruppen A und B', 'The associated groups A and B')}</h3>`
    + p('A und B sind gewöhnliche Kristallklassen; Birss nennt sie klassische Gruppen. Sie wirken auf bestimmte c-Tensoren genauso wie die schwarz-weisse Gruppe selbst; deshalb kann man deren Form dort ablesen. Man erhält sie so:',
      'A and B are ordinary crystal classes; Birss calls them classical groups. On certain c-tensors they act exactly as the black-and-white group does, so their form can be read there. They are obtained as follows:')
    + boxes([
      box('A', p('Operationen ohne Zeitumkehr bleiben. Bei jeder mit Zeitumkehr lässt man diese weg und multipliziert zusätzlich mit der Inversion.', 'Operations without time reversal stay. For each one with time reversal, drop it and multiply by inversion as well.')),
      box('B', p('Von jeder Operation nimmt man sie selbst oder ihr Produkt mit der Inversion: ohne Zeitumkehr das, was eine reine Drehung ist, mit Zeitumkehr das, was eine Drehinversion (auch Spiegelung, Inversion) ist.', 'For each operation take either itself or its product with inversion: without time reversal the one that is a pure rotation, with time reversal the one that is a roto-inversion (including reflection, inversion).'))], 'two')
    + example(`${sym("-3'm'")}: A = ${sym('32')}, B = ${sym('-3m')}. Die Zuordnung zu den c-Tensoren steht unter «So liest man die Tabellen».`, `${sym("-3'm'")}: A = ${sym('32')}, B = ${sym('-3m')}. Which c-tensor uses which is listed under “How to read the tables”.`);

  const piezo = findEffect('piezo');
  const ansichten =
    p('Ein Tensor lässt sich auf vier Arten zeigen: Matrix und Punktdiagramm ab Rang 2, die Gleichung bei den Effekten. Was es für den gewählten Tensor nicht gibt, ist ausgegraut.', 'A tensor can be shown in four ways: matrix and dot diagram from rank 2, equations for effects. What does not exist for the chosen tensor is greyed out.')
    + `<h3>${hicon('list')}${L('Komponenten', 'Components')}</h3>`
    + p('Jede Komponente einzeln, in Blöcken. «Nullen ausblenden» lässt die verschwindenden weg.', 'Every component by itself, in blocks. “Hide zeros” leaves out the vanishing ones.')
    + `<h3>${hicon('voigt')}Matrix</h3>`
    + p('Die Zeile nennt den ersten Index oder das erste Indexpaar, die Spalte die übrigen. Ein symmetrisches Paar wird zu einer Zahl von 1 bis 6 (siehe «Indexsymmetrie und Voigt»). Die Einträge sind die Tensorkomponenten selbst.',
      'The row names the first index or index pair, the column the others. A symmetric pair becomes a number from 1 to 6 (see “Index symmetry and Voigt”). The entries are the tensor components themselves.')
    + `<h3>${hicon('equation')}${L('Gleichung', 'Equation')}</h3>`
    + p(`Die Gleichung des Effekts, Komponente für Komponente ausgeschrieben. Über doppelte Indizes ist summiert. Weil ${tex('T_{xy}')} und ${tex('T_{yx}')} gleich sind, erscheint ein solcher Term zweimal, also mit dem Faktor 2; die Komponenten selbst sind nicht umdefiniert. ${tex('e_{ij}')} ist der Verzerrungstensor (die technische Scherung ist ${tex('\\gamma_{xy}=2e_{xy}')}), ${tex('\\alpha_i')} sind die Richtungskosinus der Magnetisierung. Konstante Anteile stehen am Anfang der Zeile.`,
      `The equation of the effect, written out component by component. Repeated indices are summed. Since ${tex('T_{xy}')} and ${tex('T_{yx}')} are equal, such a term appears twice, hence with a factor of 2; the components themselves are not redefined. ${tex('e_{ij}')} is the strain tensor (engineering shear is ${tex('\\gamma_{xy}=2e_{xy}')}), ${tex('\\alpha_i')} are the direction cosines of the magnetisation. Constant parts come first in the line.`)
    + example(`Piezoelektrizität in ${sym('32')}:`, `Piezoelectricity in ${sym('32')}:`)
    + viewEquation(formFromIndex(D.tensor['32']?.[piezo.key] ?? -1, 3), piezo);

  // Shows the app’s own diagram; the sentences above it only say what its legend does not.
  const punkte =
    p('Das Punktdiagramm zeigt die Matrix als Muster, angelehnt an die Darstellung nach Nye, die auch die International Tables, Vol. D, verwenden: welche Komponenten verschwinden und welche zusammenhängen. Die Zeile nennt den ersten Index oder das erste Indexpaar, die Spalte die übrigen. Sind die beiden Indexpaare vertauschbar, wie bei der Elastizität, ist die Matrix symmetrisch, und das Diagramm zeigt nur das obere Dreieck.',
      'The dot diagram shows the matrix as a pattern, following Nye’s representation, which International Tables Vol. D also uses: which components vanish and which are related. The row names the first index or index pair, the column the others. If the two index pairs can be exchanged, as for elasticity, the matrix is symmetric and the diagram shows only the upper triangle.')
    + p('Antippen oder die Pfeiltasten zeigen die Beziehung eines Feldes. Die Zeichen nennt die Legende unter dem Diagramm. Kein Diagramm gibt es bei Tensoren vierten Ranges ohne Paarsymmetrie (9 × 9 Komponenten) und dort, wo Komponenten Summen anderer sind.',
      'Tapping or the arrow keys show the relation of a cell. The legend below the diagram names the marks. There is no diagram for tensors of rank four without pair symmetry (9 × 9 components) or where components are sums of others.')
    + example(`Elastizität ${tex('C_{ijkl}')} in ${sym('6/mmm')}:`, `Elasticity ${tex('C_{ijkl}')} in ${sym('6/mmm')}:`)
    + viewDots(formFromIndex(D.tensor['6/mmm']['4.P.E.SymmetricPairsExchangeable'], 4), 'C');

  const symbole =
    p('Die App benennt die Gruppen wie Birss nach <b>Hermann–Mauguin</b> und nennt daneben die Symbole nach Schoenflies und Shubnikov.', 'As Birss does, the app names groups by <b>Hermann–Mauguin</b> symbols and gives the Schoenflies and Shubnikov symbols as well.')
    + `<h3>Hermann–Mauguin</h3>`
    + boxes([
      box(L('Drehachse', 'Rotation axis'), p('Die Zahl nennt die Zähligkeit.', 'The number gives the order.'), tex('4')),
      box(L('Drehinversionsachse', 'Roto-inversion axis'), p('Drehung mit anschliessender Inversion.', 'A rotation followed by inversion.'), sym('-4')),
      box(L('Spiegelebene', 'Mirror plane'), p('Angegeben durch die Richtung ihrer Normale.', 'Given by the direction of its normal.'), tex('m')),
      box(L('Achse mit Ebene', 'Axis with plane'), p('Spiegelebene senkrecht zur Achse.', 'A mirror plane perpendicular to the axis.'), sym('4/m'))], 'two')
    + p('Die Stellen des Symbols gehören zu Richtungen:', 'The positions in the symbol belong to directions:')
    + tab([L('Kristallsystem', 'Crystal system'), L('1. Stelle', '1st position'), L('2. Stelle', '2nd position'), L('3. Stelle', '3rd position')], [
      [L('Monoklin', 'Monoclinic'), tex('z'), '', ''],
      [L('Orthorhombisch', 'Orthorhombic'), tex('x'), tex('y'), tex('z')],
      [L('Tetragonal, trigonal, hexagonal', 'Tetragonal, trigonal, hexagonal'), tex('z'), L(`${tex('y')} und gleichwertige`, `${tex('y')} and equivalent`), L('die Richtungen dazwischen', 'the directions in between')],
      [L('Kubisch', 'Cubic'), L('Würfelkanten', 'cube edges'), L('Raumdiagonalen', 'body diagonals'), L('Flächendiagonalen', 'face diagonals')]])
    + p(`Operationen mit Zeitumkehr sind markiert, z. B. ${sym("4'mm'")}.`, `Operations with time reversal are marked, e.g. ${sym("4'mm'")}.`)
    + `<h3>Schoenflies</h3>`
    + p(`Der Buchstabe nennt die Familie: ${tex('C_n')} eine ${tex('n')}-zählige Achse, ${tex('D_n')} dazu zweizählige Achsen senkrecht dazu, ${tex('S_n')} eine Drehspiegelachse, ${tex('T')} und ${tex('O')} die Drehgruppen von Tetraeder und Oktaeder. Indizes: ${tex('h')} Spiegelebene senkrecht zur Hauptachse, ${tex('v')} Spiegelebenen, die sie enthalten, ${tex('d')} Spiegelebenen zwischen den zweizähligen Achsen, ${tex('i')} Inversion, ${tex('s')} nur eine Spiegelebene.`,
      `The letter gives the family: ${tex('C_n')} one ${tex('n')}-fold axis, ${tex('D_n')} with 2-fold axes perpendicular to it, ${tex('S_n')} a rotoreflection axis, ${tex('T')} and ${tex('O')} the rotation groups of tetrahedron and octahedron. Subscripts: ${tex('h')} mirror plane perpendicular to the principal axis, ${tex('v')} mirror planes containing it, ${tex('d')} mirror planes between the 2-fold axes, ${tex('i')} inversion, ${tex('s')} a single mirror plane only.`)
    + `<h3>Shubnikov</h3>`
    + p('Das Symbol setzt sich aus Achsen (Zahlen) und Ebenen (m) zusammen: «:» heisst senkrecht zueinander, «·» parallel (die Ebene enthält die Achse), «/» schräg. Ein Überstrich bezeichnet hier eine <b>Drehspiegelachse</b>, nicht wie bei Hermann–Mauguin eine Drehinversion: Das Symbol für die Inversion ist deshalb eine überstrichene 2.',
      'The symbol is made of axes (numbers) and planes (m): “:” means perpendicular to each other, “·” parallel (the plane contains the axis), “/” inclined. An overbar here denotes a <b>rotoreflection axis</b>, not a roto-inversion as in Hermann–Mauguin: the symbol for inversion is therefore a barred 2.');

  const ref =
    `<div class="panel">R. R. Birss, <i>Symmetry and Magnetism</i>, ${L('2. Auflage', '2nd edition')}, North-Holland, Amsterdam, 1966</div>`
    + `<h3>${L('Wo was im Buch steht', 'Where to find it in the book')}</h3>`
    + tab(WHERE_HEAD(), WHERE.map(([de, en, ch, sec]) => [L(de, en), String(ch), sec]))
    + `<h3>${L('Weiterführende Literatur', 'Further reading')}</h3>`
    + boxes([
      `<a class="box" href="https://doi.org/10.1107/97809553602060000113" target="_blank" rel="noopener"><h4>International Tables for Crystallography, Vol. D ↗</h4><p>${L('Physikalische Eigenschaften von Kristallen', 'Physical properties of crystals')}</p></a>`,
      `<a class="box" href="https://doi.org/10.1002/9783527621156" target="_blank" rel="noopener"><h4>Physical Properties of Crystals ↗</h4><p>S. Haussühl, Wiley-VCH, 2007: ${L('Tensoreigenschaften und ihre Messung, Effekt für Effekt', 'tensor properties and how to measure them, effect by effect')}</p></a>`,
      box('Physical Properties of Crystals', `<p><i>Their Representation by Tensors and Matrices</i>. J. F. Nye, Oxford University Press, 1957 (${L('Nachdruck', 'reprint')} 1985): ${L('Tensoren und Matrizen, Voigt-Notation, Schemata der Matrizen', 'tensors and matrices, Voigt notation, schemes of the matrices')}</p>`),
      `<a class="box" href="https://doi.org/10.1107/97809553602060000114" target="_blank" rel="noopener"><h4>International Tables for Crystallography, Vol. A ↗</h4><p>${L('Punktgruppen und ihre Symbole', 'Point groups and their symbols')}</p></a>`,
      box('Fundamentals of Crystal Physics', `<p>Yu. I. Sirotin, M. P. Shaskol’skaya, Mir, 1982: ${L('Tensoreigenschaften von Kristallen', 'tensor properties of crystals')}</p>`),
      box('Colored Symmetry', `<p>A. V. Shubnikov, N. V. Belov ${L('u. a.', 'and others')}, Pergamon, 1964: ${L('Antisymmetrie und farbige Symmetrie, Herkunft der schwarz-weissen Gruppen', 'antisymmetry and coloured symmetry, the origin of the black-and-white groups')}</p>`),
      box('Shubnikovskie gruppy', `<p>V. A. Koptsik, ${L('Universitätsverlag Moskau', 'Moscow University Press')}, 1966 (${L('russisch', 'in Russian')}): ${L('Handbuch zu Symmetrie und physikalischen Eigenschaften der Kristallstrukturen', 'handbook on symmetry and physical properties of crystal structures')}</p>`)], 'two');

  const groups = [
    [L('Einstieg', 'Start'), [['overview', L('Überblick', 'Overview'), ueberblick], ['app', L('Die App bedienen', 'Using the app'), bedienen, 'list'], ['read', L('So liest man die Tabellen', 'How to read the tables'), lesen]]],
    [L('Darstellungen', 'Views'), [['views', L('Komponenten, Matrix, Gleichung', 'Components, matrix, equation'), ansichten, 'equation'], ['dots', L('Punktdiagramm', 'Dot diagram'), punkte]]],
    [L('Schreibweise', 'Notation'), [['notation', L('Komponenten', 'Components'), schreib], ['symbols', L('Gruppensymbole', 'Group symbols'), symbole, 'crystal'], ['ops', L('Symmetrieoperationen', 'Symmetry operations'), ops], ['axes', L('Lage der Achsen', 'Reference axes'), achsen], ['compare', L('Birss und International Tables', 'Birss and International Tables'), birss]]],
    [L('Grundlagen', 'Background'), [['basics', L('Symmetrie und Tensoren', 'Symmetry and tensors'), begriffe], ['effects', L('Die Effekte', 'The effects'), effekte, 'effect'], ['transport', L('Transportgrössen', 'Transport properties'), transport, 'topicT'], ['voigt', L('Indexsymmetrie und Voigt', 'Index symmetry and Voigt'), voigt], ['vanish', L('Wann ein Tensor verschwindet', 'When a tensor vanishes'), null_], ['kinds', L('Magnetische Punktgruppen', 'Magnetic point groups'), arten, 'magnet']]],
    [L('Referenz', 'Reference'), [['book', L('Buch und Literatur', 'Book and literature'), ref], ['errata', L('Korrigierte Druckfehler', 'Corrected misprints'), druckfehler, 'check']]]
  ];
  let i = 0, nav = '', body = '';
  for (const [group, sections] of groups) {
    nav += `<p>${group}</p>`;
    body += `<h2 class="helpgroup">${group}</h2>`;
    for (const [id, title, content, icon = id] of sections) {
      nav += `<button data-toc="${i}">${hicon(icon)}<span>${title}</span></button>`;
      body += `<div class="card help" id="help-${i}" data-sec="${id}"><h2>${hicon(icon)}${title}</h2>${content}</div>`;
      i += 1;
    }
  }
  return `<div class="split open helppage"><aside class="card side"><nav class="toc" aria-label="${L('Inhalt', 'Contents')}">${nav}</nav></aside><section class="sheet"><div class="helphead"><h1>${L('Hilfe', 'Help')}</h1><p>${L('Was die App zeigt, wie man die Tabellen liest und was dahinter steht.', 'What the app shows, how to read the tables and what is behind them.')}</p></div>${body}<p class="muted small">${L('Entwurf der Hilfe, fachlich noch nicht freigegeben.', 'Draft of the help, subject matter not yet approved.')}</p></section></div>`;
}
