// الدفعة الأولى من المفردات: [الكلمة الإنجليزية, المعنى بالعربية, المجال]
export type WordRow = [string, string, string];

export const WORDS_BATCH_1: WordRow[] = [
  // المدرسة
  ["book", "كتاب", "school"], ["pen", "قلم حبر", "school"], ["pencil", "قلم رصاص", "school"],
  ["notebook", "دفتر", "school"], ["bag", "حقيبة", "school"], ["desk", "مكتب دراسة", "school"],
  ["chair", "كرسي", "school"], ["board", "سبورة", "school"], ["teacher", "معلم", "school"],
  ["student", "طالب", "school"], ["class", "صف دراسي", "school"], ["lesson", "درس", "school"],
  ["exam", "امتحان", "school"], ["question", "سؤال", "school"], ["answer", "إجابة", "school"],
  ["ruler", "مسطرة", "school"], ["eraser", "ممحاة", "school"], ["library", "مكتبة", "school"],
  ["playground", "ملعب المدرسة", "school"], ["paper", "ورقة", "school"], ["marker", "قلم تحديد", "school"],
  ["map", "خريطة", "school"], ["globe", "كرة أرضية", "school"], ["calculator", "آلة حاسبة", "school"],
  ["homework", "واجب منزلي", "school"],

  // البيت
  ["door", "باب", "home"], ["window", "نافذة", "home"], ["roof", "سطح", "home"],
  ["wall", "جدار", "home"], ["floor", "أرضية", "home"], ["room", "غرفة", "home"],
  ["bed", "سرير", "home"], ["sofa", "كنبة", "home"], ["lamp", "مصباح", "home"],
  ["mirror", "مرآة", "home"], ["carpet", "سجادة", "home"], ["bathroom", "حمّام", "home"],
  ["bedroom", "غرفة نوم", "home"], ["stairs", "درج", "home"], ["key", "مفتاح", "home"],
  ["shelf", "رف", "home"], ["curtain", "ستارة", "home"], ["fridge", "ثلاجة", "home"],
  ["oven", "فرن", "home"], ["cup", "كوب", "home"], ["plate", "صحن", "home"],
  ["spoon", "ملعقة", "home"], ["fork", "شوكة", "home"], ["towel", "منشفة", "home"],

  // الطعام
  ["bread", "خبز", "food"], ["rice", "أرز", "food"], ["milk", "حليب", "food"],
  ["egg", "بيضة", "food"], ["cheese", "جبن", "food"], ["chicken", "دجاج", "food"],
  ["meat", "لحم", "food"], ["soup", "شوربة", "food"], ["salad", "سلطة", "food"],
  ["honey", "عسل", "food"], ["butter", "زبدة", "food"], ["sugar", "سكر", "food"],
  ["salt", "ملح", "food"], ["juice", "عصير", "food"], ["water", "ماء", "food"],
  ["tea", "شاي", "food"], ["coffee", "قهوة", "food"], ["fruit", "فاكهة", "food"],
  ["vegetable", "خضار", "food"], ["date", "تمر", "food"], ["lime", "ليمون", "food"],
  ["banana", "موز", "food"], ["orange", "برتقال", "food"], ["cake", "كعكة", "food"],
  ["halwa", "حلوى الحلوى العمانية", "food"],

  // الحيوانات
  ["camel", "جمل", "animals"], ["goat", "ماعز", "animals"], ["sheep", "خروف", "animals"],
  ["cow", "بقرة", "animals"], ["horse", "حصان", "animals"], ["donkey", "حمار", "animals"],
  ["dog", "كلب", "animals"], ["cat", "قطة", "animals"], ["bird", "طائر", "animals"],
  ["lion", "أسد", "animals"], ["tiger", "نمر", "animals"], ["monkey", "قرد", "animals"],
  ["rabbit", "أرنب", "animals"], ["snake", "ثعبان", "animals"], ["turtle", "سلحفاة", "animals"],
  ["eagle", "نسر", "animals"], ["owl", "بومة", "animals"], ["bee", "نحلة", "animals"],
  ["ant", "نملة", "animals"], ["butterfly", "فراشة", "animals"], ["frog", "ضفدع", "animals"],
  ["dolphin", "دلفين", "animals"], ["whale", "حوت", "animals"], ["shark", "قرش", "animals"],
  ["fish", "سمكة", "animals"],

  // الطبيعة
  ["sea", "بحر", "nature"], ["mountain", "جبل", "nature"], ["desert", "صحراء", "nature"],
  ["river", "نهر", "nature"], ["sky", "سماء", "nature"], ["cloud", "سحابة", "nature"],
  ["sun", "شمس", "nature"], ["moon", "قمر", "nature"], ["star", "نجمة", "nature"],
  ["tree", "شجرة", "nature"], ["flower", "زهرة", "nature"], ["grass", "عشب", "nature"],
  ["rock", "صخرة", "nature"], ["sand", "رمل", "nature"], ["wave", "موجة", "nature"],
  ["stone", "حجر", "nature"], ["forest", "غابة", "nature"], ["island", "جزيرة", "nature"],
  ["lake", "بحيرة", "nature"], ["valley", "وادٍ", "nature"], ["hill", "تل", "nature"],
  ["beach", "شاطئ", "nature"], ["palm", "نخلة", "nature"], ["rain", "مطر", "nature"],
  ["wind", "ريح", "nature"],

  // الطقس والفصول
  ["hot", "حار", "weather"], ["cold", "بارد", "weather"], ["sunny", "مشمس", "weather"],
  ["cloudy", "غائم", "weather"], ["stormy", "عاصف", "weather"], ["humid", "رطب", "weather"],
  ["dry", "جاف", "weather"], ["foggy", "ضبابي", "weather"], ["thunder", "رعد", "weather"],
  ["lightning", "برق", "weather"], ["snow", "ثلج", "weather"], ["season", "فصل", "weather"],
  ["spring", "ربيع", "weather"], ["summer", "صيف", "weather"], ["autumn", "خريف", "weather"],
  ["winter", "شتاء", "weather"],

  // الجسم
  ["head", "رأس", "body"], ["face", "وجه", "body"], ["eye", "عين", "body"],
  ["ear", "أذن", "body"], ["nose", "أنف", "body"], ["mouth", "فم", "body"],
  ["hand", "يد", "body"], ["finger", "إصبع", "body"], ["arm", "ذراع", "body"],
  ["leg", "ساق", "body"], ["foot", "قدم", "body"], ["knee", "ركبة", "body"],
  ["heart", "قلب", "body"], ["hair", "شعر", "body"], ["tooth", "سن", "body"],
  ["neck", "رقبة", "body"], ["shoulder", "كتف", "body"], ["back", "ظهر", "body"],
  ["stomach", "بطن", "body"],

  // العائلة والناس
  ["father", "أب", "family"], ["mother", "أم", "family"], ["brother", "أخ", "family"],
  ["sister", "أخت", "family"], ["grandfather", "جد", "family"], ["grandmother", "جدة", "family"],
  ["uncle", "عم", "family"], ["aunt", "عمة", "family"], ["son", "ابن", "family"],
  ["daughter", "ابنة", "family"], ["cousin", "ابن العم", "family"], ["baby", "طفل رضيع", "family"],
  ["husband", "زوج", "family"], ["wife", "زوجة", "family"], ["family", "عائلة", "family"],
  ["neighbor", "جار", "family"], ["child", "طفل", "family"], ["boy", "ولد", "family"],
  ["girl", "بنت", "family"], ["people", "ناس", "family"],

  // الملابس
  ["shirt", "قميص", "clothes"], ["dress", "فستان", "clothes"], ["shoes", "حذاء", "clothes"],
  ["socks", "جوارب", "clothes"], ["hat", "قبعة", "clothes"], ["dishdasha", "دشداشة", "clothes"],
  ["scarf", "شال", "clothes"], ["jacket", "سترة", "clothes"], ["pants", "بنطال", "clothes"],
  ["coat", "معطف", "clothes"], ["belt", "حزام", "clothes"], ["glasses", "نظارات", "clothes"],
  ["ring", "خاتم", "clothes"], ["watch", "ساعة يد", "clothes"], ["skirt", "تنورة", "clothes"],
  ["gloves", "قفازات", "clothes"], ["umbrella", "مظلة", "clothes"], ["uniform", "زي مدرسي", "clothes"],
  ["sandals", "صندل", "clothes"],

  // المواصلات
  ["car", "سيارة", "transport"], ["bus", "حافلة", "transport"], ["taxi", "تاكسي", "transport"],
  ["bicycle", "دراجة هوائية", "transport"], ["boat", "قارب", "transport"], ["ship", "سفينة", "transport"],
  ["plane", "طائرة", "transport"], ["train", "قطار", "transport"], ["truck", "شاحنة", "transport"],
  ["road", "طريق", "transport"], ["bridge", "جسر", "transport"], ["airport", "مطار", "transport"],
  ["station", "محطة", "transport"], ["ticket", "تذكرة", "transport"], ["wheel", "عجلة", "transport"],
  ["engine", "محرك", "transport"], ["fuel", "وقود", "transport"], ["driver", "سائق", "transport"],
  ["passenger", "راكب", "transport"], ["traffic light", "إشارة المرور", "transport"],

  // الوقت
  ["morning", "صباح", "time"], ["evening", "مساء", "time"], ["night", "ليل", "time"],
  ["today", "اليوم", "time"], ["tomorrow", "غداً", "time"], ["yesterday", "أمس", "time"],
  ["week", "أسبوع", "time"], ["month", "شهر", "time"], ["year", "سنة", "time"],
  ["hour", "ساعة", "time"], ["minute", "دقيقة", "time"], ["clock", "ساعة حائط", "time"],
  ["calendar", "تقويم", "time"], ["weekend", "عطلة نهاية الأسبوع", "time"], ["early", "مبكراً", "time"],
  ["late", "متأخراً", "time"], ["now", "الآن", "time"], ["soon", "قريباً", "time"],
  ["always", "دائماً", "time"], ["never", "أبداً", "time"],

  // المشاعر والصفات
  ["happy", "سعيد", "feelings"], ["sad", "حزين", "feelings"], ["angry", "غاضب", "feelings"],
  ["tired", "متعب", "feelings"], ["hungry", "جائع", "feelings"], ["thirsty", "عطشان", "feelings"],
  ["afraid", "خائف", "feelings"], ["proud", "فخور", "feelings"], ["big", "كبير", "feelings"],
  ["small", "صغير", "feelings"], ["tall", "عالٍ", "feelings"], ["short", "قصير", "feelings"],
  ["fast", "سريع", "feelings"], ["slow", "بطيء", "feelings"], ["new", "جديد", "feelings"],
  ["old", "قديم", "feelings"], ["clean", "نظيف", "feelings"], ["dirty", "وسخ", "feelings"],
  ["rich", "غني", "feelings"], ["poor", "فقير", "feelings"], ["strong", "قوي", "feelings"],
  ["weak", "ضعيف", "feelings"], ["beautiful", "جميل", "feelings"], ["easy", "سهل", "feelings"],
  ["difficult", "صعب", "feelings"], ["heavy", "ثقيل", "feelings"], ["light", "خفيف", "feelings"],
  ["full", "ممتلئ", "feelings"], ["empty", "فارغ", "feelings"], ["near", "قريب", "feelings"],
  ["far", "بعيد", "feelings"], ["closed", "مغلق", "feelings"],
  ["quiet", "هادئ", "feelings"], ["noisy", "صاخب", "feelings"],

  // الأفعال
  ["go", "يذهب", "verbs"], ["come", "يأتي", "verbs"], ["run", "يركض", "verbs"],
  ["walk", "يمشي", "verbs"], ["jump", "يقفز", "verbs"], ["swim", "يسبح", "verbs"],
  ["read", "يقرأ", "verbs"], ["write", "يكتب", "verbs"], ["draw", "يرسم", "verbs"],
  ["sing", "يغني", "verbs"], ["dance", "يرقص", "verbs"], ["eat", "يأكل", "verbs"],
  ["drink", "يشرب", "verbs"], ["sleep", "ينام", "verbs"], ["wake", "يستيقظ", "verbs"],
  ["open", "يفتح", "verbs"], ["close", "يغلق", "verbs"], ["buy", "يشتري", "verbs"],
  ["sell", "يبيع", "verbs"], ["help", "يساعد", "verbs"], ["learn", "يتعلم", "verbs"],
  ["teach", "يعلّم", "verbs"], ["cook", "يطبخ", "verbs"], ["play", "يلعب", "verbs"],
  ["listen", "يستمع", "verbs"], ["speak", "يتكلم", "verbs"], ["think", "يفكر", "verbs"],
  ["give", "يعطي", "verbs"], ["take", "يأخذ", "verbs"], ["look", "ينظر", "verbs"],
];
