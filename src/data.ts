export type Operation = 'addition' | 'subtraction' | 'multiplication' | 'division' | 'life' | 'puzzle' | 'geometry' | 'measurement' | 'data' | 'numbers' | 'fractions' | 'shapes';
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
/** أسئلة الهندسة والقياس والبيانات (للدروس التي لم تكن مرتبطة بمولد أسئلة). */
function makeTopicQuestion(operation: 'geometry'|'measurement'|'data'|'numbers'|'fractions'|'shapes', grade: Grade, level: number): Question {
  const stage=clampLevel(level), big=grade===5||grade===6?10:1;
  const r=(min:number,max:number)=>min+rand(Math.max(1,max-min+1));
  const mk=(prompt:string,answer:number,explanation:string,hint:string,strategy:string,skill:string):Question=>({prompt,answer,explanation,hint,strategy,skill,operation,level:stage as Stage});
  if(operation==='geometry'){
    const t=r(0,5);
    if(t===5){const n=r(4,12+stage*6);return mk(`شكل غير منتظم مكوّن من ${n} مربعات وحدة كاملة. ما مساحته بوحدات المربعات؟`,n,`عددّ المربعات الكاملة: ${n}`,'عدّ كل مربع كامل وحدة واحدة.','المساحة بالعد','المساحة والمحيط');}
    if(t===0){const a=r(2,9+stage*4)*big,b=r(2,9+stage*4)*big;return mk(`مستطيل طوله ${a} سم وعرضه ${b} سم. ما مساحته بالسنتيمتر المربع؟`,a*b,`المساحة = الطول × العرض = ${a} × ${b} = ${a*b}`,'اضرب الطول في العرض.','حساب المساحة','المساحة والمحيط');}
    if(t===1){const a=r(2,9+stage*4)*big,b=r(2,9+stage*4)*big;return mk(`مستطيل طوله ${a} سم وعرضه ${b} سم. ما محيطه؟`,2*(a+b),`المحيط = (الطول + العرض) × 2 = ${2*(a+b)}`,'اجمع الطول والعرض ثم ضاعف الناتج.','حساب المحيط','المساحة والمحيط');}
    if(t===2){const s2=r(2,9+stage*4)*big;return mk(`مربع طول ضلعه ${s2} سم. ما محيطه؟`,4*s2,`المحيط = 4 × ${s2} = ${4*s2}`,'المربع له أربعة أضلاع متساوية.','حساب المحيط','المساحة والمحيط');}
    const shapes:[string,number][]=[['المثلث',3],['المربع',4],['المستطيل',4],['الخماسي',5],['السداسي',6]];
    if(t===3){const [n,c]=pick(shapes);return mk(`كم عدد أضلاع ${n}؟`,c,`${n} له ${c} أضلاع.`,'عُدّ الأضلاع واحداً واحداً.','تمييز الأشكال','الأشكال');}
    return mk('كم عدد الأوجه في المكعب؟',6,'المكعب له 6 أوجه مربعة متساوية.','تخيّل المكعب من كل جهة.','تمييز الأشكال ثلاثية الأبعاد','الأشكال ثلاثية الأبعاد');
  }
  if(operation==='measurement'){
    const t=r(0,6);
    if(t===6){const h=r(1,11),d=r(1,5);return mk(`الساعة الآن ${h} صباحاً في مدينة. إذا كان فرق التوقيت ${d} ساعات بالزيادة، فكم تكون الساعة هناك؟`,h+d,`${h} + ${d} = ${h+d}`,'أضف فرق التوقيت إلى الساعة.','المناطق الزمنية','الزمن');}
    if(t===0){const m=r(2,9+stage*4)*big;return mk(`كم سنتيمتراً في ${m} متر؟`,m*100,`كل متر = 100 سم، إذن ${m} × 100 = ${m*100}`,'اضرب عدد الأمتار في 100.','تحويل الطول','الطول والمسافة');}
    if(t===1){const h=r(1,2+stage),m=r(1,59);return mk(`${h} ساعة و${m} دقيقة = كم دقيقة؟`,h*60+m,`${h} × 60 + ${m} = ${h*60+m}`,'حوّل الساعات إلى دقائق ثم أضف الدقائق.','الزمن','الزمن');}
    if(t===2){const k=r(2,5+stage*2);return mk(`${k} كيلوغرام = كم غراماً؟`,k*1000,`كل كيلوغرام = 1000 غرام، إذن ${k} × 1000 = ${k*1000}`,'كل كيلوغرام يساوي ألف غرام.','تحويل الوزن','الوزن');}
    if(t===3){const l=r(2,5+stage*2);return mk(`${l} لتر = كم ملليلتراً؟`,l*1000,`كل لتر = 1000 ملليلتر، إذن ${l} × 1000 = ${l*1000}`,'كل لتر يساوي ألف ملليلتر.','تحويل السعة','السعة');}
    if(t===4){const h=r(2,6+stage*2);return mk(`${h} ساعات = كم دقيقة؟`,h*60,`${h} × 60 = ${h*60}`,'الساعة الواحدة 60 دقيقة.','تحويل الزمن','الزمن');}
    const f=pick([['كم يوماً في السنة الكبيسة؟',366,'السنة الكبيسة فيها 366 يوماً.'],['كم يوماً في الأسبوع؟',7,'الأسبوع 7 أيام.'],['كم شهراً في السنة؟',12,'السنة 12 شهراً.'],['كم يوماً في شهر فبراير من السنة الكبيسة؟',29,'فبراير في السنة الكبيسة 29 يوماً.']] as [string,number,string][]);
    return mk(f[0],f[1],f[2],'تذكّر تقويم السنة.','التقويم','التقويم');
  }
  if(operation==='numbers'){
    const t=r(0,6);
    if(t===3){const n=r(2,20+stage*20);return mk(`هل العدد ${n} زوجي؟ اكتب 1 إن كان زوجياً و0 إن كان فردياً.`,n%2===0?1:0,`${n} ${n%2===0?'يقبل القسمة على 2 فهو زوجي':'لا يقبل القسمة على 2 فهو فردي'}، الجواب ${n%2===0?1:0}`,'العدد الزوجي ينتهي برقم 0 أو 2 أو 4 أو 6 أو 8.','الأعداد الزوجية والفردية','العدد');}
    if(t===5){const A=r(1,50+stage*40),B=r(1,50+stage*40),tod=(x:number)=>(x/10).toFixed(1);const sum=A+B;return mk(`${tod(A)} + ${tod(B)} = ؟ اكتب الجواب بالعشرة (مثلاً 3.8 تكتب 38).`,sum,`${tod(A)} + ${tod(B)} = ${(sum/10).toFixed(1)}، فتكتب ${sum}`,'أضف الأجزاء من العشرة كأنها أعداد صحيحة.','الأعداد العشرية','الأعداد العشرية');}
    if(t===6){const a=r(1,9+stage*5),b=r(1,9+stage*5);return mk(`ما ناتج ${-a} + ${b}؟`,b-a,`${b} − ${a} = ${b-a}`,'العدد السالب أصغر من الصفر، فابدأ من العدد السالب وتقدّم.','الأعداد الموجبة والسالبة','الأعداد الموجبة والسالبة');}
    if(t===4){const n=r(2,30+stage*10);let prime=n>1;for(let d=2;d*d<=n;d++) if(n%d===0){prime=false;break;}return mk(`هل العدد ${n} أولي؟ اكتب 1 إن كان أولياً و0 إن لم يكن.`,prime?1:0,`${n} ${prime?'لا يقبل القسمة إلا على 1 وعلى نفسه':'يقبل القسمة على عدد غير 1 ونفسه'}، الجواب ${prime?1:0}`,'جرّب القسمة على 2 و3 و5 و7.','الأعداد الأولية','العدد');}
    if(t===0){const n=r(100,999), digits=String(n).split(''), pos=r(0,2), idx=pos, d=Number(digits[idx]); const place=[1,10,100][2-idx]; const ans=d*place; if(d===0) return mk(`في العدد ${n}، ما قيمة رقم الآحاد؟`,Number(digits[2]),`رقم الآحاد هو ${digits[2]}، قيمته ${digits[2]}`,'الرقم الأخير يمثل الآحاد.','القيمة المكانية','القيمة المكانية'); return mk(`في العدد ${n}، ما قيمة الرقم ${d}؟`,ans,`الرقم ${d} في خانة ${['المئات','العشرات','الآحاد'][idx]}، إذن قيمته ${ans}`,'انظر إلى موقع الرقم: مئات أم عشرات أم آحاد.','القيمة المكانية','القيمة المكانية');}
    if(t===1){let n=r(11,999); if(n%10===5) n+=1; return mk(`قرّب العدد ${n} إلى أقرب عشرة.`,Math.round(n/10)*10,`${n} أقرب إلى ${Math.round(n/10)*10}`,'انظر إلى رقم الآحاد: إن كان 5 أو أكبر فاجمع عشرة.','التقريب','التقدير والتقريب');}
    const n=r(10,999), m=n+r(1,9)*(rand(2)?1:-1);
    return mk(`أي العددين ${n} أو ${m} أكبر؟ اكتب العدد الأكبر.`,Math.max(n,m),`${Math.max(n,m)} أكبر من ${Math.min(n,m)}`,'قارن الخانات من اليسار.','المقارنة','المقارنة والترتيب');
  }
  if(operation==='shapes'){
    const t=r(0,3);
    if(t===0){const sh:[string,number][]=[['المربع',4],['المستطيل غير المربع',2],['المثلث متساوي الأضلاع',3],['المثلث متساوي الساقين',1],['المثلث مختلف الأضلاع',0]];const [n,c]=pick(sh);return mk(`كم خط تماثل للشكل: ${n}؟`,c,`${n} له ${c} خط تماثل.`,'تخيّل طي الشكل إلى نصفين متطابقين.','خطوط التماثل','التماثل');}
    if(t===1){const z=pick([['الزاوية القائمة',90],['الزاوية المستقيمة',180],['الدورة الكاملة',360]] as [string,number][]);return mk(`كم درجة في ${z[0]}؟`,z[1],`${z[0]} تساوي ${z[1]} درجة.`,'تذكّر قياسات الزوايا المعروفة.','الزوايا','الزوايا');}
    if(t===2){const k=r(1,4);return mk(`إذا دار مؤشر ${k} ${k===1?'ربع لفة':'أرباع لفة'} مع عقارب الساعة، كم درجة دار؟`,k*90,`كل ربع لفة = 90 درجة، إذن ${k} × 90 = ${k*90}`,'ربع اللفة يساوي 90 درجة.','الاتجاه والحركة','الاتجاه والحركة');}
    const x=r(0,9), y=r(0,9);return mk(`ما الإحداثي السيني للنقطة (${x}، ${y})؟`,x,`الإحداثي الأول (السيني) هو ${x}`,'الرقم الأول في الزوج هو الإحداثي السيني.','الإحداثيات','الإحداثيات');
  }
  if(operation==='fractions'&&rand(2)===0){const w=r(1,4+stage),b=r(2,6+stage),a=r(1,b-1);return mk(`${w} و${a}/${b} كسر غير اعتيادي. ما البسط؟`,w*b+a,`${w} × ${b} + ${a} = ${w*b+a}`,'اضرب العدد الصحيح في المقام ثم أضف البسط.','الأعداد الكسرية','الكسور');}
  if(operation==='fractions'){
    const b=r(2,6+stage), k=r(2,4), a=r(1,b-1);
    return mk(`${a}/${b} = ${a*k}/؟ ما المقام المفقود؟`,b*k,`نضرب البسط والمقام في ${k}، فيصبح المقام ${b*k}`,'اضرب البسط والمقام في العدد نفسه.','الكسور المتكافئة','الكسور');
  }
  // data
  const t=r(0,6);
  if(t===4){const k=pick([2,5,10]),n=r(2,4+stage*2);return mk(`في تمثيل بالصور، كل صورة تمثل ${k} طلاب، وعدد الصور ${n}. كم طالباً؟`,k*n,`${k} × ${n} = ${k*n}`,'اضرب قيمة الصورة في عدد الصور.','التمثيل بالصور','الجداول والرسوم البيانية');}
  if(t===5){const v=[r(1,20+stage*10),r(1,20+stage*10),r(1,20+stage*10),r(1,20+stage*10),r(1,20+stage*10)];const mx=Math.max(...v),mn=Math.min(...v);return mk(`ما مدى البيانات: ${v.join('، ')}؟ (المدى = أكبر قيمة − أصغر قيمة)`,mx-mn,`${mx} − ${mn} = ${mx-mn}`,'ابحث عن أكبر عدد وأصغر عدد.','المقاييس الإحصائية','معالجة البيانات');}
  if(t===6){const f=pick([['عند رمي مكعب واحد',6],['عند رمي قطعة نقدية واحدة',2],['عند رمي مكعبين معاً',36]] as [string,number][]);return mk(`${f[0]}، كم عدد النتائج الممكنة؟`,f[1],`عدد النتائج الممكنة = ${f[1]}`,'عدّد كل النتائج الممكنة بدون تكرار.','الاحتمال','معالجة البيانات');}
  if(t===3){const a=r(3,10+stage*4),c=r(1,a-1),b=r(c+1,c+10);return mk(`في مخطط فن لطلاب الصف: ${a} يحبون الكرة، ${b} يحبون السباحة، و${c} يحبون الاثنين معاً. كم طالباً يحب الكرة فقط؟`,a-c,`${a} − ${c} = ${a-c}`,'اطرح الذين يحبون الاثنين معاً من محبي الكرة.','مخطط فن','الجداول والرسوم البيانية');}
  if(t===0){const a=r(3,10+stage*5)*big,b=r(3,10+stage*5)*big;return mk(`في الجدول: عدد الكتب المستعارة يوم الأحد ${a} كتاباً، ويوم الاثنين ${b} كتاباً. كم كتاباً استُعير في اليومين؟`,a+b,`${a} + ${b} = ${a+b}`,'اجمع عدد اليومين.','قراءة الجداول','الجداول والرسوم البيانية');}
  if(t===1){const avg=r(3,8+stage*3),d1=r(1,avg-1),d2=r(1,avg-1);const x=avg+d1,y=avg-d2,c=avg-d1+d2;return mk(`ما متوسط الأعداد ${x} و${y} و${c}؟`,avg,`مجموعها ${x+y+c}، والمتوسط = ${x+y+c} ÷ 3 = ${avg}`,'اجمع الأعداد ثم اقسم على عددها.','حساب المتوسط','معالجة البيانات');}
  const a=r(2,6+stage*3),b=r(2,6+stage*3),c=r(2,6+stage*3);const mx=Math.max(a,b,c);
  return mk(`في الرسم البياني: الفريق الأحمر ${a}، والأزرق ${b}، والأخضر ${c}. كم يزيد الأكبر على الأصغر؟`,mx-Math.min(a,b,c),`${mx} − ${Math.min(a,b,c)} = ${mx-Math.min(a,b,c)}`,'قارن بين أكبر قيمة وأصغر قيمة.','قراءة الرسوم البيانية','البيانات');
}

export function makeQuestion(operation: Operation, grade: Grade, level: number = 1): Question {
  if(operation==='geometry'||operation==='measurement'||operation==='data'||operation==='numbers'||operation==='fractions'||operation==='shapes') return makeTopicQuestion(operation,grade,level);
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
export const OP_LABELS:Record<Operation,string>={addition:'الجمع',subtraction:'الطرح',multiplication:'الضرب',division:'القسمة',life:'مهمات الحياة',geometry:'الهندسة',measurement:'القياس',data:'البيانات',numbers:'الأعداد',fractions:'الكسور',shapes:'الأشكال والزوايا',puzzle:'ألغاز الأعداد'};
