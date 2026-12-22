import { useEffect, useState } from 'react';
import { Check, Crown, Medal, Play, RotateCcw, ShieldCheck, Timer, Trophy } from 'lucide-react';
import { makeQuestion, OP_LABELS, type Grade, type Operation, type Question } from './data';
import { parseNum, toArabicDigits } from './digits';

// منافسة مباشرة (نموذج محلي على جهاز واحد): استعداد، ثم عدّ تنازلي، ثم أسئلة بمؤقت، ثم النتائج.
// الأسماء مستعارة فقط. الربط بين الأجهزة يأتي لاحقاً مع الخادم.

type Phase = 'setup' | 'ready' | 'count' | 'play' | 'results';
type Mode = 'choice' | 'written';
type Row = { name: string; ready: boolean; score: number; correct: number; answers: Record<number, string> };
type Item = { q: Question; options: number[] };

const SECTIONS: Operation[] = ['addition', 'subtraction', 'multiplication', 'division', 'life', 'puzzle'];
const MAX_PLAYERS = 8;

function buildOptions(answer: number): number[] {
  const set = new Set<number>([answer]);
  const spread = Math.max(3, Math.round(Math.abs(answer) * 0.15));
  let guard = 0;
  while (set.size < 4 && guard++ < 200) {
    const v = answer + (Math.floor(Math.random() * (2 * spread + 1)) - spread);
    if (v >= 0 && v !== answer) set.add(v);
  }
  return [...set].sort(() => Math.random() - 0.5);
}

const mmss = (s: number) => `${toArabicDigits(String(Math.floor(s / 60)).padStart(2, '0'))}:${toArabicDigits(String(s % 60).padStart(2, '0'))}`;

