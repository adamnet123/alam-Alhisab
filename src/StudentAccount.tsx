// شاشة حساب الطالب: الدخول باسم المستخدم والرمز السري المكوّن من 4 أرقام
import { useState } from 'react';
import { LockKeyhole, LogOut } from 'lucide-react';
import { studentLogin } from './server';

// رقم التبرع الاختياري: من أراد يتبرع، ومن لم يرد فله الخيار
const DONATION_PHONE = '99168080';
const DONATION_PHONE_AR = '٩٩١٦٨٠٨٠';

function DonationBox() {
  return (
    <div className="question-card" style={{ marginTop: 16 }}>
      <b>ادعم تطوير التطبيق (اختياري)</b>
      <p>التبرع اختياري تماماً، ومن لم يرد فلا شيء عليه. للتبرع اتصل أو أرسل رسالة على الرقم:</p>
      <a className="soft-btn" href={`tel:${DONATION_PHONE}`}>{DONATION_PHONE_AR}</a>
    </div>
  );
}

export type StudentSession = { id: string; nickname: string; avatar: string | null; class_id: string | null };
const SESSION_KEY = 'sara-student-session';

export function loadStudentSession(): StudentSession | null {
  try {
    const v = localStorage.getItem(SESSION_KEY);
    return v ? (JSON.parse(v) as StudentSession) : null;
  } catch {
    return null;
  }
}

export default function StudentAccount() {
  const [session, setSession] = useState<StudentSession | null>(loadStudentSession);
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function enter() {
    setError('');
    if (!username.trim() || !/^\d{4}$/.test(pin)) {
      setError('اكتب اسم المستخدم والرمز السري المكوّن من 4 أرقام');
      return;
    }
    setBusy(true);
    try {
      const s = await studentLogin(username.trim(), pin);
      if (!s) {
        setError('الاسم أو الرمز غير صحيح، أو الحساب مقفل مؤقتاً. اطلب من معلمك رمزاً جديداً إن لزم الأمر.');
        return;
      }
      localStorage.setItem(SESSION_KEY, JSON.stringify(s));
      setSession(s);
      setPin('');
    } catch {
      setError('تعذر الاتصال الآن، حاول مرة أخرى بعد قليل.');
    } finally {
      setBusy(false);
    }
  }

  function leave() {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
  }

  if (session) {
    return (
      <section className="page-card">
        <div className="eyebrow">حسابي</div>
        <h1>أهلاً {session.nickname} {session.avatar ?? ''}</h1>
        <p className="lead">حسابك مفتوح على هذا الجهاز.</p>
        <button className="soft-btn" onClick={leave}><LogOut size={16} /> تسجيل الخروج</button>
        <DonationBox />
      </section>
    );
  }

  return (
    <section className="page-card">
      <div className="eyebrow">حسابي</div>
      <h1>دخول الطالب</h1>
      <p className="lead">اكتب اسم المستخدم الذي أعطاك إياه معلمك، ثم الرمز السري من 4 أرقام.</p>
      <div className="question-card">
        <label>اسم المستخدم</label>
        <input value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" />
        <label>الرمز السري</label>
        <input
          value={pin}
          onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
          type="password"
          inputMode="numeric"
          autoComplete="current-password"
        />
        {error && <p role="alert" style={{ color: '#b91c1c' }}>{error}</p>}
        <button className="primary-btn" onClick={enter} disabled={busy}><LockKeyhole size={16} /> {busy ? 'جارٍ الدخول…' : 'دخول'}</button>
      </div>
      <DonationBox />
    </section>
  );
}
