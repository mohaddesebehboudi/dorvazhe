/* مدیریت متمرکز ذخیره‌سازی محلی و نرمال‌سازی داده‌های قدیمی */
(function(global){
 'use strict';
 const KEY='daryayeParsi_progress';
 const OBJECT_MAPS=['completed','sentenceCompleted','combinationCompleted','knowledgeCompleted','knowledgeAwarded','spellingCompleted','spellingAwarded','sentenceAwarded','pearlFailed','awarded','combinationAwarded','mistakes'];
 function load(fresh){
  let data;
  try{data=JSON.parse(global.localStorage.getItem(KEY))||fresh();}
  catch{data=fresh();}
  const defaults=fresh();
  data={...defaults,...data,stats:{...defaults.stats,...(data?.stats||{})}};
  OBJECT_MAPS.forEach(key=>{
   if(!data[key]||typeof data[key]!=='object'||Array.isArray(data[key]))data[key]={};
  });
  ['attempts','correct','wrong'].forEach(key=>{data.stats[key]=Math.max(0,Number(data.stats[key])||0);});
  data.pearls=Math.max(0,Number(data.pearls)||0);
  data.streak=Math.max(0,Number(data.streak)||0);
  data.maxStreak=Math.max(0,Number(data.maxStreak)||0);
  data.session=null;
  if(data.avatar==='🐴')data.avatar='';
  delete data.gold;
  delete data.goldEarned;
  const normalizedMistakes={};
  Object.entries(data.mistakes||{}).forEach(([rawKey,rawItem])=>{
   let key=String(rawKey);
   while(key.startsWith('word_word_'))key=key.slice(5);
   if(/^\d+$/.test(key))key='word_'+key;
   const item=rawItem&&typeof rawItem==='object'?rawItem:{};
   const prior=normalizedMistakes[key]||{count:0,reviewCorrect:0,last:0};
   normalizedMistakes[key]={
    count:Math.max(Number(prior.count)||0,Number(item.count)||0),
    reviewCorrect:Math.max(Number(prior.reviewCorrect)||0,Number(item.reviewCorrect)||0),
    last:Math.max(Number(prior.last)||0,Number(item.last)||0)
   };
   data.pearlFailed[key]=true;
  });
  data.mistakes=normalizedMistakes;
  Object.keys(data.sentenceCompleted||{}).forEach(key=>{
   if(data.sentenceCompleted[key])data.sentenceAwarded[key]=true;
  });
  data.maxStreak=Math.max(Number(data.maxStreak)||0,Number(data.streak)||0);
  return data;
 }
 function save(data){
  data.maxStreak=Math.max(Number(data.maxStreak)||0,Number(data.streak)||0);
  global.localStorage.setItem(KEY,JSON.stringify(data));
  return true;
 }
 function clear(){global.localStorage.removeItem(KEY);}
 global.DaryaStorage=Object.freeze({load,save,clear});
})(window);
