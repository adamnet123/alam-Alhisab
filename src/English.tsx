import { parseNum } from './digits';
import { useMemo, useState } from 'react';
import { speak, listen, speechSupport } from './english/speech';
import { evaluate, type Evaluation } from './english/scoring';
import { DOMAINS, personalize, type Domain } from './english/content';
import { BANK_DOMAINS } from './english/bank';
import { BOOK_UNITS } from './english/data/book-structure';

// كل وحدة من المنهج تُربط بمجال التدريب الأقرب لموضوعها (بدون نسخ أي نص من الكتب).
const UNIT_DOMAIN: Record<string, string> = {
  "It's a happy day!": 'b-s-time', "Let's dress up!": 'b-w-clothes', 'Hobbies': 'b-w-verbs',
  'Fun on the farm': 'b-w-animals', 'Out in the forest': 'b-w-nature', 'New school': 'b-w-school',
  'Picnic time!': 'b-w-food', 'Along the wadi': 'b-w-nature', 'Talent show': 'b-w-verbs',
  'Then and now': 'b-s-time', "Let's explore!": 'b-w-nature', 'Off to the shops': 'b-w-food',
  'Happy homes': 'b-w-home', 'Favourite clothes': 'b-w-clothes', 'Adventures': 'b-w-transport',
};
import './english/english.css';

const FRIENDS_KEY = 'burhan-english-friends';
const MAX_FRIENDS = 8;

