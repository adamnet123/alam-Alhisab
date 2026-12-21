import { describe, expect, it } from 'vitest';
import { makeQuestion, updateSkillState, type Operation } from '../src/data';

describe('مولد المسائل المتدرجة', () => {
  it.each(['addition','subtraction','multiplication','division','life','puzzle'] as Operation[])('ينشئ مسألة مع تلميح وشرح: %s', op => {
    const q=makeQuestion(op,4,1);
    expect(q.prompt.length).toBeGreaterThan(4);
    expect(Number.isFinite(q.answer)).toBe(true);
    expect(q.explanation.length).toBeGreaterThan(12);
    expect(q.hint.length).toBeGreaterThan(5);
    expect(q.level).toBe(1);
  });
  it('ينتقل بمستوى الجمع من أمثلة سهلة إلى مسائل أكبر',()=>{
    const easy=makeQuestion('addition',4,1), advanced=makeQuestion('addition',4,5);
    expect(advanced.level).toBeGreaterThan(easy.level);
    expect(advanced.answer).toBeGreaterThanOrEqual(2);
  });
  it('ينتج طيفاً واسعاً من مسائل الجمع والطرح والضرب والقسمة',()=>{
    for(const op of ['addition','subtraction','multiplication','division'] as Operation[]){
      const seen=new Set(Array.from({length:1000},()=>makeQuestion(op,5,4).prompt));
      expect(seen.size).toBeGreaterThan(120);
    }
  });
  it('يحافظ على ناتج القسمة الصحيح',()=>{
    for(let i=0;i<300;i++) expect(Number.isInteger(makeQuestion('division',4,5).answer)).toBe(true);
  });
  it('يبقى في المستوى حتى يكمل اختبار 10 أسئلة',()=>{
    let st=updateSkillState(undefined,true,false,3000);
    for(let i=0;i<8;i++) st=updateSkillState(st,true,false,3000);
    expect(st.level).toBe(1);
    st=updateSkillState(st,true,false,3000);
    expect(st.level).toBe(2);
  });
  it('لا يرفع المستوى إذا كانت الإجابات الصحيحة أقل من 9 من 10',()=>{
    let st=undefined as ReturnType<typeof updateSkillState>|undefined;
    const pattern=[true,false,true,true,true,false,true,true,true,true];
    for(const ok of pattern) st=updateSkillState(st,ok,false,3000);
    expect(st!.level).toBe(1);
  });
  it('لا يرفع المستوى إذا كان متوسط الزمن أبطأ من الحد',()=>{
    let st=undefined as ReturnType<typeof updateSkillState>|undefined;
    for(let i=0;i<10;i++) st=updateSkillState(st,true,false,9000);
    expect(st!.level).toBe(1);
    expect(st!.slow).toBe(true);
  });
  it('لا تُحتسب الإجابة المساعَدة بتلميح ضمن نجاح الاختبار',()=>{
    let st=undefined as ReturnType<typeof updateSkillState>|undefined;
    for(let i=0;i<10;i++) st=updateSkillState(st,true,i<2,3000);
    expect(st!.level).toBe(1);
  });
  it('يخفّض الصعوبة خطوة بعد خطأين متتاليين',()=>{
    const state={attempts:4,correct:4,streak:0,level:3 as const,hints:0,mastery:80,misses:1};
    expect(updateSkillState(state,false).level).toBe(2);
  });
});
