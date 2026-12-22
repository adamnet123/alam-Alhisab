import { parseNum } from './digits';
import { useEffect, useState } from 'react';
import { makeQuestion, type Grade, type Operation, type Question } from './data';
import './academy.css';

// ===== الشخصيات (11 شخصية من صور المصمم) =====
export const AVATARS = [
  { id: 'penguin', name: 'البطريق الأستاذ' }, { id: 'koala', name: 'الكوالا المهندس' }, { id: 'tiger', name: 'النمر البطل' },
  { id: 'squirrel', name: 'السنجاب الذكي' }, { id: 'lion', name: 'الأسد الشجاع' }, { id: 'hedgehog', name: 'القنفذ العالم' },
  { id: 'rabbit', name: 'الأرنب المبدع' }, { id: 'raccoon', name: 'الراكون المستكشف' }, { id: 'cat_astronaut', name: 'القطة رائدة الفضاء' },
  { id: 'panda_teacher', name: 'الباندا المعلم' }, { id: 'fox_explorer', name: 'الثعلب المستكشف' },
];
export const avatarSrc = (id: string) => `avatars/${id}.png`;

// ===== الجزر الأربع (كل جزيرة اختبار من 10 أسئلة) =====
type Island = { id: string; name: string; ops: Operation[]; color: string; icon: string };
const ISLANDS: Island[] = [
  { id: 'ops', name: 'جزيرة الجمع والطرح', ops: ['addition', 'subtraction'], color: '#0ea5e9', icon: '➕' },
  { id: 'mul', name: 'غابة الضرب', ops: ['multiplication'], color: '#22c55e', icon: '✖️' },
  { id: 'div', name: 'قلعة القسمة', ops: ['division'], color: '#f97316', icon: '➗' },
  { id: 'life', name: 'مدينة المسائل (بالريال)', ops: ['life'], color: '#a855f7', icon: '🛒' },
];

// ===== المتجر والشارات =====
const STICKERS = [
  { e: '🚀', n: 'صاروخ ذهبي', p: 30 }, { e: '🏆', n: 'كأس الأبطال', p: 40 }, { e: '🦁', n: 'أسد ذكي', p: 50 }, { e: '👑', n: 'تاج الملك', p: 60 },
  { e: '🪐', n: 'كوكب زحل', p: 70 }, { e: '💎', n: 'جوهرة نادرة', p: 80 }, { e: '🦄', n: 'يونيكورن', p: 90 }, { e: '🐉', n: 'تنين الحكمة', p: 100 },
  { e: '⭐', n: 'نجمة لامعة', p: 110 }, { e: '🧠', n: 'عقل خارق', p: 120 }, { e: '🦖', n: 'ديناصور لطيف', p: 130 }, { e: '🌈', n: 'قوس قزح', p: 150 },
];
const BADGES: Record<string, [string, string]> = {
  first: ['🌟', 'أول نجمة'], ops: ['🏅', 'أتقن الجمع والطرح'], mul: ['🏅', 'أتقن الضرب'],
  div: ['🏅', 'أتقن القسمة'], life: ['🏅', 'أتقن المسائل'], perfect: ['💎', 'اختبار كامل بلا أخطاء'], coins100: ['💰', 'جمعت 100 عملة'],
};

type Store = { coins: number; earned: number; owned: number[]; badges: string[]; passed: string[]; hist: Record<string, boolean[]>; right: number; wrong: number; islandStats: Record<string, { right: number; wrong: number }> };
const KEY = 'burhan-academy';
const EMPTY: Store = { coins: 0, earned: 0, owned: [], badges: [], passed: [], hist: {}, right: 0, wrong: 0, islandStats: {} };
const TEACHER_PIN = '1234';
const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const ar = (s: string | number) => String(s).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

function loadStore(): Store {
  try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return EMPTY; }
}
function tone(freqs: number[]) {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    freqs.forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f;
      const t = ctx.currentTime + i * 0.12; g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.2, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.3);
    });
  } catch { /* الصوت اختياري */ }
}
function choicesFor(answer: number): number[] {
  const spread = Math.max(6, Math.round(answer * 0.08));
  const set = new Set([answer]); let guard = 0;
  while (set.size < 4 && guard++ < 200) { const v = answer + rnd(-spread, spread); if (v >= 0 && v !== answer) set.add(v); }
  return [...set].sort(() => Math.random() - 0.5);
}

