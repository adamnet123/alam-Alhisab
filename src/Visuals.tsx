// رسومات الدروس: كلها مرسومة داخل التطبيق (بدون صور من الكتب)
import type { CSSProperties } from 'react';

const AR = '٠١٢٣٤٥٦٧٨٩';
export const toAr = (n: number | string) => String(n).replace(/[0-9]/g, d => AR[Number(d)]);

export type Spec =
  | { k: 'place'; n: number }
  | { k: 'line'; min: number; max: number; step: number; pts?: number[]; title?: string }
  | { k: 'tally'; n: number }
  | { k: 'pict'; rows: { label: string; count: number }[]; icon: string; per: number }
  | { k: 'bar'; data: { label: string; value: number }[]; title?: string }
  | { k: 'venn'; a: string; b: string; onlyA: number; both: number; onlyB: number }
  | { k: 'carroll'; rowYes: string; rowNo: string; colYes: string; colNo: string; cells: [number, number, number, number] }
  | { k: 'clock'; h: number; m: number }
  | { k: 'grid'; r: number; c: number; shaded?: number }
  | { k: 'perim'; l: number; w: number }
  | { k: 'evenodd'; n: number }
  | { k: 'dots'; r: number; c: number }
  | { k: 'groups'; total: number; g: number };

const wrap: CSSProperties = { margin: '12px auto', maxWidth: 420, background: '#fff', borderRadius: 18, padding: 12, textAlign: 'center' };

// ---------- قيمة المنزلة: آلاف، مئات، عشرات، آحاد ----------
function PlaceValue({ n }: { n: number }) {
  const th = Math.floor(n / 1000);
  const hu = Math.floor(n / 100) % 10;
  const te = Math.floor(n / 10) % 10;
  const on = n % 10;
  const cells: JSX.Element[] = [];
  let x = 6;
  const TOP = 50;
  const label = (lx: number, w: number, text: string) => (
    <text key={'l' + text + lx} x={lx + w / 2} y={168} textAnchor="middle" fontSize="11" fill="#334155">{text}</text>
  );
  // آلاف: مكعبات كبيرة
  for (let i = 0; i < th; i++) cells.push(<rect key={'t' + i} x={x + i * 30} y={TOP} width={26} height={26} rx={4} fill="#60a5fa" />);
  if (th) { cells.push(label(x, th * 30 - 4, `آلاف: ${toAr(th)}`)); x += th * 30 + 12; }
  // مئات: لوحات ١٠×١٠
  for (let i = 0; i < hu; i++) {
    const gx = x + i * 30;
    for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++)
      cells.push(<rect key={`h${i}-${r}-${c}`} x={gx + c * 2.6} y={TOP + r * 2.6} width={2.1} height={2.1} fill="#34d399" />);
  }
  if (hu) { cells.push(label(x, hu * 30 - 4, `مئات: ${toAr(hu)}`)); x += hu * 30 + 12; }
  // عشرات: أعمدة من ١٠ وحدات
  for (let i = 0; i < te; i++) {
    const gx = x + i * 10;
    for (let r = 0; r < 10; r++)
      cells.push(<rect key={`te${i}-${r}`} x={gx} y={TOP + r * 8} width={7} height={6} rx={2} fill="#f59e0b" />);
  }
  if (te) { cells.push(label(x, te * 10, `عشرات: ${toAr(te)}`)); x += te * 10 + 12; }
  // آحاد: مربعات صغيرة
  for (let i = 0; i < on; i++) cells.push(<rect key={'o' + i} x={x + (i % 5) * 10} y={TOP + Math.floor(i / 5) * 10} width={8} height={8} rx={2} fill="#f472b6" />);
  if (on) cells.push(label(x, 50, `آحاد: ${toAr(on)}`));
  return (
    <svg viewBox="0 0 380 180" width="100%" role="img" aria-label={`تمثيل العدد ${toAr(n)} بالمكعبات`}>
      <text x="190" y="28" textAnchor="middle" fontSize="20" fontWeight="bold" fill="#0f172a">{toAr(n)}</text>
      {cells}
    </svg>
  );
}

// ---------- خط الأعداد ----------
function NumberLine({ min, max, step, pts = [], title }: { min: number; max: number; step: number; pts?: number[]; title?: string }) {
  const W = 340, X0 = 20, span = max - min;
  const xOf = (v: number) => X0 + ((v - min) / span) * W;
  const ticks: number[] = [];
  for (let v = min; v <= max; v += step) ticks.push(v);
  return (
    <svg viewBox="0 0 380 130" width="100%" role="img" aria-label="خط الأعداد">
      {title && <text x="190" y="20" textAnchor="middle" fontSize="14" fill="#334155">{title}</text>}
      <line x1={X0} y1={70} x2={X0 + W} y2={70} stroke="#334155" strokeWidth={3} />
      {ticks.map(v => (
        <g key={v}>
          <line x1={xOf(v)} y1={62} x2={xOf(v)} y2={78} stroke="#334155" strokeWidth={2} />
          <text x={xOf(v)} y={100} textAnchor="middle" fontSize="12" fill="#475569">{toAr(v)}</text>
        </g>
      ))}
      {pts.map((v, i) => (
        <g key={'p' + i}>
          <circle cx={xOf(v)} cy={70} r={7} fill="#ef4444" />
          <text x={xOf(v)} y={50} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#ef4444">{toAr(v)}</text>
        </g>
      ))}
    </svg>
  );
}

// ---------- علامات العد ----------
function Tally({ n }: { n: number }) {
  const groups = Math.floor(n / 5), rest = n % 5;
  const items: JSX.Element[] = [];
  for (let g = 0; g < groups; g++) {
    const gx = 10 + g * 56;
    for (let i = 0; i < 4; i++) items.push(<line key={`g${g}-${i}`} x1={gx + i * 9} y1={20} x2={gx + i * 9} y2={70} stroke="#1e293b" strokeWidth={3} strokeLinecap="round" />);
    items.push(<line key={`d${g}`} x1={gx - 4} y1={62} x2={gx + 32} y2={28} stroke="#ef4444" strokeWidth={3} strokeLinecap="round" />);
  }
  const rx = 10 + groups * 56;
  for (let i = 0; i < rest; i++) items.push(<line key={`r${i}`} x1={rx + i * 9} y1={20} x2={rx + i * 9} y2={70} stroke="#1e293b" strokeWidth={3} strokeLinecap="round" />);
  return (
    <svg viewBox="0 0 380 90" width="100%" role="img" aria-label={`علامات العد للعدد ${toAr(n)}`}>
      {items}
      <text x="190" y="88" textAnchor="middle" fontSize="13" fill="#334155">كل خمس علامات (٤ رأسية + ١ مائلة) = ٥</text>
    </svg>
  );
}