const NAME_KEY = 'burhan-english-name';
const LATIN_NAME = /^[A-Za-z][A-Za-z .'-]{0,19}$/;

/** يكتب الاسم بحرف كبير في أوله، لتبدو الجمل الإنجليزية صحيحة. */
export function cap(s: string): string {
  return s.trim().replace(/\b[a-z]/g, c => c.toUpperCase());
}
function readName(): string {
  return localStorage.getItem(NAME_KEY) || '';
}
function readFriends(): string[] {
  try { return JSON.parse(localStorage.getItem(FRIENDS_KEY) || '[]'); } catch { return []; }
}

function Words({ text }: { text: string }) {
  return <span className="en-words">{text}</span>;
}

function Feedback({ ev }: { ev: Evaluation }) {
  return (
    <div className={`en-feedback ${ev.passed ? 'ok' : 'retry'}`}>
      <p>{ev.passed ? 'أحسنت! نطقك صحيح 👏' : 'قريب! راجع الكلمات المميزة بالأحمر.'}</p>
      <p className="en-marks">
        {ev.words.map((w, i) => <span key={i} className={w.ok ? 'mark-ok' : 'mark-bad'}>{w.word} </span>)}
      </p>
      {ev.heard && <p className="muted">سمعتُ: "{ev.heard}"</p>}
    </div>
  );
}

function Practice({ target, arabic, onPassed }: { target: string; arabic: string; onPassed: () => void }) {
  const support = speechSupport();
  const [ev, setEv] = useState<Evaluation | null>(null);
  const [fails, setFails] = useState(0);
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  const check = (heard: string) => {
    const r = evaluate(target, heard);
    setEv(r);
    if (r.passed) { setNote(''); onPassed(); } else setFails(f => f + 1);
  };
  const say = async () => {
    setBusy(true); setNote('');
    try { check(await listen()); }
    catch { setNote('لم أسمع جملة واضحة. حاول مرة أخرى، أو اكتب الجملة.'); }
    finally { setBusy(false); }
  };

  return (
    <div className="en-practice">
      <div className="en-row">
        <button className="btn" onClick={() => speak(target)}>🔊 استمع</button>
        <button className="btn secondary" onClick={() => speak(target, 0.6)}>🐢 ببطء</button>
        {support.listen && <button className="btn success" disabled={busy} onClick={say}>🎤 {busy ? 'أستمع...' : 'تحدّث'}</button>}
      </div>
      {!support.listen && (
        <div className="en-typed">
          <p className="muted">التعرف على الصوت غير متاح هنا، اكتب الجملة:</p>
          <input value={typed} onChange={e => setTyped(e.target.value)} placeholder="اكتب الجملة بالإنجليزية" />
          <button className="btn" onClick={() => check(typed)}>تحقق</button>
        </div>
      )}
      {note && <p className="muted">{note}</p>}
      {ev && <Feedback ev={ev} />}
      {fails >= 2 && (
        <div className="en-help">
          <p>الترجمة: <b>{arabic}</b></p>
          <button className="btn secondary" onClick={() => speak(target, 0.5)}>🐢 استمع ببطء وكرّر</button>
        </div>
      )}
      {fails >= 2 && <button className="btn secondary" onClick={onPassed}>تخطّ هذه الجملة</button>}
    </div>
  );
}

function DomainView({ domain, name, friend, onBack }: { domain: Domain; name: string; friend: string; onBack: () => void }) {
  const [mode, setMode] = useState<'words' | 'dialogue'>('words');
  const [i, setI] = useState(0);
  const [stars, setStars] = useState(0);
  const P = (t: string) => personalize(t, name, friend);

  const words = domain.words;
  const lines = domain.dialogue;
  const done = mode === 'words' ? i >= words.length : i >= lines.length;

  return (
    <div className="en-domain">
      <div className="en-row">
        <button className="btn secondary" onClick={onBack}>← المجالات</button>
        <span className="muted">⭐ {stars}</span>
      </div>
      <h3>{domain.icon} {domain.title}</h3>
      <div className="en-row">
        <button className={`btn ${mode === 'words' ? '' : 'secondary'}`} onClick={() => { setMode('words'); setI(0); }}>المفردات والجمل</button>
        <button className={`btn ${mode === 'dialogue' ? '' : 'secondary'}`} onClick={() => { setMode('dialogue'); setI(0); }}>الحوار</button>
      </div>
      {done && <div className="en-done"><p>🎉 أنهيت هذا القسم يا {name}!</p><button className="btn" onClick={() => setI(0)}>أعد من البداية</button></div>}
      {!done && mode === 'words' && (
        <div className="card en-card">
          <p className="en-big">{words[i].en}</p>
          <p className="en-ar">{words[i].ar}</p>
          <p><Words text={P(words[i].sentence)} /></p>
          <p className="muted">{P(words[i].sentenceAr)}</p>
          <Practice key={`w${i}`} target={P(words[i].sentence)} arabic={P(words[i].sentenceAr)} onPassed={() => { setStars(s => s + 1); setI(x => x + 1); }} />
          <p className="muted">{i + 1} من {words.length}</p>
        </div>
      )}
      {!done && mode === 'dialogue' && (
        <div className="card en-card">
          {lines[i].speaker === 'tutor' ? (
            <>
              <p className="muted">🧑‍🏫 المعلّم</p>
              <p><Words text={P(lines[i].en)} /></p>
              <p className="muted">{P(lines[i].ar)}</p>
              <button className="btn" onClick={() => speak(P(lines[i].en))}>🔊 استمع</button>
              <button className="btn success" onClick={() => setI(x => x + 1)}>التالي ←</button>
            </>
          ) : (
            <>
              <p className="muted">🧒 أنت</p>
              <p className="muted">{P(lines[i].ar)}</p>
              <Practice key={`d${i}`} target={P(lines[i].en)} arabic={P(lines[i].ar)} onPassed={() => { setStars(s => s + 1); setI(x => x + 1); }} />
            </>
          )}
          <p className="muted">{i + 1} من {lines.length}</p>
        </div>
      )}
    </div>
  );
}

function MathView({ name, friend }: { name: string; friend: string }) {
  const problems = useMemo(() => {
    const items = ['apples', 'pens', 'stickers', 'books', 'dates'];
    return Array.from({ length: 5 }, (_, k) => {
      const a = 2 + ((k * 7 + name.length) % 8), b = 1 + ((k * 5 + friend.length) % 6);
      const item = items[k % items.length];
      return { a, b, item, answer: a + b };
    });
  }, [name, friend]);
  const [answers, setAnswers] = useState<string[]>(Array(5).fill(''));
  return (
    <div className="card en-card">
      <h3>➕ مسائل الحساب بالإنجليزية</h3>
      {problems.map((p, k) => (
        <div key={k} className="en-problem">
          <p>{personalize(`${'{name}'} has ${p.a} ${p.item}. ${'{friend}'} gives ${'{name}'} ${p.b} more. How many ${p.item} does ${'{name}'} have now?`, name, friend)}</p>
          <input inputMode="numeric" placeholder="الجواب" value={answers[k]} onChange={e => setAnswers(a => a.map((x, j) => (j === k ? e.target.value.replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))) : x)))} />
          {answers[k] !== '' && (parseNum(answers[k]) === p.answer
            ? <span className="mark-ok">✅ correct!</span>
            : <span className="mark-bad">جرّب مرة أخرى</span>)}
        </div>
      ))}
    </div>
  );
}

