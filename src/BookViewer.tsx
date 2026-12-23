// عارض كتب المنهج (ملفات PDF يرفعها المستخدم من جهازه).
// لا تُرفع الكتب إلى الموقع؛ تُفتح محلياً فقط. الرسم والملاحظات تُحفظ على جهاز الطالب.
import { useEffect, useRef, useState } from 'react';
import * as pdfjs from 'pdfjs-dist';
const pdfWorker = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
import { Calculator, Eraser, Highlighter, Pencil, Undo2, Trash2 } from 'lucide-react';

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

type Point = { x: number; y: number };
type Stroke = { tool: 'pen' | 'highlight'; color: string; width: number; points: Point[] };
type Note = { id: string; x: number; y: number; text: string };

const INK_PREFIX = 'sara-book-ink:';
const NOTE_PREFIX = 'sara-book-notes:';

function loadPage<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; }
}
function savePage(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* مساحة الجهاز ممتلئة */ }
}


const OFFICIAL_BOOKS: { grade: string; title: string; url: string }[] = [
  { grade: '٤', title: 'التربية الإسلامية - الفصل الأول (1)', url: 'https://home.moe.gov.om/ar/manaheg/67/show/85' },
  { grade: '٤', title: 'التربية الإسلامية - الفصل الأول (2)', url: 'https://home.moe.gov.om/ar/manaheg/67/show/86' },
  { grade: '٤', title: 'التربية الإسلامية - الفصل الثاني (1)', url: 'https://home.moe.gov.om/ar/manaheg/68/show/87' },
  { grade: '٤', title: 'التربية الإسلامية - الفصل الثاني (2)', url: 'https://home.moe.gov.om/ar/manaheg/68/show/88' },
  { grade: '٤', title: 'أحب لغتي - دليل ولي الأمر', url: 'https://home.moe.gov.om/ar/manaheg/69/show/89' },
  { grade: '٤', title: 'أحب لغتي - الفصل الأول (1)', url: 'https://home.moe.gov.om/ar/manaheg/70/show/90' },
  { grade: '٤', title: 'أحب لغتي - الفصل الأول (2)', url: 'https://home.moe.gov.om/ar/manaheg/70/show/91' },
  { grade: '٤', title: 'أحب لغتي - الفصل الثاني (1)', url: 'https://home.moe.gov.om/ar/manaheg/71/show/92' },
  { grade: '٤', title: 'أحب لغتي - الفصل الثاني (2)', url: 'https://home.moe.gov.om/ar/manaheg/71/show/93' },
  { grade: '٤', title: 'English - Class Book - الفصل الأول', url: 'https://home.moe.gov.om/ar/manaheg/73/show/94' },
  { grade: '٤', title: 'English - Activity Book - الفصل الأول', url: 'https://home.moe.gov.om/ar/manaheg/73/show/95' },
  { grade: '٤', title: 'English - Class Book - الفصل الثاني', url: 'https://home.moe.gov.om/ar/manaheg/74/show/96' },
  { grade: '٤', title: 'الصف الرابع - الفصل 4A - كتاب الطالب (نسخة إلكترونية)', url: 'https://ict.moe.gov.om/book/PDF/4/cls4_4A_CB_eBooks/index.html' },
  { grade: '٤', title: 'الصف الرابع - الفصل 4A - كتاب النشاط', url: 'https://ict.moe.gov.om/book/PDF/4/cls4_4A_AB/index.html' },
  { grade: '٤', title: 'الصف الرابع - الفصل 4B - كتاب الطالب', url: 'https://ict.moe.gov.om/book/PDF/4/cls4_4B_CB/index.html' },
  { grade: '٤', title: 'الصف الرابع - الفصل 4B - كتاب الطالب (نسخة إلكترونية)', url: 'https://ict.moe.gov.om/book/PDF/4/cls4_4B_CB_eBooks/index.html' },
  { grade: '٤', title: 'الصف الرابع - الفصل 4B - كتاب النشاط', url: 'https://ict.moe.gov.om/book/PDF/4/cls4_4B_AB/index.html' },
  { grade: '٥', title: 'الصف الخامس - الفصل 5A - كتاب الطالب (نسخة إلكترونية)', url: 'https://ict.moe.gov.om/book/PDF/5/cls5_cb_5A_eBooks/index.html' },
  { grade: '٥', title: 'الصف الخامس - الفصل 5A - كتاب النشاط (نسخة إلكترونية)', url: 'https://ict.moe.gov.om/book/PDF/5/cls5_Activity_5A_eBooks/index.html' },
  { grade: '٦', title: 'التربية الإسلامية - الفصل الأول', url: 'https://home.moe.gov.om/ar/manaheg/110/show/130' },
  { grade: '٦', title: 'التربية الإسلامية', url: 'https://home.moe.gov.om/ar/manaheg/109/show/131' },
  { grade: '٦', title: 'اللغة العربية - الفصل الأول', url: 'https://home.moe.gov.om/ar/manaheg/112/show/132' },
  { grade: '٦', title: 'اللغة العربية - الفصل الثاني', url: 'https://home.moe.gov.om/ar/manaheg/113/show/133' },
  { grade: '٦', title: 'English - Class Book - الفصل الأول', url: 'https://home.moe.gov.om/ar/manaheg/115/show/134' },
  { grade: '٦', title: 'English - Activity Book - الفصل الأول', url: 'https://home.moe.gov.om/ar/manaheg/115/show/135' },
  { grade: '٦', title: 'English - Class Book - الفصل الثاني', url: 'https://home.moe.gov.om/ar/manaheg/116/show/136' },
  { grade: '٦', title: 'English - Workbook - الفصل الثاني', url: 'https://home.moe.gov.om/ar/manaheg/116/show/137' },
  { grade: '٦', title: 'الرياضيات - كتاب الطالب - الفصل الأول', url: 'https://home.moe.gov.om/ar/manaheg/118/show/138' },
  { grade: '٦', title: 'الرياضيات - كتاب الطالب - الفصل الثاني', url: 'https://home.moe.gov.om/ar/manaheg/119/show/139' },
  { grade: '٦', title: 'الرياضيات - كتاب النشاط - الفصل الأول', url: 'https://home.moe.gov.om/ar/manaheg/118/show/140' },
  { grade: '٦', title: 'الرياضيات - كتاب النشاط - الفصل الثاني', url: 'https://home.moe.gov.om/ar/manaheg/119/show/141' },
];

