// اتصال التطبيق بدوال Supabase الآمنة (RPC). لا تُقرأ جداول مباشرة.
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from './supabase';

async function rpc<T>(name: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await res.text());
  return (await res.json()) as T;
}

/** ينضم الطالب إلى فصله برمز المجموعة والاسم المستعار، ويعيد معرّفه */
export function joinClass(groupCode: string, nickname: string) {
  return rpc<string>('join_class', { p_group_code: groupCode, p_nickname: nickname });
}

/** يسجّل إجابة الطالب في منافسة */
export function submitContestAnswer(studentId: string, contestId: string, questionNo: number, answer: string, isCorrect: boolean) {
  return rpc<void>('submit_contest_answer', {
    p_student_id: studentId,
    p_contest_id: contestId,
    p_question_no: questionNo,
    p_answer: answer,
    p_is_correct: isCorrect,
  });
}

/** نتائج منافسة للمعلمة فقط، بعد التحقق من رمزها */
export function teacherContestResults(teacherId: string, accessCode: string, contestId: string) {
  return rpc<{ nickname: string; correct_count: number; answered: number }[]>('teacher_contest_results', {
    p_teacher_id: teacherId,
    p_access_code: accessCode,
    p_contest_id: contestId,
  });
}

/** تسجيل المعلمة الأولى مرة واحدة برمز سري تختاره في التطبيق */
export function registerTeacher(name: string, code: string) {
  return rpc<string>('register_teacher', { p_name: name, p_code: code });
}

/** إنشاء فصل جديد وإرجاع رمز المجموعة */
export function createClass(teacherId: string, code: string, grade: number) {
  return rpc<string>('create_class', { p_teacher_id: teacherId, p_code: code, p_grade: grade });
}

/** بدء منافسة لفصل تملكه المعلمة */
export function startContest(
  teacherId: string, code: string, classId: string, section: string,
  mode: 'choice' | 'written', count: number, minutes: number,
) {
  return rpc<string>('start_contest', {
    p_teacher_id: teacherId, p_code: code, p_class_id: classId,
    p_section: section, p_mode: mode, p_count: count, p_minutes: minutes,
  });
}

/** آخر منافسة في فصل الطالب، أو لا شيء */
export async function getLatestContest(studentId: string) {
  const rows = await rpc<{ contest_id: string; section: string; answer_mode: string; question_count: number; minutes: number; starts_at: string }[]>(
    'get_latest_contest', { p_student_id: studentId });
  return rows[0] ?? null;
}

/** دخول الطالب باسم المستخدم والرمز السري. يعيد null عند الخطأ أو القفل المؤقت */
export async function studentLogin(username: string, pin: string) {
  const rows = await rpc<{ id: string; nickname: string; avatar: string | null; class_id: string | null }[]>(
    'student_login',
    { p_username: username, p_pin: pin },
  );
  return rows?.[0] ?? null;
}
