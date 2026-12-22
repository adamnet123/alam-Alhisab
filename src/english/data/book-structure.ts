// بنية وحدات كتب اللغة الإنجليزية (الوحدات والموضوعات فقط، بدون أي نص أو تمرين من الكتب).
// الأسماء الإنجليزية عناوين الوحدات كما وردت في فهرس الكتاب، وتُستخدم لمواءمة المنهج فقط.
export interface BookUnit { grade: number; title: string; titleAr: string; topic: string; }

export const BOOK_UNITS: BookUnit[] = [
  // الصف الثالث
  { grade: 3, title: "It's a happy day!", titleAr: "إنه يوم سعيد!", topic: "الروتين اليومي" },
  { grade: 3, title: "Let's dress up!", titleAr: "هيا نرتدي ملابسنا!", topic: "الملابس" },
  { grade: 3, title: "Hobbies", titleAr: "الهوايات", topic: "الهوايات والرياضة" },
  { grade: 3, title: "Fun on the farm", titleAr: "المرح في المزرعة", topic: "المزرعة والحيوانات" },
  { grade: 3, title: "Out in the forest", titleAr: "في الغابة", topic: "الطبيعة والغابة" },
  // الصف الرابع
  { grade: 4, title: "New school", titleAr: "مدرسة جديدة", topic: "المدرسة والأصدقاء" },
  { grade: 4, title: "Picnic time!", titleAr: "وقت النزهة!", topic: "الطعام والنزهات" },
  { grade: 4, title: "Along the wadi", titleAr: "على طول الوادي", topic: "الوادي والمكان" },
  // الصف الخامس
  { grade: 5, title: "Talent show", titleAr: "عرض المواهب", topic: "المواهب والهوايات" },
  { grade: 5, title: "Then and now", titleAr: "قديماً وحديثاً", topic: "الماضي والحاضر" },
  { grade: 5, title: "Let's explore!", titleAr: "هيا نستكشف!", topic: "الاستكشاف والمعرفة" },
  { grade: 5, title: "Off to the shops", titleAr: "إلى المحلات", topic: "التسوق" },
  // الصف السادس
  { grade: 6, title: "Happy homes", titleAr: "بيوت سعيدة", topic: "البيت والعائلة" },
  { grade: 6, title: "Favourite clothes", titleAr: "الملابس المفضلة", topic: "الملابس والموضة" },
  { grade: 6, title: "Adventures", titleAr: "المغامرات", topic: "الرحلات والمغامرات" },
];