function OfficialBooks() {
  return (
    <div className="book-shelf-grade">
      <h2>كتب الموقع الرسمي (اضغط مشاهدة)</h2>
      <details className="library-embed" style={{ margin: '8px 0' }}>
        <summary>عرض مكتبة المناهج داخل التطبيق</summary>
        <p style={{ fontSize: 13 }}>إن لم تظهر المكتبة هنا، افتحها مباشرة من الزر أدناه.</p>
        <a href="https://home.moe.gov.om/module.php?CatID=0&GetLang=ar&g=108&m=manaheg&s=0" target="_blank" rel="noopener noreferrer">فتح مكتبة المناهج في نافذة جديدة</a>
        <iframe title="مكتبة المناهج - وزارة التربية والتعليم" src="https://home.moe.gov.om/module.php?CatID=0&GetLang=ar&g=108&m=manaheg&s=0" style={{ width: '100%', height: 520, border: '0.5px solid #d1d5db', borderRadius: 12, marginTop: 8 }} />
      </details>
      {OFFICIAL_BOOKS.map(b => (
        <a key={b.url} className="book-card official-book" data-grade={b.grade} href={b.url} target="_blank" rel="noopener noreferrer">
          <span>مشاهدة: {b.title}</span>
        </a>
      ))}
    </div>
  );
}

