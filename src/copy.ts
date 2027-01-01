// Copying. The underline is only drawn and would be lost when copying: another group would end up in the
// clipboard. So symbols go in as text, as in the data: 4'/m, -3'm'. Without this the browser would also double
// symbols without a prime (hidden MathML and visible setting).

export const plainTex = (t: string): string => t.replace(/\\bar (\w)/g, '\\bar{$1}').replace(/\\underline\{(\\bar\{[^{}]*\}|\\sigma|[^{}\\]*)\}/g, "$1'")
  .replace(/\\bar\{([^{}]*)\}/g, '-$1').replace(/\\pm ?/g, '±').replace(/\\sigma/g, 'σ').replace(/\\perp/g, '⊥')
  .replace(/\\parallel/g, ' ∥ ').replace(/\\cdot/g, '.').replace(/\\[,;]/g, ' ').replace(/[{}]/g, '').replace(/ +/g, ' ');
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
      k.replaceWith(use ? plain : k.querySelector('.katex-html')?.textContent.replace(/\u200b/g, '') || '');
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
