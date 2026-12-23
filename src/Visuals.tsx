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
};
