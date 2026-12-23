import { useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Lightbulb, RotateCcw } from 'lucide-react';
import index from './curriculum/grade4-math.json';
import part1 from './curriculum/grade4-math-lessons.json';
import part2 from './curriculum/grade4-math-lessons-2.json';
import part3 from './curriculum/grade4-math-lessons-3.json';
import { VisualBlock, STEP_VISUALS, METHODS, type Method } from './Visuals';

const PREF_KEY = 'sara-method-pref-v1';

function MethodPicker({ lessonId, methods }: { lessonId: string; methods: Method[] }) {
  const [chosen, setChosen] = useState<number | null>(null);
  const [best, setBest] = useState<number | null>(() => {
    try { const p = JSON.parse(localStorage.getItem(PREF_KEY) || '{}'); return typeof p[lessonId] === 'number' ? p[lessonId] : null; } catch { return null; }
  });
  const pick = (i: number) => setChosen(i);
  const keep = (i: number) => {
    let p: Record<string, number> = {};
    try { p = JSON.parse(localStorage.getItem(PREF_KEY) || '{}'); } catch { /* ignore */ }
    p[lessonId] = i;
    localStorage.setItem(PREF_KEY, JSON.stringify(p));
    setBest(i);
  };
  return (
    <div className="question-card">
      <div className="eyebrow">اختر الطريقة الأسهل لك</div>
      <p className="lead">كل طريقة تشرح الدرس نفسه بشكل مختلف. جرّب أكثر من طريقة، ثم اختر التي تفهمها أسرع.</p>
      <div className="help-row">
        {methods.map((m, i) => (
          <button key={m.name} className={chosen === i ? 'primary-btn' : 'soft-btn'} onClick={() => pick(i)}>
            {m.name}{best === i ? ' ⭐' : ''}
          </button>
        ))}
      </div>
      {chosen !== null && (
        <div style={{ marginTop: 12 }}>
          <p><b>{methods[chosen].name}:</b> {methods[chosen].text}</p>
          {(methods[chosen].visuals ?? []).map((v, i) => <VisualBlock key={i} spec={v} />)}
          {methods[chosen].table && (
            <table className="lesson-table">
              <thead><tr>{methods[chosen].table!.headers.map(h => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>{methods[chosen].table!.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
            </table>
          )}
          <button className="soft-btn" onClick={() => keep(chosen)}>هذه طريقتي المفضلة ⭐</button>
        </div>
      )}
    </div>
  );
}

type Step = { title: string; text: string; table?: { headers: string[]; rows: string[][] } };
type Example = { question: string; solution: string };
type Practice = { question: string; answer: string };
type Lesson = {
  id: string; title: string; bookPage: number; goal: string;
  steps: Step[]; examples: Example[]; practice: Practice[];
  mastery: { passCount: number; outOf: number; onFail: string };
};

const LESSONS: Lesson[] = [
  ...(part1 as { lessons: Lesson[] }).lessons,
  ...(part2 as { lessons: Lesson[] }).lessons,
  ...(part3 as { lessons: Lesson[] }).lessons,
];

// الفصل الدراسي لكل درس: الجزء الأول من الكتاب = الفصل الأول، والجزء الثاني = الفصل الثاني
const SEMESTER_NAME: Record<number, string> = { 1: 'الفصل الدراسي الأول', 2: 'الفصل الدراسي الثاني' };
const PART_OF: Record<string, number> = Object.fromEntries(
  (index.lessons as { id: string; part: number }[]).map(l => [l.id, l.part]),
);
// دروس لها صورة ملصق مُنشأة (الباقي يظهر بالرمز)
const SAMPLE_ART = new Set(['g4m-01', 'g4m-02', 'g4m-03', 'g4m-04', 'g4m-05', 'g4m-06', 'g4m-07', 'g4m-08', 'g4m-09', 'g4m-10', 'g4m-11', 'g4m-12', 'g4m-13', 'g4m-14', 'g4m-15', 'g4m-16', 'g4m-17', 'g4m-18', 'g4m-19', 'g4m-20', 'g4m-21', 'g4m-22', 'g4m-23', 'g4m-24', 'g4m-25']);
// رمز يميّز كل درس (يظهر أمام عنوانه)
const SYMBOL: Record<string, string> = {
  'g4m-01': '🔢', 'g4m-02': '⚖️', 'g4m-03': '🔟', 'g4m-04': '➕', 'g4m-05': '➖',
  'g4m-06': '🧩', 'g4m-07': '✖️', 'g4m-08': '🔁', 'g4m-09': '🧮', 'g4m-10': '🍎',
  'g4m-11': '🕐', 'g4m-12': '📅', 'g4m-13': '⬜', 'g4m-14': '📐', 'g4m-15': '📊',
  'g4m-16': '🖼️', 'g4m-17': '🗂️', 'g4m-18': '⭕', 'g4m-19': '🔸', 'g4m-20': '🎲',
  'g4m-21': '🌡️', 'g4m-22': '🔄', 'g4m-23': '🧭', 'g4m-24': '🧱', 'g4m-25': '🍪',
};

const PROGRESS_KEY = 'sara-lesson-progress-v1';
type Progress = Record<string, { passed: boolean; best: number }>;

// تحويل الأرقام العربية إلى إنجليزية والتطبيع للمقارنة
const AR = '٠١٢٣٤٥٦٧٨٩';
const normalize = (s: string) =>
  s.replace(/[٠-٩]/g, d => String(AR.indexOf(d)))
    .replace(/[\u064B-\u0652]/g, '')
    .replace(/[−–]/g, '-')
    .replace(/\s+/g, '')
    .replace(/[؟?]/g, '')
    .toLowerCase();

const toAr = (n: number | string) => String(n).replace(/[0-9]/g, d => AR[Number(d)]);

// ---------- مولّد الأسئلة المقلوبة (العائلة الواحدة) ----------
// من علاقة واحدة مثل 3 + 4 = 7 نولّد أسئلة الجمع والطرح المقلوبة.
type Fam = { prompt: string; answer: number };
function familyQuestions(kind: 'add' | 'mul', seed: number): Fam[] {
  // seed يضمن ثبات الأرقام لنفس الجلسة
  const r = (n: number) => ((seed * 9301 + 49297 + n * 233) % 233280) / 233280;
  if (kind === 'add') {
    const a = 11 + Math.floor(r(1) * 40);
    const b = 11 + Math.floor(r(2) * 40);
    const c = a + b;
    return [
      { prompt: `${toAr(a)} + ${toAr(b)} = ؟`, answer: c },
      { prompt: `${toAr(b)} + ${toAr(a)} = ؟`, answer: c },
      { prompt: `${toAr(c)} − ${toAr(a)} = ؟`, answer: b },
      { prompt: `${toAr(c)} − ${toAr(b)} = ؟`, answer: a },
    ];
  }
  const a = 2 + Math.floor(r(3) * 8);
  const b = 2 + Math.floor(r(4) * 8);
  const c = a * b;
  return [
    { prompt: `${toAr(a)} × ${toAr(b)} = ؟`, answer: c },
    { prompt: `${toAr(b)} × ${toAr(a)} = ؟`, answer: c },
    { prompt: `${toAr(c)} ÷ ${toAr(a)} = ؟`, answer: b },
    { prompt: `${toAr(c)} ÷ ${toAr(b)} = ؟`, answer: a },
  ];
}

// الدروس التي تستفيد من أسئلة العائلة (جمع/طرح أو ضرب/قسمة)
const FAMILY_KIND: Record<string, 'add' | 'mul'> = {
  'g4m-04': 'add', 'g4m-05': 'add', 'g4m-06': 'add',
  'g4m-07': 'mul', 'g4m-09': 'mul', 'g4m-24': 'mul',
};

function loadProgress(): Progress {
  try { return JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}'); } catch { return {}; }
}
function saveProgress(p: Progress) { localStorage.setItem(PROGRESS_KEY, JSON.stringify(p)); }

export default function LessonPlayer() {
  const [openId, setOpenId] = useState<string | null>(null);
  const [progress, setProgress] = useState<Progress>(loadProgress);
  const [semester, setSemester] = useState<number>(1);
  const semesterLessons = LESSONS.filter(l => PART_OF[l.id] === semester);

  const lesson = LESSONS.find(l => l.id === openId) || null;
  if (!lesson) {
    return (
      <section className="page-card">
        <div className="eyebrow">الصف الرابع · الرياضيات</div>
        <h1>دروس الرياضيات</h1>
        <p className="lead">اختر الدرس، واتبع الخطوات بالترتيب، ثم حل التمارين. تنتقل إلى الدرس التالي بعد الإتقان.</p>
        <div className="library-list">
          {[1, 2].map(n => (
            <button key={n} onClick={() => setSemester(n)} style={{ opacity: semester === n ? 1 : 0.55 }}>
              <b>{SEMESTER_NAME[n]}</b>
              <small>{toAr(LESSONS.filter(l => PART_OF[l.id] === n).length)} دروس</small>
            </button>
          ))}
        </div>
        <h2 style={{ margin: '18px 0 6px', fontSize: 18 }}>{SEMESTER_NAME[semester]}</h2>
        <div className="library-list">
          {semesterLessons.map((l, i) => {
            const done = progress[l.id]?.passed;
            return (
              <button key={l.id} onClick={() => setOpenId(l.id)}>
                <span>{toAr(i + 1)}</span>
                <b>{SAMPLE_ART.has(l.id) ? <img src={`./lessons/${l.id}.png`} alt="" width={36} height={36} style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} /> : (SYMBOL[l.id] ?? '') + ' '}{l.title}</b>
                <small>{done ? 'تم الإتقان ✓' : `ص ${toAr(l.bookPage)} في الكتاب`}</small>
                <ChevronLeft size={17} />
              </button>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <LessonView
      key={lesson.id}
      lesson={lesson}
      onBack={() => setOpenId(null)}
      onPassed={(best) => {
        const next = { ...loadProgress(), [lesson.id]: { passed: true, best } };
        saveProgress(next);
        setProgress(next);
      }}
      onFail={(best) => {
        const prev = loadProgress();
        const next = { ...prev, [lesson.id]: { passed: prev[lesson.id]?.passed ?? false, best: Math.max(best, prev[lesson.id]?.best ?? 0) } };
        saveProgress(next);
        setProgress(next);
      }}
      nextLesson={LESSONS[LESSONS.findIndex(l => l.id === lesson.id) + 1]?.id ?? null}
      onGo={(id) => setOpenId(id)}
    />
  );
}

function LessonView({ lesson, onBack, onPassed, onFail, nextLesson, onGo }: {
  lesson: Lesson; onBack: () => void; onPassed: (best: number) => void; onFail: (best: number) => void;
  nextLesson: string | null; onGo: (id: string) => void;
}) {
  const [stage, setStage] = useState<'steps' | 'examples' | 'practice' | 'result'>('steps');
  const [stepIdx, setStepIdx] = useState(0);
  const [openEx, setOpenEx] = useState<number | null>(null);
  const [answers, setAnswers] = useState<string[]>(() => lesson.practice.map(() => ''));
  const [checked, setChecked] = useState(false);
  const [hintFor, setHintFor] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const family = FAMILY_KIND[lesson.id];
  const seed = useMemo(() => Math.floor(Math.random() * 100000), []);
  const extra = useMemo(() => (family ? familyQuestions(family, seed) : []), [family, seed]);
  const [extraAnswers, setExtraAnswers] = useState<string[]>(() => extra.map(() => ''));
  const [extraChecked, setExtraChecked] = useState(false);

  const total = lesson.practice.length + extra.length;
  const isRight = (given: string, expected: string) => normalize(given) === normalize(expected);
  const isRightNum = (given: string, expected: number) => normalize(given) === String(expected);

  const submit = () => {
    setChecked(true);
    setExtraChecked(true);
    const p = lesson.practice.filter((x, i) => isRight(answers[i], x.answer)).length;
    const e = extra.filter((x, i) => isRightNum(extraAnswers[i], x.answer)).length;
    const got = p + e;
    setScore(got);
    const practicePass = p >= lesson.mastery.passCount;
    const extraPass = extra.length === 0 || e >= Math.min(3, extra.length);
    if (practicePass && extraPass) onPassed(got); else onFail(got);
    setStage('result');
  };

  const pct = Math.round((stepIdx / lesson.steps.length) * 100);

  return (
    <section className="page-card">
      <button className="soft-btn" onClick={onBack}><ChevronRight size={16}/> كل الدروس</button>
      <div className="eyebrow">الصف الرابع · الرياضيات · ص {toAr(lesson.bookPage)} في الكتاب</div>
      <h1>{lesson.title}</h1>
      <p className="lead"><b>هدف الدرس:</b> {lesson.goal}</p>

      {stage === 'steps' && (
        <div className="question-card">
          <div className="progress-bar" aria-label="تقدم الشرح"><span style={{ width: `${pct}%` }} /></div>
          <div className="eyebrow">الخطوة {toAr(stepIdx + 1)} من {toAr(lesson.steps.length)}</div>
          <h2>{lesson.steps[stepIdx].title}</h2>
          <p>{lesson.steps[stepIdx].text}</p>
          {(STEP_VISUALS[lesson.id]?.[stepIdx] ?? []).map((spec, i) => <VisualBlock key={i} spec={spec} />)}
          {stepIdx === lesson.steps.length - 1 && METHODS[lesson.id] && <MethodPicker lessonId={lesson.id} methods={METHODS[lesson.id]} />}
          {lesson.steps[stepIdx].table && (
            <table className="lesson-table">
              <thead><tr>{lesson.steps[stepIdx].table!.headers.map(h => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>{lesson.steps[stepIdx].table!.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
            </table>
          )}
          <div className="help-row">
            {stepIdx > 0 && <button className="soft-btn" onClick={() => setStepIdx(stepIdx - 1)}>السابق</button>}
            {stepIdx < lesson.steps.length - 1
              ? <button className="primary-btn" onClick={() => setStepIdx(stepIdx + 1)}>التالي <ChevronLeft size={18} /></button>
              : <button className="primary-btn" onClick={() => setStage('examples')}>انتقل إلى الأمثلة <ChevronLeft size={18} /></button>}
          </div>
        </div>
      )}

      {stage === 'examples' && (
        <>
          <h2>أمثلة محلولة</h2>
          <p className="lead">حاول أولاً أن تحل المثال بنفسك، ثم اضغط لترى الحل.</p>
          {lesson.examples.map((ex, i) => (
            <div className="question-card" key={i}>
              <h3>مثال {toAr(i + 1)}: {ex.question}</h3>
              {openEx === i
                ? <p className="hint-box explain">{ex.solution}</p>
                : <button className="soft-btn" onClick={() => setOpenEx(i)}><Lightbulb size={16} /> أرني الحل</button>}
            </div>
          ))}
          <button className="primary-btn" onClick={() => setStage('practice')}>ابدأ التمارين <ChevronLeft size={18} /></button>
        </>
      )}

      {stage === 'practice' && (
        <>
          <h2>التمارين</h2>
          <p className="lead">للانتقال إلى الدرس التالي تحتاج إلى {toAr(lesson.mastery.passCount)} إجابات صحيحة من {toAr(lesson.mastery.outOf)} على الأقل في تمارين الدرس.</p>
          {lesson.practice.map((p, i) => (
            <div className="question-card" key={i}>
              <h3>{toAr(i + 1)}) {p.question}</h3>
              <div className="answer-row">
                <input
                  value={answers[i]}
                  onChange={e => setAnswers(a => a.map((x, k) => (k === i ? e.target.value : x)))}
                  aria-label={`الإجابة ${i + 1}`}
                  placeholder="اكتب الإجابة"
                />
                {checked && <span>{isRight(answers[i], p.answer) ? '✅' : '❌'}</span>}
              </div>
              {hintFor === i
                ? <p className="hint-box">الإجابة الصحيحة: {toAr(p.answer)}</p>
                : <button className="soft-btn" onClick={() => setHintFor(i)}><Lightbulb size={14} /> أرني الإجابة</button>}
            </div>
          ))}

          {extra.length > 0 && (
            <>
              <h2>أسئلة من العائلة نفسها</h2>
              <p className="lead">هذه الأسئلة نفس العلاقة لكن بصياغة مختلفة. إذا فهمت الدرس فستحلها كلها.</p>
              {extra.map((q, i) => (
                <div className="question-card" key={i}>
                  <h3>{toAr(i + 1)}) {q.prompt}</h3>
                  <div className="answer-row">
                    <input
                      value={extraAnswers[i]}
                      onChange={e => setExtraAnswers(a => a.map((x, k) => (k === i ? e.target.value : x)))}
                      aria-label={`سؤال العائلة ${i + 1}`}
                      placeholder="اكتب الإجابة"
                    />
                    {extraChecked && <span>{isRightNum(extraAnswers[i], q.answer) ? '✅' : '❌'}</span>}
                  </div>
                </div>
              ))}
            </>
          )}

          {!checked && <button className="primary-btn" onClick={submit}>تحقق من إجاباتي <Check size={18} /></button>}
        </>
      )}

      {stage === 'result' && (
        <div className="question-card">
          <div className="eyebrow">نتيجة الدرس</div>
          <h2>{toAr(score)} من {toAr(total)}</h2>
          {score >= lesson.mastery.passCount
            ? <p className="feedback right">أحسنت! أتقنت هذا الدرس. الآن تنتقل إلى الدرس التالي بثقة.</p>
            : <p className="feedback wrong">{lesson.mastery.onFail}</p>}
          <div className="help-row">
            <button className="soft-btn" onClick={() => { setStage('steps'); setStepIdx(0); setAnswers(lesson.practice.map(() => '')); setChecked(false); setHintFor(null); setExtraAnswers(extra.map(() => '')); setExtraChecked(false); }}>
              <RotateCcw size={16} /> أعد الدرس
            </button>
            {score >= lesson.mastery.passCount && nextLesson && (
              <button className="primary-btn" onClick={() => onGo(nextLesson)}>الدرس التالي <ChevronLeft size={18} /></button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
