import { useState } from 'react';

// ملصقات الأكاديمية: كل ملصق صورة شفافة منفصلة في مجلد stickers.
const n = (i: number) => {
  const k = `s${String(i).padStart(2, '0')}`;
  return (window as any).__STICKERS?.[k] ?? `./stickers/${k}.png`;
};

const CHEERS = ['أحسنت!', 'ممتاز!', 'استمر!', 'أنت بطل!', 'رائع!', 'برافو!'];
const HAPPY = [2, 5, 14, 23, 9, 18, 39, 45, 53, 67, 79, 88];
const TROPHY = [15, 24, 32];
const ENCOURAGE = [11, 16, 20, 22, 42, 57, 71, 84];
const HOME = [1, 9, 17, 29];
const HEADER = [4, 7, 8, 12, 18, 19, 21, 25, 26, 28, 33, 35, 37, 40, 44, 48, 52, 55, 58, 62, 66, 70, 74, 78, 82, 86, 90];

const pick = (list: number[], seed: number) => list[Math.abs(seed) % list.length];

/** ملصق واحد: يتحرك بهدوء، وعند النقر يقفز ويظهر له تشجيع. */
export function Sticker({ id, size = 84, className = '', delay = 0 }: { id: number; size?: number; className?: string; delay?: number }) {
  const [pop, setPop] = useState(false);
  const [cheer, setCheer] = useState<string | null>(null);
  const click = () => {
    setPop(true);
    setCheer(CHEERS[(id + Math.floor(Math.random() * CHEERS.length)) % CHEERS.length]);
    setTimeout(() => setPop(false), 600);
    setTimeout(() => setCheer(null), 1400);
  };
  return (
    <button type="button" className={`sticker-btn ${className} ${pop ? 'pop' : ''}`} style={{ width: size, height: size, animationDelay: `${delay}s` }} onClick={click} aria-label="ملصق تشجيعي">
      <img src={n(id)} alt="" draggable={false} />
      {cheer && <span className="cheer">{cheer}</span>}
    </button>
  );
}

/** طبقة ملصقات عائمة في الصفحة الرئيسية، موزعة حول المحتوى. */
export function HomeStickers() {
  return (
    <div className="home-stickers" aria-hidden="false">
      {HOME.map((id, i) => (
        <div key={id} className="home-sticker-slot" data-slot={i}>
          <Sticker id={id} size={i % 2 ? 72 : 86} delay={i * 0.4} />
        </div>
      ))}
    </div>
  );
}

/** ملصق صغير في أعلى كل صفحة، يختار حسب عنوان الصفحة. */
export function HeaderSticker({ title }: { title: string }) {
  let seed = 0;
  for (const ch of title) seed = (seed * 31 + ch.charCodeAt(0)) | 0;
  return <Sticker id={pick(HEADER, seed)} size={74} className="header-sticker" />;
}

/** ملصق يظهر بجانب الإجابة: مبتهج للصحيحة، ومشجّع للخاطئة. */
export function ReactionSticker({ ok }: { ok: boolean }) {
  const seed = Math.floor(Math.random() * 1000);
  return <Sticker id={ok ? pick(TROPHY.concat(HAPPY), seed) : pick(ENCOURAGE, seed)} size={80} className="reaction-sticker" />;
}
