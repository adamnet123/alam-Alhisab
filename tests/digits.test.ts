import { describe, it, expect } from 'vitest';
import { toLatinDigits } from '../src/digits';
describe('الأرقام الغربية', () => {
  it('يحوّل الأرقام الهندية إلى غربية', () => {
    expect(toLatinDigits('السؤال ١ من ١٠')).toBe('السؤال 1 من 10');
    expect(toLatinDigits('٤٨ و ٢٤')).toBe('48 و 24');
    expect(toLatinDigits('نص بلا أرقام')).toBe('نص بلا أرقام');
  });
});