export default function Academy({ grade, avatarId, onAvatar }: { grade: Grade; avatarId: string; onAvatar: (id: string) => void }) {
  const [store, setStore] = useState<Store>(loadStore);
  const [tab, setTab] = useState<'map' | 'play' | 'shop' | 'album' | 'teacher'>('map');
  const [active, setActive] = useState<number>(0);
  const [q, setQ] = useState<Question | null>(null);
  const [choices, setChoices] = useState<number[] | null>(null);
  const [typed, setTyped] = useState('');
  const [msg, setMsg] = useState<{ t: string; ok: boolean | null }>({ t: '', ok: null });
  const [answered, setAnswered] = useState(false);
  const [toast, setToast] = useState('');
  const [teacherOk, setTeacherOk] = useState(false);

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(store)); }, [store]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2800); return () => clearTimeout(t); }, [toast]);

  const unlocked = (k: number) => k === 0 || store.passed.includes(ISLANDS[k - 1].id);
  const attempt = (id: string) => store.hist[id] ?? [];

  function nextQuestion(island: Island) {
    const op = island.ops[rnd(0, island.ops.length - 1)];
    const question = makeQuestion(op, grade, 1);
    setQ(question);
    setChoices(Math.random() < 0.5 && question.answer >= 0 && question.skill !== 'الأعداد العشرية' ? choicesFor(question.answer) : null);
    setTyped(''); setAnswered(false); setMsg({ t: '', ok: null });
  }
  function openIsland(k: number) {
    if (!unlocked(k)) { tone([300, 260]); setToast('أكمل الجزيرة السابقة أولاً 🔒'); return; }
    setActive(k); setTab('play'); nextQuestion(ISLANDS[k]);
  }

  function record(ok: boolean) {
    const island = ISLANDS[active];
    setStore(s => {
      const list = [...(s.hist[island.id] ?? []), ok];
      const prevIs = s.islandStats?.[island.id] ?? { right: 0, wrong: 0 };
      const next: Store = { ...s, right: s.right + (ok ? 1 : 0), wrong: s.wrong + (ok ? 0 : 1), hist: { ...s.hist }, islandStats: { ...(s.islandStats ?? {}), [island.id]: { right: prevIs.right + (ok ? 1 : 0), wrong: prevIs.wrong + (ok ? 0 : 1) } } };
      if (ok) {
        next.coins += 10; next.earned += 10;
        if (!next.badges.includes('first')) next.badges = [...next.badges, 'first'];
        if (next.earned >= 100 && !next.badges.includes('coins100')) next.badges = [...next.badges, 'coins100'];
      }
      if (list.length === 10) {
        const score = list.filter(Boolean).length;
        if (score >= 9 && !next.passed.includes(island.id)) {
          next.passed = [...next.passed, island.id];
          if (!next.badges.includes(island.id)) next.badges = [...next.badges, island.id];
          if (score === 10 && !next.badges.includes('perfect')) next.badges = [...next.badges, 'perfect'];
          setToast(`🎉 أتقنت ${island.name}! فُتحت الجزيرة التالية`);
        } else if (!next.passed.includes(island.id)) {
          setToast(`الاختبار: ${ar(score)} من ١٠. حاول مرة أخرى (الهدف ٩)`);
        }
        next.hist[island.id] = [];
      } else {
        next.hist[island.id] = list;
      }
      return next;
    });
  }
  function finish(ok: boolean, correct: number) {
    if (answered || !q) return;
    setAnswered(true);
    if (ok) { tone([523, 659, 784]); setMsg({ t: 'أحسنت! +١٠ عملات 🪙', ok: true }); }
    else { tone([330, 262]); setMsg({ t: `ليس الجواب! الصحيح: ${ar(correct)}`, ok: false }); }
    record(ok);
  }
  function submitTyped() {
    if (!q || typed.trim() === '') return;
    finish(parseNum(typed) === q.answer, q.answer);
  }

  function buy(i: number) {
    const s = STICKERS[i];
    if (store.coins < s.p || store.owned.includes(i)) return;
    setStore(x => ({ ...x, coins: x.coins - s.p, owned: [...x.owned, i] })); tone([659, 784, 988]);
  }
  function openBox() {
    if (store.coins < 50) { setToast('تحتاج 50 عملة لفتح الصندوق'); return; }
    const missing = STICKERS.map((_, i) => i).filter(i => !store.owned.includes(i));
    if (missing.length === 0) { setToast('عندك كل الستيكرات! 🎉'); return; }
    const got = missing[rnd(0, missing.length - 1)];
    setStore(x => ({ ...x, coins: x.coins - 50, owned: [...x.owned, got] })); tone([523, 659, 784, 1046]);
    setToast(`🎁 حصلت على: ${STICKERS[got].e} ${STICKERS[got].n}`);
  }

  function exportCSV() {
    const total = store.right + store.wrong;
    const passedNames = ISLANDS.filter(i => store.passed.includes(i.id)).map(i => i.name).join(' | ');
    const rows = [
      ['الجزر المُتقنة', 'الإجابات الصحيحة', 'الإجابات الخاطئة', 'دقة الإجابات %', 'العملات المكتسبة', 'الستيكرات', 'الشارات'],
      [passedNames, store.right, store.wrong, total ? Math.round(store.right * 100 / total) : 0, store.earned, store.owned.length, store.badges.map(b => BADGES[b]?.[1]).filter(Boolean).join(' | ')],
    ];
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'academy-scores.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  const island = ISLANDS[active];
  const h = attempt(island.id);
  const right = h.filter(Boolean).length;

  return (
    <section className="page-card">
      <div className="eyebrow">🏆 أكاديمية أبطال الرياضيات</div>
      <h1>رحلة الأبطال</h1>
      <div className="academy-progress" role="progressbar" aria-label="تقدم الجزر" aria-valuemin={0} aria-valuemax={ISLANDS.length} aria-valuenow={store.passed.length}>
        <div style={{ width: `${(store.passed.length / ISLANDS.length) * 100}%` }} />
        <span>{ar(store.passed.length)} / {ar(ISLANDS.length)} جزر مُتقنة</span>
      </div>
      <div className="bar-row">
        <span>🪙 {ar(store.coins)}</span>
        <span>🏅 {ar(store.badges.length)} شارات</span>
        <span>✅ {ar(store.passed.length)} من {ar(ISLANDS.length)} جزر</span>
      </div>
      <div className="stat-pills" style={{ margin: '12px 0' }}>
        <button className="soft-btn" onClick={() => setTab('map')}>🗺️ الخريطة</button>
        <button className="soft-btn" onClick={() => setTab('shop')}>🛍️ المتجر</button>
        <button className="soft-btn" onClick={() => setTab('album')}>📒 الألبوم والشارات</button>
        <button className="soft-btn" onClick={() => setTab('teacher')}>👩‍🏫 لوحة المعلم</button>
      </div>

      {tab === 'map' && (
        <>
          <div className="academy-islands">
            {ISLANDS.map((i, k) => {
              const lock = !unlocked(k);
              const passed = store.passed.includes(i.id);
              return (
                <button key={i.id} className={`academy-island ${lock ? 'locked' : ''}`} style={{ background: i.color }} onClick={() => openIsland(k)}>
                  <span className="big">{lock ? '🔒' : i.icon}</span>
                  <b>{i.name}</b>
                  <small>{lock ? 'مقفلة: أكمل الجزيرة السابقة' : passed ? '✅ مُتقنة' : `الاختبار: ${ar((store.hist[i.id] ?? []).length)} من ١٠`}</small>
                </button>
              );
            })}
          </div>
          <p className="lead">لكل جزيرة اختبار من 10 أسئلة. أجب عن 9 بشكل صحيح لتفتح الجزيرة التالية.</p>
        </>
      )}

      {tab === 'play' && q && (
        <div>
          <button className="soft-btn" onClick={() => setTab('map')}>⬅️ الخريطة</button>
          <h2>{island.name}</h2>
          <div className="academy-test">الاختبار: السؤال {ar(h.length + 1)} من ١٠ — إجابات صحيحة: {ar(right)} (الهدف ٩)</div>
          <div className="question-card">
            <h2 style={{ direction: 'ltr', textAlign: 'center' }}>{q.prompt}</h2>
            {choices ? (
              <div className="academy-choices">
                {choices.map(c => (
                  <button key={c} disabled={answered} onClick={() => finish(c === q.answer, q.answer)}>{ar(c)}</button>
                ))}
              </div>
            ) : (
              <div className="answer-row">
                <input value={typed} onChange={e => setTyped(e.target.value.replace(/[^0-9-]/g, ''))} onKeyDown={e => e.key === 'Enter' && submitTyped()} inputMode="numeric" disabled={answered} aria-label="الإجابة" />
                <button className="primary-btn" onClick={submitTyped} disabled={answered}>تحقق</button>
              </div>
            )}
            <div className="msg" style={{ color: msg.ok === true ? '#15803d' : msg.ok === false ? '#dc2626' : undefined, fontWeight: 700, textAlign: 'center', marginTop: 10 }}>{msg.t}</div>
            {answered && <div style={{ textAlign: 'center', marginTop: 10 }}><button className="primary-btn" onClick={() => nextQuestion(island)}>➡️ التالي</button></div>}
          </div>
        </div>
      )}

      {tab === 'shop' && (
        <>
          <h2>🛍️ متجر الستيكرات</h2>
          <div className="academy-grid">
            {STICKERS.map((s, i) => {
              const owned = store.owned.includes(i);
              return (
                <div key={s.n} className={`academy-card ${owned ? 'owned' : ''}`}>
                  <div className="e">{s.e}</div><b>{s.n}</b>
                  {owned ? <div>✅ عندك</div> : <button disabled={store.coins < s.p} onClick={() => buy(i)}>{ar(s.p)} 🪙</button>}
                </div>
              );
            })}
          </div>
          <div style={{ textAlign: 'center', marginTop: 12 }}><button className="primary-btn" onClick={openBox}>🎁 صندوق مفاجآت (٥٠ عملة)</button></div>
        </>
      )}

      {tab === 'album' && (
        <>
          <h2>📒 ألبوم الستيكرات</h2>
          <div className="academy-grid">
            {STICKERS.map((s, i) => store.owned.includes(i)
              ? <div key={s.n} className="academy-card owned"><div className="e">{s.e}</div><b>{s.n}</b></div>
              : <div key={s.n} className="academy-card off"><div className="e">❔</div><b>مفقود</b></div>)}
          </div>
          <h2 style={{ marginTop: 18 }}>🏅 الشارات</h2>
          <div className="academy-grid">
            {Object.keys(BADGES).map(id => (
              <div key={id} className={`academy-card ${store.badges.includes(id) ? 'owned' : 'off'}`}><div className="e">{BADGES[id][0]}</div><b>{BADGES[id][1]}</b></div>
            ))}
          </div>
          <h2 style={{ marginTop: 18 }}>اختر شخصيتك</h2>
          <div className="avatar-grid">
            {AVATARS.map(a => (
              <button key={a.id} className={`avatar-pick ${avatarId === a.id ? 'sel' : ''}`} onClick={() => onAvatar(a.id)}>
                <img src={avatarSrc(a.id)} alt={a.name} /><small>{a.name}</small>
              </button>
            ))}
          </div>
        </>
      )}

      {tab === 'teacher' && (
        <>
          <h2>👩‍🏫 لوحة المعلم</h2>
          {!teacherOk ? (
            <form onSubmit={e => { e.preventDefault(); const pin = (e.currentTarget.elements.namedItem('pin') as HTMLInputElement).value; if (pin === TEACHER_PIN) setTeacherOk(true); else setToast('الرقم السري غير صحيح'); }}>
              <input name="pin" type="password" inputMode="numeric" placeholder="الرقم السري" />
              <button className="primary-btn" type="submit">دخول</button>
            </form>
          ) : (
            <>
              <table style={{ width: '100%', textAlign: 'center' }}>
                <thead><tr><th>الجزر المُتقنة</th><th>الإجابات الصحيحة</th><th>الخاطئة</th><th>العملات</th><th>الستيكرات</th><th>الشارات</th></tr></thead>
                <tbody><tr>
                  <td>{ar(store.passed.length)} من {ar(ISLANDS.length)}</td><td>{ar(store.right)}</td><td>{ar(store.wrong)}</td>
                  <td>{ar(store.earned)}</td><td>{ar(store.owned.length)} من {ar(STICKERS.length)}</td><td>{ar(store.badges.length)}</td>
                </tr></tbody>
              </table>
              <h3 style={{ marginTop: 18 }}>📊 دقة الإجابات لكل جزيرة</h3>
              <svg viewBox="0 0 400 220" role="img" aria-label="رسم بياني لدقة الإجابات في كل جزيرة" style={{ width: '100%', maxWidth: 520 }}>
                {ISLANDS.map((i, k) => {
                  const st = store.islandStats?.[i.id] ?? { right: 0, wrong: 0 };
                  const tot = st.right + st.wrong;
                  const pct = tot ? Math.round((st.right * 100) / tot) : 0;
                  const h = (pct / 100) * 160;
                  const x = 40 + k * 90;
                  return (
                    <g key={i.id}>
                      <rect x={x} y={190 - h} width={50} height={Math.max(h, 2)} rx={10} fill={i.color} />
                      <text x={x + 25} y={190 - h - 6} textAnchor="middle" fontSize="16" fill="#1e1b4b" fontWeight="700">{ar(pct)}%</text>
                      <text x={x + 25} y={212} textAnchor="middle" fontSize="14" fill="#475569">{i.icon}</text>
                    </g>
                  );
                })}
                <line x1="20" y1="190" x2="390" y2="190" stroke="#cbd5e1" />
              </svg>
              <p className="lead">البيانات محفوظة على هذا الجهاز فقط.</p>
              <button className="primary-btn" onClick={exportCSV}>📥 تصدير CSV</button>
            </>
          )}
        </>
      )}

      {toast && <div className="toast">{toast}</div>}
    </section>
  );
}
