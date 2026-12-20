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
  it('يرفع المستوى بعد نجاحين متتاليين مستقلين عن استخدام التلميح',()=>{
    const one=updateSkillState(undefined,true);
    const two=updateSkillState(one,true);
    expect(one.level).toBe(1);
    expect(two.level).toBe(2);
    const hinted=updateSkillState(two,true,true);
    expect(hinted.level).toBe(2);
    const hintedFirst=updateSkillState(one,true,true);
    expect(updateSkillState(hintedFirst,true,false).level).toBe(1);
  });
  it('يخفّض الصعوبة خطوة بعد تعثر الطالب دون عقوبة للنقاط',()=>{
    const state={attempts:4,correct:4,streak:1,level:3 as const,hints:0,mastery:80};
    expect(updateSkillState(state,false).level).toBe(2);
  });
});
