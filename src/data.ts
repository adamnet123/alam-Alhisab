export type Operation = 'addition' | 'subtraction' | 'multiplication' | 'division' | 'life' | 'puzzle';
export type Grade = 3 | 4 | 5 | 6;
export type Stage = 1 | 2 | 3 | 4 | 5;
export type SkillState = { attempts: number; correct: number; streak: number; level: Stage; hints: number; mastery: number; trial?: {ok:boolean;ms:number}[]; misses?: number; slow?: boolean };
/** اختبار المستوى: 10 أسئلة، ونجاح بـ9 إجابات صحيحة على الأقل */
export const TEST_SIZE = 10;
export const PASS_CORRECT = 9;
/** أقصى زمن متوسط (ملي ثانية) لكل مستوى؛ الزمن تلميح فقط ولا يمنع التقدم إلا مع البطء المستمر */
const TIME_LIMIT: Record<Stage, number> = {1:8000,2:8000,3:10000,4:10000,5:12000};
export type Question = { prompt: string; answer: number; explanation: string; hint: string; skill: string; operation: Operation; level: Stage; strategy: string };
const rand = (n: number) => Math.floor(Math.random() * n);
const pick = <T,>(items: T[]) => items[rand(items.length)];
const clampLevel = (level:number):Stage => Math.max(1,Math.min(5,Math.round(level))) as Stage;

/** يولّد فضاء مسائل كبيراً من قوالب وحجوم متعددة؛ لا يعتمد على بنك ثابت محدود. */
export function makeQuestion(operation: Operation, grade: Grade, level: number = 1): Question {
  const stage=clampLevel(level), factor=grade===3||grade===4?1:10;
  const digitMax=[10,20,100,500,1000][stage-1]*factor;
  const integer=(min=1,max=digitMax)=>min+rand(Math.max(1,max-min+1));
  const finish=(prompt:string,answer:number,explanation:string,hint:string,strategy:string,skill=operation):Question=>({prompt,answer,explanation,hint,strategy,skill:skill==='life'?'الحياة والرياضيات':skill==='puzzle'?'التفكير المنطقي':({addition:'الجمع',subtraction:'الطرح',multiplication:'الضرب',division:'القسمة'} as Record<string,string>)[skill]??skill,operation,level:stage});
  if(operation==='addition'){
    const a=integer(1,digitMax), b=integer(1,digitMax), sum=a+b;
    const story=stage>=3&&rand(3)===0;
    return finish(story?`في محطة فضائية ${a} عالماً، وانضم إليهم ${b}. كم أصبح عدد العلماء؟`:`${a} + ${b} = ؟`,sum,`نقسم العددين إلى أجزاء مناسبة: ${a} + ${b} = ${sum}. جرّب إكمال العشرة أو التجزئة أو جمع الأجزاء من اليسار.`,`ما أقرب عشرة إلى ${a}؟ هل تستطيع إكمالها أولاً؟`,pick(['تكوين العشرة','التجزئة المكانية','الجمع من اليسار','التعويض الذكي']));
  }
  if(operation==='subtraction'){
    const a=integer(2,digitMax), b=integer(1,a); const diff=a-b;
    return finish(stage>=3&&rand(3)===0?`كان في خزان المحطة ${a} وحدة طاقة. استُخدم ${b}. كم بقي؟`:`${a} − ${b} = ؟`,diff,`الفرق بين ${a} و${b} هو ${diff}. يمكنك الطرح مباشرة، أو العد من ${b} إلى ${a}، أو التحقق بالجمع.`,`فكّر: كم نضيف إلى ${b} لنصل إلى ${a}؟`,pick(['العد التصاعدي','القيمة المكانية','التعويض','التحقق بالجمع']));
  }
  if(operation==='multiplication'){
    let a=integer(2,stage<3?12:Math.min(99,digitMax)), b=integer(2,stage<3?12:Math.min(50,digitMax));
    if(stage===5&&rand(2)===0){a=25;b=integer(2,40);}
    const answer=a*b;
    return finish(stage>=3&&rand(3)===0?`زرع ${a} فريقاً ${b} شجرة لكل فريق. كم شجرة زُرعت؟`:`${a} × ${b} = ؟`,answer,`${a} × ${b} = ${a} × (${Math.floor(b/10)*10} + ${b%10}) = ${a*Math.floor(b/10)*10} + ${a*(b%10)} = ${answer}. ويمكنك رؤية ذلك كمصفوفة أو مجموعات متساوية.`,`جزّئ ${b} إلى عشرات وآحاد، أو جرّب المضاعفة والتنصيف.`,pick(['المجموعات المتساوية','مصفوفة الضرب','التوزيع والتجزئة','المضاعفة والتنصيف']));
  }
  if(operation==='division'){
    const divisor=integer(2,stage<3?12:Math.min(50,digitMax)), quotient=integer(2,stage<3?12:Math.min(100,digitMax)), dividend=divisor*quotient;
    return finish(stage>=3&&rand(2)===0?`وُزّعت ${dividend} قطعة بالتساوي على ${divisor} مركبات. كم قطعة لكل مركبة؟`:`${dividend} ÷ ${divisor} = ؟`,quotient,`ابحث عن العدد الذي إذا ضربناه في ${divisor} يعطينا ${dividend}. إذن ${dividend} ÷ ${divisor} = ${quotient}. تحقّق: ${quotient} × ${divisor} = ${dividend}.`,`ما العدد الذي يجعل ؟ × ${divisor} = ${dividend}؟`,pick(['التوزيع بالتساوي','العلاقة العكسية مع الضرب','التجزئة إلى مضاعفات','التحقق بالضرب']));
  }
  if(operation==='life'){
    const n=integer(2,stage<3?10:30), price=pick([250,500,750,1000,125,2500,integer(2,stage<3?20:100)]), item=pick(['دفاتر','أقلام','تذاكر المتحف','علب بذور','أكواب عصير']), isMoney=['دفاتر','أقلام','تذاكر المتحف'].includes(item);
    const answer=n*price, unit=isMoney?'بيسة':'قطعة';
    return finish(`تحتاج رحلة صفّية إلى ${n} ${item}، ثمن الواحد ${price} ${isMoney?'بيسة':'قطعة'}. ما المجموع؟`,answer,`${n} مجموعات متساوية: ${n} × ${price} = ${answer} ${unit}. يمكن أيضاً أن نجمع ${price} مع نفسه ${n} مرات، ثم نتحقق بالتقدير.`,`هل يناسب الموقف الجمع المتكرر أم الضرب؟ ابدأ بتقدير الناتج.`,pick(['الجمع المتكرر','الضرب بالمجموعات','التقدير ثم الحساب','اختيار العملية']));
  }
  const patterns=[()=>{const d=integer(2,9),n=integer(2,12);return{p:`اكتشف القاعدة: ${n*d}، ${n*d+d}، ${n*d+2*d}، ؟`,a:n*d+3*d,e:`نضيف ${d} في كل مرة، لذلك العدد التالي ${n*d+3*d}.`,h:'ما الفرق بين كل عدد والذي يليه؟'};},()=>{const x=integer(2,20);return{p:`أنا عدد: إذا ضاعفتني ثم أضفت ${x} صار الناتج ${3*x}. من أنا؟`,a:x,e:`نعكس الخطوات: ${3*x} − ${x} = ${2*x}، ثم ${2*x} ÷ 2 = ${x}.`,h:`اعكس ترتيب العمليات: اطرح ${x}، ثم اقسم على 2.`};},()=>{const a=integer(2,15),b=integer(2,15);return{p:`لدى سارة ${a} أكياس، في كل كيس ${b} خرزات. أعطت صديقتها ${b} خرزات. كم بقي؟`,a:a*b-b,e:`أولاً ${a} × ${b} = ${a*b}، ثم ${a*b} − ${b} = ${a*b-b}.`,h:'حل خطوة خطوة: كم خرزة أولاً ثم اطرح ما أعطته؟'};}];
  const r=pick(patterns)(); return finish(r.p,r.a,r.e,r.h,pick(['البحث عن النمط','عكس العمليات','حل مسألة متعددة الخطوات']));
}

