// يحوّل الدفعات المحفوظة (المفردات والجمل والقصص) إلى مجالات تعمل مع صفحة التدريب.
import type { Domain, Word, Line } from './content';
import { WORDS_BATCH_1 } from './data/words1';
import { SENTENCES_BATCH_1 } from './data/sentences1';
import { STORIES_BATCH_1 } from './data/stories1';

const CAT_TITLE: Record<string, [string, string]> = {
  school: ['المدرسة', '🎒'], home: ['البيت', '🏠'], food: ['الطعام', '🍎'],
  animals: ['الحيوانات', '🐪'], nature: ['الطبيعة', '🌴'], weather: ['الطقس والفصول', '🌦️'],
  body: ['الجسم', '🖐️'], family: ['العائلة والناس', '👨‍👩‍👧'], clothes: ['الملابس', '👕'],
  transport: ['المواصلات', '🚗'], time: ['الوقت', '⏰'], feelings: ['المشاعر والصفات', '😊'],
  verbs: ['الأفعال', '🏃'],
};

const wordDomains: Domain[] = Object.keys(CAT_TITLE).flatMap(cat => {
  const rows = WORDS_BATCH_1.filter(r => r[2] === cat);
  if (!rows.length) return [];
  // كل كلمة تُنطق كعبارة قصيرة كما هي، بدون تأليف جمل جديدة
  const words: Word[] = rows.map(([en, ar]) => ({ en, ar, sentence: en, sentenceAr: ar }));
  return [{ id: `b-w-${cat}`, title: `مفردات: ${CAT_TITLE[cat][0]}`, icon: CAT_TITLE[cat][1], words, dialogue: [] }];
});

const sentenceDomains: Domain[] = Object.keys(CAT_TITLE).flatMap(cat => {
  const rows = SENTENCES_BATCH_1.filter(r => r[2] === cat);
  if (!rows.length) return [];
  const dialogue: Line[] = rows.map(([en, ar]) => ({ speaker: 'tutor', en, ar }));
  return [{ id: `b-s-${cat}`, title: `جمل: ${CAT_TITLE[cat][0]}`, icon: CAT_TITLE[cat][1], words: [], dialogue }];
});

const storyDomains: Domain[] = STORIES_BATCH_1.map(s => ({
  id: `b-st-${s.id}`,
  title: `قصة: ${s.titleAr}`,
  icon: '📖',
  words: [],
  dialogue: s.lines.map(([en, ar]) => ({ speaker: 'tutor' as const, en, ar })),
}));

export const BANK_DOMAINS: Domain[] = [...wordDomains, ...sentenceDomains, ...storyDomains];
