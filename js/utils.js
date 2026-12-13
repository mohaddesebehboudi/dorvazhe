/* Pure data utilities shared by the Daryaye Parsi application. */
(function (global) {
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

function normalizeWord(s){
 return String(s)
  .normalize('NFC')
  .replace(/\\u0640/g, '')
  .replace(/[\\u064B-\\u065F\\u0670]/g, '')
  .replace(/[\\u200C\\u200D]/g, '')
  .replace(/\\s+/g, '')
  .replace(/[يى]/g, 'ی')
  .replace(/ك/g, 'ک');
}

function isValidBackup(payload){
 if(!payload||typeof payload!=='object'||Array.isArray(payload))return false;
 if(payload.app&&payload.app!=='DaryayeParsi')return false;
 if(payload.schema!==undefined&&![1,2].includes(Number(payload.schema)))return false;
 const d=payload.data||payload;
 return !!(d&&typeof d==='object'&&!Array.isArray(d)&&d.stats&&typeof d.stats==='object'&&['attempts','correct','wrong'].some(k=>Number.isFinite(Number(d.stats[k]))));
}

  global.DPUtils = Object.freeze({ mergeBooleanMap, mergeMistakeMaps, isValidBackup, normalizeWord });
})(window);