// ---------- التمثيل بالمصورات (HTML) ----------
function Pictograph({ rows, icon, per }: { rows: { label: string; count: number }[]; icon: string; per: number }) {
  return (
    <div style={{ textAlign: 'right' }}>
      <p style={{ margin: '4px 0 8px', fontWeight: 700 }}>مفتاح الرسم: كل {icon} = {toAr(per)}</p>
      {rows.map(r => (
        <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '6px 0' }}>
          <b style={{ minWidth: 70 }}>{r.label}</b>
          <span style={{ fontSize: 22, letterSpacing: 2 }}>{icon.repeat(Math.round(r.count / per))}</span>
          <span style={{ marginInlineStart: 'auto', color: '#475569' }}>= {toAr(r.count)}</span>
        </div>
      ))}
    </div>
  );
}

// ---------- المخطط بالأعمدة ----------
function Bar({ data, title }: { data: { label: string; value: number }[]; title?: string }) {
  const max = Math.max(...data.map(d => d.value), 1);
  const bw = 300 / data.length;
  return (
    <svg viewBox="0 0 380 210" width="100%" role="img" aria-label="مخطط بالأعمدة">
      {title && <text x="190" y="18" textAnchor="middle" fontSize="14" fill="#334155">{title}</text>}
      <line x1={30} y1={180} x2={360} y2={180} stroke="#334155" strokeWidth={2} />
      {data.map((d, i) => {
        const h = (d.value / max) * 130;
        const x = 40 + i * bw;
        return (
          <g key={d.label}>
            <rect x={x} y={180 - h} width={bw * 0.6} height={h} rx={6} fill={['#60a5fa', '#34d399', '#f59e0b', '#f472b6', '#a78bfa'][i % 5]} />
            <text x={x + bw * 0.3} y={175 - h} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#0f172a">{toAr(d.value)}</text>
            <text x={x + bw * 0.3} y={198} textAnchor="middle" fontSize="12" fill="#334155">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

// ---------- دائرتا فن ----------
function Venn({ a, b, onlyA, both, onlyB }: { a: string; b: string; onlyA: number; both: number; onlyB: number }) {
  return (
    <svg viewBox="0 0 380 190" width="100%" role="img" aria-label="مخطط فن">
      <circle cx={130} cy={100} r={70} fill="#60a5fa" fillOpacity={0.35} stroke="#2563eb" strokeWidth={2} />
      <circle cx={250} cy={100} r={70} fill="#f472b6" fillOpacity={0.35} stroke="#db2777" strokeWidth={2} />
      <text x={130} y={22} textAnchor="middle" fontWeight="bold" fill="#1e3a8a">{a}</text>
      <text x={250} y={22} textAnchor="middle" fontWeight="bold" fill="#9d174d">{b}</text>
      <text x={92} y={106} textAnchor="middle" fontSize="20" fontWeight="bold">{toAr(onlyA)}</text>
      <text x={190} y={106} textAnchor="middle" fontSize="20" fontWeight="bold">{toAr(both)}</text>
      <text x={288} y={106} textAnchor="middle" fontSize="20" fontWeight="bold">{toAr(onlyB)}</text>
      <text x={190} y={150} textAnchor="middle" fontSize="12" fill="#334155">الجزء المشترك = يحققان الصفتين معاً</text>
    </svg>
  );
}

// ---------- مخطط كارول (جدول بصفتين) ----------
function Carroll({ rowYes, rowNo, colYes, colNo, cells }: { rowYes: string; rowNo: string; colYes: string; colNo: string; cells: [number, number, number, number] }) {
  return (
    <table style={{ margin: '0 auto', borderCollapse: 'collapse', width: '100%', maxWidth: 380 }}>
      <thead>
        <tr><th /><th style={cellH}>{colYes}</th><th style={cellH}>{colNo}</th></tr>
      </thead>
      <tbody>
        <tr><th style={cellH}>{rowYes}</th><td style={cellV}>{toAr(cells[0])}</td><td style={cellV}>{toAr(cells[1])}</td></tr>
        <tr><th style={cellH}>{rowNo}</th><td style={cellV}>{toAr(cells[2])}</td><td style={cellV}>{toAr(cells[3])}</td></tr>
      </tbody>
    </table>
  );
}
const cellH: CSSProperties = { padding: 8, background: '#eef2ff', border: '1px solid #c7d2fe', fontWeight: 700 };
const cellV: CSSProperties = { padding: 14, border: '1px solid #c7d2fe', fontSize: 22, fontWeight: 800 };

// ---------- الساعة ----------
function Clock({ h, m }: { h: number; m: number }) {
  const hourAngle = ((h % 12) + m / 60) * 30;
  const minAngle = m * 6;
  const nums = Array.from({ length: 12 }, (_, i) => i + 1);
  return (
    <svg viewBox="0 0 200 220" width={200} role="img" aria-label={`الساعة ${toAr(h)} و${toAr(m)} دقيقة`} style={{ display: 'block', margin: '0 auto' }}>
      <circle cx={100} cy={105} r={88} fill="#fff7ed" stroke="#9a3412" strokeWidth={4} />
      {nums.map(n => {
        const a = ((n * 30 - 90) * Math.PI) / 180;
        return <text key={n} x={100 + 70 * Math.cos(a)} y={105 + 70 * Math.sin(a) + 6} textAnchor="middle" fontSize="16" fontWeight="bold" fill="#7c2d12">{toAr(n)}</text>;
      })}
      <line x1={100} y1={105} x2={100} y2={55} stroke="#7c2d12" strokeWidth={6} strokeLinecap="round" transform={`rotate(${hourAngle} 100 105)`} />
      <line x1={100} y1={105} x2={100} y2={32} stroke="#2563eb" strokeWidth={4} strokeLinecap="round" transform={`rotate(${minAngle} 100 105)`} />
      <circle cx={100} cy={105} r={5} fill="#0f172a" />
      <text x="100" y="214" textAnchor="middle" fontSize="16" fontWeight="bold" fill="#0f172a">{toAr(h)}:{toAr(m < 10 ? '0' + m : m)}</text>
    </svg>
  );
}

// ---------- شبكة المساحة ----------
function Grid({ r, c, shaded = 0 }: { r: number; c: number; shaded?: number }) {
  const s = Math.min(30, Math.floor(340 / c));
  const W = c * s, H = r * s;
  const cells: JSX.Element[] = [];
  for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) {
    const idx = i * c + j;
    cells.push(<rect key={`${i}-${j}`} x={j * s} y={i * s} width={s} height={s} fill={idx < shaded ? '#34d399' : '#eff6ff'} stroke="#60a5fa" strokeWidth={1.5} />);
  }
  return (
    <svg viewBox={`0 0 ${W + 2} ${H + 2}`} width={Math.min(W + 2, 360)} role="img" aria-label={`شبكة ${toAr(r)} × ${toAr(c)}`} style={{ display: 'block', margin: '0 auto' }}>
      <g transform="translate(1,1)">{cells}</g>
    </svg>
  );
}

// ---------- المحيط: مستطيل بأطوال مكتوبة ----------
function Perim({ l, w }: { l: number; w: number }) {
  const sc = Math.min(260 / l, 140 / w, 36);
  const W = l * sc, H = w * sc;
  const x0 = (380 - W) / 2, y0 = 30;
  return (
    <svg viewBox="0 0 380 240" width="100%" role="img" aria-label="مستطيل مع أطوال أضلاعه">
      <rect x={x0} y={y0} width={W} height={H} fill="#fef3c7" stroke="#b45309" strokeWidth={3} />
      <text x={190} y={y0 - 8} textAnchor="middle" fontSize="15" fontWeight="bold" fill="#92400e">الطول = {toAr(l)}</text>
      <text x={x0 - 8} y={y0 + H / 2 + 5} textAnchor="end" fontSize="15" fontWeight="bold" fill="#92400e">{toAr(w)}</text>
      <text x={190} y={y0 + H + 22} textAnchor="middle" fontSize="13" fill="#334155">المحيط = {toAr(2 * (l + w))}</text>
    </svg>
  );
}

// ---------- زوجي وفردي ----------
function EvenOdd({ n }: { n: number }) {
  const cells: JSX.Element[] = [];
  for (let i = 0; i < n; i++) {
    const x = 20 + (i % 10) * 30, y = 30 + Math.floor(i / 10) * 34;
    cells.push(<circle key={i} cx={x} cy={y} r={11} fill={i === n - 1 && n % 2 === 1 ? '#ef4444' : '#60a5fa'} />);
  }
  for (let i = 0; i + 1 < n; i += 2) {
    const x = 20 + (i % 10) * 30, y = 30 + Math.floor(i / 10) * 34;
    cells.push(<line key={'p' + i} x1={x} y1={y} x2={x + 30} y2={y} stroke="#1e3a8a" strokeWidth={2} />);
  }
  const rows = Math.ceil(n / 10);
  return (
    <svg viewBox={`0 0 340 ${40 + rows * 34}`} width="100%" role="img" aria-label={`العدد ${toAr(n)}`}>
      {cells}
      <text x={170} y={rows * 34 + 40} textAnchor="middle" fontSize="14" fontWeight="bold" fill="#0f172a">
        {n % 2 === 0 ? 'زوجي: كل الدوائر في أزواج' : 'فردي: تبقى دائرة واحدة بلا زوج (بالأحمر)'}
      </text>
    </svg>
  );
}

// ---------- صفوف النقاط (ضرب) ----------
function Dots({ r, c }: { r: number; c: number }) {
  const s = Math.min(26, Math.floor(340 / c));
  const W = c * s, H = r * s;
  const d: JSX.Element[] = [];
  for (let i = 0; i < r; i++) for (let j = 0; j < c; j++)
    d.push(<circle key={`${i}-${j}`} cx={j * s + s / 2} cy={i * s + s / 2} r={s * 0.36} fill="#f59e0b" />);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={Math.min(W, 360)} role="img" aria-label={`${toAr(r)} صفوف و${toAr(c)} في كل صف`} style={{ display: 'block', margin: '0 auto' }}>
      {d}
    </svg>
  );
}

// ---------- توزيع بالتساوي (قسمة) ----------
function Groups({ total, g }: { total: number; g: number }) {
  const per = Math.floor(total / g);
  const colors = ['#60a5fa', '#34d399', '#f472b6', '#f59e0b', '#a78bfa', '#f87171'];
  const boxW = 360 / g;
  const size = Math.max(6, Math.min(14, Math.floor((boxW - 16) / Math.ceil(Math.sqrt(per || 1)) - 2)));
  const cols = Math.ceil(Math.sqrt(per || 1));
  const els: JSX.Element[] = [];
  for (let k = 0; k < g; k++) {
    const bx = k * boxW + 4;
    els.push(<rect key={'b' + k} x={bx} y={24} width={boxW - 8} height={150} rx={10} fill="#f8fafc" stroke={colors[k % colors.length]} strokeWidth={2} />);
    for (let i = 0; i < per; i++)
      els.push(<circle key={`${k}-${i}`} cx={bx + 10 + (i % cols) * (size + 2) + size / 2} cy={34 + Math.floor(i / cols) * (size + 2) + size / 2} r={size / 2} fill={colors[k % colors.length]} />);
    els.push(<text key={'t' + k} x={bx + (boxW - 8) / 2} y={194} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#334155">{toAr(per)}</text>);
  }
  return (
    <svg viewBox="0 0 360 205" width="100%" role="img" aria-label={`توزيع ${toAr(total)} على ${toAr(g)} مجموعات`}>
      {els}
      <text x={180} y={16} textAnchor="middle" fontSize="13" fill="#334155">{toAr(total)} ÷ {toAr(g)} = {toAr(per)} في كل مجموعة</text>
    </svg>
  );
}

export function VisualBlock({ spec }: { spec: Spec }) {
  let body: JSX.Element;
  switch (spec.k) {
    case 'place': body = <PlaceValue n={spec.n} />; break;
    case 'line': body = <NumberLine min={spec.min} max={spec.max} step={spec.step} pts={spec.pts} title={spec.title} />; break;
    case 'tally': body = <Tally n={spec.n} />; break;
    case 'pict': body = <Pictograph rows={spec.rows} icon={spec.icon} per={spec.per} />; break;
    case 'bar': body = <Bar data={spec.data} title={spec.title} />; break;
    case 'venn': body = <Venn a={spec.a} b={spec.b} onlyA={spec.onlyA} both={spec.both} onlyB={spec.onlyB} />; break;
    case 'carroll': body = <Carroll rowYes={spec.rowYes} rowNo={spec.rowNo} colYes={spec.colYes} colNo={spec.colNo} cells={spec.cells} />; break;
    case 'clock': body = <Clock h={spec.h} m={spec.m} />; break;
    case 'grid': body = <Grid r={spec.r} c={spec.c} shaded={spec.shaded} />; break;
    case 'perim': body = <Perim l={spec.l} w={spec.w} />; break;
    case 'evenodd': body = <EvenOdd n={spec.n} />; break;
    case 'dots': body = <Dots r={spec.r} c={spec.c} />; break;
    case 'groups': body = <Groups total={spec.total} g={spec.g} />; break;
  }
  return <div style={wrap}>{body}</div>;
}

// ---------- ربط الرسومات بخطوات الدروس (الفهرس: معرّف الدرس ← رقم الخطوة) ----------
export const STEP_VISUALS: Record<string, Record<number, Spec[]>> = {
  'g4m-01': {
    1: [{ k: 'place', n: 555 }],
    2: [{ k: 'place', n: 4372 }],
    3: [{ k: 'place', n: 4372 }],
  },
  'g4m-02': {
    1: [{ k: 'line', min: 0, max: 10, step: 1, pts: [3, 7], title: '٣ أصغر من ٧ لأنه يقع قبله' }],
    2: [{ k: 'line', min: 300, max: 400, step: 10, pts: [346, 368], title: 'الأعداد على خط واحد: الأصغر يكون عن اليسار' }],
    3: [{ k: 'line', min: 40, max: 50, step: 1, pts: [46], title: '٤٦ أقرب إلى ٥٠ من ٤٠' }],
  },
  'g4m-03': {
    0: [{ k: 'place', n: 70 }],
    1: [{ k: 'place', n: 700 }],
  },
  'g4m-04': {
    2: [{ k: 'place', n: 13 }],
  },
  'g4m-05': {
    1: [{ k: 'place', n: 43 }],
  },
  'g4m-06': {
    0: [{ k: 'place', n: 47 }],
  },
  'g4m-07': {
    0: [{ k: 'dots', r: 3, c: 4 }],
    1: [{ k: 'dots', r: 4, c: 3 }],
  },
  'g4m-08': {
    1: [{ k: 'line', min: 0, max: 24, step: 2, pts: [4, 8, 12, 16, 20, 24], title: 'مضاعفات ٤' }],
  },
  'g4m-09': {
    0: [{ k: 'place', n: 23 }],
  },
  'g4m-10': {
    1: [{ k: 'bar', title: 'الغرام والكيلوغرام', data: [{ label: 'كيلو = ١٠٠٠ غ', value: 1000 }, { label: '٥٠٠ غ', value: 500 }] }],
  },
  'g4m-11': {
    1: [{ k: 'clock', h: 3, m: 15 }],
    2: [{ k: 'clock', h: 5, m: 30 }],
  },
  'g4m-12': {
    2: [{ k: 'clock', h: 7, m: 30 }, { k: 'clock', h: 8, m: 15 }],
  },
  'g4m-13': {
    1: [{ k: 'grid', r: 3, c: 5 }],
    2: [{ k: 'grid', r: 7, c: 4 }],
  },
  'g4m-14': {
    2: [{ k: 'perim', l: 6, w: 4 }],
  },
  'g4m-15': {
    0: [{ k: 'tally', n: 17 }],
    2: [{ k: 'bar', title: 'عدد الكتب', data: [{ label: 'قصص', value: 8 }, { label: 'علوم', value: 5 }, { label: 'رياضيات', value: 12 }] }],
  },
  'g4m-16': {
    1: [{ k: 'pict', icon: '🍎', per: 2, rows: [{ label: 'الأحد', count: 6 }, { label: 'الاثنين', count: 10 }, { label: 'الثلاثاء', count: 4 }] }],
  },
  'g4m-17': {
    1: [{ k: 'carroll', rowYes: 'يطير', rowNo: 'لا يطير', colYes: 'له ذيل', colNo: 'لا ذيل له', cells: [2, 0, 1, 1] }],
  },
  'g4m-18': {
    1: [{ k: 'venn', a: 'الكرة', b: 'السباحة', onlyA: 6, both: 2, onlyB: 4 }],
  },
  'g4m-19': {
    1: [{ k: 'grid', r: 1, c: 10, shaded: 5 }],
    2: [{ k: 'grid', r: 1, c: 10, shaded: 3 }],
  },
  'g4m-20': {
    1: [{ k: 'evenodd', n: 8 }],
    2: [{ k: 'evenodd', n: 9 }],
  },
  'g4m-21': {
    1: [{ k: 'line', min: -5, max: 5, step: 1, pts: [-3, 2], title: 'الأعداد السالبة عن يسار الصفر' }],
  },
  'g4m-22': {
    1: [{ k: 'line', min: 30, max: 50, step: 1, pts: [38, 40], title: '٣٨ قريب من ٤٠' }],
  },
  'g4m-23': {
    1: [{ k: 'line', min: 20, max: 40, step: 2, pts: [29, 30], title: 'قرّب ٢٩ إلى ٣٠ ثم اطرح الفرق' }],
  },
  'g4m-24': {
    1: [{ k: 'dots', r: 4, c: 6 }],
  },
  'g4m-25': {
    0: [{ k: 'groups', total: 12, g: 3 }],
    2: [{ k: 'groups', total: 84, g: 4 }],
  },
};

// ---------- طرق متعددة للفهم: يختار الطالب الأسهل له ----------
export type Method = { name: string; text: string; visuals?: Spec[]; table?: { headers: string[]; rows: string[][] } };

export const METHODS: Record<string, Method[]> = {
  'g4m-01': [
    { name: 'بالمكعبات', text: 'كل مكعب كبير قيمته ألف، واللوحة المربعة قيمتها مئة، والعمود قيمته عشرة، والمربع الصغير قيمته واحد. اجمع قيمة كل نوع.', visuals: [{ k: 'place', n: 4372 }] },
    { name: 'بجدول المنازل', text: 'ضع كل رقم تحت خانته، ثم اقرأ العدد كما هو.', table: { headers: ['آلاف', 'مئات', 'عشرات', 'آحاد'], rows: [['٤', '٣', '٧', '٢']] } },
    { name: 'بالتفكيك', text: 'العدد هو مجموع قيم أرقامه، فاكتبه كجمع.', table: { headers: ['القيمة', 'الجمع'], rows: [['٤ آلاف', '٤٠٠٠'], ['٣ مئات', '٣٠٠'], ['٧ عشرات', '٧٠'], ['٢ آحاد', '٢'], ['المجموع', '٤٣٧٢']] } },
  ],
  'g4m-04': [
    { name: 'بالمكعبات', text: 'اجمع الآحاد: ٧ + ٦ = ١٣، وهي عشرة وثلاثة. نحمل العشرة إلى العشرات.', visuals: [{ k: 'place', n: 13 }] },
    { name: 'بخط الأعداد', text: 'ابدأ من ٤٧ وتقدّم ٣٦ خطوة إلى اليمين. تصل إلى ٨٣.', visuals: [{ k: 'line', min: 40, max: 90, step: 10, pts: [47, 83], title: '٤٧ ثم نتقدم ٣٦' }] },
    { name: 'بالتفكيك', text: 'فكّك كل عدد إلى عشرات وآحاد، ثم اجمع.', table: { headers: ['العشرات', 'الآحاد'], rows: [['٤٠ + ٣٠ = ٧٠', '٧ + ٦ = ١٣'], ['المجموع', '٧٠ + ١٣ = ٨٣']] } },
  ],
  'g4m-11': [
    { name: 'بالساعة الدائرية', text: 'العقرب القصير يدل على الساعة، والعقرب الطويل يدل على الدقائق. كل رقم = ٥ دقائق.', visuals: [{ k: 'clock', h: 3, m: 15 }] },
    { name: 'بعدّ الخمسات', text: 'نعد بالخمسات: ٥، ١٠، ١٥ دقيقة. هذا يعني أن العقرب على ٣ يساوي ١٥ دقيقة.', visuals: [{ k: 'line', min: 0, max: 60, step: 5, pts: [15], title: 'عدّ الدقائق بالخمسات' }] },
    { name: 'بالجدول', text: 'اكتب الساعة والدقائق في جدول، ثم اقرأ الوقت.', table: { headers: ['الساعة', 'الدقائق', 'الوقت'], rows: [['٣', '١٥', '٣:١٥']] } },
  ],
  'g4m-02': [
    { name: 'بخط الأعداد', text: 'ضع العددين على خط الأعداد، فالعدد الذي يقع إلى اليمين هو الأكبر.', visuals: [{ k: 'line', min: 40, max: 60, step: 5, pts: [45, 52], title: '٥٢ أكبر من ٤٥' }] },
    { name: 'بجدول المنازل', text: 'ابدأ بالمنزلة الأكبر من اليسار، فإن تساوت انتقل إلى التي تليها.', table: { headers: ['العدد', 'المئات', 'الترتيب'], rows: [['٤٢٥٠', '٢', 'الأكبر'], ['٤١٩٧', '١', 'الأصغر']] } },
    { name: 'بالتقريب', text: 'لتقريب العدد إلى أقرب مئة، انظر إلى منزلة العشرات: إن كانت أقل من ٥ تبقى المئات كما هي، وإن كانت ٥ أو أكثر تزيد المئات واحداً.', table: { headers: ['العدد', 'خانة العشرات', 'التقريب'], rows: [['٤٣٧', '٣ أقل من ٥', '٤٠٠'], ['٤٨٠', '٨ أكبر من ٥', '٥٠٠']] } },
  ],
  'g4m-03': [
    { name: 'بتحريك الخانات', text: 'عند الضرب في ١٠ نحرّك كل رقم خانة إلى اليسار ونضع صفراً في الآحاد. وعند الضرب في ١٠٠ نحرّكه خانتين.', table: { headers: ['العدد', 'في ١٠', 'في ١٠٠'], rows: [['٣٥', '٣٥٠', '٣٥٠٠'], ['٧', '٧٠', '٧٠٠']] } },
    { name: 'بتحريك الخانات للقسمة', text: 'عند القسمة على ١٠ نحرّك الأرقام خانة إلى اليمين. وعند القسمة على ١٠٠ نحركها خانتين.', table: { headers: ['العدد', '÷ ١٠', '÷ ١٠٠'], rows: [['٤٨٠٠', '٤٨٠', '٤٨']] } },
    { name: 'بالإضافة للأصفار', text: 'الضرب في ١٠ يعني إضافة صفر، والضرب في ١٠٠ يعني إضافة صفرين. فمثلاً ٧ × ١٠٠ = ٧٠٠.' },
  ],
  'g4m-05': [
    { name: 'بخط الأعداد', text: 'ابدأ من العدد الأكبر وتراجع إلى الخلف بعدد الخطوات المطروحة. تصل من ٨٣ إلى ٤٧ بعد التراجع ٣٦ خطوة.', visuals: [{ k: 'line', min: 40, max: 90, step: 10, pts: [47, 83], title: 'من ٨٣ نتراجع ٣٦' }] },
    { name: 'بالتفكيك', text: 'اطرح العشرات أولاً ثم الآحاد، وإذا لم يكف الرقم الأصغر نكمل من العشرة.', table: { headers: ['الخطوة', 'النتيجة'], rows: [['٨٣ − ٣٠', '٥٣'], ['٥٣ − ٦', '٤٧']] } },
    { name: 'بالعدّ إلى الأمام', text: 'أضف إلى المطروح حتى تصل إلى العدد الأكبر، ثم اجمع ما أضفته: ٣٦ ← ٤٠ (٤) ← ٨٠ (٤٠) ← ٨٣ (٣)، والمجموع ٤ + ٤٠ + ٣ = ٤٧.' },
  ],
  'g4m-06': [
    { name: 'بالتفكيك', text: 'فكّك أحد العددين إلى عشرات وآحاد، ثم اجمع أو اطرح كل جزء.', table: { headers: ['الجزء', 'الناتج'], rows: [['العشرات ٤٠ + ٣٠', '٧٠'], ['الآحاد ٥ + ٦', '١١'], ['المجموع', '٨١']] } },
    { name: 'بالتعويض', text: 'غيّر أحد العددين إلى عدد أسهل، ثم عدّل الناتج. مثال: ٣٨ + ٤٥ = ٤٠ + ٤٥ − ٢ = ٨٣.' },
    { name: 'بالقفز إلى العشرة', text: 'أكمل العدد إلى العشرة القريبة أولاً، ثم أضف الباقي: ٤٥ + ٥ = ٥٠، ثم ٥٠ + ٣٠ = ٨٠، ثم ٨٠ + ١ = ٨١.', visuals: [{ k: 'line', min: 40, max: 90, step: 10, pts: [45, 81], title: 'من ٤٥ إلى ٨١' }] },
  ],
  'g4m-07': [
    { name: 'بجدول الضرب', text: 'العدد في الصف والعدد في العمود يلتقيان عند الناتج.', table: { headers: ['×', '٢', '٣', '٤'], rows: [['٢', '٤', '٦', '٨'], ['٣', '٦', '٩', '١٢'], ['٤', '٨', '١٢', '١٦']] } },
    { name: 'بالتكرار', text: 'الضرب تكرار جمع متساوٍ. ٤ × ٣ تعني ٤ + ٤ + ٤ = ١٢.', visuals: [{ k: 'dots', r: 4, c: 3 }] },
    { name: 'بالتبديل', text: 'الضرب إبدالي: ٣ × ٧ = ٧ × ٣ = ٢١، فتتعلم نصف الحقائق فقط.' },
  ],
  'g4m-08': [
    { name: 'بالعدّ بالعدد', text: 'المضاعفات هي نواتج العدّ بالعدد نفسه.', table: { headers: ['العدد', 'المضاعفات'], rows: [['٤', '٤، ٨، ١٢، ١٦، ٢٠'], ['٥', '٥، ١٠، ١٥، ٢٠، ٢٥']] } },
    { name: 'بخط الأعداد', text: 'ضع علامة عند كل قفزة بالعدد، فتظهر المضاعفات على الخط.', visuals: [{ k: 'line', min: 0, max: 24, step: 4, pts: [4, 8, 12, 16, 20], title: 'مضاعفات ٤' }] },
    { name: 'بالقسمة', text: 'العدد مضاعف لعدد آخر إذا انقسم عليه دون باقٍ. مثال: ٢٤ ÷ ٦ = ٤، إذن ٢٤ مضاعف لـ ٦.' },
  ],
  'g4m-09': [
    { name: 'بالتفكيك', text: 'فكّك العدد إلى عشرات وآحاد، واضرب كل جزء في الرقم.', table: { headers: ['الجزء', 'الناتج'], rows: [['٢٠ × ٤', '٨٠'], ['٣ × ٤', '١٢'], ['المجموع', '٩٢']] } },
    { name: 'بالضرب العمودي', text: 'اضرب الآحاد أولاً ثم العشرات، واحمل عند الحاجة.', table: { headers: ['الخطوة', 'الحساب'], rows: [['الآحاد', '٣ × ٤ = ١٢، نكتب ٢ ونحمل ١'], ['العشرات', '٢ × ٤ = ٨، ومع الحمل ٩'], ['الناتج', '٩٢']] } },
    { name: 'بالجمع المتكرر', text: 'اجمع العدد ٢٣ أربع مرات: ٢٣ + ٢٣ + ٢٣ + ٢٣ = ٩٢.' },
  ],
  'g4m-10': [
    { name: 'بالمقارنة', text: 'قارن الشيء بأشياء معروفة الوزن، ثم تذكّر أن ١ كيلوجرام = ١٠٠٠ جرام.', table: { headers: ['الوحدة', 'تحويلها'], rows: [['١ كيلوجرام', '١٠٠٠ جرام'], ['٥ كيلوجرامات', '٥٠٠٠ جرام']] } },
    { name: 'بالجمع', text: 'اجمع أوزان الأشياء، ثم حوّل الناتج إلى كيلوجرامات وجرامات.', table: { headers: ['الشيء', 'الوزن'], rows: [['كيس أرز', '٢ كجم'], ['كيس سكر', '٥٠٠ جم'], ['المجموع', '٢ كجم و٥٠٠ جم']] } },
    { name: 'بالتقدير', text: 'قدّر الوزن بمقارنته بشيء مألوف، مثل كتاب يزن تقريباً نصف كيلوجرام.' },
  ],
  'g4m-12': [
    { name: 'بقراءة الجدول', text: 'اقرأ العمود للوقت، ثم الصف للحافلة، وتقاطعهما هو الوقت المطلوب.', table: { headers: ['الحافلة', 'المحطة الأولى', 'المحطة الثانية'], rows: [['الأولى', '٧:٠٠', '٧:٣٠'], ['الثانية', '٧:١٥', '٧:٤٥']] } },
    { name: 'بعدّ الدقائق', text: 'احسب الفرق خطوة خطوة. من ٧:٣٠ إلى ٨:١٥: نعد ٣٠ دقيقة حتى ٨:٠٠ ثم ١٥ دقيقة، المجموع ٤٥ دقيقة.', visuals: [{ k: 'line', min: 0, max: 60, step: 15, pts: [30, 45], title: 'من ٣٠ إلى ٤٥ دقيقة' }] },
    { name: 'بتقسيم المدة', text: 'قسّم الفترة إلى أجزاء سهلة ثم اجمعها.', table: { headers: ['من', 'إلى', 'المدة'], rows: [['٧:٣٠', '٨:٠٠', '٣٠ دقيقة'], ['٨:٠٠', '٨:١٥', '١٥ دقيقة'], ['المجموع', '', '٤٥ دقيقة']] } },
  ],
  'g4m-13': [
    { name: 'بالمربعات', text: 'المساحة عدد الوحدات المربعة التي تغطي الشكل. مستطيل ٤ × ٣ يغطيه ١٢ مربعاً.', visuals: [{ k: 'grid', r: 3, c: 4 }] },
    { name: 'بالضرب', text: 'المساحة = الطول × العرض.', visuals: [{ k: 'grid', r: 5, c: 7 }], table: { headers: ['الطول', 'العرض', 'المساحة'], rows: [['٤', '٣', '١٢'], ['٧', '٥', '٣٥']] } },
    { name: 'بالتقسيم', text: 'قسّم الشكل إلى مستطيلات، واحسب مساحة كل جزء، ثم اجمعها.' },
  ],
  'g4m-14': [
    { name: 'بالمشي حول الشكل', text: 'المحيط هو المسافة حول الشكل. امشِ حوله واجمع الأطوال.', visuals: [{ k: 'perim', l: 5, w: 3 }] },
    { name: 'بجمع الأضلاع', text: 'اجمع الأضلاع الأربعة واحداً بعد الآخر.', table: { headers: ['الضلع', 'الطول'], rows: [['الأول', '٥'], ['الثاني', '٣'], ['الثالث', '٥'], ['الرابع', '٣'], ['المحيط', '١٦']] } },
    { name: 'بالقانون', text: 'المحيط = ٢ × (الطول + العرض) = ٢ × (٥ + ٣) = ١٦.' },
  ],
  'g4m-15': [
    { name: 'بعلامات العد', text: 'كل خمس علامات تُكتب بخط مائل يقطعها، فتسهل قراءة العدد.', visuals: [{ k: 'tally', n: 7 }] },
    { name: 'بالأعمدة', text: 'ارسم عموداً لكل نوع، وطوله يساوي عدد مرات ظهوره.', visuals: [{ k: 'bar', data: [{ label: 'تفاح', value: 5 }, { label: 'موز', value: 3 }], title: 'عدد الفاكهة' }] },
    { name: 'بالجدول', text: 'اكتب كل نوع وعدده في جدول بسيط.', table: { headers: ['الفاكهة', 'العدد'], rows: [['تفاح', '٥'], ['موز', '٣']] } },
  ],
  'g4m-16': [
    { name: 'بالمصورات', text: 'كل صورة تمثل عدداً محدداً. عدّ الصور واضربها بقيمة الصورة.', visuals: [{ k: 'pict', rows: [{ label: 'تفاح', count: 4 }, { label: 'موز', count: 3 }], icon: '🍎', per: 2 }] },
    { name: 'بالجدول', text: 'اكتب عدد الصور ثم اضربه بقيمة الصورة الواحدة.', table: { headers: ['الفاكهة', 'عدد الصور', 'القيمة'], rows: [['تفاح', '٤', '٨'], ['موز', '٣', '٦']] } },
    { name: 'بمقارنة الصفوف', text: 'اعدّ الصور في كل صف، ثم اضربها بقيمة الصورة وقارن. الصف الأطول ليس دائماً الأكبر، فانظر إلى القيمة الفعلية.' },
  ],
  'g4m-17': [
    { name: 'بالشبكة', text: 'ضع كل شكل في الخانة التي تصف صفتيه: العدد (واحد أو كثير) والشكل (مستدير أو مربع).', table: { headers: ['', 'مستدير', 'مربع'], rows: [['واحد', 'كرة واحدة', 'مربع واحد'], ['كثير', 'كرات كثيرة', 'مربعات كثيرة']] } },
    { name: 'بالسؤالين', text: 'اسأل سؤالاً عن الصفة الأولى، ثم سؤالاً عن الصفة الثانية، وضع الشكل حسب الإجابتين.' },
    { name: 'بالتلوين', text: 'لوّن الأشكال المستديرة بالأحمر والمربعة بالأزرق، ثم اعدّ الأشكال في كل لون لتعرف عدد الواحد والكثير.' },
  ],
  'g4m-18': [
    { name: 'بالدائرتين', text: 'ضع كل شيء في الدائرة التي تحقق صفتها. ما يحقق الصفتين يقع في الوسط المشترك.', visuals: [{ k: 'venn', a: 'لها قلوب', b: 'لها نجوم', onlyA: 3, both: 1, onlyB: 2 }] },
    { name: 'بالجدول', text: 'اكتب كل شيء وصفاته، ثم ضعه في المنطقة المناسبة.', table: { headers: ['الشيء', 'لها قلوب', 'لها نجوم'], rows: [['وجه ١', 'نعم', 'لا'], ['وجه ٢', 'نعم', 'نعم']] } },
    { name: 'بالأسئلة', text: 'اسأل عن كل صفة: هل ينطبق هذا على الشيء؟ ضعه في الدائرة الصحيحة، وإن انطبقت الصفتان ضعه في الوسط.' },
  ],
  'g4m-19': [
    { name: 'بالشريط', text: 'قسّم الواحد إلى ١٠ أجزاء متساوية، ولوّن الأجزاء المطلوبة. لون ٣ أجزاء فهي ٣ من ١٠، أي ٠٫٣.', visuals: [{ k: 'grid', r: 1, c: 10, shaded: 3 }], table: { headers: ['الكسر', 'العدد العشري'], rows: [['٣ من ١٠', '٠٫٣'], ['١٠ من ١٠', '١']] } },
    { name: 'بالنقود', text: 'تخيّل الريال العماني مقسّماً إلى ١٠٠٠ بيسة، فـ ٣٠٠ بيسة = ٠٫٣ من الريال.' },
    { name: 'بالمسطرة', text: 'قسّم المسافة بين ٠ و١ إلى ١٠ خطوات صغيرة، فكل خطوة هي ١ من ١٠. ثلاث خطوات هي ٠٫٣.', visuals: [{ k: 'line', min: 0, max: 10, step: 1, pts: [3], title: 'كل خطوة = ١ من ١٠' }] },
  ],
  'g4m-20': [
    { name: 'بالأزواج', text: 'قسّم الأشياء إلى أزواج. إن لم يبقَ شيء فالعدد زوجي، وإن بقي شيء فالعدد فردي.', visuals: [{ k: 'evenodd', n: 7 }] },
    { name: 'بالرقم الأخير', text: 'انظر إلى رقم الآحاد: إن كان ٠ أو ٢ أو ٤ أو ٦ أو ٨ فالعدد زوجي، وإن كان ١ أو ٣ أو ٥ أو ٧ أو ٩ فالعدد فردي.', table: { headers: ['العدد', 'الرقم الأخير', 'النوع'], rows: [['٤٦', '٦', 'زوجي'], ['٣٧', '٧', 'فردي']] } },
    { name: 'بالعدّ بالاثنين', text: 'اعدّ بالاثنين: ٢، ٤، ٦، ٨... إذا وصلت إلى العدد بالتمام فهو زوجي، وإذا تجاوزته بواحد فهو فردي.' },
  ],
  'g4m-21': [
    { name: 'بمقياس الحرارة', text: 'تخيّل مقياس حرارة: فوق الصفر موجب، وتحت الصفر سالب.', table: { headers: ['الوصف', 'الرقم'], rows: [['٣ درجات فوق الصفر', '+٣'], ['٣ درجات تحت الصفر', '−٣']] } },
    { name: 'بالمسافة عن الصفر', text: 'الرقم السالب يبعد عن الصفر بقدر قيمته. فالعدد −٦ يبعد ٦ خطوات إلى يسار الصفر.', visuals: [{ k: 'line', min: -6, max: 6, step: 1, pts: [-6], title: '−٦ تبعد ٦ خطوات' }] },
    { name: 'بالمقارنة على خط الأعداد', text: 'ضع الصفر في المنتصف. الأعداد السالبة على يساره والموجبة على يمينه. الأبعد إلى اليسار هو الأصغر.', visuals: [{ k: 'line', min: -5, max: 5, step: 1, pts: [-2, 1], title: '−٢ أصغر من +١' }] },
  ],
  'g4m-22': [
    { name: 'بالتقريب إلى العشرة', text: 'قرّب العدد إلى أقرب عشرة، ثم عدّل بالفرق.', visuals: [{ k: 'line', min: 30, max: 50, step: 1, pts: [38, 40], title: '٣٨ قريبة من ٤٠' }], table: { headers: ['العدد', 'القريب من العشرة', 'الفرق'], rows: [['٣٨', '٤٠', '−٢'], ['٤٩', '٥٠', '+١']] } },
    { name: 'بالتعويض', text: 'مثال: ٣٨ + ٩. نأخذ ٢ من ٩ لنكمل ٣٨ إلى ٤٠، ثم نضيف الباقي ٧ فيصبح ٤٧.' },
    { name: 'بالجدول', text: 'اكتب الخطوات في جدول: كم ينقص العدد ليصل إلى العشرة، ثم كم يبقى.', table: { headers: ['المسألة', 'الخطوات', 'الناتج'], rows: [['٣٩ + ٦', '٣٩ + ١ = ٤٠، ثم ٤٠ + ٥ = ٤٥', '٤٥']] } },
  ],
  'g4m-23': [
    { name: 'بالتقريب والتعديل', text: 'إذا كان أحد العددين قريباً من عشرة، قرّبه ثم عدّل بالفرق.' },
    { name: 'بالتفكيك', text: 'إذا كانت الأرقام صغيرة، فكّك العدد إلى عشرات وآحاد واجمع أو اطرح كل جزء.' },
    { name: 'بالعدّ من الأصغر', text: 'إذا كان الطرح فرقاً بين عددين قريبين، عدّ من الأصغر إلى الأكبر وأحسب عدد الخطوات.' },
  ],
  'g4m-24': [
    { name: 'بالتفكيك', text: 'فكّك أحد العاملين إلى جزأين سهلين، ثم اجمع الناتجين.', visuals: [{ k: 'dots', r: 4, c: 6 }], table: { headers: ['التفكيك', 'الناتج'], rows: [['٦ × ٢', '١٢'], ['٦ × ٢', '١٢'], ['المجموع', '٢٤']] } },
    { name: 'بالتبديل', text: 'غيّر ترتيب العاملين، فـ ٤ × ٦ = ٦ × ٤ = ٢٤.' },
    { name: 'بجدول الضرب', text: 'ابحث عن ٤ في الصف و٦ في العمود، فيلتقيان عند ٢٤.', table: { headers: ['×', '٢', '٤', '٦'], rows: [['٤', '٨', '١٦', '٢٤']] } },
  ],
  'g4m-25': [
    { name: 'بالتوزيع على العشرات والآحاد', text: 'وزّع العشرات أولاً ثم الآحاد.', table: { headers: ['الخطوة', 'الحساب'], rows: [['العشرات', '٨ عشرات ÷ ٤ = ٢ عشرات'], ['الآحاد', '٤ آحاد ÷ ٤ = ١ آحاد'], ['الناتج', '٢٠ + ١ = ٢١']] } },
    { name: 'بالضرب العكسي', text: 'ابحث عن عدد يضرب في ٤ ليعطي ٨٤: ٤ × ٢٠ = ٨٠، ثم ٤ × ١ = ٤، والمجموع ٢١.' },
    { name: 'بالطرح المتكرر', text: 'اطرح ٤ من ٨٤ مراراً حتى تصل إلى الصفر، وعدّ عدد المرات. المرات هي ناتج القسمة، وهي ٢١.', visuals: [{ k: 'groups', total: 84, g: 4 }] },
  ],
};
