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
