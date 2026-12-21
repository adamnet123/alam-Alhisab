import { describe, expect, it } from 'vitest';
import { makeQuestion, type Grade, type Operation } from '../src/data';

const ops: Operation[] = ['geometry', 'measurement', 'data', 'numbers', 'fractions', 'shapes'];
const grades: Grade[] = [3, 4, 5, 6];

describe('topic generators', () => {
  it.each(ops)('%s gives valid integer answers at every grade and level', op => {
    for (const g of grades) for (let lvl = 1; lvl <= 5; lvl++) for (let i = 0; i < 40; i++) {
      const q = makeQuestion(op, g, lvl);
      expect(Number.isInteger(q.answer)).toBe(true);
      if (op !== 'numbers') expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.prompt.length).toBeGreaterThan(5);
      expect(q.explanation).toContain(String(q.answer));
    }
  });

  it('average answer is the mean of the three numbers in the prompt', () => {
    let checked = 0;
    for (let i = 0; i < 300; i++) {
      const q = makeQuestion('data', 4, 2);
      const m = q.prompt.match(/ما متوسط الأعداد (\d+) و(\d+) و(\d+)؟/);
      if (!m) continue;
      checked++;
      const [x, y, c] = m.slice(1).map(Number);
      expect((x + y + c) / 3).toBe(q.answer);
    }
    expect(checked).toBeGreaterThan(0);
  });
});

describe('numbers and fractions', () => {
  it('place value answer matches the digit position', () => {
    for (let i = 0; i < 200; i++) {
      const q = makeQuestion('numbers', 3, 1);
      const m = q.prompt.match(/في العدد (\d+)، ما قيمة الرقم (\d+)؟/);
      if (!m) continue;
      const [n, d] = m.slice(1);
      if (n.split(d).length - 1 !== 1) continue; // الرقم المتكرر يحتاج موقعاً محدداً
      const pos = n.indexOf(d);
      expect(q.answer).toBe(Number(d) * [100, 10, 1][pos]);
    }
  });
  it('equivalent fraction keeps the same value', () => {
    for (let i = 0; i < 200; i++) {
      const q = makeQuestion('fractions', 4, 2);
      const m = q.prompt.match(/^(\d+)\/(\d+) = (\d+)\//);
      if (!m) continue;
      const [, a, b, a2] = m!.map(Number);
      expect(a / b).toBeCloseTo(a2 / q.answer, 10);
    }
  });
});
