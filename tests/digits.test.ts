import { describe, it, expect } from 'vitest';
import { toArabicDigits, toLatinDigits, parseNum } from '../src/digits';
describe('الأرقام العربية الهندية', () => {
  it('يعرض الأرقام بالعربية الهندية', () => {
    expect(toArabicDigits('السؤال 1 من 10')).toBe('السؤال ١ من ١٠');
    expect(toArabicDigits('نص بلا أرقام')).toBe('نص بلا أرقام');
  });
  it('يقرأ الأرقام المكتوبة بأي نوع', () => {
    expect(toLatinDigits('١٠')).toBe('10');
    expect(parseNum('١٠')).toBe(10);
    expect(parseNum(' 48 ')).toBe(48);
  });
});
