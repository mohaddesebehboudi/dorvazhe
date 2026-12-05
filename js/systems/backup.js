/* سرویس مستقل پشتیبان‌گیری و ادغام امن پیشرفت بازیکن */
(function(global){
 'use strict';
 function mergeBooleanMap(current,backup){
  const merged={...(backup&&typeof backup==='object'&&!Array.isArray(backup)?backup:{}),...(current&&typeof current==='object'&&!Array.isArray(current)?current:{})};
  Object.keys(merged).forEach(k=>{merged[k]=!!(current?.[k]||backup?.[k]);});
  return merged;
 }
 function mergeMistakeMaps(current,backup){
  const merged={};
  for(const [rawKey,value] of Object.entries(backup||{}).concat(Object.entries(current||{}))){
   let key=String(rawKey);while(key.startsWith('word_word_'))key=key.slice(5);if(/^\d+$/.test(key))key='word_'+key;
   const item=value&&typeof value==='object'?value:{};
   const prior=merged[key]||{count:0,reviewCorrect:0,last:0};
   merged[key]={count:Math.max(Number(prior.count)||0,Number(item.count)||0),reviewCorrect:Math.max(Number(prior.reviewCorrect)||0,Number(item.reviewCorrect)||0),last:Math.max(Number(prior.last)||0,Number(item.last)||0)};
  }
  return merged;
 }
 function isValid(payload){
  if(!payload||typeof payload!=='object'||Array.isArray(payload))return false;
  if(payload.app&&payload.app!=='DaryayeParsi')return false;
  if(payload.schema!==undefined&&![1,2].includes(Number(payload.schema)))return false;
  const d=payload.data||payload;
  return !!(d&&typeof d==='object'&&!Array.isArray(d)&&d.stats&&typeof d.stats==='object'&&['attempts','correct','wrong'].some(k=>Number.isFinite(Number(d.stats[k]))));
 }
 function createPayload(data){
  return {app:'DaryayeParsi',schema:2,exportedAt:new Date().toISOString(),data:JSON.parse(JSON.stringify(data))};
 }
 function mergeInto(data,d){
  data.name=data.name||String(d.name||'');data.avatar=data.avatar||String(d.avatar||'');
  data.pearls=Math.max(Number(data.pearls)||0,Number(d.pearls)||0);
  ['completed','sentenceCompleted','combinationCompleted','knowledgeCompleted','knowledgeAwarded','spellingCompleted','spellingAwarded','sentenceAwarded','pearlFailed','awarded','combinationAwarded'].forEach(k=>{data[k]=mergeBooleanMap(data[k],d[k]);});
  data.mistakes=mergeMistakeMaps(data.mistakes,d.mistakes);
  Object.keys(data.mistakes).forEach(k=>{data.pearlFailed[k]=true;});
  ['knowledgeScore','combinationScore'].forEach(k=>{data[k]=Math.max(Number(data[k])||0,Number(d[k])||0);});
  data.stats={attempts:Math.max(Number(data.stats.attempts)||0,Number(d.stats?.attempts)||0),correct:Math.max(Number(data.stats.correct)||0,Number(d.stats?.correct)||0),wrong:Math.max(Number(data.stats.wrong)||0,Number(d.stats?.wrong)||0)};
  data.streak=Math.max(Number(data.streak)||0,Number(d.streak)||0);
  data.maxStreak=Math.max(Number(data.maxStreak)||0,Number(d.maxStreak)||0,Number(d.streak)||0);
  if(d.bonusReviewStats&&typeof d.bonusReviewStats==='object'){
   data.bonusReviewStats={...(data.bonusReviewStats||{})};
   Object.entries(d.bonusReviewStats).forEach(([key,value])=>{
    const a=data.bonusReviewStats[key]||{},b=value&&typeof value==='object'?value:{};
    data.bonusReviewStats[key]={attempts:Math.max(Number(a.attempts)||0,Number(b.attempts)||0),correct:Math.max(Number(a.correct)||0,Number(b.correct)||0),wrong:Math.max(Number(a.wrong)||0,Number(b.wrong)||0)};
   });
  }
  return data;
 }
 global.DaryaBackup=Object.freeze({createPayload,isValid,mergeInto});
})(window);
