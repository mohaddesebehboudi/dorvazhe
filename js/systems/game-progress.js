/* سرویس مشترک پیشرفت، آمار پاسخ و پاداش؛ بدون وابستگی به DOM یا ذخیره‌سازی. */
(function(root){
 'use strict';
 function create({data,mistakeReview,onPearlFailure=()=>{}}={}){
  if(!data||typeof data!=='object')throw new TypeError('data state is required');
  if(!mistakeReview||typeof mistakeReview.record!=='function'||typeof mistakeReview.resolve!=='function')throw new TypeError('mistakeReview service is required');
  function recordAnswer(correct){
   data.stats=data.stats&&typeof data.stats==='object'?data.stats:{attempts:0,correct:0,wrong:0};
   data.stats.attempts=Math.max(0,Number(data.stats.attempts)||0)+1;
   if(correct){
    data.stats.correct=Math.max(0,Number(data.stats.correct)||0)+1;
    data.streak=Math.max(0,Number(data.streak)||0)+1;
   }else{
    data.stats.wrong=Math.max(0,Number(data.stats.wrong)||0)+1;
    data.streak=0;
   }
   return {attempts:data.stats.attempts,correct:data.stats.correct,wrong:data.stats.wrong,streak:data.streak};
  }
  function markPearlFailure(key){
   if(!data.pearlFailed||typeof data.pearlFailed!=='object')data.pearlFailed={};
   data.pearlFailed[key]=true;
   onPearlFailure(key);
   return true;
  }
  function recordMistake(key){return mistakeReview.record(data.mistakes||(data.mistakes={}),key);}
  function resolveMistake(key){return mistakeReview.resolve(data.mistakes||(data.mistakes={}),key);}
  function awardPearl(key,awards,index){
   if(!awards||typeof awards!=='object')throw new TypeError('awards map is required');
   if(data.pearlFailed?.[key]||awards[index])return false;
   awards[index]=true;
   data.pearls=Math.max(0,Number(data.pearls)||0)+1;
   return true;
  }
  return Object.freeze({recordAnswer,markPearlFailure,recordMistake,resolveMistake,awardPearl});
 }
 const api=Object.freeze({create});
 root.DaryaGameProgress=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
