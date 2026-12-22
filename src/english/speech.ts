// الكلام: النطق وتعرّف الصوت. في تطبيق أندرويد يستخدم الجسر الأصلي AndroidSpeech،
// وفي المتصفح يستخدم واجهات الصوت القياسية إن توفرت.

declare global {
  interface Window {
    AndroidSpeech?: { speak(text: string, rate: number): void; listen(lang: string, id: string): void };
    onSpeechResult?: (id: string, text: string, error: string) => void;
    webkitSpeechRecognition?: new () => any;
    SpeechRecognition?: new () => any;
  }
}

export function speechSupport(): { speak: boolean; listen: boolean } {
  const hasNative = !!window.AndroidSpeech;
  const hasWeb = 'speechSynthesis' in window;
  const hasRec = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  return { speak: hasNative || hasWeb, listen: hasNative || hasRec };
}

/** ينطق النص بالإنجليزية. rate = 1 عادي، و0.6 بطيء للتكرار. */
export function speak(text: string, rate = 1): Promise<void> {
  if (window.AndroidSpeech) {
    window.AndroidSpeech.speak(text, rate);
    return Promise.resolve();
  }
  if (!('speechSynthesis' in window)) return Promise.reject(new Error('unsupported'));
  return new Promise(resolve => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = rate;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  });
}

let counter = 0;
/** يستمع لجملة واحدة ويعيد النص المسموع. */
export function listen(): Promise<string> {
  if (window.AndroidSpeech) {
    const id = 'r' + Date.now() + '-' + ++counter;
    return new Promise((resolve, reject) => {
      const prev = window.onSpeechResult;
      window.onSpeechResult = (rid, text, error) => {
        if (rid !== id) { prev?.(rid, text, error); return; }
        window.onSpeechResult = prev;
        if (error) reject(new Error(error)); else resolve(text);
      };
      window.AndroidSpeech!.listen('en-US', id);
    });
  }
  const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Ctor) return Promise.reject(new Error('unsupported'));
  return new Promise((resolve, reject) => {
    const rec = new Ctor();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e: any) => resolve(e.results[0][0].transcript as string);
    rec.onerror = (e: any) => reject(new Error(e.error || 'error'));
    rec.onend = () => reject(new Error('no-speech'));
    rec.start();
  });
}
