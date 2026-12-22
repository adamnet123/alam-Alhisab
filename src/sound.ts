// مؤثرات صوتية قصيرة للإجابة الصحيحة والخاطئة، تُولَّد بالجهاز نفسه (بدون ملفات صوتية).
const KEY = 'burhan-sound';

export function isSoundOn(): boolean {
  try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; }
}
export function setSoundOn(on: boolean) {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* التخزين غير متاح */ }
}

export function playTone(kind: 'right' | 'wrong') {
  if (!isSoundOn()) return;
  try {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const notes = kind === 'right' ? [660, 880] : [330, 247];
    notes.forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = kind === 'right' ? 'sine' : 'triangle';
      o.frequency.value = f;
      const t = ctx.currentTime + i * 0.14;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.2, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.22);
    });
    setTimeout(() => ctx.close().catch(() => {}), 800);
  } catch { /* الجهاز لا يدعم الصوت */ }
}
