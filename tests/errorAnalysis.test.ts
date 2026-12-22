import { describe, it, expect } from 'vitest';
import { diagnoseMistake, parseOperands } from '../src/errorAnalysis';

describe('تحليل الأخطاء', () => {
  it('يقرأ المعاملات من نص المسألة', () => {
    expect(parseOperands('27 + 45 = ؟')).toEqual({ a: 27, op: '+', b: 45 });
    expect(parseOperands('8 × 7 = ؟')).toEqual({ a: 8, op: '×', b: 7 });
    expect(parseOperands('في محطة فضائية 5 عالماً')).toBeNull();
  });
  it('يكتشف نسيان الحمل', () => {
    // 27 + 45 = 72، والطالب كتب 62 (نسي حمل 1 من 7+5)
    expect(diagnoseMistake('27 + 45 = ؟', 72, 62)).toBe('carry');
  });
  it('لا يعدّ الحمل إن لم تتجاوز الآحاد 9', () => {
    expect(diagnoseMistake('21 + 32 = ؟', 53, 43)).toBeNull();
  });
  it('يكتشف الاستلاف الناقص', () => {
    // 52 − 27 = 25، والطالب كتب 35
    expect(diagnoseMistake('52 − 27 = ؟', 25, 35)).toBe('borrow');
  });
  it('يكتشف الجمع بدل الطرح والضرب بدل القسمة', () => {
    expect(diagnoseMistake('9 − 4 = ؟', 5, 13)).toBe('added-instead');
    expect(diagnoseMistake('12 ÷ 3 = ؟', 4, 36)).toBe('multiplied-instead');
  });
  it('يكتشف خطأ الصفر بعشرة أضعاف', () => {
    expect(diagnoseMistake('6 × 5 = ؟', 30, 3)).toBe('place-value');
    expect(diagnoseMistake('6 × 5 = ؟', 30, 300)).toBe('place-value');
  });
  it('يعيد null عندما يكون الإجابة صحيحة أو بلا تفسير', () => {
    expect(diagnoseMistake('6 × 5 = ؟', 30, 30)).toBeNull();
    expect(diagnoseMistake('6 × 5 = ؟', 30, 7)).toBeNull();
  });
});
