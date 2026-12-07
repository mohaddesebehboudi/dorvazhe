// سیاست دسترسی و وابستگی پیشرفت میان جزیره‌ها؛ مستقل از DOM و پوستهٔ برنامه.
(function(root){
 'use strict';
 const RULES=Object.freeze({
  knowledge:null,
  combinations:Object.freeze({key:'knowledgeCompleted',label:'جزیره دانایی'}),
  active:Object.freeze({key:'combinationCompleted',label:'جزیره ترکیب‌ها'}),
  sentences:Object.freeze({key:'completed',label:'جزیره واژه‌سازی'}),
  soon:Object.freeze({key:'sentenceCompleted',label:'جزیره جمله‌سازی'})
 });
 function countCompleted(progress){
  return Object.values(progress||{}).filter(Boolean).length;
 }
 function getRule(island){
  return Object.prototype.hasOwnProperty.call(RULES,island)?RULES[island]:null;
 }
 function isUnlocked({island,data={},teacherMode=false,threshold=10}={}){
  const rule=getRule(island);
  return !!teacherMode||!rule||!rule.key||countCompleted(data[rule.key])>=threshold;
 }
 const api=Object.freeze({getRule,countCompleted,isUnlocked});
 root.DaryaIslandAccess=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
