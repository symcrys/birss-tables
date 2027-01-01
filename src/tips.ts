// Tooltips for terms and operations.
// Only for terms one does not know without the book: [German, English, section of the help].

import type { Generator } from './types.ts';

import { GENS } from './groups.ts';
import { L, tex } from './text.ts';

export const TIPS: Record<string, [string, string, string]> = {
  schoenflies: ['Schreibweise für Punktgruppen nach Schoenflies: Der Buchstabe nennt die Familie (C eine Achse, D zusätzlich zweizählige Querachsen, S Drehspiegelung, T Tetraeder, O Oktaeder). Der Index nennt Zähligkeit, Spiegelebenen oder Inversion.', 'Schoenflies notation for point groups: the letter gives the family (C one axis, D with 2-fold axes across it, S rotoreflection, T tetrahedron, O octahedron). The subscript gives the order, mirror planes or inversion.', 'symbols'],
  shubnikov: ['Schreibweise nach Shubnikov aus Achsen und Ebenen: „:“ heisst senkrecht, „·“ parallel, „/“ schräg zueinander. Ein Überstrich ist hier eine Drehspiegelung, nicht wie bei Hermann–Mauguin eine Drehinversion.', 'Shubnikov notation built from axes and planes: “:” means perpendicular, “·” parallel, “/” inclined to each other. An overbar is a rotoreflection here, not a roto-inversion as in Hermann–Mauguin.', 'symbols'],
  axes: ['Welche Symmetrieachsen entlang der kartesischen Achsen x, y, z liegen. Die Komponenten gelten in genau diesen Achsen.', 'Which symmetry axes lie along the Cartesian axes x, y, z. The components refer to exactly these axes.', 'axes'],
  kind: ['Farblos: ohne Zeitumkehr. Schwarz-weiss: Zeitumkehr kommt nur zusammen mit einer Drehung, Spiegelung oder Inversion vor.', 'Colourless: no time reversal. Black-and-white: time reversal occurs only together with a rotation, reflection or inversion.', 'kinds'],
  colourless: ['Die Zeitumkehr ist keine Symmetrie, auch nicht kombiniert. Solche Gruppen beschreiben magnetisch geordnete Kristalle.', 'Time reversal is not a symmetry, not even combined. Such groups describe magnetically ordered crystals.', 'kinds'],
  grey: ['Die Zeitumkehr ist für sich allein eine Symmetrie. Das ist die Gruppe eines unmagnetischen Kristalls; auch manche Antiferromagnete haben eine graue Gruppe.', 'Time reversal is a symmetry on its own. This is the group of a non-magnetic crystal; some antiferromagnets have a grey group too.', 'kinds'],
  blackwhite: ['Die Hälfte der Operationen kommt nur zusammen mit Zeitumkehr vor. Zeitumkehr allein ist keine Symmetrie.', 'Half of the operations occur only together with time reversal. Time reversal alone is not a symmetry.', 'kinds'],
  sub: ['Die Operationen der Gruppe ohne Zeitumkehr. Sie bilden die Hälfte der Gruppe.', 'The operations of the group without time reversal. They form half of the group.', 'kinds'],
  ab: ['Klassische Gruppen, bei denen man die c-Tensoren abliest. Welche der beiden gilt, hängt von polar oder axial und vom Rang ab.', 'Classical groups from which the c-tensors are read. Which of the two applies depends on polar or axial and on the rank.', 'kinds'],
  polar: ['Ein polarer Vektor wie das elektrische Feld verhält sich wie ein Pfeil: Die Inversion kehrt ihn um. Allgemein wechseln polare Tensoren von ungeradem Rang dabei das Vorzeichen, solche von geradem Rang bleiben gleich.', 'A polar vector such as the electric field behaves like an arrow: inversion reverses it. In general, polar tensors of odd rank change sign, those of even rank stay the same.', 'parity'],
  axial: ['Ein axialer Vektor wie das Magnetfeld verhält sich wie ein Drehsinn: Die Inversion lässt ihn gleich. Allgemein bleiben axiale Tensoren von ungeradem Rang dabei gleich, solche von geradem Rang wechseln das Vorzeichen.', 'An axial vector such as the magnetic field behaves like a sense of rotation: inversion leaves it the same. In general, axial tensors of odd rank stay the same, those of even rank change sign.', 'parity'],
  i: ['i-Tensor: bleibt unter Zeitumkehr gleich.', 'i-tensor: unchanged under time reversal.', 'basics'],
  c: ['c-Tensor: wechselt unter Zeitumkehr das Vorzeichen, wie die Magnetisierung. Beispiel: der magnetoelektrische Effekt.', 'c-tensor: changes sign under time reversal, like the magnetisation. Example: the magnetoelectric effect.', 'basics'],
  inv: ['Die Inversion kehrt einen polaren Vektor (elektrisches Feld) um, einen axialen (Magnetfeld) lässt sie gleich. Bei Tensoren kommt es auch auf den Rang an.', 'Inversion reverses a polar vector (electric field) and leaves an axial one (magnetic field) the same. For tensors it also depends on the rank.', 'parity'],
  time: ['i-Tensoren bleiben unter Zeitumkehr gleich, c-Tensoren wechseln das Vorzeichen.', 'i-tensors are unchanged under time reversal, c-tensors change sign.', 'basics'],
  intr: ['Indizes, die schon aus physikalischen Gründen vertauschbar sind, unabhängig vom Kristall.', 'Indices that can be exchanged for physical reasons alone, whatever the crystal.', 'voigt'],
  rot: ['Die Form gilt in gedrehten Achsen. Die App zeigt die Komponenten in den Achsen der Gruppe selbst.', 'The form holds in rotated axes. The app shows the components in the axes of the group itself.', 'rotated'],
  form: ['Ein Buchstabe von A bis U. Gleiche Formklasse heisst beim selben Rang gleiche Komponenten, in Klammern in gedrehten Achsen.', 'A letter from A to U. Same form class means same components at the same rank, in parentheses in rotated axes.', 'read']
};
export const term = (key: string, label: string): string => `<span class="term" tabindex="0" role="button" data-tip="${key}">${label}</span>`;
// Symmetry operations in words, from the notation of the data (e.g. “3(-2⊥)”, “±-4_z”).
export function opWords(o: string): string {
  if (o === '1') return L('Identität', 'Identity');
  if (o === '-1' || o === "-1'") return o === '-1' ? 'Inversion' : L('Inversion, kombiniert mit Zeitumkehr', 'Inversion combined with time reversal');
  const m = o.match(/^(?:(\d)\()?(±)?(-)?(\d)('?)(⊥)?(?:_(-?[xyz]+))?('?)\)?$/);
  if (!m) return '';
  const [, count, pm, bar, n, p1, perp, ax, p2] = m;
  const k = count ? +count * (pm ? 2 : 1) : pm ? 2 : 1;
  const many = k > 1;
  const fold = ({ 2: ['zweizählige', '2-fold'], 3: ['dreizählige', '3-fold'], 4: ['vierzählige', '4-fold'], 6: ['sechszählige', '6-fold'] } as Record<string, [string, string]>)[n ?? ''] ?? ['', ''];
  const what = bar && n === '2' ? [many ? 'Spiegelungen' : 'Spiegelung', many ? 'reflections' : 'reflection']
    : [`${fold[0]} ${bar ? 'Drehinversion' : 'Drehung'}${many ? 'en' : ''}`, `${fold[1]} ${bar ? 'roto-inversion' : 'rotation'}${many ? 's' : ''}`];
  const num = ({ 2: ['Zwei', 'Two'], 3: ['Drei', 'Three'], 4: ['Vier', 'Four'], 6: ['Sechs', 'Six'], 8: ['Acht', 'Eight'], 9: ['Neun', 'Nine'] } as Record<number, [string, string]>)[k] ?? ['', ''];
  const capital = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
  let text = many ? `${num[0]} ${what[0]}` : capital(what[0] ?? '');
  let en = many ? `${num[1]} ${what[1]}` : capital(what[1] ?? '');
  const axis = ax ? tex(ax.replace(/-([xyz])/g, '\\bar{$1}')) : '';
  const diag = ax ? ({ xy: tex('[110]'), '-xy': tex('[\\bar{1}10]') } as Record<string, string>)[ax] : undefined;
  if (ax && bar && n === '2') { text += ` an der Ebene senkrecht zu ${diag ? `der Diagonale ${diag}` : axis}`; en += ` in the plane perpendicular to ${diag ? `the diagonal ${diag}` : axis}`; }
  else if (ax) { text += ` um ${diag ? `die Diagonale ${diag}` : axis}`; en += ` about ${diag ? `the diagonal ${diag}` : axis}`; }
  else if (perp && bar) { text += ` an Ebenen, die ${tex('z')} enthalten`; en += ` in planes containing ${tex('z')}`; }
  else if (perp) { text += ` um Achsen senkrecht zu ${tex('z')}`; en += ` about axes perpendicular to ${tex('z')}`; }
  else if (count && n === '2') {
    const [de3, en3] = ({ 3: ['die Würfelachsen', 'the cube axes'], 6: ['die Flächendiagonalen', 'the face diagonals'], 9: ['Würfelachsen und Flächendiagonalen', 'cube axes and face diagonals'] } as Record<string, [string, string]>)[count] ?? ['', ''];
    if (de3 && bar) { text += ` an den Ebenen senkrecht zu ${count === '9' ? 'Würfelachsen und Flächendiagonalen' : count === '3' ? 'den Würfelachsen' : 'den Flächendiagonalen'}`; en += ` in the planes perpendicular to ${en3}`; }
    else if (de3) { text += ` um ${de3}`; en += ` about ${en3}`; }
  }
  else if (count && n === '3') { text += ' um die vier Raumdiagonalen'; en += ' about the four body diagonals'; }
  else if (count && n === '4') { text += ' um die drei Würfelachsen'; en += ' about the three cube axes'; }
  if (pm) { const deg = ({ 3: 120, 4: 90, 6: 60 } as Record<string, number>)[n ?? '']; text += `, ±${deg}°`; en += `, ±${deg}°`; }
  if (p1 || p2) { text += ', kombiniert mit Zeitumkehr'; en += ', combined with time reversal'; }
  return L(text, en);
}
export const genWords = (x: Generator): string => L(GENS[x.n]?.[1] ?? '', GENS[x.n]?.[2] ?? '').replace(/^./, (c) => c.toUpperCase()) + (x.tr ? L(', kombiniert mit Zeitumkehr', ', combined with time reversal') : '');
export function tipHtml(key: string): string {
  if (key.startsWith('op:')) return `<p>${opWords(key.slice(3))}</p><button class="more" data-help="ops">${L('Mehr in der Hilfe', 'More in the help')}</button>`;
  if (key.startsWith('gen:')) { const [, n, tr] = key.split(':'); return `<p>${genWords({ n: +n, tr: tr === '1' })}</p><button class="more" data-help="ops">${L('Mehr in der Hilfe', 'More in the help')}</button>`; }
  const [de, en, sec] = TIPS[key] ?? ['', '', ''];
  return `<p>${L(de, en)}</p>${sec ? `<button class="more" data-help="${sec}">${L('Mehr in der Hilfe', 'More in the help')}</button>` : ''}`;
}
/** Create the tooltip box and listen for pointing, tapping and the keyboard. Call once; returns how to hide it. */
export function initTips(): () => void {
  const box = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'tip', hidden: true }));
  box.setAttribute('role', 'tooltip');
  let tipFor: HTMLElement | null = null, pinnedNow = false, timer: ReturnType<typeof setTimeout> | undefined;

  function hide(): void {
    clearTimeout(timer);
    tipFor?.removeAttribute('aria-describedby');
    tipFor = null; pinnedNow = false; box.hidden = true;
  }
  function show(el: HTMLElement, pinned = false): void {
    clearTimeout(timer);
    if (!el.isConnected) return;
    tipFor?.removeAttribute('aria-describedby');
    tipFor = el; pinnedNow = pinned;
    box.innerHTML = tipHtml(el.dataset.tip ?? '');
    box.hidden = false;
    el.setAttribute('aria-describedby', 'tip');
    const r = el.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight;
    box.style.left = `${Math.max(8, Math.min(r.left + r.width / 2 - w / 2, document.documentElement.clientWidth - w - 8))}px`;
    box.style.top = `${r.bottom + 6 + h > innerHeight && r.top - 6 - h > 0 ? r.top - 6 - h : r.bottom + 6}px`;
  }
  const later = (fn: () => void, ms: number) => { clearTimeout(timer); timer = setTimeout(fn, ms); };
  const target = (e: Event): Element => e.target as Element;
  const inBox = (n: EventTarget | null): boolean => n instanceof Node && box.contains(n);

  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (inBox(e.target)) { clearTimeout(timer); return; }
    const el = target(e).closest<HTMLElement>('[data-tip]');
    if (el && el !== tipFor) later(() => show(el), 200);
    else if (el) clearTimeout(timer);
  });
  document.addEventListener('pointerout', (e) => {
    if (e.pointerType !== 'mouse' || pinnedNow || !target(e).closest('[data-tip], #tip')) return;
    if (e.relatedTarget instanceof Node && (box.contains(e.relatedTarget) || tipFor?.contains(e.relatedTarget))) return;
    later(hide, 250);
  });
  document.addEventListener('click', (e) => {
    if (inBox(e.target)) return;
    const el = target(e).closest<HTMLElement>('.term[data-tip], span.chip[data-tip]');
    if (!el) return hide();
    if (tipFor === el && pinnedNow) hide(); else show(el, true);
  });
  document.addEventListener('focusin', (e) => {
    const el = e.target as HTMLElement;
    if (el.matches('[data-tip]:focus-visible')) show(el);
  });
  document.addEventListener('focusout', (e) => {
    if (!pinnedNow && !inBox(e.relatedTarget) && target(e).matches('[data-tip]')) later(hide, 150);
  });
  document.addEventListener('keydown', (e) => {
    // Tab moves into the tooltip (“More in the help”) and back.
    const more = box.hidden ? null : box.querySelector<HTMLElement>('.more');
    if (e.key === 'Tab' && more && !e.shiftKey && e.target === tipFor) { e.preventDefault(); more.focus(); return; }
    if (e.key === 'Tab' && more && e.shiftKey && e.target === more) { e.preventDefault(); tipFor?.focus(); return; }
    // Onwards from the link: continue after the term, and close the tooltip.
    if (e.key === 'Tab' && more && e.target === more) { tipFor?.focus(); hide(); return; }
    if (e.key === 'Escape') hide();
    else if ((e.key === 'Enter' || e.key === ' ') && target(e).matches('.term, span.chip[data-tip]')) { e.preventDefault(); show(e.target as HTMLElement, true); }
  });
  addEventListener('scroll', (e) => { if (!inBox(e.target)) hide(); }, true);
  addEventListener('resize', hide);
  return hide;
}
