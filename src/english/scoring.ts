// مقارنة ما نطقه الطالب بالجملة الصحيحة، كلمة بكلمة.

export function words(s: string): string[] {
  return s.toLowerCase().replace(/[^a-z' ]+/g, ' ').split(/\s+/).filter(Boolean);
}

export function levenshtein(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

// الكلمة تُعد صحيحة إن تطابقت، أو اختلفت بحرف واحد في الكلمات الطويلة (تسامح مع خطأ السمع).
const sameWord = (e: string, h: string) => e === h || (e.length > 3 && levenshtein(e, h) <= 1);

export type WordResult = { word: string; ok: boolean };
export type Evaluation = { score: number; passed: boolean; words: WordResult[]; heard: string };

/** يطابق الكلمات بأطول تسلسل مشترك، فيعرف أي كلمات نطقت صحيحة. */
export function evaluate(expected: string, heard: string, threshold = 0.8): Evaluation {
  const e = words(expected);
  const h = words(heard);
  const n = e.length, m = h.length;
  const lcs = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      lcs[i][j] = sameWord(e[i], h[j]) ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
  const ok = new Array(n).fill(false);
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (sameWord(e[i], h[j])) { ok[i] = true; i++; j++; }
    else if (lcs[i + 1][j] >= lcs[i][j + 1]) i++;
    else j++;
  }
  const matched = ok.filter(Boolean).length;
  const score = n === 0 ? 1 : matched / n;
  return { score, passed: score >= threshold, words: e.map((w, k) => ({ word: w, ok: ok[k] })), heard };
}