/** يرفع المستوى بعد اختبار من 10 أسئلة ينجح فيه الطالب (9 صحيحة على الأقل)، ويخفضه خطوة بعد خطأين متتاليين. ms: زمن الإجابة. */
export function updateSkillState(previous: SkillState | undefined, correct: boolean, usedHint = false, ms = 0): SkillState {
  const s=previous??{attempts:0,correct:0,streak:0,level:1 as Stage,hints:0,mastery:0};
  const streak=correct&&!usedHint?s.streak+1:0;
  const attempts=s.attempts+1, correctCount=s.correct+(correct?1:0), hints=s.hints+(usedHint?1:0);
  const misses=correct?0:(s.misses??0)+1;
  const independent=correct&&!usedHint;
  const slow=independent&&ms>TIME_LIMIT[s.level];

  let level=s.level, trial=[...(s.trial??[]), {ok:independent, ms}];
  if(misses>=2){
    level=clampLevel(s.level-1); trial=[];
  } else if(trial.length>=TEST_SIZE){
    const okCount=trial.filter(x=>x.ok).length;
    const avg=trial.reduce((sum,x)=>sum+x.ms,0)/trial.length;
    if(okCount>=PASS_CORRECT&&avg<=TIME_LIMIT[s.level]) level=clampLevel(s.level+1);
    trial=[];
  }

  const accuracy=correctCount/attempts;
  const mastery=Math.round(Math.min(100,accuracy*75+Math.min(attempts,20)*1.25+level*3));
  return {attempts,correct:correctCount,streak,level,hints,mastery,trial,misses,slow};
}
export function recommendation(state:SkillState | undefined):string {
  if(!state||state.attempts<2)return 'نبدأ بخطوة سهلة ونكتشف طريقة تناسبك.';
  if(state.slow)return 'أجبت بدقة؛ حاول الإجابة بسرعة أكبر قليلاً.';
  if(state.streak>=2)return state.level>=4?'أحسنت! جرّب ذهنك ثم اشرح كيف فكّرت.':'نجحت مرتين؛ استمر حتى نكمل اختبار المستوى.';
  if(state.streak===0)return 'لنعد خطوة ونرسم الفكرة قبل الحل.';
  return 'تقدم جميل؛ تلميح صغير قد يكشف الطريق.';
}
export const STAGE_LABELS:Record<Stage,string>={1:'أجسّدها',2:'أرسمها',3:'أخطط لها',4:'أحسبها ذهنياً',5:'أبتكر وأتحدى'};
export const OP_LABELS:Record<Operation,string>={addition:'الجمع',subtraction:'الطرح',multiplication:'الضرب',division:'القسمة',life:'مهمات الحياة',puzzle:'ألغاز الأعداد'};