export default function BookViewer() {
  const [file, setFile] = useState<{ name: string; data: ArrayBuffer } | null>(null);
  const [doc, setDoc] = useState<pdfjs.PDFDocumentProxy | null>(null);
  const [pageNo, setPageNo] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [tool, setTool] = useState<'pen' | 'highlight' | 'eraser'>('pen');
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [noteText, setNoteText] = useState('');
  const [error, setError] = useState('');
  const [jumpTo, setJumpTo] = useState('');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inkRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef<Stroke | null>(null);
  const bookKey = file ? `${file.name}:${pageNo}` : '';

  // فتح الملف المختار
  useEffect(() => {
    if (!file) { setDoc(null); return; }
    let cancelled = false;
    pdfjs.getDocument({ data: file.data.slice(0) }).promise
      .then(d => { if (!cancelled) { setDoc(d); setPageCount(d.numPages); setPageNo(1); } })
      .catch(() => { if (!cancelled) setError('تعذّر فتح هذا الملف. تأكد أنه PDF صالح.'); });
    return () => { cancelled = true; };
  }, [file]);

  // تحميل الرسم والملاحظات الخاصة بالصفحة الحالية
  useEffect(() => {
    if (!bookKey) return;
    setStrokes(loadPage<Stroke[]>(INK_PREFIX + bookKey, []));
    setNotes(loadPage<Note[]>(NOTE_PREFIX + bookKey, []));
  }, [bookKey]);

  // عرض الصفحة
  useEffect(() => {
    if (!doc || !canvasRef.current) return;
    let cancelled = false;
    (async () => {
      const page = await doc.getPage(pageNo);
      if (cancelled || !canvasRef.current) return;
      const width = Math.min(900, canvasRef.current.parentElement?.clientWidth || 800);
      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: width / base.width });
      const canvas = canvasRef.current;
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      if (inkRef.current) { inkRef.current.width = viewport.width; inkRef.current.height = viewport.height; }
      await page.render({ canvasContext: canvas.getContext('2d')!, viewport }).promise;
    })().catch(() => setError('تعذّر عرض هذه الصفحة.'));
    return () => { cancelled = true; };
  }, [doc, pageNo]);

  // رسم الخطوط فوق الصفحة
  useEffect(() => {
    const ink = inkRef.current;
    if (!ink) return;
    const ctx = ink.getContext('2d')!;
    ctx.clearRect(0, 0, ink.width, ink.height);
    for (const s of strokes) {
      ctx.save();
      ctx.globalAlpha = s.tool === 'highlight' ? 0.35 : 1;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      s.points.forEach((p, i) => (i ? ctx.lineTo(p.x * ink.width, p.y * ink.height) : ctx.moveTo(p.x * ink.width, p.y * ink.height)));
      ctx.stroke();
      ctx.restore();
    }
  }, [strokes, doc, pageNo]);

  function pointOf(e: React.PointerEvent<HTMLCanvasElement>): Point {
    const r = inkRef.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  }

  // الممحاة تحذف الخطوط القريبة من نقطة اللمس
  function eraseAt(p: Point) {
    setStrokes(prev => {
      const next = prev.filter(s => !s.points.some(q => Math.hypot(q.x - p.x, q.y - p.y) < 0.02));
      if (next.length !== prev.length) savePage(INK_PREFIX + bookKey, next);
      return next;
    });
  }

  function onDown(e: React.PointerEvent<HTMLCanvasElement>) {
    inkRef.current?.setPointerCapture(e.pointerId);
    const p = pointOf(e);
    if (tool === 'eraser') { eraseAt(p); drawing.current = null; return; }
    drawing.current = tool === 'highlight'
      ? { tool: 'highlight', color: '#facc15', width: 22, points: [p] }
      : { tool: 'pen', color: '#1d4ed8', width: 3, points: [p] };
  }

  function onMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (tool === 'eraser') { if (e.buttons === 1) eraseAt(pointOf(e)); return; }
    if (!drawing.current) return;
    drawing.current.points.push(pointOf(e));
    setStrokes(prev => [...prev.filter(s => s !== drawing.current), drawing.current!]);
  }

  function onUp() {
    if (!drawing.current) return;
    const done = drawing.current;
    drawing.current = null;
    setStrokes(prev => {
      const next = [...prev.filter(s => s !== done), done];
      savePage(INK_PREFIX + bookKey, next);
      return next;
    });
  }

  function eraseAll() {
    setStrokes([]);
    savePage(INK_PREFIX + bookKey, []);
  }

  function undo() {
    setStrokes(prev => {
      const next = prev.slice(0, -1);
      savePage(INK_PREFIX + bookKey, next);
      return next;
    });
  }

  function addNote() {
    const text = noteText.trim();
    if (!text) return;
    const next = [...notes, { id: String(Date.now()), x: 0.05, y: 0.05 + notes.length * 0.06, text }];
    setNotes(next);
    savePage(NOTE_PREFIX + bookKey, next);
    setNoteText('');
  }

  function removeNote(id: string) {
    const next = notes.filter(n => n.id !== id);
    setNotes(next);
    savePage(NOTE_PREFIX + bookKey, next);
  }

  return (
    <section className="page-card book-viewer">
      <h1>كتب المنهج</h1>
      {!file && (
        <div className="book-shelf">
          <p className="lead">اختر الصف ثم اختر الكتاب، ثم افتح ملف PDF الموجود على جهازك.</p>
          <a className="book-card" href="https://ict.moe.gov.om/book/" target="_blank" rel="noopener noreferrer" style={{ display: 'block', background: '#f0fdf4', border: '0.5px solid #bbf7d0', borderRadius: 12, padding: 12, margin: '8px 0' }}>مشاهدة: 
            <b>مكتبة المناهج العُمانية</b>
            <small> (الموقع الرسمي لوزارة التربية والتعليم)</small>
          </a>
          <OfficialBooks />
          {[3, 4, 5, 6].map(g => (
            <div key={g} className="book-shelf-grade">
              <h2>الصف {g === 3 ? 'الثالث' : g === 4 ? 'الرابع' : g === 5 ? 'الخامس' : 'السادس'}</h2>
              <div className="book-shelf-cards">
                <label className="book-card" style={{ background: '#eef4ff', border: '0.5px solid #b5d4f4', borderRadius: 12, padding: 12, cursor: 'pointer' }}>
                  <Calculator size={28} aria-hidden="true" color="#185fa5" />
                  <b>الرياضيات</b>
                  <small>كتاب الطالب</small>
                  <input type="file" accept="application/pdf" hidden onChange={async e => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setError('');
                    setFile({ name: `g${g}-math:${f.name}`, data: await f.arrayBuffer() });
                  }} />
                </label>
              </div>
            </div>
          ))}
        </div>
      )}
      {error && <div className="feedback wrong">{error}</div>}

      {doc && (
        <>
          <div className="book-bar">
            <button className="soft-btn" disabled={pageNo <= 1} onClick={() => setPageNo(p => p - 1)}>السابقة</button>
            <span>صفحة {pageNo} من {pageCount}</span>
            <form className="book-jump" onSubmit={e => {
              e.preventDefault();
              const n = Number(jumpTo.replace(/[^0-9]/g, ''));
              if (n >= 1 && n <= pageCount) { setPageNo(n); setJumpTo(''); }
            }}>
              <input inputMode="numeric" value={jumpTo} onChange={e => setJumpTo(e.target.value)} placeholder="رقم الصفحة" aria-label="رقم الصفحة" />
              <button className="soft-btn" type="submit">اذهب</button>
            </form>
            <button className="soft-btn" disabled={pageNo >= pageCount} onClick={() => setPageNo(p => p + 1)}>التالية</button>
          </div>

          <div className="book-tools">
            <button className={tool === 'pen' ? 'selected' : ''} onClick={() => setTool('pen')}><Pencil size={16} /> قلم</button>
            <button className={tool === 'highlight' ? 'selected' : ''} onClick={() => setTool('highlight')}><Highlighter size={16} /> تظليل</button>
            <button className={tool === 'eraser' ? 'selected' : ''} onClick={() => setTool('eraser')}><Eraser size={16} /> ممحاة</button>
            <button onClick={undo} disabled={!strokes.length}><Undo2 size={16} /> تراجع</button>
            <button onClick={eraseAll} disabled={!strokes.length}><Trash2 size={16} /> امسح الصفحة</button>
          </div>

          <div className="book-stage" style={{ position: 'relative', maxWidth: 900 }}>
            <canvas ref={canvasRef} style={{ width: '100%', display: 'block' }} />
            <canvas
              ref={inkRef}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', touchAction: 'none', cursor: tool === 'eraser' ? 'not-allowed' : 'crosshair' }}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onPointerLeave={onUp}
            />
            {notes.map(n => (
              <div key={n.id} className="book-note" style={{ position: 'absolute', left: `${n.x * 100}%`, top: `${n.y * 100}%`, background: '#fef9c3', padding: '4px 8px', borderRadius: 8, maxWidth: '60%' }}>
                {n.text} <button aria-label="حذف الملاحظة" onClick={() => removeNote(n.id)}>✕</button>
              </div>
            ))}
          </div>

          <div className="book-note-form">
            <input value={noteText} onChange={e => setNoteText(e.target.value)} placeholder="اكتب ملاحظتك على هذه الصفحة" aria-label="نص الملاحظة" />
            <button className="primary-btn" onClick={addNote}>أضف ملاحظة</button>
          </div>
        </>
      )}
    </section>
  );
}
