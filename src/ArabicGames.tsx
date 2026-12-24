import { useState } from 'react';
import { Check, ChevronLeft, RotateCcw } from 'lucide-react';
import data from './curriculum/arabic-s2-theme1.json';
import data2 from './curriculum/arabic-s2-theme2.json';
import data3 from './curriculum/islamic-s1-unit1.json';
import data4 from './curriculum/islamic-s1-unit2.json';
import data5 from './curriculum/islamic-s2-unit1.json';
import data6 from './curriculum/islamic-s2-unit2.json';
import data7 from './curriculum/citizenship-s1.json';
import data8 from './curriculum/citizenship-s2.json';
import data9 from './curriculum/science-s1.json';
import data10 from './curriculum/it-s1.json';

const asset = (p: string) => ((import.meta as unknown as { env: { BASE_URL: string } }).env.BASE_URL) + p.replace(/^\//, '');

type Pair = [string, string];
type Game = {
  kind: string; name: string; rules: string;
  pairs?: Pair[];
  order?: string[];
  questions?: { q: string; a: string }[];
  choices?: { task: string; good: boolean }[];
};
type Item = { id: string; title: string; bookPage: number; type: string; games: Game[]; pending?: string; note?: string; explain?: { paragraphs: string[]; svg?: string; photo?: string; img?: { src: string; marks: { n: number; x: number; y: number; name: string; detail: string }[] } } };
type Doc = { subject: string; grade: number; semester: number; book: string; theme: string; note: string; items: Item[] };

const DOCS = [data as Doc, data2 as Doc, data3 as Doc, data4 as Doc, data5 as Doc, data6 as Doc, data7 as Doc, data8 as Doc, data9 as Doc, data10 as Doc];
const AR = '٠١٢٣٤٥٦٧٨٩';
const toAr = (n: number | string) => String(n).replace(/[0-9]/g, d => AR[Number(d)]);
const norm = (s: string) => s.replace(/[.,!?؟،]/g, '').replace(/\s+/g, ' ').trim();
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

function PairsGame({ pairs }: { pairs: Pair[] }) {
  const [options] = useState(() => shuffle(pairs.map(p => p[1])));
  const [picks, setPicks] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);
  const score = pairs.filter((p, i) => picks[i] === p[1]).length;
  return (
    <div>
      {pairs.map((p, i) => (
        <div key={i} className="help-row" style={{ alignItems: 'center' }}>
          <b style={{ minWidth: 120 }}>{p[0]}</b>
          <select value={picks[i] ?? ''} onChange={e => setPicks({ ...picks, [i]: e.target.value })}>
            <option value="">اختر</option>
            {options.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
          {checked && <span>{picks[i] === p[1] ? '✓' : '✗'}</span>}
        </div>
      ))}
      <div className="help-row">
        <button className="primary-btn" onClick={() => setChecked(true)}>تحقق <Check size={16} /></button>
        {checked && <span>النتيجة: {toAr(score)} من {toAr(pairs.length)}</span>}
      </div>
    </div>
  );
}

function OrderGame({ order }: { order: string[] }) {
  const [shuffled] = useState(() => shuffle(order));
  const [seq, setSeq] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const ok = seq.length === order.length && seq.every((s, i) => s === order[i]);
  return (
    <div>
      <p>اضغط العبارات بالترتيب الصحيح:</p>
      <div className="help-row" style={{ flexWrap: 'wrap' }}>
        {shuffled.filter(s => !seq.includes(s)).map(s => (
          <button key={s} className="soft-btn" onClick={() => setSeq([...seq, s])}>{s}</button>
        ))}
      </div>
      <ol>{seq.map(s => <li key={s}>{s}</li>)}</ol>
      <div className="help-row">
        <button className="primary-btn" onClick={() => setChecked(true)}>تحقق <Check size={16} /></button>
        <button className="soft-btn" onClick={() => { setSeq([]); setChecked(false); }}><RotateCcw size={15} /> إعادة</button>
        {checked && <span>{ok ? 'ترتيب صحيح، أحسنت!' : 'ليس بعد، جرّب مرة أخرى.'}</span>}
      </div>
    </div>
  );
}

function QuestionsGame({ questions }: { questions: { q: string; a: string }[] }) {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);
  return (
    <div>
      {questions.map((x, i) => (
        <div key={i} style={{ marginBottom: 8 }}>
          <p>{x.q}</p>
          <input value={answers[i] ?? ''} onChange={e => setAnswers({ ...answers, [i]: e.target.value })} placeholder="اكتب إجابتك" />
          {checked && <span style={{ marginInlineStart: 8 }}>{norm(answers[i] ?? '') === norm(x.a) ? '✓' : `الجواب: ${x.a}`}</span>}
        </div>
      ))}
      <button className="primary-btn" onClick={() => setChecked(true)}>تحقق <Check size={16} /></button>
    </div>
  );
}

