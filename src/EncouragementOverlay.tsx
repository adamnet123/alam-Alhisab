import { useEffect } from 'react';

// رسالة أو رمز تشجيعي كبير يظهر للطالب ثم يختفي تلقائياً، مثل الفيديوهات القصيرة
export default function EncouragementOverlay({ emoji, text, onDone }: { emoji: string; text: string; onDone: () => void }) {
  useEffect(() => {
    const t = window.setTimeout(onDone, 3000);
    return () => window.clearTimeout(t);
  }, [onDone]);
  return (
    <div className="enc-pop" role="status" aria-live="polite">
      <div className="enc-emoji">{emoji}</div>
      <div className="enc-text">{text}</div>
    </div>
  );
}
