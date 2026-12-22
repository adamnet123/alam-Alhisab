// لوحة المعلم: محمية برقم سري بسيط، تعرض نتائج الطالب على هذا الجهاز وتصدّرها CSV
import { useState } from 'react';
import { MISTAKE_TITLES, type MistakeKey } from './errorAnalysis';

const TEACHER_PIN = '1234'; // قفل بسيط داخل المتصفح، وليس حماية قوية
const SKILL_LABELS: Record<string, string> = { addition: 'الجمع', subtraction: 'الطرح', multiplication: 'الضرب', division: 'القسمة', life: 'المسائل الحياتية', puzzle: 'التفكير المنطقي' };

export type TeacherData = {
  mistakes?: Partial<Record<string, number>>;
  grade: number; solved: number; correct: number; xp: number; timeMs?: number; mode?: string;
  skills: Record<string, { mastery?: number; attempts?: number; level?: number } | undefined>;
};

function toCsv(nick: string, d: TeacherData): string {
  const header = ['الاسم المستعار', 'الصف', 'المحاولات', 'الإجابات الصحيحة', 'الدقة %', 'الوقت (ثانية)', 'وضع التدريب', ...Object.values(SKILL_LABELS).map(l => `إتقان ${l} %`)];
  const accuracy = d.solved ? Math.round((d.correct / d.solved) * 100) : 0;
  const row = [nick, d.grade, d.solved, d.correct, accuracy, Math.round((d.timeMs ?? 0) / 1000), d.mode === 'test' ? 'اختبار قصير' : 'تدريب',
    ...Object.keys(SKILL_LABELS).map(k => d.skills[k]?.mastery ?? 0)];
  const esc = (v: unknown) => `"${String(v).replace(/"/g, '""')}"`;
  return [header, row].map(r => r.map(esc).join(',')).join('\n');
}

export default function TeacherPanel({ nick, data }: { nick: string; data: TeacherData }) {
  const [pin, setPin] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [wrong, setWrong] = useState(false);

  if (!unlocked) {
    return (
      <form className="page-card" dir="rtl" onSubmit={e => { e.preventDefault(); if (pin === TEACHER_PIN) { setUnlocked(true); setWrong(false); } else setWrong(true); }}>
        <h1>🔒 لوحة المعلم</h1>
        <p className="lead">أدخل الرقم السري للدخول.</p>
        <input type="password" inputMode="numeric" value={pin} onChange={e => setPin(e.target.value)} aria-label="الرقم السري"
          style={{ fontSize: 28, width: 180, textAlign: 'center', padding: 8 }} />
        <div><button className="primary-btn" type="submit">دخول</button></div>
        {wrong && <p style={{ color: '#c62828' }}>الرقم السري غير صحيح</p>}
      </form>
    );
  }

  const accuracy = data.solved ? Math.round((data.correct / data.solved) * 100) : 0;
  const seconds = Math.round((data.timeMs ?? 0) / 1000);
  const exportCsv = () => {
    const blob = new Blob(['\uFEFF' + toCsv(nick, data)], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'سجل-الدرجات.csv'; a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <section className="page-card" dir="rtl">
      <h1>📋 لوحة المعلم</h1>
      <p className="lead">نتائج هذا الجهاز. لعرض أكثر من طالب، يلزم خادم لحفظ النتائج (غير مفعّل بعد).</p>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 18 }}>
        <thead><tr>{['الاسم المستعار', 'الصف', 'الدقة', 'الوقت', 'الوضع'].map(h => <th key={h} style={{ border: '1px solid #cbd5e1', padding: 8 }}>{h}</th>)}</tr></thead>
        <tbody><tr>
          <td style={{ border: '1px solid #cbd5e1', padding: 8, textAlign: 'center' }}>{nick}</td>
          <td style={{ border: '1px solid #cbd5e1', padding: 8, textAlign: 'center' }}>{data.grade}</td>
          <td style={{ border: '1px solid #cbd5e1', padding: 8, textAlign: 'center' }}>{accuracy}%</td>
          <td style={{ border: '1px solid #cbd5e1', padding: 8, textAlign: 'center' }}>{seconds} ث</td>
          <td style={{ border: '1px solid #cbd5e1', padding: 8, textAlign: 'center' }}>{data.mode === 'test' ? 'اختبار قصير' : 'تدريب'}</td>
        </tr></tbody>
      </table>

      <h3>نسبة إتقان كل مهارة</h3>
      <ul>
        {Object.keys(SKILL_LABELS).map(k => <li key={k}>{SKILL_LABELS[k]}: {data.skills[k]?.mastery ?? 0}%</li>)}
      </ul>
      <h3>أكثر الأخطاء تكراراً</h3>
      {(() => {
        const entries = Object.entries(data.mistakes ?? {}).filter(([, n]) => (n ?? 0) > 0).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0)).slice(0, 3);
        return entries.length ? <ol>{entries.map(([k, n]) => <li key={k}>{MISTAKE_TITLES[k as MistakeKey] ?? k}: {n} مرة</li>)}</ol> : <p>لا توجد أخطاء مسجّلة بعد.</p>;
      })()}

      <button className="primary-btn" onClick={exportCsv}>📥 تصدير سجل الدرجات (CSV)</button>
    </section>
  );
}
