-- جداول أكاديمية سارة على خادم Supabase الخاص.
-- شغّل هذا الملف كاملاً في: Supabase Dashboard ← SQL Editor ← New query ← Run.
-- الحماية: كل الجداول مفعّل عليها RLS، ولا توجد سياسات مفتوحة للزوار (anon)،
-- فلا يصل أحد إلى البيانات إلا عبر دوال موثوقة تُضاف لاحقاً.

create table if not exists public.teachers (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.teachers(id) on delete cascade,
  group_code text not null unique,
  grade smallint not null check (grade between 3 and 6),
  created_at timestamptz not null default now()
);

-- الطالب باسم مستعار فقط؛ الاسم الحقيقي لا يُحفظ هنا
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  class_id uuid references public.classes(id) on delete set null,
  nickname text not null check (char_length(nickname) between 1 and 30),
  grade smallint not null check (grade between 3 and 6),
  created_at timestamptz not null default now()
);

create table if not exists public.contests (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  section text not null,
  answer_mode text not null check (answer_mode in ('choice', 'written')),
  question_count smallint not null check (question_count between 1 and 10),
  minutes smallint not null check (minutes between 1 and 10),
  starts_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.contest_answers (
  id uuid primary key default gen_random_uuid(),
  contest_id uuid not null references public.contests(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  question_no smallint not null,
  answer text not null,
  is_correct boolean not null default false,
  created_at timestamptz not null default now(),
  unique (contest_id, student_id, question_no)
);

-- رسائل المعلمة: رموز وعبارات جاهزة فقط، تظهر للمجموعة أو لطالب واحد ثم تختفي
create table if not exists public.encouragements (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  student_id uuid references public.students(id) on delete cascade,
  kind text not null check (kind in ('sticker', 'message', 'voice')),
  content text not null,
  created_at timestamptz not null default now()
);

-- ملاحظات الطلاب للمصمم: عبارات جاهزة فقط (لا نص حر حتى يُقرَّر ذلك)
create table if not exists public.designer_notes (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.students(id) on delete set null,
  preset text not null check (char_length(preset) between 1 and 60),
  created_at timestamptz not null default now()
);

alter table public.teachers enable row level security;
alter table public.classes enable row level security;
alter table public.students enable row level security;
alter table public.contests enable row level security;
alter table public.contest_answers enable row level security;
alter table public.encouragements enable row level security;
alter table public.designer_notes enable row level security;
