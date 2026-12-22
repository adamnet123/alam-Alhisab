// عرض الأرقام بالأرقام العربية الهندية (٠-٩) في كل الشاشات، وقبول الأرقام الغربية والهندية عند الكتابة.
const ARABIC_INDIC = '٠١٢٣٤٥٦٧٨٩';
const ARABIC_DIGIT_RE = /[٠-٩]/g;
const LATIN_DIGIT_RE = /[0-9]/g;

/** يحوّل أي أرقام إلى الأرقام العربية الهندية للعرض. */
export function toArabicDigits(s: string): string {
  return s.replace(LATIN_DIGIT_RE, d => ARABIC_INDIC[Number(d)]);
}

/** يحوّل الأرقام الهندية إلى غربية، لاستخدامها في الحساب والمقارنة فقط. */
export function toLatinDigits(s: string): string {
  return s.replace(ARABIC_DIGIT_RE, d => String(ARABIC_INDIC.indexOf(d)));
}

/** يقرأ رقماً مكتوباً بأي نوع من الأرقام. */
export function parseNum(s: string): number {
  return Number(toLatinDigits(s.trim()));
}

function fixNode(node: Node) {
  if (node.nodeType === Node.TEXT_NODE) {
    const t = node.nodeValue ?? '';
    const n = toArabicDigits(t);
    if (n !== t) node.nodeValue = n;
  } else if (node instanceof Element) {
    for (const attr of ['placeholder', 'aria-label', 'title', 'alt']) {
      const v = node.getAttribute(attr);
      if (v) { const n = toArabicDigits(v); if (n !== v) node.setAttribute(attr, n); }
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

export function installArabicDigits() {
  fixTree(document.body);
  const observer = new MutationObserver(records => {
    for (const r of records) {
      if (r.type === 'characterData') fixNode(r.target);
      else if (r.type === 'attributes') fixNode(r.target);
      r.addedNodes.forEach(n => fixTree(n));
    }
  });
  observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'aria-label', 'title', 'alt'] });
}
