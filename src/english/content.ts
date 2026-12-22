// محتوى الإنجليزية: كلمات وجمل وحوارات أصلية (لا تُنسخ من كتب محمية).
// {name} اسم الطالب، و{friend} اسم صديق من قائمة أصدقائه.

export type Word = { en: string; ar: string; sentence: string; sentenceAr: string };
export type Line = { speaker: 'tutor' | 'student'; en: string; ar: string };
export type Domain = { id: string; title: string; icon: string; words: Word[]; dialogue: Line[] };

export const DOMAINS: Domain[] = [
  {
    id: 'home', title: 'البيت', icon: '🏠',
    words: [
      { en: 'kitchen', ar: 'المطبخ', sentence: 'I eat breakfast in the kitchen.', sentenceAr: 'آكل الإفطار في المطبخ.' },
      { en: 'bedroom', ar: 'غرفة النوم', sentence: 'My bedroom is clean.', sentenceAr: 'غرفة نومي نظيفة.' },
      { en: 'sofa', ar: 'الكنبة', sentence: 'We sit on the sofa to watch TV.', sentenceAr: 'نجلس على الكنبة لنشاهد التلفاز.' },
      { en: 'window', ar: 'النافذة', sentence: 'Open the window, please.', sentenceAr: 'افتح النافذة من فضلك.' },
      { en: 'door', ar: 'الباب', sentence: 'Close the door.', sentenceAr: 'أغلق الباب.' },
      { en: 'bathroom', ar: 'الحمام', sentence: 'The bathroom is next to the bedroom.', sentenceAr: 'الحمام بجانب غرفة النوم.' },
    ],
    dialogue: [
      { speaker: 'tutor', en: 'Good morning, {name}!', ar: 'صباح الخير يا {name}!' },
      { speaker: 'student', en: 'Good morning, Mom. I am hungry.', ar: 'صباح الخير يا أمي. أنا جائع.' },
      { speaker: 'tutor', en: 'Come to the kitchen. Breakfast is ready.', ar: 'تعال إلى المطبخ. الإفطار جاهز.' },
      { speaker: 'student', en: 'Thank you. I love the bread.', ar: 'شكراً. أحب الخبز.' },
    ],
  },
  {
    id: 'school', title: 'المدرسة', icon: '🏫',
    words: [
      { en: 'teacher', ar: 'المعلم', sentence: 'My teacher is very kind.', sentenceAr: 'معلمي طيب جداً.' },
      { en: 'classroom', ar: 'الفصل', sentence: 'Our classroom is big and bright.', sentenceAr: 'فصلنا كبير ومضيء.' },
      { en: 'book', ar: 'كتاب', sentence: 'I read a book every day.', sentenceAr: 'أقرأ كتاباً كل يوم.' },
      { en: 'pencil', ar: 'قلم رصاص', sentence: 'Can I borrow your pencil?', sentenceAr: 'هل أستطيع استعارة قلمك الرصاص؟' },
      { en: 'playground', ar: 'ملعب المدرسة', sentence: 'We play football in the playground.', sentenceAr: 'نلعب كرة القدم في ملعب المدرسة.' },
      { en: 'homework', ar: 'الواجب المنزلي', sentence: 'I finished my homework.', sentenceAr: 'أنهيت واجبي المنزلي.' },
    ],
    dialogue: [
      { speaker: 'tutor', en: 'Hello, {name}. Are you ready for class?', ar: 'مرحباً يا {name}. هل أنت جاهز للحصة؟' },
      { speaker: 'student', en: 'Yes, I am ready. I have my book.', ar: 'نعم، أنا جاهز. معي كتابي.' },
      { speaker: 'tutor', en: 'Good. Sit next to {friend}.', ar: 'جيد. اجلس بجانب {friend}.' },
      { speaker: 'student', en: 'Can I borrow a pencil, please?', ar: 'هل أستطيع استعارة قلم رصاص، من فضلك؟' },
    ],
  },
  {
    id: 'garden', title: 'الحديقة', icon: '🌳',
    words: [
      { en: 'tree', ar: 'شجرة', sentence: 'There is a big tree in the garden.', sentenceAr: 'توجد شجرة كبيرة في الحديقة.' },
      { en: 'flower', ar: 'زهرة', sentence: 'The flowers smell nice.', sentenceAr: 'رائحة الزهور جميلة.' },
      { en: 'grass', ar: 'العشب', sentence: 'Do not walk on the grass.', sentenceAr: 'لا تمشِ على العشب.' },
      { en: 'bench', ar: 'مقعد خشبي', sentence: 'Let us sit on the bench.', sentenceAr: 'لنجلس على المقعد الخشبي.' },
      { en: 'water', ar: 'الماء', sentence: 'I water the plants every evening.', sentenceAr: 'أسقي النباتات كل مساء.' },
      { en: 'bird', ar: 'طائر', sentence: 'A small bird is singing.', sentenceAr: 'طائر صغير يغني.' },
    ],
    dialogue: [
      { speaker: 'tutor', en: 'Where are you going, {name}?', ar: 'إلى أين تذهب يا {name}؟' },
      { speaker: 'student', en: 'I am going to the garden with {friend}.', ar: 'أنا ذاهب إلى الحديقة مع {friend}.' },
      { speaker: 'tutor', en: 'What can you see there?', ar: 'ماذا ترى هناك؟' },
      { speaker: 'student', en: 'I can see a big tree and a small bird.', ar: 'أرى شجرة كبيرة وطائراً صغيراً.' },
    ],
  },
  {
    id: 'friends', title: 'الأصدقاء', icon: '🤝',
    words: [
      { en: 'friend', ar: 'صديق', sentence: 'She is my best friend.', sentenceAr: 'هي أفضل صديقة لي.' },
      { en: 'happy', ar: 'سعيد', sentence: 'I am happy today.', sentenceAr: 'أنا سعيد اليوم.' },
      { en: 'help', ar: 'يساعد', sentence: 'Can you help me?', sentenceAr: 'هل تستطيع مساعدتي؟' },
      { en: 'play', ar: 'يلعب', sentence: 'Let us play together.', sentenceAr: 'لنلعب معاً.' },
      { en: 'share', ar: 'يشارك', sentence: 'Share your food with your friends.', sentenceAr: 'شارك طعامك مع أصدقائك.' },
      { en: 'sorry', ar: 'آسف', sentence: 'I am sorry, {friend}.', sentenceAr: 'أنا آسف يا {friend}.' },
    ],
    dialogue: [
      { speaker: 'tutor', en: 'Hi, {name}! Who is that?', ar: 'مرحباً يا {name}! من هذا؟' },
      { speaker: 'student', en: 'This is my friend, {friend}.', ar: 'هذا صديقي {friend}.' },
      { speaker: 'tutor', en: 'Nice to meet you, {friend}.', ar: 'سعدت بلقائك يا {friend}.' },
      { speaker: 'student', en: 'Let us play together after school.', ar: 'لنلعب معاً بعد المدرسة.' },
    ],
  },
  {
    id: 'market', title: 'السوق', icon: '🛒',
    words: [
      { en: 'market', ar: 'السوق', sentence: 'We go to the market on Friday.', sentenceAr: 'نذهب إلى السوق يوم الجمعة.' },
      { en: 'price', ar: 'السعر', sentence: 'What is the price of this bag?', sentenceAr: 'كم سعر هذه الحقيبة؟' },
      { en: 'cheap', ar: 'رخيص', sentence: 'The fruit is cheap today.', sentenceAr: 'الفاكهة رخيصة اليوم.' },
      { en: 'buy', ar: 'يشتري', sentence: 'I want to buy a new shirt.', sentenceAr: 'أريد أن أشتري قميصاً جديداً.' },
      { en: 'money', ar: 'المال', sentence: 'I have five rials.', sentenceAr: 'معي خمسة ريالات.' },
      { en: 'change', ar: 'الباقي', sentence: 'Here is your change.', sentenceAr: 'هذا باقيك.' },
    ],
    dialogue: [
      { speaker: 'tutor', en: 'Can I help you?', ar: 'هل أستطيع مساعدتك؟' },
      { speaker: 'student', en: 'Yes. How much is this bag?', ar: 'نعم. بكم هذه الحقيبة؟' },
      { speaker: 'tutor', en: 'It is five rials.', ar: 'إنها بخمسة ريالات.' },
      { speaker: 'student', en: 'Thank you. Here is the money.', ar: 'شكراً. تفضل المال.' },
    ],
  },
  {
    id: 'oman', title: 'الطبيعة العمانية', icon: '🏔️',
    words: [
      { en: 'mountain', ar: 'الجبل', sentence: 'Jebel Akhdar is a beautiful mountain.', sentenceAr: 'جبل الأخضر جبل جميل.' },
      { en: 'date palm', ar: 'النخلة', sentence: 'Our date palms give sweet dates.', sentenceAr: 'نخيلنا تعطي تمراً حلواً.' },
      { en: 'falaj', ar: 'الفلج', sentence: 'The falaj brings water to the farm.', sentenceAr: 'الفلج يجلب الماء إلى المزرعة.' },
      { en: 'sea', ar: 'البحر', sentence: 'The fishermen go to the sea early.', sentenceAr: 'الصيادون يذهبون إلى البحر مبكراً.' },
      { en: 'desert', ar: 'الصحراء', sentence: 'The desert is hot in summer.', sentenceAr: 'الصحراء حارة في الصيف.' },
      { en: 'wadi', ar: 'الوادي', sentence: 'We swim in the wadi after the rain.', sentenceAr: 'نسبح في الوادي بعد المطر.' },
    ],
    dialogue: [
      { speaker: 'tutor', en: 'What do you want to visit, {name}?', ar: 'ماذا تريد أن تزور يا {name}؟' },
      { speaker: 'student', en: 'I want to visit the wadi with {friend}.', ar: 'أريد أن أزور الوادي مع {friend}.' },
      { speaker: 'tutor', en: 'Is there water in the falaj?', ar: 'هل يوجد ماء في الفلج؟' },
      { speaker: 'student', en: 'Yes. The water is cool and clean.', ar: 'نعم. الماء بارد ونظيف.' },
    ],
  },
];

/** يستبدل {name} و{friend} بالأسماء الحقيقية. */
export function personalize(text: string, name: string, friend: string): string {
  return text.replaceAll('{name}', name).replaceAll('{friend}', friend);
}
