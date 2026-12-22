import { useEffect, useRef, useState } from 'react';
import { Check, Crown, Medal, Mic, Play, Plus, RotateCcw, Send, ShieldCheck, Square, Timer, Trash2, Trophy, Volume2 } from 'lucide-react';
import EncouragementOverlay from './EncouragementOverlay';
import { awardRound, DESIGNER_PRESETS, DESIGNER_THANKS, KEYS, loadJson, saveJson, sendDesignerNote, type Badges, type DesignerNote, type Homework, type HomeworkAnswer } from './classroom';
import { makeQuestion, OP_LABELS, type Grade, type Operation } from './data';
import { parseNum, toArabicDigits } from './digits';

// منافسة مباشرة (نموذج محلي على جهاز واحد): استعداد، ثم عدّ تنازلي بصوت، ثم أسئلة بمؤقت، ثم النتائج.
// وأدوات المعلم: بنك أسئلة يكتبه المعلم، ورسائل صوتية جاهزة. الأسماء مستعارة فقط.
// الربط بين الأجهزة يأتي لاحقاً مع الخادم.

type Phase = 'setup' | 'ready' | 'count' | 'play' | 'results';
type Tab = 'contest' | 'homework' | 'teacher';
type Mode = 'choice' | 'written';
type Source = 'generated' | 'bank';
type BankItem = { prompt: string; answer: string; choices: string[] };
type Row = { name: string; ready: boolean; score: number; correct: number; answers: Record<number, string> };
type Item = { prompt: string; answer: string; options: string[] };

const SECTIONS: Operation[] = ['addition', 'subtraction', 'multiplication', 'division', 'life', 'puzzle'];
const MAX_PLAYERS = 8;
const BANK_KEY = 'sara-teacher-bank';
const VOICE_KEY = 'sara-teacher-voice';
const MAX_CLIPS = 5;
const MAX_CLIP_SECONDS = 15;
const PRESET_MESSAGES = ['أحسنتم يا طلابي', 'هل من مستعد؟ اضغطوا على زر نعم', 'أنتم متفوقون', 'بارك الله فيكم', 'إلى الأمام يا أبطال'];

