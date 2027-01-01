// Copying. The underline is only drawn and would be lost when copying: another group would end up in the
// clipboard. So symbols go in as text, as in the data: 4'/m, -3'm'. Without this the browser would also double
// symbols without a prime (hidden MathML and visible setting). Other formulas are written out from their MathML,
// which has the reading order; the visible setting is built column by column.

export const plainTex = (t: string): string => t.replace(/\\bar (\w)/g, '\\bar{$1}').replace(/\\underline\{(\\bar\{[^{}]*\}|\\sigma|[^{}\\]*)\}/g, "$1'")
  .replace(/\\bar\{([^{}]*)\}/g, '-$1').replace(/\\pm ?/g, '±').replace(/\\sigma/g, 'σ').replace(/\\perp/g, '⊥')
  .replace(/\\parallel/g, ' ∥ ').replace(/\\cdot/g, '.').replace(/\\[,;]/g, ' ').replace(/[{}]/g, '').replace(/ +/g, ' ');
/** What mathText needs of a MathML element. */
export interface MathNode { localName: string; textContent: string | null; children: ArrayLike<MathNode> }

/** A formula as one line of text per row: fractions as a/b, indices after “_”, roots as √. */
export function mathText(node: MathNode): string {
  const parts = Array.from(node.children);
  const [first = '', second = '', third = ''] = parts.map(mathText);
  const group = (t: string) => (/^[\p{L}\p{N}√]+$/u.test(t) ? t : `(${t})`);
  switch (node.localName) {
    case 'annotation': return '';
    case 'mi': case 'mn': case 'mo': case 'mtext': return (node.textContent ?? '').replace(/\s/g, ' ').replace(/\u200b/g, '');
    case 'mspace': return ' ';
    case 'mfrac': return `${group(first)}/${group(second)}`;
    case 'msqrt': return `√${group(parts.map(mathText).join(''))}`;
    case 'msub': return `${first}_${second}`;
    case 'msup': // primes and degrees are written without “^”
      return second === '∘' ? `${first}°` : /^[′″]+$/.test(second) ? `${first}${second}` : `${first}^${second}`;
    case 'msubsup': return `${first}_${second}^${third}`;
    case 'mover': return second === '‾' || second === 'ˉ' ? `-${first}` : `${first}${second}`;
    case 'munder': return `${first}'`;
    case 'mtable': return parts.map(mathText).join('\n');
    case 'mtr': return parts.map(mathText).filter(Boolean).join(' ');
    default: return parts.map(mathText).join('');
  }
}

export function initCopy(): void {
  document.addEventListener('copy', (e) => {
    const s = document.getSelection();
    if (!s || s.isCollapsed) return;
    // A symbol cut by the selection counts as a whole.
    const r = s.getRangeAt(0).cloneRange();
    const whole = (n: Node) => (n instanceof Element ? n : n.parentElement)?.closest('.katex');
    const a = whole(r.startContainer), b = whole(r.endContainer);
    if (a) r.setStartBefore(a);
    if (b) r.setEndAfter(b);
    const box = document.createElement('div');
    box.append(r.cloneContents());
    let found = false; // the selection holds a formula: then the browser’s own copy would double it
    box.querySelectorAll('.katex').forEach((k) => {
      const t = k.querySelector('annotation')?.textContent || '';
      const plain = plainTex(t);
      // With a prime every symbol, without one only group symbols; other formulas stay as they look.
      const use = !plain.includes('\\') && (/\\(underline|bar)\b/.test(t) || /^\(?[0-9m/:.]+\)?$/.test(plain));
      found = true;
      const math = k.querySelector('math');
      const text = document.createElement('span');
      text.style.whiteSpace = 'pre'; // keeps the rows of an equation
      text.textContent = use || !math ? plain : mathText(math);
      k.replaceWith(text);
    });
    if (!found) return;
    box.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.append(box); // innerText needs the element in the document, otherwise the line breaks are missing
    const text = box.innerText.trim();
    box.remove();
    if (!e.clipboardData) return;
    e.clipboardData.setData('text/plain', text);
    e.preventDefault();
  });
}
