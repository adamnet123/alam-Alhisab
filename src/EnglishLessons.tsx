import { useState } from 'react';
import { Check, ChevronLeft, RotateCcw } from 'lucide-react';
import data from './curriculum/grade4-english-lessons.json';

type Step = { title: string; text: string; table?: { headers: string[]; rows: string[][] } };
type Example = { question: string; solution: string };
type Practice = { question: string; answer: string };
type Lesson = {
  id: string; title: string; titleAr: string; symbol?: string; bookPage: number; unit: string; semester: number; goal: string;
  steps: Step[]; examples: Example[]; practice: Practice[];
  methods?: { name: string; steps: Step[] }[];
  story?: { title: string; text: string; meaning: string };
  writing?: { prompt: string; model: string };
  mastery: { passCount: number; outOf: number; onFail: string };
};

const LESSONS: Lesson[] = data as Lesson[];
const SEMESTER_NAME: Record<number, string> = { 1: 'الفصل الدراسي الأول', 2: 'الفصل الدراسي الثاني' };
const PROGRESS_KEY = 'sara-english-progress-v1';
type Progress = Record<string, { passed: boolean; best: number }>;

const AR = '٠١٢٣٤٥٦٧٨٩';
const toAr = (n: number | string) => String(n).replace(/[0-9]/g, d => AR[Number(d)]);
// تطبيع الإجابة للمقارنة: حروف صغيرة، بدون علامات ترقيم أو مسافات زائدة
const norm = (s: string) =>
  s.replace(/[٠-٩]/g, d => String(AR.indexOf(d)))
    .replace(/[.,!?؟'’]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

function loadProgress(): Progress {
  try { return JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}'); } catch { return {}; }
}
function saveProgress(p: Progress) { localStorage.setItem(PROGRESS_KEY, JSON.stringify(p)); }

// الإجابة صحيحة إذا طابقت أي إجابة مقبولة داخل الإجابة المكتوبة (مثل "on / at" أو "Sounds good")
function isCorrect(given: string, expected: string): boolean {
  const g = norm(given);
  if (!g) return false;
  const options = expected.split(' / ').map(norm);
  return options.some(o => o === g);
}

// نطق النص الإنجليزي بصوت المتصفح (بدون إعداد خارجي)
function speakEnglish(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-GB';
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
}

export default function EnglishLessons() {
  const [openId, setOpenId] = useState<string | null>(null);
  const [progress, setProgress] = useState<Progress>(loadProgress);
  const lesson = LESSONS.find(l => l.id === openId) || null;

  if (!lesson) {
    return (
      <section className="page-card">
        <div className="eyebrow">الصف الرابع · الإنجليزية</div>
        <h1>دروس الإنجليزية</h1>
        <p className="lead">اختر الدرس، واتبع الخطوات بالترتيب، ثم حل التمارين. تحتاج إلى الإجابة الصحيحة في أغلب التمارين لتتقدم.</p>
        {[1, 2].map(sem => {
          const semLessons = LESSONS.filter(l => l.semester === sem);
          const units = [...new Set(semLessons.map(l => l.unit))];
          return (
            <div key={sem}>
              <h2 style={{ marginTop: 18 }}>{SEMESTER_NAME[sem]}</h2>
              {units.map(unit => (
                <div key={unit}>
                  <h3 style={{ fontSize: 16, marginTop: 12 }}>الوحدة: {unit}</h3>
                  <div className="library-list">
                    {semLessons.filter(l => l.unit === unit).map(l => {
                      const done = progress[l.id]?.passed;
                      return (
                        <button key={l.id} onClick={() => setOpenId(l.id)}>
                          <span>{toAr(LESSONS.indexOf(l) + 1)}</span>
                          <b>{l.symbol ? `${l.symbol} ` : ''}{l.titleAr}</b>
                          <small>{done ? 'تم الإتقان ✓' : `ص ${toAr(l.bookPage)} في الكتاب`}</small>
                          <ChevronLeft size={17} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </section>
    );
  }

  return (
    <EnglishLessonView
      key={lesson.id}
      lesson={lesson}
      onBack={() => setOpenId(null)}
      onResult={(passed, best) => {
        const prev = loadProgress();
        const next = { ...prev, [lesson.id]: { passed: passed || (prev[lesson.id]?.passed ?? false), best: Math.max(best, prev[lesson.id]?.best ?? 0) } };
        saveProgress(next);
        setProgress(next);
      }}
    />
  );
}

function StoryCard({ story }: { story: { title: string; text: string; meaning: string } }) {
  const [showMeaning, setShowMeaning] = useState(false);
  return (
    <div className="question-card">
      <div className="eyebrow">قصة قصيرة</div>
      <h2 style={{ fontSize: 18 }}>{story.title}</h2>
      <p dir="ltr" style={{ textAlign: 'left', lineHeight: 1.9 }}>{story.text}</p>
      <button className="soft-btn" onClick={() => speakEnglish(story.text)}>🔊 استمع</button>{' '}
      <button className="soft-btn" onClick={() => setShowMeaning(!showMeaning)}>{showMeaning ? 'إخفاء المعنى' : 'معنى القصة بالعربية'}</button>
      {showMeaning && <p style={{ marginTop: 10 }}>{story.meaning}</p>}
    </div>
  );
}

function WritingCard({ writing }: { writing: { prompt: string; model: string } }) {
  const [showModel, setShowModel] = useState(false);
  return (
    <div className="question-card">
      <div className="eyebrow">مهمة كتابة</div>
      <p>{writing.prompt}</p>
      <button className="soft-btn" onClick={() => speakEnglish(writing.model)}>🔊 استمع</button>{' '}
      <button className="soft-btn" onClick={() => setShowModel(!showModel)}>{showModel ? 'إخفاء النموذج' : 'عرض نموذج للمقارنة'}</button>
      {showModel && <p dir="ltr" style={{ textAlign: 'left', lineHeight: 1.9, marginTop: 10 }}>{writing.model}</p>}
    </div>
  );
}

function EnglishLessonView({ lesson, onBack, onResult }: {
  lesson: Lesson; onBack: () => void; onResult: (passed: boolean, correct: number) => void;
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [methodIdx, setMethodIdx] = useState(0);
  const steps = methodIdx === 0 ? lesson.steps : (lesson.methods?.[methodIdx - 1]?.steps ?? lesson.steps);
  const [phase, setPhase] = useState<'learn' | 'practice'>('learn');
  const [answers, setAnswers] = useState<string[]>(() => lesson.practice.map(() => ''));
  const [checked, setChecked] = useState(false);
  const [showExamples, setShowExamples] = useState(false);

  const correct = lesson.practice.filter((p, i) => isCorrect(answers[i], p.answer)).length;
  const passed = correct >= lesson.mastery.passCount;
  const step = steps[stepIdx];

  if (phase === 'learn') {
    return (
      <section className="page-card">
        <button className="soft-btn" onClick={onBack}><ChevronLeft size={16} /> رجوع إلى الدروس</button>
        <div className="eyebrow">الوحدة: {lesson.unit} · ص {toAr(lesson.bookPage)} في الكتاب</div>
        <h1>{lesson.symbol ? `${lesson.symbol} ` : ''}{lesson.titleAr}</h1>
        <p className="lead"><b>الهدف:</b> {lesson.goal}</p>
        {lesson.methods && lesson.methods.length > 0 && (
          <div className="help-row" style={{ flexWrap: 'wrap' }}>
            {['الطريقة الأساسية', ...lesson.methods.map(m => m.name)].map((name, i) => (
              <button
                key={i}
                className={i === methodIdx ? 'primary-btn' : 'soft-btn'}
                onClick={() => { setMethodIdx(i); setStepIdx(0); }}
              >{name}</button>
            ))}
          </div>
        )}
        {lesson.story && <StoryCard story={lesson.story} />}
        <div className="question-card">
          <div className="eyebrow">الخطوة {toAr(stepIdx + 1)} من {toAr(steps.length)}</div>
          <h2 style={{ fontSize: 18 }}>{step.title}</h2>
          <p>{step.text}</p>
          {step.table && (
            <table className="lesson-table">
              <thead><tr>{step.table.headers.map(h => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>{step.table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
            </table>
          )}
          <div className="help-row">
            <button className="soft-btn" disabled={stepIdx === 0} onClick={() => setStepIdx(stepIdx - 1)}>السابق</button>
            {stepIdx < steps.length - 1
              ? <button className="primary-btn" onClick={() => setStepIdx(stepIdx + 1)}>التالي</button>
              : <button className="primary-btn" onClick={() => setPhase('practice')}>ابدأ التمارين</button>}
          </div>
        </div>
        {lesson.writing && <WritingCard writing={lesson.writing} />}
        <div className="question-card">
          <button className="soft-btn" onClick={() => setShowExamples(!showExamples)}>{showExamples ? 'إخفاء الأمثلة' : 'أمثلة محلولة'}</button>
          {showExamples && lesson.examples.map((e, i) => (
            <div key={i} style={{ marginTop: 10 }}>
              <p><b>مثال {toAr(i + 1)}:</b> {e.question}</p>
              <p><b>الحل:</b> {e.solution}</p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="page-card">
      <button className="soft-btn" onClick={() => setPhase('learn')}><ChevronLeft size={16} /> رجوع إلى الشرح</button>
      <h1>تمارين: {lesson.titleAr}</h1>
      <p className="lead">أجب عن كل سؤال، ثم اضغط "تحقق". تحتاج إلى {toAr(lesson.mastery.passCount)} إجابات صحيحة من {toAr(lesson.mastery.outOf)} لتتقن الدرس.</p>
      {lesson.practice.map((p, i) => (
        <div key={i} className="question-card" style={{ marginBottom: 10 }}>
          <p><b>{toAr(i + 1)}.</b> {p.question}</p>
          <input
            dir="ltr"
            value={answers[i]}
            onChange={e => { const a = [...answers]; a[i] = e.target.value; setAnswers(a); setChecked(false); }}
            placeholder="اكتب الإجابة بالإنجليزية أو العربية"
            style={{ width: '100%', padding: 8, borderRadius: 10 }}
          />
          {checked && (
            <p style={{ marginTop: 6, color: isCorrect(answers[i], p.answer) ? '#059669' : '#dc2626' }}>
              {isCorrect(answers[i], p.answer) ? <><Check size={14} /> إجابة صحيحة</> : <>الإجابة الصحيحة: {p.answer}</>}
            </p>
          )}
        </div>
      ))}
      <div className="help-row">
        <button className="primary-btn" onClick={() => { setChecked(true); onResult(correct >= lesson.mastery.passCount, correct); }}>تحقق</button>
        <button className="soft-btn" onClick={() => { setAnswers(lesson.practice.map(() => '')); setChecked(false); }}><RotateCcw size={14} /> إعادة</button>
      </div>
      {checked && (
        <div className="question-card" style={{ marginTop: 12 }}>
          <p><b>النتيجة:</b> {toAr(correct)} من {toAr(lesson.mastery.outOf)}</p>
          {passed
            ? <p>أحسنت! لقد أتقنت هذا الدرس.</p>
            : <p>{lesson.mastery.onFail}</p>}
        </div>
      )}
    </section>
  );
}