export default function English() {
  const [name] = useState(readName);
  const [friends, setFriends] = useState<string[]>(readFriends);
  const [newFriend, setNewFriend] = useState('');
  const [myName, setMyName] = useState(name);
  const [nameErr, setNameErr] = useState('');
  const saveName = () => {
    const v = cap(myName);
    if (!LATIN_NAME.test(v)) { setNameErr('اكتب اسمك بالحروف الإنجليزية فقط، مثل: Ahmed'); return; }
    localStorage.setItem(NAME_KEY, v); setMyName(v); setNameErr(""); window.location.reload();
  };
  const [domainId, setDomainId] = useState<string | null>(null);
  const [tab, setTab] = useState<'domains' | 'math' | 'book'>('domains');
  const friend = friends[0] || 'Friend';

  const addFriend = () => {
    const v = cap(newFriend);
    if (!LATIN_NAME.test(v)) { setNameErr('اكتب اسم الصديق بالحروف الإنجليزية، مثل: Sara'); return; }
    setNameErr('');
    if (friends.includes(v) || friends.length >= MAX_FRIENDS) return;
    const next = [...friends, v];
    setFriends(next); localStorage.setItem(FRIENDS_KEY, JSON.stringify(next)); setNewFriend('');
  };
  const removeFriend = (f: string) => {
    const next = friends.filter(x => x !== f);
    setFriends(next); localStorage.setItem(FRIENDS_KEY, JSON.stringify(next));
  };

  const domain = [...DOMAINS, ...BANK_DOMAINS].find(d => d.id === domainId);

  return (
    <div className="en-page">
      <div className="card en-card">
        <h3>🙋 اسمك بالإنجليزية</h3>
        <div className="en-row">
          <input value={myName} onChange={e => setMyName(e.target.value)} placeholder="مثال: Ahmed" maxLength={20} />
          <button className="btn" onClick={saveName}>حفظ</button>
        </div>
        {name && <p className="muted">سيُنادى بالاسم: <b>{name}</b></p>}
        {!name && <p className="muted">اكتب اسمك لتدخل في الجمل والحوارات.</p>}
        {nameErr && <p className="mark-bad">{nameErr}</p>}
      </div>
      <div className="card en-card">
        <h3>👫 أصدقاؤك</h3>
        <p className="muted">أضف أسماء أصدقائك بالإنجليزية لتدخل في الجمل والحوارات (حتى {MAX_FRIENDS}).</p>
        {nameErr && <p className="mark-bad">{nameErr}</p>}
        <div className="en-row">
          <input value={newFriend} onChange={e => setNewFriend(e.target.value)} placeholder="اسم الصديق" maxLength={20} />
          <button className="btn" onClick={addFriend}>إضافة</button>
        </div>
        <div className="en-row">
          {friends.map(f => <span key={f} className="en-chip">{f} <button onClick={() => removeFriend(f)} aria-label={`حذف ${f}`}>×</button></span>)}
        </div>
      </div>

      {!domain && (
        <>
          <div className="en-row">
            <button className={`btn ${tab === 'domains' ? '' : 'secondary'}`} onClick={() => setTab('domains')}>المجالات</button>
            <button className={`btn ${tab === 'math' ? '' : 'secondary'}`} onClick={() => setTab('math')}>الحساب بالإنجليزية</button>
            <button className={`btn ${tab === 'book' ? '' : 'secondary'}`} onClick={() => setTab('book')}>وحدات المنهج</button>
          </div>
          {tab === 'domains' && (
            <div className="en-grid">
              {[...DOMAINS, ...BANK_DOMAINS].map(d => (
                <button key={d.id} className="card en-tile" onClick={() => setDomainId(d.id)}>
                  <span className="en-icon">{d.icon}</span>{d.title}
                </button>
              ))}
            </div>
          )}
          {tab === 'book' && (
            <div className="en-book">
              {[3, 4, 5, 6].map(g => (
                <div className="card en-card" key={g}>
                  <h3>الصف {g}</h3>
                  {BOOK_UNITS.filter(u => u.grade === g).map(u => (
                    <button key={u.title} className="btn secondary en-unit" onClick={() => UNIT_DOMAIN[u.title] && setDomainId(UNIT_DOMAIN[u.title])}>
                      {u.titleAr} · {u.topic}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          )}
          {tab === 'math' && (name ? <MathView name={name} friend={friend} /> : <div className="card en-card"><p>اكتب اسمك بالإنجليزية أولاً لتظهر المسائل.</p></div>)}
        </>
      )}
      {domain && (name ? <DomainView key={domain.id} domain={domain} name={name} friend={friend} onBack={() => setDomainId(null)} /> : <div className="card en-card"><p>اكتب اسمك بالإنجليزية أولاً.</p><button className="btn secondary" onClick={() => setDomainId(null)}>رجوع</button></div>)}
    </div>
  );
}
