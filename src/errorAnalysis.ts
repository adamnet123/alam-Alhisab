// تحليل أخطاء الطالب: يحدد نوع الخطأ المحتمل من الإجابة الخاطئة، بدون خادم.
// يعتمد على نص المسألة (a op b = ؟) وعلى الإجابة الصحيحة والإجابة المُعطاة.

export type MistakeKey =
  | 'carry' | 'borrow' | 'added-instead' | 'multiplied-instead' | 'divided-instead'
  | 'place-value' | 'near-miss' | 'remainder';

export const MISTAKE_TITLES: Record<MistakeKey, string> = {
  carry: 'نسيان الحمل من خانة الآحاد',
  borrow: 'نسيان الاستلاف من خانة العشرات',
  'added-instead': 'الجمع بدل الطرح أو الضرب',
  'multiplied-instead': 'الضرب بدل القسمة',
  'divided-instead': 'القسمة بدل الضرب',
  'place-value': 'خطأ في مكان الصفر أو الخانة',
  'near-miss': 'قريب من الصحيح',
  remainder: 'تجاهل الباقي في القسمة',
};

export const MISTAKE_TIPS: Record<MistakeKey, string> = {
  carry: 'عندما يتجاوز مجموع الآحاد 9 احمل 1 إلى خانة العشرات، ثم أعد الجمع.',
  borrow: 'إذا كان رقم الآحاد في الأعلى أصغر، استلف 1 من العشرات وأضفه إلى الآحاد ثم اطرح.',
  'added-instead': 'انتبه لرمز العملية: الإشارة − تعني طرح والإشارة × تعني ضرب.',
  'multiplied-instead': 'القسمة توزيع على مجموعات متساوية. تحقق بأن ضرب الناتج في المقسوم عليه يعطي المقسوم.',
  'divided-instead': 'الضرب تكرار مجموعات. تحقق بأن الناتج في المقسوم عليه يعطي المقسوم.',
  'place-value': 'قارن عدد الأصفار والخانات: الخطأ بعشرة أضعاف غالباً ناتج عن صفر زائد أو ناقص.',
  'near-miss': 'اقتربت كثيراً! راجع الخانة الأخيرة فقط.',
  remainder: 'في القسمة مع باقٍ، الناتج الصحيح يحتوي الباقي، فتحقق من الباقي بعد الضرب والطرح.',
};

const PROMPT_RE = /(\d+)\s*([+−\-×÷])\s*(\d+)\s*=\s*؟/;

export function parseOperands(prompt: string): { a: number; op: string; b: number } | null {
  const m = prompt.match(PROMPT_RE);
  if (!m) return null;
  return { a: Number(m[1]), op: m[2], b: Number(m[3]) };
}

/** يحدد نوع الخطأ الأرجح، أو null إن لم يتوفر تفسير موثوق. */
export function diagnoseMistake(prompt: string, answer: number, given: number): MistakeKey | null {
  if (!Number.isFinite(given) || given === answer) return null;
  const p = parseOperands(prompt);
  if (p) {
    const { a, op, b } = p;
    if (op === '+' && a % 10 + b % 10 >= 10 && given === answer - 10) return 'carry';
    if ((op === '−' || op === '-') && a % 10 < b % 10 && given === answer + 10) return 'borrow';
    if ((op === '−' || op === '-') && given === a + b) return 'added-instead';
    if (op === '×' && given === a + b) return 'added-instead';
    if (op === '÷' && given === a * b) return 'multiplied-instead';
    if (op === '×' && given === a / b && Number.isInteger(a / b)) return 'divided-instead';
    if (op === '÷' && b > 0 && Number.isInteger(a / b) === false && given === Math.floor(a / b)) return 'remainder';
    if (op === '×' && (given * 10 === answer || given === answer * 10)) return 'place-value';
  }
  if (answer !== 0 && (given * 10 === answer || given === answer * 10)) return 'place-value';
  if (answer !== 0 && Math.abs(given - answer) / Math.abs(answer) <= 0.1) return 'near-miss';
  return null;
}
