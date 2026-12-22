// عرض الأرقام بالأرقام الغربية (0-9) في كل الشاشات، وقبول الأرقام الهندية عند الكتابة.
const ARABIC_INDIC = '٠١٢٣٤٥٦٧٨٩';
const ARABIC_DIGIT_RE = /[٠-٩]/g;

export function toLatinDigits(s: string): string {
  return s.replace(ARABIC_DIGIT_RE, d => String(ARABIC_INDIC.indexOf(d)));
}

function fixNode(node: Node) {
  if (node.nodeType === Node.TEXT_NODE) {
    const t = node.nodeValue ?? '';
    const n = toLatinDigits(t);
    if (n !== t) node.nodeValue = n;
  } else if (node instanceof Element) {
    for (const attr of ['placeholder', 'aria-label', 'title', 'alt']) {
      const v = node.getAttribute(attr);
      if (v && ARABIC_DIGIT_RE.test(v)) node.setAttribute(attr, toLatinDigits(v));
      ARABIC_DIGIT_RE.lastIndex = 0;
    }
  }
}

function fixTree(root: Node) {
  fixNode(root);
  if (root instanceof Element || root instanceof Document) {
    const walker = document.createTreeWalker(root instanceof Document ? root.body : root, NodeFilter.SHOW_ALL);
    let n = walker.nextNode();
    while (n) { fixNode(n); n = walker.nextNode(); }
  }
}

export function installLatinDigits() {
  fixTree(document.body);
  const observer = new MutationObserver(records => {
    for (const r of records) {
      if (r.type === 'characterData') fixNode(r.target);
      else if (r.type === 'attributes') fixNode(r.target);
      r.addedNodes.forEach(n => fixTree(n));
    }
  });
  observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'aria-label', 'title', 'alt'] });
  // الكتابة بلوحة مفاتيح عربية: تُحوَّل الأرقام قبل أن يقرأها التطبيق
  window.addEventListener('input', e => {
    const t = e.target as HTMLInputElement | null;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') && ARABIC_DIGIT_RE.test(t.value)) {
      ARABIC_DIGIT_RE.lastIndex = 0;
      t.value = toLatinDigits(t.value);
    }
    ARABIC_DIGIT_RE.lastIndex = 0;
  }, true);
}