function ChoicesGame({ choices }: { choices: { task: string; good: boolean }[] }) {
  const [picks, setPicks] = useState<Record<number, boolean>>({});
  const [checked, setChecked] = useState(false);
  const score = choices.filter((c, i) => picks[i] === c.good).length;
  return (
    <div>
      {choices.map((c, i) => (
        <div key={i} className="help-row" style={{ alignItems: 'center' }}>
          <span style={{ minWidth: 200 }}>{c.task}</span>
          <button className={picks[i] === true ? 'primary-btn' : 'soft-btn'} onClick={() => setPicks({ ...picks, [i]: true })}>مفيد</button>
          <button className={picks[i] === false ? 'primary-btn' : 'soft-btn'} onClick={() => setPicks({ ...picks, [i]: false })}>غير مفيد</button>
          {checked && <span>{picks[i] === c.good ? '✓' : '✗'}</span>}
        </div>
      ))}
      <div className="help-row">
        <button className="primary-btn" onClick={() => setChecked(true)}>تحقق <Check size={16} /></button>
        {checked && <span>النتيجة: {toAr(score)} من {toAr(choices.length)}</span>}
      </div>
    </div>
  );
}

function GameCard({ g }: { g: Game }) {
  return (
    <div className="question-card">
      <div className="eyebrow">{g.kind}</div>
      <h3>{g.name}</h3>
      <p className="lead">{g.rules}</p>
      {g.pairs && <PairsGame pairs={g.pairs} />}
      {g.order && <OrderGame order={g.order} />}
      {g.questions && <QuestionsGame questions={g.questions} />}
      {g.choices && <ChoicesGame choices={g.choices} />}
    </div>
  );
}

export default function ArabicGames({ subject }: { subject?: string }) {
  const [docIdx, setDocIdx] = useState(() => Math.max(0, DOCS.findIndex(d => d.subject === subject)));
  const [openId, setOpenId] = useState<string | null>(null);
  const DOC = DOCS[docIdx];
  const item = DOC.items.find(i => i.id === openId);
  const subjects = subject ? [] : Array.from(new Set(DOCS.map(d => d.subject)));
  const themes = DOCS.map((d, i) => ({ d, i })).filter(x => x.d.subject === DOC.subject);
  return (
    <section className="page-card">
      {subjects.length > 0 && <div className="help-row">{subjects.map(sub => <button key={sub} className={sub === DOC.subject ? 'primary-btn' : 'soft-btn'} onClick={() => { setDocIdx(DOCS.findIndex(d => d.subject === sub)); setOpenId(null); }}>{sub}</button>)}</div>}
      {themes.length > 1 && <div className="help-row">{themes.map(({ d, i }) => <button key={i} className={i === docIdx ? 'primary-btn' : 'soft-btn'} onClick={() => { setDocIdx(i); setOpenId(null); }}>{d.theme}</button>)}</div>}
      <div className="eyebrow">{DOC.subject} · الصف {toAr(DOC.grade)} · {DOC.book}</div>
      <h1>{DOC.theme}</h1>
      <p className="lead">{DOC.note}</p>
      {!item && (
        <div className="library-list">
          {DOC.items.map((it, i) => (
            <button key={it.id} onClick={() => setOpenId(it.id)}>
              <span>{toAr(i + 1)}</span>
              <b>{it.title}</b>
              <small>{it.games.length ? `${toAr(it.games.length)} ألعاب · ص ${toAr(it.bookPage)}` : `قيد الإعداد · ص ${toAr(it.bookPage)}`}</small>
              <ChevronLeft size={17} />
            </button>
          ))}
        </div>
      )}
      {item && (
        <div>
          <button className="soft-btn" onClick={() => setOpenId(null)}>رجوع إلى العناصر</button>
          <h2>{item.title}</h2>
          {item.explain && (
            <div className="help-row" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
              <h3>شرح الدرس</h3>
              {item.explain.img && (
                <div>
                  <div style={{ position: 'relative', maxWidth: 414, margin: '0 auto' }}>
                    <img src={asset(item.explain.img.src)} alt={item.title} style={{ width: '100%', display: 'block' }} />
                    {item.explain.img.marks.map(m => (
                      <span key={m.n} style={{ position: 'absolute', left: `${m.x}%`, top: `${m.y}%`, transform: 'translate(-50%, -50%)', background: '#0f766e', color: '#fff', borderRadius: '50%', width: 26, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: 14 }}>{toAr(m.n)}</span>
                    ))}
                  </div>
                  <ol style={{ paddingRight: 20 }}>
                    {item.explain.img.marks.map(m => <li key={m.n}><b>{m.name}:</b> {m.detail}</li>)}
                  </ol>
                </div>
              )}
              {item.explain.photo && <img src={asset(item.explain.photo)} alt={item.title} style={{ width: '100%', maxWidth: 520, margin: '0 auto', display: 'block', borderRadius: 12 }} />}
              {item.explain.svg && <div dangerouslySetInnerHTML={{ __html: item.explain.svg }} />}
              {item.explain.paragraphs.map((t, i) => <p key={i}>{t}</p>)}
            </div>
          )}
          <p className="lead">ص {toAr(item.bookPage)} في الكتاب</p>
          {item.note && <p>{item.note}</p>}
          {item.games.length === 0 && <p>{item.pending ?? 'لا توجد ألعاب بعد.'}</p>}
          {item.games.map((g, i) => <GameCard key={i} g={g} />)}
        </div>
      )}
    </section>
  );
}
