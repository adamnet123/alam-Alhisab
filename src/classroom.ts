// تخزين الفصل على الجهاز: الشارات والكؤوس، والواجبات، ورسائل المصمم.
// عند تشغيل الخادم تُنقل هذه البيانات إلى جداول Supabase (انظر supabase/schema.sql).

export type Badge = { points: number; cups: number; shields: number };
export type Badges = Record<string, Badge>;
export type Homework = { id: string; prompt: string; answer: string; choices: string[]; at: number };
export type HomeworkAnswer = { homeworkId: string; name: string; value: string; correct: boolean; at: number };
export type DesignerNote = { preset: string; from: 'student' | 'teacher'; at: number };

export const KEYS = {
  badges: 'sara-badges',
  homework: 'sara-homework',
  homeworkAnswers: 'sara-homework-answers',
  designer: 'sara-designer-notes',
};

export const DESIGNER_PRESETS = ['شكراً يا مصمم التطبيق', 'التطبيق ممتاز', 'أحب الألوان', 'أحب الأصوات', 'أقترح تحسيناً'];
export const DESIGNER_THANKS = ['❤️', '👏', '⭐', '🙏'];

export function loadJson<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
}
export function saveJson(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}

// تحديث الشارات بعد كل منافسة: نقاط لكل طالب، شارة درع لكل 3 إجابات صحيحة، كأس للفائز الأول
export function awardRound(results: { name: string; score: number; correct: number }[]): Badges {
  const badges = loadJson<Badges>(KEYS.badges, {});
  const top = [...results].sort((a, b) => b.score - a.score)[0];
  for (const r of results) {
    const b = badges[r.name] ?? { points: 0, cups: 0, shields: 0 };
    b.points += r.score;
    b.shields += Math.floor(r.correct / 3);
    if (top && r.name === top.name && r.score > 0) b.cups += 1;
    badges[r.name] = b;
  }
  saveJson(KEYS.badges, badges);
  return badges;
}

export function sendDesignerNote(note: DesignerNote) {
  const list = loadJson<DesignerNote[]>(KEYS.designer, []);
  saveJson(KEYS.designer, [note, ...list].slice(0, 100));
}