export default function LiveContest({ grade }: { grade: Grade }) {
  const [phase, setPhase] = useState<Phase>('setup');
  const [namesText, setNamesText] = useState('نجمة\nكوكب\nقمر');
  const [section, setSection] = useState<Operation>('addition');
  const [mode, setMode] = useState<Mode>('choice');
  const [count, setCount] = useState(5);
  const [minutes, setMinutes] = useState(5);
  const [rows, setRows] = useState<Row[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [qi, setQi] = useState(0);
  const [countdown, setCountdown] = useState(3);
  const [left, setLeft] = useState(0);
  const [notice, setNotice] = useState('');

  // العد التنازلي قبل ظهور السؤال الأول
  useEffect(() => {
    if (phase !== 'count') return;
    if (countdown === 0) { setPhase('play'); setLeft(minutes * 60); return; }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, countdown, minutes]);

  // مؤقت المنافسة الكلي
  useEffect(() => {
    if (phase !== 'play') return;
    if (left <= 0) { finishContest(); return; }
    const t = setTimeout(() => setLeft(l => l - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, left]);

  function begin() {
    const roster = [...new Set(namesText.split('\n').map(x => x.trim()).filter(Boolean))].slice(0, MAX_PLAYERS);
    if (roster.length < 2) { setNotice('أدخل اسمين مستعارين على الأقل.'); return; }
    const made: Item[] = [];
    for (let i = 0; i < count; i++) {
      const q = makeQuestion(section, grade, 1 + (i % 3));
      made.push({ q, options: buildOptions(q.answer) });
    }
    setItems(made);
    setRows(roster.map(name => ({ name, ready: false, score: 0, correct: 0, answers: {} })));
    setQi(0);
    setNotice('');
    setPhase('ready');
  }

  function toggleReady(i: number) {
    setRows(rs => rs.map((r, k) => (k === i ? { ...r, ready: !r.ready } : r)));
  }

  function startCountdown() {
    setCountdown(3);
    setPhase('count');
  }

  function setAnswer(i: number, value: string) {
    setRows(rs => rs.map((r, k) => (k === i ? { ...r, answers: { ...r.answers, [qi]: value } } : r)));
  }

  // يحسب نقاط السؤال الحالي لكل طالب
  function scoreCurrent(list: Row[]): Row[] {
    const answer = items[qi].q.answer;
    return list.map(r => {
      const a = r.answers[qi];
      const ok = a !== undefined && a.trim() !== '' && parseNum(a) === answer;
      return { ...r, score: r.score + (ok ? 10 : 0), correct: r.correct + (ok ? 1 : 0) };
    });
  }

  function nextQuestion() {
    const scored = scoreCurrent(rows);
    setRows(scored);
    if (qi + 1 >= items.length) setPhase('results');
    else setQi(qi + 1);
  }

  function finishContest() {
    if (items.length && phase === 'play') setRows(rs => scoreCurrent(rs));
    setPhase('results');
  }

  function reset() {
    setPhase('setup');
    setRows([]);
    setItems([]);
    setQi(0);
    setNotice('');
  }

  const ranking = [...rows].sort((a, b) => b.score - a.score);
  const allReady = rows.length > 0 && rows.every(r => r.ready);
  const item = items[qi];

  return (
    <section className="page-card live-contest">
      <div className="eyebrow"><Trophy size={15} /> منافسة مباشرة</div>
      <h1>تحدّي الدقيقة: من يحل أكثر؟</h1>

      {phase === 'setup' && (
        <div className="live-setup">
          <div className="privacy-callout"><ShieldCheck size={18} /><span>الأسماء مستعارة فقط، والمنافسة تشجّع على المحاولة والمثابرة.</span></div>
          <label>أسماء الطلاب (اسم في كل سطر، حتى {toArabicDigits(String(MAX_PLAYERS))})
            <textarea value={namesText} onChange={e => setNamesText(e.target.value)} rows={5} />
          </label>
          <label>القسم الذي يتنافسون عليه
            <select value={section} onChange={e => setSection(e.target.value as Operation)}>
              {SECTIONS.map(s => <option key={s} value={s}>{OP_LABELS[s]}</option>)}
            </select>
          </label>
          <label>نوع الإجابة
            <select value={mode} onChange={e => setMode(e.target.value as Mode)}>
              <option value="choice">اختيار من متعدد</option>
              <option value="written">إجابة كتابية</option>
            </select>
          </label>
          <label>عدد الأسئلة
            <input type="number" min={1} max={10} value={count} onChange={e => setCount(Math.min(10, Math.max(1, Number(e.target.value) || 1)))} />
          </label>
          <label>مدة المنافسة بالدقائق
            <input type="number" min={1} max={10} value={minutes} onChange={e => setMinutes(Math.min(10, Math.max(1, Number(e.target.value) || 1)))} />
          </label>
          {notice && <p className="live-notice">{notice}</p>}
          <button className="primary-btn" onClick={begin}><Play size={16} /> تجهيز المنافسة</button>
        </div>
      )}

      {phase === 'ready' && (
        <div className="live-ready">
          <p>اطلبوا من كل طالب أن يحضر ورقة وقلماً، ثم يضغط زر "نعم" عند استعداده.</p>
          <div className="live-players">
            {rows.map((r, i) => (
              <button key={r.name} className={r.ready ? 'live-chip ready' : 'live-chip'} onClick={() => toggleReady(i)}>
                {r.ready && <Check size={14} />} {r.name} {r.ready ? '✔' : '— نعم؟'}
              </button>
            ))}
          </div>
          <button className="primary-btn" disabled={!allReady} onClick={startCountdown}>
            {allReady ? 'ابدأوا الآن' : 'بانتظار الجميع…'}
          </button>
          <button className="ghost" onClick={reset}><RotateCcw size={14} /> رجوع</button>
        </div>
      )}

      {phase === 'count' && (
        <div className="live-countdown">
          <div className="live-big">{countdown === 0 ? 'ابدأ!' : toArabicDigits(String(countdown))}</div>
        </div>
      )}

      {phase === 'play' && item && (
        <div className="live-play">
          <div className="live-top">
            <span><Timer size={16} /> الوقت المتبقي: <b>{mmss(left)}</b></span>
            <span>السؤال {toArabicDigits(String(qi + 1))} من {toArabicDigits(String(items.length))}</span>
          </div>
          <div className="live-question">{item.q.prompt}</div>
          <div className="live-answers">
            {rows.map((r, i) => (
              <div key={r.name} className="live-answer-row">
                <b>{r.name}</b>
                {mode === 'choice' ? (
                  <div className="live-options">
                    {item.options.map(o => (
                      <button
                        key={o}
                        className={r.answers[qi] === String(o) ? 'live-opt sel' : 'live-opt'}
                        onClick={() => setAnswer(i, String(o))}
                      >
                        {toArabicDigits(String(o))}
                      </button>
                    ))}
                  </div>
                ) : (
                  <input
                    value={r.answers[qi] ?? ''}
                    onChange={e => setAnswer(i, e.target.value)}
                    placeholder="اكتب الجواب"
                  />
                )}
              </div>
            ))}
          </div>
          <button className="primary-btn" onClick={nextQuestion}>
            {qi + 1 >= items.length ? 'إنهاء وإظهار النتائج' : 'السؤال التالي'}
          </button>
        </div>
      )}

      {phase === 'results' && (
        <div className="live-results">
          <span className="winner-cup"><Crown size={28} /></span>
          <h2>أحسنتم يا أصدقاء الأعداد!</h2>
          <ol className="live-rank">
            {ranking.map((r, i) => (
              <li key={r.name}>
                <span>{i === 0 ? <Crown size={16} /> : i < 3 ? <Medal size={16} /> : null} {r.name}</span>
                <b>{toArabicDigits(String(r.score))} نقطة</b>
              </li>
            ))}
          </ol>
          <div className="live-messages">
            {ranking.filter(r => r.correct > 0).map((r, i) => (
              <p key={r.name}>{i === 0 ? `🏆 ${r.name}: أنت متميز!` : `⭐ ${r.name}: أحسنت، واصل المحاولة!`}</p>
            ))}
          </div>
          <button className="primary-btn" onClick={reset}><RotateCcw size={14} /> منافسة جديدة</button>
        </div>
      )}
    </section>
  );
}
