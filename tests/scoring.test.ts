import { describe, it, expect } from 'vitest';
import { evaluate, levenshtein } from '../src/english/scoring';

describe('تقييم النطق', () => {
  it('يقبل الجملة الصحيحة كاملة', () => {
    const r = evaluate('I eat breakfast in the kitchen.', 'I eat breakfast in the kitchen');
    expect(r.passed).toBe(true);
    expect(r.score).toBe(1);
  });
  it('يحدد الكلمة الخاطئة بدقة', () => {
    const r = evaluate('I eat breakfast in the kitchen.', 'I eat brakfast in the chicken');
    expect(r.words.filter(w => !w.ok).map(w => w.word)).toEqual(['kitchen']);
    expect(r.words.find(w => w.word === 'breakfast')?.ok).toBe(true);
    expect(r.words.find(w => w.word === 'kitchen')?.ok).toBe(false);
  });
  it('يرفض الكلام غير المرتبط', () => {
    expect(evaluate('Good morning, Mom.', 'hello there').passed).toBe(false);
  });
  it('المسافة بين الكلمات', () => {
    expect(levenshtein('kitchen', 'kitchin')).toBe(1);
  });
});
