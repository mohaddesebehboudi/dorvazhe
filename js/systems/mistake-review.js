/* منطق مستقل ثبت و تعیین تکلیف خطاهای نیازمند مرور */
(function(global){
 'use strict';
 function record(mistakes,key,now=Date.now()){
  if(!mistakes||typeof mistakes!=='object')throw new TypeError('mistakes must be an object');
  const item=mistakes[key]||(mistakes[key]={count:0,reviewCorrect:0});
  item.count=Math.max(0,Number(item.count)||0)+1;
  item.last=now;
  return item;
 }
 function resolve(mistakes,key){
  const item=mistakes?.[key];
  if(!item)return false;
  item.reviewCorrect=Math.max(0,Number(item.reviewCorrect)||0)+1;
  if(item.reviewCorrect>=2){delete mistakes[key];return true;}
  return false;
 }
 function list(mistakes){return Object.keys(mistakes||{});}
 global.DaryaMistakeReview=Object.freeze({record,resolve,list});
})(window);