// ينطق النص بصوت الجهاز بالعربية (يعمل على الهاتف والحاسوب إن توفرت الخدمة)
function speak(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ar-SA';
  u.rate = 0.95;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

type Clip = { label: string; data: string };
function loadClips(): Clip[] {
  try { return JSON.parse(localStorage.getItem(VOICE_KEY) || '[]'); } catch { return []; }
}

function loadBank(): BankItem[] {
  try { return JSON.parse(localStorage.getItem(BANK_KEY) || '[]'); } catch { return []; }
}

function buildOptions(answer: number): string[] {
  const set = new Set<number>([answer]);
  const spread = Math.max(3, Math.round(Math.abs(answer) * 0.15));
  let guard = 0;
  while (set.size < 4 && guard++ < 200) {
    const v = answer + (Math.floor(Math.random() * (2 * spread + 1)) - spread);
    if (v >= 0 && v !== answer) set.add(v);
  }
  return [...set].sort(() => Math.random() - 0.5).map(String);
}

const mmss = (s: number) => `${toArabicDigits(String(Math.floor(s / 60)).padStart(2, '0'))}:${toArabicDigits(String(s % 60).padStart(2, '0'))}`;

function sameAnswer(given: string | undefined, answer: string): boolean {
  if (given === undefined || given.trim() === '') return false;
  const a = parseNum(answer), g = parseNum(given);
  if (!Number.isNaN(a) && !Number.isNaN(g)) return a === g;
  return given.trim() === answer.trim();
}

export default function LiveContest({ grade }: { grade: Grade }) {
  const [tab, setTab] = useState<Tab>('contest');
  const [phase, setPhase] = useState<Phase>('setup');
  const [namesText, setNamesText] = useState('نجمة\nكوكب\nقمر');
  const [section, setSection] = useState<Operation>('addition');
  const [mode, setMode] = useState<Mode>('choice');
  const [source, setSource] = useState<Source>('generated');
  const [count, setCount] = useState(5);
  const [minutes, setMinutes] = useState(5);
  const [rows, setRows] = useState<Row[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [qi, setQi] = useState(0);
  const [countdown, setCountdown] = useState(3);
  const [left, setLeft] = useState(0);
  const [notice, setNotice] = useState('');
  // أدوات المعلم
  const [bank, setBank] = useState<BankItem[]>(loadBank);
  const [draftPrompt, setDraftPrompt] = useState('');
  const [draftAnswer, setDraftAnswer] = useState('');
  const [draftWrong, setDraftWrong] = useState('');
  const [customMsg, setCustomMsg] = useState('');
  // التشجيع المرئي، والواجبات، ورسائل المصمم، والشارات
  const [popup, setPopup] = useState<{ emoji: string; text: string } | null>(null);
  const [homeworks, setHomeworks] = useState<Homework[]>(() => loadJson(KEYS.homework, []));
  const [hwAnswers, setHwAnswers] = useState<HomeworkAnswer[]>(() => loadJson(KEYS.homeworkAnswers, []));
  const [designerNotes, setDesignerNotes] = useState<DesignerNote[]>(() => loadJson(KEYS.designer, []));
  const [hwPick, setHwPick] = useState('');
  const [hwName, setHwName] = useState('');
  const [hwValue, setHwValue] = useState('');
  const [hwNotice, setHwNotice] = useState('');
  const [badges, setBadges] = useState<Badges>(() => loadJson(KEYS.badges, {}));
  const awarded = useRef(false);
  // تسجيل صوت المعلمة الحقيقي
  const [clips, setClips] = useState<Clip[]>(loadClips);
  const [recording, setRecording] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState('');
  const recRef = useRef<MediaRecorder | null>(null);
  const stopTimer = useRef<number | null>(null);

  useEffect(() => { localStorage.setItem(BANK_KEY, JSON.stringify(bank)); }, [bank]);
  useEffect(() => { saveJson(KEYS.homework, homeworks); }, [homeworks]);
  useEffect(() => { saveJson(KEYS.homeworkAnswers, hwAnswers); }, [hwAnswers]);
  useEffect(() => { saveJson(KEYS.designer, designerNotes); }, [designerNotes]);

  // بعد انتهاء المنافسة: تُمنح النقاط والدروع والكؤوس تلقائياً، ويظهر التشجيع للفائز
  useEffect(() => {
    if (phase === 'results' && !awarded.current && rows.length) {
      awarded.current = true;
      setBadges(awardRound(rows.map(r => ({ name: r.name, score: r.score, correct: r.correct }))));
      const top = [...rows].sort((a, b) => b.score - a.score)[0];
      if (top && top.score > 0) flash('🏆', `${top.name}: أنت متميز!`);
    }
    if (phase !== 'results') awarded.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  function flash(emoji: string, text: string) {
    setPopup({ emoji, text });
  }
  function sayAndFlash(text: string, emoji = '💬') {
    flash(emoji, text);
    speak(text);
  }

  function sendHomework() {
    const item = bank[Number(hwPick)];
    if (!item) { setHwNotice('اختر سؤالاً من البنك أولاً.'); return; }
    const hw: Homework = { id: String(Date.now()), prompt: item.prompt, answer: item.answer, choices: item.choices, at: Date.now() };
    setHomeworks([hw, ...homeworks].slice(0, 50));
    setHwNotice('تم إرسال الواجب إلى الطلاب.');
    sayAndFlash('لديكم واجب جديد', '📚');
  }

  function submitHomework(hw: Homework) {
    const name = hwName.trim();
    if (!name) { setHwNotice('اكتب اسمك المستعار أولاً.'); return; }
    if (!hwValue.trim()) { setHwNotice('اكتب الجواب أولاً.'); return; }
    const correct = sameAnswer(hwValue, hw.answer);
    setHwAnswers([{ homeworkId: hw.id, name, value: hwValue.trim(), correct, at: Date.now() }, ...hwAnswers]);
    setHwValue('');
    setHwNotice('');
    flash(correct ? '✅' : '💪', correct ? 'أحسنت! إجابة صحيحة' : 'حاول مرة أخرى في المرة القادمة');
  }

  function sendNote(preset: string, from: 'student' | 'teacher') {
    sendDesignerNote({ preset, from, at: Date.now() });
    setDesignerNotes(loadJson<DesignerNote[]>(KEYS.designer, []));
    flash('💌', 'تم إرسال رسالتك إلى المصمم');
  }
  useEffect(() => {
    try { localStorage.setItem(VOICE_KEY, JSON.stringify(clips)); } catch { setVoiceNotice('مساحة التخزين ممتلئة، احذف تسجيلاً قديماً.'); }
  }, [clips]);

  function startRecording() {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setVoiceNotice('التسجيل غير متوفر على هذا الجهاز أو المتصفح.');
      return;
    }
    if (clips.length >= MAX_CLIPS) { setVoiceNotice(`يمكن حفظ ${MAX_CLIPS} تسجيلات فقط. احذف واحداً أولاً.`); return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
      const chunks: Blob[] = [];
      const rec = new MediaRecorder(stream);
      recRef.current = rec;
      rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      rec.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const label = `تسجيل ${toArabicDigits(String(clips.length + 1))}`;
          setClips(cs => [...cs, { label, data: String(reader.result) }]);
          setVoiceNotice('تم حفظ التسجيل.');
        };
        reader.readAsDataURL(blob);
        setRecording(false);
      };
      rec.start();
      setRecording(true);
      setVoiceNotice('جارٍ التسجيل… اضغط إيقاف عند الانتهاء (حتى 15 ثانية).');
      stopTimer.current = window.setTimeout(() => rec.state !== 'inactive' && rec.stop(), MAX_CLIP_SECONDS * 1000);
    }).catch(() => setVoiceNotice('لم يُسمح باستخدام الميكروفون.'));
  }

  function stopRecording() {
    if (stopTimer.current) window.clearTimeout(stopTimer.current);
    if (recRef.current && recRef.current.state !== 'inactive') recRef.current.stop();
  }

  function playClip(c: Clip) {
    const a = new Audio(c.data);
    void a.play();
  }

  // العد التنازلي بالصوت قبل ظهور السؤال الأول
  useEffect(() => {
    if (phase !== 'count') return;
    if (countdown === 0) { speak('ابدأوا'); setPhase('play'); setLeft(minutes * 60); return; }
    speak(String(countdown));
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
    let made: Item[] = [];
    if (source === 'bank') {
      if (bank.length === 0) { setNotice('بنك الأسئلة فارغ. أضف أسئلة من أدوات المعلم أولاً.'); return; }
      const picked = [...bank].sort(() => Math.random() - 0.5).slice(0, count);
      made = picked.map(b => ({
        prompt: b.prompt,
        answer: b.answer,
        options: mode === 'choice' ? (b.choices.length ? b.choices : [b.answer]).sort(() => Math.random() - 0.5) : [],
      }));
    } else {
      for (let i = 0; i < count; i++) {
        const q = makeQuestion(section, grade, 1 + (i % 3));
        made.push({ prompt: q.prompt, answer: String(q.answer), options: mode === 'choice' ? buildOptions(q.answer) : [] });
      }
    }
    setItems(made);
    setRows(roster.map(name => ({ name, ready: false, score: 0, correct: 0, answers: {} })));
    setQi(0);
    setNotice('');
    setPhase('ready');
    speak(PRESET_MESSAGES[1]);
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
    const answer = items[qi]?.answer ?? '';
    return list.map(r => {
      const ok = sameAnswer(r.answers[qi], answer);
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

  function addToBank() {
    const prompt = draftPrompt.trim();
    const answer = draftAnswer.trim();
    if (!prompt || !answer) { setNotice('اكتب نص السؤال والجواب الصحيح.'); return; }
    const wrong = draftWrong.split(',').map(x => x.trim()).filter(Boolean);
    const choices = [...new Set([answer, ...wrong])].slice(0, 4);
    setBank([...bank, { prompt, answer, choices }]);
    setDraftPrompt(''); setDraftAnswer(''); setDraftWrong('');
    setNotice('تمت إضافة السؤال إلى بنك الأسئلة.');
  }

  const ranking = [...rows].sort((a, b) => b.score - a.score);
  const allReady = rows.length > 0 && rows.every(r => r.ready);
  const item = items[qi];

  return (
    <section className="page-card live-contest">
      <div className="eyebrow"><Trophy size={15} /> منافسة مباشرة</div>
      <h1>تحدّي الدقيقة: من يحل أكثر؟</h1>

      {popup && <EncouragementOverlay emoji={popup.emoji} text={popup.text} onDone={() => setPopup(null)} />}

      <div className="tabs live-tabs">
        <button className={tab === 'contest' ? 'gold' : 'ghost'} onClick={() => setTab('contest')}><Trophy size={14} /> المنافسة</button>
        <button className={tab === 'homework' ? 'gold' : 'ghost'} onClick={() => setTab('homework')}><Send size={14} /> الواجبات</button>
        <button className={tab === 'teacher' ? 'gold' : 'ghost'} onClick={() => setTab('teacher')}><Mic size={14} /> أدوات المعلم</button>
      </div>

      {tab === 'teacher' && (
        <div className="live-teacher">
          <div className="privacy-callout"><ShieldCheck size={18} /><span>الرسائل الصوتية هنا تُنطق بصوت الجهاز (بالعربية). صوت المعلمة الحقيقي يُسجَّل لاحقاً.</span></div>

          <h2>رسائل صوتية للطلاب</h2>
          <div className="live-presets">
            {PRESET_MESSAGES.map(m => (
              <button key={m} className="ghost" onClick={() => sayAndFlash(m, '👏')}><Volume2 size={14} /> {m}</button>
            ))}
          </div>
          <div className="live-custom">
            <input value={customMsg} onChange={e => setCustomMsg(e.target.value)} placeholder="اكتب رسالة للطلاب" />
            <button className="primary-btn" disabled={!customMsg.trim()} onClick={() => speak(customMsg.trim())}><Volume2 size={14} /> تشغيل</button>
          </div>

          <h2>رموز تشجيعية للطلاب</h2>
          <div className="live-presets">
            {[['⭐', 'ممتاز، أنت رائع'], ['🏆', 'طالب متميز'], ['👍', 'جيد جداً'], ['🔥', 'إلى الأمام'], ['🙌', 'أحسنتم جميعاً']].map(([e, t]) => (
              <button key={t} className="ghost" onClick={() => sayAndFlash(t, e)}>{e} {t}</button>
            ))}
          </div>

          <h2>رسالة للمصمم</h2>
          <div className="live-presets">
            {DESIGNER_PRESETS.map(p => (
              <button key={p} className="ghost" onClick={() => sendNote(p, 'teacher')}><Send size={14} /> {p}</button>
            ))}
            {DESIGNER_THANKS.map(t => (
              <button key={t} className="ghost" onClick={() => sendNote(t, 'teacher')}>{t} شكر</button>
            ))}
          </div>

          <h2>صوت المعلمة</h2>
          <div className="live-voice">
            {!recording ? (
              <button className="primary-btn" onClick={startRecording}><Mic size={14} /> سجّل رسالة صوتية</button>
            ) : (
              <button className="primary-btn" onClick={stopRecording}><Square size={14} /> إيقاف التسجيل</button>
            )}
            {clips.map((c, i) => (
              <div key={i} className="live-clip">
                <button className="ghost" onClick={() => playClip(c)}><Volume2 size={14} /> تشغيل {c.label}</button>
                <button className="ghost" aria-label="حذف التسجيل" onClick={() => setClips(clips.filter((_, k) => k !== i))}><Trash2 size={14} /></button>
              </div>
            ))}
            {voiceNotice && <p className="live-notice">{voiceNotice}</p>}
          </div>

          <h2>أرسل واجباً</h2>
          <div className="live-custom">
            <select value={hwPick} onChange={e => setHwPick(e.target.value)}>
              <option value="">اختر سؤالاً من البنك</option>
              {bank.map((b, i) => <option key={i} value={i}>{b.prompt}</option>)}
            </select>
            <button className="primary-btn" onClick={sendHomework}><Send size={14} /> أرسل الواجب</button>
          </div>
          {hwNotice && <p className="live-notice">{hwNotice}</p>}

          <h2>نتائج الواجبات</h2>
          {homeworks.length === 0 && <p className="live-notice">لم يُرسل أي واجب بعد.</p>}
          {homeworks.map(hw => (
            <div key={hw.id} className="live-hw-result">
              <b>{hw.prompt} ← {hw.answer}</b>
              <ul>
                {hwAnswers.filter(a => a.homeworkId === hw.id).map((a, i) => (
                  <li key={i}>{a.name}: {a.value} {a.correct ? '✔' : '✘'}</li>
                ))}
              </ul>
            </div>
          ))}

          <h2>الشارات والكؤوس</h2>
          <ul className="live-bank">
            {Object.entries(badges).map(([name, b]) => (
              <li key={name}><span>{name}: {toArabicDigits(String(b.points))} نقطة · {toArabicDigits(String(b.shields))} درع · {toArabicDigits(String(b.cups))} كأس</span></li>
            ))}
          </ul>

          <h2>بنك الأسئلة ({toArabicDigits(String(bank.length))})</h2>
          <label>نص السؤال
            <input value={draftPrompt} onChange={e => setDraftPrompt(e.target.value)} placeholder="مثال: ٧ + ٨ = ؟" />
          </label>
          <label>الجواب الصحيح
            <input value={draftAnswer} onChange={e => setDraftAnswer(e.target.value)} placeholder="مثال: ١٥" />
          </label>
          <label>أخطاء للاختيار من متعدد (اختياري، مفصولة بفاصلة)
            <input value={draftWrong} onChange={e => setDraftWrong(e.target.value)} placeholder="مثال: ١٤، ١٦، ١٣" />
          </label>
          <button className="primary-btn" onClick={addToBank}><Plus size={14} /> أضف إلى البنك</button>
          {bank.length > 0 && (
            <ul className="live-bank">
              {bank.map((b, i) => (
                <li key={i}>
                  <span>{b.prompt} ← <b>{b.answer}</b></span>
                  <button className="ghost" aria-label="حذف السؤال" onClick={() => setBank(bank.filter((_, k) => k !== i))}><Trash2 size={14} /></button>
                </li>
              ))}
            </ul>
          )}
          {notice && <p className="live-notice">{notice}</p>}
        </div>
      )}

      {tab === 'homework' && (
        <div className="live-homework">
          <h2>الواجبات</h2>
          {homeworks.length === 0 && <p className="live-notice">لا توجد واجبات حالياً.</p>}
          {homeworks.map(hw => (
            <div key={hw.id} className="live-hw-card">
              <div className="live-question">{hw.prompt}</div>
              <input value={hwName} onChange={e => setHwName(e.target.value)} placeholder="اسمك المستعار" />
              <input value={hwValue} onChange={e => setHwValue(e.target.value)} placeholder="اكتب الجواب" />
              <button className="primary-btn" onClick={() => submitHomework(hw)}><Send size={14} /> أرسل الإجابة للمعلمة</button>
            </div>
          ))}
          {hwNotice && <p className="live-notice">{hwNotice}</p>}

          <h2>رسالة للمصمم</h2>
          <div className="live-presets">
            {DESIGNER_PRESETS.map(p => (
              <button key={p} className="ghost" onClick={() => sendNote(p, 'student')}><Send size={14} /> {p}</button>
            ))}
            {DESIGNER_THANKS.map(t => (
              <button key={t} className="ghost" onClick={() => sendNote(t, 'student')}>{t} شكر</button>
            ))}
          </div>
        </div>
      )}

      {tab === 'contest' && phase === 'setup' && (
        <div className="live-setup">
          <div className="privacy-callout"><ShieldCheck size={18} /><span>الأسماء مستعارة فقط، والمنافسة تشجّع على المحاولة والمثابرة.</span></div>
          <label>أسماء الطلاب (اسم في كل سطر، حتى {toArabicDigits(String(MAX_PLAYERS))})
            <textarea value={namesText} onChange={e => setNamesText(e.target.value)} rows={5} />
          </label>
          <label>مصدر الأسئلة
            <select value={source} onChange={e => setSource(e.target.value as Source)}>
              <option value="generated">أسئلة التطبيق</option>
              <option value="bank">بنك أسئلة المعلم</option>
            </select>
          </label>
          {source === 'generated' && (
            <label>القسم الذي يتنافسون عليه
              <select value={section} onChange={e => setSection(e.target.value as Operation)}>
                {SECTIONS.map(s => <option key={s} value={s}>{OP_LABELS[s]}</option>)}
              </select>
            </label>
          )}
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

      {tab === 'contest' && phase === 'ready' && (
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

      {tab === 'contest' && phase === 'count' && (
        <div className="live-countdown">
          <div className="live-big">{countdown === 0 ? 'ابدأ!' : toArabicDigits(String(countdown))}</div>
        </div>
      )}

      {tab === 'contest' && phase === 'play' && item && (
        <div className="live-play">
          <div className="live-top">
            <span><Timer size={16} /> الوقت المتبقي: <b>{mmss(left)}</b></span>
            <span>السؤال {toArabicDigits(String(qi + 1))} من {toArabicDigits(String(items.length))}</span>
          </div>
          <div className="live-question">{item.prompt}</div>
          <div className="live-answers">
            {rows.map((r, i) => (
              <div key={r.name} className="live-answer-row">
                <b>{r.name}</b>
                {mode === 'choice' ? (
                  <div className="live-options">
                    {item.options.map(o => (
                      <button
                        key={o}
                        className={r.answers[qi] === o ? 'live-opt sel' : 'live-opt'}
                        onClick={() => setAnswer(i, o)}
                      >
                        {toArabicDigits(o)}
                      </button>
                    ))}
                  </div>
                ) : (
                  <input value={r.answers[qi] ?? ''} onChange={e => setAnswer(i, e.target.value)} placeholder="اكتب الجواب" />
                )}
              </div>
            ))}
          </div>
          <button className="primary-btn" onClick={nextQuestion}>
            {qi + 1 >= items.length ? 'إنهاء وإظهار النتائج' : 'السؤال التالي'}
          </button>
        </div>
      )}

      {tab === 'contest' && phase === 'results' && (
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
